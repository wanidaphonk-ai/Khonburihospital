import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CAMPUS_LOCATIONS,
  CampusLocation,
  LABELLED_LOCATIONS,
  LocationId,
} from '../data/campusLocations';
import { createCampusTextures } from '../three/proceduralTextures';
import { buildCampusScene } from '../three/campusBuilder';

interface SchoolMapCanvasProps {
  selectedId: LocationId;
  timeOfDay: number;
  showAllLabels: boolean;
  showExtinguishers: boolean;
  flyRequestVersion: number;
  onSelectLocation: (id: LocationId) => void;
}

const _projVec = new THREE.Vector3();
const _daySky = new THREE.Color(0x93d5ff);
const _sunsetSky = new THREE.Color(0xfb923c);
const _nightSky = new THREE.Color(0x0f172a);
const _skyTmp = new THREE.Color();

const _daySun = new THREE.Color(0xfff7ed);
const _sunsetSun = new THREE.Color(0xf97316);
const _nightMoon = new THREE.Color(0x60a5fa);

const _dayHemiSky = new THREE.Color(0xe0f2fe);
const _nightHemiSky = new THREE.Color(0x1e293b);
const _dayHemiGround = new THREE.Color(0x86efac);
const _nightHemiGround = new THREE.Color(0x0f172a);

function detectSoftwareGl(): boolean {
  const probeCanvas = document.createElement('canvas');
  const gl = probeCanvas.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param) ?? '');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

export const SchoolMapCanvas: React.FC<SchoolMapCanvasProps> = ({
  selectedId,
  timeOfDay,
  showAllLabels,
  showExtinguishers,
  flyRequestVersion,
  onSelectLocation,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [webglError, setWebglError] = useState(false);

  const timeOfDayRef = useRef(timeOfDay);
  const showAllLabelsRef = useRef(showAllLabels);
  const showExtinguishersRef = useRef(showExtinguishers);
  const selectedIdRef = useRef(selectedId);
  const extinguisherGroupRef = useRef<THREE.Group | null>(null);
  const onSelectRef = useRef(onSelectLocation);
  const flyTargetRef = useRef<{
    active: boolean;
    camPos: THREE.Vector3;
    lookAt: THREE.Vector3;
  }>({
    active: false,
    camPos: new THREE.Vector3(0, 56, 68),
    lookAt: new THREE.Vector3(0, 1, -4),
  });

  useEffect(() => {
    timeOfDayRef.current = timeOfDay;
  }, [timeOfDay]);

  useEffect(() => {
    showAllLabelsRef.current = showAllLabels;
  }, [showAllLabels]);

  useEffect(() => {
    showExtinguishersRef.current = showExtinguishers;
    if (extinguisherGroupRef.current) {
      extinguisherGroupRef.current.visible = showExtinguishers;
    }
  }, [showExtinguishers]);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    onSelectRef.current = onSelectLocation;
  }, [onSelectLocation]);

  useEffect(() => {
    const loc = CAMPUS_LOCATIONS.find((l) => l.id === selectedId);
    if (!loc) return;
    flyTargetRef.current.camPos.set(...loc.cameraPos);
    flyTargetRef.current.lookAt.set(...loc.cameraTarget);
    flyTargetRef.current.active = true;
  }, [selectedId, flyRequestVersion]);

  useEffect(() => {
    const mountEl = containerRef.current;
    if (!mountEl) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mountEl.clientWidth || window.innerWidth, mountEl.clientHeight || window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountEl.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const handleContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = _daySky.clone();
    scene.fog = new THREE.FogExp2(0x93d5ff, 0.0052);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.65;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const width = mountEl.clientWidth || window.innerWidth;
    const height = mountEl.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 320);
    camera.position.set(0, 56, 68);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1, -4);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.enablePan = true;
    controls.screenSpacePanning = false;
    controls.minDistance = 10;
    controls.maxDistance = 120;
    controls.minPolarAngle = 0.14;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;

    controls.addEventListener('start', () => {
      flyTargetRef.current.active = false;
    });

    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x86efac, 0.85);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.85);
    sunLight.position.set(34, 44, 28);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 140;
    sunLight.shadow.camera.left = -52;
    sunLight.shadow.camera.right = 52;
    sunLight.shadow.camera.top = 52;
    sunLight.shadow.camera.bottom = -52;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.45);
    rimLight.position.set(-30, 22, -35);
    scene.add(rimLight);

    const textures = createCampusTextures(renderer);
    const campus = buildCampusScene(scene, textures, isSoftwareGl);
    extinguisherGroupRef.current = campus.extinguisherGroup;
    campus.extinguisherGroup.visible = showExtinguishersRef.current;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
    };

    const onPointerUp = (ev: PointerEvent) => {
      const dist = Math.hypot(ev.clientX - downX, ev.clientY - downY);
      if (dist > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(campus.clickableTargets, false);
      if (hits.length > 0) {
        const locId = hits[0].object.userData.locationId as LocationId | undefined;
        if (locId) {
          onSelectRef.current(locId);
        }
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(campus.clickableTargets, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      if (!mountEl) return;
      const w = mountEl.clientWidth || window.innerWidth;
      const h = mountEl.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let smoothedTime = timeOfDayRef.current;

    const applyAtmosphere = (t: number) => {
      const sunsetWeight = Math.max(0, 1 - Math.abs(t - 0.5) * 2.8);
      const nightWeight = THREE.MathUtils.smoothstep(t, 0.35, 0.95);

      if (t <= 0.5) {
        _skyTmp.lerpColors(_daySky, _sunsetSky, t * 2);
        sunLight.color.lerpColors(_daySun, _sunsetSun, t * 2);
      } else {
        _skyTmp.lerpColors(_sunsetSky, _nightSky, (t - 0.5) * 2);
        sunLight.color.lerpColors(_sunsetSun, _nightMoon, (t - 0.5) * 2);
      }

      (scene.background as THREE.Color).copy(_skyTmp);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(_skyTmp);
        scene.fog.density = THREE.MathUtils.lerp(0.0048, 0.0078, nightWeight);
      }

      const sunAngle = THREE.MathUtils.lerp(0.95, -0.35, t);
      sunLight.position.set(
        34 * Math.cos(t * Math.PI * 0.7),
        Math.max(12, 44 * Math.sin(Math.max(0.25, sunAngle))),
        28 - t * 22,
      );
      sunLight.intensity = THREE.MathUtils.lerp(1.9, 0.38, nightWeight);
      hemiLight.intensity = THREE.MathUtils.lerp(0.88, 0.32, nightWeight);
      hemiLight.color.lerpColors(_dayHemiSky, _nightHemiSky, nightWeight);
      hemiLight.groundColor.lerpColors(_dayHemiGround, _nightHemiGround, nightWeight);
      rimLight.intensity = THREE.MathUtils.lerp(0.45, 0.28, nightWeight);
      scene.environmentIntensity = THREE.MathUtils.lerp(0.68, 0.22, nightWeight);

      campus.updateNightLights(nightWeight, sunsetWeight);
    };

    const updateLabelPositions = () => {
      const w = mountEl.clientWidth || window.innerWidth;
      const h = mountEl.clientHeight || window.innerHeight;
      const showAll = showAllLabelsRef.current;
      const activeId = selectedIdRef.current;

      for (const loc of LABELLED_LOCATIONS) {
        const el = labelRefs.current[loc.id];
        if (!el) continue;

        const visibleByMode = showAll || loc.isPrimaryLabel || loc.id === activeId;
        if (!visibleByMode) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        _projVec.set(...loc.labelWorldPos);
        _projVec.project(camera);

        if (_projVec.z > 1 || _projVec.z < -1) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        const x = (_projVec.x * 0.5 + 0.5) * w;
        const y = (-_projVec.y * 0.5 + 0.5) * h;

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
      }
    };

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick(now?: number) {
      if (disposed) return;
      const current = now ?? performance.now();
      const delta = Math.min(0.1, (current - lastTime) / 1000);
      lastTime = current;

      smoothedTime = THREE.MathUtils.damp(smoothedTime, timeOfDayRef.current, 6, delta);
      applyAtmosphere(smoothedTime);

      if (flyTargetRef.current.active) {
        const lambda = isSoftwareGl ? 10 : 5.5;
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          flyTargetRef.current.camPos.x,
          lambda,
          delta,
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          flyTargetRef.current.camPos.y,
          lambda,
          delta,
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          flyTargetRef.current.camPos.z,
          lambda,
          delta,
        );

        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          flyTargetRef.current.lookAt.x,
          lambda,
          delta,
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          flyTargetRef.current.lookAt.y,
          lambda,
          delta,
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          flyTargetRef.current.lookAt.z,
          lambda,
          delta,
        );

        const posDist = camera.position.distanceTo(flyTargetRef.current.camPos);
        const tgtDist = controls.target.distanceTo(flyTargetRef.current.lookAt);
        if (posDist < 0.08 && tgtDist < 0.08) {
          flyTargetRef.current.active = false;
        }
      }

      for (const v of campus.movingVehicles) {
        v.group.position.x += v.direction * v.speed * delta;
        if (v.direction === 1 && v.group.position.x > v.limitX) {
          v.group.position.x = -v.limitX;
        } else if (v.direction === -1 && v.group.position.x < -v.limitX) {
          v.group.position.x = v.limitX;
        }
      }

      controls.update();
      renderer.render(scene, camera);
      updateLabelPositions();

      if (isSoftwareGl) {
        afterDraw(() => tick());
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    applyAtmosphere(smoothedTime);
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      controls.dispose();
      campus.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-sky-50 p-8 text-center">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">ไม่สามารถเปิดการแสดงผล 3 มิติได้</h2>
          <p className="mt-2 text-sm text-slate-600">
            เบราว์เซอร์ของคุณอาจปิดการใช้งาน WebGL กรุณารีเฟรชหน้าเว็บหรือเปิดการเร่งความเร็วกราฟิก
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={containerRef} className="h-full w-full" aria-label="แผนที่ 3 มิติโรงพยาบาลครบุรี" />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {LABELLED_LOCATIONS.map((loc: CampusLocation) => {
          const isActive = selectedId === loc.id;
          const isNight = timeOfDay >= 0.6;
          return (
            <button
              key={loc.id}
              ref={(el) => {
                labelRefs.current[loc.id] = el;
              }}
              type="button"
              onClick={() => onSelectLocation(loc.id)}
              className={`pointer-events-auto absolute top-0 left-0 flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-left text-[11px] font-semibold shadow-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 whitespace-nowrap ${
                isActive
                  ? 'z-10 border-emerald-500 bg-emerald-600 text-white'
                  : isNight
                    ? 'border-slate-700 bg-slate-900/95 text-slate-100 hover:border-sky-400 hover:bg-slate-800'
                    : 'border-slate-200 bg-white/95 text-slate-800 hover:border-emerald-400 hover:bg-emerald-50'
              }`}
              style={{ opacity: 0 }}
              title={`คลิกเพื่อซูมดู ${loc.nameTh}`}
            >
              <span
                className="inline-block h-2 w-2 shrink-0 rounded-sm"
                style={{ backgroundColor: isActive ? '#ffffff' : loc.accentHex }}
                aria-hidden="true"
              />
              <span>{loc.nameTh}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
