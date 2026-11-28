"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Environment, OrbitControls, Sparkles } from "@react-three/drei";
import * as THREE from "three";

interface TowerSpec {
  position: [number, number, number];
  size: [number, number, number];
  goldTrim: boolean;
}

function ArchitecturalSkyline() {
  const groupRef = useRef<THREE.Group>(null);

  const towers = useMemo<TowerSpec[]>(
    () => [
      { position: [-2.6, 1.1, -1.2], size: [0.85, 2.2, 0.85], goldTrim: false },
      { position: [-1.4, 1.8, -0.4], size: [0.95, 3.6, 0.95], goldTrim: true },
      { position: [0.0, 2.35, 0.2], size: [1.1, 4.7, 1.1], goldTrim: true },
      { position: [1.45, 1.65, -0.5], size: [0.9, 3.3, 0.9], goldTrim: true },
      { position: [2.7, 1.0, -1.3], size: [0.8, 2.0, 0.8], goldTrim: false },
      { position: [-0.7, 0.9, 1.3], size: [0.75, 1.8, 0.75], goldTrim: false },
      { position: [0.8, 1.15, 1.2], size: [0.8, 2.3, 0.8], goldTrim: true },
    ],
    []
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y = Math.sin(t * 0.18) * 0.22 + state.pointer.x * 0.18;
    groupRef.current.rotation.x = state.pointer.y * 0.05;
  });

  return (
    <group ref={groupRef} position={[0, -1.85, 0]}>
      {/* Base plinth */}
      <mesh position={[0, -0.08, 0]} receiveShadow>
        <cylinderGeometry args={[4.4, 4.7, 0.16, 48]} />
        <meshStandardMaterial color="#E3EFEA" metalness={0.2} roughness={0.35} />
      </mesh>

      {/* Marine Green architectural ring */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.9, 4.02, 64]} />
        <meshStandardMaterial
          color="#0D5C4D"
          metalness={0.65}
          roughness={0.22}
          side={THREE.DoubleSide}
        />
      </mesh>

      {towers.map((tower, idx) => (
        <Float
          key={idx}
          speed={1.2}
          rotationIntensity={0}
          floatIntensity={0.08}
        >
          <group position={tower.position}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={tower.size} />
              <meshPhysicalMaterial
                color="#F8FBFA"
                metalness={0.18}
                roughness={0.18}
                clearcoat={0.8}
                clearcoatRoughness={0.12}
              />
            </mesh>
            {tower.goldTrim && (
              <mesh position={[0, tower.size[1] / 2 + 0.03, 0]}>
                <boxGeometry args={[tower.size[0] + 0.05, 0.06, tower.size[2] + 0.05]} />
                <meshStandardMaterial
                  color="#0D5C4D"
                  metalness={0.7}
                  roughness={0.2}
                  emissive="#14846E"
                  emissiveIntensity={0.25}
                />
              </mesh>
            )}
          </group>
        </Float>
      ))}

      <Sparkles
        count={45}
        scale={[7, 5, 7]}
        position={[0, 2.2, 0]}
        size={1.6}
        speed={0.25}
        color="#0D5C4D"
      />
    </group>
  );
}

export function LuxuryTowersScene() {
  return (
    <div className="relative h-full w-full min-h-[380px]">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [6.2, 4.1, 7.8], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
        resize={{ scroll: false, debounce: { scroll: 50, resize: 0 } }}
      >
        <ambientLight intensity={0.45} color="#F5EFE5" />
        <directionalLight
          position={[6, 8, 5]}
          intensity={1.6}
          color="#E5C98A"
          castShadow
        />
        <pointLight position={[-4, 3, -3]} intensity={0.9} color="#C6A15B" />
        <ArchitecturalSkyline />
        <Environment preset="city" />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 2.2}
        />
      </Canvas>
      <div className="pointer-events-none absolute bottom-3 right-4 rounded-full border border-gold/25 bg-espresso/75 px-3 py-1 text-[11px] tracking-wider text-beige uppercase backdrop-blur-md">
        Interactive 3D • Drag to Orbit
      </div>
    </div>
  );
}
