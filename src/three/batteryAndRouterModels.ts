import * as THREE from 'three';

export type ModelId = 'battery' | 'router';

export interface PartDef {
  id: string;
  name: string;
  nepali: string;
  desc: string;
  spec: string;
  swatch: string;
  basePos: [number, number, number];
  explodeOffset: [number, number, number];
}

export interface BuiltModelResult {
  group: THREE.Group;
  partObjects: Record<string, THREE.Object3D>;
  raycastMeshes: THREE.Mesh[];
  shellPartIds: string[];
  updateDynamic: (elapsed: number, explodeRatio: number) => void;
  dispose: () => void;
}

export const BATTERY_PARTS: PartDef[] = [
  {
    id: 'posCap',
    name: 'Positive Terminal Cap (+)',
    nepali: 'पोजिटिभ टर्मिनल क्याप (+)',
    desc: 'Nickel-plated steel top button with laser-scored gas vent ports that release pressure safely under overload.',
    spec: 'Nickel-Plated Steel · 0.35mm Vent Disc',
    swatch: '#d8dee9',
    basePos: [0, 1.56, 0],
    explodeOffset: [0, 1.85, 0]
  },
  {
    id: 'safetyDisc',
    name: 'PTC & CID Safety Valve',
    nepali: 'PTC र CID सेफ्टी भल्भ',
    desc: 'Current Interrupt Device and Positive Temperature Coefficient ring that breaks the circuit during overheating.',
    spec: 'Trip Temp: 85°C · Burst: 1.8 MPa',
    swatch: '#e2e8f0',
    basePos: [0, 1.38, 0],
    explodeOffset: [0, 1.32, 0.35]
  },
  {
    id: 'topGasket',
    name: 'Insulating Sealing Gasket',
    nepali: 'इन्सुलेटिङ ग्यास्केट रिङ',
    desc: 'High-dielectric polypropylene crimp ring isolating the positive cap from the negative outer steel can.',
    spec: 'Polypropylene · Dielectric > 25 kV/mm',
    swatch: '#d9482b',
    basePos: [0, 1.24, 0],
    explodeOffset: [0, 0.85, -0.3]
  },
  {
    id: 'shellLeft',
    name: 'Outer Canister (Left Half)',
    nepali: 'बाहिरी खोल (बायाँ भाग)',
    desc: 'Deep-drawn nickel-plated steel housing wrapped in thermally conductive dielectric PVC sleeve.',
    spec: '21.1mm OD × 70.2mm H · Steel Can',
    swatch: '#f59e0b',
    basePos: [0, 0, 0],
    explodeOffset: [-1.75, 0, 0.25]
  },
  {
    id: 'shellRight',
    name: 'Outer Canister (Right Half)',
    nepali: 'बाहिरी खोल (दायाँ भाग)',
    desc: 'Paired cylindrical enclosure wall shielding internal jelly-roll cells against impact and moisture.',
    spec: 'Wall Thickness: 0.28mm · IP67 Sealed',
    swatch: '#38bdf8',
    basePos: [0, 0, 0],
    explodeOffset: [1.75, 0, -0.25]
  },
  {
    id: 'cathodeRoll',
    name: 'NMC Cathode Electrode',
    nepali: 'क्याथोड पाता (NMC Foil)',
    desc: 'Aluminum foil coated with Lithium Nickel Manganese Cobalt Oxide storing lithium ions at high voltage.',
    spec: 'LiNi0.8Mn0.1Co0.1O2 · Al Current Collector',
    swatch: '#475569',
    basePos: [0, 0, 0],
    explodeOffset: [-0.78, 0.15, 1.18]
  },
  {
    id: 'separatorRoll',
    name: 'Microporous Separator',
    nepali: 'माइक्रोपोरस सेपरेटर फिल्म',
    desc: '20-micron tri-layer PE/PP membrane permitting Li+ ion flow while preventing internal short circuits.',
    spec: 'Porosity: 42% · Shutdown: 130°C',
    swatch: '#bae6fd',
    basePos: [0, 0, 0],
    explodeOffset: [0.82, -0.1, 1.12]
  },
  {
    id: 'anodeRoll',
    name: 'Copper Foil Anode',
    nepali: 'कपर एनोड पाता (Graphite)',
    desc: 'Electrolytic copper ribbon coated with silicon-graphite matrix receiving lithium ions during charge.',
    spec: '8μm Cu Foil · Silicon-Graphite Composite',
    swatch: '#d97745',
    basePos: [0, 0, 0],
    explodeOffset: [0, 0.08, -1.28]
  },
  {
    id: 'centerCore',
    name: 'Center Mandrel Pin',
    nepali: 'सेन्टर कोर म्यान्ड्रेल पिन',
    desc: 'Hollow stainless steel core pin providing structural rigidity and vertical gas venting pathway.',
    spec: '304 Stainless Tube · 3.2mm Bore',
    swatch: '#94a3b8',
    basePos: [0, 0, 0],
    explodeOffset: [0, 0, 0]
  },
  {
    id: 'bottomDisc',
    name: 'Bottom Insulator & Tab',
    nepali: 'तल्लो इन्सुलेटर र ट्याब',
    desc: 'Phenolic bottom spacer paired with ultrasonic-welded nickel tab collecting negative current.',
    spec: 'Spot-Welded Ni Tab · Low ESR',
    swatch: '#334155',
    basePos: [0, -1.22, 0],
    explodeOffset: [0, -0.92, 0.25]
  },
  {
    id: 'negBase',
    name: 'Negative Base Plate (−)',
    nepali: 'नेगेटिभ बेस प्लेट (−)',
    desc: 'Crimped steel bottom terminal serving as the negative electrical contact and thermal heatsink.',
    spec: 'Hardened Steel · Direct Ground Contact',
    swatch: '#cbd5e1',
    basePos: [0, -1.42, 0],
    explodeOffset: [0, -1.55, 0]
  }
];

export const ROUTER_PARTS: PartDef[] = [
  {
    id: 'topShell',
    name: 'Top Vented Enclosure',
    nepali: 'माथिल्लो खोल (Top Shell)',
    desc: 'Matte anodized polymer upper shell with convection vents and Wi-Fi 6E status branding.',
    spec: 'ABS-PC Flame Retardant · Low-Poly Housing',
    swatch: '#334155',
    basePos: [0, 0.22, 0],
    explodeOffset: [0, 1.55, 0]
  },
  {
    id: 'heatsink',
    name: 'Finned Aluminum Heatsink',
    nepali: 'एल्युमिनियम हिटसिङ्क (Heatsink)',
    desc: 'Extruded finned aluminum thermal spreader dissipating heat from the network SoC and RF chips.',
    spec: '6063-T5 Aluminum · Thermal Spreader',
    swatch: '#94a3b8',
    basePos: [0, 0.11, 0.04],
    explodeOffset: [0, 1.05, 0.12]
  },
  {
    id: 'rfShields',
    name: 'EMI / RF Shielding Cans',
    nepali: 'EMI / RF शिल्डिङ क्यान',
    desc: 'Stamped nickel-silver Faraday cages isolating 2.4 GHz, 5 GHz, and 6 GHz wireless radios.',
    spec: 'Nickel-Silver Alloy · > 60dB Isolation',
    swatch: '#cbd5e1',
    basePos: [0, 0.03, 0.14],
    explodeOffset: [0, 0.65, 0.42]
  },
  {
    id: 'socDie',
    name: 'Quad-Core Wi-Fi SoC & RAM',
    nepali: 'मुख्य प्रोसेसर (SoC र RAM)',
    desc: '2.2 GHz quad-core ARM network processor paired with DDR4 memory and Flash storage chip.',
    spec: 'Quad-Core SoC · 1GB DDR4 · 256MB Flash',
    swatch: '#f59e0b',
    basePos: [0, 0.01, -0.05],
    explodeOffset: [0, 0.35, -0.22]
  },
  {
    id: 'mainPcb',
    name: '6-Layer FR4 Mainboard PCB',
    nepali: 'मेनबोर्ड सर्किट (Mainboard PCB)',
    desc: 'High-frequency green FR4 printed circuit board routing differential Ethernet, PCIe, and RF paths.',
    spec: '6-Layer ENIG Gold · 50Ω Impedance',
    swatch: '#10b981',
    basePos: [0, -0.04, 0],
    explodeOffset: [0, 0, 0]
  },
  {
    id: 'internalDipoles',
    name: 'Copper RF Dipole Elements',
    nepali: 'भित्री कपर डाइपोल (RF Dipoles)',
    desc: 'Tuned dual-band copper dipole radiators and coax feed strips feeding the external MIMO antennas.',
    spec: '2.4 / 5 / 6 GHz · 5 dBi Peak Gain',
    swatch: '#d97745',
    basePos: [0, 0.05, -0.45],
    explodeOffset: [0, 0.48, -0.78]
  },
  {
    id: 'antennas',
    name: '4× High-Gain Blade Antennas',
    nepali: '४ वटा बाहिरी एन्टेना (Antennas)',
    desc: 'Swivel-hinged external MIMO antennas supporting multi-stream spatial beamforming.',
    spec: '4×4 MU-MIMO · 160 MHz Channels',
    swatch: '#475569',
    basePos: [0, 0.12, -0.68],
    explodeOffset: [0, 0.32, -1.25]
  },
  {
    id: 'portsBar',
    name: '2.5G WAN & Gigabit LAN I/O',
    nepali: 'WAN र LAN पोर्टहरू (I/O Ports)',
    desc: 'Shielded RJ45 Ethernet ports (1× 2.5GbE WAN + 4× 1GbE LAN), USB 3.2 port, and DC power jack.',
    spec: '2.5GBASE-T WAN · 4× GbE · USB 3.2',
    swatch: '#38bdf8',
    basePos: [0, -0.01, -0.62],
    explodeOffset: [0, -0.25, -1.05]
  },
  {
    id: 'ledBar',
    name: 'Optical Light-Pipe Bar',
    nepali: 'एलईडी स्टाटस बार (LED Strip)',
    desc: 'Frosted diffuser transmitting Power, WAN, 2.4G, 5G, and 6G link status to the front bezel.',
    spec: 'Optical PMMA Diffuser · Multi-LED',
    swatch: '#60a5fa',
    basePos: [0, 0.05, 0.68],
    explodeOffset: [0, 0.25, 0.98]
  },
  {
    id: 'bottomChassis',
    name: 'Vented Base Tray & Feet',
    nepali: 'तल्लो आधार प्लेट (Base Tray)',
    desc: 'Reinforced lower chassis with intake ventilation and anti-slip elastomer feet.',
    spec: 'Vented Base · Silicone Anti-Slip Feet',
    swatch: '#1e293b',
    basePos: [0, -0.18, 0],
    explodeOffset: [0, -1.05, 0]
  }
];

function createCompressedTexture(
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  w: number,
  h: number
): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);

  const dataUrl = c.toDataURL('image/webp', 0.72);
  const img = new Image();
  const tex: THREE.Texture<TexImageSource> = new THREE.Texture<TexImageSource>(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;

  img.onload = () => {
    tex.image = img;
    tex.needsUpdate = true;
    c.width = 0;
    c.height = 0;
  };
  img.src = dataUrl;
  return tex;
}

function createBatterySleeveTexture(): THREE.Texture {
  return createCompressedTexture(
    (ctx, w, h) => {
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, '#101827');
      bgGrad.addColorStop(0.2, '#1e293b');
      bgGrad.addColorStop(0.8, '#0f172a');
      bgGrad.addColorStop(1, '#0b101b');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, 22, w, 5);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(0, 102, w, 3);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('VOLTCELL INR21700-50E', 16, 54);
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('3.7V · 5000mAh · 18.5Wh · LI-ION', 16, 70);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '8px sans-serif';
      ctx.fillText('NMC CATHODE · GRAPHITE ANODE', 16, 86);
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 15px monospace';
      ctx.fillText('+', 224, 18);
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('−', 224, 118);
    },
    256,
    128
  );
}

function createRouterTopTexture(): THREE.Texture {
  return createCompressedTexture(
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#161f2e');
      grad.addColorStop(0.5, '#1e293b');
      grad.addColorStop(1, '#111827');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#090d16';
      for (let x = 22; x < 234; x += 10) {
        ctx.fillRect(x, 14, 4, 34);
      }

      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(22, 64, 212, 2);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText('NETCORE AX6000 · WI-FI 6E', 22, 86);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 8px monospace';
      ctx.fillText('PWR   WAN   2.4G   5G   6G', 22, 106);
    },
    256,
    128
  );
}

function createPcbTraceTexture(): THREE.Texture {
  return createCompressedTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#0b4434';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#147a5b';
      ctx.lineWidth = 1;
      for (let i = 8; i < 120; i += 8) {
        ctx.beginPath();
        ctx.moveTo(8, i);
        ctx.lineTo(44, i);
        ctx.lineTo(56, i + 4);
        ctx.lineTo(120, i + 4);
        ctx.stroke();
      }

      ctx.fillStyle = '#eab308';
      for (let x = 14; x < 120; x += 20) {
        for (let y = 14; y < 120; y += 20) {
          ctx.fillRect(x - 1, y - 1, 2.5, 2.5);
        }
      }
    },
    128,
    128
  );
}

function createSpiralRibbonGeometry(
  innerR: number,
  outerR: number,
  turns: number,
  height: number,
  thickness: number
): THREE.BufferGeometry {
  const steps = 44;
  const shape = new THREE.Shape();
  const outerPts: THREE.Vector2[] = [];
  const innerPts: THREE.Vector2[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    const r = innerR + (outerR - innerR) * t;
    outerPts.push(
      new THREE.Vector2(Math.cos(angle) * (r + thickness * 0.5), Math.sin(angle) * (r + thickness * 0.5))
    );
    innerPts.push(
      new THREE.Vector2(Math.cos(angle) * (r - thickness * 0.5), Math.sin(angle) * (r - thickness * 0.5))
    );
  }

  shape.moveTo(outerPts[0].x, outerPts[0].y);
  for (let i = 1; i < outerPts.length; i++) shape.lineTo(outerPts[i].x, outerPts[i].y);
  for (let i = innerPts.length - 1; i >= 0; i--) shape.lineTo(innerPts[i].x, innerPts[i].y);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 1,
    steps: 1
  });
  geom.rotateX(-Math.PI / 2);
  geom.translate(0, -height / 2, 0);
  geom.computeVertexNormals();
  return geom;
}

function registerParts(
  group: THREE.Group,
  defs: PartDef[],
  partObjects: Record<string, THREE.Object3D>
): THREE.Mesh[] {
  const raycastMeshes: THREE.Mesh[] = [];
  for (const def of defs) {
    const obj = partObjects[def.id];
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

function disposeGroupResources(group: THREE.Group): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  group.traverse((obj) => {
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
      }
    }
  });

  geometries.forEach((g) => g.dispose());
  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
}

// ============================================================================
// 1. Low-Poly 21700 Li-Ion Battery (11 Parts + Compressed Texture)
// ============================================================================
export function buildBatteryModel(): BuiltModelResult {
  const group = new THREE.Group();
  const sleeveTexture = createBatterySleeveTexture();

  const matSleeve = new THREE.MeshStandardMaterial({
    map: sleeveTexture,
    metalness: 0.45,
    roughness: 0.38,
    side: THREE.DoubleSide
  });
  const matNickel = new THREE.MeshStandardMaterial({ color: 0xd8dee9, metalness: 0.9, roughness: 0.2 });
  const matCopper = new THREE.MeshStandardMaterial({ color: 0xd97745, metalness: 0.88, roughness: 0.22 });
  const matCathode = new THREE.MeshStandardMaterial({ color: 0x263248, metalness: 0.55, roughness: 0.42 });
  const matSeparator = new THREE.MeshStandardMaterial({
    color: 0xbfe0ff,
    metalness: 0.05,
    roughness: 0.28,
    transparent: true,
    opacity: 0.48,
    depthWrite: false
  });
  const matGasket = new THREE.MeshStandardMaterial({ color: 0xd9482b, metalness: 0.05, roughness: 0.72 });
  const matPhenolic = new THREE.MeshStandardMaterial({ color: 0x1e242e, metalness: 0.08, roughness: 0.78 });
  const matPTC = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.22, roughness: 0.58 });

  const partObjects: Record<string, THREE.Object3D> = {};

  const posCapGroup = new THREE.Group();
  const capLathePts = [
    new THREE.Vector2(0, 0.22),
    new THREE.Vector2(0.32, 0.22),
    new THREE.Vector2(0.36, 0.16),
    new THREE.Vector2(0.36, 0.04),
    new THREE.Vector2(0.68, 0.04),
    new THREE.Vector2(0.7, 0),
    new THREE.Vector2(0, 0)
  ];
  posCapGroup.add(new THREE.Mesh(new THREE.LatheGeometry(capLathePts, 18), matNickel));
  partObjects.posCap = posCapGroup;

  const safetyGroup = new THREE.Group();
  safetyGroup.add(
    new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.07, 16), matPTC),
    new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.09, 14), matCopper)
  );
  partObjects.safetyDisc = safetyGroup;

  const gasketGroup = new THREE.Group();
  const gasketRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.075, 8, 18), matGasket);
  gasketRing.rotation.x = Math.PI / 2;
  gasketGroup.add(gasketRing);
  partObjects.topGasket = gasketGroup;

  const rimGeo = new THREE.TorusGeometry(0.76, 0.025, 6, 14, Math.PI);
  const shellLeftGroup = new THREE.Group();
  const shellLeftRim = new THREE.Mesh(rimGeo, matNickel);
  shellLeftRim.rotation.x = Math.PI / 2;
  shellLeftRim.rotation.z = Math.PI * 0.5;
  shellLeftRim.position.y = 1.37;
  shellLeftGroup.add(
    new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 2.75, 16, 1, true, Math.PI * 0.5, Math.PI), matSleeve),
    shellLeftRim
  );
  partObjects.shellLeft = shellLeftGroup;

  const shellRightGroup = new THREE.Group();
  const shellRightRim = new THREE.Mesh(rimGeo, matNickel);
  shellRightRim.rotation.x = Math.PI / 2;
  shellRightRim.rotation.z = -Math.PI * 0.5;
  shellRightRim.position.y = 1.37;
  shellRightGroup.add(
    new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 2.75, 16, 1, true, -Math.PI * 0.5, Math.PI), matSleeve),
    shellRightRim
  );
  partObjects.shellRight = shellRightGroup;

  const cathodeGroup = new THREE.Group();
  cathodeGroup.add(new THREE.Mesh(createSpiralRibbonGeometry(0.24, 0.65, 2.5, 2.25, 0.028), matCathode));
  partObjects.cathodeRoll = cathodeGroup;

  const separatorGroup = new THREE.Group();
  const sepMesh = new THREE.Mesh(createSpiralRibbonGeometry(0.2, 0.61, 2.5, 2.34, 0.014), matSeparator);
  sepMesh.renderOrder = 4;
  separatorGroup.add(sepMesh);
  partObjects.separatorRoll = separatorGroup;

  const anodeGroup = new THREE.Group();
  anodeGroup.add(new THREE.Mesh(createSpiralRibbonGeometry(0.16, 0.57, 2.5, 2.28, 0.026), matCopper));
  partObjects.anodeRoll = anodeGroup;

  const centerCoreGroup = new THREE.Group();
  centerCoreGroup.add(
    new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.45, 10), matNickel),
    new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.47, 8), matPhenolic)
  );
  partObjects.centerCore = centerCoreGroup;

  const bottomDiscGroup = new THREE.Group();
  const negTab = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.95), matNickel);
  negTab.position.y = -0.04;
  bottomDiscGroup.add(
    new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.06, 16), matPhenolic),
    negTab
  );
  partObjects.bottomDisc = bottomDiscGroup;

  const negBaseGroup = new THREE.Group();
  negBaseGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.72, 0.12, 18), matNickel));
  partObjects.negBase = negBaseGroup;

  const raycastMeshes = registerParts(group, BATTERY_PARTS, partObjects);

  const ionCount = 42;
  const ionPositions = new Float32Array(ionCount * 3);
  const ionAngles = new Float32Array(ionCount);
  const ionRadii = new Float32Array(ionCount);
  const ionHeights = new Float32Array(ionCount);
  for (let i = 0; i < ionCount; i++) {
    ionAngles[i] = Math.random() * Math.PI * 2;
    ionRadii[i] = 0.22 + Math.random() * 0.42;
    ionHeights[i] = (Math.random() - 0.5) * 2.1;
    ionPositions[i * 3] = Math.cos(ionAngles[i]) * ionRadii[i];
    ionPositions[i * 3 + 1] = ionHeights[i];
    ionPositions[i * 3 + 2] = Math.sin(ionAngles[i]) * ionRadii[i];
  }
  const ionGeo = new THREE.BufferGeometry();
  ionGeo.setAttribute('position', new THREE.BufferAttribute(ionPositions, 3));
  const ionMat = new THREE.PointsMaterial({
    color: 0x38bdf8,
    size: 0.055,
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const ionPoints = new THREE.Points(ionGeo, ionMat);
  ionPoints.visible = false;
  group.add(ionPoints);

  return {
    group,
    partObjects,
    raycastMeshes,
    shellPartIds: ['shellLeft', 'shellRight'],
    updateDynamic: (elapsed: number, explodeRatio: number) => {
      const nextOpacity = THREE.MathUtils.clamp(explodeRatio * 0.85, 0, 0.85);
      ionMat.opacity = nextOpacity;
      ionPoints.visible = nextOpacity > 0.02;
      if (ionPoints.visible) {
        const posAttr = ionGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < ionCount; i++) {
          const a = ionAngles[i] + elapsed * (0.9 + (i % 5) * 0.15);
          const r = ionRadii[i] * (1 + explodeRatio * 0.65);
          posAttr.setXYZ(i, Math.cos(a) * r, ionHeights[i], Math.sin(a) * r);
        }
        posAttr.needsUpdate = true;
      }
    },
    dispose: () => disposeGroupResources(group)
  };
}

// ============================================================================
// 2. Ultra Low-Poly Wi-Fi 6E Router (10 Parts + Compressed Textures)
// ============================================================================
export function buildRouterModel(): BuiltModelResult {
  const group = new THREE.Group();
  const topTex = createRouterTopTexture();
  const pcbTex = createPcbTraceTexture();

  const matShellTop = new THREE.MeshStandardMaterial({ map: topTex, metalness: 0.18, roughness: 0.62 });
  const matShellSide = new THREE.MeshStandardMaterial({ color: 0x161f2e, metalness: 0.15, roughness: 0.66 });
  const matBottom = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.12, roughness: 0.78 });
  const matAluminum = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.88, roughness: 0.25 });
  const matNickel = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });
  const matCopper = new THREE.MeshStandardMaterial({ color: 0xd97745, metalness: 0.88, roughness: 0.24 });
  const matGold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.92, roughness: 0.2 });
  const matPcb = new THREE.MeshStandardMaterial({ map: pcbTex, metalness: 0.22, roughness: 0.52 });
  const matChip = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.3, roughness: 0.45 });
  const matWanBlue = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.2, roughness: 0.5 });
  const matLanYellow = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.2, roughness: 0.5 });
  const matLedGlow = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x1e90ff),
    emissiveIntensity: 1.35,
    roughness: 0.22,
    metalness: 0.1
  });

  const partObjects: Record<string, THREE.Object3D> = {};

  // 1. Top Vented Enclosure (2 low-poly boxes)
  const topShellGroup = new THREE.Group();
  const topPlate = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.12, 1.42), [
    matShellSide,
    matShellSide,
    matShellTop,
    matShellSide,
    matShellSide,
    matShellSide
  ]);
  const frontBezel = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.16, 0.08), matShellSide);
  frontBezel.position.set(0, -0.1, 0.67);
  topShellGroup.add(topPlate, frontBezel);
  partObjects.topShell = topShellGroup;

  // 2. Low-Poly Finned Aluminum Heatsink (base + 5 shared fin boxes)
  const heatsinkGroup = new THREE.Group();
  heatsinkGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.04, 0.72), matAluminum));
  const finGeo = new THREE.BoxGeometry(1.44, 0.1, 0.032);
  for (let i = -2; i <= 2; i++) {
    const fin = new THREE.Mesh(finGeo, matAluminum);
    fin.position.set(0, 0.06, i * 0.13);
    heatsinkGroup.add(fin);
  }
  partObjects.heatsink = heatsinkGroup;

  // 3. EMI / RF Shielding Cans (3 shared boxes)
  const rfGroup = new THREE.Group();
  const canGeo = new THREE.BoxGeometry(0.42, 0.075, 0.34);
  for (let i = -1; i <= 1; i++) {
    const can = new THREE.Mesh(canGeo, matNickel);
    can.position.set(i * 0.56, 0, 0);
    rfGroup.add(can);
  }
  partObjects.rfShields = rfGroup;

  // 4. Quad-Core SoC & DDR4 RAM
  const socGroup = new THREE.Group();
  const socPkg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.045, 0.36), matChip);
  const thermalPad = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 0.24), matCopper);
  thermalPad.position.y = 0.028;
  const ramIc = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.035, 0.18), matChip);
  ramIc.position.set(0.45, 0, 0.06);
  const flashIc = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.16), matChip);
  flashIc.position.set(-0.42, 0, 0.04);
  socGroup.add(socPkg, thermalPad, ramIc, flashIc);
  partObjects.socDie = socGroup;

  // 5. 6-Layer FR4 Mainboard PCB (6-sided low-poly caps + choke boxes)
  const pcbGroup = new THREE.Group();
  pcbGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.045, 1.2), matPcb));
  const capGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.1, 6);
  const coilGeo = new THREE.BoxGeometry(0.09, 0.065, 0.09);
  for (let i = 0; i < 4; i++) {
    const cap = new THREE.Mesh(capGeo, matAluminum);
    cap.position.set(-0.82 + i * 0.14, 0.06, 0.38);
    const coil = new THREE.Mesh(coilGeo, matChip);
    coil.position.set(0.75 - i * 0.12, 0.05, 0.35);
    pcbGroup.add(cap, coil);
  }
  partObjects.mainPcb = pcbGroup;

  // 6. Internal Copper RF Dipole Elements (low-poly box feed + blade, zero TubeGeometry)
  const dipoleGroup = new THREE.Group();
  const xOffsets = [-0.88, -0.32, 0.32, 0.88];
  const padGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.03, 6);
  const feedGeo = new THREE.BoxGeometry(0.024, 0.024, 0.3);
  const copperBladeGeo = new THREE.BoxGeometry(0.045, 0.65, 0.012);
  for (const x of xOffsets) {
    const uflPad = new THREE.Mesh(padGeo, matGold);
    uflPad.position.set(x, 0, 0.12);
    const feedStrip = new THREE.Mesh(feedGeo, matCopper);
    feedStrip.position.set(x, 0.06, -0.03);
    feedStrip.rotation.x = -0.35;
    const copperBlade = new THREE.Mesh(copperBladeGeo, matCopper);
    copperBlade.position.set(x, 0.45, -0.18);
    dipoleGroup.add(uflPad, feedStrip, copperBlade);
  }
  partObjects.internalDipoles = dipoleGroup;

  // 7. 4× Low-Poly External Blade Antennas (shared tapered 4-sided cylinder blades)
  const antennasGroup = new THREE.Group();
  const antennaMeshes: THREE.Group[] = [];
  const knuckleGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.1, 6);
  const bladeGeo = new THREE.CylinderGeometry(0.035, 0.065, 1.15, 4);
  bladeGeo.rotateY(Math.PI * 0.25);
  bladeGeo.scale(1.0, 1.0, 0.42);
  bladeGeo.translate(0, 0.62, 0);

  for (const x of xOffsets) {
    const ant = new THREE.Group();
    ant.position.set(x, 0, 0);

    const smaKnuckle = new THREE.Mesh(knuckleGeo, matGold);
    smaKnuckle.rotation.x = Math.PI / 2;

    const bladeMesh = new THREE.Mesh(bladeGeo, matShellSide);
    bladeMesh.rotation.x = -0.14;

    ant.add(smaKnuckle, bladeMesh);
    antennasGroup.add(ant);
    antennaMeshes.push(ant);
  }
  partObjects.antennas = antennasGroup;

  // 8. Rear I/O Ports Bar (shared boxes + 6-sided DC jack)
  const portsGroup = new THREE.Group();
  const wanCage = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.18), matWanBlue);
  wanCage.position.set(-0.68, 0.02, 0);
  portsGroup.add(wanCage);

  const lanGeo = new THREE.BoxGeometry(0.18, 0.14, 0.18);
  const shieldGeo = new THREE.BoxGeometry(0.19, 0.15, 0.04);
  for (let i = 0; i < 4; i++) {
    const lanCage = new THREE.Mesh(lanGeo, matLanYellow);
    lanCage.position.set(-0.34 + i * 0.22, 0.02, 0);
    const lanShield = new THREE.Mesh(shieldGeo, matNickel);
    lanShield.position.set(-0.34 + i * 0.22, 0.02, -0.08);
    portsGroup.add(lanCage, lanShield);
  }

  const usbPort = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.16), matNickel);
  usbPort.position.set(0.58, 0.01, 0);
  const dcJack = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.16, 6), matChip);
  dcJack.rotation.x = Math.PI / 2;
  dcJack.position.set(0.84, 0.01, 0);
  portsGroup.add(usbPort, dcJack);
  partObjects.portsBar = portsGroup;

  // 9. Optical Status Light-Pipe Bar
  const ledGroup = new THREE.Group();
  const ledGeo = new THREE.BoxGeometry(0.16, 0.032, 0.045);
  for (let i = -2; i <= 2; i++) {
    const ledSeg = new THREE.Mesh(ledGeo, matLedGlow);
    ledSeg.position.set(i * 0.34, 0, 0);
    ledGroup.add(ledSeg);
  }
  partObjects.ledBar = ledGroup;

  // 10. Vented Bottom Tray & 4× 6-Sided Feet
  const bottomGroup = new THREE.Group();
  bottomGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.09, 1.38), matBottom));
  const footGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.04, 6);
  const footCoords: Array<[number, number]> = [
    [-0.95, -0.52],
    [0.95, -0.52],
    [-0.95, 0.52],
    [0.95, 0.52]
  ];
  for (const [fx, fz] of footCoords) {
    const foot = new THREE.Mesh(footGeo, matChip);
    foot.position.set(fx, -0.06, fz);
    bottomGroup.add(foot);
  }
  partObjects.bottomChassis = bottomGroup;

  const raycastMeshes = registerParts(group, ROUTER_PARTS, partObjects);

  return {
    group,
    partObjects,
    raycastMeshes,
    shellPartIds: ['topShell'],
    updateDynamic: (elapsed: number, explodeRatio: number) => {
      matLedGlow.emissiveIntensity = 1.0 + Math.sin(elapsed * 3.2) * 0.35;
      antennaMeshes.forEach((ant, i) => {
        const splay = (i - 1.5) * 0.18 * explodeRatio;
        ant.rotation.z = -splay;
      });
    },
    dispose: () => disposeGroupResources(group)
  };
}
