"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Environment,
  Float,
  OrbitControls,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";

function useWindowFacadeTexture() {
  return useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#1B130E";
    ctx.fillRect(0, 0, 256, 512);

    const cols = 8;
    const rows = 28;
    const cellW = 256 / cols;
    const cellH = 512 / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const lit = (r * 7 + c * 13) % 5 !== 0;
        const warm = (r + c) % 3 === 0;
        ctx.fillStyle = lit
          ? warm
            ? "rgba(229, 201, 138, 0.72)"
            : "rgba(198, 161, 91, 0.35)"
          : "rgba(48, 35, 28, 0.85)";
        ctx.fillRect(
          c * cellW + 3,
          r * cellH + 3,
          cellW - 6,
          cellH - 6
        );
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }, []);
}

function MumbaiSkyline({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  const waterRef = useRef<THREE.Mesh>(null);
  const facadeTex = useWindowFacadeTexture();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y =
        Math.sin(t * 0.14) * 0.18 +
        state.pointer.x * 0.22 +
        scrollProgress.current * 0.35;
      groupRef.current.rotation.x = state.pointer.y * 0.06;
    }
    if (waterRef.current) {
      waterRef.current.position.y = -0.14 + Math.sin(t * 1.1) * 0.025;
    }
  });

  const steppedTowers = [
    { pos: [-2.2, 0, -0.4] as [number, number, number], w: 0.9, h: 3.1, d: 0.9 },
    { pos: [1.9, 0, -0.6] as [number, number, number], w: 0.85, h: 2.8, d: 0.85 },
    { pos: [-1.1, 0, 1.1] as [number, number, number], w: 0.75, h: 2.2, d: 0.75 },
    { pos: [2.7, 0, 0.8] as [number, number, number], w: 0.7, h: 1.9, d: 0.7 },
  ];

  return (
    <group ref={groupRef} position={[0, -1.7, 0]}>
      {/* Arabian Sea Animated Water Surface */}
      <mesh
        ref={waterRef}
        position={[0, -0.14, 0.8]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <circleGeometry args={[7.2, 64]} />
        <meshPhysicalMaterial
          color="#162127"
          metalness={0.78}
          roughness={0.18}
          clearcoat={0.9}
          clearcoatRoughness={0.12}
        />
      </mesh>

      {/* Marine Drive Coastal Promenade */}
      <mesh position={[0, -0.02, -0.3]} receiveShadow>
        <cylinderGeometry args={[3.9, 4.15, 0.14, 48]} />
        <meshStandardMaterial color="#30231C" metalness={0.45} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.06, -0.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.72, 3.84, 64]} />
        <meshStandardMaterial
          color="#E5C98A"
          metalness={0.9}
          roughness={0.2}
          emissive="#C6A15B"
          emissiveIntensity={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Hero Centerpiece Stepped Luxury Skyscraper */}
      <Float speed={1.1} rotationIntensity={0} floatIntensity={0.06}>
        <group position={[0.1, 0, -0.1]}>
          {/* Podium */}
          <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.55, 0.7, 1.45]} />
            <meshPhysicalMaterial
              color="#2A1E17"
              metalness={0.5}
              roughness={0.25}
              clearcoat={0.6}
            />
          </mesh>
          {/* Main Glass Shaft */}
          <mesh position={[0, 2.25, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.05, 3.3, 1.05]} />
            <meshPhysicalMaterial
              map={facadeTex ?? undefined}
              emissiveMap={facadeTex ?? undefined}
              emissive="#C6A15B"
              emissiveIntensity={0.35}
              color="#2B2019"
              metalness={0.65}
              roughness={0.18}
              clearcoat={0.9}
            />
          </mesh>
          {/* Crown Setback */}
          <mesh position={[0, 4.15, 0]} castShadow>
            <boxGeometry args={[0.68, 0.65, 0.68]} />
            <meshStandardMaterial
              color="#E5C98A"
              metalness={0.9}
              roughness={0.15}
              emissive="#C6A15B"
              emissiveIntensity={0.25}
            />
          </mesh>
          {/* Architectural Spire */}
          <mesh position={[0, 4.8, 0]}>
            <cylinderGeometry args={[0.025, 0.06, 0.75, 12]} />
            <meshStandardMaterial
              color="#F5EFE5"
              emissive="#E5C98A"
              emissiveIntensity={0.6}
            />
          </mesh>
        </group>
      </Float>

      {/* Cylindrical Oceanfront Signature Tower */}
      <Float speed={1.3} rotationIntensity={0} floatIntensity={0.07}>
        <group position={[1.25, 0, 0.9]}>
          <mesh position={[0, 1.55, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.48, 3.1, 24]} />
            <meshPhysicalMaterial
              map={facadeTex ?? undefined}
              emissiveMap={facadeTex ?? undefined}
              emissive="#E5C98A"
              emissiveIntensity={0.3}
              color="#241913"
              metalness={0.7}
              roughness={0.15}
              clearcoat={0.95}
            />
          </mesh>
          <mesh position={[0, 3.15, 0]}>
            <torusGeometry args={[0.42, 0.04, 12, 32]} />
            <meshStandardMaterial
              color="#E5C98A"
              metalness={0.9}
              emissive="#C6A15B"
              emissiveIntensity={0.35}
            />
          </mesh>
        </group>
      </Float>

      {/* Flanking Stepped Towers */}
      {steppedTowers.map((t, i) => (
        <group key={i} position={t.pos}>
          <mesh position={[0, t.h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[t.w, t.h, t.d]} />
            <meshPhysicalMaterial
              map={facadeTex ?? undefined}
              emissiveMap={facadeTex ?? undefined}
              emissive="#C6A15B"
              emissiveIntensity={0.26}
              color="#271B14"
              metalness={0.6}
              roughness={0.22}
              clearcoat={0.8}
            />
          </mesh>
          <mesh position={[0, t.h + 0.04, 0]}>
            <boxGeometry args={[t.w + 0.06, 0.07, t.d + 0.06]} />
            <meshStandardMaterial
              color="#E5C98A"
              metalness={0.9}
              roughness={0.18}
            />
          </mesh>
        </group>
      ))}

      {/* Bandra-Worli Sea Link Inspired Cable Bridge Silhouette */}
      <group position={[-0.6, 0.25, -2.9]} rotation={[0, 0.25, 0]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[4.8, 0.06, 0.16]} />
          <meshStandardMaterial color="#C6A15B" metalness={0.8} roughness={0.25} />
        </mesh>
        {[-1.1, 1.1].map((px, idx) => (
          <mesh key={idx} position={[px, 0.55, 0]}>
            <coneGeometry args={[0.14, 1.25, 4]} />
            <meshStandardMaterial
              color="#E5C98A"
              emissive="#C6A15B"
              emissiveIntensity={0.35}
              metalness={0.85}
            />
          </mesh>
        ))}
      </group>

      <Sparkles
        count={55}
        scale={[7.5, 5.5, 7.5]}
        position={[0, 2.4, 0]}
        size={1.7}
        speed={0.25}
        color="#E5C98A"
      />
    </group>
  );
}

export function LuxuryTowersScene() {
  const scrollProgress = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, window.innerHeight);
      scrollProgress.current = Math.min(1.5, window.scrollY / max);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative h-full w-full min-h-[380px]">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [5.9, 3.8, 7.5], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
        resize={{ scroll: false, debounce: { scroll: 50, resize: 0 } }}
      >
        <ambientLight intensity={0.45} color="#F5EFE5" />
        <directionalLight
          position={[7, 8, 5]}
          intensity={1.7}
          color="#E5C98A"
          castShadow
        />
        <pointLight position={[-5, 3, -3]} intensity={1.0} color="#C6A15B" />
        <MumbaiSkyline scrollProgress={scrollProgress} />
        <Environment preset="sunset" />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 4.2}
          maxPolarAngle={Math.PI / 2.2}
        />
      </Canvas>
      <div className="pointer-events-none absolute bottom-3 right-4 rounded-full border border-gold/30 bg-espresso/80 px-3.5 py-1 text-[11px] tracking-wider text-soft-gold uppercase backdrop-blur-md">
        Interactive 3D Skyline • Drag to Orbit
      </div>
    </div>
  );
}
