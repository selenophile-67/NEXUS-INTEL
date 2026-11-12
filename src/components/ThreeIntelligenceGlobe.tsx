import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { 
  Globe, 
  Layers, 
  Rotate3d, 
  Compass, 
  Radio, 
  Maximize2, 
  Minimize2,
  Navigation,
  Eye,
  Crosshair
} from 'lucide-react';

interface IntelligenceNode {
  id: string;
  name: string;
  region: string;
  category: string;
  lat: number;
  lng: number;
  activeInvestigations: number;
  moatSummary: string;
}

const INTELLIGENCE_NODES: IntelligenceNode[] = [
  {
    id: 'in-delhi',
    name: 'Delhi-NCR Hyperlocal Corridor',
    region: 'India (North)',
    category: 'Quick Commerce Hub',
    lat: 28.6139,
    lng: 77.2090,
    activeInvestigations: 5,
    moatSummary: 'Blinkit 790+ dark stores, Zepto high-density micro-warehouses'
  },
  {
    id: 'in-blr',
    name: 'Bengaluru AI & DeepTech Cluster',
    region: 'India (South)',
    category: 'Sovereign AI Hub',
    lat: 12.9716,
    lng: 77.5946,
    activeInvestigations: 7,
    moatSummary: 'Sarvam AI, Krutrim Sovereign GPU, Swiggy Instamart HQ'
  },
  {
    id: 'cn-sz',
    name: 'Greater Bay EV & Battery Nexus',
    region: 'East Asia',
    category: 'Battery Manufacturing',
    lat: 22.5431,
    lng: 114.0579,
    activeInvestigations: 4,
    moatSummary: 'BYD FinDreams Blade headquarters, Ningde CATL supply chain'
  },
  {
    id: 'us-sv',
    name: 'Silicon Valley Frontier AI',
    region: 'North America',
    category: 'Enterprise Agents',
    lat: 37.3861,
    lng: -122.0839,
    activeInvestigations: 6,
    moatSummary: 'Ema Universal AI Employee, Tier-1 Venture Deployments'
  },
  {
    id: 'eu-ber',
    name: 'Berlin-Munich Industrial CleanTech',
    region: 'Europe',
    category: 'Gigafactory & Regulatory',
    lat: 52.5200,
    lng: 13.4050,
    activeInvestigations: 3,
    moatSummary: 'EU Critical Raw Materials Act compliance research'
  }
];

// Helper: Convert Lat/Lng to 3D Cartesian coordinates on sphere
function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

// Procedural Canvas Texture for High-Tech Holographic Globe Grid
function createGlobeGridTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Deep Navy background
  ctx.fillStyle = '#030816';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Latitude and Longitude Grid Lines
  ctx.strokeStyle = 'rgba(6, 182, 212, 0.25)';
  ctx.lineWidth = 2;

  // Parallels (latitude)
  for (let lat = -80; lat <= 80; lat += 20) {
    const y = ((90 - lat) / 180) * canvas.height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Meridians (longitude)
  for (let lng = -180; lng <= 180; lng += 30) {
    const x = ((lng + 180) / 360) * canvas.width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  // Equator emphasis
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, canvas.height / 2);
  ctx.lineTo(canvas.width, canvas.height / 2);
  ctx.stroke();

  // Subtle data points
  ctx.fillStyle = 'rgba(34, 211, 238, 0.4)';
  for (let i = 0; i < 400; i++) {
    const rx = Math.random() * canvas.width;
    const ry = Math.random() * canvas.height;
    ctx.beginPath();
    ctx.arc(rx, ry, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

export const ThreeIntelligenceGlobe: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedNode, setSelectedNode] = useState<IntelligenceNode>(INTELLIGENCE_NODES[0]);
  const [isRotating, setIsRotating] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // References for camera targeting & interaction
  const targetCamPos = useRef(new THREE.Vector3(0, 5, 26));
  const currentCamPos = useRef(new THREE.Vector3(0, 5, 26));

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight || 520;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030712, 0.025);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 5, 26);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // 2. Studio PBR Lighting Setup
    const ambientLight = new THREE.AmbientLight(0x0f172a, 1.5);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0x06b6d4, 0x0f172a, 1.2);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0x38bdf8, 2.5);
    keyLight.position.set(20, 25, 20);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x818cf8, 1.5);
    rimLight.position.set(-20, -10, -15);
    scene.add(rimLight);

    // 3. Central Earth Sphere with Procedural High-Tech Grid
    const globeRadius = 8.5;
    const globeGeo = new THREE.SphereGeometry(globeRadius, 64, 64);
    const globeTexture = createGlobeGridTexture();
    const globeMat = new THREE.MeshStandardMaterial({
      map: globeTexture,
      roughness: 0.45,
      metalness: 0.35,
      emissive: new THREE.Color(0x083344),
      emissiveIntensity: 0.3,
    });
    const globe = new THREE.Mesh(globeGeo, globeMat);
    scene.add(globe);

    // Glow Atmosphere Shell
    const atmosphereGeo = new THREE.SphereGeometry(globeRadius * 1.05, 48, 48);
    const atmosphereMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.12,
      wireframe: true,
    });
    const atmosphere = new THREE.Mesh(atmosphereGeo, atmosphereMat);
    globe.add(atmosphere);

    // Outer Equator Data Ring
    const ringGeo = new THREE.RingGeometry(globeRadius * 1.25, globeRadius * 1.28, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35,
    });
    const dataRing = new THREE.Mesh(ringGeo, ringMat);
    dataRing.rotation.x = Math.PI / 2.2;
    scene.add(dataRing);

    // 4. Multi-Part Procedural Satellite Model (Conforming to Three.js Craft Guidelines: 3–12 parts)
    const satelliteGroup = new THREE.Group();

    // Part 1: Central Cubic Bus Chassis (Beveled cube appearance)
    const chassisGeo = new THREE.BoxGeometry(0.8, 1.0, 0.8);
    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.85,
      roughness: 0.2,
    });
    const chassis = new THREE.Mesh(chassisGeo, chassisMat);
    satelliteGroup.add(chassis);

    // Part 2: Hexagonal Avionics Module Core
    const hexGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 6);
    const hexMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.6,
      roughness: 0.4,
    });
    const hexCore = new THREE.Mesh(hexGeo, hexMat);
    hexCore.position.y = 0.7;
    satelliteGroup.add(hexCore);

    // Part 3 & 4: Dual Solar Wings (Left & Right) with specular dark blue cells
    const wingGeo = new THREE.BoxGeometry(2.4, 0.05, 0.8);
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0x1e3a8a,
      metalness: 0.9,
      roughness: 0.15,
      emissive: new THREE.Color(0x0e7490),
      emissiveIntensity: 0.2,
    });
    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.position.set(-1.8, 0, 0);
    satelliteGroup.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    rightWing.position.set(1.8, 0, 0);
    satelliteGroup.add(rightWing);

    // Part 5: Wing Pivot Struts
    const strutGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.8, 8);
    const strutMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.9, roughness: 0.3 });
    const leftStrut = new THREE.Mesh(strutGeo, strutMat);
    leftStrut.rotation.z = Math.PI / 2;
    leftStrut.position.set(-0.7, 0, 0);
    satelliteGroup.add(leftStrut);

    const rightStrut = new THREE.Mesh(strutGeo, strutMat);
    rightStrut.rotation.z = Math.PI / 2;
    rightStrut.position.set(0.7, 0, 0);
    satelliteGroup.add(rightStrut);

    // Part 6: Parabolic High-Gain Dish Antenna
    const dishGeo = new THREE.SphereGeometry(0.45, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const dishMat = new THREE.MeshStandardMaterial({
      color: 0xd97706, // Gold foil reflection
      metalness: 0.95,
      roughness: 0.1,
      side: THREE.DoubleSide,
    });
    const dish = new THREE.Mesh(dishGeo, dishMat);
    dish.rotation.x = -Math.PI / 2.5;
    dish.position.set(0, 0.4, 0.65);
    satelliteGroup.add(dish);

    // Part 7: Optical Sensor Turret Cylinder
    const sensorGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.4, 16);
    const sensorMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.7,
      roughness: 0.1,
    });
    const sensor = new THREE.Mesh(sensorGeo, sensorMat);
    sensor.rotation.x = Math.PI / 2;
    sensor.position.set(0, -0.6, 0.4);
    satelliteGroup.add(sensor);

    // Part 8: Sensor Lens Glass Element
    const lensGeo = new THREE.CircleGeometry(0.16, 16);
    const lensMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.position.set(0, -0.6, 0.61);
    satelliteGroup.add(lens);

    // Part 9: Magnetometer Boom Rod
    const boomGeo = new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6);
    const boomMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8 });
    const boom = new THREE.Mesh(boomGeo, boomMat);
    boom.position.set(0, 1.4, -0.2);
    satelliteGroup.add(boom);

    // Part 10: Beacon Emitter
    const beaconGeo = new THREE.SphereGeometry(0.08, 8, 8);
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    beacon.position.set(0, 2.2, -0.2);
    satelliteGroup.add(beacon);

    scene.add(satelliteGroup);

    // 5. Place Intelligence Nodes on Globe Surface with Beacons
    const nodeMeshes: THREE.Group[] = [];

    INTELLIGENCE_NODES.forEach((node) => {
      const pos = latLngToVector3(node.lat, node.lng, globeRadius);

      const markerGroup = new THREE.Group();
      markerGroup.position.copy(pos);
      markerGroup.lookAt(pos.clone().multiplyScalar(2)); // orient outwards

      // Base ring
      const baseRingGeo = new THREE.RingGeometry(0.15, 0.25, 16);
      const baseRingMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4, side: THREE.DoubleSide });
      const baseRing = new THREE.Mesh(baseRingGeo, baseRingMat);
      markerGroup.add(baseRing);

      // Pulse pin pillar
      const pinGeo = new THREE.CylinderGeometry(0.04, 0.08, 0.8, 8);
      const pinMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: new THREE.Color(0x06b6d4),
        emissiveIntensity: 0.6,
      });
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.rotation.x = Math.PI / 2;
      pin.position.z = 0.4;
      markerGroup.add(pin);

      // Sphere head
      const headGeo = new THREE.SphereGeometry(0.16, 12, 12);
      const headMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.z = 0.8;
      markerGroup.add(head);

      markerGroup.userData = { node };
      globe.add(markerGroup);
      nodeMeshes.push(markerGroup);
    });

    // 6. Animation Loop with Camera Damping
    let orbitAngle = 0;
    let animId: number;
    let lastTime = performance.now();

    const animate = (time: number) => {
      animId = requestAnimationFrame(animate);
      const dt = (time - lastTime) / 1000;
      lastTime = time;

      // Rotate Globe slowly if enabled
      if (isRotating) {
        globe.rotation.y += 0.12 * dt;
        dataRing.rotation.z -= 0.08 * dt;
      }

      // Orbit Satellite around Globe
      orbitAngle += 0.45 * dt;
      const satDist = globeRadius * 1.55;
      satelliteGroup.position.set(
        Math.cos(orbitAngle) * satDist,
        Math.sin(orbitAngle * 0.7) * (satDist * 0.4),
        Math.sin(orbitAngle) * satDist
      );
      satelliteGroup.lookAt(globe.position);

      // Exponential damping on camera positioning
      const k = 3.5;
      camera.position.x += (targetCamPos.current.x - camera.position.x) * (1 - Math.exp(-k * dt));
      camera.position.y += (targetCamPos.current.y - camera.position.y) * (1 - Math.exp(-k * dt));
      camera.position.z += (targetCamPos.current.z - camera.position.z) * (1 - Math.exp(-k * dt));
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    // 7. Resize handler
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [isRotating]);

  // Focus node camera trigger
  const handleSelectNode = (node: IntelligenceNode) => {
    setSelectedNode(node);
    // Position camera in front of node
    const pos = latLngToVector3(node.lat, node.lng, 23);
    targetCamPos.current.copy(pos);
  };

  const handleResetCamera = () => {
    targetCamPos.current.set(0, 5, 26);
  };

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-slate-950 border border-slate-800 transition-all ${
      isFullscreen ? 'fixed inset-4 z-50 rounded-2xl shadow-2xl' : 'h-[580px] w-full'
    }`}>
      {/* 3D WebGL Canvas Container */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Floating Header Dock (Footprint <= 15% as per Three.js guidelines) */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/80 backdrop-blur-md border border-slate-800 text-xs text-slate-200 pointer-events-auto shadow-lg">
          <Rotate3d className="w-4 h-4 text-cyan-400 animate-spin-slow" />
          <span className="font-semibold text-white">NEXUS Orbital 3D Intelligence Matrix</span>
          <span className="text-slate-500 font-mono" aria-hidden="true">·</span>
          <span className="text-emerald-400 font-mono text-[11px]">Real-time Telemetry</span>
        </div>

        {/* View Controls */}
        <div className="flex items-center gap-1.5 p-1 rounded-lg bg-slate-900/80 backdrop-blur-md border border-slate-800 pointer-events-auto">
          <button
            onClick={() => setIsRotating(!isRotating)}
            className={`p-1.5 rounded text-xs transition-colors cursor-pointer ${
              isRotating ? 'bg-cyan-600/30 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle Globe Rotation"
          >
            <Compass className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetCamera}
            className="p-1.5 rounded text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            title="Reset Camera View"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Floating Tactical Node Selector & Telemetry Card (Bottom Dock) */}
      <div className="absolute bottom-4 left-4 right-4 flex flex-col md:flex-row items-end md:items-center justify-between gap-3 pointer-events-none">
        {/* Node Selector Pills */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-900/80 backdrop-blur-md border border-slate-800 pointer-events-auto max-w-xl text-xs">
          {INTELLIGENCE_NODES.map((node) => {
            const isSelected = selectedNode.id === node.id;
            return (
              <button
                key={node.id}
                onClick={() => handleSelectNode(node)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                {node.name.split(' ')[0]}
              </button>
            );
          })}
        </div>

        {/* Selected Node Telemetry HUD Box */}
        {selectedNode && (
          <div className="p-4 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800 pointer-events-auto max-w-xs sm:max-w-sm space-y-1.5 shadow-2xl">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-cyan-400 font-semibold">{selectedNode.category}</span>
              <span className="text-[10px] font-mono text-emerald-400">
                {selectedNode.activeInvestigations} Verified Datasets
              </span>
            </div>

            <h4 className="text-sm font-bold text-white truncate">
              {selectedNode.name}
            </h4>

            <p className="text-[11px] text-slate-300 line-clamp-2">
              {selectedNode.moatSummary}
            </p>

            <div className="pt-1 flex items-center justify-between text-[10px] font-mono text-slate-400 border-t border-slate-800/80">
              <span>Coords: {selectedNode.lat.toFixed(2)}°N, {selectedNode.lng.toFixed(2)}°E</span>
              <span className="text-cyan-400">Target Locked</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
