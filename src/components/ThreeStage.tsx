import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { VisualMode } from '../data/demoTimeline';

interface ThreeStageProps {
  mode: Extract<VisualMode, 'three-intro' | 'three-arch' | 'three-outro'>;
  sceneProgress: number;
  isPlaying: boolean;
  calloutTitle?: string;
  calloutBody?: string;
  showHud?: boolean;
}

const TRANSIT_HUBS = [
  { name: 'Konanakunte Metro', angle: 0.4, radius: 7.4, color: 0x38bdf8 },
  { name: 'JP Nagar 6th Phase', angle: 1.45, radius: 7.1, color: 0x60a5fa },
  { name: 'Gottigere Hub', angle: 2.5, radius: 7.5, color: 0x38bdf8 },
  { name: 'Bannerghatta', angle: 3.55, radius: 7.2, color: 0x818cf8 },
  { name: 'Anjanapura', angle: 4.6, radius: 7.0, color: 0x38bdf8 },
  { name: 'Yelchenahalli', angle: 5.65, radius: 7.4, color: 0x60a5fa },
];

const ARCH_LAYERS = [
  { label: 'Next.js + React', sub: 'App Router & Tailwind UI', x: -6.4, color: 0x3b82f6 },
  { label: 'API Routes', sub: '/api/pools/* & OTP Auth', x: -3.2, color: 0x06b6d4 },
  { label: 'Prisma & CUID', sub: 'Pool State & Safety Logs', x: 0.0, color: 0x6366f1 },
  { label: 'Leaflet + OSM', sub: '6 Fixed Campus Corridors', x: 3.2, color: 0x0ea5e9 },
  { label: 'UPI QR Engine', sub: 'Zero-Fee P2P Settlement', x: 6.4, color: 0x10b981 },
];

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function buildCompositeAutoGroup(): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35, metalness: 0.45 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4, metalness: 0.2 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85, metalness: 0.1 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.15, metalness: 0.7 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.34, 0.72), bodyMat);
  chassis.position.set(0, 0.3, 0);
  group.add(chassis);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.38, 0.68), canopyMat);
  canopy.position.set(-0.06, 0.64, 0);
  group.add(canopy);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.6), glassMat);
  windshield.position.set(0.42, 0.6, 0);
  group.add(windshield);

  const wheelGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.12, 16);
  wheelGeo.rotateX(Math.PI / 2);
  const wheelPositions: [number, number, number][] = [
    [0.42, 0.16, 0],
    [-0.36, 0.16, 0.34],
    [-0.36, 0.16, -0.34],
  ];
  wheelPositions.forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(wx, wy, wz);
    group.add(w);
  });

  const headlamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 1.8 })
  );
  headlamp.position.set(0.56, 0.32, 0);
  group.add(headlamp);

  group.scale.setScalar(0.85);
  return group;
}

function buildCampusBeacon(): THREE.Group {
  const campus = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.65 });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x4f46e5,
    emissive: 0x4338ca,
    emissiveIntensity: 0.9,
    roughness: 0.25,
    metalness: 0.6,
  });
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.7,
    roughness: 0.2,
    metalness: 0.8,
  });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.0, 0.35, 32), baseMat);
  plinth.position.y = 0.175;
  campus.add(plinth);

  const atrium = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 1.4, 24), coreMat);
  atrium.position.y = 1.05;
  campus.add(atrium);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.55, 24), baseMat);
  roof.position.y = 2.02;
  campus.add(roof);

  const halo = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.06, 12, 48), ringMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 1.2;
  halo.name = 'campus-halo';
  campus.add(halo);

  return campus;
}

export function ThreeStage({
  mode,
  sceneProgress,
  isPlaying,
  calloutTitle,
  calloutBody,
  showHud = true,
}: ThreeStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef(mode);
  const progressRef = useRef(sceneProgress);
  const playingRef = useRef(isPlaying);
  const [contextLost, setContextLost] = useState(false);

  modeRef.current = mode;
  progressRef.current = sceneProgress;
  playingRef.current = isPlaying;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 720;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060913);
    scene.fog = new THREE.FogExp2(0x060913, 0.032);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 120);
    camera.position.set(0, 7.2, 14.5);
    camera.lookAt(0, 0.8, 0);

    // Three-point warm/cool studio lighting
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1e6, 1.8);
    keyLight.position.set(8, 14, 9);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
    rimLight.position.set(-10, 8, -9);
    scene.add(rimLight);

    // Ground grid plane
    const grid = new THREE.GridHelper(34, 34, 0x1e3a8a, 0x0f172a);
    grid.position.y = -0.02;
    scene.add(grid);

    // Group A: Network Corridor (intro & outro)
    const networkGroup = new THREE.Group();
    const campus = buildCampusBeacon();
    networkGroup.add(campus);

    const packetCurves: THREE.QuadraticBezierCurve3[] = [];
    const packets: { mesh: THREE.Mesh; curveIdx: number; offset: number }[] = [];

    const pylonBaseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.65 });
    const packetGeo = new THREE.SphereGeometry(0.13, 12, 12);

    TRANSIT_HUBS.forEach((hub, idx) => {
      const hx = Math.cos(hub.angle) * hub.radius;
      const hz = Math.sin(hub.angle) * hub.radius;
      const pylon = new THREE.Group();

      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 0.3, 20), pylonBaseMat);
      stand.position.y = 0.15;
      pylon.add(stand);

      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.22, 1.2, 16),
        new THREE.MeshStandardMaterial({ color: hub.color, emissive: hub.color, emissiveIntensity: 0.5, roughness: 0.3, metalness: 0.5 })
      );
      pillar.position.y = 0.9;
      pylon.add(pillar);

      const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), pylonBaseMat);
      cap.position.y = 1.78;
      pylon.add(cap);

      pylon.position.set(hx, 0, hz);
      networkGroup.add(pylon);

      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(hx, 0.45, hz),
        new THREE.Vector3(hx * 0.5, 2.2, hz * 0.5),
        new THREE.Vector3(0, 0.85, 0)
      );
      packetCurves.push(curve);

      const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.04, 8, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: hub.color,
        emissive: hub.color,
        emissiveIntensity: 0.45,
        roughness: 0.35,
        metalness: 0.4,
      });
      networkGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

      for (let p = 0; p < 2; p++) {
        const pkt = new THREE.Mesh(
          packetGeo,
          new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: hub.color, emissiveIntensity: 1.3 })
        );
        networkGroup.add(pkt);
        packets.push({ mesh: pkt, curveIdx: idx, offset: p * 0.5 + idx * 0.13 });
      }
    });

    const autoVehicle = buildCompositeAutoGroup();
    networkGroup.add(autoVehicle);
    scene.add(networkGroup);

    // Group B: 3D Architecture Stack (three-arch)
    const archGroup = new THREE.Group();
    const archPackets: { mesh: THREE.Mesh; offset: number }[] = [];
    ARCH_LAYERS.forEach((layer) => {
      const tower = new THREE.Group();
      const slabMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.75 });
      const glowMat = new THREE.MeshStandardMaterial({
        color: layer.color,
        emissive: layer.color,
        emissiveIntensity: 0.65,
        roughness: 0.25,
        metalness: 0.6,
      });

      const base = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.35, 2.1), slabMat);
      base.position.y = 0.175;
      tower.add(base);

      const mid = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.85, 1.7), slabMat);
      mid.position.y = 1.25;
      tower.add(mid);

      const crown = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.28, 1.9), glowMat);
      crown.position.y = 2.3;
      tower.add(crown);

      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.5, 16), glowMat);
      core.position.set(0, 1.25, 0.9);
      tower.add(core);

      tower.position.set(layer.x, 0, 0);
      archGroup.add(tower);
    });

    const archPipe = new THREE.LineCurve3(new THREE.Vector3(-6.4, 1.35, 0), new THREE.Vector3(6.4, 1.35, 0));
    const archTube = new THREE.Mesh(
      new THREE.TubeGeometry(archPipe, 32, 0.06, 8, false),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.8 })
    );
    archGroup.add(archTube);

    for (let i = 0; i < 6; i++) {
      const ap = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x38bdf8, emissiveIntensity: 1.5 })
      );
      archGroup.add(ap);
      archPackets.push({ mesh: ap, offset: i / 6 });
    }
    scene.add(archGroup);

    const _v = new THREE.Vector3();
    let frameId = 0;
    let simTime = 0;
    let lastStamp = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastStamp) / 1000);
      lastStamp = now;
      if (playingRef.current) {
        simTime += dt;
      }

      const activeMode = modeRef.current;
      const isArch = activeMode === 'three-arch';
      networkGroup.visible = !isArch;
      archGroup.visible = isArch;

      if (!isArch) {
        const orbitAngle = simTime * 0.22 + (activeMode === 'three-outro' ? 1.8 : 0.0);
        const radius = activeMode === 'three-outro' ? 12.8 : 14.2 - progressRef.current * 2.2;
        camera.position.set(
          Math.sin(orbitAngle) * radius,
          activeMode === 'three-outro' ? 6.4 : 7.0 - progressRef.current * 1.1,
          Math.cos(orbitAngle) * radius
        );
        camera.lookAt(0, 0.9, 0);

        const halo = campus.getObjectByName('campus-halo');
        if (halo) halo.rotation.z = simTime * 0.6;

        packets.forEach((p) => {
          const t = (simTime * 0.35 + p.offset) % 1;
          packetCurves[p.curveIdx].getPoint(t, _v);
          p.mesh.position.copy(_v);
        });

        const autoT = (simTime * 0.16) % 1;
        packetCurves[0].getPoint(autoT, _v);
        autoVehicle.position.set(_v.x, 0.04, _v.z);
        autoVehicle.lookAt(0, 0.04, 0);
      } else {
        const sway = Math.sin(simTime * 0.4) * 1.4;
        camera.position.set(sway, 4.6, 13.8);
        camera.lookAt(0, 1.3, 0);
        archPackets.forEach((ap) => {
          const t = (simTime * 0.3 + ap.offset) % 1;
          ap.mesh.position.set(-6.4 + t * 12.8, 1.35, 0);
        });
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1280;
      const h = container.clientHeight || 720;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#060913]" data-testid="three-stage">
      <div ref={mountRef} className="w-full h-full" />

      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#060913] text-slate-300 text-sm">
          3D viewport paused; switching to diagram overlay.
        </div>
      )}

      {/* Semantic HUD Overlay — hidden during initial paused title card so overlays never clash */}
      {showHud && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-2.5 sm:p-5 md:p-7">
          <div className="flex items-start justify-between gap-4">
            <div className="max-w-lg rounded-xl border border-slate-700/70 bg-[#0B1120]/90 px-3 py-2 sm:px-4 sm:py-3">
              <p className="text-[10px] sm:text-xs font-medium tracking-wide text-cyan-400">
                {mode === 'three-arch'
                  ? 'Verified System Architecture · AutoSync Stack'
                  : mode === 'three-outro'
                    ? 'RVITM Campus Commute Impact'
                    : 'Bengaluru Transit Corridor · 6 Fixed Hubs to RVITM'}
              </p>
              <h2 className="mt-0.5 sm:mt-1 text-xs sm:text-lg md:text-2xl font-bold text-white tracking-tight">
                {calloutTitle ?? 'AutoSync Spatial Network'}
              </h2>
              {calloutBody && (
                <p className="hidden sm:block mt-1 text-xs md:text-sm text-slate-300 leading-relaxed">
                  {calloutBody}
                </p>
              )}
            </div>
          </div>

          {mode === 'three-arch' && (
            <div className="hidden sm:grid grid-cols-2 md:grid-cols-5 gap-2.5 max-w-5xl self-center w-full mb-20 md:mb-24">
              {ARCH_LAYERS.map((layer, idx) => (
                <div
                  key={layer.label}
                  className="rounded-lg border border-slate-700/80 bg-[#0B1120]/92 px-3 py-2"
                >
                  <div className="text-[11px] font-mono-tabular text-cyan-400">0{idx + 1}</div>
                  <div className="text-xs md:text-sm font-semibold text-white">{layer.label}</div>
                  <div className="text-[11px] text-slate-400">{layer.sub}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
