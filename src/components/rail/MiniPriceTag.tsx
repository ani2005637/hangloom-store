"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { formatPrice } from "@/lib/config";
import type { Product } from "@/data/products";

interface MiniPriceTagProps {
  product: Product;
  position: [number, number, number];
  opacityRef: React.RefObject<number>;
  pieceMode: boolean;
  parentVelocityRef: React.RefObject<{ vx: number; vz: number }>;
  reducedMotion: boolean;
}

function buildMiniTagTexture(product: Product): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;

  const onSale =
    typeof product.compareAtPrice === "number" &&
    product.compareAtPrice > product.price;

  // Rounded dark charcoal boutique tag with crisp orange accent strip
  const r = 20;
  ctx.beginPath();
  ctx.moveTo(r, 4);
  ctx.lineTo(canvas.width - r, 4);
  ctx.quadraticCurveTo(canvas.width - 4, 4, canvas.width - 4, r);
  ctx.lineTo(canvas.width - 4, canvas.height - r);
  ctx.quadraticCurveTo(canvas.width - 4, canvas.height - 4, canvas.width - r, canvas.height - 4);
  ctx.lineTo(r, canvas.height - 4);
  ctx.quadraticCurveTo(4, canvas.height - 4, 4, canvas.height - r);
  ctx.lineTo(4, r);
  ctx.quadraticCurveTo(4, 4, r, 4);
  ctx.closePath();
  ctx.fillStyle = "#16161c";
  ctx.fill();

  // Subtle crisp border
  ctx.lineWidth = 4;
  ctx.strokeStyle = onSale ? "#ff6a1a" : "rgba(255,255,255,0.28)";
  ctx.stroke();

  // Top orange eyelet dot / accent bar
  ctx.fillStyle = onSale ? "#ff6a1a" : "rgba(255,255,255,0.55)";
  ctx.beginPath();
  ctx.arc(canvas.width / 2, 20, 6, 0, Math.PI * 2);
  ctx.fill();

  // Crisp price text in INR
  ctx.fillStyle = "#f7f7f9";
  ctx.font = onSale
    ? "800 44px ui-monospace, SFMono-Regular, Menlo, sans-serif"
    : "800 48px ui-monospace, SFMono-Regular, Menlo, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(formatPrice(product.price), canvas.width / 2, onSale ? 62 : 74);

  if (onSale) {
    ctx.fillStyle = "#ff853d";
    ctx.font = "800 19px ui-monospace, SFMono-Regular, Menlo, sans-serif";
    ctx.fillText("SALE", canvas.width / 2, 102);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Compact price tag clipped near the hanger neck on every garment on the rail.
 * Hides smoothly during Piece View so the full hanging paper HangTag takes over.
 */
export function MiniPriceTag({
  product,
  position,
  opacityRef,
  pieceMode,
  parentVelocityRef,
  reducedMotion,
}: MiniPriceTagProps) {
  const pivotRef = useRef<THREE.Group>(null);
  const tagMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const cordMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const swingRef = useRef({ angle: 0.04, vel: 0, alpha: 1 });

  const texture = useMemo(() => buildMiniTagTexture(product), [product]);
  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  useFrame((state, rawDelta) => {
    const pivot = pivotRef.current;
    if (!pivot) return;
    const dt = Math.min(rawDelta, 0.05);
    const s = swingRef.current;

    const targetAlpha = pieceMode ? 0 : Math.min(1, opacityRef.current ?? 1);
    s.alpha += (targetAlpha - s.alpha) * Math.min(1, dt * 10);

    if (tagMatRef.current) tagMatRef.current.opacity = s.alpha;
    if (cordMatRef.current) cordMatRef.current.opacity = s.alpha * 0.75;
    pivot.visible = s.alpha > 0.04;
    if (!pivot.visible) return;

    if (reducedMotion) {
      pivot.rotation.z = 0;
      return;
    }

    const vx = parentVelocityRef.current?.vx ?? 0;
    const breeze = Math.sin(state.clock.elapsedTime * 1.6 + product.sectionOrder * 0.9) * 0.035;
    const targetAngle = Math.max(-0.28, Math.min(0.28, -vx * 0.032 + breeze));
    const force = (targetAngle - s.angle) * 32 - s.vel * 4.2;
    s.vel += force * dt;
    s.angle += s.vel * dt;
    pivot.rotation.z = s.angle;
  });

  return (
    <group ref={pivotRef} position={position}>
      {/* Short fine string from hanger hook down to tag */}
      <mesh position={[0, -0.04, 0]}>
        <cylinderGeometry args={[0.003, 0.003, 0.08, 6]} />
        <meshBasicMaterial
          ref={cordMatRef}
          color="#d4d4dc"
          transparent
          opacity={0.75}
          toneMapped={false}
        />
      </mesh>
      {/* Compact hanger price tag */}
      <mesh position={[0, -0.145, 0.01]}>
        <planeGeometry args={[0.29, 0.145]} />
        <meshBasicMaterial
          ref={tagMatRef}
          map={texture}
          transparent
          side={THREE.DoubleSide}
          alphaTest={0.05}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
