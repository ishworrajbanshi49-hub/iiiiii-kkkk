import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { type HandFrameResult, MediaPipeHandTracker } from '../vision/handTracker';
import {
  BATTERY_PARTS,
  buildBatteryModel,
  buildRouterModel,
  type BuiltModelResult,
  type ModelId,
  type PartDef,
  ROUTER_PARTS
} from '../three/batteryAndRouterModels';

type GestureMode = 'summon' | 'rotate' | 'explode' | 'standby';

interface ProjectedChip {
  id: string;
  label: string;
  x: number;
  y: number;
}

interface ModelMenuMeta {
  id: ModelId;
  title: string;
  nepaliTitle: string;
  subtitle: string;
  partCount: number;
  accent: string;
  defaultRotX: number;
  defaultRotY: number;
}

const MODEL_MENU: ModelMenuMeta[] = [
  {
    id: 'battery',
    title: '21700 Li-Ion Battery',
    nepaliTitle: '२१७०० लि-आयन ब्याट्री',
    subtitle: '5000mAh Cell · Cathode & Anode',
    partCount: BATTERY_PARTS.length,
    accent: '#f59e0b',
    defaultRotX: 0.14,
    defaultRotY: 0.4
  },
  {
    id: 'router',
    title: 'Wi-Fi 6E Router',
    nepaliTitle: 'वाईफाई ६ई राउटर (भित्री भाग)',
    subtitle: 'Low-Poly · Heatsink, SoC, PCB & RF',
    partCount: ROUTER_PARTS.length,
    accent: '#38bdf8',
    defaultRotX: 0.38,
    defaultRotY: 0.48
  }
];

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

export function BatteryGestureLab() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const handCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const trackerRef = useRef<MediaPipeHandTracker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cursorElRef = useRef<HTMLDivElement | null>(null);
  const latestHandRef = useRef<HandFrameResult | null>(null);
  const handLoopTimerRef = useRef<number | null>(null);
  const menuCardRefs = useRef<Record<ModelId, HTMLButtonElement | null>>({
    battery: null,
    router: null
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeModel, setActiveModel] = useState<ModelId>('battery');
  const [hoveredMenuModel, setHoveredMenuModel] = useState<ModelId | null>(null);
  const [draggingModelId, setDraggingModelId] = useState<ModelId | null>(null);
  const [mode, setMode] = useState<GestureMode>('summon');
  const [explodePct, setExplodePct] = useState(0);
  const [shellVisible, setShellVisible] = useState(true);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [camStatus, setCamStatus] = useState('Ready');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [fingerCount, setFingerCount] = useState(0);
  const [rotDeg, setRotDeg] = useState(23);
  const [isGrabbing, setIsGrabbing] = useState(false);
  const [cursorMeta, setCursorMeta] = useState<{ visible: boolean; grabbing: boolean }>({
    visible: false,
    grabbing: false
  });
  const [chips, setChips] = useState<ProjectedChip[]>([]);

  const stateRef = useRef({
    activeModel: 'battery' as ModelId,
    armedMenuModel: null as ModelId | null,
    mode: 'summon' as GestureMode,
    selectedPartId: null as string | null,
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
    selectModel: (modelId: ModelId, clientX?: number, clientY?: number) => void;
    applyMode: (nextMode: GestureMode) => void;
    setOuterShellVisible: (visible: boolean) => void;
    selectPart: (partId: string | null) => void;
    resetView: () => void;
    handleResize: () => void;
  } | null>(null);

  const uiSyncRef = useRef({
    lastFingerCount: 0,
    lastHoveredMenu: null as ModelId | null,
    lastCursorVisible: false,
    lastCursorGrabbing: false,
    lastExplodePct: 0
  });

  const syncCursorMeta = useCallback((visible: boolean, grabbing: boolean) => {
    const u = uiSyncRef.current;
    if (visible !== u.lastCursorVisible || grabbing !== u.lastCursorGrabbing) {
      u.lastCursorVisible = visible;
      u.lastCursorGrabbing = grabbing;
      setCursorMeta({ visible, grabbing });
    }
  }, []);

  const syncCursorPos = useCallback((x: number, y: number) => {
    if (cursorElRef.current) {
      cursorElRef.current.style.left = `${x}px`;
      cursorElRef.current.style.top = `${y}px`;
    }
  }, []);

  // =========================================================================
  // Dedicated Decoupled MediaPipe Hand Tracking Loop (Separate from WebGL)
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
          s.armedMenuModel = null;
          s.lastHandX = null;
          s.lastHandY = null;
          s.lastHandRoll = null;
          if (u.lastFingerCount !== 0) {
            u.lastFingerCount = 0;
            setFingerCount(0);
          }
          setIsGrabbing(false);
          if (u.lastHoveredMenu !== null) {
            u.lastHoveredMenu = null;
            setHoveredMenuModel(null);
          }
          syncCursorMeta(false, false);
        } else {
          const count = hand.fingerCount;
          if (count !== u.lastFingerCount) {
            u.lastFingerCount = count;
            setFingerCount(count);
          }

          const screenX = hand.cursorX * window.innerWidth;
          const screenY = hand.cursorY * window.innerHeight;
          syncCursorPos(screenX, screenY);
          syncCursorMeta(count === 2, s.isGrabbing || s.armedMenuModel !== null);

          if (count !== 2) {
            s.armedMenuModel = null;
            if (u.lastHoveredMenu !== null) {
              u.lastHoveredMenu = null;
              setHoveredMenuModel(null);
            }
          }

          if (count === 0) {
            if (s.mode !== 'standby') api?.applyMode('standby');
          } else if (count === 2) {
            if (s.mode !== 'summon') api?.applyMode('summon');

            // Hit-test 2-finger hand cursor over 3D Model Menu cards
            let menuHit: ModelId | null = null;
            for (const meta of MODEL_MENU) {
              const el = menuCardRefs.current[meta.id];
              if (!el) continue;
              const r = el.getBoundingClientRect();
              if (screenX >= r.left && screenX <= r.right && screenY >= r.top && screenY <= r.bottom) {
                menuHit = meta.id;
                break;
              }
            }

            if (menuHit) {
              s.armedMenuModel = menuHit;
              s.isGrabbing = false;
              if (u.lastHoveredMenu !== menuHit) {
                u.lastHoveredMenu = menuHit;
                setHoveredMenuModel(menuHit);
              }
            } else {
              if (u.lastHoveredMenu !== null) {
                u.lastHoveredMenu = null;
                setHoveredMenuModel(null);
              }
              if (s.armedMenuModel && mountEl) {
                const canvasRect = mountEl.getBoundingClientRect();
                const insideCanvas =
                  screenX >= canvasRect.left &&
                  screenX <= canvasRect.right &&
                  screenY >= canvasRect.top &&
                  screenY <= canvasRect.bottom;
                if (insideCanvas) {
                  const placedModel = s.armedMenuModel;
                  s.armedMenuModel = null;
                  api?.selectModel(placedModel, screenX, screenY);
                  s.isGrabbing = true;
                  setIsGrabbing(true);
                }
              }
            }
          } else if (count === 3) {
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
          } else if (count === 4 || count === 5) {
            if (s.mode !== 'explode') api?.applyMode('explode');
            const spread = THREE.MathUtils.clamp(
              count === 4 ? 0.65 + hand.handOpenness * 0.3 : 0.72 + hand.handOpenness * 0.28,
              0.6,
              1.0
            );
            s.targetExplode = spread;
            const nextPct = Math.round(spread * 100);
            if (nextPct !== u.lastExplodePct) {
              u.lastExplodePct = nextPct;
              setExplodePct(nextPct);
            }
            const wantShell = !(count === 5 && spread > 0.94);
            if (wantShell !== s.shellVisible) {
              api?.setOuterShellVisible(wantShell);
            }

            if (s.lastHandX !== null && s.lastHandY !== null) {
              s.targetRotY += (hand.palmX - s.lastHandX) * 6.5;
              s.targetRotX = THREE.MathUtils.clamp(
                s.targetRotX + (hand.palmY - s.lastHandY) * 4.2,
                -1.15,
                1.15
              );
            }
          }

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
  // Dedicated Three.js Render Loop (Reads latestHandRef without calling MediaPipe)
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

    // Keep only ONE active low-poly model in memory at a time to prevent memory overload
    let activeBuilt: BuiltModelResult = buildBatteryModel();
    let activeDefs: PartDef[] = BATTERY_PARTS;
    subjectGroup.add(activeBuilt.group);

    const clickRaycaster = new THREE.Raycaster();
    clickRaycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();
    const handRaycaster = new THREE.Raycaster();
    handRaycaster.layers.set(1);
    const _handNdc = new THREE.Vector2();
    const _dragPlane = new THREE.Plane();
    const _camDir = new THREE.Vector3();
    const _dragHit = new THREE.Vector3();
    const _grabOffset = new THREE.Vector3();
    const _projVec = new THREE.Vector3();
    const _placePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

    const setOuterShellVisible = (visible: boolean) => {
      stateRef.current.shellVisible = visible;
      for (const id of activeBuilt.shellPartIds) {
        if (activeBuilt.partObjects[id]) {
          activeBuilt.partObjects[id].visible = visible;
        }
      }
      setShellVisible(visible);
    };

    const selectPart = (partId: string | null) => {
      stateRef.current.selectedPartId = partId;
      setSelectedPartId(partId);
      activeDefs.forEach((d) => {
        const obj = activeBuilt.partObjects[d.id];
        if (!obj) return;
        obj.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            const mat = mesh.material as THREE.MeshStandardMaterial;
            if (mat && 'emissive' in mat) {
              if (!mesh.userData.origMaterialCloned && d.id === partId) {
                mesh.userData.origEmissiveHex = mat.emissive.getHex();
                mesh.material = mat.clone();
                mesh.userData.origMaterialCloned = true;
              }
              if (mesh.userData.origMaterialCloned) {
                const origHex = (mesh.userData.origEmissiveHex as number | undefined) ?? 0x000000;
                (mesh.material as THREE.MeshStandardMaterial).emissive.setHex(
                  d.id === partId ? 0x254870 : origHex
                );
              }
            }
          }
        });
      });
    };

    const applyMode = (nextMode: GestureMode) => {
      const s = stateRef.current;
      s.mode = nextMode;
      setMode(nextMode);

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
      setIsGrabbing(s.isGrabbing);
      setExplodePct(Math.round(s.targetExplode * 100));
    };

    const placeAtScreenCoords = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      _handNdc.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      handRaycaster.setFromCamera(_handNdc, camera);
      camera.getWorldDirection(_camDir);
      _placePlane.setFromNormalAndCoplanarPoint(_camDir.negate(), new THREE.Vector3(0, 0.1, 0));
      if (handRaycaster.ray.intersectPlane(_placePlane, _dragHit)) {
        stateRef.current.targetPosX = THREE.MathUtils.clamp(_dragHit.x, -3.2, 3.2);
        stateRef.current.targetPosY = THREE.MathUtils.clamp(_dragHit.y, -1.3, 1.8);
        stateRef.current.targetPosZ = THREE.MathUtils.clamp(_dragHit.z, -2.0, 2.0);
      }
    };

    const selectModel = (modelId: ModelId, clientX?: number, clientY?: number) => {
      const s = stateRef.current;
      if (s.activeModel !== modelId) {
        selectPart(null);
        subjectGroup.remove(activeBuilt.group);
        activeBuilt.dispose();

        activeBuilt = modelId === 'router' ? buildRouterModel() : buildBatteryModel();
        activeDefs = modelId === 'router' ? ROUTER_PARTS : BATTERY_PARTS;
        subjectGroup.add(activeBuilt.group);
        s.activeModel = modelId;
        setActiveModel(modelId);

        const meta = MODEL_MENU.find((m) => m.id === modelId);
        if (meta) {
          s.targetRotX = meta.defaultRotX;
          s.targetRotY = meta.defaultRotY;
          s.targetRotZ = 0;
        }
        s.currentExplode = 0;
      }

      setOuterShellVisible(true);
      s.targetScale = 1.0;
      if (typeof clientX === 'number' && typeof clientY === 'number') {
        placeAtScreenCoords(clientX, clientY);
        s.targetExplode = 0;
        s.mode = 'summon';
        setMode('summon');
        setExplodePct(0);
      } else {
        s.targetPosX = 0;
        s.targetPosY = 0.1;
        s.targetPosZ = 0;
      }
    };

    const resetView = () => {
      camera.position.set(4.8, 2.3, 6.2);
      controls.target.set(0, 0.15, 0);
      controls.update();
      const s = stateRef.current;
      const meta = MODEL_MENU.find((m) => m.id === s.activeModel);
      s.isGrabbing = false;
      s.armedMenuModel = null;
      s.targetPosX = 0;
      s.targetPosY = 0.1;
      s.targetPosZ = 0;
      s.targetRotX = meta?.defaultRotX ?? 0.14;
      s.targetRotY = meta?.defaultRotY ?? 0.4;
      s.targetRotZ = 0;
      setOuterShellVisible(true);
      selectPart(null);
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
      selectModel,
      applyMode,
      setOuterShellVisible,
      selectPart,
      resetView,
      handleResize
    };

    let pointerDownPos = { x: 0, y: 0 };
    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      clickRaycaster.setFromCamera(pointerNdc, camera);
      const hits = clickRaycaster.intersectObjects(activeBuilt.raycastMeshes, false);
      if (hits.length > 0 && hits[0].object.userData.partId) {
        selectPart(hits[0].object.userData.partId as string);
      }
    };
    const onOrbitStart = () => {
      stateRef.current.userDraggingOrbit = true;
    };
    const onOrbitEnd = () => {
      stateRef.current.userDraggingOrbit = false;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    controls.addEventListener('start', onOrbitStart);
    controls.addEventListener('end', onOrbitEnd);
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let lastUiSyncAt = 0;
    let lastRotDeg = 23;
    let hadChipsVisible = false;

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
      const nowMs = performance.now();
      const s = stateRef.current;

      // Consume latest hand snapshot from decoupled tracking loop for 2-finger 3D raycast drag
      const latestHand = latestHandRef.current;
      if (s.cameraActive && latestHand?.handDetected && latestHand.fingerCount === 2 && !s.armedMenuModel) {
        const canvasRect = mountEl.getBoundingClientRect();
        const screenX = latestHand.cursorX * window.innerWidth;
        const screenY = latestHand.cursorY * window.innerHeight;
        const insideCanvas =
          screenX >= canvasRect.left &&
          screenX <= canvasRect.right &&
          screenY >= canvasRect.top &&
          screenY <= canvasRect.bottom;

        if (insideCanvas) {
          _handNdc.set(
            ((screenX - canvasRect.left) / Math.max(1, canvasRect.width)) * 2 - 1,
            -((screenY - canvasRect.top) / Math.max(1, canvasRect.height)) * 2 + 1
          );
          handRaycaster.setFromCamera(_handNdc, camera);

          if (!s.isGrabbing) {
            const hits = handRaycaster.intersectObjects(activeBuilt.raycastMeshes, false);
            if (hits.length > 0) {
              s.isGrabbing = true;
              setIsGrabbing(true);
              camera.getWorldDirection(_camDir);
              _dragPlane.setFromNormalAndCoplanarPoint(_camDir.negate(), subjectGroup.position);
              if (handRaycaster.ray.intersectPlane(_dragPlane, _dragHit)) {
                _grabOffset.copy(subjectGroup.position).sub(_dragHit);
              } else {
                _grabOffset.set(0, 0, 0);
              }
            }
          }

          if (s.isGrabbing) {
            camera.getWorldDirection(_camDir);
            _dragPlane.setFromNormalAndCoplanarPoint(_camDir.negate(), subjectGroup.position);
            if (handRaycaster.ray.intersectPlane(_dragPlane, _dragHit)) {
              _dragHit.add(_grabOffset);
              s.targetPosX = THREE.MathUtils.clamp(_dragHit.x, -3.2, 3.2);
              s.targetPosY = THREE.MathUtils.clamp(_dragHit.y, -1.3, 1.8);
              s.targetPosZ = THREE.MathUtils.clamp(_dragHit.z, -2.0, 2.0);
            }
          }
        }
      }

      // Smooth Damping
      s.currentExplode = THREE.MathUtils.damp(s.currentExplode, s.targetExplode, 6.5, delta);
      s.currentScale = THREE.MathUtils.damp(s.currentScale, s.targetScale, 6.5, delta);
      s.currentPosX = THREE.MathUtils.damp(s.currentPosX, s.targetPosX, 8.0, delta);
      s.currentPosY = THREE.MathUtils.damp(s.currentPosY, s.targetPosY, 8.0, delta);
      s.currentPosZ = THREE.MathUtils.damp(s.currentPosZ, s.targetPosZ, 8.0, delta);

      subjectGroup.scale.setScalar(s.currentScale);
      subjectGroup.position.x = s.currentPosX;
      subjectGroup.position.y = s.currentPosY + (s.isGrabbing ? 0 : Math.sin(elapsed * 1.4) * 0.04);
      subjectGroup.position.z = s.currentPosZ;

      shadowPlane.position.x = s.currentPosX;
      shadowPlane.position.z = s.currentPosZ;

      if ((s.mode === 'rotate' || s.mode === 'explode') && !s.cameraActive && !s.userDraggingOrbit) {
        s.targetRotY += delta * (s.mode === 'rotate' ? 0.95 : 0.42);
      }

      subjectGroup.rotation.y = THREE.MathUtils.damp(subjectGroup.rotation.y, s.targetRotY, 8.0, delta);
      subjectGroup.rotation.x = THREE.MathUtils.damp(subjectGroup.rotation.x, s.targetRotX, 8.0, delta);
      subjectGroup.rotation.z = THREE.MathUtils.damp(subjectGroup.rotation.z, s.targetRotZ, 8.0, delta);

      const stageW = mountEl.clientWidth;
      const stageH = mountEl.clientHeight;
      const showLabels = s.currentExplode > 0.35;
      const nextChips: ProjectedChip[] = [];

      for (const def of activeDefs) {
        const obj = activeBuilt.partObjects[def.id];
        if (!obj) continue;
        obj.position.set(
          def.basePos[0] + def.explodeOffset[0] * s.currentExplode,
          def.basePos[1] + def.explodeOffset[1] * s.currentExplode,
          def.basePos[2] + def.explodeOffset[2] * s.currentExplode
        );
        if (showLabels && obj.visible) {
          obj.getWorldPosition(_projVec);
          _projVec.project(camera);
          if (_projVec.z < 1) {
            nextChips.push({
              id: def.id,
              label: def.nepali,
              x: (_projVec.x * 0.5 + 0.5) * stageW,
              y: (-_projVec.y * 0.5 + 0.5) * stageH
            });
          }
        }
      }

      activeBuilt.updateDynamic(elapsed, s.currentExplode);

      controls.update();
      renderer.render(scene, camera);

      if (nowMs - lastUiSyncAt > 95) {
        lastUiSyncAt = nowMs;
        const nextDeg = Math.round(((THREE.MathUtils.radToDeg(subjectGroup.rotation.y) % 360) + 360) % 360);
        if (nextDeg !== lastRotDeg) {
          lastRotDeg = nextDeg;
          setRotDeg(nextDeg);
        }
        if (nextChips.length > 0 || hadChipsVisible) {
          hadChipsVisible = nextChips.length > 0;
          setChips(nextChips);
        }
      }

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
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.removeEventListener('start', onOrbitStart);
      controls.removeEventListener('end', onOrbitEnd);
      controls.dispose();
      envTarget.dispose();
      activeBuilt.dispose();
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
    stateRef.current.armedMenuModel = null;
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
    setIsGrabbing(false);
    setHoveredMenuModel(null);
    syncCursorMeta(false, false);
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

  const activeParts = activeModel === 'battery' ? BATTERY_PARTS : ROUTER_PARTS;
  const activeMeta = MODEL_MENU.find((m) => m.id === activeModel) ?? MODEL_MENU[0];
  const selectedDef = activeParts.find((p) => p.id === selectedPartId) ?? null;

  const modeLabel =
    mode === 'standby'
      ? 'साइड स्ट्यान्डबाइ (0 औंला)'
      : mode === 'summon'
      ? isGrabbing
        ? 'रेकास्ट पकड सक्रिय (2 औंला)'
        : `${activeModel === 'router' ? 'राउटर' : 'ब्याट्री'} सक्रिय (2 औंला)`
      : mode === 'rotate'
      ? '3D रोटेट मोड (3 औंला)'
      : '3D पार्ट पुर्जा भिजन (4–5 औंला)';

  const modeSub =
    mode === 'standby'
      ? '२ औंला देखाउँदा मोडेल अगाडि आउँछ'
      : mode === 'summon'
      ? isGrabbing
        ? 'हात सारेर 3D मोडेल यताउता सार्नुहोस्'
        : '२ औंलाले मेनुबाट तान्नुहोस् वा मोडेल सार्नुहोस्'
      : mode === 'rotate'
      ? 'हात घुमाएर ३६०° रोटेट गर्नुहोस्'
      : `सबै ${activeParts.length} वटै भित्री पार्ट पुर्जा खुलेका छन्`;

  return (
    <div className="flex flex-col md:flex-row w-screen h-screen overflow-hidden bg-[#0b0f17] text-slate-100 relative">
      {/* Global 2-Finger Hand Raycast / Menu-Drag Cursor */}
      <div
        ref={cursorElRef}
        className={`fixed -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-2 pointer-events-none z-50 transition-transform duration-75 ${
          cursorMeta.visible ? 'block' : 'hidden'
        } ${
          cursorMeta.grabbing
            ? 'border-amber-400 bg-amber-400/30 scale-125'
            : 'border-sky-400 bg-sky-400/15'
        }`}
        aria-hidden="true"
      />

      {/* Primary 3D WebGL Viewport */}
      <main
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
        }}
        onDrop={(e) => {
          e.preventDefault();
          const dropped = e.dataTransfer.getData('text/model-id') as ModelId | '';
          const targetId = dropped === 'battery' || dropped === 'router' ? dropped : draggingModelId;
          if (targetId) {
            sceneApiRef.current?.selectModel(targetId, e.clientX, e.clientY);
          }
          setDraggingModelId(null);
        }}
        className="relative flex-1 min-w-0 h-[55vh] md:h-full bg-[radial-gradient(circle_at_48%_45%,#162032_0%,#0b0f17_72%)]"
      >
        <div ref={mountRef} className="absolute inset-0 w-full h-full" aria-label="3D Interactive Viewport" />

        {/* Projected 3D Labels */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
          {chips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => sceneApiRef.current?.selectPart(chip.id)}
              style={{ left: `${chip.x}px`, top: `${chip.y}px` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap border transition-colors ${
                selectedPartId === chip.id
                  ? 'bg-[#172030] border-amber-400 text-white'
                  : 'bg-[#0b0f17] border-sky-400/35 text-slate-100 hover:border-amber-400'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Top-Left Title */}
        <header className="absolute top-5 left-6 z-10 pointer-events-none space-y-1">
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-wide text-slate-100 leading-none">
            {activeMeta.title} · 3D Vision
          </h1>
          <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2 tabular-nums">
            <span>MacBook Hand Detection</span>
            <span aria-hidden="true">·</span>
            <span>2 औंला: पकड/सार · 3 औंला: रोटेट · 4–5 औंला: भित्री पार्ट पुर्जा</span>
          </div>
        </header>

        {sidebarCollapsed && (
          <button
            type="button"
            onClick={() => {
              setSidebarCollapsed(false);
              setTimeout(() => sceneApiRef.current?.handleResize(), 200);
            }}
            className="absolute top-5 right-5 z-30 bg-[#111723] border border-white/10 text-slate-100 rounded-lg px-3.5 py-2 text-xs font-semibold hover:border-white/25 whitespace-nowrap"
          >
            अप्सन देखाउनुहोस्
          </button>
        )}

        {/* Selected Part Inspector */}
        {selectedDef && (
          <section
            aria-live="polite"
            className="absolute bottom-6 left-6 z-20 max-w-[340px] bg-[#111723] border border-white/15 rounded-xl p-3.5 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-slate-100">
                {selectedDef.nepali} ({selectedDef.name})
              </h2>
              <button
                type="button"
                onClick={() => sceneApiRef.current?.selectPart(null)}
                className="border border-white/10 text-slate-400 hover:text-white rounded px-2 py-0.5 text-[11px]"
              >
                बन्द
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">{selectedDef.desc}</p>
            <div className="font-mono text-[11px] text-sky-400 tabular-nums">{selectedDef.spec}</div>
          </section>
        )}
      </main>

      {/* Side Options & MacBook Camera Hand Detection Rail */}
      {!sidebarCollapsed && (
        <aside
          aria-label="3D Models & Hand Gesture Options"
          className="w-full md:w-[320px] shrink-0 h-[45vh] md:h-full bg-[#111723] border-t md:border-t-0 md:border-l border-white/10 flex flex-col z-20"
        >
          <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between gap-2">
            <h2 className="font-display font-bold text-lg tracking-wide text-slate-100">
              Hand Control &amp; Options
            </h2>
            <button
              type="button"
              onClick={() => {
                setSidebarCollapsed(true);
                setTimeout(() => sceneApiRef.current?.handleResize(), 200);
              }}
              className="px-2.5 py-1 rounded-md border border-white/10 text-[11px] text-slate-400 hover:text-white"
            >
              लुकाउनुहोस्
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* 3D Models Menu (Low-Poly Battery & Wi-Fi Router) */}
            <section className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                <span>3D मोडेल मेनु (Low-Poly)</span>
                <span className="text-[11px] text-sky-400">Drag / Click</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {MODEL_MENU.map((item) => {
                  const isActive = activeModel === item.id;
                  const isHovered = hoveredMenuModel === item.id;
                  return (
                    <button
                      key={item.id}
                      ref={(el) => {
                        menuCardRefs.current[item.id] = el;
                      }}
                      type="button"
                      draggable
                      onDragStart={(e) => {
                        setDraggingModelId(item.id);
                        e.dataTransfer.setData('text/model-id', item.id);
                        e.dataTransfer.effectAllowed = 'copy';
                      }}
                      onDragEnd={() => setDraggingModelId(null)}
                      onClick={() => sceneApiRef.current?.selectModel(item.id)}
                      className={`w-full text-left px-3 py-2.5 rounded-lg border flex items-center justify-between gap-2.5 transition-colors cursor-grab active:cursor-grabbing ${
                        isHovered
                          ? 'border-sky-400 bg-sky-500/15 text-white'
                          : isActive
                          ? 'border-amber-500 bg-amber-500/12 text-white'
                          : 'border-white/10 bg-[#172030] text-slate-200 hover:border-white/25'
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="flex items-center gap-2 text-xs font-semibold">
                          <span
                            className="w-2 h-2 rounded-xs shrink-0"
                            style={{ backgroundColor: item.accent }}
                          />
                          <span className="truncate">{item.nepaliTitle}</span>
                        </span>
                        <span className="block text-[11px] text-slate-400 mt-0.5 truncate">
                          {item.subtitle}
                        </span>
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-slate-300 tabular-nums shrink-0">
                        {item.partCount} Parts
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* MacBook Camera Sensor */}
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
                {!cameraActive && (
                  <div className="p-4 text-center text-xs text-slate-400 leading-relaxed">
                    क्यामेरा सुरु गरी हात देखाउनुहोस् (2, 3 वा 4–5 औंला)
                  </div>
                )}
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

            {/* Live Finger Telemetry */}
            <section className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                <span>हातको सेन्स (Detected Fingers)</span>
                <span className="font-mono text-[11px] tabular-nums">{rotDeg}°</span>
              </div>
              <div className="flex items-center justify-between px-3 py-2.5 bg-[#172030] border border-white/10 rounded-lg gap-3">
                <div className="font-mono text-xl font-bold text-sky-400 tabular-nums">{fingerCount}</div>
                <div className="text-right min-w-0">
                  <div className="text-xs font-semibold text-slate-100 truncate">{modeLabel}</div>
                  <div className="text-[11px] text-slate-400 truncate">{modeSub}</div>
                </div>
              </div>
            </section>

            {/* Finger Gesture Options */}
            <section className="space-y-2">
              <div className="text-xs font-semibold text-slate-400">अप्सनहरू (औंलाको संकेत)</div>
              <div className="space-y-1.5">
                {[
                  {
                    id: 'summon' as const,
                    title: 'पकड र सार (Raycast Grab)',
                    hint: '२ औंलाले मेनुबाट तान्नुहोस् वा मोडेल सार्नुहोस्',
                    tag: '2 F'
                  },
                  {
                    id: 'rotate' as const,
                    title: '3D रोटेट गर्नुहोस् (Rotate)',
                    hint: '३ औंला देखाई हात घुमाउँदा रोटेट हुन्छ',
                    tag: '3 F'
                  },
                  {
                    id: 'explode' as const,
                    title: 'भित्री पार्ट पुर्जा 3D भिजन (Explode)',
                    hint: '४–५ औंला खोल्दा सबै भित्री भाग देखिन्छन्',
                    tag: '4–5 F'
                  },
                  {
                    id: 'standby' as const,
                    title: 'साइडमा राख्नुहोस् (Standby)',
                    hint: 'मुठ्ठी (0 औंला) पार्दा साइडमा जान्छ',
                    tag: '0 F'
                  }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => sceneApiRef.current?.applyMode(opt.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg border flex items-center justify-between gap-2.5 transition-colors ${
                      mode === opt.id
                        ? 'border-amber-500 bg-amber-500/12 text-white'
                        : 'border-white/10 bg-[#172030] text-slate-200 hover:border-white/25'
                    }`}
                  >
                    <span>
                      <span className="block text-xs font-semibold">{opt.title}</span>
                      <span className="block text-[11px] text-slate-400 mt-0.5">{opt.hint}</span>
                    </span>
                    <span className="font-mono text-xs font-semibold text-amber-400 tabular-nums shrink-0">
                      {opt.tag}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Explode Slider & Shell Visibility */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                <label htmlFor="explode-range">पार्ट पुर्जा दूरी (Explode Depth)</label>
                <span className="font-mono text-[11px] tabular-nums">{explodePct}%</span>
              </div>
              <input
                id="explode-range"
                type="range"
                min={0}
                max={100}
                value={explodePct}
                onChange={(e) => {
                  const pct = Number(e.target.value);
                  setExplodePct(pct);
                  stateRef.current.targetExplode = pct / 100;
                  if (pct > 10) {
                    stateRef.current.targetScale = 0.94;
                    stateRef.current.targetPosX = 0;
                  }
                }}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <button
                type="button"
                onClick={() => sceneApiRef.current?.setOuterShellVisible(!shellVisible)}
                className="w-full py-2 px-3 rounded-lg bg-[#172030] border border-white/10 hover:border-white/25 text-xs font-semibold text-slate-200"
              >
                {shellVisible
                  ? 'बाहिरी खोल लुकाउनुहोस् (Shell: Visible)'
                  : 'बाहिरी खोल देखाउनुहोस् (Shell: Hidden)'}
              </button>
            </section>

            {/* Internal Components List */}
            <section className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                <span>
                  {activeModel === 'router'
                    ? 'राउटर भित्रका पार्ट पुर्जाहरू'
                    : 'ब्याट्री भित्रका मुख्य पार्ट पुर्जाहरू'}
                </span>
                <span className="font-mono text-[11px] tabular-nums">{activeParts.length} Parts</span>
              </div>
              <div className="space-y-1">
                {activeParts.map((part) => (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => {
                      if (stateRef.current.targetExplode < 0.5) {
                        sceneApiRef.current?.applyMode('explode');
                      }
                      sceneApiRef.current?.selectPart(part.id);
                    }}
                    className={`w-full px-2.5 py-1.5 rounded-md border text-xs text-left flex items-center justify-between gap-2 transition-colors ${
                      selectedPartId === part.id
                        ? 'bg-sky-500/10 border-sky-400/40 text-slate-100'
                        : 'border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2 h-2 rounded-xs shrink-0"
                        style={{ backgroundColor: part.swatch }}
                      />
                      <span className="truncate">{part.name}</span>
                    </span>
                    <span className="text-[11px] text-slate-500">→</span>
                  </button>
                ))}
              </div>
            </section>
          </div>

          <div className="p-3 border-t border-white/10 flex gap-2">
            <button
              type="button"
              onClick={() => sceneApiRef.current?.resetView()}
              className="flex-1 py-2 px-3 rounded-lg bg-[#172030] border border-white/10 hover:border-white/25 text-xs font-semibold text-slate-200"
            >
              रिसेट (Reset)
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
