import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  useGLTF,
  Environment,
  Lightformer,
  ContactShadows,
  PerformanceMonitor,
  useProgress,
} from '@react-three/drei';
import * as THREE from 'three';

/**
 * Interactive 3D sneaker stage.
 *
 * Model: "Materials Variants Shoe" © 2021 Shopify, CC BY 4.0
 * (Khronos glTF Sample Assets). Re-encoded for the web with gltf-transform
 * (meshopt geometry + 1024px WebP textures): 7.8 MB → 0.56 MB.
 * It ships three colourways via KHR_materials_variants, which we switch live.
 */
export const MODEL_URL = '/models/flow-shoe.glb';
useGLTF.preload(MODEL_URL);

const damp = THREE.MathUtils.damp;
const TAU = Math.PI * 2;
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* -------------------------------------------------------------------------- */
/*                                  The shoe                                  */
/* -------------------------------------------------------------------------- */

function Shoe({ variant, accent, scrollProgress, pointer, drag, reduced, onReady }) {
  const gltf = useGLTF(MODEL_URL);
  const { scene, parser } = gltf;
  const outer = useRef(); // position / scale / float
  const spinner = useRef(); // y-rotation (auto + drag + spin)
  const tilt = useRef(); // pointer tilt
  const hovered = useRef(false);
  const autoAngle = useRef(0);
  const spin = useRef({ from: 0, to: 0, start: -1, value: 0, swapped: true, pending: null });
  const { viewport, size } = useThree();

  // Model is ~0.3 units long: centre it and scale it into a friendlier range.
  const { offset, baseScale } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    return { offset: center.multiplyScalar(-1), baseScale: 3.5 / size.x };
  }, [scene]);

  // Variant names + per-mesh material mappings from KHR_materials_variants.
  const variantNames = useMemo(
    () => gltf.userData?.gltfExtensions?.KHR_materials_variants?.variants?.map((v) => v.name) || [],
    [gltf]
  );

  const applyVariant = useCallback(
    async (name) => {
      const index = variantNames.findIndex((n) => n.toLowerCase() === String(name).toLowerCase());
      if (index < 0) return;
      const jobs = [];
      scene.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.castShadow = true;
        const ext = obj.userData?.gltfExtensions?.KHR_materials_variants;
        if (!ext) return;
        if (!obj.userData.originalMaterial) obj.userData.originalMaterial = obj.material;
        const mapping = ext.mappings.find((m) => m.variants.includes(index));
        jobs.push(
          (mapping ? parser.getDependency('material', mapping.material) : Promise.resolve(obj.userData.originalMaterial)).then(
            (material) => {
              obj.material = material;
              parser.assignFinalMaterial(obj);
            }
          )
        );
      });
      await Promise.all(jobs);
    },
    [scene, parser, variantNames]
  );

  // Initial variant (no spin), then announce readiness.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      applyVariant(variant).then(() => onReady?.());
      return;
    }
    // Subsequent changes: queue a full turn and swap the material mid-turn.
    const s = spin.current;
    s.from = s.value;
    s.to = Math.round(s.value / TAU) * TAU + TAU;
    s.start = -1;
    s.swapped = false;
    s.pending = variant;
    if (reduced) {
      // No spin for reduced motion — swap immediately.
      s.value = s.to;
      s.swapped = true;
      applyVariant(variant);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  // Responsive framing. On portrait screens the hero headline is top-aligned
  // (see Hero.jsx), so we place the shoe in the gap between its two lines,
  // computed from the same CSS clamp() values the headline uses.
  const portrait = size.width < size.height;
  const fit = portrait ? Math.min(viewport.width / 4.2, viewport.height / 8.5) : Math.min(0.9, viewport.width / 6.9);
  // Landscape: lifted slightly so the sole clears the second headline line.
  let baseY = 0.2;
  if (portrait) {
    const clamp = (min, v, max) => Math.min(max, Math.max(min, v));
    const lineH = clamp(68, size.width * 0.125, 200) * 0.82; // text-[clamp(4.25rem,12.5vw,12.5rem)] leading-[0.82]
    const gap = clamp(80, size.height * 0.2, 240); // h-[clamp(5rem,20vh,15rem)]
    // nav height + pt-[6.5rem] + first line + half gap, minus a cap-height correction
    const gapCenterPx = 72 + 104 + lineH * 0.8 + gap / 2;
    baseY = (size.height / 2 - gapCenterPx) * (viewport.height / size.height);
  }

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const t = state.clock.elapsedTime;
    const scroll = scrollProgress ? scrollProgress.get() : 0;
    const p = pointer.current;
    const d = drag.current;

    // ----- variant spin -----
    const s = spin.current;
    let pulse = 0;
    if (s.value !== s.to) {
      if (s.start < 0) s.start = t;
      const k = Math.min(1, (t - s.start) / 1.15);
      s.value = s.from + (s.to - s.from) * easeInOutCubic(k);
      pulse = Math.sin(Math.PI * k);
      if (!s.swapped && k >= 0.42) {
        s.swapped = true;
        applyVariant(s.pending);
      }
      if (k >= 1) s.value = s.to;
    }

    // ----- drag inertia -----
    if (!d.dragging) {
      d.rotation += d.velocity * dt;
      d.velocity *= Math.pow(0.04, dt); // smooth exponential decay
    }

    // ----- idle rotation -----
    const idleSpeed = reduced ? 0 : hovered.current ? 0.12 : 0.28;
    if (!d.dragging) autoAngle.current += dt * idleSpeed;

    // Oscillate around a 3/4 view instead of spinning endlessly — keeps the
    // shoe readable as a product while still feeling alive.
    const idle = reduced ? 0 : Math.sin(autoAngle.current) * 0.55;
    const targetY = -0.55 + idle + d.rotation + s.value + scroll * Math.PI * 0.7;
    if (spinner.current) spinner.current.rotation.y = damp(spinner.current.rotation.y, targetY, 5, dt);

    // ----- pointer tilt -----
    if (tilt.current) {
      const tx = reduced ? 0 : p.y * 0.16;
      const tz = reduced ? 0 : -p.x * 0.1;
      tilt.current.rotation.x = damp(tilt.current.rotation.x, 0.08 + tx, 3.5, dt);
      tilt.current.rotation.z = damp(tilt.current.rotation.z, 0.14 + tz, 3.5, dt);
    }

    // ----- float, parallax, scale -----
    if (outer.current) {
      const bob = reduced ? 0 : Math.sin(t * 1.15) * 0.1 + Math.sin(t * 0.55) * 0.04;
      const lift = hovered.current ? 0.12 : 0;
      outer.current.position.y = damp(outer.current.position.y, baseY + bob + lift - scroll * 1.6, 4, dt);
      outer.current.position.x = damp(outer.current.position.x, reduced ? 0 : p.x * 0.22, 3, dt);
      const target = fit * (hovered.current ? 1.05 : 1) * (1 - scroll * 0.18) * (1 - pulse * 0.08);
      const sc = damp(outer.current.scale.x, target, 5, dt);
      outer.current.scale.setScalar(sc);
    }
  });

  return (
    <group ref={outer}>
      <group ref={tilt}>
        <group
          ref={spinner}
          onPointerOver={(e) => {
            e.stopPropagation();
            hovered.current = true;
            document.body.style.cursor = 'grab';
          }}
          onPointerOut={() => {
            hovered.current = false;
            document.body.style.cursor = '';
          }}
        >
          <group scale={baseScale}>
            <primitive object={scene} position={offset} />
          </group>
        </group>
      </group>
      <RimLight accent={accent} />
    </group>
  );
}

/** Accent-coloured rim light that eases toward the active colourway's hue. */
function RimLight({ accent }) {
  const ref = useRef();
  const target = useMemo(() => new THREE.Color(accent), [accent]);
  useFrame((_, dt) => {
    if (ref.current) ref.current.color.lerp(target, Math.min(1, dt * 3));
  });
  return <directionalLight ref={ref} position={[-4, 2.5, -5]} intensity={5.5} color={accent} />;
}

/** Cheap soft shadow used on low-power devices instead of ContactShadows. */
function BlobShadow() {
  const texture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(0,0,0,0.55)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    return tex;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -1.25, 0]} scale={[4.2, 1.4, 1]}>
      <planeGeometry />
      <meshBasicMaterial map={texture} transparent depthWrite={false} />
    </mesh>
  );
}

function Studio({ quality }) {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 6, 4]} intensity={2.2} />
      <Environment resolution={quality === 'low' ? 128 : 256} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer form="rect" intensity={4} position={[0, 5, -9]} scale={[10, 10, 1]} />
          {[2, 0, 2, 0, 2, 0, 2, 0].map((x, i) => (
            <Lightformer key={i} form="circle" intensity={3} rotation={[Math.PI / 2, 0, 0]} position={[x, 4, i * 4]} scale={[4, 1, 1]} />
          ))}
          <Lightformer form="rect" intensity={2} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={[50, 2, 1]} />
          <Lightformer form="rect" intensity={2} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={[50, 2, 1]} />
        </group>
      </Environment>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Stage                                     */
/* -------------------------------------------------------------------------- */

/**
 * @param {object}   props
 * @param {string}   props.variant        'midnight' | 'beach' | 'street'
 * @param {string}   props.accent         hex colour for the rim light
 * @param {boolean}  props.active         render loop on/off (off when hero is off-screen)
 * @param {MotionValue} props.scrollProgress 0..1 progress of the hero scroll
 * @param {boolean}  props.reduced        prefers-reduced-motion
 * @param {'high'|'low'} props.quality
 * @param {Function} props.onReady        called once the model and first colourway are ready
 * @param {Function} props.onInteract     called on first drag
 * @param {Function} props.onProgress     loading progress 0..100
 */
export default function ShoeStage({
  variant = 'midnight',
  accent = '#2F7BFF',
  active = true,
  scrollProgress,
  reduced = false,
  quality = 'high',
  onReady,
  onInteract,
  onProgress,
}) {
  const { progress } = useProgress();
  useEffect(() => {
    onProgress?.(Math.round(progress));
  }, [progress, onProgress]);

  const wrapper = useRef(null);
  const pointer = useRef({ x: 0, y: 0 });
  const drag = useRef({ dragging: false, rotation: 0, velocity: 0, lastX: 0, lastT: 0 });
  const [dpr, setDpr] = useState(quality === 'low' ? 1.25 : 1.75);
  const interacted = useRef(false);

  // Normalised pointer position for the mouse-follow tilt (window-level so
  // overlaid text/CTAs don't interrupt it).
  useEffect(() => {
    if (!active || reduced) return undefined;
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [active, reduced]);

  // Drag-to-rotate with inertia. `touch-action: pan-y` keeps vertical page
  // scrolling working on touch screens while horizontal drags rotate the shoe.
  const onPointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const d = drag.current;
    d.dragging = true;
    d.lastX = e.clientX;
    d.lastT = performance.now();
    d.velocity = 0;
    wrapper.current?.setPointerCapture?.(e.pointerId);
    document.body.style.cursor = 'grabbing';
    if (!interacted.current) {
      interacted.current = true;
      onInteract?.();
    }
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d.dragging) return;
    const now = performance.now();
    const dx = e.clientX - d.lastX;
    const dt = Math.max(1, now - d.lastT) / 1000;
    const delta = dx * 0.0095;
    d.rotation += delta;
    d.velocity = delta / dt;
    d.lastX = e.clientX;
    d.lastT = now;
  };
  const endDrag = (e) => {
    const d = drag.current;
    if (!d.dragging) return;
    d.dragging = false;
    d.velocity = THREE.MathUtils.clamp(d.velocity, -12, 12);
    wrapper.current?.releasePointerCapture?.(e.pointerId);
    document.body.style.cursor = '';
  };

  useEffect(() => () => {
    document.body.style.cursor = '';
  }, []);

  return (
    <div
      ref={wrapper}
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
      style={{ touchAction: 'pan-y' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      aria-hidden="true"
    >
      <Canvas
        frameloop={active ? 'always' : 'never'}
        dpr={[1, dpr]}
        camera={{ position: [0, 0.3, 7.4], fov: 32, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <PerformanceMonitor
          onDecline={() => setDpr(1)}
          onIncline={() => setDpr(quality === 'low' ? 1.5 : 2)}
          flipflops={3}
          onFallback={() => setDpr(1)}
        />
        <Studio quality={quality} />
        <Suspense fallback={null}>
          <Shoe
            variant={variant}
            accent={accent}
            scrollProgress={scrollProgress}
            pointer={pointer}
            drag={drag}
            reduced={reduced}
            onReady={onReady}
          />
        </Suspense>
        {quality === 'low' ? (
          <BlobShadow />
        ) : (
          <ContactShadows position={[0, -1.3, 0]} opacity={0.65} scale={9} blur={2.6} far={3} resolution={256} frames={Infinity} color="#000000" />
        )}
      </Canvas>
    </div>
  );
}
