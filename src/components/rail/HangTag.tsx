"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { COLLECTION_LABEL, formatPrice } from "@/lib/config";
import type { Product } from "@/data/products";

interface HangTagProps {
  product: Product;
  visible: boolean;
  anchorPosition: [number, number, number];
  parentVelocityRef: React.RefObject<{ vx: number; vz: number }>;
  reducedMotion: boolean;
}

function buildTagTexture(product: Product): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 420;
  const ctx = canvas.getContext("2d")!;

  // Matte warm off-white cardstock
  ctx.fillStyle = "#f4f2ec";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Hairline frame
  ctx.strokeStyle = "rgba(20,20,19,0.22)";
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

  // Punched eyelet ring at top
  ctx.beginPath();
  ctx.arc(canvas.width / 2, 46, 12, 0, Math.PI * 2);
  ctx.fillStyle = "#2b2b29";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(canvas.width / 2, 46, 7, 0, Math.PI * 2);
  ctx.fillStyle = "#e5e5e1";
  ctx.fill();

  // Neutral minimal metadata (zero brand names or logos)
  ctx.fillStyle = "#595955";
  ctx.font = "600 16px ui-monospace, SFMono-Regular, monospace";
  ctx.textAlign = "center";
  ctx.fillText(COLLECTION_LABEL, canvas.width / 2, 108);

  ctx.strokeStyle = "rgba(20,20,19,0.14)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(36, 128);
  ctx.lineTo(canvas.width - 36, 128);
  ctx.stroke();

  // Price in INR
  ctx.fillStyle = "#141413";
  ctx.font = "700 38px sans-serif";
  ctx.fillText(formatPrice(product.price), canvas.width / 2, 198);

  ctx.fillStyle = "#595955";
  ctx.font = "500 14px ui-monospace, SFMono-Regular, monospace";
  ctx.fillText("EST. INR", canvas.width / 2, 224);

  // Short fabric line
  const shortFabric = product.fabricLine.split(" ").slice(0, 3).join(" ").toUpperCase();
  ctx.fillStyle = "#141413";
  ctx.font = "600 15px ui-monospace, SFMono-Regular, monospace";
  ctx.fillText(shortFabric, canvas.width / 2, 274);

  // Minimal decorative barcode stripes (purely visual, no company ID)
  let x = 52;
  const pattern = [4, 2, 6, 3, 2, 5, 2, 4, 7, 2, 3, 5, 2, 4, 2, 6, 3, 2, 4, 3, 5];
  ctx.fillStyle = "#141413";
  for (let i = 0; i < pattern.length; i++) {
    const w = pattern[i];
    if (i % 2 === 0) ctx.fillRect(x, 318, w, 54);
    x += w + 3;
    if (x > canvas.width - 52) break;
  }

  ctx.fillStyle = "#595955";
  ctx.font = "500 13px ui-monospace, SFMono-Regular, monospace";
  const statusLine = product.photoReady
    ? `${product.section.toUpperCase()} · ${String(product.sectionOrder + 1).padStart(2, "0")} / 12`
    : "PHOTO SOON";
  ctx.fillText(statusLine, canvas.width / 2, 392);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Small paper hang tag on a fine cord swinging gently beside the active garment.
 */
export function HangTag({
  product,
  visible,
  anchorPosition,
  parentVelocityRef,
  reducedMotion,
}: HangTagProps) {
  const pivotRef = useRef<THREE.Group>(null);
  const tagMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const cordMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const springRef = useRef({ angle: 0.08, vel: 0, opacity: 0 });

  const texture = useMemo(() => buildTagTexture(product), [product]);
  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  // Cord rising from tag eyelet to attachment anchor on the garment shoulder
  const cordGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.055, -0.075, 0.012),
      new THREE.Vector3(0.09, -0.175, 0.004),
    ]);
    return new THREE.TubeGeometry(curve, 14, 0.0042, 8, false);
  }, []);

  useEffect(() => {
    return () => {
      cordGeo.dispose();
    };
  }, [cordGeo]);

  useEffect(() => {
    if (visible && !reducedMotion) {
      springRef.current.vel += 1.6;
    }
  }, [visible, product.id, reducedMotion]);

  useFrame((state, rawDelta) => {
    const pivot = pivotRef.current;
    if (!pivot) return;
    const dt = Math.min(rawDelta, 0.05);
    const s = springRef.current;

    const targetOpacity = visible ? 1 : 0;
    s.opacity += (targetOpacity - s.opacity) * Math.min(1, dt * 8);

    if (tagMatRef.current) tagMatRef.current.opacity = s.opacity;
    if (cordMatRef.current) cordMatRef.current.opacity = s.opacity * 0.85;
    pivot.visible = s.opacity > 0.02;

    if (!pivot.visible) return;

    if (reducedMotion) {
      pivot.rotation.set(0, -0.14, 0.06);
      return;
    }

    const vx = parentVelocityRef.current?.vx ?? 0;
    const idleSway = Math.sin(state.clock.elapsedTime * 1.85 + 0.6) * 0.075;
    const targetAngle = Math.max(-0.35, Math.min(0.35, 0.05 + idleSway - vx * 0.06));
    const force = (targetAngle - s.angle) * 32 - s.vel * 3.8;
    s.vel += force * dt;
    s.angle += s.vel * dt;

    pivot.rotation.set(0, -0.14 + Math.sin(state.clock.elapsedTime * 1.1) * 0.08, s.angle);
  });

  return (
    <group ref={pivotRef} position={anchorPosition} visible={false}>
      {/* Fine dark cotton string */}
      <mesh geometry={cordGeo}>
        <meshBasicMaterial ref={cordMatRef} color="#1f1f1d" transparent opacity={0} toneMapped={false} />
      </mesh>
      {/* Off-white cardstock tag */}
      <mesh position={[0.09, -0.335, 0.004]}>
        <planeGeometry args={[0.205, 0.335]} />
        <meshBasicMaterial
          ref={tagMatRef}
          map={texture}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
