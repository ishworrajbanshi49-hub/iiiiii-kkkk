import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { type HandFrameResult, MediaPipeHandTracker } from '../vision/handTracker';
import { ModelSoundEngine } from '../audio/modelSoundEngine';
import {
  buildAirPurifierModel,
  buildBatteryModel,
  buildFanModel,
  buildGeneratorModel,
  buildHeaterModel,
  buildLighterModel,
  buildMotorModel,
  buildMp40Model,
  buildMp5Model,
  buildRiceCookerModel,
  buildRouterModel,
  buildSmartBulbModel,
  buildTorchModel,
  type BuiltModelResult,
  getPartsForModel,
  type ModelId,
  type PartDef
} from '../three/batteryAndRouterModels';
import {
  buildBoyGirlModel,
  buildBoyModel,
  buildGirlModel
} from '../three/humanBodyModels';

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
  defaultRotX: number;
  defaultRotY: number;
}

interface PendingPlacement {
  modelId: ModelId;
  clientX?: number;
  clientY?: number;
}

const MODEL_MENU: ModelMenuMeta[] = [
  {
    id: 'boyGirl',
    title: 'Male & Female Human Anatomy (केटा र केटी शरीर रचना)',
    defaultRotX: 0.04,
    defaultRotY: 0.56
  },
  {
    id: 'boy',
    title: 'Male Human Anatomy (केटाको शरीर रचना)',
    defaultRotX: 0.04,
    defaultRotY: 0.52
  },
  {
    id: 'girl',
    title: 'Female Human Anatomy (केटीको शरीर रचना)',
    defaultRotX: 0.04,
    defaultRotY: 0.52
  },
  {
    id: 'battery',
    title: '21700 Li-Ion Battery (ब्याट्री)',
    defaultRotX: 0.14,
    defaultRotY: 0.4
  },
  {
    id: 'router',
    title: 'Wi-Fi 6E Router (राउटर)',
    defaultRotX: 0.38,
    defaultRotY: 0.48
  },
  {
    id: 'motor',
    title: '3-Phase Induction Motor (मोटर)',
    defaultRotX: 0.24,
    defaultRotY: 0.62
  },
  {
    id: 'generator',
    title: 'AC Power Generator (जेनेरेटर)',
    defaultRotX: 0.25,
    defaultRotY: -0.52
  },
  {
    id: 'lighter',
    title: 'Windproof Lighter (लाइटर)',
    defaultRotX: 0.16,
    defaultRotY: 0.46
  },
  {
    id: 'torch',
    title: 'Tactical LED Torch (टर्च)',
    defaultRotX: 0.22,
    defaultRotY: 0.72
  },
  {
    id: 'mp5',
    title: 'MP5 Submachine Gun (MP5)',
    defaultRotX: 0.14,
    defaultRotY: 0.34
  },
  {
    id: 'mp40',
    title: 'MP40 Submachine Gun (MP40)',
    defaultRotX: 0.14,
    defaultRotY: 0.34
  },
  {
    id: 'riceCooker',
    title: 'Smart Rice Cooker (राइस कुकर)',
    defaultRotX: 0.24,
    defaultRotY: 0.42
  },
  {
    id: 'fan',
    title: 'BLDC Pedestal Fan (फ्यान)',
    defaultRotX: 0.14,
    defaultRotY: -0.35
  },
  {
    id: 'smartBulb',
    title: 'Smart RGBW LED Bulb (स्मार्ट बल्ब)',
    defaultRotX: 0.18,
    defaultRotY: 0.4
  },
  {
    id: 'heater',
    title: 'Quartz Infrared Heater (हिटर)',
    defaultRotX: 0.16,
    defaultRotY: -0.32
  },
  {
    id: 'airPurifier',
    title: 'HEPA UV-C Air Purifier (एयर प्युरिफायर)',
    defaultRotX: 0.2,
    defaultRotY: 0.48
  }
];

function buildModelById(modelId: ModelId): BuiltModelResult {
  if (modelId === 'boyGirl') return buildBoyGirlModel();
  if (modelId === 'boy') return buildBoyModel();
  if (modelId === 'girl') return buildGirlModel();
  if (modelId === 'riceCooker') return buildRiceCookerModel();
  if (modelId === 'fan') return buildFanModel();
  if (modelId === 'smartBulb') return buildSmartBulbModel();
  if (modelId === 'heater') return buildHeaterModel();
  if (modelId === 'airPurifier') return buildAirPurifierModel();
  if (modelId === 'router') return buildRouterModel();
  if (modelId === 'motor') return buildMotorModel();
  if (modelId === 'generator') return buildGeneratorModel();
  if (modelId === 'lighter') return buildLighterModel();
  if (modelId === 'torch') return buildTorchModel();
  if (modelId === 'mp5') return buildMp5Model();
  if (modelId === 'mp40') return buildMp40Model();
  return buildBatteryModel();
}

function isValidModelId(value: string): value is ModelId {
  return (
    value === 'boyGirl' ||
    value === 'boy' ||
    value === 'girl' ||
    value === 'riceCooker' ||
    value === 'fan' ||
    value === 'smartBulb' ||
    value === 'heater' ||
    value === 'airPurifier' ||
    value === 'battery' ||
    value === 'router' ||
    value === 'motor' ||
    value === 'generator' ||
    value === 'lighter' ||
    value === 'torch' ||
    value === 'mp5' ||
    value === 'mp40'
  );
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

function ModelLogoIcon({
  id,
  active,
  sizeClass = 'w-10 h-10'
}: {
  id: ModelId;
  active: boolean;
  sizeClass?: string;
}) {
  if (id === 'boyGirl') {
    return (
      <svg viewBox="0 0 40 40" className={`${sizeClass} shrink-0`} fill="none" aria-hidden="true">
        {/* Male écorché silhouette + spine/heart */}
        <circle cx="13" cy="8.8" r="3.2" stroke={active ? '#ef4444' : '#f87171'} strokeWidth="1.9" />
        <path
          d="M8.5 18.5C8.5 15 10.6 13.5 13 13.5C15.4 13.5 17.5 15 17.5 18.5V25H15.5V34H10.5V25H8.5V18.5Z"
          stroke={active ? '#f87171' : 'currentColor'}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M13 12V24M10.5 16.5H15.5" stroke="#facc15" strokeWidth="1.2" strokeLinecap="round" />
        {/* Female écorché silhouette + wider pelvis + spine */}
        <circle cx="27" cy="9.2" r="3.1" stroke={active ? '#f43f5e' : '#fda4af'} strokeWidth="1.9" />
        <path
          d="M23.6 13.8H30.4L31.4 19L29.6 21.5L31.6 26H29.4V34H24.6V26H22.4L24.4 21.5L22.6 19L23.6 13.8Z"
          stroke={active ? '#fda4af' : 'currentColor'}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M27 12.3V24.5M24.8 16.8H29.2" stroke="#facc15" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === 'boy') {
    return (
      <svg viewBox="0 0 40 40" className={`${sizeClass} shrink-0`} fill="none" aria-hidden="true">
        <circle cx="20" cy="8.2" r="4" stroke={active ? '#ef4444' : '#f87171'} strokeWidth="2" />
        <path
          d="M12 19C12 15.2 15.2 13.5 20 13.5C24.8 13.5 28 15.2 28 19V25.5H24.8V35.2H15.2V25.5H12V19Z"
          stroke={active ? '#f87171' : 'currentColor'}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Golden CNS spine & brachial nerves */}
        <path
          d="M20 12.2V27.5M14.5 17.5L20 15.5L25.5 17.5M16.5 21.5H23.5"
          stroke="#facc15"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="21.4" cy="19.2" r="1.7" fill="#ef4444" />
      </svg>
    );
  }

  if (id === 'girl') {
    return (
      <svg viewBox="0 0 40 40" className={`${sizeClass} shrink-0`} fill="none" aria-hidden="true">
        <circle cx="20" cy="8.6" r="3.9" stroke={active ? '#f43f5e' : '#fda4af'} strokeWidth="2" />
        <path
          d="M14.8 14H25.2L26.8 19.2L24.2 22L27 26.8H24.2V35.2H15.8V26.8H13L15.8 22L13.2 19.2L14.8 14Z"
          stroke={active ? '#fda4af' : 'currentColor'}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Golden CNS spine & peripheral nerves */}
        <path
          d="M20 12.5V27.5M15.4 17.6L20 15.8L24.6 17.6M16.8 21.8H23.2"
          stroke="#facc15"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="21.3" cy="19.3" r="1.7" fill="#ef4444" />
      </svg>
    );
  }

  if (id === 'riceCooker') {
    return (
      <svg viewBox="0 0 40 40" className={`${sizeClass} shrink-0`} fill="none" aria-hidden="true">
        {/* Steam */}
        <path
          d="M16 9.5C15 7.5 17 6 16 4M24 9.5C23 7.5 25 6 24 4"
          stroke={active ? '#38bdf8' : '#7dd3fc'}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        {/* Lid & steam vent */}
        <path d="M10 16.5C10 13.5 14 11.5 20 11.5C26 11.5 30 13.5 30 16.5" stroke="currentColor" strokeWidth="2.1" />
        <rect x="17.5" y="10" width="5" height="2.2" rx="1" fill={active ? '#38bdf8' : '#94a3b8'} />
        {/* Side handles */}
        <path d="M6.5 19H9.5M30.5 19H33.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        {/* Cooker drum body */}
        <rect x="9" y="16.5" width="22" height="16.5" rx="3" stroke="currentColor" strokeWidth="2.1" />
        {/* Digital panel & warm LED */}
        <rect x="14.5" y="21" width="11" height="4.8" rx="1.2" stroke={active ? '#38bdf8' : '#7dd3fc'} strokeWidth="1.7" />
        <circle cx="20" cy="29" r="1.6" fill={active ? '#f59e0b' : '#94a3b8'} />
      </svg>
    );
  }

  if (id === 'fan') {
    return (
      <svg viewBox="0 0 40 40" className={`${sizeClass} shrink-0`} fill="none" aria-hidden="true">
        {/* Outer safety ring */}
        <circle cx="20" cy="17.5" r="11.5" stroke="currentColor" strokeWidth="2" />
        {/* Blades */}
        <path
          d="M20 17.5C20 12.5 24 9.5 25.5 12C27 14.5 23 17.5 20 17.5ZM20 17.5C24.5 19.5 25.5 24 22.8 25C20.2 26 19.5 21 20 17.5ZM20 17.5C15.8 20.2 12 18.5 13 15.8C14 13.2 17.8 15.5 20 17.5Z"
          stroke={active ? '#38bdf8' : '#7dd3fc'}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="17.5" r="2" fill={active ? '#f59e0b' : 'currentColor'} />
        {/* Pedestal neck & base */}
        <path d="M20 29V34.5M12.5 35H27.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === 'smartBulb') {
    return (
      <svg viewBox="0 0 40 40" className={`${sizeClass} shrink-0`} fill="none" aria-hidden="true">
        {/* Futuristic rays */}
        <path
          d="M20 3.5V6M9.5 8L11.5 10M30.5 8L28.5 10M6 17.5H8.5M31.5 17.5H34"
          stroke={active ? '#f59e0b' : '#38bdf8'}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        {/* Glass dome */}
        <path
          d="M14.5 25.5C12.2 23.8 11 21 11 18C11 13 15 9 20 9C25 9 29 13 29 18C29 21 27.8 23.8 25.5 25.5H14.5Z"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Smart RGB filament */}
        <path
          d="M17.5 25.5V19.5L20 16.5L22.5 19.5V25.5"
          stroke={active ? '#f59e0b' : '#38bdf8'}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* E27 screw base */}
        <path d="M15.5 28.5H24.5M16 31.5H24M17.5 34.5H22.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === 'heater') {
    return (
      <svg viewBox="0 0 40 40" className={`${sizeClass} shrink-0`} fill="none" aria-hidden="true">
        {/* Tower chassis */}
        <rect x="11" y="6" width="18" height="25.5" rx="3" stroke="currentColor" strokeWidth="2.1" />
        {/* Triple glowing quartz rods */}
        <path
          d="M15.5 11.5V25.5M20 11.5V25.5M24.5 11.5V25.5"
          stroke={active ? '#f97316' : '#fb923c'}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Protective cross wires */}
        <path d="M12.5 15.5H27.5M12.5 21.5H27.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        {/* Swivel base */}
        <path d="M9 34.5H31M20 31.5V34.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === 'airPurifier') {
    return (
      <svg viewBox="0 0 40 40" className={`${sizeClass} shrink-0`} fill="none" aria-hidden="true">
        {/* Clean air swirls */}
        <path
          d="M14 8.5C15.5 6.5 18 6.5 19.5 8M21 8.5C22.5 6.5 25 6.5 26.5 8"
          stroke={active ? '#38bdf8' : '#7dd3fc'}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        {/* Cylindrical purifier body */}
        <rect x="11" y="11" width="18" height="23.5" rx="3.5" stroke="currentColor" strokeWidth="2.1" />
        {/* PM2.5 AQI OLED ring */}
        <circle cx="20" cy="17.5" r="3" stroke={active ? '#38bdf8' : '#7dd3fc'} strokeWidth="1.9" />
        {/* 360 intake perforations */}
        <path
          d="M14.5 24.5H25.5M14.5 28H25.5M14.5 31.2H25.5"
          stroke={active ? '#818cf8' : '#94a3b8'}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }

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
        <rect x="14" y="6.5" width="9" height="4.5" rx="1.2" stroke="currentColor" strokeWidth="2" />
        <rect x="7" y="11" width="21" height="17" rx="3" stroke="currentColor" strokeWidth="2.1" />
        <path
          d="M11 15.5H24M11 19.5H24M11 23.5H24"
          stroke={active ? '#38bdf8' : '#94a3b8'}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path d="M28 14.5H31.5V24.5H28" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path
          d="M31.5 19.5H37"
          stroke={active ? '#f59e0b' : 'currentColor'}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M10 28L8.5 33H14M25 28L26.5 33H21"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (id === 'generator') {
    return (
      <svg viewBox="0 0 40 40" className={`${sizeClass} shrink-0`} fill="none" aria-hidden="true">
        <rect x="5" y="9" width="30" height="23" rx="3" stroke="currentColor" strokeWidth="2" />
        <rect x="9" y="11.5" width="18" height="4.5" rx="1.4" fill={active ? '#ef4444' : '#94a3b8'} />
        <rect x="8.5" y="18.5" width="12" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.9" />
        <circle cx="26.5" cy="23.5" r="4.8" stroke={active ? '#f59e0b' : 'currentColor'} strokeWidth="2" />
        <path
          d="M27.2 20.6L24.8 23.8H26.8L25.9 26.5L28.3 23.2H26.4L27.2 20.6Z"
          fill={active ? '#f59e0b' : '#cbd5e1'}
        />
        <path d="M8 32V34.5M32 32V34.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === 'lighter') {
    return (
      <svg viewBox="0 0 40 40" className={`${sizeClass} shrink-0`} fill="none" aria-hidden="true">
        {/* Flame */}
        <path
          d="M23.5 5.5C26 9 27.5 11.2 27.5 13.4C27.5 15.6 25.8 17.2 23.6 17.2C21.4 17.2 19.8 15.6 19.8 13.5C19.8 11.3 21.5 9.2 23.5 5.5Z"
          fill={active ? '#f97316' : '#f59e0b'}
        />
        <path
          d="M23.6 10.6C24.7 12.2 25.2 13.3 25.2 14.3C25.2 15.3 24.5 16.1 23.6 16.1C22.7 16.1 22 15.3 22 14.3C22 13.3 22.6 12.2 23.6 10.6Z"
          fill="#bae6fd"
        />
        {/* Open flip lid */}
        <path d="M13 18.5L7.5 12.5L11.5 9.5L16 15.5" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        {/* Flint wheel & chimney */}
        <circle cx="17.2" cy="17.8" r="2.2" stroke={active ? '#f59e0b' : '#94a3b8'} strokeWidth="1.8" />
        <rect x="20.5" y="17.5" width="6.5" height="3.5" rx="0.8" stroke="currentColor" strokeWidth="1.6" />
        {/* Lower metal case */}
        <rect x="12.5" y="21" width="16" height="14.5" rx="2.4" stroke="currentColor" strokeWidth="2.1" />
        <path d="M15.5 26H25.5" stroke={active ? '#f59e0b' : '#64748b'} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === 'torch') {
    return (
      <svg viewBox="0 0 40 40" className={`${sizeClass} shrink-0`} fill="none" aria-hidden="true">
        {/* Light rays */}
        <path
          d="M31.5 14L36.5 11M32.5 20H37.5M31.5 26L36.5 29"
          stroke={active ? '#38bdf8' : '#7dd3fc'}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* Flared head & bezel */}
        <path
          d="M22 14.5L28.5 12V28L22 25.5V14.5Z"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Barrel & tail switch */}
        <rect x="6.5" y="16" width="15.5" height="8" rx="1.8" stroke="currentColor" strokeWidth="2.1" />
        <rect x="12" y="14.2" width="3.5" height="1.8" rx="0.8" fill={active ? '#f59e0b' : '#94a3b8'} />
        <path d="M4.5 17.5V22.5" stroke={active ? '#f59e0b' : '#94a3b8'} strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === 'mp5') {
    return (
      <svg viewBox="0 0 40 40" className={`${sizeClass} shrink-0`} fill="none" aria-hidden="true">
        {/* Holo optic */}
        <rect x="14.5" y="11" width="6.5" height="3.5" rx="0.9" stroke={active ? '#38bdf8' : '#7dd3fc'} strokeWidth="1.7" />
        {/* Upper receiver & cocking tube */}
        <path
          d="M9 17.5H28.5V15H33.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="9" y="15.5" width="15.5" height="5.5" rx="1.2" stroke="currentColor" strokeWidth="1.9" />
        {/* Barrel & flash hider */}
        <path d="M24.5 18.2H36" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        {/* Collapsible stock */}
        <path d="M4.5 16.5H9M4.5 15.2V21.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        {/* Pistol grip */}
        <path d="M12.5 21L10.5 29H14L15.8 21" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
        {/* Curved MP5 magazine */}
        <path
          d="M19.5 21C19.5 25 20.5 29 22.8 32L26 30.8C24.2 28 23.4 24.5 23.4 21"
          stroke={active ? '#f59e0b' : '#cbd5e1'}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Muzzle spark */}
        <circle cx="37" cy="18.2" r="1.4" fill={active ? '#f59e0b' : '#38bdf8'} />
      </svg>
    );
  }

  if (id === 'mp40') {
    return (
      <svg viewBox="0 0 40 40" className={`${sizeClass} shrink-0`} fill="none" aria-hidden="true">
        {/* Tubular upper receiver & barrel */}
        <rect x="9.5" y="14.5" width="16" height="4.8" rx="1.2" stroke="currentColor" strokeWidth="1.9" />
        <path d="M25.5 16.9H36" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M26 19.3H31" stroke={active ? '#38bdf8' : '#7dd3fc'} strokeWidth="1.7" strokeLinecap="round" />
        {/* Underfolding stock */}
        <path
          d="M9.5 17L4.5 22.5M4.5 20V25"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        {/* Bakelite lower & grip */}
        <path d="M12 19.3L9.8 27.5H13.4L15.4 19.3" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
        {/* Vertical stick magazine */}
        <rect
          x="20"
          y="19.3"
          width="3.6"
          height="13.2"
          rx="0.9"
          stroke={active ? '#f59e0b' : '#cbd5e1'}
          strokeWidth="1.9"
        />
        {/* Muzzle highlight */}
        <circle cx="37" cy="16.9" r="1.4" fill={active ? '#f59e0b' : '#38bdf8'} />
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
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const handCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const trackerRef = useRef<MediaPipeHandTracker | null>(null);
  const soundEngineRef = useRef<ModelSoundEngine | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cursorElRef = useRef<HTMLDivElement | null>(null);
  const latestHandRef = useRef<HandFrameResult | null>(null);
  const pendingPlacementRef = useRef<PendingPlacement | null>(null);
  const handLoopTimerRef = useRef<number | null>(null);
  const menuCardRefs = useRef<Partial<Record<ModelId, HTMLButtonElement | null>>>({});
  const logoListRef = useRef<HTMLDivElement | null>(null);

  const dragActiveRef = useRef(false);
  const droppedDuringDragRef = useRef(false);
  const suppressClickAfterDragRef = useRef(false);

  const [gpuGlassBlur, setGpuGlassBlur] = useState(true);
  const [cameraActive, setCameraActive] = useState(false);
  const [fingerCount, setFingerCount] = useState(0);
  const [isTwoFingerScrolling, setIsTwoFingerScrolling] = useState(false);
  const [activeModel, setActiveModel] = useState<ModelId>('boyGirl');
  const [hoveredMenuModel, setHoveredMenuModel] = useState<ModelId | null>(null);
  const [heldMenuModel, setHeldMenuModel] = useState<ModelId | null>(null);
  const [draggingModelId, setDraggingModelId] = useState<ModelId | null>(null);
  const [isDragOverStage, setIsDragOverStage] = useState(false);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [chips, setChips] = useState<ProjectedChip[]>([]);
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
    activeModel: 'boyGirl' as ModelId,
    heldMenuModel: null as ModelId | null,
    heldByOneFinger: false,
    oneFingerHoverId: null as ModelId | null,
    oneFingerHoverFrames: 0,
    isDragActive: false,
    fistClearStreak: 0,
    tenFingerStreak: 0,
    prevTenFingers: false,
    lightOn: false,
    selectedPartId: null as string | null,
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
    targetRotX: 0.04,
    targetRotY: 0.56,
    targetRotZ: 0,
    shellVisible: true,
    isGrabbing: false,
    cameraActive: false,
    lastHandX: null as number | null,
    lastHandY: null as number | null,
    lastScrollY: null as number | null,
    lastHandRoll: null as number | null,
    userDraggingOrbit: false
  });

  const sceneApiRef = useRef<{
    dropModelOnCanvas: (placement: PendingPlacement) => boolean;
    queueModelPlacement: (placement: PendingPlacement) => void;
    applyMode: (nextMode: GestureMode) => void;
    setOuterShellVisible: (visible: boolean) => void;
    setLightActive: (active: boolean, fromTenFingers?: boolean) => void;
    selectPart: (partId: string | null) => void;
    resetView: () => void;
    handleResize: () => void;
  } | null>(null);

  const isInsideCanvasBoundary = useCallback((clientX: number, clientY: number): boolean => {
    const el = canvasElRef.current ?? mountRef.current;
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom
    );
  }, []);

  const uiSyncRef = useRef({
    lastFingerCount: 0,
    lastHoveredMenu: null as ModelId | null,
    lastHeldMenu: null as ModelId | null,
    lastTwoFingerScrolling: false,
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
  // - 1-Finger Drag Logo onto Stage -> Release/Open/Curl to Place (Disposes Old Model)
  // - 2-Finger Pinch & Drag also supported
  // - 3 Fingers: Rotate Active 3D Model
  // - 5 Fingers: Explode Parts & Show Labels
  // - 10 Fingers (Both Hands): Activate / Turn ON Device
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
          s.heldByOneFinger = false;
          s.oneFingerHoverId = null;
          s.oneFingerHoverFrames = 0;
          s.isDragActive = dragActiveRef.current;
          s.fistClearStreak = 0;
          s.tenFingerStreak = 0;
          s.prevTenFingers = false;
          s.pinchedButtonEl = null;
          s.prevPinching = false;
          s.lastHandX = null;
          s.lastHandY = null;
          s.lastScrollY = null;
          s.lastHandRoll = null;

          if (u.lastFingerCount !== 0) {
            u.lastFingerCount = 0;
            setFingerCount(0);
          }
          if (u.lastHoveredMenu !== null) {
            u.lastHoveredMenu = null;
            setHoveredMenuModel(null);
          }
          if (u.lastHeldMenu !== null) {
            u.lastHeldMenu = null;
            setHeldMenuModel(null);
          }
          if (u.lastTwoFingerScrolling) {
            u.lastTwoFingerScrolling = false;
            setIsTwoFingerScrolling(false);
          }
          syncCursorMeta(false, false, null, false);
        } else {
          const count = hand.fingerCount;
          if (count !== u.lastFingerCount) {
            u.lastFingerCount = count;
            setFingerCount(count);
          }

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

          // Hit-test the logo cards within the visible scroll viewport
          const listRect = logoListRef.current?.getBoundingClientRect();
          let menuHit: ModelId | null = null;
          for (const meta of MODEL_MENU) {
            const el = menuCardRefs.current[meta.id];
            if (!el) continue;
            const r = el.getBoundingClientRect();
            const topBound = listRect ? Math.max(r.top, listRect.top) : r.top;
            const bottomBound = listRect ? Math.min(r.bottom, listRect.bottom) : r.bottom;
            if (bottomBound <= topBound) continue;
            if (
              screenX >= r.left - 10 &&
              screenX <= r.right + 10 &&
              screenY >= topBound - 6 &&
              screenY <= bottomBound + 6
            ) {
              menuHit = meta.id;
              break;
            }
          }

          if (u.lastHoveredMenu !== menuHit) {
            u.lastHoveredMenu = menuHit;
            setHoveredMenuModel(menuHit);
          }

          const insideCanvas = isInsideCanvasBoundary(screenX, screenY);

          const pinchStarted = hand.isPinching && !s.prevPinching;
          const pinchReleased = !hand.isPinching && s.prevPinching;
          s.prevPinching = hand.isPinching;

          // 1. Pinch Start: Grab menu logo OR capture UI button
          if (pinchStarted) {
            s.lastScrollY = null;
            if (menuHit && !s.heldMenuModel) {
              s.heldMenuModel = menuHit;
              s.heldByOneFinger = false;
              s.isDragActive = true;
              s.pinchedButtonEl = null;
            } else if (!s.heldMenuModel) {
              s.pinchedButtonEl = (hitEl?.closest('button') as HTMLButtonElement | null) ?? null;
            }
          }

          // 2. While Pinching & Dragging Logo: Highlight canvas only when inside boundary;
          // on release inside canvas boundary, immediately dispose old model and load new model
          if (s.heldMenuModel) {
            if (hand.isPinching) {
              s.isDragActive = true;
              setIsDragOverStage(insideCanvas);
            } else if (pinchReleased) {
              const modelToPlace = s.heldMenuModel;
              s.heldMenuModel = null;
              s.heldByOneFinger = false;
              s.isDragActive = dragActiveRef.current;
              setIsDragOverStage(false);

              if (insideCanvas) {
                api?.dropModelOnCanvas({
                  modelId: modelToPlace,
                  clientX: screenX,
                  clientY: screenY
                });
              } else if (menuHit === modelToPlace) {
                api?.dropModelOnCanvas({
                  modelId: modelToPlace
                });
              }
            }
          } else if (pinchReleased && s.pinchedButtonEl) {
            const releaseBtn = hitEl?.closest('button') as HTMLButtonElement | null;
            if (releaseBtn === s.pinchedButtonEl) {
              releaseBtn.click();
            }
            s.pinchedButtonEl = null;
          }

          let scrollingLogosNow = false;

          // 4. Non-drag gestures (only when NOT holding/dragging a menu logo)
          if (!hand.isPinching && !s.heldMenuModel && !s.isDragActive) {
            if (count === 10 && hand.handCount === 2) {
              // 10 Fingers (Both Hands): Switch ON/OFF Lighting Nodes
              s.lastScrollY = null;
              s.fistClearStreak = 0;
              s.tenFingerStreak += 1;
              if (s.tenFingerStreak >= 2 && !s.prevTenFingers) {
                s.prevTenFingers = true;
                api?.setLightActive(!s.lightOn, true);
              }
            } else {
              s.tenFingerStreak = 0;
              if (count < 8) {
                s.prevTenFingers = false;
              }

              if (count === 2 && hand.handCount === 1) {
                const logoListEl = logoListRef.current;
                const overLogoMenu =
                  Boolean(listRect) &&
                  screenX >= (listRect as DOMRect).left &&
                  screenX <= (listRect as DOMRect).right &&
                  screenY >= (listRect as DOMRect).top &&
                  screenY <= (listRect as DOMRect).bottom;

                s.fistClearStreak = 0;
                if (overLogoMenu && logoListEl) {
                  // 2 Open Fingers over menu: Scroll Logo Grid
                  scrollingLogosNow = true;
                  s.isGrabbing = false;
                  if (s.mode !== 'summon') api?.applyMode('summon');
                  if (s.lastScrollY !== null) {
                    const dy = hand.cursorY - s.lastScrollY;
                    if (Math.abs(dy) > 0.0018) {
                      logoListEl.scrollTop += dy * 1250;
                    }
                  }
                  s.lastScrollY = hand.cursorY;
                } else {
                  // 2 Open Fingers over stage: Drag / Move Active 3D Model smoothly
                  s.lastScrollY = null;
                  s.isGrabbing = true;
                  if (s.mode === 'standby') api?.applyMode('summon');
                  if (s.lastHandX !== null && s.lastHandY !== null) {
                    const dx = hand.palmX - s.lastHandX;
                    const dy = hand.palmY - s.lastHandY;
                    s.targetPosX = THREE.MathUtils.clamp(s.targetPosX + dx * 6.8, -3.2, 3.2);
                    s.targetPosY = THREE.MathUtils.clamp(s.targetPosY - dy * 5.2, -1.25, 1.8);
                  }
                }
              } else {
                s.lastScrollY = null;
                s.isGrabbing = false;

                if (count === 0) {
                  s.fistClearStreak += 1;
                  if (s.fistClearStreak >= 2 && s.mode !== 'standby') {
                    api?.applyMode('standby');
                  }
                  if (s.fistClearStreak >= 3 && s.lightOn) {
                    api?.setLightActive(false);
                  }
                } else if (count === 1 || count === 4 || menuHit) {
                  s.fistClearStreak = 0;
                  if (s.mode !== 'summon') api?.applyMode('summon');
                } else if (count === 3) {
                  // 3 Fingers: Rotate Active 3D Model
                  s.fistClearStreak = 0;
                  if (s.mode !== 'rotate') api?.applyMode('rotate');
                  if (s.lastHandX !== null && s.lastHandY !== null) {
                    s.targetRotY += (hand.palmX - s.lastHandX) * 7.0;
                    s.targetRotX = THREE.MathUtils.clamp(
                      s.targetRotX + (hand.palmY - s.lastHandY) * 4.6,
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
                } else if (count === 5 && hand.handCount === 1) {
                  // 5 Fingers: Explode Parts & Show Labels
                  s.fistClearStreak = 0;
                  if (s.mode !== 'explode') api?.applyMode('explode');
                  const spread = THREE.MathUtils.clamp(0.75 + hand.handOpenness * 0.25, 0.72, 1.0);
                  s.targetExplode = spread;
                  const wantShell = spread <= 0.94;
                  if (wantShell !== s.shellVisible) {
                    api?.setOuterShellVisible(wantShell);
                  }
                  if (s.lastHandX !== null && s.lastHandY !== null) {
                    s.targetRotY += (hand.palmX - s.lastHandX) * 6.0;
                    s.targetRotX = THREE.MathUtils.clamp(
                      s.targetRotX + (hand.palmY - s.lastHandY) * 3.8,
                      -1.15,
                      1.15
                    );
                  }
                } else {
                  s.fistClearStreak = 0;
                }
              }
            }
          } else {
            s.lastScrollY = null;
            s.fistClearStreak = 0;
            s.tenFingerStreak = 0;
          }

          if (u.lastTwoFingerScrolling !== scrollingLogosNow) {
            u.lastTwoFingerScrolling = scrollingLogosNow;
            setIsTwoFingerScrolling(scrollingLogosNow);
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
  }, [isInsideCanvasBoundary, stopHandLoop, syncCursorMeta, syncCursorPos]);

  // =========================================================================
  // Dedicated Three.js Render Loop (Single Active Model + Disposal on Load)
  // =========================================================================
  useEffect(() => {
    const mountEl = mountRef.current;
    if (!mountEl) return;

    const tracker = new MediaPipeHandTracker();
    trackerRef.current = tracker;
    const soundEngine = new ModelSoundEngine();
    soundEngineRef.current = soundEngine;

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

    setGpuGlassBlur(!isSoftwareGl);

    const stageWInit = Math.max(1, mountEl.clientWidth);
    const stageHInit = Math.max(1, mountEl.clientHeight);
    const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'default',
      preserveDrawingBuffer: false
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(dpr);
    renderer.setSize(stageWInit, stageHInit);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    canvasElRef.current = renderer.domElement;
    mountEl.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => e.preventDefault();
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060911);
    scene.fog = new THREE.FogExp2(0x060911, 0.032);

    const camera = new THREE.PerspectiveCamera(42, stageWInit / stageHInit, 0.1, 100);
    camera.position.set(4.8, 2.3, 6.2);

    const composer = new EffectComposer(renderer);
    composer.setPixelRatio(dpr);
    composer.setSize(stageWInit, stageHInit);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(stageWInit, stageHInit),
      0.64,
      0.52,
      0.72
    );
    composer.addPass(bloomPass);
    const outputPass = new OutputPass();
    composer.addPass(outputPass);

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

    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0b1020, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff2e2, 1.85);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(isSoftwareGl ? 512 : 1024, isSoftwareGl ? 512 : 1024);
    keyLight.shadow.camera.near = 1.5;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -4.2;
    keyLight.shadow.camera.right = 4.2;
    keyLight.shadow.camera.top = 4.2;
    keyLight.shadow.camera.bottom = -4.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);
    scene.add(keyLight.target);

    // Lighting nodes controlled by the 10-finger gesture switch loop (start OFF at 0)
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0);
    rimLight.position.set(-5, 3.2, -5);
    scene.add(rimLight);

    const cyberLight = new THREE.DirectionalLight(0x818cf8, 0);
    cyberLight.position.set(4.5, 2.2, -6);
    scene.add(cyberLight);

    const holoAccentLight = new THREE.PointLight(0x22d3ee, 0, 14);
    holoAccentLight.position.set(0, -1.9, 2.4);
    scene.add(holoAccentLight);

    const stageGlowSpot = new THREE.SpotLight(0x38bdf8, 0, 16, Math.PI / 4, 0.55, 1.2);
    stageGlowSpot.position.set(0, 5.2, 2.2);
    stageGlowSpot.target.position.set(0, 0.1, 0);
    scene.add(stageGlowSpot);
    scene.add(stageGlowSpot.target);

    const lightingSwitchNodes: Array<{
      node: THREE.DirectionalLight | THREE.PointLight | THREE.SpotLight;
      targetIntensity: number;
      pulseAmp: number;
      pulseFreq: number;
    }> = [
      { node: rimLight, targetIntensity: 2.55, pulseAmp: 0, pulseFreq: 0 },
      { node: cyberLight, targetIntensity: 2.05, pulseAmp: 0, pulseFreq: 0 },
      { node: holoAccentLight, targetIntensity: 3.1, pulseAmp: 0.35, pulseFreq: 2.8 },
      { node: stageGlowSpot, targetIntensity: 4.6, pulseAmp: 0.45, pulseFreq: 3.4 }
    ];

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 7.2),
      new THREE.MeshBasicMaterial({
        map: createRadialShadowTexture(),
        transparent: true,
        depthWrite: false,
        opacity: 0.42
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.37;
    scene.add(shadowPlane);

    const shadowReceiverMat = new THREE.ShadowMaterial({ opacity: 0.52 });
    const shadowReceiverFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      shadowReceiverMat
    );
    shadowReceiverFloor.rotation.x = -Math.PI / 2;
    shadowReceiverFloor.position.y = -2.355;
    shadowReceiverFloor.receiveShadow = true;
    scene.add(shadowReceiverFloor);

    const floorRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.35, 1.35, 2.1),
      toneMapped: false,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide
    });
    const floorRing = new THREE.Mesh(new THREE.RingGeometry(2.42, 2.46, 48), floorRingMat);
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = -2.38;
    scene.add(floorRing);

    const floorRingInnerMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.75, 0.9, 2.2),
      toneMapped: false,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide
    });
    const floorRingInner = new THREE.Mesh(new THREE.RingGeometry(1.75, 1.79, 48), floorRingInnerMat);
    floorRingInner.rotation.x = -Math.PI / 2;
    floorRingInner.position.y = -2.375;
    scene.add(floorRingInner);

    const enableModelShadows = (root: THREE.Object3D) => {
      root.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          const mat = mesh.material as THREE.Material | THREE.Material[];
          const firstMat = Array.isArray(mat) ? mat[0] : mat;
          const isAdditiveFx =
            Boolean(firstMat && firstMat.blending === THREE.AdditiveBlending) ||
            Boolean(firstMat && firstMat.depthWrite === false);
          mesh.castShadow = !isAdditiveFx;
          mesh.receiveShadow = !isAdditiveFx;
        }
      });
    };

    const subjectGroup = new THREE.Group();
    subjectGroup.position.set(0, 0.1, 0);
    scene.add(subjectGroup);

    let activeBuilt: BuiltModelResult | null = buildBoyGirlModel();
    let activeDefs: PartDef[] = getPartsForModel('boyGirl');
    enableModelShadows(activeBuilt.group);
    subjectGroup.rotation.set(0.04, 0.56, 0);
    subjectGroup.add(activeBuilt.group);

    const clickRaycaster = new THREE.Raycaster();
    clickRaycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();
    const handRaycaster = new THREE.Raycaster();
    handRaycaster.layers.set(1);
    const _handNdc = new THREE.Vector2();
    const _dragHit = new THREE.Vector3();
    const _projVec = new THREE.Vector3();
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

    const setLightActive = (active: boolean, fromTenFingers = false, silent = false) => {
      // Lighting switch turns ON strictly when 10-finger gesture is recognized
      if (active && !fromTenFingers) return;
      const prevActive = stateRef.current.lightOn;
      stateRef.current.lightOn = active;
      if (!silent && prevActive !== active) {
        soundEngine.unlock();
        soundEngine.emit({
          type: 'activate',
          modelId: stateRef.current.activeModel,
          active
        });
      }
    };

    const selectPart = (partId: string | null) => {
      stateRef.current.selectedPartId = partId;
      setSelectedPartId(partId);
      if (!activeBuilt) return;
      for (const d of activeDefs) {
        const obj = activeBuilt.partObjects[d.id];
        if (!obj) continue;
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
      }
    };

    const disposeCurrentActiveModel = () => {
      soundEngine.emit({ type: 'dispose' });
      subjectGroup.visible = false;
      if (activeBuilt) {
        subjectGroup.remove(activeBuilt.group);
        activeBuilt.dispose();
        activeBuilt = null;
      }
      while (subjectGroup.children.length > 0) {
        subjectGroup.remove(subjectGroup.children[0]);
      }
      subjectGroup.clear();
    };

    const applyMode = (nextMode: GestureMode) => {
      const s = stateRef.current;
      const prevExploded = s.mode === 'explode';
      const nextExploded = nextMode === 'explode';
      s.mode = nextMode;
      if (prevExploded !== nextExploded) {
        soundEngine.emit({
          type: 'explode',
          modelId: s.activeModel,
          exploded: nextExploded
        });
      }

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

      selectPart(null);
      setChips([]);
      disposeCurrentActiveModel();

      const nextBuilt = buildModelById(modelId);
      const nextDefs = getPartsForModel(modelId);
      for (const def of nextDefs) {
        const obj = nextBuilt.partObjects[def.id];
        if (obj) obj.position.set(...def.basePos);
      }

      enableModelShadows(nextBuilt.group);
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
      setLightActive(false, false, true);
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

      soundEngine.unlock();
      soundEngine.emit({ type: 'enter', modelId });
    };

    const queueModelPlacement = (placement: PendingPlacement) => {
      if (stateRef.current.isDragActive || dragActiveRef.current) return;
      pendingPlacementRef.current = placement;
    };

    const dropModelOnCanvas = (placement: PendingPlacement): boolean => {
      if (typeof placement.clientX === 'number' && typeof placement.clientY === 'number') {
        if (!isInsideCanvasBoundary(placement.clientX, placement.clientY)) {
          return false;
        }
      }
      pendingPlacementRef.current = null;
      commitModelPlacement(placement);
      return true;
    };

    const resetView = () => {
      camera.position.set(4.8, 2.3, 6.2);
      controls.target.set(0, 0.15, 0);
      controls.update();
      const s = stateRef.current;
      const meta = MODEL_MENU.find((m) => m.id === s.activeModel);
      s.isGrabbing = false;
      s.heldMenuModel = null;
      s.heldByOneFinger = false;
      s.oneFingerHoverId = null;
      s.oneFingerHoverFrames = 0;
      s.isDragActive = false;
      s.targetPosX = 0;
      s.targetPosY = 0.1;
      s.targetPosZ = 0;
      s.targetRotX = meta?.defaultRotX ?? 0.14;
      s.targetRotY = meta?.defaultRotY ?? 0.4;
      s.targetRotZ = 0;
      setHeldMenuModel(null);
      setOuterShellVisible(true);
      setLightActive(false);
      selectPart(null);
      setChips([]);
      applyMode('summon');
    };

    const handleResize = () => {
      const w = Math.max(1, mountEl.clientWidth);
      const h = Math.max(1, mountEl.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
      bloomPass.resolution.set(w, h);
    };

    sceneApiRef.current = {
      dropModelOnCanvas,
      queueModelPlacement,
      applyMode,
      setOuterShellVisible,
      setLightActive,
      selectPart,
      resetView,
      handleResize
    };

    let pointerDownPos = { x: 0, y: 0 };
    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!activeBuilt) return;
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
      shadowReceiverFloor.position.x = s.currentPosX;
      shadowReceiverFloor.position.z = s.currentPosZ;
      keyLight.position.set(s.currentPosX + 5, 8, s.currentPosZ + 5);
      keyLight.target.position.set(s.currentPosX, 0.1, s.currentPosZ);
      stageGlowSpot.target.position.set(s.currentPosX, 0.1, s.currentPosZ);

      if (
        !s.isDragActive &&
        (s.mode === 'rotate' || s.mode === 'explode') &&
        !s.cameraActive &&
        !s.userDraggingOrbit
      ) {
        s.targetRotY += delta * (s.mode === 'rotate' ? 0.95 : 0.42);
      }

      subjectGroup.rotation.y = THREE.MathUtils.damp(subjectGroup.rotation.y, s.targetRotY, 8.0, delta);
      subjectGroup.rotation.x = THREE.MathUtils.damp(subjectGroup.rotation.x, s.targetRotX, 8.0, delta);
      subjectGroup.rotation.z = THREE.MathUtils.damp(subjectGroup.rotation.z, s.targetRotZ, 8.0, delta);

      const stageW = mountEl.clientWidth;
      const stageH = mountEl.clientHeight;
      const showLabels = s.currentExplode > 0.35;
      const nextChips: ProjectedChip[] = [];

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
        activeBuilt.updateDynamic(elapsed, s.currentExplode, s.lightOn);
      }

      // Lighting node switch loop: turns ON lighting nodes ONLY after 10-finger gesture is active
      for (let i = 0; i < lightingSwitchNodes.length; i++) {
        const entry = lightingSwitchNodes[i];
        const goal = s.lightOn
          ? entry.targetIntensity +
            (entry.pulseAmp > 0 ? Math.sin(elapsed * entry.pulseFreq) * entry.pulseAmp : 0)
          : 0;
        entry.node.intensity = THREE.MathUtils.damp(entry.node.intensity, goal, 7.5, delta);
        entry.node.visible = entry.node.intensity > 0.01;
      }

      floorRingMat.opacity = s.lightOn
        ? 0.58 + Math.sin(elapsed * 2.4) * 0.05
        : 0.22;
      floorRingInnerMat.opacity = s.lightOn
        ? 0.5 + Math.cos(elapsed * 3.1) * 0.05
        : 0.16;
      floorRing.rotation.z = elapsed * (s.lightOn ? 0.24 : 0.06);
      floorRingInner.rotation.z = -elapsed * (s.lightOn ? 0.34 : 0.09);

      bloomPass.strength = THREE.MathUtils.damp(
        bloomPass.strength,
        s.lightOn ? 1.22 : 0.28,
        6.0,
        delta
      );

      controls.update();
      if (isSoftwareGl) {
        renderer.render(scene, camera);
      } else {
        composer.render();
      }

      if (nowMs - lastUiSyncAt > 95) {
        lastUiSyncAt = nowMs;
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
      disposeCurrentActiveModel();
      soundEngine.dispose();
      soundEngineRef.current = null;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      tracker.dispose();
      keyLight.dispose();
      rimLight.dispose();
      cyberLight.dispose();
      holoAccentLight.dispose();
      stageGlowSpot.dispose();
      shadowPlane.geometry.dispose();
      (shadowPlane.material as THREE.MeshBasicMaterial).map?.dispose();
      (shadowPlane.material as THREE.MeshBasicMaterial).dispose();
      shadowReceiverFloor.geometry.dispose();
      shadowReceiverMat.dispose();
      floorRing.geometry.dispose();
      floorRingMat.dispose();
      floorRingInner.geometry.dispose();
      floorRingInnerMat.dispose();
      bloomPass.dispose();
      composer.dispose();
      renderer.dispose();
      if (canvasElRef.current === renderer.domElement) {
        canvasElRef.current = null;
      }
      if (renderer.domElement.parentElement === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, [isInsideCanvasBoundary, stopHandLoop]);

  const stopCamera = useCallback(() => {
    stateRef.current.cameraActive = false;
    stateRef.current.isGrabbing = false;
    stateRef.current.heldMenuModel = null;
    stateRef.current.heldByOneFinger = false;
    stateRef.current.oneFingerHoverId = null;
    stateRef.current.oneFingerHoverFrames = 0;
    stateRef.current.isDragActive = dragActiveRef.current;
    stateRef.current.fistClearStreak = 0;
    stateRef.current.tenFingerStreak = 0;
    stateRef.current.prevTenFingers = false;
    stateRef.current.pinchedButtonEl = null;
    stateRef.current.prevPinching = false;
    stateRef.current.lastHandX = null;
    stateRef.current.lastHandY = null;
    stateRef.current.lastScrollY = null;
    stateRef.current.lastHandRoll = null;
    uiSyncRef.current.lastTwoFingerScrolling = false;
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
    uiSyncRef.current.lastFingerCount = 0;
    setFingerCount(0);
    setCameraActive(false);
    setIsTwoFingerScrolling(false);
    setHeldMenuModel(null);
    setHoveredMenuModel(null);
    syncCursorMeta(false, false, null, false);
  }, [stopHandLoop, syncCursorMeta]);

  const startCamera = useCallback(async () => {
    const tracker = trackerRef.current;
    const video = videoRef.current;
    const canvas = handCanvasRef.current;
    if (!tracker || !video || !canvas) return;
    try {
      await tracker.init();
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraActive(false);
        return;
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
          setCameraActive(false);
          stopHandLoop();
        };
      }
      video.srcObject = stream;
      await video.play();
      canvas.width = 240;
      canvas.height = 180;
      stateRef.current.cameraActive = true;
      setCameraActive(true);
      startHandLoop();
    } catch {
      setCameraActive(false);
      // Camera permission denied or unavailable; mouse drag/click remains active
    }
  }, [startHandLoop, stopHandLoop]);

  useEffect(() => {
    void startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  const activeParts = getPartsForModel(activeModel);
  const selectedDef = activeParts.find((p) => p.id === selectedPartId) ?? null;

  return (
    <div className="flex flex-col md:flex-row w-screen h-screen overflow-hidden bg-[#060911] text-slate-100 relative">
      {/* Futuristic ambient glow layer beneath dark glassmorphism panels */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_82%_18%,rgba(56,189,248,0.15),transparent_42%),radial-gradient(circle_at_24%_22%,rgba(129,140,248,0.12),transparent_45%),radial-gradient(circle_at_78%_84%,rgba(245,158,11,0.11),transparent_44%)] z-0"
      />

      {/* Webpage Hand-Tracked Cursor (2-Finger Pinch & Drag Logo -> Release on Stage) */}
      <div
        ref={cursorElRef}
        className={`fixed -translate-x-1/2 -translate-y-1/2 pointer-events-none z-50 transition-transform duration-75 ${
          cursorMeta.visible ? 'flex items-center gap-2' : 'hidden'
        }`}
        aria-hidden="true"
      >
        <span
          className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-transform ${
            cursorMeta.pinching
              ? 'border-amber-400 bg-amber-400/35 scale-90 shadow-[0_0_16px_rgba(245,158,11,0.45)]'
              : cursorMeta.oneFinger
              ? 'border-sky-400 bg-sky-400/25 scale-105 shadow-[0_0_14px_rgba(56,189,248,0.35)]'
              : 'border-sky-400/80 bg-sky-400/15 scale-100'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              cursorMeta.pinching ? 'bg-amber-300' : 'bg-sky-300'
            }`}
          />
        </span>
        {cursorMeta.holding && (
          <span
            className={`p-2 rounded-xl bg-[#0a101d]/75 border border-amber-400/70 text-white flex items-center justify-center shadow-[0_12px_32px_rgba(0,0,0,0.6),0_0_20px_rgba(245,158,11,0.22)] ring-1 ring-inset ring-white/10 ${
              gpuGlassBlur ? 'backdrop-blur-md' : ''
            }`}
          >
            <ModelLogoIcon id={cursorMeta.holding} active sizeClass="w-8 h-8" />
          </span>
        )}
      </div>

      {/* Primary 3D WebGL Stage */}
      <main
        onDragOver={(e) => {
          e.preventDefault();
          const inside = isInsideCanvasBoundary(e.clientX, e.clientY);
          e.dataTransfer.dropEffect = inside ? 'copy' : 'none';
          if (isDragOverStage !== inside) setIsDragOverStage(inside);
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

          if (targetId && isInsideCanvasBoundary(e.clientX, e.clientY)) {
            droppedDuringDragRef.current = true;
            soundEngineRef.current?.unlock();
            sceneApiRef.current?.dropModelOnCanvas({
              modelId: targetId,
              clientX: e.clientX,
              clientY: e.clientY
            });
          }
        }}
        className={`relative flex-1 min-w-0 h-[55vh] md:h-full bg-[radial-gradient(circle_at_48%_45%,#141e33_0%,#060911_74%)] transition-shadow z-10 ${
          isDragOverStage || heldMenuModel ? 'ring-2 ring-inset ring-amber-400/70' : ''
        }`}
      >
        <div ref={mountRef} className="absolute inset-0 w-full h-full" aria-label="3D Interactive Viewport" />

        {/* Projected 3D Part Labels (Visible on 5-Finger Exploded View) */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
          {chips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => sceneApiRef.current?.selectPart(chip.id)}
              style={{ left: `${chip.x}px`, top: `${chip.y}px` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto px-2 py-0.5 rounded-lg text-[10px] font-semibold whitespace-nowrap border transition-colors ring-1 ring-inset ring-white/10 shadow-[0_8px_24px_rgba(0,0,0,0.5)] ${
                gpuGlassBlur ? 'backdrop-blur-md' : ''
              } ${
                selectedPartId === chip.id
                  ? 'bg-[#121d32]/82 border-amber-400/80 text-white shadow-[0_0_20px_rgba(245,158,11,0.28)]'
                  : 'bg-[#0a101d]/68 border-white/15 text-slate-100 hover:border-sky-400/70'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Selected Part Inspector (Dark Glassmorphism) */}
        {selectedDef && (
          <section
            aria-live="polite"
            className={`absolute bottom-6 left-6 z-20 max-w-[330px] bg-[#0a101d]/70 border border-white/15 rounded-2xl p-4 space-y-2 shadow-[0_20px_50px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-white/10 ${
              gpuGlassBlur ? 'backdrop-blur-xl' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-slate-100">
                {selectedDef.nepali} ({selectedDef.name})
              </h2>
              <button
                type="button"
                onClick={() => sceneApiRef.current?.selectPart(null)}
                className="bg-white/[0.06] hover:bg-white/[0.14] border border-white/15 text-slate-300 hover:text-white rounded-md px-2 py-0.5 text-[11px] transition-colors whitespace-nowrap shrink-0"
              >
                बन्द
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-300/90">{selectedDef.desc}</p>
            <div className="font-mono text-[11px] text-sky-400 tabular-nums">{selectedDef.spec}</div>
          </section>
        )}

      </main>

      {/* Glassmorphism Panel: Original MacBook Camera Option at Top + 2-Column Model Selection Grid */}
      <aside
        aria-label="3D Model Selection"
        className={`w-full md:w-[292px] shrink-0 h-[42vh] md:h-full bg-[#070b14]/48 border-t md:border-t-0 md:border-l border-white/10 shadow-[-24px_0_70px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-white/[0.05] flex flex-col z-20 ${
          gpuGlassBlur ? 'backdrop-blur-2xl' : ''
        }`}
      >
        <div className="p-3.5 border-b border-white/10 shrink-0 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngineRef.current?.unlock();
              if (cameraActive) {
                stopCamera();
              } else {
                void startCamera();
              }
            }}
            aria-label={cameraActive ? 'MacBook Camera On' : 'MacBook Camera Off'}
            aria-pressed={cameraActive}
            className={`w-full px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2.5 transition-all cursor-pointer ring-1 ring-inset ring-white/[0.05] ${
              gpuGlassBlur ? 'backdrop-blur-xl' : ''
            } ${
              cameraActive
                ? 'border-sky-400/55 bg-sky-500/14 text-slate-100 shadow-[0_0_20px_rgba(56,189,248,0.18)] hover:bg-sky-500/20'
                : 'border-white/10 bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08] hover:border-white/25'
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`w-4 h-4 shrink-0 ${cameraActive ? 'text-sky-300' : 'text-slate-400'}`}
                aria-hidden="true"
              >
                <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                <circle cx="12" cy="13" r="3" />
              </svg>
              <span className="text-xs font-semibold tracking-wide truncate">MacBook Camera</span>
            </span>
            <span className="flex items-center gap-1.5 shrink-0 font-mono text-[10px] tabular-nums">
              <span
                className={`w-2 h-2 rounded-full ${
                  cameraActive
                    ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]'
                    : 'bg-slate-500'
                }`}
              />
              <span className={cameraActive ? 'text-emerald-300' : 'text-slate-400'}>
                {cameraActive ? `${fingerCount}F` : 'OFF'}
              </span>
            </span>
          </button>

          <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-black/55 border border-white/10 ring-1 ring-inset ring-white/[0.05]">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover -scale-x-100 transition-opacity duration-200 ${
                cameraActive ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <canvas
              ref={handCanvasRef}
              className="absolute inset-0 w-full h-full pointer-events-none"
            />
            {!cameraActive && (
              <button
                type="button"
                onClick={() => {
                  soundEngineRef.current?.unlock();
                  void startCamera();
                }}
                className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-slate-300 hover:text-white bg-black/35 hover:bg-black/20 transition-colors cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-7 h-7 text-sky-400/90"
                  aria-hidden="true"
                >
                  <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                  <circle cx="12" cy="13" r="3" />
                </svg>
                <span className="text-[11px] font-medium text-slate-300">MacBook Camera</span>
              </button>
            )}
          </div>
        </div>

        <div
          ref={logoListRef}
          aria-label="3D Model Logos"
          className={`flex-1 min-h-0 overflow-y-auto p-4 transition-colors ${
            isTwoFingerScrolling ? 'bg-sky-500/[0.06] ring-1 ring-inset ring-sky-400/40' : ''
          }`}
        >
          <div className="grid grid-cols-2 gap-3.5">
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
                    soundEngineRef.current?.unlock();
                    droppedDuringDragRef.current = false;
                    dragActiveRef.current = true;
                    stateRef.current.isDragActive = true;
                    setDraggingModelId(item.id);
                    e.dataTransfer.setData('text/model-id', item.id);
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                  onDragEnd={(e) => {
                    const wasDropped = droppedDuringDragRef.current;
                    droppedDuringDragRef.current = false;
                    dragActiveRef.current = false;
                    stateRef.current.isDragActive = false;
                    setIsDragOverStage(false);
                    setDraggingModelId(null);
                    suppressClickAfterDragRef.current = true;
                    window.setTimeout(() => {
                      suppressClickAfterDragRef.current = false;
                    }, 120);

                    if (
                      !wasDropped &&
                      e.clientX > 0 &&
                      e.clientY > 0 &&
                      isInsideCanvasBoundary(e.clientX, e.clientY)
                    ) {
                      soundEngineRef.current?.unlock();
                      sceneApiRef.current?.dropModelOnCanvas({
                        modelId: item.id,
                        clientX: e.clientX,
                        clientY: e.clientY
                      });
                    }
                  }}
                  onClick={() => {
                    if (dragActiveRef.current || suppressClickAfterDragRef.current) return;
                    soundEngineRef.current?.unlock();
                    sceneApiRef.current?.dropModelOnCanvas({
                      modelId: item.id
                    });
                  }}
                  className={`h-24 shrink-0 rounded-2xl border flex items-center justify-center transition-all cursor-grab active:cursor-grabbing ring-1 ring-inset ring-white/[0.05] ${
                    gpuGlassBlur ? 'backdrop-blur-xl' : ''
                  } ${
                    isHeld
                      ? 'border-amber-400/75 bg-amber-500/18 text-white shadow-[0_0_24px_rgba(245,158,11,0.28)]'
                      : isHovered
                      ? 'border-sky-400/75 bg-sky-500/15 text-white shadow-[0_0_22px_rgba(56,189,248,0.24)]'
                      : isActive
                      ? 'border-amber-400/55 bg-amber-500/12 text-white shadow-[0_10px_24px_rgba(0,0,0,0.42),0_0_16px_rgba(245,158,11,0.14)]'
                      : 'border-white/10 bg-white/[0.035] text-slate-200 hover:bg-white/[0.08] hover:border-white/25 shadow-[0_8px_20px_rgba(0,0,0,0.3)]'
                  }`}
                >
                  <ModelLogoIcon id={item.id} active={isActive || isHovered || isHeld} sizeClass="w-10 h-10" />
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
}
