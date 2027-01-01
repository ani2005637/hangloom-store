"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import cutoutsData from "@/data/garmentCutouts.json";

const CUTOUT_MAP = cutoutsData as Record<
  string,
  { id: string; path: string; width: number; height: number; aspect: number; hookX: number; hookY: number }
>;

interface SharedPlaneProps {
  texture: THREE.Texture;
  aspect: number;
  hookX: number;
  hookY: number;
  targetHeight: number;
  velocityRef: React.RefObject<{ vx: number; vz: number }>;
  opacityRef: React.RefObject<number>;
  reducedMotion: boolean;
  index: number;
  alphaCutout: boolean;
}

const SEG_X = 24;
const SEG_Y = 32;
const CURVE_DEPTH = 0.095;

function CurvedGarmentPlane({
  texture,
  aspect,
  hookX,
  hookY,
  targetHeight,
  velocityRef,
  opacityRef,
  reducedMotion,
  index,
  alphaCutout,
}: SharedPlaneProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
  }, [texture]);

  const width = targetHeight * aspect;

  const { geometry, basePositions } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(width, targetHeight, SEG_X, SEG_Y);
    const offsetX = (0.5 - hookX) * width;
    const offsetY = -(0.5 - hookY) * targetHeight;
    geo.translate(offsetX, offsetY, 0);

    const pos = geo.attributes.position as THREE.BufferAttribute;
    const base = new Float32Array(pos.array.length);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const nx = Math.max(-1, Math.min(1, x / (width * 0.5)));
      const ny = Math.max(0, Math.min(1, -y / targetHeight));

      const dropMask = Math.min(1, Math.max(0, (ny - 0.14) / 0.36));
      const curveZ = (1 - nx * nx) * CURVE_DEPTH * dropMask;
      const drapeBow = Math.sin(ny * Math.PI) * 0.028 * dropMask;
      const z = curveZ + drapeBow;

      pos.setZ(i, z);
      base[i * 3] = x;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = z;
    }

    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return { geometry: geo, basePositions: base };
  }, [width, targetHeight, hookX, hookY]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const depthMaterial = useMemo(() => {
    return new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: texture,
      alphaTest: 0.45,
    });
  }, [texture]);

  useEffect(() => {
    return () => {
      depthMaterial.dispose();
    };
  }, [depthMaterial]);

  useFrame((state) => {
    const mesh = meshRef.current;
    const mat = matRef.current;
    if (!mesh || !mat) return;

    const op = opacityRef.current ?? 1;
    mat.opacity = op;
    mat.alphaTest = alphaCutout ? (op > 0.85 ? 0.36 : 0.02) : 0.02;
    mat.depthWrite = op > 0.8;
    mesh.visible = op > 0.01;
    mesh.castShadow = op > 0.3;

    if (reducedMotion || !mesh.visible) return;

    const t = state.clock.elapsedTime;
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const vx = velocityRef.current?.vx ?? 0;
    const vz = velocityRef.current?.vz ?? 0;

    const dragX = Math.max(-0.085, Math.min(0.085, -vx * 0.028));
    const dragZ = Math.max(-0.095, Math.min(0.095, -vz * 0.032));

    for (let i = 0; i < pos.count; i++) {
      const bi = i * 3;
      const bx = basePositions[bi];
      const by = basePositions[bi + 1];
      const bz = basePositions[bi + 2];

      const ny = Math.max(0, Math.min(1, -by / targetHeight));
      const flex = Math.pow(Math.max(0, (ny - 0.16) / 0.84), 1.65);

      const waveA = Math.sin(t * 1.45 + index * 1.3 + bx * 2.6 + ny * 3.1) * 0.011;
      const waveB = Math.cos(t * 0.95 + index * 0.9 - bx * 1.8 + ny * 2.2) * 0.006;

      arr[bi] = bx + dragX * flex;
      arr[bi + 1] = by;
      arr[bi + 2] = bz + (waveA + waveB) * flex + dragZ * flex;
    }

    pos.needsUpdate = true;
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      castShadow
      customDepthMaterial={depthMaterial}
      frustumCulled={false}
    >
      <meshBasicMaterial
        ref={matRef}
        map={texture}
        transparent
        alphaTest={alphaCutout ? 0.36 : 0.02}
        depthWrite
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
}

interface RealCutoutProps {
  cutoutKey: string;
  overrideImagePath?: string | null;
  targetHeight: number;
  velocityRef: React.RefObject<{ vx: number; vz: number }>;
  opacityRef: React.RefObject<number>;
  reducedMotion: boolean;
  index: number;
}

function RealCutout({ cutoutKey, overrideImagePath, ...rest }: RealCutoutProps) {
  const meta = CUTOUT_MAP[cutoutKey];
  const texturePath = overrideImagePath || meta.path;
  const texture = useTexture(texturePath);
  return (
    <CurvedGarmentPlane
      texture={texture}
      aspect={meta.aspect}
      hookX={meta.hookX}
      hookY={meta.hookY}
      alphaCutout
      {...rest}
    />
  );
}

/**
 * Clean minimal hanging placeholder card clearly marked "Photo coming soon".
 * Automatically replaced the moment the photo is added to assets/photos/
 * and `node scripts/remove-bg.mjs` is run.
 */
function PlaceholderGarmentCard({
  typeLabel,
  sectionLabel,
  colorHex,
  targetHeight,
  velocityRef,
  opacityRef,
  reducedMotion,
  index,
}: Omit<RealCutoutProps, "cutoutKey"> & {
  typeLabel: string;
  sectionLabel: string;
  colorHex: string;
}) {
  const texture = useMemo(() => {
    const w = 520;
    const h = 760;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, w, h);

    // Silver wire hanger hook curling over the rail bar
    ctx.strokeStyle = "#9da0a6";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(w / 2, 40, 22, Math.PI * 0.9, Math.PI * 2.15);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w / 2, 62);
    ctx.lineTo(w / 2, 102);
    ctx.stroke();

    // Matte black hanger shoulders
    ctx.fillStyle = "#1d1d1f";
    ctx.beginPath();
    ctx.moveTo(w / 2, 92);
    ctx.lineTo(w / 2 - 155, 168);
    ctx.lineTo(w / 2 - 135, 184);
    ctx.lineTo(w / 2, 132);
    ctx.lineTo(w / 2 + 135, 184);
    ctx.lineTo(w / 2 + 155, 168);
    ctx.closePath();
    ctx.fill();

    // Hanging matte studio garment card
    const cardX = 52;
    const cardY = 172;
    const cardW = w - 104;
    const cardH = h - 208;
    const r = 28;

    ctx.beginPath();
    ctx.moveTo(cardX + r, cardY);
    ctx.lineTo(cardX + cardW - r, cardY);
    ctx.quadraticCurveTo(cardX + cardW, cardY, cardX + cardW, cardY + r);
    ctx.lineTo(cardX + cardW, cardY + cardH - r);
    ctx.quadraticCurveTo(cardX + cardW, cardY + cardH, cardX + cardW - r, cardY + cardH);
    ctx.lineTo(cardX + r, cardY + cardH);
    ctx.quadraticCurveTo(cardX, cardY + cardH, cardX, cardY + cardH - r);
    ctx.lineTo(cardX, cardY + r);
    ctx.quadraticCurveTo(cardX, cardY, cardX + r, cardY);
    ctx.closePath();
    ctx.fillStyle = "#f4f3ef";
    ctx.fill();

    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = "rgba(20,20,19,0.28)";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.setLineDash([]);

    // Colorway dot swatch
    ctx.beginPath();
    ctx.arc(w / 2, cardY + 128, 26, 0, Math.PI * 2);
    ctx.fillStyle = colorHex;
    ctx.fill();
    ctx.strokeStyle = "rgba(20,20,19,0.18)";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Section eyebrow
    ctx.fillStyle = "#595955";
    ctx.textAlign = "center";
    ctx.font = "600 22px ui-monospace, SFMono-Regular, monospace";
    ctx.fillText(sectionLabel.toUpperCase(), w / 2, cardY + 210);

    // Clothing type title
    ctx.fillStyle = "#141413";
    ctx.font = "700 44px sans-serif";
    ctx.fillText(typeLabel, w / 2, cardY + 276);

    // Clear status badge
    ctx.fillStyle = "#141413";
    ctx.fillRect(w / 2 - 156, cardY + 332, 312, 54);
    ctx.fillStyle = "#c8ff00";
    ctx.font = "700 20px ui-monospace, SFMono-Regular, monospace";
    ctx.fillText("PHOTO COMING SOON", w / 2, cardY + 366);

    // Drop-in hint
    ctx.fillStyle = "#595955";
    ctx.font = "500 18px ui-monospace, SFMono-Regular, monospace";
    ctx.fillText("ADD TO ASSETS/PHOTOS", w / 2, cardY + 440);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [typeLabel, sectionLabel, colorHex]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <CurvedGarmentPlane
      texture={texture}
      aspect={520 / 760}
      hookX={0.5}
      hookY={0.04}
      targetHeight={targetHeight}
      velocityRef={velocityRef}
      opacityRef={opacityRef}
      reducedMotion={reducedMotion}
      index={index}
      alphaCutout
    />
  );
}

interface GarmentCutoutProps {
  cutoutKey: string;
  overrideImagePath?: string | null;
  photoReady: boolean;
  typeLabel: string;
  sectionLabel: string;
  colorHex: string;
  targetHeight: number;
  velocityRef: React.RefObject<{ vx: number; vz: number }>;
  opacityRef: React.RefObject<number>;
  reducedMotion: boolean;
  index: number;
}

export function GarmentCutout({
  cutoutKey,
  overrideImagePath,
  photoReady,
  typeLabel,
  sectionLabel,
  colorHex,
  ...rest
}: GarmentCutoutProps) {
  if (photoReady && CUTOUT_MAP[cutoutKey]) {
    return (
      <RealCutout
        cutoutKey={cutoutKey}
        overrideImagePath={overrideImagePath}
        {...rest}
      />
    );
  }
  return (
    <PlaceholderGarmentCard
      typeLabel={typeLabel}
      sectionLabel={sectionLabel}
      colorHex={colorHex}
      {...rest}
    />
  );
}
