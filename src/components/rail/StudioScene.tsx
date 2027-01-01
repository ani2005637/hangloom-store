"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useStore } from "@/store/useStore";
import { GarmentRail } from "./GarmentRail";

function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const { camera, size } = useThree();
  const activePieceId = useStore((s) => s.activePieceId);

  useFrame((state) => {
    const aspect = size.width / Math.max(1, size.height);
    const isPiece = activePieceId !== null;
    // Frame hero rail OR pull closer & lift slightly for Piece View
    // On narrow mobile, zoom closer so 1 garment is hero-sized with next garment peeking at edge
    const targetZ = isPiece
      ? aspect < 0.65
        ? 6.3
        : aspect < 1.05
          ? 5.6
          : 4.95
      : aspect < 0.65
        ? 5.95
        : aspect < 0.85
          ? 5.9
          : aspect < 1.05
            ? 7.2
            : aspect < 1.38
              ? 6.1
              : 5.45;
    const targetY = isPiece
      ? aspect < 0.65
        ? 0.08
        : 0.14
      : aspect < 0.65
        ? 0.48
        : 0.06;
    const lookY = isPiece
      ? aspect < 0.65
        ? -0.34
        : 0.04
      : aspect < 0.65
        ? 0.36
        : 0.04;

    const px = reducedMotion ? 0 : state.pointer.x * (isPiece ? 0.1 : 0.18);
    const py = reducedMotion ? 0 : state.pointer.y * (isPiece ? 0.04 : 0.06);

    camera.position.x += (px - camera.position.x) * 0.12;
    camera.position.y += (targetY + py - camera.position.y) * 0.12;
    camera.position.z += (targetZ - camera.position.z) * 0.12;
    camera.lookAt(0, lookY, 0);
  });

  return null;
}

interface StudioSceneProps {
  onWebGLUnavailable: () => void;
}

export function StudioScene({ onWebGLUnavailable }: StudioSceneProps) {
  const clearActive = useStore((s) => s.clearActive);
  const theme = useStore((s) => s.theme);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.08, 5.2], fov: 36, near: 0.1, far: 40 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      onPointerMissed={() => clearActive()}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onWebGLUnavailable();
        });
      }}
      className="h-full w-full"
    >
      <CameraRig reducedMotion={reducedMotion} />

      {/* One soft studio key light + subtle ambient bounce */}
      <ambientLight intensity={0.48} color="#f8f8f5" />
      <directionalLight
        position={[3.8, 5.6, 4.4]}
        intensity={1.55}
        color="#fffbf2"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-camera-left={-4.8}
        shadow-camera-right={4.8}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-3.5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />
      <directionalLight position={[-4.2, 2.2, -2.6]} intensity={0.55} color="#eef1f6" />

      {/* Zero-network procedural studio softbox reflections for bright brushed chrome rail & hooks */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.6}
          position={[0, 6, 4]}
          rotation={[Math.PI / 2.6, 0, 0]}
          scale={[14, 6, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="rect"
          intensity={2.0}
          position={[0, 0, 7]}
          rotation={[0, Math.PI, 0]}
          scale={[18, 8, 1]}
          color="#f5f5f2"
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          position={[0, -5, 2]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[18, 10, 1]}
          color="#dededa"
        />
        <Lightformer
          form="rect"
          intensity={theme === "dark" ? 2.2 : 1.6}
          position={[-6, 2, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[8, 6, 1]}
          color={theme === "dark" ? "#c4b5fd" : "#f2f4f8"}
        />
        <Lightformer
          form="rect"
          intensity={1.7}
          position={[6, 2, 2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[8, 6, 1]}
          color="#fdf8ee"
        />
      </Environment>

      <Suspense fallback={null}>
        <GarmentRail reducedMotion={reducedMotion} />
      </Suspense>

      {/* Soft garment-silhouette contact shadow anchored on the studio floor beneath the rail */}
      <ContactShadows
        position={[0, -1.16, 0]}
        opacity={theme === "dark" ? 0.55 : 0.3}
        scale={12}
        blur={2.8}
        far={4.0}
        resolution={512}
        color={theme === "dark" ? "#030205" : "#181817"}
      />
    </Canvas>
  );
}
