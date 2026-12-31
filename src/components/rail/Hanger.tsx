"use client";

import { useMemo } from "react";
import * as THREE from "three";

interface HangerProps {
  variant?: "standard" | "clip";
  width?: number;
}

/**
 * Slim matte-black studio hanger with brushed chrome hook.
 * Local origin (0, 0, 0) sits exactly at the center of the rail bar
 * so pendulum swinging pivots naturally around the metal rail.
 */
export function Hanger({ variant = "standard", width = 0.62 }: HangerProps) {
  const hookCurve = useMemo(() => {
    const pts = [
      new THREE.Vector3(0, -0.145, 0),
      new THREE.Vector3(0, -0.075, 0),
      new THREE.Vector3(0.036, -0.03, 0),
      new THREE.Vector3(0.038, 0.022, 0),
      new THREE.Vector3(0.0, 0.052, 0),
      new THREE.Vector3(-0.042, 0.026, 0),
      new THREE.Vector3(-0.04, -0.015, 0),
    ];
    return new THREE.CatmullRomCurve3(pts);
  }, []);

  const shoulderCurve = useMemo(() => {
    const half = width * 0.5;
    const pts = [
      new THREE.Vector3(-half, -0.32, 0),
      new THREE.Vector3(-half * 0.72, -0.245, 0.01),
      new THREE.Vector3(-half * 0.25, -0.175, 0.008),
      new THREE.Vector3(0, -0.145, 0),
      new THREE.Vector3(half * 0.25, -0.175, 0.008),
      new THREE.Vector3(half * 0.72, -0.245, 0.01),
      new THREE.Vector3(half, -0.32, 0),
    ];
    return new THREE.CatmullRomCurve3(pts);
  }, [width]);

  const hookGeo = useMemo(() => new THREE.TubeGeometry(hookCurve, 28, 0.0065, 10, false), [hookCurve]);
  const shoulderGeo = useMemo(
    () => new THREE.TubeGeometry(shoulderCurve, 28, 0.014, 10, false),
    [shoulderCurve]
  );

  return (
    <group>
      {/* Brushed chrome hook wrapping over rail */}
      <mesh geometry={hookGeo} castShadow>
        <meshStandardMaterial color="#cfd1d4" metalness={0.92} roughness={0.22} />
      </mesh>
      {/* Hook collar */}
      <mesh position={[0, -0.145, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.02, 0.032, 12]} />
        <meshStandardMaterial color="#181818" roughness={0.45} metalness={0.15} />
      </mesh>

      {variant === "standard" ? (
        <>
          <mesh geometry={shoulderGeo} castShadow>
            <meshStandardMaterial color="#181819" roughness={0.42} metalness={0.12} />
          </mesh>
          {/* Thin cross-bar */}
          <mesh position={[0, -0.305, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.0055, 0.0055, width * 0.88, 10]} />
            <meshStandardMaterial color="#252527" roughness={0.5} metalness={0.2} />
          </mesh>
        </>
      ) : (
        <group>
          {/* Clip hanger crossbar for trousers */}
          <mesh position={[0, -0.185, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.012, 0.012, width * 0.86, 12]} />
            <meshStandardMaterial color="#181819" roughness={0.42} metalness={0.15} />
          </mesh>
          {/* Short vertical drop */}
          <mesh position={[0, -0.165, 0]} castShadow>
            <cylinderGeometry args={[0.0065, 0.0065, 0.04, 10]} />
            <meshStandardMaterial color="#cfd1d4" metalness={0.92} roughness={0.22} />
          </mesh>
          {/* Twin brushed-steel waistband clips */}
          {[-width * 0.34, width * 0.34].map((x) => (
            <group key={x} position={[x, -0.225, 0]}>
              <mesh position={[0, 0.02, 0]} castShadow>
                <boxGeometry args={[0.036, 0.068, 0.034]} />
                <meshStandardMaterial color="#d2d4d8" metalness={0.9} roughness={0.24} />
              </mesh>
              <mesh position={[0, -0.022, 0.022]} castShadow>
                <boxGeometry args={[0.042, 0.048, 0.014]} />
                <meshStandardMaterial color="#1b1b1c" roughness={0.5} metalness={0.1} />
              </mesh>
              <mesh position={[0, -0.022, -0.022]} castShadow>
                <boxGeometry args={[0.042, 0.048, 0.014]} />
                <meshStandardMaterial color="#1b1b1c" roughness={0.5} metalness={0.1} />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
}
