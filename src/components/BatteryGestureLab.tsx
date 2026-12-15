import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { type HandFrameResult, MediaPipeHandTracker } from '../vision/handTracker';
import {
  buildBatteryModel,
  buildGeneratorModel,
  buildMotorModel,
  buildRouterModel,
  type BuiltModelResult,
  getPartsForModel,
  type ModelId,
  type PartDef
} from '../three/batteryAndRouterModels';

type GestureMode = 'summon' | 'rotate' | 'explode' | 'standby';

interface ModelMenuMeta {
  id: ModelId;
  title: string;
  defaultRotX: number;
  defaultRotY: number;
}

interface PendingPlacement {
  modelId: ModelId;
  clientX?: number;
  clientY?: number;
  startGrabbing?: boolean;
}

const MODEL_MENU: ModelMenuMeta[] = [
  {
    id: 'battery',
    title: '21700 Li-Ion Battery',
    defaultRotX: 0.14,
    defaultRotY: 0.4
  },
  {
    id: 'router',
    title: 'Wi-Fi 6E Router',
    defaultRotX: 0.38,
    defaultRotY: 0.48
  },
  {
    id: 'motor',
    title: '3-Phase Induction Motor',
    defaultRotX: 0.24,
    defaultRotY: 0.62
  },
  {
    id: 'generator',
    title: 'AC Power Generator',
    defaultRotX: 0.25,
    defaultRotY: -0.52
  }
];

function buildModelById(modelId: ModelId): BuiltModelResult {
  if (modelId === 'router') return buildRouterModel();
  if (modelId === 'motor') return buildMotorModel();
  if (modelId === 'generator') return buildGeneratorModel();
  return buildBatteryModel();
}

function isValidModelId(value: string): value is ModelId {
  return value === 'battery' || value === 'router' || value === 'motor' || value === 'generator';
}

function createRadialShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

function ModelLogoIcon({ id, active, sizeClass = 'w-10 h-10' }: { id: ModelId; active: boolean; sizeClass?: string }) {
  if (id === 'router') {
    return (
      <svg viewBox="0 0 40 40" className={`${sizeClass} shrink-0`} fill="none" aria-hidden="true">
        <path
          d="M13 11.5a9.8 9.8 0 0 1 14 0"
          stroke={active ? '#38bdf8' : '#7dd3fc'}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M16.5 15a5 5 0 0 1 7 0"
          stroke={active ? '#38bdf8' : '#7dd3fc'}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M9.5 23L7.5 11.5M15.5 23L14.5 14M24.5 23L25.5 14M30.5 23L32.5 11.5"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <rect x="5" y="23" width="30" height="9.5" rx="2.5" stroke="currentColor" strokeWidth="2.1" />
        <circle cx="11" cy="27.8" r="1.2" fill={active ? '#38bdf8' : '#94a3b8'} />
        <circle cx="16" cy="27.8" r="1.2" fill={active ? '#38bdf8' : '#94a3b8'} />
        <circle cx="21" cy="27.8" r="1.2" fill={active ? '#38bdf8' : '#94a3b8'} />
        <rect x="26" y="26.8" width="5.5" height="2" rx="1" fill="currentColor" />
      </svg>
    );
  }

  if (id === 'motor') {
    return (
      <svg viewBox="0 0 40 40" className={`${sizeClass} shrink-0`} fill="none" aria-hidden="true">
        {/* Top terminal box */}
        <rect x="14" y="6.5" width="9" height="4.5" rx="1.2" stroke="currentColor" strokeWidth="2" />
        {/* Finned motor stator body */}
        <rect x="7" y="11" width="21" height="17" rx="3" stroke="currentColor" strokeWidth="2.1" />
        <path d="M11 15.5H24M11 19.5H24M11 23.5H24" stroke={active ? '#38bdf8' : '#94a3b8'} strokeWidth="1.8" strokeLinecap="round" />
        {/* End bell & rotating drive shaft */}
        <path d="M28 14.5H31.5V24.5H28" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M31.5 19.5H37" stroke={active ? '#f59e0b' : 'currentColor'} strokeWidth="2.6" strokeLinecap="round" />
        {/* Mounting feet */}
        <path d="M10 28L8.5 33H14M25 28L26.5 33H21" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (id === 'generator') {
    return (
      <svg viewBox="0 0 40 40" className={`${sizeClass} shrink-0`} fill="none" aria-hidden="true">
        {/* Roll cage outer frame */}
        <rect x="5" y="9" width="30" height="23" rx="3" stroke="currentColor" strokeWidth="2" />
        {/* Top fuel tank */}
        <rect x="9" y="11.5" width="18" height="4.5" rx="1.4" fill={active ? '#ef4444' : '#94a3b8'} />
        {/* Engine + Alternator core */}
        <rect x="8.5" y="18.5" width="12" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.9" />
        <circle cx="26.5" cy="23.5" r="4.8" stroke={active ? '#f59e0b' : 'currentColor'} strokeWidth="2" />
        {/* AC Sine / Bolt inside alternator */}
        <path
          d="M27.2 20.6L24.8 23.8H26.8L25.9 26.5L28.3 23.2H26.4L27.2 20.6Z"
          fill={active ? '#f59e0b' : '#cbd5e1'}
        />
        {/* Base mounts */}
        <path d="M8 32V34.5M32 32V34.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 40 40" className={`${sizeClass} shrink-0`} fill="none" aria-hidden="true">
      <rect x="16" y="4" width="8" height="3.5" rx="1.2" fill={active ? '#f59e0b' : '#cbd5e1'} />
      <rect x="11.5" y="7.5" width="17" height="28" rx="3.2" stroke="currentColor" strokeWidth="2.1" />
      <path
        d="M21.2 13.5L16.2 22.2H19.8L18.6 29.5L23.8 20.5H20.2L21.2 13.5Z"
        fill={active ? '#f59e0b' : '#94a3b8'}
      />
    </svg>
  );
}

export function BatteryGestureLab() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const handCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const trackerRef = useRef<MediaPipeHandTracker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cursorElRef = useRef<HTMLDivElement | null>(null);
  const latestHandRef = useRef<HandFrameResult | null>(null);
  const pendingPlacementRef = useRef<PendingPlacement | null>(null);
  const handLoopTimerRef = useRef<number | null>(null);
  const menuCardRefs = useRef<Record<ModelId, HTMLButtonElement | null>>({
    battery: null,
    router: null,
    motor: null,
    generator: null
  });

  const dragActiveRef = useRef(false);
  const suppressClickAfterDragRef = useRef(false);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeModel, setActiveModel] = useState<ModelId>('battery');
  const [hoveredMenuModel, setHoveredMenuModel] = useState<ModelId | null>(null);
  const [heldMenuModel, setHeldMenuModel] = useState<ModelId | null>(null);
  const [draggingModelId, setDraggingModelId] = useState<ModelId | null>(null);
  const [isDragOverStage, setIsDragOverStage] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [camStatus, setCamStatus] = useState('Ready');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cursorMeta, setCursorMeta] = useState<{
    visible: boolean;
    pinching: boolean;
    holding: ModelId | null;
    oneFinger: boolean;
  }>({
    visible: false,
    pinching: false,
    holding: null,
    oneFinger: false
  });

  const stateRef = useRef({
    activeModel: 'battery' as ModelId,
    heldMenuModel: null as ModelId | null,
    isDragActive: false,
    fistClearStreak: 0,
    fiveFingerDropLatch: false,
    pinchedButtonEl: null as HTMLButtonElement | null,
    prevPinching: false,
    mode: 'summon' as GestureMode,
    targetExplode: 0,
    currentExplode: 0,
    targetScale: 1,
    currentScale: 1,
    targetPosX: 0,
    currentPosX: 0,
    targetPosY: 0.1,
    currentPosY: 0.1,
    targetPosZ: 0,
    currentPosZ: 0,
    targetRotX: 0.14,
    targetRotY: 0.4,
    targetRotZ: 0,
    shellVisible: true,
    isGrabbing: false,
    cameraActive: false,
    lastHandX: null as number | null,
    lastHandY: null as number | null,
    lastHandRoll: null as number | null,
    userDraggingOrbit: false
  });

  const sceneApiRef = useRef<{
    queueModelPlacement: (placement: PendingPlacement) => void;
    applyMode: (nextMode: GestureMode) => void;
    setOuterShellVisible: (visible: boolean) => void;
    resetView: () => void;
    handleResize: () => void;
  } | null>(null);

  const uiSyncRef = useRef({
    lastHoveredMenu: null as ModelId | null,
    lastHeldMenu: null as ModelId | null,
    lastCursorVisible: false,
    lastCursorPinching: false,
    lastCursorHolding: null as ModelId | null,
    lastCursorOneFinger: false
  });

  const syncCursorMeta = useCallback(
    (visible: boolean, pinching: boolean, holding: ModelId | null, oneFinger: boolean) => {
      const u = uiSyncRef.current;
      if (
        visible !== u.lastCursorVisible ||
        pinching !== u.lastCursorPinching ||
        holding !== u.lastCursorHolding ||
        oneFinger !== u.lastCursorOneFinger
      ) {
        u.lastCursorVisible = visible;
        u.lastCursorPinching = pinching;
        u.lastCursorHolding = holding;
        u.lastCursorOneFinger = oneFinger;
        setCursorMeta({ visible, pinching, holding, oneFinger });
      }
    },
    []
  );

  const syncCursorPos = useCallback((x: number, y: number) => {
    if (cursorElRef.current) {
      cursorElRef.current.style.left = `${x}px`;
      cursorElRef.current.style.top = `${y}px`;
    }
  }, []);

  // =========================================================================
  // Dedicated Decoupled MediaPipe Hand Tracking Loop
  // (2-Finger Pinch & Drag Logo -> Release on Stage -> 2F Rotate -> 5F 3D View)
  // =========================================================================
  const stopHandLoop = useCallback(() => {
    if (handLoopTimerRef.current !== null) {
      window.clearTimeout(handLoopTimerRef.current);
      handLoopTimerRef.current = null;
    }
    latestHandRef.current = null;
  }, []);

  const startHandLoop = useCallback(() => {
    stopHandLoop();

    const stepHandTracking = () => {
      const s = stateRef.current;
      const tracker = trackerRef.current;
      const video = videoRef.current;
      const canvas = handCanvasRef.current;
      const mountEl = mountRef.current;
      const api = sceneApiRef.current;

      if (!s.cameraActive || !tracker || !video || !canvas) {
        handLoopTimerRef.current = null;
        return;
      }

      if (video.paused && streamRef.current?.active) {
        void video.play().catch(() => {});
      }

      const nowMs = performance.now();
      const hand = tracker.detectFrame(video, canvas, nowMs);
      if (hand) {
        latestHandRef.current = hand;
        const u = uiSyncRef.current;

        if (!hand.handDetected) {
          s.isGrabbing = false;
          s.heldMenuModel = null;
          s.isDragActive = dragActiveRef.current;
          s.fistClearStreak = 0;
          s.fiveFingerDropLatch = false;
          s.pinchedButtonEl = null;
          s.prevPinching = false;
          s.lastHandX = null;
          s.lastHandY = null;
          s.lastHandRoll = null;

          if (u.lastHoveredMenu !== null) {
            u.lastHoveredMenu = null;
            setHoveredMenuModel(null);
          }
          if (u.lastHeldMenu !== null) {
            u.lastHeldMenu = null;
            setHeldMenuModel(null);
          }
          syncCursorMeta(false, false, null, false);
        } else {
          const count = hand.fingerCount;

          // Map hand tracking directly to webpage cursor coordinates
          const screenX = hand.cursorX * window.innerWidth;
          const screenY = hand.cursorY * window.innerHeight;
          syncCursorPos(screenX, screenY);

          const hitEl = document.elementFromPoint(screenX, screenY);
          if (hitEl) {
            hitEl.dispatchEvent(
              new MouseEvent('mousemove', {
                bubbles: true,
                cancelable: true,
                clientX: screenX,
                clientY: screenY
              })
            );
          }

          // Hit-test the 4 logo cards (Battery, Router, Motor, Generator)
          let menuHit: ModelId | null = null;
          for (const meta of MODEL_MENU) {
            const el = menuCardRefs.current[meta.id];
            if (!el) continue;
            const r = el.getBoundingClientRect();
            if (
              screenX >= r.left - 10 &&
              screenX <= r.right + 10 &&
              screenY >= r.top - 10 &&
              screenY <= r.bottom + 10
            ) {
              menuHit = meta.id;
              break;
            }
          }

          if (u.lastHoveredMenu !== menuHit) {
            u.lastHoveredMenu = menuHit;
            setHoveredMenuModel(menuHit);
          }

          const pinchStarted = hand.isPinching && !s.prevPinching;
          const pinchReleased = !hand.isPinching && s.prevPinching;
          s.prevPinching = hand.isPinching;

          // 1. Two-Finger (Thumb + Index) Pinch Start: Grab menu logo OR capture UI button
          if (pinchStarted) {
            if (menuHit) {
              s.heldMenuModel = menuHit;
              s.isDragActive = true;
              s.pinchedButtonEl = null;
            } else {
              s.pinchedButtonEl = (hitEl?.closest('button') as HTMLButtonElement | null) ?? null;
            }
          }

          // 2. While Pinching: Drag held logo across screen without updating stage object
          if (hand.isPinching && s.heldMenuModel) {
            s.isDragActive = true;
          }

          // 3. Pinch Release: Drag operation complete -> dispose old & load ONLY new model
          if (pinchReleased) {
            if (s.heldMenuModel) {
              const modelToPlace = s.heldMenuModel;
              s.heldMenuModel = null;
              s.isDragActive = dragActiveRef.current;

              const canvasRect = mountEl?.getBoundingClientRect();
              const insideCanvas =
                Boolean(canvasRect) &&
                screenX >= (canvasRect as DOMRect).left &&
                screenX <= (canvasRect as DOMRect).right &&
                screenY >= (canvasRect as DOMRect).top &&
                screenY <= (canvasRect as DOMRect).bottom;

              if (insideCanvas) {
                api?.queueModelPlacement({
                  modelId: modelToPlace,
                  clientX: screenX,
                  clientY: screenY,
                  startGrabbing: false
                });
              } else if (menuHit === modelToPlace) {
                api?.queueModelPlacement({
                  modelId: modelToPlace,
                  startGrabbing: false
                });
              }
            } else if (s.pinchedButtonEl) {
              const releaseBtn = hitEl?.closest('button') as HTMLButtonElement | null;
              if (releaseBtn === s.pinchedButtonEl) {
                releaseBtn.click();
              }
              s.pinchedButtonEl = null;
            }
          }

          // 4. Non-pinch gestures (only when NOT pinching or dragging a menu logo)
          if (!hand.isPinching && !s.heldMenuModel && !s.isDragActive) {
            if (count === 0) {
              s.fistClearStreak += 1;
              if (s.fistClearStreak >= 2 && s.mode !== 'standby') {
                api?.applyMode('standby');
              }
            } else if (count === 1 || count === 4 || menuHit) {
              s.fistClearStreak = 0;
              if (s.mode !== 'summon') api?.applyMode('summon');
            } else if (count === 2 || count === 3) {
              // 2-Finger Rotate
              s.fistClearStreak = 0;
              if (s.mode !== 'rotate') api?.applyMode('rotate');
              if (s.lastHandX !== null && s.lastHandY !== null) {
                s.targetRotY += (hand.palmX - s.lastHandX) * 6.8;
                s.targetRotX = THREE.MathUtils.clamp(
                  s.targetRotX + (hand.palmY - s.lastHandY) * 4.5,
                  -1.25,
                  1.25
                );
              }
              if (s.lastHandRoll !== null) {
                let rollDelta = hand.handRoll - s.lastHandRoll;
                if (rollDelta > Math.PI) rollDelta -= Math.PI * 2;
                if (rollDelta < -Math.PI) rollDelta += Math.PI * 2;
                s.targetRotZ = THREE.MathUtils.clamp(s.targetRotZ + rollDelta * 0.85, -0.9, 0.9);
              }
            } else if (count === 5) {
              // 5-Finger 3D Exploded View
              s.fistClearStreak = 0;
              if (s.mode !== 'explode') api?.applyMode('explode');
              const spread = THREE.MathUtils.clamp(0.72 + hand.handOpenness * 0.28, 0.7, 1.0);
              s.targetExplode = spread;
              const wantShell = spread <= 0.94;
              if (wantShell !== s.shellVisible) {
                api?.setOuterShellVisible(wantShell);
              }
              if (s.lastHandX !== null && s.lastHandY !== null) {
                s.targetRotY += (hand.palmX - s.lastHandX) * 6.2;
                s.targetRotX = THREE.MathUtils.clamp(
                  s.targetRotX + (hand.palmY - s.lastHandY) * 4.0,
                  -1.15,
                  1.15
                );
              }
            } else {
              s.fistClearStreak = 0;
            }
          } else {
            s.fistClearStreak = 0;
          }

          if (u.lastHeldMenu !== s.heldMenuModel) {
            u.lastHeldMenu = s.heldMenuModel;
            setHeldMenuModel(s.heldMenuModel);
          }

          syncCursorMeta(
            true,
            hand.isPinching || Boolean(s.heldMenuModel),
            s.heldMenuModel,
            count === 1 || hand.isPinching
          );

          s.lastHandX = hand.palmX;
          s.lastHandY = hand.palmY;
          s.lastHandRoll = hand.handRoll;
        }
      }

      handLoopTimerRef.current = window.setTimeout(stepHandTracking, 38);
    };

    handLoopTimerRef.current = window.setTimeout(stepHandTracking, 38);
  }, [stopHandLoop, syncCursorMeta, syncCursorPos]);

  // =========================================================================
  // Dedicated Three.js Render Loop (Cleanly Disposes Old Model Before New One)
  // =========================================================================
  useEffect(() => {
    const mountEl = mountRef.current;
    if (!mountEl) return;

    const tracker = new MediaPipeHandTracker();
    trackerRef.current = tracker;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param) || '');
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'default',
      preserveDrawingBuffer: false
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(Math.max(1, mountEl.clientWidth), Math.max(1, mountEl.clientHeight));
    renderer.shadowMap.enabled = false;
    mountEl.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => e.preventDefault();
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0f17);
    scene.fog = new THREE.FogExp2(0x0b0f17, 0.032);

    const camera = new THREE.PerspectiveCamera(
      42,
      Math.max(1, mountEl.clientWidth) / Math.max(1, mountEl.clientHeight),
      0.1,
      100
    );
    camera.position.set(4.8, 2.3, 6.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.2;
    controls.maxDistance = 14;
    controls.target.set(0, 0.15, 0);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0x9ec5ff, 0x161b26, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.15);
    keyLight.position.set(5, 8, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.4);
    rimLight.position.set(-5, 3, -5);
    scene.add(rimLight);

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 7.2),
      new THREE.MeshBasicMaterial({
        map: createRadialShadowTexture(),
        transparent: true,
        depthWrite: false,
        opacity: 0.65
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.36;
    scene.add(shadowPlane);

    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(2.4, 2.44, 36),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide
      })
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = -2.38;
    scene.add(floorRing);

    const subjectGroup = new THREE.Group();
    subjectGroup.position.set(0, 0.1, 0);
    scene.add(subjectGroup);

    let activeBuilt: BuiltModelResult | null = buildBatteryModel();
    let activeDefs: PartDef[] = getPartsForModel('battery');
    subjectGroup.add(activeBuilt.group);

    const handRaycaster = new THREE.Raycaster();
    handRaycaster.layers.set(1);
    const _handNdc = new THREE.Vector2();
    const _dragHit = new THREE.Vector3();
    const _placeNormal = new THREE.Vector3();
    const _placePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const _originPoint = new THREE.Vector3(0, 0.1, 0);

    const setOuterShellVisible = (visible: boolean) => {
      stateRef.current.shellVisible = visible;
      if (!activeBuilt) return;
      for (const id of activeBuilt.shellPartIds) {
        if (activeBuilt.partObjects[id]) {
          activeBuilt.partObjects[id].visible = visible;
        }
      }
    };

    const disposeCurrentActiveModel = () => {
      subjectGroup.visible = false;
      if (activeBuilt) {
        subjectGroup.remove(activeBuilt.group);
        activeBuilt.dispose();
        activeBuilt = null;
      }
      while (subjectGroup.children.length > 0) {
        const stray = subjectGroup.children[0];
        subjectGroup.remove(stray);
      }
      subjectGroup.clear();
    };

    const applyMode = (nextMode: GestureMode) => {
      const s = stateRef.current;
      s.mode = nextMode;

      if (nextMode === 'standby') {
        s.isGrabbing = false;
        s.targetScale = 0.34;
        s.targetPosX = 2.6;
        s.targetPosY = 0.1;
        s.targetPosZ = 0;
        s.targetExplode = 0;
        setOuterShellVisible(true);
      } else if (nextMode === 'summon') {
        s.targetScale = 1.0;
        if (!s.isGrabbing && s.targetPosX > 2.0) {
          s.targetPosX = 0;
          s.targetPosY = 0.1;
          s.targetPosZ = 0;
        }
        s.targetExplode = 0;
        setOuterShellVisible(true);
      } else if (nextMode === 'rotate') {
        s.isGrabbing = false;
        s.targetScale = 1.0;
        s.targetExplode = 0;
        setOuterShellVisible(true);
      } else if (nextMode === 'explode') {
        s.isGrabbing = false;
        s.targetScale = 0.92;
        s.targetPosX = 0;
        s.targetPosY = 0.1;
        s.targetPosZ = 0;
        s.targetExplode = 1.0;
      }
    };

    const placeAtScreenCoords = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      _handNdc.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      handRaycaster.setFromCamera(_handNdc, camera);
      camera.getWorldDirection(_placeNormal);
      _placePlane.setFromNormalAndCoplanarPoint(_placeNormal.negate(), _originPoint);
      if (handRaycaster.ray.intersectPlane(_placePlane, _dragHit)) {
        stateRef.current.targetPosX = THREE.MathUtils.clamp(_dragHit.x, -3.2, 3.2);
        stateRef.current.targetPosY = THREE.MathUtils.clamp(_dragHit.y, -1.3, 1.8);
        stateRef.current.targetPosZ = THREE.MathUtils.clamp(_dragHit.z, -2.0, 2.0);
      }
    };

    // Executed atomically inside Three.js render loop:
    // strictly disposes the previous model and mounts ONLY ONE active model onto the stage
    const commitModelPlacement = (placement: PendingPlacement) => {
      const s = stateRef.current;
      const { modelId, clientX, clientY } = placement;

      disposeCurrentActiveModel();

      const nextBuilt = buildModelById(modelId);
      const nextDefs = getPartsForModel(modelId);
      for (const def of nextDefs) {
        const obj = nextBuilt.partObjects[def.id];
        if (obj) obj.position.set(...def.basePos);
      }

      activeBuilt = nextBuilt;
      activeDefs = nextDefs;
      subjectGroup.add(activeBuilt.group);

      s.activeModel = modelId;
      setActiveModel(modelId);

      const meta = MODEL_MENU.find((m) => m.id === modelId);
      if (meta) {
        s.targetRotX = meta.defaultRotX;
        s.targetRotY = meta.defaultRotY;
        s.targetRotZ = 0;
        subjectGroup.rotation.set(meta.defaultRotX, meta.defaultRotY, 0);
      }

      setOuterShellVisible(true);
      s.currentExplode = 0;
      s.targetExplode = 0;
      s.targetScale = 1.0;
      s.currentScale = 1.08;
      s.mode = 'summon';
      s.isGrabbing = false;

      if (typeof clientX === 'number' && typeof clientY === 'number') {
        placeAtScreenCoords(clientX, clientY);
        s.currentPosX = s.targetPosX;
        s.currentPosY = s.targetPosY;
        s.currentPosZ = s.targetPosZ;
      } else {
        s.targetPosX = 0;
        s.targetPosY = 0.1;
        s.targetPosZ = 0;
        s.currentPosX = 0;
        s.currentPosY = 0.1;
        s.currentPosZ = 0;
      }

      subjectGroup.position.set(s.currentPosX, s.currentPosY, s.currentPosZ);
      subjectGroup.scale.setScalar(s.currentScale);
      subjectGroup.visible = true;
    };

    const queueModelPlacement = (placement: PendingPlacement) => {
      if (stateRef.current.isDragActive || dragActiveRef.current) return;
      pendingPlacementRef.current = placement;
    };

    const resetView = () => {
      camera.position.set(4.8, 2.3, 6.2);
      controls.target.set(0, 0.15, 0);
      controls.update();
      const s = stateRef.current;
      const meta = MODEL_MENU.find((m) => m.id === s.activeModel);
      s.isGrabbing = false;
      s.heldMenuModel = null;
      s.fiveFingerDropLatch = false;
      s.targetPosX = 0;
      s.targetPosY = 0.1;
      s.targetPosZ = 0;
      s.targetRotX = meta?.defaultRotX ?? 0.14;
      s.targetRotY = meta?.defaultRotY ?? 0.4;
      s.targetRotZ = 0;
      setHeldMenuModel(null);
      setOuterShellVisible(true);
      applyMode('summon');
    };

    const handleResize = () => {
      const w = Math.max(1, mountEl.clientWidth);
      const h = Math.max(1, mountEl.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    sceneApiRef.current = {
      queueModelPlacement,
      applyMode,
      setOuterShellVisible,
      resetView,
      handleResize
    };

    const onOrbitStart = () => {
      stateRef.current.userDraggingOrbit = true;
    };
    const onOrbitEnd = () => {
      stateRef.current.userDraggingOrbit = false;
    };

    controls.addEventListener('start', onOrbitStart);
    controls.addEventListener('end', onOrbitEnd);
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const syncState = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (syncState === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const s = stateRef.current;

      if (pendingPlacementRef.current) {
        const queued = pendingPlacementRef.current;
        pendingPlacementRef.current = null;
        commitModelPlacement(queued);
      }

      s.currentExplode = THREE.MathUtils.damp(s.currentExplode, s.targetExplode, 6.5, delta);
      s.currentScale = THREE.MathUtils.damp(s.currentScale, s.targetScale, 6.5, delta);
      s.currentPosX = THREE.MathUtils.damp(s.currentPosX, s.targetPosX, 9.0, delta);
      s.currentPosY = THREE.MathUtils.damp(s.currentPosY, s.targetPosY, 9.0, delta);
      s.currentPosZ = THREE.MathUtils.damp(s.currentPosZ, s.targetPosZ, 9.0, delta);

      subjectGroup.scale.setScalar(s.currentScale);
      subjectGroup.position.x = s.currentPosX;
      subjectGroup.position.y = s.currentPosY + Math.sin(elapsed * 1.4) * 0.04;
      subjectGroup.position.z = s.currentPosZ;

      shadowPlane.position.x = s.currentPosX;
      shadowPlane.position.z = s.currentPosZ;

      if (!s.isDragActive && (s.mode === 'rotate' || s.mode === 'explode') && !s.cameraActive && !s.userDraggingOrbit) {
        s.targetRotY += delta * (s.mode === 'rotate' ? 0.95 : 0.42);
      }

      subjectGroup.rotation.y = THREE.MathUtils.damp(subjectGroup.rotation.y, s.targetRotY, 8.0, delta);
      subjectGroup.rotation.x = THREE.MathUtils.damp(subjectGroup.rotation.x, s.targetRotX, 8.0, delta);
      subjectGroup.rotation.z = THREE.MathUtils.damp(subjectGroup.rotation.z, s.targetRotZ, 8.0, delta);

      if (activeBuilt) {
        // Ensure strictly only ONE active model exists on stage at any frame
        for (let i = subjectGroup.children.length - 1; i >= 0; i--) {
          if (subjectGroup.children[i] !== activeBuilt.group) {
            subjectGroup.remove(subjectGroup.children[i]);
          }
        }
        for (const def of activeDefs) {
          const obj = activeBuilt.partObjects[def.id];
          if (!obj) continue;
          obj.position.set(
            def.basePos[0] + def.explodeOffset[0] * s.currentExplode,
            def.basePos[1] + def.explodeOffset[1] * s.currentExplode,
            def.basePos[2] + def.explodeOffset[2] * s.currentExplode
          );
        }
        activeBuilt.updateDynamic(elapsed, s.currentExplode);
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      stopHandLoop();
      window.clearTimeout(frameId);
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.removeEventListener('start', onOrbitStart);
      controls.removeEventListener('end', onOrbitEnd);
      controls.dispose();
      envTarget.dispose();
      disposeCurrentActiveModel();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      tracker.dispose();
      shadowPlane.geometry.dispose();
      (shadowPlane.material as THREE.MeshBasicMaterial).map?.dispose();
      (shadowPlane.material as THREE.MeshBasicMaterial).dispose();
      floorRing.geometry.dispose();
      (floorRing.material as THREE.MeshBasicMaterial).dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, [stopHandLoop]);

  const stopCamera = useCallback(() => {
    stateRef.current.cameraActive = false;
    stateRef.current.isGrabbing = false;
    stateRef.current.heldMenuModel = null;
    stateRef.current.isDragActive = dragActiveRef.current;
    stateRef.current.fistClearStreak = 0;
    stateRef.current.fiveFingerDropLatch = false;
    stateRef.current.pinchedButtonEl = null;
    stateRef.current.prevPinching = false;
    stateRef.current.lastHandX = null;
    stateRef.current.lastHandY = null;
    stateRef.current.lastHandRoll = null;
    stopHandLoop();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    if (handCanvasRef.current) {
      const ctx = handCanvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, handCanvasRef.current.width, handCanvasRef.current.height);
    }
    trackerRef.current?.resetBuffers();
    setCameraActive(false);
    setCamStatus('Stopped');
    setHeldMenuModel(null);
    setHoveredMenuModel(null);
    syncCursorMeta(false, false, null, false);
  }, [stopHandLoop, syncCursorMeta]);

  const startCamera = useCallback(async () => {
    const tracker = trackerRef.current;
    const video = videoRef.current;
    const canvas = handCanvasRef.current;
    if (!tracker || !video || !canvas) return;
    setCameraError(null);
    setCamStatus('Loading AI...');
    try {
      await tracker.init();
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Browser camera API unavailable.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 480, max: 640 },
          height: { ideal: 360, max: 480 },
          frameRate: { ideal: 30, max: 30 }
        },
        audio: false
      });
      streamRef.current = stream;
      const track = stream.getVideoTracks()[0];
      if (track) {
        track.onended = () => {
          stateRef.current.cameraActive = false;
          stopHandLoop();
          setCameraActive(false);
          setCamStatus('Disconnected');
        };
      }
      video.srcObject = stream;
      await video.play();
      canvas.width = 240;
      canvas.height = 180;
      stateRef.current.cameraActive = true;
      setCameraActive(true);
      setCamStatus('Live');
      startHandLoop();
    } catch (err) {
      setCamStatus('Blocked');
      setCameraError(
        'क्यामेरा अनुमति पाइएन वा Iframe ले रोकेको हुन सक्छ। सिधै MacBook ब्राउजर ट्याबमा खोल्न "HTML डाउनलोड" गरी खोल्नुहोस्। (' +
          (err instanceof Error ? err.message : 'Camera error') +
          ')'
      );
    }
  }, [startHandLoop, stopHandLoop]);

  const handleDownloadHtml = async () => {
    try {
      const res = await fetch('/battery-gesture-3d.html');
      if (res.ok) {
        const text = await res.text();
        const blob = new Blob([text], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'battery-gesture-3d.html';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      }
    } catch {
      // Ignore fetch failure
    }
  };

  return (
    <div className="flex flex-col md:flex-row w-screen h-screen overflow-hidden bg-[#0b0f17] text-slate-100 relative">
      {/* Webpage Hand-Tracked Cursor (1F Select Logo -> 5F Push & Drop) */}
      <div
        ref={cursorElRef}
        className={`fixed -translate-x-1/2 -translate-y-1/2 pointer-events-none z-50 transition-transform duration-75 ${
          cursorMeta.visible ? 'flex items-center gap-2' : 'hidden'
        }`}
        aria-hidden="true"
      >
        <span
          className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-transform ${
            cursorMeta.holding
              ? 'border-amber-400 bg-amber-400/35 scale-95'
              : cursorMeta.oneFinger
              ? 'border-sky-400 bg-sky-400/25 scale-105'
              : 'border-sky-400/80 bg-sky-400/15 scale-100'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              cursorMeta.holding ? 'bg-amber-300' : 'bg-sky-300'
            }`}
          />
        </span>
        {cursorMeta.holding && (
          <span className="p-2 rounded-xl bg-[#111723] border border-amber-400 text-white flex items-center justify-center shadow-lg">
            <ModelLogoIcon id={cursorMeta.holding} active sizeClass="w-8 h-8" />
          </span>
        )}
      </div>

      {/* Primary 3D WebGL Stage */}
      <main
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
          if (!isDragOverStage) setIsDragOverStage(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsDragOverStage(false);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          dragActiveRef.current = false;
          stateRef.current.isDragActive = false;
          setIsDragOverStage(false);
          suppressClickAfterDragRef.current = true;
          window.setTimeout(() => {
            suppressClickAfterDragRef.current = false;
          }, 120);

          const dropped = e.dataTransfer.getData('text/model-id');
          const targetId = isValidModelId(dropped) ? dropped : draggingModelId;
          setDraggingModelId(null);
          if (targetId) {
            sceneApiRef.current?.queueModelPlacement({
              modelId: targetId,
              clientX: e.clientX,
              clientY: e.clientY,
              startGrabbing: false
            });
          }
        }}
        className={`relative flex-1 min-w-0 h-[55vh] md:h-full bg-[radial-gradient(circle_at_48%_45%,#162032_0%,#0b0f17_72%)] transition-shadow ${
          isDragOverStage ? 'ring-2 ring-inset ring-amber-400/70' : ''
        }`}
      >
        <div ref={mountRef} className="absolute inset-0 w-full h-full" aria-label="3D Interactive Viewport" />

        {sidebarCollapsed && (
          <button
            type="button"
            onClick={() => {
              setSidebarCollapsed(false);
              setTimeout(() => sceneApiRef.current?.handleResize(), 200);
            }}
            aria-label="Show Menu"
            className="absolute top-5 right-5 z-30 bg-[#111723] border border-white/10 text-slate-100 rounded-lg p-2.5 hover:border-white/25"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </main>

      {/* Side Logo Menu & MacBook Camera Pane */}
      {!sidebarCollapsed && (
        <aside
          aria-label="Models & Camera"
          className="w-full md:w-[300px] shrink-0 h-[45vh] md:h-full bg-[#111723] border-t md:border-t-0 md:border-l border-white/10 flex flex-col z-20"
        >
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-end">
            <button
              type="button"
              onClick={() => {
                setSidebarCollapsed(true);
                setTimeout(() => sceneApiRef.current?.handleResize(), 200);
              }}
              aria-label="Hide Menu"
              className="p-1.5 rounded-md border border-white/10 text-slate-400 hover:text-white"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {/* Icon-Only 4-Logo Grid (Battery, Router, Motor, Generator) */}
            <section aria-label="3D Model Logos">
              <div className="grid grid-cols-2 gap-3">
                {MODEL_MENU.map((item) => {
                  const isActive = activeModel === item.id;
                  const isHovered = hoveredMenuModel === item.id;
                  const isHeld = heldMenuModel === item.id;
                  return (
                    <button
                      key={item.id}
                      ref={(el) => {
                        menuCardRefs.current[item.id] = el;
                      }}
                      type="button"
                      draggable
                      aria-label={item.title}
                      title={item.title}
                      onDragStart={(e) => {
                        dragActiveRef.current = true;
                        stateRef.current.isDragActive = true;
                        setDraggingModelId(item.id);
                        e.dataTransfer.setData('text/model-id', item.id);
                        e.dataTransfer.effectAllowed = 'copy';
                      }}
                      onDragEnd={() => {
                        dragActiveRef.current = false;
                        stateRef.current.isDragActive = false;
                        setIsDragOverStage(false);
                        setDraggingModelId(null);
                        suppressClickAfterDragRef.current = true;
                        window.setTimeout(() => {
                          suppressClickAfterDragRef.current = false;
                        }, 120);
                      }}
                      onClick={() => {
                        if (dragActiveRef.current || suppressClickAfterDragRef.current) return;
                        sceneApiRef.current?.queueModelPlacement({
                          modelId: item.id,
                          startGrabbing: false
                        });
                      }}
                      className={`h-20 rounded-xl border flex items-center justify-center transition-colors cursor-grab active:cursor-grabbing ${
                        isHeld
                          ? 'border-amber-400 bg-amber-500/20 text-white'
                          : isHovered
                          ? 'border-sky-400 bg-sky-500/15 text-white'
                          : isActive
                          ? 'border-amber-500 bg-amber-500/12 text-white'
                          : 'border-white/10 bg-[#172030] text-slate-200 hover:border-white/25'
                      }`}
                    >
                      <ModelLogoIcon id={item.id} active={isActive || isHovered || isHeld} sizeClass="w-11 h-11" />
                    </button>
                  );
                })}
              </div>
            </section>

            {/* MacBook Camera Settings (Untouched) */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                <span>MacBook क्यामेरा सेन्सर</span>
                <span className="font-mono text-[11px] tabular-nums">{camStatus}</span>
              </div>

              <div className="relative w-full aspect-[4/3] bg-[#070a10] border border-white/10 rounded-lg overflow-hidden flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover -scale-x-100 ${cameraActive ? 'block' : 'hidden'}`}
                />
                <canvas
                  ref={handCanvasRef}
                  className="absolute inset-0 w-full h-full pointer-events-none"
                />
              </div>

              <button
                type="button"
                onClick={cameraActive ? stopCamera : () => void startCamera()}
                className="w-full py-2.5 px-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#0b0f17] text-xs font-bold transition-colors whitespace-nowrap"
              >
                {cameraActive ? 'क्यामेरा बन्द गर्नुहोस्' : 'MacBook क्यामेरा अन गर्नुहोस्'}
              </button>

              {cameraError && (
                <div className="text-[11px] leading-relaxed text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg p-2.5">
                  {cameraError}{' '}
                  <a
                    href="/battery-gesture-3d.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sky-400 underline"
                  >
                    नयाँ ट्याबमा खोल्नुहोस्
                  </a>
                </div>
              )}
            </section>
          </div>

          <div className="p-3 border-t border-white/10 flex gap-2">
            <button
              type="button"
              onClick={() => sceneApiRef.current?.resetView()}
              className="flex-1 py-2 px-3 rounded-lg bg-[#172030] border border-white/10 hover:border-white/25 text-xs font-semibold text-slate-200"
            >
              रिसेट
            </button>
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="flex-1 py-2 px-3 rounded-lg bg-[#172030] border border-white/10 hover:border-white/25 text-xs font-semibold text-slate-200"
            >
              HTML डाउनलोड
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}
