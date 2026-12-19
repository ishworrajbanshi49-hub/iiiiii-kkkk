import * as THREE from 'three';
import type { BuiltModelResult, PartDef } from './batteryAndRouterModels';

export type HumanVariant = 'boy' | 'girl';

function disposeHumanGroup(group: THREE.Group): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  group.traverse((obj) => {
    const light = obj as THREE.Light;
    if ('isLight' in light && light.isLight && typeof light.dispose === 'function') {
      light.dispose();
    }
    const mesh = obj as THREE.Mesh | THREE.Points;
    if ('geometry' in mesh && mesh.geometry) {
      geometries.add(mesh.geometry);
    }
    if ('material' in mesh && mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        materials.add(m);
        const std = m as THREE.MeshStandardMaterial;
        if (std.map) textures.add(std.map);
        if (std.bumpMap) textures.add(std.bumpMap);
        if (std.emissiveMap) textures.add(std.emissiveMap);
        if (std.roughnessMap) textures.add(std.roughnessMap);
        if (std.metalnessMap) textures.add(std.metalnessMap);
        if (std.normalMap) textures.add(std.normalMap);
        if (std.alphaMap) textures.add(std.alphaMap);
      }
    }
  });

  geometries.forEach((g) => g.dispose());
  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
}

function registerHumanParts(
  group: THREE.Group,
  defs: PartDef[],
  partObjects: Record<string, THREE.Object3D>
): THREE.Mesh[] {
  const raycastMeshes: THREE.Mesh[] = [];
  for (const def of defs) {
    const obj = partObjects[def.id];
    if (!obj) continue;
    obj.position.set(...def.basePos);
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.userData.partId = def.id;
        mesh.layers.enable(1);
        raycastMeshes.push(mesh);
      }
    });
    group.add(obj);
  }
  return raycastMeshes;
}

// ============================================================================
// Procedural Medical Textures (Striated Muscle Fibers & Cerebral Sulci)
// ============================================================================

function createMuscleFiberTexture(isFemale: boolean): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const w = 256;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = w;
  b.height = h;
  const bctx = b.getContext('2d')!;

  const baseR = isFemale ? 168 : 158;
  const baseG = isFemale ? 48 : 42;
  const baseB = isFemale ? 48 : 42;
  ctx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
  ctx.fillRect(0, 0, w, h);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  // Longitudinal myofibril striations & white fascia lines
  for (let x = 0; x < w; x += 2) {
    const phase = Math.sin(x * 0.24) * 0.5 + 0.5;
    const rand = (Math.sin(x * 12.9898) * 43758.5453) % 1;
    const r = Math.min(235, Math.max(88, baseR + (phase - 0.5) * 46 + rand * 18));
    const g = Math.min(180, Math.max(20, baseG + (phase - 0.5) * 24));
    const bl = Math.min(180, Math.max(20, baseB + (phase - 0.5) * 24));
    ctx.fillStyle = `rgba(${r | 0},${g | 0},${bl | 0},0.85)`;
    ctx.fillRect(x, 0, 2, h);

    const bv = Math.min(255, Math.max(30, 128 + (phase - 0.5) * 90));
    bctx.fillStyle = `rgb(${bv | 0},${bv | 0},${bv | 0})`;
    bctx.fillRect(x, 0, 2, h);
  }

  // Subtle pearly-white tendinous fascia streaks
  for (let i = 0; i < 18; i++) {
    const fx = (i * 15.3) % w;
    ctx.strokeStyle = 'rgba(242,226,214,0.22)';
    ctx.lineWidth = i % 3 === 0 ? 1.8 : 0.9;
    ctx.beginPath();
    ctx.moveTo(fx, 0);
    ctx.bezierCurveTo(fx + 5, h * 0.33, fx - 5, h * 0.66, fx, h);
    ctx.stroke();
  }

  // Slight horizontal aponeurosis banding
  const gradTop = ctx.createLinearGradient(0, 0, 0, h * 0.14);
  gradTop.addColorStop(0, 'rgba(235,224,210,0.42)');
  gradTop.addColorStop(1, 'rgba(235,224,210,0)');
  ctx.fillStyle = gradTop;
  ctx.fillRect(0, 0, w, h * 0.14);

  const gradBot = ctx.createLinearGradient(0, h * 0.86, 0, h);
  gradBot.addColorStop(0, 'rgba(235,224,210,0)');
  gradBot.addColorStop(1, 'rgba(235,224,210,0.42)');
  ctx.fillStyle = gradBot;
  ctx.fillRect(0, h * 0.86, w, h * 0.14);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;

  return { map, bump };
}

function createBrainTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#e7b8b8';
  ctx.fillRect(0, 0, 256, 256);

  // Cortical gyri & sulci folds
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 42; i++) {
    const x0 = (i * 47) % 256;
    const y0 = (i * 73) % 256;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(138, 66, 78, 0.58)' : 'rgba(248, 214, 214, 0.45)';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(
      x0 + Math.sin(i) * 32,
      y0 + Math.cos(i) * 24,
      x0 - Math.cos(i * 1.4) * 36,
      y0 + Math.sin(i * 1.2) * 32,
      x0 + 22,
      y0 + 18
    );
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// ============================================================================
// Scientifically Labeled Anatomical Part Definitions (Zero Clothing)
// ============================================================================

function makeAnatomicalPartDefs(
  prefix: string,
  labelPrefix: string,
  xBase: number,
  xSpread: number,
  isFemale: boolean
): PartDef[] {
  const shoulderX = isFemale ? 0.45 : 0.52;
  const hipX = isFemale ? 0.215 : 0.2;
  const yScale = isFemale ? -0.05 : 0;
  const headY = 0.62 + yScale;
  const torsoY = -0.22 + yScale * 0.5;
  const armY = -0.2 + yScale * 0.5;
  const legY = -1.52;

  return [
    {
      id: `${prefix}skull`,
      name: 'Cranium & Facial Muscles',
      nepali: `${labelPrefix}खप्पर र अनुहार मांसपेशी`,
      desc: 'Semi-translucent neurocranium vault with exposed temporalis, masseter, orbicularis oculi, and facial expression muscles.',
      spec: '22 Cranial/Facial Bones · Cutaway Vault',
      swatch: '#e8dcc8',
      basePos: [xBase, headY, 0],
      explodeOffset: [xSpread * 0.16, 0.72, -0.35]
    },
    {
      id: `${prefix}brain`,
      name: 'Brain (Cerebrum & Cerebellum)',
      nepali: `${labelPrefix}मस्तिष्क`,
      desc: 'Dual gyri-folded cerebral hemispheres, cerebellum, and brainstem controlling cognition, motor output, and autonomic life functions.',
      spec: '~1.4 kg · ~86 Billion Neurons · CNS',
      swatch: '#eab6b6',
      basePos: [xBase, headY + 0.08, -0.01],
      explodeOffset: [xSpread * 0.48, 0.92, 0.55]
    },
    {
      id: `${prefix}nerves`,
      name: 'Central & Peripheral Nervous System',
      nepali: `${labelPrefix}स्नायु प्रणाली`,
      desc: 'Spinal cord, brachial plexus, intercostal nerves, median/ulnar arm tracts, and lumbar-sciatic leg nerves transmitting bioelectric signals.',
      spec: 'Spinal Cord · 31 Nerve Pairs · ~100 m/s',
      swatch: '#facc15',
      basePos: [xBase, torsoY, 0],
      explodeOffset: [xSpread * 0.25, 0.08, 1.52]
    },
    {
      id: `${prefix}heart`,
      name: 'Heart & Great Vessels',
      nepali: `${labelPrefix}मुटु र महाधमनी`,
      desc: 'Four-chambered myocardium tilted left of midline with aortic arch, vena cava, pulmonary trunk, and coronary arteries.',
      spec: '60–100 BPM · ~5 L/min Cardiac Output',
      swatch: '#dc2626',
      basePos: [xBase + 0.06, torsoY + 0.16, 0.09],
      explodeOffset: [xSpread * 0.35 + 0.16, 0.26, 1.18]
    },
    {
      id: `${prefix}lungs`,
      name: 'Lungs & Trachea',
      nepali: `${labelPrefix}फोक्सो र श्वासनली`,
      desc: 'Cartilage-ringed trachea branching into a 3-lobed right lung and 2-lobed left lung with cardiac notch for gas exchange.',
      spec: '300M+ Alveoli · ~6 L Lung Capacity',
      swatch: '#f28b82',
      basePos: [xBase, torsoY + 0.18, 0.02],
      explodeOffset: [xSpread * 0.08, 0.38, 0.78]
    },
    {
      id: `${prefix}liver`,
      name: 'Liver & Gallbladder',
      nepali: `${labelPrefix}कलेजो र पित्ताशय`,
      desc: 'Wedge-shaped metabolic gland beneath the right diaphragm filtering blood, storing glycogen, and secreting bile via the gallbladder.',
      spec: '~1.5 kg · 500+ Metabolic Functions',
      swatch: '#7c2d12',
      basePos: [xBase - 0.11, torsoY - 0.07, 0.08],
      explodeOffset: [-0.42, -0.02, 0.96]
    },
    {
      id: `${prefix}stomach`,
      name: 'Stomach',
      nepali: `${labelPrefix}पेट (आमाशय)`,
      desc: 'J-shaped muscular digestive sac below the left diaphragm secreting HCl and pepsin to break down proteins and food.',
      spec: 'pH 1.5–3.5 · Smooth Muscle Wall',
      swatch: '#d97757',
      basePos: [xBase + 0.09, torsoY - 0.1, 0.07],
      explodeOffset: [0.36, -0.08, 0.92]
    },
    {
      id: `${prefix}intestines`,
      name: 'Small & Large Intestines',
      nepali: `${labelPrefix}सानो र ठूलो आन्द्रा`,
      desc: 'Coiled small intestine (~6m) for nutrient absorption framed by the haustrated colon for water recovery and waste elimination.',
      spec: 'Small ~6 m · Large ~1.5 m · GI Tract',
      swatch: '#e08e79',
      basePos: [xBase, torsoY - 0.36, 0.07],
      explodeOffset: [0, -0.34, 1.08]
    },
    {
      id: `${prefix}kidneys`,
      name: 'Kidneys & Urinary System',
      nepali: `${labelPrefix}मृगौला र मूत्र प्रणाली`,
      desc: 'Paired retroperitoneal bean-shaped kidneys with adrenal glands, ureters, and urinary bladder filtering metabolic waste from blood.',
      spec: '~1M Nephrons/Kidney · ~180 L/day Filtered',
      swatch: '#991b1b',
      basePos: [xBase, torsoY - 0.25, -0.08],
      explodeOffset: [xSpread * 0.28, -0.18, -0.58]
    },
    {
      id: `${prefix}ribcage`,
      name: 'Ribcage, Sternum & Clavicles',
      nepali: `${labelPrefix}करङ र छातीको हड्डी`,
      desc: 'Articulated thoracic cage shielding the heart, lungs, and great vessels while flexing during diaphragmatic breathing.',
      spec: '12 Rib Pairs · Sternum · Clavicles',
      swatch: '#e8e0cf',
      basePos: [xBase, torsoY + 0.14, 0.01],
      explodeOffset: [0, 0.22, 0.44]
    },
    {
      id: `${prefix}spine`,
      name: isFemale ? 'Spine & Female Pelvis' : 'Spine & Male Pelvis',
      nepali: isFemale ? `${labelPrefix}मेरुदण्ड र पेल्भिस` : `${labelPrefix}मेरुदण्ड र पेल्भिस`,
      desc: isFemale
        ? '33-vertebra axial column anchored to a wider, shallower female pelvis adapted for anatomical balance and childbirth.'
        : '33-vertebra axial column anchored to a taller, narrower male pelvis optimized for bipedal load transfer.',
      spec: isFemale
        ? '33 Vertebrae · Wide Iliac Pelvis'
        : '33 Vertebrae · Narrow Iliac Pelvis',
      swatch: '#dfd6c2',
      basePos: [xBase, torsoY - 0.1, -0.1],
      explodeOffset: [0, -0.04, -1.05]
    },
    {
      id: `${prefix}torsoMuscles`,
      name: isFemale ? 'Torso Muscles (Pectorals & Abs)' : 'Torso Muscles (Pectorals & Abs)',
      nepali: `${labelPrefix}छाती र पेट मांसपेशी`,
      desc: 'Striated pectoralis major, serratus anterior, rectus abdominis, and external obliques shown without skin or clothing.',
      spec: 'Cutaway Écorché Myofibril Layer',
      swatch: '#b91c1c',
      basePos: [xBase, torsoY, 0],
      explodeOffset: [0, -0.02, -0.28]
    },
    {
      id: `${prefix}leftArm`,
      name: 'Left Arm Muscles & Tendons',
      nepali: `${labelPrefix}बायाँ हात मांसपेशी`,
      desc: 'Exposed deltoid, biceps brachii, triceps, forearm flexors/extensors, and metacarpal hand tendons.',
      spec: 'Striated Skeletal Muscle · Tendon Insertions',
      swatch: '#a93226',
      basePos: [xBase - shoulderX, armY, 0],
      explodeOffset: [-0.95 - Math.abs(xSpread) * 0.18, 0.08, 0.18]
    },
    {
      id: `${prefix}rightArm`,
      name: 'Right Arm Muscles & Tendons',
      nepali: `${labelPrefix}दायाँ हात मांसपेशी`,
      desc: 'Exposed deltoid, biceps brachii, triceps, forearm flexors/extensors, and metacarpal hand tendons.',
      spec: 'Striated Skeletal Muscle · Tendon Insertions',
      swatch: '#a93226',
      basePos: [xBase + shoulderX, armY, 0],
      explodeOffset: [0.95 + Math.abs(xSpread) * 0.18, 0.08, 0.18]
    },
    {
      id: `${prefix}leftLeg`,
      name: 'Left Leg Muscles & Achilles',
      nepali: `${labelPrefix}बायाँ खुट्टा मांसपेशी`,
      desc: 'Quadriceps femoris, hamstrings, patellar tendon, gastrocnemius calf, Achilles tendon, and exposed anatomical foot.',
      spec: 'Quadriceps · Gastrocnemius · Foot Tendons',
      swatch: '#992d2d',
      basePos: [xBase - hipX, legY, 0],
      explodeOffset: [-0.46 - Math.abs(xSpread) * 0.12, -0.52, 0.2]
    },
    {
      id: `${prefix}rightLeg`,
      name: 'Right Leg Muscles & Achilles',
      nepali: `${labelPrefix}दायाँ खुट्टा मांसपेशी`,
      desc: 'Quadriceps femoris, hamstrings, patellar tendon, gastrocnemius calf, Achilles tendon, and exposed anatomical foot.',
      spec: 'Quadriceps · Gastrocnemius · Foot Tendons',
      swatch: '#992d2d',
      basePos: [xBase + hipX, legY, 0],
      explodeOffset: [0.46 + Math.abs(xSpread) * 0.12, -0.52, 0.2]
    }
  ];
}

export const BOY_PARTS: PartDef[] = makeAnatomicalPartDefs('b_', '', 0, 0, false);
export const GIRL_PARTS: PartDef[] = makeAnatomicalPartDefs('g_', '', 0, 0, true);

export const BOY_GIRL_PARTS: PartDef[] = [
  ...makeAnatomicalPartDefs('b_', 'केटा · ', -1.32, -0.45, false),
  ...makeAnatomicalPartDefs('g_', 'केटी · ', 1.32, 0.45, true)
];

function tuneDualExplodeOffsets(defs: PartDef[]): void {
  const custom: Record<string, [number, number, number]> = {
    b_skull: [-0.55, 0.65, -0.35],
    b_brain: [-0.15, 0.92, 0.55],
    b_nerves: [-0.48, 0.08, 1.5],
    b_heart: [-0.18, 0.26, 1.15],
    b_lungs: [-0.58, 0.36, 0.78],
    b_liver: [-0.95, -0.02, 0.94],
    b_stomach: [-0.26, -0.08, 0.92],
    b_intestines: [-0.58, -0.36, 1.05],
    b_kidneys: [-0.62, -0.18, -0.6],
    b_ribcage: [-0.52, 0.22, 0.44],
    b_spine: [-0.5, -0.04, -1.05],
    b_torsoMuscles: [-0.52, -0.02, -0.28],
    b_leftArm: [-1.42, 0.12, 0.18],
    b_rightArm: [-0.1, -0.18, 0.34],
    b_leftLeg: [-1.05, -0.52, 0.2],
    b_rightLeg: [-0.28, -0.58, 0.18],

    g_skull: [0.55, 0.65, -0.35],
    g_brain: [0.15, 0.92, 0.55],
    g_nerves: [0.48, 0.08, 1.5],
    g_heart: [0.18, 0.26, 1.15],
    g_lungs: [0.58, 0.36, 0.78],
    g_liver: [0.26, -0.02, 0.94],
    g_stomach: [0.95, -0.08, 0.92],
    g_intestines: [0.58, -0.36, 1.05],
    g_kidneys: [0.62, -0.18, -0.6],
    g_ribcage: [0.52, 0.22, 0.44],
    g_spine: [0.5, -0.04, -1.05],
    g_torsoMuscles: [0.52, -0.02, -0.28],
    g_leftArm: [0.1, -0.18, 0.34],
    g_rightArm: [1.42, 0.12, 0.18],
    g_leftLeg: [0.28, -0.58, 0.18],
    g_rightLeg: [1.05, -0.52, 0.2]
  };
  for (const d of defs) {
    if (custom[d.id]) d.explodeOffset = custom[d.id];
  }
}
tuneDualExplodeOffsets(BOY_GIRL_PARTS);

// ============================================================================
// Figure Builder (100% Clothing-Free Anatomical Écorché + Organs + Nerves)
// ============================================================================

interface FigureRig {
  prefix: string;
  parts: Record<string, THREE.Object3D>;
  heartGroup: THREE.Group;
  heartMat: THREE.MeshStandardMaterial;
  lungsGroup: THREE.Group;
  lungsMat: THREE.MeshStandardMaterial;
  brainMat: THREE.MeshStandardMaterial;
  nerveMat: THREE.MeshStandardMaterial;
  muscleTorsoMat: THREE.MeshStandardMaterial;
  ribMat: THREE.MeshStandardMaterial;
  leftArmObj: THREE.Object3D;
  rightArmObj: THREE.Object3D;
  skullObj: THREE.Object3D;
}

function buildHumanFigure(variant: HumanVariant, prefix: string): FigureRig {
  const isFemale = variant === 'girl';
  const muscleTex = createMuscleFiberTexture(isFemale);
  const brainTex = createBrainTexture();

  // Deep crimson striated muscle material (solid for limbs)
  const matMuscle = new THREE.MeshStandardMaterial({
    map: muscleTex.map,
    bumpMap: muscleTex.bump,
    bumpScale: 0.018,
    roughness: 0.48,
    metalness: 0.08
  });

  // Slightly translucent cutaway muscle shell for torso so internal organs & nerves shine through even assembled!
  const muscleTorsoMat = new THREE.MeshStandardMaterial({
    map: muscleTex.map,
    bumpMap: muscleTex.bump,
    bumpScale: 0.016,
    roughness: 0.44,
    metalness: 0.08,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  // Brighter pearly-white tendon/fascia/aponeurosis material
  const matTendon = new THREE.MeshStandardMaterial({
    color: 0xe6dac9,
    roughness: 0.38,
    metalness: 0.1
  });

  // Ivory skeletal bone (ribs, sternum, vertebrae, pelvis)
  const ribMat = new THREE.MeshStandardMaterial({
    color: 0xeee6d5,
    roughness: 0.4,
    metalness: 0.06,
    transparent: true,
    opacity: 0.68
  });

  const matBoneSolid = new THREE.MeshStandardMaterial({
    color: 0xeadfcd,
    roughness: 0.42,
    metalness: 0.05
  });

  // Semi-translucent cranial bone/face shell so brain is visible immediately
  const matSkullGlass = new THREE.MeshStandardMaterial({
    color: 0xefe5d6,
    roughness: 0.32,
    metalness: 0.06,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  // Glowing golden-amber nervous system
  const nerveMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.45,
    roughness: 0.2,
    metalness: 0.35
  });

  // Internal organs
  const brainMat = new THREE.MeshStandardMaterial({
    map: brainTex,
    color: 0xf4c2c2,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.28,
    roughness: 0.36,
    metalness: 0.08
  });

  const heartMat = new THREE.MeshStandardMaterial({
    color: 0xc81e1e,
    emissive: 0xdc2626,
    emissiveIntensity: 0.95,
    roughness: 0.28,
    metalness: 0.16
  });

  const matArtery = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0x991b1b,
    emissiveIntensity: 0.4,
    roughness: 0.32
  });

  const matVein = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    emissive: 0x1e3a8a,
    emissiveIntensity: 0.35,
    roughness: 0.32
  });

  const lungsMat = new THREE.MeshStandardMaterial({
    color: 0xf29a91,
    emissive: 0xbe123c,
    emissiveIntensity: 0.24,
    roughness: 0.38,
    transparent: true,
    opacity: 0.84
  });

  const matTrachea = new THREE.MeshStandardMaterial({
    color: 0xdce7f2,
    roughness: 0.34
  });

  const matLiver = new THREE.MeshStandardMaterial({
    color: 0x7a2614,
    emissive: 0x450a0a,
    emissiveIntensity: 0.18,
    roughness: 0.28,
    metalness: 0.12
  });

  const matGallbladder = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x15803d,
    emissiveIntensity: 0.35,
    roughness: 0.32
  });

  const matStomach = new THREE.MeshStandardMaterial({
    color: 0xd97357,
    emissive: 0x7c2d12,
    emissiveIntensity: 0.18,
    roughness: 0.36
  });

  const matIntestineSmall = new THREE.MeshStandardMaterial({
    color: 0xe69f8c,
    roughness: 0.38
  });

  const matIntestineLarge = new THREE.MeshStandardMaterial({
    color: 0xc2705e,
    roughness: 0.42
  });

  const matKidney = new THREE.MeshStandardMaterial({
    color: 0x8b1e24,
    roughness: 0.32,
    metalness: 0.1
  });

  const matAdrenal = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.4
  });

  const matEyeWhite = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.18 });
  const matIris = new THREE.MeshStandardMaterial({ color: isFemale ? 0x5c3317 : 0x1e3a5f, roughness: 0.12 });

  const parts: Record<string, THREE.Object3D> = {};

  // -------------------------------------------------------------------------
  // 1. Skull & Exposed Cranial/Neck Muscles (Semi-translucent Vault)
  // -------------------------------------------------------------------------
  const skullGroup = new THREE.Group();
  const cranium = new THREE.Mesh(
    new THREE.SphereGeometry(isFemale ? 0.275 : 0.29, 24, 20),
    matSkullGlass
  );
  cranium.scale.set(0.92, 1.07, 0.99);
  skullGroup.add(cranium);

  // Jaw & Zygomatic arch contour
  const jaw = new THREE.Mesh(
    new THREE.CylinderGeometry(isFemale ? 0.165 : 0.185, isFemale ? 0.105 : 0.125, 0.2, 16),
    matSkullGlass
  );
  jaw.position.set(0, -0.19, 0.06);
  skullGroup.add(jaw);

  // Exposed Sternocleidomastoid (SCM) & Masseter muscle cords
  for (const side of [-1, 1]) {
    const scm = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.25, 6, 10), matMuscle);
    scm.position.set(side * 0.088, -0.31, 0.05);
    scm.rotation.z = side * 0.26;
    scm.rotation.x = 0.18;
    skullGroup.add(scm);

    const masseter = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.11, 0.08), matMuscle);
    masseter.position.set(side * (isFemale ? 0.18 : 0.2), -0.14, 0.04);
    skullGroup.add(masseter);

    // Orbital eyes seated inside skull sockets
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), matEyeWhite);
    eye.position.set(side * 0.095, 0.01, 0.215);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.021, 10, 8), matIris);
    iris.position.set(side * 0.095, 0.01, 0.248);
    skullGroup.add(eye, iris);

    // Orbicularis muscle rings around eyes
    const orbEye = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.012, 8, 16), matMuscle);
    orbEye.position.set(side * 0.095, 0.01, 0.225);
    skullGroup.add(orbEye);
  }

  // Subtle mouth muscle ring (orbicularis oris)
  const orbOris = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 8, 16), matMuscle);
  orbOris.scale.set(1.25, 0.65, 0.7);
  orbOris.position.set(0, -0.145, 0.21);
  skullGroup.add(orbOris);

  parts[`${prefix}skull`] = skullGroup;

  // -------------------------------------------------------------------------
  // 2. Brain (Cerebrum, Corpus Callosum, Cerebellum, Brainstem)
  // -------------------------------------------------------------------------
  const brainGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    const hemi = new THREE.Mesh(new THREE.SphereGeometry(0.125, 20, 16), brainMat);
    hemi.scale.set(0.76, 0.92, 1.24);
    hemi.position.set(side * 0.078, 0.03, -0.01);
    brainGroup.add(hemi);
  }
  const cerebellum = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 12), brainMat);
  cerebellum.scale.set(1.38, 0.65, 0.85);
  cerebellum.position.set(0, -0.11, -0.11);
  const brainstem = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.22, 10), nerveMat);
  brainstem.position.set(0, -0.19, -0.05);
  brainstem.rotation.x = 0.22;
  brainGroup.add(cerebellum, brainstem);
  parts[`${prefix}brain`] = brainGroup;

  // -------------------------------------------------------------------------
  // 3. Central & Peripheral Nervous System (Golden Glowing Neural Tree)
  // -------------------------------------------------------------------------
  const nervesGroup = new THREE.Group();
  const addNerveCurve = (pts: [number, number, number][], radius = 0.011) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, radius, 6, false), nerveMat);
    nervesGroup.add(mesh);
  };

  // Central Spinal Cord descending from Brainstem down to Sacrum
  addNerveCurve(
    [
      [0, 0.64, -0.08],
      [0, 0.35, -0.11],
      [0, 0.0, -0.1],
      [0, -0.35, -0.09],
      [0, -0.56, -0.06]
    ],
    0.018
  );

  const sx = isFemale ? 0.45 : 0.52;
  const hx = isFemale ? 0.215 : 0.2;
  for (const side of [-1, 1]) {
    // Brachial Plexus & Median/Radial Arm Nerves
    addNerveCurve(
      [
        [0, 0.44, -0.09],
        [side * 0.26, 0.4, -0.04],
        [side * sx, 0.32, 0.01],
        [side * (sx + 0.06), -0.05, 0.03],
        [side * (sx + 0.1), -0.45, 0.05],
        [side * (sx + 0.12), -0.68, 0.07]
      ],
      0.012
    );
    // Ulnar secondary branch
    addNerveCurve(
      [
        [side * sx, 0.22, -0.01],
        [side * (sx + 0.09), -0.12, -0.01],
        [side * (sx + 0.13), -0.58, 0.04]
      ],
      0.008
    );

    // Cranial facial branches
    addNerveCurve(
      [
        [0, 0.58, -0.04],
        [side * 0.14, 0.64, 0.08],
        [side * 0.18, 0.74, 0.12]
      ],
      0.007
    );

    // Thoracic intercostal nerve ribs
    for (let r = 0; r < 5; r++) {
      const ry = 0.28 - r * 0.1;
      const rw = isFemale ? 0.24 + r * 0.012 : 0.28 + r * 0.01;
      addNerveCurve(
        [
          [0, ry, -0.1],
          [side * rw * 0.68, ry - 0.02, -0.02],
          [side * rw * 0.9, ry - 0.04, 0.1],
          [side * 0.06, ry - 0.05, 0.16]
        ],
        0.006
      );
    }

    // Sciatic / Femoral Leg Nerves down to feet
    addNerveCurve(
      [
        [0, -0.52, -0.06],
        [side * (hx * 0.85), -0.66, -0.02],
        [side * hx, -1.04, -0.01],
        [side * hx, -1.48, -0.01],
        [side * hx, -1.94, 0.01],
        [side * hx, -2.1, 0.14]
      ],
      0.012
    );
    // Tibial/peroneal branch
    addNerveCurve(
      [
        [side * hx, -1.32, 0.01],
        [side * (hx + 0.04), -1.68, 0.05],
        [side * (hx + 0.04), -2.06, 0.12]
      ],
      0.0075
    );
  }
  parts[`${prefix}nerves`] = nervesGroup;

  // -------------------------------------------------------------------------
  // 4. Heart & Great Vessels (Left-tilted Myocardium + Aortic Arch + Vena Cava)
  // -------------------------------------------------------------------------
  const heartGroup = new THREE.Group();
  const ventricle = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 16), heartMat);
  ventricle.scale.set(0.92, 1.24, 0.86);
  ventricle.rotation.z = -0.32;
  const rightAtrium = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), heartMat);
  rightAtrium.position.set(-0.065, 0.04, 0.01);
  const leftAtrium = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), heartMat);
  leftAtrium.position.set(0.05, 0.07, -0.01);

  // Aortic arch (oxygenated red)
  const aortaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.01, 0.08, 0.01),
    new THREE.Vector3(-0.02, 0.21, 0.01),
    new THREE.Vector3(0.05, 0.22, -0.04),
    new THREE.Vector3(0.04, 0.04, -0.07)
  ]);
  const aorta = new THREE.Mesh(new THREE.TubeGeometry(aortaCurve, 14, 0.026, 8, false), matArtery);

  // Superior Vena Cava (deoxygenated blue)
  const svc = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.22, 10), matVein);
  svc.position.set(-0.085, 0.14, -0.02);

  // Pulmonary artery stub
  const pulm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.14, 8), matVein);
  pulm.rotation.z = Math.PI * 0.38;
  pulm.position.set(0.03, 0.13, 0.04);

  heartGroup.add(ventricle, rightAtrium, leftAtrium, aorta, svc, pulm);
  parts[`${prefix}heart`] = heartGroup;

  // -------------------------------------------------------------------------
  // 5. Lungs & Ringed Trachea
  // -------------------------------------------------------------------------
  const lungsGroup = new THREE.Group();
  const trachea = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.32, 12), matTrachea);
  trachea.position.y = 0.2;
  lungsGroup.add(trachea);
  for (let i = 0; i < 6; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 6, 12), matBoneSolid);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.08 + i * 0.042;
    lungsGroup.add(ring);
  }
  // Right Lung (anatomical viewer-left, 3 lobes, larger)
  const rLung = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.23, 8, 14), lungsMat);
  rLung.scale.set(0.95, 1.0, 0.74);
  rLung.position.set(-0.14, -0.02, 0);
  rLung.rotation.z = 0.12;
  // Left Lung (cardiac notch slightly narrower)
  const lLung = new THREE.Mesh(new THREE.CapsuleGeometry(0.086, 0.22, 8, 14), lungsMat);
  lLung.scale.set(0.9, 1.0, 0.72);
  lLung.position.set(0.145, -0.02, -0.01);
  lLung.rotation.z = -0.14;
  lungsGroup.add(rLung, lLung);
  parts[`${prefix}lungs`] = lungsGroup;

  // -------------------------------------------------------------------------
  // 6. Liver & Emerald Gallbladder
  // -------------------------------------------------------------------------
  const liverGroup = new THREE.Group();
  const rightLobe = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 14), matLiver);
  rightLobe.scale.set(1.25, 0.72, 0.85);
  rightLobe.position.set(-0.04, 0.01, 0);
  rightLobe.rotation.z = 0.18;
  const leftLobe = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), matLiver);
  leftLobe.scale.set(1.15, 0.56, 0.68);
  leftLobe.position.set(0.1, 0.03, 0.02);
  const gall = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), matGallbladder);
  gall.scale.set(0.85, 1.35, 0.85);
  gall.position.set(-0.01, -0.075, 0.06);
  liverGroup.add(rightLobe, leftLobe, gall);
  parts[`${prefix}liver`] = liverGroup;

  // -------------------------------------------------------------------------
  // 7. Stomach (J-Shaped Muscular Pouch)
  // -------------------------------------------------------------------------
  const stomachGroup = new THREE.Group();
  const stCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.05, 0.16, 0),
    new THREE.Vector3(-0.08, 0.02, 0.02),
    new THREE.Vector3(-0.01, -0.1, 0.04),
    new THREE.Vector3(0.09, -0.04, 0.01)
  ]);
  const stomachTube = new THREE.Mesh(new THREE.TubeGeometry(stCurve, 16, 0.072, 12, false), matStomach);
  stomachGroup.add(stomachTube);
  parts[`${prefix}stomach`] = stomachGroup;

  // -------------------------------------------------------------------------
  // 8. Small & Large Intestines
  // -------------------------------------------------------------------------
  const intestinesGroup = new THREE.Group();
  // Large Intestine Frame (Ascending, Transverse, Descending Colon)
  const colonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.15, -0.1, 0.02),
    new THREE.Vector3(-0.16, 0.12, 0.02),
    new THREE.Vector3(0, 0.14, 0.04),
    new THREE.Vector3(0.16, 0.11, 0.02),
    new THREE.Vector3(0.15, -0.1, 0.01),
    new THREE.Vector3(0.02, -0.16, -0.02)
  ]);
  const colon = new THREE.Mesh(new THREE.TubeGeometry(colonCurve, 26, 0.046, 10, false), matIntestineLarge);
  intestinesGroup.add(colon);

  // Coiled Small Intestine Loops
  const smallPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const x = Math.sin(t * Math.PI * 5.2) * 0.095;
    const y = 0.06 - t * 0.18;
    const z = 0.04 + Math.cos(t * Math.PI * 4.2) * 0.025;
    smallPts.push(new THREE.Vector3(x, y, z));
  }
  const smallCurve = new THREE.CatmullRomCurve3(smallPts);
  const small = new THREE.Mesh(new THREE.TubeGeometry(smallCurve, 32, 0.029, 8, false), matIntestineSmall);
  intestinesGroup.add(small);
  parts[`${prefix}intestines`] = intestinesGroup;

  // -------------------------------------------------------------------------
  // 9. Kidneys, Adrenals, Ureters & Bladder
  // -------------------------------------------------------------------------
  const kidneysGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    const ky = side === -1 ? 0.02 : 0.07; // Left kidney anatomically slightly higher
    const kidney = new THREE.Mesh(new THREE.SphereGeometry(0.064, 14, 12), matKidney);
    kidney.scale.set(0.76, 1.28, 0.68);
    kidney.position.set(side * 0.125, ky, 0);
    kidney.rotation.z = side * 0.18;
    const adrenal = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.045, 8), matAdrenal);
    adrenal.position.set(side * 0.12, ky + 0.085, 0);
    const ureterCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.1, ky - 0.04, 0.01),
      new THREE.Vector3(side * 0.06, -0.14, 0.04),
      new THREE.Vector3(side * 0.025, -0.32, 0.08)
    ]);
    const ureter = new THREE.Mesh(new THREE.TubeGeometry(ureterCurve, 12, 0.008, 6, false), matTendon);
    kidneysGroup.add(kidney, adrenal, ureter);
  }
  const bladder = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), matStomach);
  bladder.scale.set(1.12, 0.9, 0.92);
  bladder.position.set(0, -0.35, 0.09);
  kidneysGroup.add(bladder);
  parts[`${prefix}kidneys`] = kidneysGroup;

  // -------------------------------------------------------------------------
  // 10. Ribcage, Sternum & Clavicles (Semi-translucent Ivory)
  // -------------------------------------------------------------------------
  const ribcageGroup = new THREE.Group();
  const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.42, 0.028), ribMat);
  sternum.position.set(0, 0.06, 0.195);
  ribcageGroup.add(sternum);

  for (const side of [-1, 1]) {
    const clavicleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.04, 0.28, 0.18),
      new THREE.Vector3(side * 0.18, 0.3, 0.12),
      new THREE.Vector3(side * (isFemale ? 0.36 : 0.42), 0.29, 0.02)
    ]);
    ribcageGroup.add(new THREE.Mesh(new THREE.TubeGeometry(clavicleCurve, 12, 0.02, 8, false), ribMat));
  }

  const ribCount = 8;
  for (let i = 0; i < ribCount; i++) {
    const y = 0.24 - i * 0.064;
    const width = (isFemale ? 0.24 : 0.28) + Math.sin((i / (ribCount - 1)) * Math.PI) * 0.07;
    const depth = 0.19 + Math.sin((i / (ribCount - 1)) * Math.PI) * 0.035;
    for (const side of [-1, 1]) {
      const rCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, y, -0.14),
        new THREE.Vector3(side * width * 0.72, y - 0.015, -0.1),
        new THREE.Vector3(side * width, y - 0.035, 0.04),
        new THREE.Vector3(side * (i < 6 ? 0.035 : 0.14), y - 0.04, i < 6 ? depth : depth * 0.78)
      ]);
      ribcageGroup.add(new THREE.Mesh(new THREE.TubeGeometry(rCurve, 14, 0.013, 6, false), ribMat));
    }
  }
  parts[`${prefix}ribcage`] = ribcageGroup;

  // -------------------------------------------------------------------------
  // 11. Spine & Sex-Specific Pelvis (Wider Female Iliac vs Narrower Male)
  // -------------------------------------------------------------------------
  const spineGroup = new THREE.Group();
  for (let i = 0; i < 14; i++) {
    const y = 0.62 - i * 0.082;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.05, 12), matBoneSolid);
    disc.position.set(0, y, 0);
    const spinous = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.038, 0.085), matBoneSolid);
    spinous.position.set(0, y - 0.01, -0.048);
    spineGroup.add(disc, spinous);
  }
  // Pelvis wings (Female wider/flared, Male narrower/taller)
  const pelvisScaleX = isFemale ? 1.24 : 0.96;
  const pelvisScaleY = isFemale ? 0.88 : 1.06;
  for (const side of [-1, 1]) {
    const ilium = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), matBoneSolid);
    ilium.scale.set(1.0 * pelvisScaleX, 0.92 * pelvisScaleY, 0.42);
    ilium.position.set(side * (isFemale ? 0.185 : 0.155), -0.47, 0.06);
    ilium.rotation.z = side * (isFemale ? -0.32 : -0.16);
    spineGroup.add(ilium);
  }
  const pubis = new THREE.Mesh(new THREE.TorusGeometry(isFemale ? 0.13 : 0.105, 0.032, 8, 16, Math.PI), matBoneSolid);
  pubis.rotation.z = Math.PI;
  pubis.position.set(0, -0.58, 0.12);
  spineGroup.add(pubis);
  parts[`${prefix}spine`] = spineGroup;

  // -------------------------------------------------------------------------
  // 12. Cutaway Torso Muscular Layer (Zero Clothing — Pure Striated Anatomy)
  // -------------------------------------------------------------------------
  const torsoMusclesGroup = new THREE.Group();
  const profile = isFemale
    ? [
        new THREE.Vector2(0.0, -0.78),
        new THREE.Vector2(0.28, -0.74),
        new THREE.Vector2(0.36, -0.54), // Wider anatomical hips
        new THREE.Vector2(0.25, -0.22), // Slimmer waist
        new THREE.Vector2(0.31, 0.12),
        new THREE.Vector2(0.36, 0.36), // Narrower shoulders
        new THREE.Vector2(0.24, 0.5),
        new THREE.Vector2(0.12, 0.55),
        new THREE.Vector2(0.0, 0.55)
      ]
    : [
        new THREE.Vector2(0.0, -0.78),
        new THREE.Vector2(0.27, -0.74),
        new THREE.Vector2(0.31, -0.54),
        new THREE.Vector2(0.295, -0.2),
        new THREE.Vector2(0.38, 0.14), // Broader chest
        new THREE.Vector2(0.44, 0.38), // Broader male shoulders
        new THREE.Vector2(0.29, 0.51),
        new THREE.Vector2(0.14, 0.56),
        new THREE.Vector2(0.0, 0.56)
      ];
  const shellGeom = new THREE.LatheGeometry(profile, 24);
  shellGeom.scale(1.06, 1.0, 0.72);
  torsoMusclesGroup.add(new THREE.Mesh(shellGeom, muscleTorsoMat));

  // Sculpted Pectoralis Major muscle plates (subtle translucent silhouette)
  for (const side of [-1, 1]) {
    const pec = new THREE.Mesh(
      new THREE.SphereGeometry(isFemale ? 0.145 : 0.165, 16, 14),
      muscleTorsoMat
    );
    pec.scale.set(1.12, 0.78, 0.52);
    pec.position.set(side * (isFemale ? 0.15 : 0.175), 0.24, 0.21);
    torsoMusclesGroup.add(pec);
  }

  // Linea Alba central white tendon line
  const lineaAlba = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.68, 0.015), matTendon);
  lineaAlba.position.set(0, -0.14, isFemale ? 0.19 : 0.215);
  torsoMusclesGroup.add(lineaAlba);

  // Subtle sculpted abdominal rectus pairs
  for (let row = 0; row < 3; row++) {
    for (const side of [-1, 1]) {
      const ab = new THREE.Mesh(
        new THREE.BoxGeometry(isFemale ? 0.088 : 0.105, 0.095, 0.045),
        muscleTorsoMat
      );
      ab.position.set(side * (isFemale ? 0.062 : 0.072), 0.01 - row * 0.12, isFemale ? 0.185 : 0.21);
      torsoMusclesGroup.add(ab);
    }
  }
  parts[`${prefix}torsoMuscles`] = torsoMusclesGroup;

  // -------------------------------------------------------------------------
  // 13 & 14. Left & Right Arms (Full Exposed Striated Muscles & Tendons)
  // -------------------------------------------------------------------------
  const buildMuscleArm = (side: -1 | 1): THREE.Group => {
    const arm = new THREE.Group();
    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.11 : 0.132, 16, 14), matMuscle);
    deltoid.scale.set(0.95, 1.25, 0.92);
    deltoid.position.y = 0.34;
    arm.add(deltoid);

    // Bicep + Tricep bellies
    const bicep = new THREE.Mesh(
      new THREE.CapsuleGeometry(isFemale ? 0.062 : 0.075, 0.26, 8, 12),
      matMuscle
    );
    bicep.position.set(side * 0.04, 0.08, 0.025);
    bicep.rotation.z = side * 0.12;
    const tricep = new THREE.Mesh(
      new THREE.CapsuleGeometry(isFemale ? 0.056 : 0.068, 0.28, 8, 12),
      matMuscle
    );
    tricep.position.set(side * 0.045, 0.09, -0.028);
    tricep.rotation.z = side * 0.12;
    arm.add(bicep, tricep);

    // White elbow tendon sheath
    const elbowTendon = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.06 : 0.07, 12, 10), matTendon);
    elbowTendon.position.set(side * 0.07, -0.14, 0);
    arm.add(elbowTendon);

    // Forearm flexors/extensors tapering to wrist tendons
    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(isFemale ? 0.068 : 0.08, isFemale ? 0.045 : 0.054, 0.46, 14),
      matMuscle
    );
    forearm.position.set(side * 0.095, -0.37, 0.03);
    forearm.rotation.z = side * 0.08;
    forearm.rotation.x = -0.12;
    arm.add(forearm);

    const wristTendon = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.06, 12), matTendon);
    wristTendon.position.set(side * 0.115, -0.56, 0.055);
    arm.add(wristTendon);

    // Anatomical bare muscular hand with visible metacarpal tendons
    const palm = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.064 : 0.072, 12, 10), matMuscle);
    palm.scale.set(0.84, 1.15, 0.54);
    palm.position.set(side * 0.12, -0.63, 0.065);
    arm.add(palm);

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.055, 5, 8), matMuscle);
    thumb.position.set(side * 0.078, -0.61, 0.085);
    thumb.rotation.z = side * -0.5;
    arm.add(thumb);

    for (let f = 0; f < 4; f++) {
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.0135, 0.056, 5, 8), matMuscle);
      finger.position.set(side * (0.145 - f * 0.016), -0.71, 0.04 + f * 0.018);
      arm.add(finger);
    }

    return arm;
  };

  const leftArmObj = buildMuscleArm(-1);
  const rightArmObj = buildMuscleArm(1);
  parts[`${prefix}leftArm`] = leftArmObj;
  parts[`${prefix}rightArm`] = rightArmObj;

  // -------------------------------------------------------------------------
  // 15 & 16. Left & Right Legs (Quadriceps, Patella, Calf, Achilles & Bare Foot)
  // -------------------------------------------------------------------------
  const buildMuscleLeg = (): THREE.Group => {
    const leg = new THREE.Group();

    // Sculpted Quadriceps (anterior) & Hamstring (posterior)
    const quadOuter = new THREE.Mesh(
      new THREE.CapsuleGeometry(isFemale ? 0.095 : 0.105, 0.44, 8, 14),
      matMuscle
    );
    quadOuter.position.set(0, 0.28, 0.025);
    const hamstring = new THREE.Mesh(
      new THREE.CapsuleGeometry(isFemale ? 0.09 : 0.1, 0.44, 8, 14),
      matMuscle
    );
    hamstring.position.set(0, 0.28, -0.025);
    leg.add(quadOuter, hamstring);

    // Patella / Kneecap & Tendon
    const patella = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.088 : 0.098, 12, 10), matTendon);
    patella.scale.set(0.9, 1.0, 0.72);
    patella.position.set(0, -0.05, 0.02);
    leg.add(patella);

    // Gastrocnemius calf muscle & lower tibia
    const calfMuscle = new THREE.Mesh(
      new THREE.SphereGeometry(isFemale ? 0.1 : 0.112, 14, 12),
      matMuscle
    );
    calfMuscle.scale.set(0.92, 1.75, 0.96);
    calfMuscle.position.set(0, -0.27, -0.032);
    leg.add(calfMuscle);

    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(isFemale ? 0.082 : 0.092, isFemale ? 0.054 : 0.062, 0.56, 14),
      matMuscle
    );
    shin.position.set(0, -0.44, 0.01);
    leg.add(shin);

    // Prominent white Achilles tendon at posterior ankle
    const achilles = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.34, 8), matTendon);
    achilles.position.set(0, -0.58, -0.052);
    leg.add(achilles);

    // Bare anatomical foot with tarsal tendons & 5 toes (ZERO shoes!)
    const footArch = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.09, 0.28), matMuscle);
    footArch.position.set(0, -0.81, 0.065);
    const heel = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), matTendon);
    heel.position.set(0, -0.81, -0.04);
    const footTopTendon = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.022, 0.22), matTendon);
    footTopTendon.position.set(0, -0.76, 0.08);
    leg.add(footArch, heel, footTopTendon);

    for (let t = 0; t < 5; t++) {
      const toe = new THREE.Mesh(
        new THREE.CapsuleGeometry(t === 0 ? 0.02 : 0.013, 0.036, 4, 8),
        matMuscle
      );
      toe.rotation.x = Math.PI / 2;
      toe.position.set(-0.052 + t * 0.026, -0.835, 0.22 - t * 0.006);
      leg.add(toe);
    }

    return leg;
  };

  parts[`${prefix}leftLeg`] = buildMuscleLeg();
  parts[`${prefix}rightLeg`] = buildMuscleLeg();

  return {
    prefix,
    parts,
    heartGroup,
    heartMat,
    lungsGroup,
    lungsMat,
    brainMat,
    nerveMat,
    muscleTorsoMat,
    ribMat,
    leftArmObj,
    rightArmObj,
    skullObj: skullGroup
  };
}

function createFigureUpdater(rigs: FigureRig[], auraLight: THREE.PointLight) {
  return (elapsed: number, explodeRatio: number, lightOn: boolean) => {
    const pulseRate = lightOn ? 2.4 : 1.32;
    const phase = (elapsed * pulseRate) % 1;
    // Realistic double-peak lub-dub cardiac contraction waveform
    const beat =
      Math.exp(-Math.pow((phase - 0.12) / 0.05, 2)) +
      0.65 * Math.exp(-Math.pow((phase - 0.28) / 0.055, 2));

    const breath = Math.sin(elapsed * (lightOn ? 2.6 : 1.5)) * 0.5 + 0.5;
    const nerveWave = Math.sin(elapsed * (lightOn ? 6.2 : 2.8)) * 0.5 + 0.5;

    for (let i = 0; i < rigs.length; i++) {
      const r = rigs[i];
      const offset = i * 0.35;

      // Heart contraction pulse
      const hs = 1.0 + beat * 0.12;
      r.heartGroup.scale.set(hs, 1.0 + beat * 0.14, hs);
      r.heartMat.emissiveIntensity = (lightOn ? 2.1 : 0.9) + beat * 1.15;

      // Lung breathing expansion
      r.lungsGroup.scale.set(1.0 + breath * 0.06, 1.0 + breath * 0.04, 1.0 + breath * 0.07);
      r.lungsMat.emissiveIntensity = (lightOn ? 1.1 : 0.24) + breath * 0.22;

      // Nervous system synaptic impulse glow
      r.nerveMat.emissiveIntensity = (lightOn ? 2.6 : 1.25) + nerveWave * (lightOn ? 1.2 : 0.45);
      r.brainMat.emissiveIntensity = (lightOn ? 1.35 : 0.28) + nerveWave * 0.35;

      // Keep cutaway torso & ribcage crystal clear on 5-finger explode
      r.muscleTorsoMat.opacity = THREE.MathUtils.lerp(0.44, 0.24, explodeRatio);
      r.ribMat.opacity = THREE.MathUtils.lerp(0.68, 0.85, explodeRatio);

      // Subtle living anatomical sway when assembled
      if (explodeRatio < 0.25) {
        const sway = Math.sin(elapsed * 1.2 + offset) * 0.025;
        r.leftArmObj.rotation.z = sway;
        r.rightArmObj.rotation.z = -sway;
        r.skullObj.rotation.y = Math.sin(elapsed * 0.75 + offset) * 0.06;
      } else {
        r.leftArmObj.rotation.z = 0;
        r.rightArmObj.rotation.z = 0;
        r.skullObj.rotation.y = 0;
      }
    }

    auraLight.intensity = lightOn ? 4.4 + beat * 1.5 : 0;
  };
}

export function buildBoyModel(): BuiltModelResult {
  const group = new THREE.Group();
  const rig = buildHumanFigure('boy', 'b_');
  const raycastMeshes = registerHumanParts(group, BOY_PARTS, rig.parts);

  const auraLight = new THREE.PointLight(0xf59e0b, 0, 10);
  auraLight.position.set(0, 0.3, 1.5);
  group.add(auraLight);

  return {
    group,
    partObjects: rig.parts,
    raycastMeshes,
    shellPartIds: [],
    updateDynamic: createFigureUpdater([rig], auraLight),
    dispose: () => disposeHumanGroup(group)
  };
}

export function buildGirlModel(): BuiltModelResult {
  const group = new THREE.Group();
  const rig = buildHumanFigure('girl', 'g_');
  const raycastMeshes = registerHumanParts(group, GIRL_PARTS, rig.parts);

  const auraLight = new THREE.PointLight(0xf59e0b, 0, 10);
  auraLight.position.set(0, 0.3, 1.5);
  group.add(auraLight);

  return {
    group,
    partObjects: rig.parts,
    raycastMeshes,
    shellPartIds: [],
    updateDynamic: createFigureUpdater([rig], auraLight),
    dispose: () => disposeHumanGroup(group)
  };
}

export function buildBoyGirlModel(): BuiltModelResult {
  const group = new THREE.Group();
  const boyRig = buildHumanFigure('boy', 'b_');
  const girlRig = buildHumanFigure('girl', 'g_');

  const partObjects: Record<string, THREE.Object3D> = {
    ...boyRig.parts,
    ...girlRig.parts
  };
  const raycastMeshes = registerHumanParts(group, BOY_GIRL_PARTS, partObjects);

  const auraLight = new THREE.PointLight(0xfbbf24, 0, 12);
  auraLight.position.set(0, 0.35, 1.7);
  group.add(auraLight);

  return {
    group,
    partObjects,
    raycastMeshes,
    shellPartIds: [],
    updateDynamic: createFigureUpdater([boyRig, girlRig], auraLight),
    dispose: () => disposeHumanGroup(group)
  };
}
