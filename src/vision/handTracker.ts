import { FilesetResolver, HandLandmarker, type NormalizedLandmark } from '@mediapipe/tasks-vision';

export type GestureType =
  | 'none'
  | 'one_finger'
  | 'two_fingers'
  | 'three_fingers'
  | 'four_fingers'
  | 'five_fingers';

export interface HandFrameResult {
  handDetected: boolean;
  fingerCount: number;
  gesture: GestureType;
  isPinching: boolean;
  cursorX: number; // 0..1 mirrored viewport
  cursorY: number; // 0..1 viewport
  palmX: number;
  palmY: number;
  handRoll: number;
  handOpenness: number; // 0..1
}

const HAND_CONNECTIONS: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [0, 9], [9, 10], [10, 11], [11, 12],
  [0, 13], [13, 14], [14, 15], [15, 16],
  [0, 17], [17, 18], [18, 19], [19, 20],
  [5, 9], [9, 13], [13, 17]
];

const FINGER_TRIPLES: Array<[number, number, number]> = [
  [8, 6, 5],
  [12, 10, 9],
  [16, 14, 13],
  [20, 18, 17]
];

const MODEL_TASK_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

function dist2d(a: NormalizedLandmark, b: NormalizedLandmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export class MediaPipeHandTracker {
  private landmarker: HandLandmarker | null = null;
  private vision: Awaited<ReturnType<typeof FilesetResolver.forVisionTasks>> | null = null;
  private usingGpu = false;
  private lastVideoTime = -1;
  private lastDetectMs = 0;
  private fingerHistory: number[] = [];
  private countsScratch = new Int32Array(6);
  private smoothCursorX = 0.5;
  private smoothCursorY = 0.5;
  private hasSmoothCursor = false;
  private pinchState = false;

  async init(): Promise<void> {
    if (this.landmarker) return;
    if (!this.vision) {
      this.vision = await FilesetResolver.forVisionTasks('/mediapipe-wasm');
    }
    try {
      this.landmarker = await HandLandmarker.createFromOptions(this.vision, {
        baseOptions: {
          modelAssetPath: MODEL_TASK_URL,
          delegate: 'GPU'
        },
        runningMode: 'VIDEO',
        numHands: 1,
        minHandDetectionConfidence: 0.55,
        minHandPresenceConfidence: 0.55,
        minTrackingConfidence: 0.55
      });
      this.usingGpu = true;
    } catch {
      this.landmarker = await HandLandmarker.createFromOptions(this.vision, {
        baseOptions: {
          modelAssetPath: MODEL_TASK_URL,
          delegate: 'CPU'
        },
        runningMode: 'VIDEO',
        numHands: 1
      });
      this.usingGpu = false;
    }
  }

  private async fallbackToCpu(): Promise<void> {
    if (!this.usingGpu || !this.vision) return;
    this.usingGpu = false;
    this.landmarker?.close();
    this.landmarker = await HandLandmarker.createFromOptions(this.vision, {
      baseOptions: {
        modelAssetPath: MODEL_TASK_URL,
        delegate: 'CPU'
      },
      runningMode: 'VIDEO',
      numHands: 1
    });
  }

  resetBuffers(): void {
    this.lastVideoTime = -1;
    this.lastDetectMs = 0;
    this.fingerHistory = [];
    this.hasSmoothCursor = false;
    this.pinchState = false;
  }

  detectFrame(video: HTMLVideoElement, overlayCanvas: HTMLCanvasElement, nowMs: number): HandFrameResult | null {
    if (!this.landmarker || video.readyState < 2 || video.paused || video.ended) return null;
    if (nowMs - this.lastDetectMs < 35) return null;
    if (video.currentTime === this.lastVideoTime) return null;
    this.lastVideoTime = video.currentTime;
    this.lastDetectMs = nowMs;

    let result;
    try {
      result = this.landmarker.detectForVideo(video, nowMs);
    } catch {
      void this.fallbackToCpu();
      return null;
    }
    const lm = result.landmarks?.[0];
    const ctx = overlayCanvas.getContext('2d');

    if (!lm) {
      if (ctx) ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
      this.fingerHistory = [];
      this.hasSmoothCursor = false;
      this.pinchState = false;
      return {
        handDetected: false,
        fingerCount: 0,
        gesture: 'none',
        isPinching: false,
        cursorX: this.smoothCursorX,
        cursorY: this.smoothCursorY,
        palmX: 0.5,
        palmY: 0.5,
        handRoll: 0,
        handOpenness: 0
      };
    }

    const wrist = lm[0];
    const palmSize = Math.max(0.05, dist2d(wrist, lm[9]));

    let rawCount = 0;
    const thumbReach = dist2d(lm[4], lm[17]);
    const thumbInner = dist2d(lm[3], lm[17]);
    const thumbSpread = dist2d(lm[4], lm[5]);
    if (thumbReach > thumbInner * 1.1 && thumbSpread > palmSize * 0.36) {
      rawCount += 1;
    }

    for (const [tip, pip, mcp] of FINGER_TRIPLES) {
      if (dist2d(lm[tip], wrist) > dist2d(lm[pip], wrist) * 1.09 && dist2d(lm[tip], lm[mcp]) > palmSize * 0.36) {
        rawCount += 1;
      }
    }

    this.fingerHistory.push(rawCount);
    if (this.fingerHistory.length > 5) this.fingerHistory.shift();
    this.countsScratch.fill(0);
    let fingerCount = rawCount;
    let bestFreq = 0;
    for (let i = 0; i < this.fingerHistory.length; i++) {
      const c = this.fingerHistory[i];
      const next = (this.countsScratch[c] += 1);
      if (next > bestFreq) {
        bestFreq = next;
        fingerCount = c;
      }
    }

    const avgTipDist =
      (dist2d(lm[4], wrist) +
        dist2d(lm[8], wrist) +
        dist2d(lm[12], wrist) +
        dist2d(lm[16], wrist) +
        dist2d(lm[20], wrist)) /
      (5 * palmSize);
    const handOpenness = Math.min(1, Math.max(0, (avgTipDist - 1.35) / 0.55));

    const pinchDist = dist2d(lm[4], lm[8]);
    if (this.pinchState) {
      if (pinchDist > palmSize * 0.48) {
        this.pinchState = false;
      }
    } else if (pinchDist < palmSize * 0.36) {
      this.pinchState = true;
    }

    if (ctx) {
      this.drawSkeleton(ctx, overlayCanvas.width, overlayCanvas.height, lm, this.pinchState);
    }

    let gesture: GestureType = 'none';
    if (fingerCount === 1) gesture = 'one_finger';
    else if (fingerCount === 2) gesture = 'two_fingers';
    else if (fingerCount === 3) gesture = 'three_fingers';
    else if (fingerCount === 4) gesture = 'four_fingers';
    else if (fingerCount === 5) gesture = 'five_fingers';

    const rawCursorX = this.pinchState
      ? 1 - (lm[4].x + lm[8].x) * 0.5
      : 1 - lm[8].x;
    const rawCursorY = this.pinchState
      ? (lm[4].y + lm[8].y) * 0.5
      : lm[8].y;

    // Edge-padded mapping so the right-side menu & viewport corners are effortless to reach
    const mappedX = Math.min(1, Math.max(0, (rawCursorX - 0.06) / 0.88));
    const mappedY = Math.min(1, Math.max(0, (rawCursorY - 0.06) / 0.88));

    if (!this.hasSmoothCursor) {
      this.smoothCursorX = mappedX;
      this.smoothCursorY = mappedY;
      this.hasSmoothCursor = true;
    } else {
      const alpha = 0.42;
      this.smoothCursorX += (mappedX - this.smoothCursorX) * alpha;
      this.smoothCursorY += (mappedY - this.smoothCursorY) * alpha;
    }

    const palmX = 1 - lm[9].x;
    const palmY = lm[9].y;
    const handRoll = Math.atan2(lm[17].y - lm[5].y, 1 - lm[17].x - (1 - lm[5].x));

    return {
      handDetected: true,
      fingerCount,
      gesture,
      isPinching: this.pinchState,
      cursorX: this.smoothCursorX,
      cursorY: this.smoothCursorY,
      palmX,
      palmY,
      handRoll,
      handOpenness
    };
  }

  private drawSkeleton(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    lm: NormalizedLandmark[],
    isPinching: boolean
  ): void {
    ctx.clearRect(0, 0, width, height);

    ctx.strokeStyle = isPinching ? '#f59e0b' : '#38bdf8';
    ctx.lineWidth = 2;
    for (const [a, b] of HAND_CONNECTIONS) {
      ctx.beginPath();
      ctx.moveTo((1 - lm[a].x) * width, lm[a].y * height);
      ctx.lineTo((1 - lm[b].x) * width, lm[b].y * height);
      ctx.stroke();
    }

    for (let i = 0; i < lm.length; i++) {
      const isTip = i === 4 || i === 8 || i === 12 || i === 16 || i === 20;
      ctx.fillStyle = isPinching && (i === 4 || i === 8) ? '#fbbf24' : isTip ? '#f59e0b' : '#f8fafc';
      ctx.beginPath();
      ctx.arc((1 - lm[i].x) * width, lm[i].y * height, isTip ? 4 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (isPinching) {
      const px = (1 - (lm[4].x + lm[8].x) * 0.5) * width;
      const py = ((lm[4].y + lm[8].y) * 0.5) * height;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 8, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  dispose(): void {
    this.landmarker?.close();
    this.landmarker = null;
  }
}
