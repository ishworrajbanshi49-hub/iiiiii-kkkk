import * as THREE from 'three';
import { BOY_GIRL_PARTS, BOY_PARTS, GIRL_PARTS } from './humanBodyModels';

export type ModelId =
  | 'boyGirl'
  | 'boy'
  | 'girl'
  | 'battery'
  | 'router'
  | 'motor'
  | 'generator'
  | 'lighter'
  | 'torch'
  | 'mp5'
  | 'mp40'
  | 'riceCooker'
  | 'fan'
  | 'smartBulb'
  | 'heater'
  | 'airPurifier';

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
  updateDynamic: (elapsed: number, explodeRatio: number, lightOn: boolean) => void;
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

export const MOTOR_PARTS: PartDef[] = [
  {
    id: 'motorHousing',
    name: 'Finned Cast-Aluminum Stator Frame',
    nepali: 'फिन भएको बाहिरी बडी (Housing)',
    desc: 'Ribbed aluminum enclosure with mounting feet and heat-dissipating radial cooling fins.',
    spec: 'IE3 Frame · Cast Aluminum Fins',
    swatch: '#38bdf8',
    basePos: [0, 0, 0],
    explodeOffset: [0, 1.38, 0]
  },
  {
    id: 'terminalBox',
    name: '3-Phase Terminal Junction Box',
    nepali: 'टर्मिनल जक्सन बक्स (U/V/W)',
    desc: 'Top-mounted wiring enclosure housing brass 3-phase power studs and cable gland.',
    spec: '400V AC · 3-Phase Star/Delta Block',
    swatch: '#f59e0b',
    basePos: [0, 0.94, 0.08],
    explodeOffset: [0.82, 1.25, 0.22]
  },
  {
    id: 'endBellFront',
    name: 'Drive-End (DE) Flange Shield',
    nepali: 'अगाडिको बेयरिङ कभर (DE Shield)',
    desc: 'Machined cast-iron front end-bell supporting the drive-end bearing and shaft seal.',
    spec: 'Cast Iron Flange · IP55 Seal',
    swatch: '#64748b',
    basePos: [0, 0, 1.02],
    explodeOffset: [0, 0, 1.48]
  },
  {
    id: 'endBellRear',
    name: 'Rear Fan Cowl Cover (NDE)',
    nepali: 'पछाडिको फ्यान कभर (Fan Cowl)',
    desc: 'Protective perforated steel fan shroud directing cooling airflow over stator fins.',
    spec: 'Stamped Steel Shroud · Airflow Guide',
    swatch: '#475569',
    basePos: [0, 0, -1.08],
    explodeOffset: [0, 0, -1.55]
  },
  {
    id: 'coolingFan',
    name: 'Radial Impeller Cooling Fan',
    nepali: 'भित्री कुलिंग फ्यान (Impeller)',
    desc: 'Bi-directional impeller blades keyed to the rear rotor shaft for continuous thermal cooling.',
    spec: '8-Blade Polyamide · High CFM',
    swatch: '#e2e8f0',
    basePos: [0, 0, -0.92],
    explodeOffset: [0, 0, -0.96]
  },
  {
    id: 'statorCore',
    name: 'Laminated Silicon-Steel Stator',
    nepali: 'ल्यामिनेटेड स्टेटर कोर (Stator)',
    desc: 'Stacked electrical steel laminations minimizing eddy-current losses around the air gap.',
    spec: '0.5mm M19 Silicon Steel · 24 Slots',
    swatch: '#334155',
    basePos: [0, 0, 0],
    explodeOffset: [0, 0.56, 0]
  },
  {
    id: 'copperWindings',
    name: 'Enameled Copper Stator Coils',
    nepali: 'कपर वाइन्डिङ कोइल (Copper Coils)',
    desc: 'Class-F insulated copper phase coils generating the rotating magnetic field inside the stator.',
    spec: '99.9% ETP Copper · Class F 155°C',
    swatch: '#d97745',
    basePos: [0, 0, 0],
    explodeOffset: [-0.95, -0.35, 0]
  },
  {
    id: 'rotorAssembly',
    name: 'Squirrel-Cage Rotor & Drive Shaft',
    nepali: 'रोटर र ड्राइभ शाफ्ट (Rotor & Shaft)',
    desc: 'Skewed aluminum-bar squirrel-cage rotor pressed onto a precision-ground alloy drive shaft.',
    spec: '4140 Alloy Shaft · 1450 RPM Rated',
    swatch: '#94a3b8',
    basePos: [0, 0, 0],
    explodeOffset: [0, 0, 0]
  },
  {
    id: 'bearings',
    name: 'Deep-Groove Ball Bearings',
    nepali: 'स्टील बल बेयरिङ (Bearings)',
    desc: 'Double-shielded chrome-steel radial ball bearings supporting frictionless high-speed rotation.',
    spec: '6206-2Z Chrome Steel · Greased',
    swatch: '#cbd5e1',
    basePos: [0, 0, 0],
    explodeOffset: [0.88, -0.38, 0.55]
  }
];

export const GENERATOR_PARTS: PartDef[] = [
  {
    id: 'frameCage',
    name: 'Tubular Steel Roll-Cage Frame',
    nepali: 'स्टील रोल-केज फ्रेम (Frame)',
    desc: 'Welded tubular steel perimeter frame protecting the engine, tank, and alternator assembly.',
    spec: '28mm Powder-Coated Steel Tube',
    swatch: '#334155',
    basePos: [0, 0, 0],
    explodeOffset: [0, 1.48, 0]
  },
  {
    id: 'fuelTank',
    name: 'Top Industrial Fuel Tank',
    nepali: 'इन्धन ट्याङ्की (Fuel Tank)',
    desc: 'Steel fuel reservoir with vented filler cap, fuel level gauge, and gravity shutoff valve.',
    spec: '25L Steel Tank · Anti-Corrosion Coat',
    swatch: '#ef4444',
    basePos: [-0.08, 0.88, 0],
    explodeOffset: [0, 1.15, -0.35]
  },
  {
    id: 'engineBlock',
    name: 'OHV 4-Stroke Engine Block',
    nepali: 'इन्जिन ब्लक र सिलिन्डर (Engine)',
    desc: 'Air-cooled overhead-valve combustion engine converting fuel energy into mechanical shaft torque.',
    spec: '420cc Single-Cylinder · 3600 RPM',
    swatch: '#94a3b8',
    basePos: [-0.66, -0.05, 0],
    explodeOffset: [-1.15, 0.15, 0]
  },
  {
    id: 'alternatorStator',
    name: 'Synchronous Alternator & AVR',
    nepali: 'अल्टरनेटर र AVR कभर (Alternator)',
    desc: 'Brushless copper stator housing with Automatic Voltage Regulator maintaining steady 230V output.',
    spec: '7.5 kVA · 50 Hz · Copper Wound',
    swatch: '#38bdf8',
    basePos: [0.64, -0.08, 0],
    explodeOffset: [1.18, 0.12, 0]
  },
  {
    id: 'alternatorRotor',
    name: 'Copper Field Rotor & Flywheel',
    nepali: 'फिल्ड रोटर र फ्लाईव्हिल (Rotor)',
    desc: 'Coupled magnetic field rotor and cooling flywheel spinning at synchronous speed.',
    spec: '2-Pole Copper Rotor · Balanced',
    swatch: '#d97745',
    basePos: [0.36, -0.08, 0],
    explodeOffset: [0.48, 0.1, 0.85]
  },
  {
    id: 'controlPanel',
    name: 'AC Power Distribution Panel',
    nepali: 'एसी कन्ट्रोल प्यानल (Control Panel)',
    desc: 'Front operator console featuring analog voltmeter, thermal breaker, and dual AC output sockets.',
    spec: '230V / 12V DC · Breaker Protected',
    swatch: '#f59e0b',
    basePos: [0.68, 0.12, 0.66],
    explodeOffset: [0.72, -0.18, 1.12]
  },
  {
    id: 'exhaustMuffler',
    name: 'Acoustic Exhaust Muffler',
    nepali: 'एक्जस्ट मफलर (Exhaust Muffler)',
    desc: 'Heat-shielded acoustic chamber reducing combustion exhaust noise and routing hot gases rearward.',
    spec: 'Perforated Steel · Spark Arrestor',
    swatch: '#475569',
    basePos: [-0.52, 0.24, -0.68],
    explodeOffset: [-0.65, 0.48, -1.08]
  },
  {
    id: 'airFilterBox',
    name: 'Dual-Element Air Intake Filter',
    nepali: 'एयर फिल्टर बक्स (Air Filter)',
    desc: 'Pleated intake filter housing feeding clean combustion air to the carburetor.',
    spec: 'Dual Foam-Paper Element',
    swatch: '#1e293b',
    basePos: [-0.58, 0.18, 0.58],
    explodeOffset: [-0.72, 0.28, 0.95]
  },
  {
    id: 'baseSkid',
    name: 'Vibration-Damped Skid Base',
    nepali: 'तल्लो आधार फ्रेम (Base Skid)',
    desc: 'Heavy steel sub-frame rails fitted with four rubber isolator pads to absorb engine vibration.',
    spec: '4× Elastomeric Vibration Mounts',
    swatch: '#1e293b',
    basePos: [0, -0.78, 0],
    explodeOffset: [0, -0.96, 0]
  }
];

export const LIGHTER_PARTS: PartDef[] = [
  {
    id: 'outerCase',
    name: 'Brushed Steel Outer Case',
    nepali: 'बाहिरी खोल (Outer Case)',
    desc: 'Deep-drawn brushed stainless metal lower body housing the fuel insert.',
    spec: '304 Brushed Steel · Windproof Shell',
    swatch: '#94a3b8',
    basePos: [0, -0.35, 0],
    explodeOffset: [0, -1.05, 0]
  },
  {
    id: 'flipLid',
    name: 'Hinged Flip-Top Cap',
    nepali: 'माथिल्लो बिर्को (Flip Lid)',
    desc: 'Spring-cam hinged top cover sealing the chimney when closed.',
    spec: '5-Barrel Hinge · Snap Cam',
    swatch: '#cbd5e1',
    basePos: [0, 0.68, 0],
    explodeOffset: [-0.75, 1.45, 0]
  },
  {
    id: 'windGuard',
    name: 'Perforated Wind Chimney',
    nepali: 'हावा छेक्ने जाली (Wind Guard)',
    desc: 'Air-slotted steel chimney shield stabilizing the flame against crosswinds.',
    spec: '16-Vent Steel Chimney',
    swatch: '#e2e8f0',
    basePos: [0.05, 0.56, 0],
    explodeOffset: [0, 1.05, 0.65]
  },
  {
    id: 'flintWheel',
    name: 'Knurled Spark Wheel & Flint',
    nepali: 'फ्लिन्ट र स्पार्क ह्वील (Spark Wheel)',
    desc: 'Cross-hatched steel striker wheel grinding against the spring-loaded cerium flint.',
    spec: 'Hardened Striker · Brass Flint Tube',
    swatch: '#f59e0b',
    basePos: [-0.28, 0.62, 0],
    explodeOffset: [-1.05, 0.55, 0.35]
  },
  {
    id: 'wickAssembly',
    name: 'Braided Wick & Cotton Core',
    nepali: 'बत्ती सलेदो र कपास (Wick & Cotton)',
    desc: 'Copper-threaded fiber wick drawing liquid fuel upward by capillary action.',
    spec: 'Capillary Fiber Wick · Rayon Packing',
    swatch: '#f8fafc',
    basePos: [0.08, 0.25, 0],
    explodeOffset: [0.85, 0.45, 0]
  },
  {
    id: 'fuelInsert',
    name: 'Inner Fuel Chamber Insert',
    nepali: 'इन्धन ट्याङ्की (Fuel Tank Insert)',
    desc: 'Precision metal insert reservoir with bottom felt refill pad and brass flint screw.',
    spec: 'Refillable Fluid Chamber',
    swatch: '#475569',
    basePos: [0, -0.05, 0],
    explodeOffset: [0, 0, -0.55]
  }
];

export const TORCH_PARTS: PartDef[] = [
  {
    id: 'torchBody',
    name: 'Anodized Aluminum Barrel',
    nepali: 'बाहिरी बडी (Aluminum Barrel)',
    desc: 'CNC-machined knurled aluminum grip tube with heat-dissipating head grooves.',
    spec: '6061-T6 Alloy · Type-III Anodized',
    swatch: '#334155',
    basePos: [0, 0, -0.15],
    explodeOffset: [0, 1.15, 0]
  },
  {
    id: 'bezelHead',
    name: 'Front Bezel & O-Ring',
    nepali: 'अगाडिको बेजेल रिङ (Front Bezel)',
    desc: 'Threaded strike bezel ring compressing the waterproof lens O-ring.',
    spec: 'IP68 Waterproof Ring · Crenellated Rim',
    swatch: '#94a3b8',
    basePos: [0, 0, 1.18],
    explodeOffset: [0, 0, 1.65]
  },
  {
    id: 'opticalLens',
    name: 'Glass Lens & Reflector Cone',
    nepali: 'शिशाको लेन्स र रिफ्लेक्टर (Lens & Reflector)',
    desc: 'Anti-reflective coated glass lens paired with parabolic mirror reflector.',
    spec: 'AR Glass · Parabolic SMO Reflector',
    swatch: '#bae6fd',
    basePos: [0, 0, 0.92],
    explodeOffset: [0, 0.25, 1.12]
  },
  {
    id: 'ledEmitter',
    name: 'High-Power LED & Driver PCB',
    nepali: 'एलईडी चिप र सर्किट (LED & Driver)',
    desc: 'High-lumen SMD LED die soldered on copper MCPCB with buck-boost driver.',
    spec: '1800 lm · Copper MCPCB · Constant Current',
    swatch: '#f59e0b',
    basePos: [0, 0, 0.58],
    explodeOffset: [0, 0.55, 0.55]
  },
  {
    id: 'batteryCell',
    name: 'Rechargeable 21700 Cell',
    nepali: 'भित्री ब्याट्री सेल (21700 Cell)',
    desc: 'High-drain 3.7V lithium-ion rechargeable power cell supplying the LED driver.',
    spec: '3.7V 5000mAh · Protected Li-Ion',
    swatch: '#38bdf8',
    basePos: [0, 0, -0.2],
    explodeOffset: [0, -0.65, -0.15]
  },
  {
    id: 'tailSwitch',
    name: 'Tail Cap & Click Switch',
    nepali: 'पछाडिको स्विच क्याप (Tail Switch)',
    desc: 'Tactical silicone tail switch assembly with gold-plated phosphor-bronze spring.',
    spec: 'Forward Clicky · Gold Contact Spring',
    swatch: '#f59e0b',
    basePos: [0, 0, -1.25],
    explodeOffset: [0, 0, -1.35]
  }
];

export const MP5_PARTS: PartDef[] = [
  {
    id: 'mp5UpperReceiver',
    name: 'Upper Receiver & Cocking Tube',
    nepali: 'अपर रिसिभर र ककिङ ट्यूब',
    desc: 'Stamped steel upper receiver with integrated cocking handle tube, Picatinny rail, and cyan optic bus.',
    spec: '9×19mm Parabellum · Stamped Steel Receiver',
    swatch: '#38bdf8',
    basePos: [-0.08, 0.22, 0],
    explodeOffset: [0, 1.05, 0]
  },
  {
    id: 'mp5BarrelShroud',
    name: 'Fluted Barrel & Tri-Lug Muzzle',
    nepali: 'ब्यारेल र मजल ब्रेक',
    desc: 'Cold-hammer-forged barrel inside a ventilated tactical handguard with hooded front sight and tri-lug muzzle.',
    spec: '225mm Barrel · Tri-Lug Flash Suppressor',
    swatch: '#94a3b8',
    basePos: [0.95, 0.22, 0],
    explodeOffset: [1.22, 0.25, 0]
  },
  {
    id: 'mp5BoltGroup',
    name: 'Roller-Delayed Bolt Carrier',
    nepali: 'रोलर-डिले बोल्ट समूह',
    desc: 'Precision chrome-steel roller-delayed blowback bolt assembly with firing pin and dual recoil spring guide.',
    spec: 'Roller-Delayed Blowback · 800 RPM',
    swatch: '#e2e8f0',
    basePos: [-0.08, 0.22, 0],
    explodeOffset: [0, 0.45, 0.85]
  },
  {
    id: 'mp5LowerTrigger',
    name: 'SEF Lower Housing & Grip',
    nepali: 'ट्रिगर हाउजिङ र ग्रिप',
    desc: 'Ergonomic polymer trigger module with ambidextrous fire selector switch and curved trigger assembly.',
    spec: 'SEF Trigger Pack · Ambidextrous Selector',
    swatch: '#475569',
    basePos: [-0.12, -0.14, 0],
    explodeOffset: [0, -0.82, 0]
  },
  {
    id: 'mp5CurvedMagazine',
    name: '30-Round Curved Magazine',
    nepali: '३०-राउन्ड घुमाउरो म्यागजिन',
    desc: 'Curved double-stack stamped steel magazine feeding 9×19mm brass cartridges cleanly into the chamber.',
    spec: '30-Round Steel Box · 9×19mm Brass',
    swatch: '#f59e0b',
    basePos: [0.36, -0.58, 0],
    explodeOffset: [0.42, -1.28, 0]
  },
  {
    id: 'mp5CollapsibleStock',
    name: 'Retractable A3 Buttstock',
    nepali: 'स्लाइडिङ बटस्टक (A3 Stock)',
    desc: 'Twin-rail telescoping stainless buttstock with impact-absorbing rubberized shoulder pad.',
    spec: 'Dual-Rail Telescoping · Steel Struts',
    swatch: '#64748b',
    basePos: [-1.18, 0.14, 0],
    explodeOffset: [-1.32, 0.12, 0]
  },
  {
    id: 'mp5HoloOptic',
    name: 'Futuristic Holo Reflex Sight',
    nepali: 'होलोग्राफिक अप्टिक साइट',
    desc: 'Top-mounted holographic reflex optic projecting an illuminated cyan aiming reticle.',
    spec: '1× Holographic Glass · Cyan Emitter',
    swatch: '#38bdf8',
    basePos: [-0.02, 0.56, 0],
    explodeOffset: [-0.15, 1.68, 0]
  }
];

export const MP40_PARTS: PartDef[] = [
  {
    id: 'mp40UpperTube',
    name: 'Tubular Steel Receiver',
    nepali: 'ट्यूबुलर स्टील रिसिभर',
    desc: 'Cylindrical stamped-steel tubular receiver housing the telescoping bolt and ejection port.',
    spec: 'Stamped Steel Tube · 9×19mm',
    swatch: '#64748b',
    basePos: [-0.1, 0.22, 0],
    explodeOffset: [0, 1.05, 0]
  },
  {
    id: 'mp40BarrelRestingBar',
    name: 'Barrel & Under-Barrel Resting Bar',
    nepali: 'ब्यारेल र रेस्टिङ बार',
    desc: 'Elongated machined barrel with threaded muzzle nut, hooded front sight, and lower resting bar.',
    spec: '251mm Barrel · Under-Barrel Rest',
    swatch: '#94a3b8',
    basePos: [1.02, 0.2, 0],
    explodeOffset: [1.28, 0.22, 0]
  },
  {
    id: 'mp40TelescopingBolt',
    name: 'Telescoping Bolt & Recoil Spring',
    nepali: 'बोल्ट र रिकोइल स्प्रिङ',
    desc: 'Open-bolt telescoping blowback cylinder with multi-stage recoil spring and side charging knob.',
    spec: 'Open-Bolt Blowback · 550 RPM',
    swatch: '#e2e8f0',
    basePos: [-0.1, 0.22, 0],
    explodeOffset: [0, 0.48, 0.88]
  },
  {
    id: 'mp40BakeliteLower',
    name: 'Bakelite Frame & Pistol Grip',
    nepali: 'बेकेलाइट फ्रेम र ट्रिगर',
    desc: 'Ribbed phenolic Bakelite lower handguard frame, trigger housing, and angled pistol grip.',
    spec: 'Phenolic Bakelite · Steel Trigger Guard',
    swatch: '#b45309',
    basePos: [-0.22, -0.14, 0],
    explodeOffset: [-0.2, -0.82, 0]
  },
  {
    id: 'mp40VerticalMagazine',
    name: '32-Round Vertical Stick Magazine',
    nepali: '३२-राउन्ड भर्टिकल म्यागजिन',
    desc: 'Straight double-column 32-round vertical steel stick magazine locked inside the ribbed magwell.',
    spec: '32-Round Stick · Ribbed Magwell',
    swatch: '#f59e0b',
    basePos: [0.44, -0.58, 0],
    explodeOffset: [0.44, -1.28, 0]
  },
  {
    id: 'mp40UnderfoldingStock',
    name: 'Underfolding Dual-Strut Stock',
    nepali: 'अन्डर-फोल्डिङ स्टक',
    desc: 'Hinged twin-arm stamped steel underfolding stock with pivoting shoulder buttplate.',
    spec: 'Dual-Strut Folding · Pivot Hinge',
    swatch: '#475569',
    basePos: [-0.95, -0.04, 0],
    explodeOffset: [-1.22, -0.32, 0]
  },
  {
    id: 'mp40TacticalRailSight',
    name: 'Dual Flip Sight & Emitter Collar',
    nepali: 'इमिसिभ रियर साइट',
    desc: 'Folding rear aperture iron sight enhanced with glowing futuristic optical collar.',
    spec: '100m / 200m Flip Notch · Neon Collar',
    swatch: '#38bdf8',
    basePos: [-0.52, 0.42, 0],
    explodeOffset: [-0.28, 1.58, 0]
  }
];

export const RICE_COOKER_PARTS: PartDef[] = [
  {
    id: 'rcOuterBody',
    name: 'Insulated Stainless Body',
    nepali: 'बाहिरी बडी (Outer Body)',
    desc: 'Double-walled brushed stainless steel & thermal polymer outer shell retaining cooking heat.',
    spec: '304 Stainless Shell · 1.8L Capacity',
    swatch: '#94a3b8',
    basePos: [0, -0.1, 0],
    explodeOffset: [-1.45, 0, 0]
  },
  {
    id: 'rcHingedLid',
    name: 'Pressure Lid & Steam Vent',
    nepali: 'प्रेसर ढक्कन र स्टिम भेन्ट',
    desc: 'Sealed locking top lid with removable micro-pressure steam exhaust valve.',
    spec: 'Silicone Gasket Seal · Steam Valve',
    swatch: '#cbd5e1',
    basePos: [0, 0.85, 0],
    explodeOffset: [0, 1.55, 0]
  },
  {
    id: 'rcInnerPot',
    name: 'Copper-Clad Inner Pot',
    nepali: 'नन-स्टिक इनर पट (Inner Pot)',
    desc: '5-layer thick ceramic & copper-clad cooking bowl distributing heat evenly.',
    spec: '3.0mm Multi-Ply · Non-Stick Coating',
    swatch: '#d97745',
    basePos: [0, 0.08, 0],
    explodeOffset: [0, 0.72, 0]
  },
  {
    id: 'rcSteamTray',
    name: 'Perforated Steam Basket',
    nepali: 'स्टिमर बास्केट (Steamer Tray)',
    desc: 'Food-grade stainless upper steaming tray for vegetables and momos.',
    spec: 'Food-Grade 304 · 36 Steam Ports',
    swatch: '#e2e8f0',
    basePos: [0, 0.42, 0],
    explodeOffset: [1.35, 0.65, 0]
  },
  {
    id: 'rcHeatingPlate',
    name: 'Induction Heating Coil Base',
    nepali: 'इन्डक्सन हिटर कोइल (IH Base)',
    desc: 'High-efficiency electromagnetic copper induction coil and central thermal sensor.',
    spec: '1200W IH Copper Coil · NTC Sensor',
    swatch: '#f59e0b',
    basePos: [0, -0.78, 0],
    explodeOffset: [0, -1.25, 0]
  },
  {
    id: 'rcControlPanel',
    name: 'Digital LED Touch Panel',
    nepali: 'डिजिटल कन्ट्रोल प्यानल',
    desc: 'Capacitive touch timer, keep-warm controller, and glowing futuristic LED display.',
    spec: 'MCU Smart Timer · OLED Status',
    swatch: '#38bdf8',
    basePos: [0, -0.05, 0.98],
    explodeOffset: [0, 0.05, 1.48]
  }
];

export const FAN_PARTS: PartDef[] = [
  {
    id: 'fanFrontGrille',
    name: 'Front Safety Grille',
    nepali: 'अगाडिको सुरक्षा जाली (Front Guard)',
    desc: 'Spiral radial steel safety cage with futuristic glowing cyan perimeter ring.',
    spec: 'Powder-Coated Steel · Radial Ring',
    swatch: '#38bdf8',
    basePos: [0, 0.56, 0.34],
    explodeOffset: [0, 0.56, 1.45]
  },
  {
    id: 'fanBlades',
    name: '5-Blade Aerodynamic Rotor',
    nepali: 'पंखाको ब्लेड (Impeller Blades)',
    desc: 'Swept low-noise translucent polymer blades balanced for high-CFM laminar airflow.',
    spec: '5-Blade Aerofoil · 400mm Sweep',
    swatch: '#7dd3fc',
    basePos: [0, 0.56, 0.14],
    explodeOffset: [0, 0.56, 0.72]
  },
  {
    id: 'fanRearGrille',
    name: 'Rear Guard & Shroud',
    nepali: 'पछाडिको सुरक्षा जाली (Rear Guard)',
    desc: 'Ventilated rear intake cage mounting squarely onto the brushless motor housing.',
    spec: 'High-Flow Intake · Quick-Lock',
    swatch: '#94a3b8',
    basePos: [0, 0.56, -0.06],
    explodeOffset: [0, 0.56, -0.55]
  },
  {
    id: 'fanMotorPod',
    name: 'BLDC Motor & Copper Stator',
    nepali: 'बीएलडीसी मोटर (BLDC Motor)',
    desc: 'Brushless DC motor with enameled copper windings and oscillation gearbox.',
    spec: '35W BLDC · 90° Auto-Oscillation',
    swatch: '#d97745',
    basePos: [0, 0.56, -0.36],
    explodeOffset: [0, 0.56, -1.35]
  },
  {
    id: 'fanNeckStand',
    name: 'Telescopic Pedestal Neck',
    nepali: 'स्ट्यान्ड र टिल्ट नेक (Stand)',
    desc: 'Anodized aluminum vertical column with articulated tilt joint.',
    spec: 'CNC Aluminum · 35° Tilt Pivot',
    swatch: '#cbd5e1',
    basePos: [0, -0.42, -0.22],
    explodeOffset: [-1.15, -0.45, 0]
  },
  {
    id: 'fanBasePanel',
    name: 'Weighted Base & Touch Ring',
    nepali: 'बेस र टच कन्ट्रोल (Base)',
    desc: 'Weighted anti-vibration circular base with illuminated speed indicator halo.',
    spec: '2.4kg Ballast Base · 12-Speed Touch',
    swatch: '#334155',
    basePos: [0, -1.24, -0.14],
    explodeOffset: [0, -1.65, 0]
  }
];

export const SMART_BULB_PARTS: PartDef[] = [
  {
    id: 'bulbGlassDome',
    name: 'Frosted Diffuser Dome',
    nepali: 'फ्रस्टेड डिफ्युजर डोम (Dome)',
    desc: 'High-transmittance optical polycarbonate globe diffusing 270° omnidirectional light.',
    spec: '94% Transmittance · 270° Beam',
    swatch: '#e2e8f0',
    basePos: [0, 0.72, 0],
    explodeOffset: [0, 1.55, 0]
  },
  {
    id: 'bulbLedArray',
    name: 'RGBW SMD LED Array',
    nepali: 'स्मार्ट एलईडी चिप्स (LED Core)',
    desc: 'High-lumen warm-white and RGB addressable LED emitters bonded to aluminum MCPCB.',
    spec: '1100 lm · 16M Colors · CRI > 92',
    swatch: '#f59e0b',
    basePos: [0, 0.34, 0],
    explodeOffset: [0, 0.72, 0.38]
  },
  {
    id: 'bulbHeatsink',
    name: 'Finned Aluminum Heatsink',
    nepali: 'एल्युमिनियम हिटसिङ्क (Heatsink)',
    desc: 'Radial die-cast aluminum cooling body drawing thermal energy away from LED dies.',
    spec: 'Die-Cast Aluminum · Passive Cooling',
    swatch: '#94a3b8',
    basePos: [0, -0.12, 0],
    explodeOffset: [-1.18, -0.08, 0]
  },
  {
    id: 'bulbDriverPcb',
    name: 'Wi-Fi Smart Driver PCB',
    nepali: 'वाइफाइ ड्राइभर सर्किट (Smart PCB)',
    desc: 'Constant-current PWM driver with integrated 2.4GHz Wi-Fi/Matter wireless module.',
    spec: '9W Constant-Current · Wi-Fi + BLE',
    swatch: '#10b981',
    basePos: [0, -0.52, 0],
    explodeOffset: [1.18, -0.45, 0]
  },
  {
    id: 'bulbE27Base',
    name: 'E27 Brass Screw Base',
    nepali: 'E27 स्क्रू बेस (Screw Cap)',
    desc: 'Nickel-brass threaded Edison E27 socket contact with ceramic insulator tip.',
    spec: 'E27 Edison Screw · 220–240V AC',
    swatch: '#eab308',
    basePos: [0, -1.04, 0],
    explodeOffset: [0, -1.52, 0]
  }
];

export const HEATER_PARTS: PartDef[] = [
  {
    id: 'heaterFrontMesh',
    name: 'Protective Chrome Grille',
    nepali: 'अगाडिको सुरक्षा ग्रिल (Safety Mesh)',
    desc: 'High-temperature chrome safety guard preventing accidental contact with heating tubes.',
    spec: 'Chrome-Plated Steel · Cool-Touch Rim',
    swatch: '#cbd5e1',
    basePos: [0, 0.08, 0.56],
    explodeOffset: [0, 0.12, 1.52]
  },
  {
    id: 'heaterQuartzElements',
    name: 'Triple Quartz Infrared Tubes',
    nepali: 'क्वार्ज हिटिङ रडहरू (Heating Coils)',
    desc: 'Three high-purity fused quartz tubes with glowing nichrome resistance coils.',
    spec: '3× 600W Quartz · Instant IR Heat',
    swatch: '#ef4444',
    basePos: [0, 0.12, 0.2],
    explodeOffset: [0, 0.25, 0.68]
  },
  {
    id: 'heaterReflector',
    name: 'Parabolic Heat Reflector',
    nepali: 'पाराबोलिक रिफ्लेक्टर (Reflector)',
    desc: 'Mirror-polished stainless steel parabolic dish projecting radiant heat forward.',
    spec: 'Mirror Stainless · 92% IR Reflectance',
    swatch: '#e2e8f0',
    basePos: [0, 0.12, -0.06],
    explodeOffset: [-1.32, 0.15, 0]
  },
  {
    id: 'heaterChassis',
    name: 'Insulated Tower Housing',
    nepali: 'इन्सुलेटेड बाहिरी बडी (Body)',
    desc: 'Flame-retardant dark alloy tower enclosure with recessed rear carry handle.',
    spec: 'V0 Flame-Retardant · Thermal Shield',
    swatch: '#334155',
    basePos: [0, 0.05, -0.22],
    explodeOffset: [0, 0.12, -1.25]
  },
  {
    id: 'heaterControlDial',
    name: 'Thermostat & Mode Dial',
    nepali: 'थर्मोस्ट्याट र मोड डायल',
    desc: 'Top rotary power selector with illuminated futuristic temperature halo.',
    spec: '600W / 1200W / 1800W · Auto Cutoff',
    swatch: '#38bdf8',
    basePos: [0, 1.24, 0],
    explodeOffset: [0, 1.68, 0]
  },
  {
    id: 'heaterSwivelBase',
    name: 'Weighted Tip-Over Safety Base',
    nepali: 'सेफ्टी स्विभल बेस (Base)',
    desc: 'Oscillating pedestal base featuring gravity tip-over safety cut-off switch.',
    spec: '70° Oscillation · Tip-Over Cutoff',
    swatch: '#f59e0b',
    basePos: [0, -1.24, 0],
    explodeOffset: [0, -1.65, 0]
  }
];

export const AIR_PURIFIER_PARTS: PartDef[] = [
  {
    id: 'apOuterShell',
    name: '360° Perforated Intake Shell',
    nepali: '३६०° इन्टेक बाहिरी खोल',
    desc: 'Cylindrical brushed-dark enclosure with multi-row micro-perforations for 360° air intake.',
    spec: '360° Intake · Matte Alloy Body',
    swatch: '#475569',
    basePos: [0, -0.1, 0],
    explodeOffset: [-1.52, 0, 0]
  },
  {
    id: 'apHepaFilter',
    name: 'True HEPA H13 + Carbon Drum',
    nepali: 'हेपा H13 र कार्बन फिल्टर (Filter)',
    desc: 'Pleated 360° True HEPA H13 filter drum paired with activated charcoal VOC mesh.',
    spec: '99.97% @ 0.3μm · Activated Carbon',
    swatch: '#e2e8f0',
    basePos: [0, -0.18, 0],
    explodeOffset: [1.45, -0.1, 0]
  },
  {
    id: 'apUvIonizer',
    name: 'UV-C Sterilizer & Ionizer Core',
    nepali: 'यूभी-सी आयोनाइजर कोर (UV-C Core)',
    desc: 'Internal 265nm UV-C LED chamber neutralizing airborne bacteria and viruses.',
    spec: '265nm UV-C · Bipolar Ionizer',
    swatch: '#818cf8',
    basePos: [0, 0.25, 0],
    explodeOffset: [0, 0.35, 0.85]
  },
  {
    id: 'apTurboFan',
    name: 'Centrifugal Turbo Impeller',
    nepali: 'सेन्ट्रिफ्युगल टर्बो फ्यान (Impeller)',
    desc: 'High-static-pressure backward-curved impeller pulling air cleanly through the HEPA drum.',
    spec: '400 m³/h CADR · Whisper 21 dBA',
    swatch: '#38bdf8',
    basePos: [0, 0.72, 0],
    explodeOffset: [0, 1.05, 0]
  },
  {
    id: 'apTopGrille',
    name: 'Swirl Outlet Grille & AQI Halo',
    nepali: 'माथिल्लो आउटलेट र AQI रिङ',
    desc: 'Spiral top diffuser ring projecting purified air upward with live AQI status glow.',
    spec: 'Spiral Diffuser · Live AQI Ring',
    swatch: '#38bdf8',
    basePos: [0, 1.15, 0],
    explodeOffset: [0, 1.72, 0]
  },
  {
    id: 'apLaserSensor',
    name: 'PM2.5 Laser Dust Sensor',
    nepali: 'PM2.5 लेजर सेन्सर र डिस्प्ले',
    desc: 'Optical laser scattering particle detector and front OLED air-quality readout.',
    spec: 'Laser PM2.5 · Real-Time OLED',
    swatch: '#10b981',
    basePos: [0, 0.56, 0.84],
    explodeOffset: [0, 0.52, 1.48]
  }
];

export function getPartsForModel(modelId: ModelId): PartDef[] {
  if (modelId === 'boyGirl') return BOY_GIRL_PARTS;
  if (modelId === 'boy') return BOY_PARTS;
  if (modelId === 'girl') return GIRL_PARTS;
  if (modelId === 'router') return ROUTER_PARTS;
  if (modelId === 'motor') return MOTOR_PARTS;
  if (modelId === 'generator') return GENERATOR_PARTS;
  if (modelId === 'lighter') return LIGHTER_PARTS;
  if (modelId === 'torch') return TORCH_PARTS;
  if (modelId === 'mp5') return MP5_PARTS;
  if (modelId === 'mp40') return MP40_PARTS;
  if (modelId === 'riceCooker') return RICE_COOKER_PARTS;
  if (modelId === 'fan') return FAN_PARTS;
  if (modelId === 'smartBulb') return SMART_BULB_PARTS;
  if (modelId === 'heater') return HEATER_PARTS;
  if (modelId === 'airPurifier') return AIR_PURIFIER_PARTS;
  return BATTERY_PARTS;
}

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

  let isDisposed = false;
  const onDispose = () => {
    isDisposed = true;
    img.onload = null;
    img.src = '';
    c.width = 0;
    c.height = 0;
  };
  tex.addEventListener('dispose', onDispose);

  img.onload = () => {
    if (isDisposed) return;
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

function createMotorNameplateTexture(): THREE.Texture {
  return createCompressedTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText('IE3 3-PHASE MOTOR', 16, 30);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('5.5 kW · 400V · 1450 RPM', 16, 48);
    },
    256,
    64
  );
}

function createGeneratorTankTexture(): THREE.Texture {
  return createCompressedTexture(
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#dc2626');
      grad.addColorStop(1, '#991b1b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, h - 18, w, 6);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('PROGEN 7500 · AVR', 18, 38);
    },
    256,
    64
  );
}

function createGeneratorPanelTexture(): THREE.Texture {
  return createCompressedTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.strokeRect(3, 3, w - 6, h - 6);

      // Voltmeter dial
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(40, 32, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(40, 32);
      ctx.lineTo(50, 21);
      ctx.stroke();

      // Breaker label + sockets indicator
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('230V AC · 50Hz', 72, 26);
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('BREAKER   OUTLET', 72, 44);
    },
    192,
    64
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

// ============================================================================
// 1. Low-Poly 21700 Li-Ion Battery (11 Parts + Compressed Texture)
// ============================================================================
export function buildBatteryModel(): BuiltModelResult {
  const group = new THREE.Group();
  const sleeveTexture = createBatterySleeveTexture();

  const matSleeve = new THREE.MeshPhysicalMaterial({
    map: sleeveTexture,
    metalness: 0.72,
    roughness: 0.28,
    clearcoat: 0.45,
    clearcoatRoughness: 0.18,
    envMapIntensity: 1.3,
    side: THREE.DoubleSide
  });
  const matNickel = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.96,
    roughness: 0.14,
    clearcoat: 0.35,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.45
  });
  const matCopper = new THREE.MeshPhysicalMaterial({
    color: 0xe07a42,
    metalness: 0.94,
    roughness: 0.16,
    clearcoat: 0.25,
    envMapIntensity: 1.4,
    emissive: new THREE.Color(0x9a3412),
    emissiveIntensity: 0.12
  });
  const matCathode = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.78,
    roughness: 0.3,
    envMapIntensity: 1.25
  });
  const matSeparator = new THREE.MeshPhysicalMaterial({
    color: 0xbfe0ff,
    metalness: 0.08,
    roughness: 0.22,
    transparent: true,
    opacity: 0.48,
    depthWrite: false
  });
  const matGasket = new THREE.MeshStandardMaterial({ color: 0xd9482b, metalness: 0.08, roughness: 0.65 });
  const matPhenolic = new THREE.MeshStandardMaterial({ color: 0x1e242e, metalness: 0.12, roughness: 0.72 });
  const matPTC = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.55, roughness: 0.36 });
  const matEnergyRing = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 1.5,
    metalness: 0.2,
    roughness: 0.18,
    toneMapped: false
  });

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
  const capGlowRing = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.022, 8, 22), matEnergyRing);
  capGlowRing.rotation.x = Math.PI / 2;
  capGlowRing.position.y = 0.07;
  posCapGroup.add(new THREE.Mesh(new THREE.LatheGeometry(capLathePts, 18), matNickel), capGlowRing);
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
  const coreHalo = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 8, 18), matEnergyRing);
  coreHalo.rotation.x = Math.PI / 2;
  centerCoreGroup.add(
    new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.45, 10), matNickel),
    new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.47, 8), matPhenolic),
    coreHalo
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
    color: 0x7dd3fc,
    size: 0.065,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const ionPoints = new THREE.Points(ionGeo, ionMat);
  ionPoints.visible = false;
  group.add(ionPoints);

  return {
    group,
    partObjects,
    raycastMeshes,
    shellPartIds: ['shellLeft', 'shellRight'],
    updateDynamic: (elapsed: number, explodeRatio: number, lightOn: boolean) => {
      matEnergyRing.emissiveIntensity = lightOn
        ? 2.8 + Math.sin(elapsed * 6.5) * 0.65
        : 1.2 + explodeRatio * 0.9 + Math.sin(elapsed * 2.4) * 0.2;
      matCopper.emissiveIntensity = lightOn ? 0.55 + Math.sin(elapsed * 4.5) * 0.15 : 0.12;
      const baseGlow = lightOn ? 0.95 : 0;
      const nextOpacity = THREE.MathUtils.clamp(Math.max(explodeRatio * 0.85, baseGlow), 0, 0.98);
      ionMat.opacity = nextOpacity;
      ionMat.size = lightOn ? 0.095 : 0.06;
      ionMat.color.setHex(lightOn ? 0xbae6fd : 0x38bdf8);
      ionPoints.visible = nextOpacity > 0.02;
      if (ionPoints.visible) {
        const posAttr = ionGeo.attributes.position as THREE.BufferAttribute;
        const speedMult = lightOn ? 2.2 : 1.0;
        for (let i = 0; i < ionCount; i++) {
          const a = ionAngles[i] + elapsed * speedMult * (0.9 + (i % 5) * 0.15);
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

  const matShellTop = new THREE.MeshPhysicalMaterial({
    map: topTex,
    metalness: 0.72,
    roughness: 0.28,
    clearcoat: 0.35,
    envMapIntensity: 1.3
  });
  const matShellSide = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.76,
    roughness: 0.28,
    clearcoat: 0.28,
    envMapIntensity: 1.3
  });
  const matBottom = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.62, roughness: 0.44 });
  const matAluminum = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    metalness: 0.95,
    roughness: 0.16,
    envMapIntensity: 1.45
  });
  const matNickel = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.96,
    roughness: 0.14,
    envMapIntensity: 1.45
  });
  const matCopper = new THREE.MeshPhysicalMaterial({
    color: 0xe07a42,
    metalness: 0.94,
    roughness: 0.18,
    envMapIntensity: 1.4
  });
  const matGold = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    metalness: 0.97,
    roughness: 0.14,
    envMapIntensity: 1.5
  });
  const matPcb = new THREE.MeshStandardMaterial({ map: pcbTex, metalness: 0.35, roughness: 0.4 });
  const matChip = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.45, roughness: 0.34 });
  const matWanBlue = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.55, roughness: 0.34 });
  const matLanYellow = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.55, roughness: 0.34 });
  const matLedGlow = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 2.1,
    roughness: 0.18,
    metalness: 0.15,
    toneMapped: false
  });
  const matSocGlow = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: new THREE.Color(0xf59e0b),
    emissiveIntensity: 1.35,
    roughness: 0.2,
    metalness: 0.2,
    toneMapped: false
  });

  const partObjects: Record<string, THREE.Object3D> = {};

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

  const heatsinkGroup = new THREE.Group();
  heatsinkGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.04, 0.72), matAluminum));
  const finGeo = new THREE.BoxGeometry(1.44, 0.1, 0.032);
  for (let i = -2; i <= 2; i++) {
    const fin = new THREE.Mesh(finGeo, matAluminum);
    fin.position.set(0, 0.06, i * 0.13);
    heatsinkGroup.add(fin);
  }
  partObjects.heatsink = heatsinkGroup;

  const rfGroup = new THREE.Group();
  const canGeo = new THREE.BoxGeometry(0.42, 0.075, 0.34);
  for (let i = -1; i <= 1; i++) {
    const can = new THREE.Mesh(canGeo, matNickel);
    can.position.set(i * 0.56, 0, 0);
    rfGroup.add(can);
  }
  partObjects.rfShields = rfGroup;

  const socGroup = new THREE.Group();
  const socPkg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.045, 0.36), matChip);
  const thermalPad = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 0.24), matCopper);
  thermalPad.position.y = 0.028;
  const socRim = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.014, 0.39), matSocGlow);
  socRim.position.y = -0.012;
  const ramIc = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.035, 0.18), matChip);
  ramIc.position.set(0.45, 0, 0.06);
  const flashIc = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.16), matChip);
  flashIc.position.set(-0.42, 0, 0.04);
  socGroup.add(socPkg, thermalPad, socRim, ramIc, flashIc);
  partObjects.socDie = socGroup;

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

  const antennasGroup = new THREE.Group();
  const antennaMeshes: THREE.Group[] = [];
  const knuckleGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.1, 6);
  const bladeGeo = new THREE.CylinderGeometry(0.035, 0.065, 1.15, 4);
  bladeGeo.rotateY(Math.PI * 0.25);
  bladeGeo.scale(1.0, 1.0, 0.42);
  bladeGeo.translate(0, 0.62, 0);
  const tipGeo = new THREE.BoxGeometry(0.03, 0.09, 0.03);

  for (const x of xOffsets) {
    const ant = new THREE.Group();
    ant.position.set(x, 0, 0);
    const smaKnuckle = new THREE.Mesh(knuckleGeo, matGold);
    smaKnuckle.rotation.x = Math.PI / 2;
    const bladeMesh = new THREE.Mesh(bladeGeo, matShellSide);
    bladeMesh.rotation.x = -0.14;
    const antTip = new THREE.Mesh(tipGeo, matLedGlow);
    antTip.position.set(0, 1.18, -0.16);
    antTip.rotation.x = -0.14;
    ant.add(smaKnuckle, bladeMesh, antTip);
    antennasGroup.add(ant);
    antennaMeshes.push(ant);
  }
  partObjects.antennas = antennasGroup;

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

  const ledGroup = new THREE.Group();
  const ledGeo = new THREE.BoxGeometry(0.16, 0.032, 0.045);
  for (let i = -2; i <= 2; i++) {
    const ledSeg = new THREE.Mesh(ledGeo, matLedGlow);
    ledSeg.position.set(i * 0.34, 0, 0);
    ledGroup.add(ledSeg);
  }
  partObjects.ledBar = ledGroup;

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
    updateDynamic: (elapsed: number, explodeRatio: number, lightOn: boolean) => {
      matLedGlow.emissiveIntensity = lightOn
        ? 3.8 + Math.sin(elapsed * 6.0) * 0.65
        : 1.55 + Math.sin(elapsed * 3.2) * 0.35;
      matSocGlow.emissiveIntensity = lightOn ? 2.6 + Math.cos(elapsed * 5.0) * 0.45 : 1.2;
      antennaMeshes.forEach((ant, i) => {
        const splay = (i - 1.5) * 0.18 * explodeRatio;
        ant.rotation.z = -splay;
      });
    },
    dispose: () => disposeGroupResources(group)
  };
}

// ============================================================================
// 3. Low-Poly 3-Phase Induction Electric Motor (9 Parts + Animated Rotor/Fan)
// ============================================================================
export function buildMotorModel(): BuiltModelResult {
  const group = new THREE.Group();
  const nameplateTex = createMotorNameplateTexture();

  const matFrameBlue = new THREE.MeshPhysicalMaterial({
    color: 0x2563eb,
    metalness: 0.84,
    roughness: 0.24,
    clearcoat: 0.45,
    envMapIntensity: 1.35
  });
  const matCastIron = new THREE.MeshStandardMaterial({
    color: 0x475569,
    metalness: 0.82,
    roughness: 0.32,
    envMapIntensity: 1.3
  });
  const matSteel = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.97,
    roughness: 0.14,
    clearcoat: 0.3,
    envMapIntensity: 1.5
  });
  const matDarkSteel = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.85,
    roughness: 0.28,
    envMapIntensity: 1.3
  });
  const matCopper = new THREE.MeshPhysicalMaterial({
    color: 0xe07a42,
    metalness: 0.94,
    roughness: 0.18,
    envMapIntensity: 1.4,
    emissive: new THREE.Color(0xc2410c),
    emissiveIntensity: 0.2
  });
  const matBrass = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    metalness: 0.95,
    roughness: 0.18,
    envMapIntensity: 1.45
  });
  const matFanPoly = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.18, roughness: 0.55 });
  const matNameplate = new THREE.MeshStandardMaterial({ map: nameplateTex, metalness: 0.65, roughness: 0.3 });
  const matFluxGlow = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 1.25,
    roughness: 0.18,
    metalness: 0.2,
    toneMapped: false
  });

  const partObjects: Record<string, THREE.Object3D> = {};

  // 1. Finned Stator Housing + Mounting Feet + Nameplate
  const housingGroup = new THREE.Group();
  const outerTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.84, 1.72, 16, 1, true),
    new THREE.MeshPhysicalMaterial({
      color: 0x2563eb,
      metalness: 0.84,
      roughness: 0.24,
      clearcoat: 0.45,
      envMapIntensity: 1.35,
      side: THREE.DoubleSide
    })
  );
  outerTube.rotation.x = Math.PI / 2;
  housingGroup.add(outerTube);

  const finGeo = new THREE.BoxGeometry(0.05, 0.16, 1.64);
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    if (Math.abs(Math.sin(angle) - 1) < 0.16 || Math.sin(angle) < -0.78) continue;
    const fin = new THREE.Mesh(finGeo, matFrameBlue);
    fin.position.set(Math.cos(angle) * 0.88, Math.sin(angle) * 0.88, 0);
    fin.rotation.z = angle - Math.PI / 2;
    housingGroup.add(fin);
  }

  const footGeo = new THREE.BoxGeometry(0.28, 0.12, 1.48);
  const footL = new THREE.Mesh(footGeo, matCastIron);
  footL.position.set(-0.62, -0.92, 0);
  const footR = new THREE.Mesh(footGeo, matCastIron);
  footR.position.set(0.62, -0.92, 0);
  const baseStrut = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.1, 1.48), matCastIron);
  baseStrut.position.set(0, -0.96, 0);
  const plateMesh = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.72), matNameplate);
  plateMesh.position.set(0.91, 0.12, 0);
  housingGroup.add(footL, footR, baseStrut, plateMesh);
  partObjects.motorHousing = housingGroup;

  // 2. Terminal Box
  const tBoxGroup = new THREE.Group();
  const boxBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.62), matFrameBlue);
  const boxLid = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.66), matCastIron);
  boxLid.position.y = 0.16;
  const powerLed = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.05), matFluxGlow);
  powerLed.position.set(0, 0.195, 0.22);
  const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 8), matBrass);
  gland.rotation.z = Math.PI / 2;
  gland.position.set(0.35, -0.02, 0);
  tBoxGroup.add(boxBody, boxLid, powerLed, gland);
  for (let i = -1; i <= 1; i++) {
    const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 8), matBrass);
    stud.position.set(i * 0.14, 0.06, 0);
    tBoxGroup.add(stud);
  }
  partObjects.terminalBox = tBoxGroup;

  // 3. Drive-End (DE) Front End-Bell
  const frontBellGroup = new THREE.Group();
  const frontFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.72, 0.24, 16), matCastIron);
  frontFlange.rotation.x = Math.PI / 2;
  const frontHub = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.32, 14), matCastIron);
  frontHub.rotation.x = Math.PI / 2;
  frontHub.position.z = 0.06;
  frontBellGroup.add(frontFlange, frontHub);
  partObjects.endBellFront = frontBellGroup;

  // 4. Rear Fan Cowl Cover (NDE)
  const rearBellGroup = new THREE.Group();
  const cowlBody = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.85, 0.42, 16), matCastIron);
  cowlBody.rotation.x = Math.PI / 2;
  const rearCap = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.76, 0.12, 14), matDarkSteel);
  rearCap.rotation.x = Math.PI / 2;
  rearCap.position.z = -0.24;
  rearBellGroup.add(cowlBody, rearCap);
  partObjects.endBellRear = rearBellGroup;

  // 5. Cooling Fan Impeller
  const fanGroup = new THREE.Group();
  const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 12), matFanPoly);
  fanHub.rotation.x = Math.PI / 2;
  fanGroup.add(fanHub);
  const bladeGeo = new THREE.BoxGeometry(0.035, 0.48, 0.14);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const blade = new THREE.Mesh(bladeGeo, matFanPoly);
    blade.position.set(Math.cos(angle) * 0.38, Math.sin(angle) * 0.38, 0);
    blade.rotation.z = angle + Math.PI / 2;
    blade.rotation.y = 0.35;
    fanGroup.add(blade);
  }
  partObjects.coolingFan = fanGroup;

  // 6. Laminated Stator Core
  const statorGroup = new THREE.Group();
  const statorOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.74, 0.74, 1.25, 16, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.38, side: THREE.DoubleSide })
  );
  statorOuter.rotation.x = Math.PI / 2;
  const ringLipGeo = new THREE.TorusGeometry(0.64, 0.1, 6, 16);
  const ringF = new THREE.Mesh(ringLipGeo, matDarkSteel);
  ringF.position.z = 0.6;
  const ringB = new THREE.Mesh(ringLipGeo, matDarkSteel);
  ringB.position.z = -0.6;
  statorGroup.add(statorOuter, ringF, ringB);
  partObjects.statorCore = statorGroup;

  // 7. Copper Stator Windings
  const windingsGroup = new THREE.Group();
  const endTurnGeo = new THREE.TorusGeometry(0.58, 0.11, 8, 18);
  const endTurnF = new THREE.Mesh(endTurnGeo, matCopper);
  endTurnF.position.z = 0.66;
  const endTurnB = new THREE.Mesh(endTurnGeo, matCopper);
  endTurnB.position.z = -0.66;
  windingsGroup.add(endTurnF, endTurnB);
  const slotWireGeo = new THREE.CylinderGeometry(0.042, 0.042, 1.32, 6);
  slotWireGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const wire = new THREE.Mesh(slotWireGeo, matCopper);
    wire.position.set(Math.cos(angle) * 0.58, Math.sin(angle) * 0.58, 0);
    windingsGroup.add(wire);
  }
  partObjects.copperWindings = windingsGroup;

  // 8. Squirrel-Cage Rotor & Drive Shaft
  const rotorGroup = new THREE.Group();
  const rotorCore = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.18, 16), matDarkSteel);
  rotorCore.rotation.x = Math.PI / 2;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.95, 12), matSteel);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.34;
  const keyway = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.48), matBrass);
  keyway.position.set(0, 0.11, 1.48);
  rotorGroup.add(rotorCore, shaft, keyway);
  const barGeo = new THREE.BoxGeometry(0.032, 0.032, 1.24);
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    const bar = new THREE.Mesh(barGeo, matSteel);
    bar.position.set(Math.cos(angle) * 0.42, Math.sin(angle) * 0.42, 0);
    bar.rotation.z = angle;
    rotorGroup.add(bar);
  }
  partObjects.rotorAssembly = rotorGroup;

  // 9. Front & Rear Ball Bearings
  const bearingsGroup = new THREE.Group();
  const raceGeo = new THREE.TorusGeometry(0.19, 0.06, 8, 16);
  const bearingF = new THREE.Mesh(raceGeo, matSteel);
  bearingF.position.z = 0.84;
  const bearingB = new THREE.Mesh(raceGeo, matSteel);
  bearingB.position.z = -0.78;
  bearingsGroup.add(bearingF, bearingB);
  partObjects.bearings = bearingsGroup;

  const raycastMeshes = registerParts(group, MOTOR_PARTS, partObjects);

  return {
    group,
    partObjects,
    raycastMeshes,
    shellPartIds: ['motorHousing'],
    updateDynamic: (elapsed: number, explodeRatio: number, lightOn: boolean) => {
      const spinSpeed = (lightOn ? 7.8 : 3.2) + explodeRatio * 2.2;
      rotorGroup.rotation.z = elapsed * spinSpeed;
      fanGroup.rotation.z = elapsed * spinSpeed;
      matCopper.emissive.setHex(lightOn ? 0xf59e0b : 0x7c2d12);
      matCopper.emissiveIntensity = lightOn ? 1.45 + Math.sin(elapsed * 8) * 0.28 : 0.18;
      matFluxGlow.emissiveIntensity = lightOn ? 3.2 + Math.sin(elapsed * 7.2) * 0.5 : 1.15;
    },
    dispose: () => disposeGroupResources(group)
  };
}

// ============================================================================
// 4. Low-Poly AC Power Generator (9 Parts + Animated Rotor/Flywheel)
// ============================================================================
export function buildGeneratorModel(): BuiltModelResult {
  const group = new THREE.Group();
  const tankTex = createGeneratorTankTexture();
  const panelTex = createGeneratorPanelTexture();

  const matFrame = new THREE.MeshPhysicalMaterial({
    color: 0x334155,
    metalness: 0.86,
    roughness: 0.28,
    envMapIntensity: 1.35
  });
  const matTank = new THREE.MeshPhysicalMaterial({
    map: tankTex,
    metalness: 0.74,
    roughness: 0.22,
    clearcoat: 0.65,
    envMapIntensity: 1.35
  });
  const matTankRed = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    metalness: 0.76,
    roughness: 0.22,
    clearcoat: 0.65,
    envMapIntensity: 1.35
  });
  const matAluminum = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    metalness: 0.92,
    roughness: 0.2,
    envMapIntensity: 1.4
  });
  const matSteel = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.96,
    roughness: 0.15,
    envMapIntensity: 1.45
  });
  const matAlternatorBlue = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    metalness: 0.84,
    roughness: 0.24,
    clearcoat: 0.4,
    envMapIntensity: 1.35
  });
  const matCopper = new THREE.MeshPhysicalMaterial({
    color: 0xe07a42,
    metalness: 0.94,
    roughness: 0.18,
    envMapIntensity: 1.4,
    emissive: new THREE.Color(0x9a3412),
    emissiveIntensity: 0.15
  });
  const matPanel = new THREE.MeshStandardMaterial({ map: panelTex, metalness: 0.45, roughness: 0.36 });
  const matRubber = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.08, roughness: 0.82 });
  const matAmber = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.45,
    roughness: 0.25,
    emissive: new THREE.Color(0xf59e0b),
    emissiveIntensity: 1.2,
    toneMapped: false
  });
  const matVoltGlow = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 1.35,
    roughness: 0.18,
    metalness: 0.15,
    toneMapped: false
  });

  const partObjects: Record<string, THREE.Object3D> = {};

  // 1. Tubular Steel Roll-Cage Frame
  const cageGroup = new THREE.Group();
  const rRailGeo = new THREE.CylinderGeometry(0.055, 0.055, 2.55, 8);
  rRailGeo.rotateZ(Math.PI / 2);
  const topF = new THREE.Mesh(rRailGeo, matFrame);
  topF.position.set(0, 1.05, 0.72);
  const topB = new THREE.Mesh(rRailGeo, matFrame);
  topB.position.set(0, 1.05, -0.72);

  const postGeo = new THREE.CylinderGeometry(0.055, 0.055, 1.85, 8);
  const corners: Array<[number, number]> = [
    [-1.24, -0.72],
    [1.24, -0.72],
    [-1.24, 0.72],
    [1.24, 0.72]
  ];
  for (const [cx, cz] of corners) {
    const post = new THREE.Mesh(postGeo, matFrame);
    post.position.set(cx, 0.14, cz);
    cageGroup.add(post);
  }
  const sideBarGeo = new THREE.CylinderGeometry(0.055, 0.055, 1.48, 8);
  sideBarGeo.rotateX(Math.PI / 2);
  const sideL = new THREE.Mesh(sideBarGeo, matFrame);
  sideL.position.set(-1.24, 1.05, 0);
  const sideR = new THREE.Mesh(sideBarGeo, matFrame);
  sideR.position.set(1.24, 1.05, 0);
  cageGroup.add(topF, topB, sideL, sideR);
  partObjects.frameCage = cageGroup;

  // 2. Top Industrial Fuel Tank
  const tankGroup = new THREE.Group();
  const tankBody = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.36, 1.16), [
    matTankRed,
    matTankRed,
    matTankRed,
    matTankRed,
    matTank,
    matTank
  ]);
  const capMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), matRubber);
  capMesh.position.set(-0.62, 0.21, 0.22);
  tankGroup.add(tankBody, capMesh);
  partObjects.fuelTank = tankGroup;

  // 3. OHV Engine Block
  const engineGroup = new THREE.Group();
  const crankcase = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.62, 0.68), matAluminum);
  const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.48, 10), matAluminum);
  cylinder.position.set(-0.18, 0.42, 0);
  cylinder.rotation.z = 0.38;
  const valveCover = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.32), matSteel);
  valveCover.position.set(-0.34, 0.65, 0);
  valveCover.rotation.z = 0.38;
  const recoilStarter = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.14, 12), matTankRed);
  recoilStarter.rotation.z = Math.PI / 2;
  recoilStarter.position.set(-0.42, 0.02, 0);
  engineGroup.add(crankcase, cylinder, valveCover, recoilStarter);
  partObjects.engineBlock = engineGroup;

  // 4. Synchronous Alternator Stator Housing & AVR
  const altStatorGroup = new THREE.Group();
  const altBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.88, 14, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.42, roughness: 0.46, side: THREE.DoubleSide })
  );
  altBarrel.rotation.z = Math.PI / 2;
  const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.18, 14), matFrame);
  endCap.rotation.z = Math.PI / 2;
  endCap.position.x = 0.5;
  const avrBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.28), matAmber);
  avrBox.position.set(0.42, 0.38, 0);
  altStatorGroup.add(altBarrel, endCap, avrBox);
  partObjects.alternatorStator = altStatorGroup;

  // 5. Copper Field Rotor & Cooling Flywheel
  const rotorGroup = new THREE.Group();
  const fieldShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.35, 10), matSteel);
  fieldShaft.rotation.z = Math.PI / 2;
  const copperCore = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.62, 12), matCopper);
  copperCore.rotation.z = Math.PI / 2;
  copperCore.position.x = 0.22;
  const flywheel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.12, 14), matAluminum);
  flywheel.rotation.z = Math.PI / 2;
  flywheel.position.x = -0.35;
  rotorGroup.add(fieldShaft, copperCore, flywheel);
  partObjects.alternatorRotor = rotorGroup;

  // 6. Front AC Control Panel
  const panelGroup = new THREE.Group();
  const panelBox = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.44, 0.12), [
    matFrame,
    matFrame,
    matFrame,
    matFrame,
    matPanel,
    matFrame
  ]);
  const socketA = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 10), matRubber);
  socketA.rotation.x = Math.PI / 2;
  socketA.position.set(0.12, -0.08, 0.07);
  const socketB = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 10), matRubber);
  socketB.rotation.x = Math.PI / 2;
  socketB.position.set(0.32, -0.08, 0.07);
  const statusBar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.035, 0.04), matVoltGlow);
  statusBar.position.set(0.18, 0.14, 0.06);
  panelGroup.add(panelBox, socketA, socketB, statusBar);
  partObjects.controlPanel = panelGroup;

  // 7. Exhaust Muffler
  const exhaustGroup = new THREE.Group();
  const mufflerBox = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.36, 0.26), matFrame);
  const exhaustPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.35, 8), matSteel);
  exhaustPipe.rotation.x = Math.PI / 2;
  exhaustPipe.position.set(-0.18, 0.06, 0.2);
  exhaustGroup.add(mufflerBox, exhaustPipe);
  partObjects.exhaustMuffler = exhaustGroup;

  // 8. Air Filter Box
  const airGroup = new THREE.Group();
  airGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.24), matRubber));
  partObjects.airFilterBox = airGroup;

  // 9. Skid Base & Isolator Feet
  const baseGroup = new THREE.Group();
  const railGeo = new THREE.BoxGeometry(2.58, 0.1, 0.14);
  const railF = new THREE.Mesh(railGeo, matFrame);
  railF.position.set(0, 0, 0.72);
  const railB = new THREE.Mesh(railGeo, matFrame);
  railB.position.set(0, 0, -0.72);
  const crossGeo = new THREE.BoxGeometry(0.16, 0.08, 1.48);
  const crossL = new THREE.Mesh(crossGeo, matFrame);
  crossL.position.set(-0.66, 0.02, 0);
  const crossR = new THREE.Mesh(crossGeo, matFrame);
  crossR.position.set(0.66, 0.02, 0);
  baseGroup.add(railF, railB, crossL, crossR);
  const padGeo = new THREE.CylinderGeometry(0.09, 0.11, 0.08, 8);
  for (const [px, pz] of corners) {
    const pad = new THREE.Mesh(padGeo, matRubber);
    pad.position.set(px * 0.92, -0.07, pz);
    baseGroup.add(pad);
  }
  partObjects.baseSkid = baseGroup;

  const raycastMeshes = registerParts(group, GENERATOR_PARTS, partObjects);

  return {
    group,
    partObjects,
    raycastMeshes,
    shellPartIds: ['frameCage'],
    updateDynamic: (elapsed: number, explodeRatio: number, lightOn: boolean) => {
      const spin = elapsed * ((lightOn ? 7.8 : 4.0) + explodeRatio * 1.8);
      rotorGroup.rotation.x = spin;
      matAmber.emissiveIntensity = lightOn ? 2.9 + Math.sin(elapsed * 6) * 0.55 : 0.95;
      matVoltGlow.emissiveIntensity = lightOn ? 3.2 + Math.cos(elapsed * 7) * 0.45 : 1.15;
      matCopper.emissiveIntensity = lightOn ? 0.65 + Math.sin(elapsed * 5) * 0.15 : 0.15;
    },
    dispose: () => disposeGroupResources(group)
  };
}

function createLighterCaseTexture(): THREE.Texture {
  return createCompressedTexture(
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#64748b');
      grad.addColorStop(0.35, '#cbd5e1');
      grad.addColorStop(0.7, '#94a3b8');
      grad.addColorStop(1, '#475569');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.lineWidth = 1;
      for (let y = 6; y < h; y += 6) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('AEROFLAME 1941', 18, 42);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(18, 52, 92, 3);
    },
    192,
    96
  );
}

function createTorchGripTexture(): THREE.Texture {
  return createCompressedTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      for (let x = -h; x < w + h; x += 10) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + h, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, 14, w, 4);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('LUMIX TACTICAL 1800LM', 14, 46);
    },
    256,
    96
  );
}

// ============================================================================
// 5. Low-Poly Windproof Lighter (6 Parts + Flickering 3D Flame & PointLight)
// ============================================================================
export function buildLighterModel(): BuiltModelResult {
  const group = new THREE.Group();
  const caseTex = createLighterCaseTexture();

  const matCase = new THREE.MeshPhysicalMaterial({
    map: caseTex,
    metalness: 0.93,
    roughness: 0.2,
    clearcoat: 0.35,
    envMapIntensity: 1.45
  });
  const matChrome = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    metalness: 0.98,
    roughness: 0.1,
    clearcoat: 0.55,
    envMapIntensity: 1.55
  });
  const matSteel = new THREE.MeshPhysicalMaterial({
    color: 0x94a3b8,
    metalness: 0.9,
    roughness: 0.24,
    envMapIntensity: 1.35
  });
  const matBrass = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    metalness: 0.96,
    roughness: 0.16,
    envMapIntensity: 1.45
  });
  const matWick = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.04, roughness: 0.82 });
  const matInsert = new THREE.MeshPhysicalMaterial({
    color: 0x64748b,
    metalness: 0.88,
    roughness: 0.22,
    envMapIntensity: 1.35
  });
  const matEmberCollar = new THREE.MeshStandardMaterial({
    color: 0xff8a1e,
    emissive: new THREE.Color(0xff6b00),
    emissiveIntensity: 0.65,
    metalness: 0.6,
    roughness: 0.22,
    toneMapped: false
  });

  const partObjects: Record<string, THREE.Object3D> = {};

  // 1. Brushed Outer Lower Case
  const outerCaseGroup = new THREE.Group();
  const caseBox = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.88, 0.56), matCase);
  const hingeKnuckle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.34, 8), matChrome);
  hingeKnuckle.rotation.x = Math.PI / 2;
  hingeKnuckle.position.set(-0.72, 0.9, 0);
  outerCaseGroup.add(caseBox, hingeKnuckle);
  partObjects.outerCase = outerCaseGroup;

  // 2. Hinged Flip-Top Cap (pivots cleanly at left hinge edge)
  const flipLidGroup = new THREE.Group();
  const lidPivot = new THREE.Group();
  lidPivot.position.set(-0.7, -0.1, 0);
  const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.62, 0.56), matChrome);
  lidMesh.position.set(0.7, 0.24, 0);
  lidPivot.add(lidMesh);
  flipLidGroup.add(lidPivot);
  partObjects.flipLid = flipLidGroup;

  // 3. Perforated Wind Guard Chimney
  const chimneyGroup = new THREE.Group();
  const chimneyWall = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.44, 12, 1, true),
    new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.94,
      roughness: 0.16,
      envMapIntensity: 1.45,
      side: THREE.DoubleSide
    })
  );
  const sideGuardL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.04), matChrome);
  sideGuardL.position.set(0.05, 0, 0.21);
  const sideGuardR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.04), matChrome);
  sideGuardR.position.set(0.05, 0, -0.21);
  chimneyGroup.add(chimneyWall, sideGuardL, sideGuardR);
  partObjects.windGuard = chimneyGroup;

  // 4. Flint Striker Wheel & Brass Flint Tube
  const flintGroup = new THREE.Group();
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.18, 12), matSteel);
  wheel.rotation.x = Math.PI / 2;
  const camArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.14), matChrome);
  camArm.position.set(-0.18, -0.1, 0);
  const flintTube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.35, 8), matBrass);
  flintTube.position.set(0, -0.78, 0);
  flintGroup.add(wheel, camArm, flintTube);
  partObjects.flintWheel = flintGroup;

  // 5. Braided Wick & Cotton Wadding
  const wickGroup = new THREE.Group();
  const cottonBlock = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.05, 0.34), matWick);
  cottonBlock.position.set(0, -0.45, 0);
  const wickCord = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.65, 8), matWick);
  wickCord.position.set(0, 0.34, 0);
  const brassCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 10), matEmberCollar);
  brassCollar.position.set(0, 0.12, 0);
  wickGroup.add(cottonBlock, wickCord, brassCollar);
  partObjects.wickAssembly = wickGroup;

  // 6. Fuel Chamber Insert
  const insertGroup = new THREE.Group();
  const tankBody = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.54, 0.44), matInsert);
  const baseScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 10), matBrass);
  baseScrew.position.set(-0.35, -0.78, 0);
  insertGroup.add(tankBody, baseScrew);
  partObjects.fuelInsert = insertGroup;

  const raycastMeshes = registerParts(group, LIGHTER_PARTS, partObjects);

  // Dynamic HDR Flame + Warm PointLight (Activated on 10 Fingers!)
  const flameGroup = new THREE.Group();
  flameGroup.position.set(0.08, 0.92, 0);
  const matOuterFlame = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.4, 1.15, 0.25),
    transparent: true,
    opacity: 0.94,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const matInnerFlame = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.55, 1.45, 2.8),
    transparent: true,
    opacity: 0.98,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const outerFlameCone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.88, 12), matOuterFlame);
  outerFlameCone.position.y = 0.35;
  const innerFlameCone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 10), matInnerFlame);
  innerFlameCone.position.y = 0.19;
  const flameLight = new THREE.PointLight(0xff8c24, 0, 10);
  flameLight.position.set(0, 0.45, 0.25);
  flameGroup.add(outerFlameCone, innerFlameCone, flameLight);
  flameGroup.visible = false;
  group.add(flameGroup);

  return {
    group,
    partObjects,
    raycastMeshes,
    shellPartIds: ['outerCase'],
    updateDynamic: (elapsed: number, explodeRatio: number, lightOn: boolean) => {
      const lidOpen = lightOn || explodeRatio > 0.15;
      const targetAngle = lidOpen ? 1.75 : 0;
      lidPivot.rotation.z = THREE.MathUtils.lerp(lidPivot.rotation.z, targetAngle, 0.2);

      flameGroup.visible = lightOn;
      if (lightOn) {
        const flicker = 1 + Math.sin(elapsed * 22) * 0.11 + Math.cos(elapsed * 34) * 0.06;
        flameGroup.scale.set(1 + Math.sin(elapsed * 17) * 0.05, flicker, 1);
        flameGroup.rotation.z = Math.sin(elapsed * 14) * 0.06;
        flameLight.intensity = 5.2 + Math.sin(elapsed * 24) * 0.9;
        matEmberCollar.emissiveIntensity = 3.2 + Math.sin(elapsed * 18) * 0.5;
      } else {
        flameLight.intensity = 0;
        matEmberCollar.emissiveIntensity = 0.45;
      }
    },
    dispose: () => disposeGroupResources(group)
  };
}

// ============================================================================
// 6. Low-Poly Tactical LED Torch (6 Parts + Volumetric Beam & SpotLight)
// ============================================================================
export function buildTorchModel(): BuiltModelResult {
  const group = new THREE.Group();
  const gripTex = createTorchGripTexture();

  const matBody = new THREE.MeshPhysicalMaterial({
    map: gripTex,
    metalness: 0.86,
    roughness: 0.24,
    clearcoat: 0.32,
    envMapIntensity: 1.35
  });
  const matAnodized = new THREE.MeshPhysicalMaterial({
    color: 0x334155,
    metalness: 0.88,
    roughness: 0.24,
    clearcoat: 0.3,
    envMapIntensity: 1.35
  });
  const matAluminum = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.97,
    roughness: 0.12,
    clearcoat: 0.4,
    envMapIntensity: 1.5
  });
  const matCopper = new THREE.MeshPhysicalMaterial({
    color: 0xe07a42,
    metalness: 0.94,
    roughness: 0.18,
    envMapIntensity: 1.4
  });
  const matGold = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    metalness: 0.96,
    roughness: 0.16,
    envMapIntensity: 1.45
  });
  const matCellBlue = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    metalness: 0.65,
    roughness: 0.26,
    clearcoat: 0.4,
    envMapIntensity: 1.3
  });
  const matRubber = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.08, roughness: 0.82 });
  const matLens = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    metalness: 0.12,
    roughness: 0.08,
    clearcoat: 0.8,
    transparent: true,
    opacity: 0.55,
    depthWrite: false
  });
  const matLedChip = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: new THREE.Color(0xfef08a),
    emissiveIntensity: 1.35,
    roughness: 0.15,
    metalness: 0.1,
    toneMapped: false
  });
  const matTailGlow = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 1.25,
    roughness: 0.2,
    metalness: 0.2,
    toneMapped: false
  });

  const partObjects: Record<string, THREE.Object3D> = {};

  // 1. Anodized Barrel Body (open-ended cylinder so internal 21700 cell shows on explode)
  const bodyGroup = new THREE.Group();
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.42, 1.95, 16, 1, true),
    new THREE.MeshPhysicalMaterial({
      map: gripTex,
      metalness: 0.86,
      roughness: 0.24,
      clearcoat: 0.32,
      envMapIntensity: 1.35,
      side: THREE.DoubleSide
    })
  );
  barrel.rotation.x = Math.PI / 2;
  const headFlare = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.46, 0.48, 16, 1, true), matBody);
  headFlare.rotation.x = Math.PI / 2;
  headFlare.position.z = 1.05;
  const finRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 6, 16), matAnodized);
  finRing1.position.z = 0.88;
  const finRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.035, 6, 16), matAnodized);
  finRing2.position.z = 1.04;
  bodyGroup.add(barrel, headFlare, finRing1, finRing2);
  partObjects.torchBody = bodyGroup;

  // 2. Front Bezel & O-Ring
  const bezelGroup = new THREE.Group();
  const bezelRing = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.07, 8, 16), matAluminum);
  const oRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.03, 6, 16), matGold);
  oRing.position.z = -0.06;
  bezelGroup.add(bezelRing, oRing);
  partObjects.bezelHead = bezelGroup;

  // 3. Parabolic Reflector & Glass Lens
  const opticsGroup = new THREE.Group();
  const reflector = new THREE.Mesh(
    new THREE.CylinderGeometry(0.54, 0.22, 0.38, 16, 1, true),
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      metalness: 0.99,
      roughness: 0.06,
      envMapIntensity: 1.6,
      side: THREE.DoubleSide
    })
  );
  reflector.rotation.x = Math.PI / 2;
  const glassDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.04, 16), matLens);
  glassDisk.rotation.x = Math.PI / 2;
  glassDisk.position.z = 0.18;
  glassDisk.renderOrder = 3;
  opticsGroup.add(reflector, glassDisk);
  partObjects.opticalLens = opticsGroup;

  // 4. High-Power LED Emitter & Driver PCB
  const ledGroup = new THREE.Group();
  const mcpcb = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 14), matCopper);
  mcpcb.rotation.x = Math.PI / 2;
  const ledDie = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.06), matLedChip);
  ledDie.position.z = 0.06;
  const driverBoard = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 14), matGold);
  driverBoard.rotation.x = Math.PI / 2;
  driverBoard.position.z = -0.14;
  ledGroup.add(mcpcb, ledDie, driverBoard);
  partObjects.ledEmitter = ledGroup;

  // 5. Internal Rechargeable 21700 Battery Cell
  const cellGroup = new THREE.Group();
  const cellTube = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.48, 14), matCellBlue);
  cellTube.rotation.x = Math.PI / 2;
  const posTip = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), matAluminum);
  posTip.rotation.x = Math.PI / 2;
  posTip.position.z = 0.77;
  cellGroup.add(cellTube, posTip);
  partObjects.batteryCell = cellGroup;

  // 6. Tail Cap & Clicky Switch
  const tailGroup = new THREE.Group();
  const tailHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 0.28, 14), matAnodized);
  tailHousing.rotation.x = Math.PI / 2;
  const switchBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.12, 12), matRubber);
  switchBoot.rotation.x = Math.PI / 2;
  switchBoot.position.z = -0.16;
  const tailHalo = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.022, 8, 18), matTailGlow);
  tailHalo.position.z = -0.15;
  const springCoil = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 10, 1, true), matGold);
  springCoil.rotation.x = Math.PI / 2;
  springCoil.position.z = 0.2;
  tailGroup.add(tailHousing, switchBoot, tailHalo, springCoil);
  partObjects.tailSwitch = tailGroup;

  const raycastMeshes = registerParts(group, TORCH_PARTS, partObjects);

  // Volumetric HDR Light Beam + SpotLight (Activated on 10 Fingers!)
  const beamGroup = new THREE.Group();
  beamGroup.position.set(0, 0, 1.24);
  const matBeam = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.3, 1.85, 2.3),
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false
  });
  const beamCone = new THREE.Mesh(new THREE.ConeGeometry(1.35, 4.4, 16, 1, true), matBeam);
  beamCone.rotation.x = -Math.PI / 2;
  beamCone.position.z = 2.2;

  const spotTarget = new THREE.Object3D();
  spotTarget.position.set(0, 0, 5.5);
  const spotLight = new THREE.SpotLight(0xf0f9ff, 0, 14, Math.PI / 4.8, 0.55, 1.2);
  spotLight.position.set(0, 0, 0);
  spotLight.target = spotTarget;

  const lensLight = new THREE.PointLight(0xe0f2fe, 0, 7);
  lensLight.position.set(0, 0, 0.25);

  beamGroup.add(beamCone, spotTarget, spotLight, lensLight);
  beamGroup.visible = false;
  group.add(beamGroup);

  return {
    group,
    partObjects,
    raycastMeshes,
    shellPartIds: ['torchBody'],
    updateDynamic: (elapsed: number, _explodeRatio: number, lightOn: boolean) => {
      beamGroup.visible = lightOn;
      matTailGlow.emissiveIntensity = lightOn ? 2.8 + Math.sin(elapsed * 5) * 0.4 : 1.1;
      if (lightOn) {
        matLedChip.emissiveIntensity = 5.2;
        matBeam.opacity = 0.25 + Math.sin(elapsed * 4.5) * 0.035;
        spotLight.intensity = 18;
        lensLight.intensity = 3.6;
      } else {
        matLedChip.emissiveIntensity = 1.2;
        spotLight.intensity = 0;
        lensLight.intensity = 0;
      }
    },
    dispose: () => disposeGroupResources(group)
  };
}

// ============================================================================
// 7. Low-Poly MP5 Submachine Gun (7 Parts + Bolt Blowback & Muzzle Flash)
// ============================================================================
export function buildMp5Model(): BuiltModelResult {
  const group = new THREE.Group();

  const matGunmetal = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.88,
    roughness: 0.24,
    clearcoat: 0.35,
    envMapIntensity: 1.4
  });
  const matDarkSteel = new THREE.MeshPhysicalMaterial({
    color: 0x334155,
    metalness: 0.9,
    roughness: 0.22,
    envMapIntensity: 1.4
  });
  const matChrome = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.97,
    roughness: 0.12,
    clearcoat: 0.4,
    envMapIntensity: 1.55
  });
  const matPolymer = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.18,
    roughness: 0.62
  });
  const matBrass = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    metalness: 0.96,
    roughness: 0.16,
    envMapIntensity: 1.45
  });
  const matHoloCyan = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 2.2,
    roughness: 0.15,
    metalness: 0.15,
    toneMapped: false
  });
  const matAmberGlow = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: new THREE.Color(0xf59e0b),
    emissiveIntensity: 1.5,
    roughness: 0.2,
    metalness: 0.2,
    toneMapped: false
  });
  const matBarrelHeat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    emissive: new THREE.Color(0xff5a1f),
    emissiveIntensity: 0,
    metalness: 0.9,
    roughness: 0.24
  });
  const matOpticGlass = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    metalness: 0.1,
    roughness: 0.08,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.45,
    depthWrite: false
  });

  const partObjects: Record<string, THREE.Object3D> = {};

  // 1. Upper Receiver & Cocking Tube
  const upperGroup = new THREE.Group();
  const receiverBox = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.26, 0.23), matGunmetal);
  const cockingTube = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 1.38, 12), matDarkSteel);
  cockingTube.rotation.z = Math.PI / 2;
  cockingTube.position.set(0.16, 0.17, 0);
  const cockingHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 8), matChrome);
  cockingHandle.rotation.x = Math.PI / 2;
  cockingHandle.position.set(0.68, 0.21, 0.11);
  const railStrip = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.028, 0.13), matDarkSteel);
  railStrip.position.set(-0.04, 0.24, 0);
  const cyanBus = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.018, 0.245), matHoloCyan);
  cyanBus.position.set(-0.02, 0.08, 0);
  upperGroup.add(receiverBox, cockingTube, cockingHandle, railStrip, cyanBus);
  partObjects.mp5UpperReceiver = upperGroup;

  // 2. Fluted Barrel, Handguard Shroud & Tri-Lug Muzzle
  const barrelGroup = new THREE.Group();
  const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.16, 0.72, 8), matPolymer);
  shroud.rotation.z = Math.PI / 2;
  shroud.position.set(-0.18, -0.04, 0);
  const barrelTube = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.92, 12), matBarrelHeat);
  barrelTube.rotation.z = Math.PI / 2;
  barrelTube.position.set(0.18, 0.04, 0);
  const triLugMuzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.068, 0.18, 10), matChrome);
  triLugMuzzle.rotation.z = Math.PI / 2;
  triLugMuzzle.position.set(0.58, 0.04, 0);
  const frontHood = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 6, 14), matDarkSteel);
  frontHood.rotation.y = Math.PI / 2;
  frontHood.position.set(0.32, 0.21, 0);
  const tritiumBead = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), matHoloCyan);
  tritiumBead.position.set(0.32, 0.19, 0);
  barrelGroup.add(shroud, barrelTube, triLugMuzzle, frontHood, tritiumBead);
  partObjects.mp5BarrelShroud = barrelGroup;

  // 3. Roller-Delayed Bolt Carrier (Reciprocates on 10F Fire)
  const boltGroup = new THREE.Group();
  const boltInner = new THREE.Group();
  const carrierBlock = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.13, 0.14), matChrome);
  const rollerL = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.17, 10), matBrass);
  rollerL.rotation.x = Math.PI / 2;
  rollerL.position.set(0.22, 0, 0);
  const recoilRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 8), matDarkSteel);
  recoilRod.rotation.z = Math.PI / 2;
  recoilRod.position.set(-0.16, 0.04, 0);
  boltInner.add(carrierBlock, rollerL, recoilRod);
  boltGroup.add(boltInner);
  partObjects.mp5BoltGroup = boltGroup;

  // 4. SEF Lower Trigger Housing & Ergonomic Pistol Grip
  const lowerGroup = new THREE.Group();
  const lowerFrame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.18, 0.21), matPolymer);
  const pistolGrip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.56, 0.19), matPolymer);
  pistolGrip.position.set(-0.22, -0.28, 0);
  pistolGrip.rotation.z = 0.26;
  const triggerGuard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.09), matPolymer);
  triggerGuard.position.set(0.04, -0.22, 0);
  const triggerCurve = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.13, 0.05), matChrome);
  triggerCurve.position.set(0.03, -0.14, 0);
  triggerCurve.rotation.z = -0.22;
  const selectorSwitch = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.25), matAmberGlow);
  selectorSwitch.position.set(-0.16, -0.02, 0);
  selectorSwitch.rotation.z = 0.45;
  lowerGroup.add(lowerFrame, pistolGrip, triggerGuard, triggerCurve, selectorSwitch);
  partObjects.mp5LowerTrigger = lowerGroup;

  // 5. 30-Round Curved Steel Magazine
  const magGroup = new THREE.Group();
  const magSegments = 5;
  for (let i = 0; i < magSegments; i++) {
    const t = i / (magSegments - 1);
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.17, 0.13), matDarkSteel);
    seg.position.set(Math.sin(t * 0.48) * 0.24, 0.3 - i * 0.15, 0);
    seg.rotation.z = -t * 0.36;
    magGroup.add(seg);
  }
  const brassBullet = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.12, 8), matBrass);
  brassBullet.rotation.z = Math.PI / 2;
  brassBullet.position.set(0.02, 0.41, 0);
  magGroup.add(brassBullet);
  partObjects.mp5CurvedMagazine = magGroup;

  // 6. Retractable A3 Buttstock
  const stockGroup = new THREE.Group();
  const railTop = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.02, 8), matChrome);
  railTop.rotation.z = Math.PI / 2;
  railTop.position.set(0.1, 0.07, 0.11);
  const railTopR = railTop.clone();
  railTopR.position.z = -0.11;
  const buttPad = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.25), matPolymer);
  buttPad.position.set(-0.42, -0.08, 0);
  stockGroup.add(railTop, railTopR, buttPad);
  partObjects.mp5CollapsibleStock = stockGroup;

  // 7. Futuristic Holo Reflex Sight
  const opticGroup = new THREE.Group();
  const opticBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.2), matDarkSteel);
  const opticHood = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.2), matGunmetal);
  opticHood.position.y = 0.1;
  const glassPane = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.13, 0.16), matOpticGlass);
  glassPane.position.y = 0.1;
  glassPane.renderOrder = 3;
  const reticleDot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), matHoloCyan);
  reticleDot.position.y = 0.1;
  opticGroup.add(opticBase, opticHood, glassPane, reticleDot);
  partObjects.mp5HoloOptic = opticGroup;

  const raycastMeshes = registerParts(group, MP5_PARTS, partObjects);

  // Muzzle Flash, Tracer Streak & PointLight (Activated on 10 Fingers!)
  const muzzleGroup = new THREE.Group();
  muzzleGroup.position.set(1.64, 0.26, 0);
  const matFlashCore = new THREE.MeshBasicMaterial({
    color: new THREE.Color(3.2, 2.2, 0.8),
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const matFlashOuter = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.6, 0.95, 0.22),
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const flashCone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.72, 8), matFlashOuter);
  flashCone.rotation.z = -Math.PI / 2;
  flashCone.position.x = 0.36;
  const flashStarA = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 6), matFlashCore);
  flashStarA.position.y = 0.18;
  const flashStarB = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 6), matFlashCore);
  flashStarB.rotation.z = Math.PI;
  flashStarB.position.y = -0.18;
  const tracerRound = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.65, 8),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.2, 2.5, 3.2),
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    })
  );
  tracerRound.rotation.z = Math.PI / 2;
  const muzzleLight = new THREE.PointLight(0xff9b32, 0, 11);
  muzzleGroup.add(flashCone, flashStarA, flashStarB, tracerRound, muzzleLight);
  muzzleGroup.visible = false;
  group.add(muzzleGroup);

  return {
    group,
    partObjects,
    raycastMeshes,
    shellPartIds: ['mp5UpperReceiver'],
    updateDynamic: (elapsed: number, explodeRatio: number, lightOn: boolean) => {
      matHoloCyan.emissiveIntensity = lightOn
        ? 3.6 + Math.sin(elapsed * 12) * 0.6
        : 1.8 + Math.sin(elapsed * 3) * 0.25;
      matAmberGlow.emissiveIntensity = lightOn ? 2.8 : 1.2;

      if (lightOn) {
        const cycle = Math.sin(elapsed * 42);
        const flashOn = cycle > -0.1;
        boltInner.position.x = -Math.abs(cycle) * 0.22;
        group.position.x = -Math.max(0, cycle) * 0.045;
        group.rotation.z = Math.max(0, cycle) * 0.028;

        muzzleGroup.visible = true;
        flashCone.visible = flashOn;
        flashStarA.visible = flashOn;
        flashStarB.visible = flashOn;
        muzzleGroup.rotation.x = elapsed * 19;
        const flashScale = 0.85 + Math.abs(Math.cos(elapsed * 33)) * 0.45;
        flashCone.scale.set(flashScale, flashScale, flashScale);
        muzzleLight.intensity = flashOn ? 7.5 : 1.2;

        const tracerT = (elapsed * 11) % 1;
        tracerRound.position.x = 0.35 + tracerT * 3.4;
        matBarrelHeat.emissiveIntensity = 1.15 + Math.sin(elapsed * 10) * 0.25;
      } else {
        boltInner.position.x = THREE.MathUtils.lerp(boltInner.position.x, 0, 0.25);
        group.position.x = THREE.MathUtils.lerp(group.position.x, 0, 0.25);
        group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, 0, 0.25);
        muzzleGroup.visible = false;
        muzzleLight.intensity = 0;
        matBarrelHeat.emissiveIntensity = explodeRatio * 0.2;
      }
    },
    dispose: () => disposeGroupResources(group)
  };
}

// ============================================================================
// 8. Low-Poly MP40 Submachine Gun (7 Parts + Open-Bolt Recoil & Muzzle Flash)
// ============================================================================
export function buildMp40Model(): BuiltModelResult {
  const group = new THREE.Group();

  const matBluedSteel = new THREE.MeshPhysicalMaterial({
    color: 0x334155,
    metalness: 0.92,
    roughness: 0.22,
    clearcoat: 0.35,
    envMapIntensity: 1.45
  });
  const matDarkSteel = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.88,
    roughness: 0.26,
    envMapIntensity: 1.35
  });
  const matChrome = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.97,
    roughness: 0.12,
    clearcoat: 0.4,
    envMapIntensity: 1.55
  });
  const matBakelite = new THREE.MeshPhysicalMaterial({
    color: 0x6b2817,
    metalness: 0.18,
    roughness: 0.3,
    clearcoat: 0.7,
    envMapIntensity: 1.25
  });
  const matBrass = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    metalness: 0.96,
    roughness: 0.16,
    envMapIntensity: 1.45
  });
  const matNeonCyan = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 2.0,
    roughness: 0.15,
    metalness: 0.2,
    toneMapped: false
  });
  const matBarrelHeat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    emissive: new THREE.Color(0xff5a1f),
    emissiveIntensity: 0,
    metalness: 0.92,
    roughness: 0.22
  });

  const partObjects: Record<string, THREE.Object3D> = {};

  // 1. Cylindrical Tubular Receiver
  const tubeGroup = new THREE.Group();
  const mainTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 1.34, 16, 1, true),
    new THREE.MeshPhysicalMaterial({
      color: 0x334155,
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.35,
      envMapIntensity: 1.45,
      side: THREE.DoubleSide
    })
  );
  mainTube.rotation.z = Math.PI / 2;
  const collarF = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.022, 6, 16), matDarkSteel);
  collarF.rotation.y = Math.PI / 2;
  collarF.position.x = 0.65;
  const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.142, 0.08, 16), matDarkSteel);
  endCap.rotation.z = Math.PI / 2;
  endCap.position.x = -0.68;
  const pulseStripe = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.022, 0.295), matNeonCyan);
  pulseStripe.position.y = 0.05;
  tubeGroup.add(mainTube, collarF, endCap, pulseStripe);
  partObjects.mp40UpperTube = tubeGroup;

  // 2. Elongated Barrel, Hooded Sight & Under-Barrel Resting Bar
  const barrelGroup = new THREE.Group();
  const barrelShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 1.04, 12), matBarrelHeat);
  barrelShaft.rotation.z = Math.PI / 2;
  const barrelNut = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.13, 8), matDarkSteel);
  barrelNut.rotation.z = Math.PI / 2;
  barrelNut.position.x = -0.44;
  const muzzleCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.12, 10), matChrome);
  muzzleCollar.rotation.z = Math.PI / 2;
  muzzleCollar.position.x = 0.5;
  const restingBar = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.055, 0.068), matBakelite);
  restingBar.position.set(-0.08, -0.09, 0);
  const sightHood = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.015, 6, 14), matDarkSteel);
  sightHood.rotation.y = Math.PI / 2;
  sightHood.position.set(0.42, 0.12, 0);
  const sightDot = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), matNeonCyan);
  sightDot.position.set(0.42, 0.1, 0);
  barrelGroup.add(barrelShaft, barrelNut, muzzleCollar, restingBar, sightHood, sightDot);
  partObjects.mp40BarrelRestingBar = barrelGroup;

  // 3. Telescoping Bolt & Recoil Spring (Reciprocates on 10F Fire)
  const boltGroup = new THREE.Group();
  const boltInner = new THREE.Group();
  const boltCylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.64, 14), matChrome);
  boltCylinder.rotation.z = Math.PI / 2;
  const springSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.88, 10), matBluedSteel);
  springSleeve.rotation.z = Math.PI / 2;
  springSleeve.position.x = -0.18;
  const chargingKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 8), matChrome);
  chargingKnob.rotation.x = Math.PI / 2;
  chargingKnob.position.set(0.18, 0, 0.13);
  boltInner.add(boltCylinder, springSleeve, chargingKnob);
  boltGroup.add(boltInner);
  partObjects.mp40TelescopingBolt = boltGroup;

  // 4. Bakelite Frame, Trigger Guard & Angled Grip
  const lowerGroup = new THREE.Group();
  const bakeliteBody = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 0.21), matBakelite);
  const gripHandle = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.56, 0.19), matBakelite);
  gripHandle.position.set(-0.28, -0.26, 0);
  gripHandle.rotation.z = 0.28;
  const guardLoop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.08), matDarkSteel);
  guardLoop.position.set(-0.02, -0.22, 0);
  const triggerPin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.05), matChrome);
  triggerPin.position.set(-0.03, -0.13, 0);
  triggerPin.rotation.z = -0.22;
  lowerGroup.add(bakeliteBody, gripHandle, guardLoop, triggerPin);
  partObjects.mp40BakeliteLower = lowerGroup;

  // 5. 32-Round Vertical Stick Magazine + Ribbed Magwell
  const magGroup = new THREE.Group();
  const magWell = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.22), matBluedSteel);
  magWell.position.y = 0.34;
  const stickMag = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.96, 0.14), matDarkSteel);
  stickMag.position.y = -0.2;
  const floorPlate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.16), matChrome);
  floorPlate.position.y = -0.68;
  const brassRound = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 8), matBrass);
  brassRound.rotation.z = Math.PI / 2;
  brassRound.position.y = 0.52;
  magGroup.add(magWell, stickMag, floorPlate, brassRound);
  partObjects.mp40VerticalMagazine = magGroup;

  // 6. Underfolding Dual-Strut Stock
  const stockGroup = new THREE.Group();
  const strutL = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.048, 0.032), matBluedSteel);
  strutL.position.set(0, 0, 0.13);
  const strutR = strutL.clone();
  strutR.position.z = -0.13;
  const pivotPin = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.3, 10), matChrome);
  pivotPin.rotation.x = Math.PI / 2;
  pivotPin.position.set(0.56, 0, 0);
  const buttPlate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 0.28), matDarkSteel);
  buttPlate.position.set(-0.56, -0.14, 0);
  stockGroup.add(strutL, strutR, pivotPin, buttPlate);
  partObjects.mp40UnderfoldingStock = stockGroup;

  // 7. Rear Flip Sight & Futuristic Emitter Collar
  const sightGroup = new THREE.Group();
  const sightBlock = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.18), matDarkSteel);
  const flipNotch = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.12), matChrome);
  flipNotch.position.y = 0.08;
  const emitterRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 8, 18), matNeonCyan);
  emitterRing.rotation.y = Math.PI / 2;
  emitterRing.position.y = -0.16;
  sightGroup.add(sightBlock, flipNotch, emitterRing);
  partObjects.mp40TacticalRailSight = sightGroup;

  const raycastMeshes = registerParts(group, MP40_PARTS, partObjects);

  // Muzzle Flash, Tracer & PointLight (Activated on 10 Fingers!)
  const muzzleGroup = new THREE.Group();
  muzzleGroup.position.set(1.62, 0.2, 0);
  const matFlashCore = new THREE.MeshBasicMaterial({
    color: new THREE.Color(3.2, 2.2, 0.8),
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const matFlashOuter = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.5, 0.92, 0.2),
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const flashCone = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.7, 8), matFlashOuter);
  flashCone.rotation.z = -Math.PI / 2;
  flashCone.position.x = 0.35;
  const flashStarA = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.45, 6), matFlashCore);
  flashStarA.position.y = 0.16;
  const flashStarB = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.45, 6), matFlashCore);
  flashStarB.rotation.z = Math.PI;
  flashStarB.position.y = -0.16;
  const tracerRound = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.65, 8),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.4, 2.4, 3.2),
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    })
  );
  tracerRound.rotation.z = Math.PI / 2;
  const muzzleLight = new THREE.PointLight(0xff9b32, 0, 11);
  muzzleGroup.add(flashCone, flashStarA, flashStarB, tracerRound, muzzleLight);
  muzzleGroup.visible = false;
  group.add(muzzleGroup);

  return {
    group,
    partObjects,
    raycastMeshes,
    shellPartIds: ['mp40UpperTube'],
    updateDynamic: (elapsed: number, explodeRatio: number, lightOn: boolean) => {
      matNeonCyan.emissiveIntensity = lightOn
        ? 3.5 + Math.sin(elapsed * 10) * 0.6
        : 1.75 + Math.sin(elapsed * 2.8) * 0.25;

      if (lightOn) {
        const cycle = Math.sin(elapsed * 32);
        const flashOn = cycle > -0.12;
        boltInner.position.x = -Math.abs(cycle) * 0.24;
        group.position.x = -Math.max(0, cycle) * 0.05;
        group.rotation.z = Math.max(0, cycle) * 0.03;

        muzzleGroup.visible = true;
        flashCone.visible = flashOn;
        flashStarA.visible = flashOn;
        flashStarB.visible = flashOn;
        muzzleGroup.rotation.x = elapsed * 16;
        const flashScale = 0.85 + Math.abs(Math.cos(elapsed * 28)) * 0.45;
        flashCone.scale.set(flashScale, flashScale, flashScale);
        muzzleLight.intensity = flashOn ? 7.5 : 1.1;

        const tracerT = (elapsed * 9.5) % 1;
        tracerRound.position.x = 0.35 + tracerT * 3.4;
        matBarrelHeat.emissiveIntensity = 1.2 + Math.sin(elapsed * 8) * 0.25;
      } else {
        boltInner.position.x = THREE.MathUtils.lerp(boltInner.position.x, 0, 0.25);
        group.position.x = THREE.MathUtils.lerp(group.position.x, 0, 0.25);
        group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, 0, 0.25);
        muzzleGroup.visible = false;
        muzzleLight.intensity = 0;
        matBarrelHeat.emissiveIntensity = explodeRatio * 0.2;
      }
    },
    dispose: () => disposeGroupResources(group)
  };
}

// ============================================================================
// 9. Smart Induction Rice Cooker (Metallic PBR + Glowing IH & Steam Effects)
// ============================================================================
export function buildRiceCookerModel(): BuiltModelResult {
  const group = new THREE.Group();

  const matSteel = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    metalness: 0.88,
    roughness: 0.22,
    clearcoat: 0.45,
    envMapIntensity: 1.5
  });
  const matObsidian = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.35,
    roughness: 0.38,
    clearcoat: 0.5
  });
  const matCopper = new THREE.MeshPhysicalMaterial({
    color: 0xd97745,
    metalness: 0.9,
    roughness: 0.24,
    envMapIntensity: 1.45
  });
  const matInnerNonstick = new THREE.MeshStandardMaterial({
    color: 0x111827,
    metalness: 0.4,
    roughness: 0.35,
    side: THREE.DoubleSide
  });
  const matGlowCyan = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.6,
    roughness: 0.2,
    toneMapped: false
  });
  const matCoilHeat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xff5a1f,
    emissiveIntensity: 0.25,
    metalness: 0.75,
    roughness: 0.28,
    toneMapped: false
  });

  const partObjects: Record<string, THREE.Object3D> = {};

  // 1. Outer Body
  const bodyGroup = new THREE.Group();
  const outerCyl = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.02, 1.5, 28, 1, true), matSteel);
  const rimTop = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.045, 10, 28), matObsidian);
  rimTop.rotation.x = Math.PI / 2;
  rimTop.position.y = 0.75;
  const baseFoot = new THREE.Mesh(new THREE.CylinderGeometry(1.03, 1.05, 0.16, 28), matObsidian);
  baseFoot.position.y = -0.78;
  const handleL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.38), matObsidian);
  handleL.position.set(-1.12, 0.42, 0);
  const handleR = handleL.clone();
  handleR.position.x = 1.12;
  bodyGroup.add(outerCyl, rimTop, baseFoot, handleL, handleR);
  partObjects.rcOuterBody = bodyGroup;

  // 2. Hinged Lid & Steam Vent
  const lidGroup = new THREE.Group();
  const lidDome = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 1.04, 0.26, 28), matObsidian);
  const lidChrome = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.03, 10, 28), matSteel);
  lidChrome.rotation.x = Math.PI / 2;
  lidChrome.position.y = 0.12;
  const steamCap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.12, 16), matSteel);
  steamCap.position.set(0, 0.17, -0.32);
  const ventGlow = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 8, 20), matGlowCyan);
  ventGlow.rotation.x = Math.PI / 2;
  ventGlow.position.set(0, 0.22, -0.32);
  const latchBtn = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.14), matSteel);
  latchBtn.position.set(0, 0.04, 0.96);
  lidGroup.add(lidDome, lidChrome, steamCap, ventGlow, latchBtn);
  partObjects.rcHingedLid = lidGroup;

  // 3. Copper-Clad Inner Pot
  const potGroup = new THREE.Group();
  const potOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.78, 1.12, 24, 1, true), matCopper);
  const potInner = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.76, 1.1, 24, 1, true), matInnerNonstick);
  const potBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.06, 24), matCopper);
  potBottom.position.y = -0.54;
  const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.035, 8, 24), matSteel);
  potRim.rotation.x = Math.PI / 2;
  potRim.position.y = 0.56;
  potGroup.add(potOuter, potInner, potBottom, potRim);
  partObjects.rcInnerPot = potGroup;

  // 4. Steamer Tray
  const trayGroup = new THREE.Group();
  const trayWall = new THREE.Mesh(new THREE.CylinderGeometry(0.81, 0.79, 0.28, 22, 1, true), matSteel);
  const trayFloor = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.78, 22), matSteel);
  trayFloor.rotation.x = -Math.PI / 2;
  trayFloor.position.y = -0.12;
  trayGroup.add(trayWall, trayFloor);
  partObjects.rcSteamTray = trayGroup;

  // 5. IH Copper Heating Base
  const heatGroup = new THREE.Group();
  const ihDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.06, 24), matObsidian);
  const coilA = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 10, 28), matCoilHeat);
  coilA.rotation.x = Math.PI / 2;
  coilA.position.y = 0.05;
  const coilB = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.04, 10, 24), matCoilHeat);
  coilB.rotation.x = Math.PI / 2;
  coilB.position.y = 0.05;
  const ntcPin = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 12), matSteel);
  ntcPin.position.y = 0.09;
  heatGroup.add(ihDisc, coilA, coilB, ntcPin);
  partObjects.rcHeatingPlate = heatGroup;

  // 6. Digital Control Panel
  const panelGroup = new THREE.Group();
  const panelPlate = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.42, 0.12), matObsidian);
  panelPlate.rotation.x = -0.25;
  const ledScreen = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.03), matGlowCyan);
  ledScreen.position.set(0, 0.07, 0.06);
  ledScreen.rotation.x = -0.25;
  const startRing = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 8, 16), matCoilHeat);
  startRing.position.set(0, -0.09, 0.06);
  startRing.rotation.x = -0.25;
  panelGroup.add(panelPlate, ledScreen, startRing);
  partObjects.rcControlPanel = panelGroup;

  const raycastMeshes = registerParts(group, RICE_COOKER_PARTS, partObjects);

  // Dynamic Steam Wisps + Warm Induction Light (Activated on 10F)
  const steamGroup = new THREE.Group();
  steamGroup.position.set(0, 1.15, -0.32);
  const matSteam = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.1, 1.9, 2.5),
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const steamRings: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14 + i * 0.04, 0.024, 8, 18), matSteam);
    ring.rotation.x = Math.PI / 2;
    steamGroup.add(ring);
    steamRings.push(ring);
  }
  const cookLight = new THREE.PointLight(0xff8c2a, 0, 8);
  cookLight.position.set(0, -0.4, 0);
  steamGroup.visible = false;
  group.add(steamGroup, cookLight);

  return {
    group,
    partObjects,
    raycastMeshes,
    shellPartIds: ['rcOuterBody'],
    updateDynamic: (elapsed: number, explodeRatio: number, lightOn: boolean) => {
      matGlowCyan.emissiveIntensity = lightOn
        ? 2.8 + Math.sin(elapsed * 5) * 0.45
        : 1.2 + Math.sin(elapsed * 2) * 0.2;

      if (lightOn) {
        matCoilHeat.emissiveIntensity = 2.9 + Math.sin(elapsed * 7) * 0.45;
        cookLight.intensity = 4.5 + Math.sin(elapsed * 6) * 0.6;
        steamGroup.visible = true;
        steamGroup.position.y = 1.1 + explodeRatio * 1.55;
        steamRings.forEach((ring, idx) => {
          const phase = (elapsed * 0.9 + idx * 0.25) % 1;
          ring.position.y = phase * 0.95;
          ring.scale.setScalar(0.65 + phase * 1.1);
          ring.rotation.z = elapsed * (idx % 2 === 0 ? 1.2 : -1.2);
        });
      } else {
        matCoilHeat.emissiveIntensity = 0.25 + explodeRatio * 0.2;
        cookLight.intensity = 0;
        steamGroup.visible = false;
      }
    },
    dispose: () => disposeGroupResources(group)
  };
}

// ============================================================================
// 10. Futuristic BLDC Pedestal Fan (High-Speed Blades + Airflow Glow)
// ============================================================================
export function buildFanModel(): BuiltModelResult {
  const group = new THREE.Group();

  const matSilver = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    metalness: 0.85,
    roughness: 0.24,
    clearcoat: 0.4,
    envMapIntensity: 1.45
  });
  const matDarkAlloy = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.55,
    roughness: 0.36,
    clearcoat: 0.35
  });
  const matBladeGlass = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    metalness: 0.15,
    roughness: 0.14,
    transmission: 0.35,
    transparent: true,
    opacity: 0.85,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.45
  });
  const matCopper = new THREE.MeshPhysicalMaterial({
    color: 0xd97745,
    metalness: 0.9,
    roughness: 0.25
  });
  const matHalo = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.8,
    toneMapped: false
  });

  const partObjects: Record<string, THREE.Object3D> = {};

  // 1. Front Grille
  const frontGroup = new THREE.Group();
  const frontOuterRing = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.032, 10, 36), matSilver);
  const frontGlowRing = new THREE.Mesh(new THREE.TorusGeometry(1.09, 0.014, 8, 36), matHalo);
  const frontCenterCap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 18), matDarkAlloy);
  frontCenterCap.rotation.x = Math.PI / 2;
  frontCenterCap.position.z = 0.08;
  for (let i = 0; i < 8; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.08, 6), matSilver);
    spoke.rotation.z = (i * Math.PI) / 8;
    frontGroup.add(spoke);
  }
  const innerWire = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.015, 6, 28), matSilver);
  frontGroup.add(frontOuterRing, frontGlowRing, frontCenterCap, innerWire);
  partObjects.fanFrontGrille = frontGroup;

  // 2. 5-Blade Impeller Rotor
  const bladeGroup = new THREE.Group();
  const rotorSpinNode = new THREE.Group();
  const spinnerCap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.28, 18), matSilver);
  spinnerCap.rotation.x = Math.PI / 2;
  spinnerCap.position.z = 0.08;
  rotorSpinNode.add(spinnerCap);
  for (let i = 0; i < 5; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i * Math.PI * 2) / 5;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.82, 0.025), matBladeGlass);
    blade.position.y = 0.52;
    blade.rotation.y = 0.36;
    arm.add(blade);
    rotorSpinNode.add(arm);
  }
  bladeGroup.add(rotorSpinNode);
  partObjects.fanBlades = bladeGroup;

  // 3. Rear Guard
  const rearGroup = new THREE.Group();
  const rearRing = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.032, 10, 36), matDarkAlloy);
  const rearRingMid = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.018, 8, 28), matSilver);
  for (let i = 0; i < 6; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 2.08, 6), matDarkAlloy);
    spoke.rotation.z = (i * Math.PI) / 6;
    rearGroup.add(spoke);
  }
  rearGroup.add(rearRing, rearRingMid);
  partObjects.fanRearGrille = rearGroup;

  // 4. BLDC Motor Pod
  const motorGroup = new THREE.Group();
  const podCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.56, 20), matDarkAlloy);
  podCyl.rotation.x = Math.PI / 2;
  const copperCore = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.055, 10, 20), matCopper);
  copperCore.position.z = 0.14;
  const driveShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 10), matSilver);
  driveShaft.rotation.x = Math.PI / 2;
  driveShaft.position.z = 0.32;
  motorGroup.add(podCyl, copperCore, driveShaft);
  partObjects.fanMotorPod = motorGroup;

  // 5. Pedestal Neck
  const neckGroup = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 1.56, 16), matSilver);
  const pivotJoint = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), matDarkAlloy);
  pivotJoint.position.y = 0.78;
  neckGroup.add(pole, pivotJoint);
  partObjects.fanNeckStand = neckGroup;

  // 6. Weighted Base & LED Touch Ring
  const baseGroup = new THREE.Group();
  const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.86, 0.16, 28), matDarkAlloy);
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.018, 8, 28), matHalo);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.085;
  baseGroup.add(baseDisc, baseRing);
  partObjects.fanBasePanel = baseGroup;

  const raycastMeshes = registerParts(group, FAN_PARTS, partObjects);

  // Airflow Swirl Rings & Cyan Light (Activated on 10F)
  const windGroup = new THREE.Group();
  windGroup.position.set(0, 0.56, 0.48);
  const matWind = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.55, 1.8, 2.8),
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const windRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const wr = new THREE.Mesh(new THREE.TorusGeometry(0.72 + i * 0.14, 0.015, 8, 28), matWind);
    windGroup.add(wr);
    windRings.push(wr);
  }
  const fanLight = new THREE.PointLight(0x38bdf8, 0, 8);
  fanLight.position.set(0, 0.56, 0.5);
  windGroup.visible = false;
  group.add(windGroup, fanLight);

  return {
    group,
    partObjects,
    raycastMeshes,
    shellPartIds: ['fanFrontGrille'],
    updateDynamic: (elapsed: number, explodeRatio: number, lightOn: boolean) => {
      const speed = lightOn ? 18.5 : 2.2;
      rotorSpinNode.rotation.z = -elapsed * speed;
      matHalo.emissiveIntensity = lightOn
        ? 3.2 + Math.sin(elapsed * 8) * 0.45
        : 1.3 + Math.sin(elapsed * 2.2) * 0.2;
      matBladeGlass.emissiveIntensity = lightOn ? 1.45 : 0.35;

      if (lightOn) {
        fanLight.intensity = 4.2;
        windGroup.visible = true;
        windGroup.position.z = 0.46 + explodeRatio * 0.72;
        windRings.forEach((wr, idx) => {
          const p = (elapsed * 1.4 + idx * 0.33) % 1;
          wr.position.z = p * 1.3;
          wr.scale.setScalar(0.85 + p * 0.45);
          wr.rotation.z = elapsed * 4;
        });
      } else {
        fanLight.intensity = 0;
        windGroup.visible = false;
      }
    },
    dispose: () => disposeGroupResources(group)
  };
}

// ============================================================================
// 11. Smart RGBW LED Bulb (Translucent Diffuser + HDR Neon Core + Bloom)
// ============================================================================
export function buildSmartBulbModel(): BuiltModelResult {
  const group = new THREE.Group();

  const matDiffuser = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    metalness: 0.05,
    roughness: 0.18,
    transmission: 0.55,
    transparent: true,
    opacity: 0.82,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.25,
    toneMapped: false
  });
  const matLedCore = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfbbf24,
    emissiveIntensity: 1.5,
    roughness: 0.2,
    toneMapped: false
  });
  const matHeatsink = new THREE.MeshPhysicalMaterial({
    color: 0x94a3b8,
    metalness: 0.88,
    roughness: 0.26,
    clearcoat: 0.3,
    envMapIntensity: 1.4
  });
  const matPcb = new THREE.MeshStandardMaterial({
    color: 0x059669,
    metalness: 0.3,
    roughness: 0.45
  });
  const matBrass = new THREE.MeshPhysicalMaterial({
    color: 0xeab308,
    metalness: 0.94,
    roughness: 0.2,
    envMapIntensity: 1.55
  });

  const partObjects: Record<string, THREE.Object3D> = {};

  // 1. Frosted Diffuser Dome
  const domeGroup = new THREE.Group();
  const sphereDome = new THREE.Mesh(new THREE.SphereGeometry(0.88, 28, 24), matDiffuser);
  const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.025, 10, 28), matHeatsink);
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.y = -0.52;
  domeGroup.add(sphereDome, collarRing);
  partObjects.bulbGlassDome = domeGroup;

  // 2. SMD LED Core & Star MCPCB
  const ledGroup = new THREE.Group();
  const mcpcb = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.06, 20), matHeatsink);
  const towerCore = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.54, 16), matLedCore);
  towerCore.position.y = 0.28;
  for (let i = 0; i < 6; i++) {
    const ang = (i * Math.PI * 2) / 6;
    const chip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.11), matLedCore);
    chip.position.set(Math.cos(ang) * 0.4, 0.05, Math.sin(ang) * 0.4);
    ledGroup.add(chip);
  }
  ledGroup.add(mcpcb, towerCore);
  partObjects.bulbLedArray = ledGroup;

  // 3. Finned Aluminum Heatsink
  const heatGroup = new THREE.Group();
  const bodyCore = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.46, 0.62, 24), matHeatsink);
  for (let i = 0; i < 12; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.58, 1.32), matHeatsink);
    fin.rotation.y = (i * Math.PI) / 12;
    heatGroup.add(fin);
  }
  heatGroup.add(bodyCore);
  partObjects.bulbHeatsink = heatGroup;

  // 4. Wi-Fi Driver PCB
  const pcbGroup = new THREE.Group();
  const pcbDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 18), matPcb);
  const capA = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.24, 12), matBrass);
  capA.position.set(-0.14, 0.14, 0);
  const wifiIc = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.05), matHeatsink);
  wifiIc.position.set(0.12, 0.1, 0.05);
  pcbGroup.add(pcbDisc, capA, wifiIc);
  partObjects.bulbDriverPcb = pcbGroup;

  // 5. E27 Brass Screw Base
  const baseGroup = new THREE.Group();
  const screwThread = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.46, 20), matBrass);
  const ceramicTip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.16, 16), matPcb);
  ceramicTip.rotation.x = Math.PI;
  ceramicTip.position.y = -0.3;
  const solderPin = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.08, 12), matHeatsink);
  solderPin.position.y = -0.38;
  baseGroup.add(screwThread, ceramicTip, solderPin);
  partObjects.bulbE27Base = baseGroup;

  const raycastMeshes = registerParts(group, SMART_BULB_PARTS, partObjects);

  // Outer HDR Glow Aura + PointLight (Activated on 10F)
  const auraMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.06, 24, 20),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.2, 2.0, 2.8),
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    })
  );
  auraMesh.position.y = 0.72;
  auraMesh.visible = false;
  const bulbLight = new THREE.PointLight(0x38bdf8, 0, 12);
  bulbLight.position.y = 0.72;
  group.add(auraMesh, bulbLight);

  const tmpColor = new THREE.Color();

  return {
    group,
    partObjects,
    raycastMeshes,
    shellPartIds: ['bulbGlassDome'],
    updateDynamic: (elapsed: number, explodeRatio: number, lightOn: boolean) => {
      if (lightOn) {
        const hue = (elapsed * 0.14) % 1;
        tmpColor.setHSL(hue, 0.85, 0.58);
        matLedCore.emissive.copy(tmpColor);
        matLedCore.emissiveIntensity = 3.8 + Math.sin(elapsed * 6) * 0.5;
        matDiffuser.emissive.copy(tmpColor);
        matDiffuser.emissiveIntensity = 1.65;
        (auraMesh.material as THREE.MeshBasicMaterial).color.copy(tmpColor).multiplyScalar(2.0);
        auraMesh.visible = true;
        auraMesh.position.y = 0.72 + explodeRatio * 1.55;
        auraMesh.scale.setScalar(1.0 + Math.sin(elapsed * 5) * 0.06);
        bulbLight.color.copy(tmpColor);
        bulbLight.intensity = 9.0;
      } else {
        matLedCore.emissive.setHex(0xfbbf24);
        matLedCore.emissiveIntensity = 0.8;
        matDiffuser.emissive.setHex(0x38bdf8);
        matDiffuser.emissiveIntensity = 0.16;
        auraMesh.visible = false;
        bulbLight.intensity = 0;
      }
    },
    dispose: () => disposeGroupResources(group)
  };
}

// ============================================================================
// 12. Quartz Infrared Electric Heater (Glowing Coils + Chrome Reflector)
// ============================================================================
export function buildHeaterModel(): BuiltModelResult {
  const group = new THREE.Group();

  const matChrome = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.94,
    roughness: 0.12,
    clearcoat: 0.4,
    envMapIntensity: 1.75
  });
  const matObsidian = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.45,
    roughness: 0.38,
    clearcoat: 0.35
  });
  const matQuartzTube = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    emissive: 0xff4518,
    emissiveIntensity: 0.2,
    roughness: 0.18,
    metalness: 0.35,
    toneMapped: false
  });
  const matCyanLed = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.6,
    toneMapped: false
  });

  const partObjects: Record<string, THREE.Object3D> = {};

  // 1. Front Chrome Grille
  const meshGroup = new THREE.Group();
  const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.88, 0.04), matChrome);
  // Make open window bars
  frameOuter.visible = false;
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 0.06), matChrome);
  topBar.position.y = 0.92;
  const botBar = topBar.clone();
  botBar.position.y = -0.92;
  const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.88, 0.06), matChrome);
  leftBar.position.x = -0.56;
  const rightBar = leftBar.clone();
  rightBar.position.x = 0.56;
  meshGroup.add(topBar, botBar, leftBar, rightBar);
  for (let i = -4; i <= 4; i++) {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.12, 8), matChrome);
    wire.rotation.z = Math.PI / 2;
    wire.position.y = i * 0.2;
    meshGroup.add(wire);
  }
  partObjects.heaterFrontMesh = meshGroup;

  // 2. Triple Quartz Infrared Heating Tubes
  const tubesGroup = new THREE.Group();
  for (let i = -1; i <= 1; i++) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.64, 16), matQuartzTube);
    rod.position.x = i * 0.32;
    const capT = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.1, 12), matChrome);
    capT.position.set(i * 0.32, 0.82, 0);
    const capB = capT.clone();
    capB.position.y = -0.82;
    tubesGroup.add(rod, capT, capB);
  }
  partObjects.heaterQuartzElements = tubesGroup;

  // 3. Parabolic Chrome Reflector
  const refGroup = new THREE.Group();
  const refBack = new THREE.Mesh(new THREE.BoxGeometry(1.14, 1.78, 0.06), matChrome);
  const refSideL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.78, 0.38), matChrome);
  refSideL.position.set(-0.56, 0, 0.16);
  refSideL.rotation.y = 0.22;
  const refSideR = refSideL.clone();
  refSideR.position.x = 0.56;
  refSideR.rotation.y = -0.22;
  refGroup.add(refBack, refSideL, refSideR);
  partObjects.heaterReflector = refGroup;

  // 4. Insulated Tower Housing
  const bodyGroup = new THREE.Group();
  const towerBox = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.18, 0.42), matObsidian);
  const cyanStripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.82, 0.44), matCyanLed);
  cyanStripe.position.x = -0.62;
  const cyanStripeR = cyanStripe.clone();
  cyanStripeR.position.x = 0.62;
  bodyGroup.add(towerBox, cyanStripe, cyanStripeR);
  partObjects.heaterChassis = bodyGroup;

  // 5. Thermostat & Mode Dial
  const dialGroup = new THREE.Group();
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.16, 0.54), matObsidian);
  const rotaryDial = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.12, 20), matChrome);
  rotaryDial.position.y = 0.12;
  const dialHalo = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.018, 8, 22), matCyanLed);
  dialHalo.rotation.x = Math.PI / 2;
  dialHalo.position.y = 0.1;
  dialGroup.add(topCap, rotaryDial, dialHalo);
  partObjects.heaterControlDial = dialGroup;

  // 6. Weighted Swivel Base
  const baseGroup = new THREE.Group();
  const baseSlab = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.92, 0.18, 28), matObsidian);
  const baseTrim = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.02, 8, 28), matQuartzTube);
  baseTrim.rotation.x = Math.PI / 2;
  baseTrim.position.y = 0.08;
  baseGroup.add(baseSlab, baseTrim);
  partObjects.heaterSwivelBase = baseGroup;

  const raycastMeshes = registerParts(group, HEATER_PARTS, partObjects);

  const heatLight = new THREE.PointLight(0xff4d1a, 0, 10);
  heatLight.position.set(0, 0.15, 0.85);
  group.add(heatLight);

  return {
    group,
    partObjects,
    raycastMeshes,
    shellPartIds: ['heaterFrontMesh'],
    updateDynamic: (elapsed: number, explodeRatio: number, lightOn: boolean) => {
      matCyanLed.emissiveIntensity = lightOn ? 2.8 : 1.2 + Math.sin(elapsed * 2.5) * 0.2;
      if (lightOn) {
        matQuartzTube.emissiveIntensity = 3.2 + Math.sin(elapsed * 6.5) * 0.55;
        heatLight.intensity = 6.8 + Math.sin(elapsed * 6.5) * 0.8;
      } else {
        matQuartzTube.emissiveIntensity = 0.18 + explodeRatio * 0.15;
        heatLight.intensity = 0;
      }
    },
    dispose: () => disposeGroupResources(group)
  };
}

// ============================================================================
// 13. HEPA H13 + UV-C Smart Air Purifier (Spinning Turbine + UV-C Glow)
// ============================================================================
export function buildAirPurifierModel(): BuiltModelResult {
  const group = new THREE.Group();

  const matAlloy = new THREE.MeshPhysicalMaterial({
    color: 0x334155,
    metalness: 0.72,
    roughness: 0.28,
    clearcoat: 0.45,
    envMapIntensity: 1.45,
    side: THREE.DoubleSide
  });
  const matHepaWhite = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.1,
    roughness: 0.72
  });
  const matCarbon = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.25,
    roughness: 0.65
  });
  const matChrome = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    metalness: 0.9,
    roughness: 0.18
  });
  const matUvCore = new THREE.MeshStandardMaterial({
    color: 0x818cf8,
    emissive: 0x6366f1,
    emissiveIntensity: 1.2,
    toneMapped: false
  });
  const matAqiGlow = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.8,
    toneMapped: false
  });

  const partObjects: Record<string, THREE.Object3D> = {};

  // 1. 360° Perforated Outer Shell
  const shellGroup = new THREE.Group();
  const outerTube = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.92, 1.92, 28, 1, true), matAlloy);
  for (let i = 0; i < 4; i++) {
    const ventBand = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.018, 6, 28), matChrome);
    ventBand.rotation.x = Math.PI / 2;
    ventBand.position.y = -0.68 + i * 0.28;
    shellGroup.add(ventBand);
  }
  shellGroup.add(outerTube);
  partObjects.apOuterShell = shellGroup;

  // 2. True HEPA H13 + Carbon Drum
  const hepaGroup = new THREE.Group();
  const hepaDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.32, 24), matHepaWhite);
  const carbonCore = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 1.34, 20), matCarbon);
  const capTop = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 8, 24), matAlloy);
  capTop.rotation.x = Math.PI / 2;
  capTop.position.y = 0.66;
  const capBot = capTop.clone();
  capBot.position.y = -0.66;
  hepaGroup.add(hepaDrum, carbonCore, capTop, capBot);
  partObjects.apHepaFilter = hepaGroup;

  // 3. UV-C Sterilizer Core
  const uvGroup = new THREE.Group();
  const uvRod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.85, 16), matUvCore);
  const uvRingA = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 8, 20), matUvCore);
  uvRingA.rotation.x = Math.PI / 2;
  uvRingA.position.y = 0.22;
  const uvRingB = uvRingA.clone();
  uvRingB.position.y = -0.22;
  uvGroup.add(uvRod, uvRingA, uvRingB);
  partObjects.apUvIonizer = uvGroup;

  // 4. Centrifugal Turbo Fan
  const fanGroup = new THREE.Group();
  const impellerSpin = new THREE.Group();
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.24, 16), matChrome);
  impellerSpin.add(hub);
  for (let i = 0; i < 8; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.03), matAqiGlow);
    const ang = (i * Math.PI * 2) / 8;
    fin.position.set(Math.cos(ang) * 0.34, 0, Math.sin(ang) * 0.34);
    fin.rotation.y = -ang + 0.4;
    impellerSpin.add(fin);
  }
  fanGroup.add(impellerSpin);
  partObjects.apTurboFan = fanGroup;

  // 5. Top Outlet Grille & AQI Halo
  const topGroup = new THREE.Group();
  const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.06, 10, 28), matAlloy);
  topRing.rotation.x = Math.PI / 2;
  const aqiHalo = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.024, 10, 28), matAqiGlow);
  aqiHalo.rotation.x = Math.PI / 2;
  aqiHalo.position.y = 0.05;
  for (let i = 0; i < 6; i++) {
    const vane = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.03, 0.04), matChrome);
    vane.rotation.y = (i * Math.PI) / 6;
    topGroup.add(vane);
  }
  topGroup.add(topRing, aqiHalo);
  partObjects.apTopGrille = topGroup;

  // 6. PM2.5 Laser Sensor & OLED Display
  const sensorGroup = new THREE.Group();
  const oledPod = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 22), matCarbon);
  oledPod.rotation.x = Math.PI / 2;
  const oledRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.022, 8, 22), matAqiGlow);
  oledRing.position.z = 0.045;
  sensorGroup.add(oledPod, oledRing);
  partObjects.apLaserSensor = sensorGroup;

  const raycastMeshes = registerParts(group, AIR_PURIFIER_PARTS, partObjects);

  const uvLight = new THREE.PointLight(0x38bdf8, 0, 9);
  uvLight.position.set(0, 1.35, 0);
  group.add(uvLight);

  return {
    group,
    partObjects,
    raycastMeshes,
    shellPartIds: ['apOuterShell'],
    updateDynamic: (elapsed: number, _explodeRatio: number, lightOn: boolean) => {
      const spinSpeed = lightOn ? 14 : 2.0;
      impellerSpin.rotation.y = elapsed * spinSpeed;
      matAqiGlow.emissiveIntensity = lightOn
        ? 3.2 + Math.sin(elapsed * 6) * 0.45
        : 1.35 + Math.sin(elapsed * 2.2) * 0.2;
      matUvCore.emissiveIntensity = lightOn
        ? 3.4 + Math.cos(elapsed * 8) * 0.5
        : 0.7;
      uvLight.intensity = lightOn ? 5.2 : 0;
    },
    dispose: () => disposeGroupResources(group)
  };
}


