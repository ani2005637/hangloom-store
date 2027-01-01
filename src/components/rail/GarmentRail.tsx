"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { Group } from "three";
import {
  getProductColor,
  getProductColorImage,
  getSectionProducts,
  type Product,
} from "@/data/products";
import { useStore } from "@/store/useStore";
import cutoutsData from "@/data/garmentCutouts.json";
import { GarmentCutout } from "./GarmentCutout";
import { HangTag } from "./HangTag";
import { MiniPriceTag } from "./MiniPriceTag";

const CUTOUT_MAP = cutoutsData as Record<string, { aspect: number }>;

interface SpringState {
  x: number;
  xVel: number;
  y: number;
  yVel: number;
  z: number;
  zVel: number;
  scale: number;
  scaleVel: number;
  rotY: number;
  rotYVel: number;
  swingZ: number;
  swingZVel: number;
  swingX: number;
  swingXVel: number;
}

export const RAIL_Y = 1.1;
export const VISIBLE_WINDOW_SIZE = 6;
export const VISIBLE_WINDOW_MOBILE = 1;

export function getWindowSizeForWidth(width: number): number {
  return width < 768 ? VISIBLE_WINDOW_MOBILE : VISIBLE_WINDOW_SIZE;
}

// Limit turning on the rail to about 25 degrees max (0.436 rad) so cutouts never look flat
const MAX_TURN_RAD = (25 * Math.PI) / 180;
const IDLE_ROT_Y = (20 * Math.PI) / 180;

function clampTurn(rad: number): number {
  return Math.max(-MAX_TURN_RAD, Math.min(MAX_TURN_RAD, rad));
}

function stepSpring(
  value: number,
  velocity: number,
  target: number,
  stiffness: number,
  damping: number,
  dt: number
): [number, number] {
  const force = (target - value) * stiffness - velocity * damping;
  const nextVel = velocity + force * dt;
  const nextVal = value + nextVel * dt;
  return [nextVal, nextVel];
}

interface HangingItemProps {
  product: Product;
  index: number;
  windowCount: number;
  spacing: number;
  smoothOffsetRef: React.RefObject<number>;
  activeIndex: number | null;
  pieceViewId: string | null;
  navDirection: 1 | -1;
  isNarrow: boolean;
  reducedMotion: boolean;
}

function HangingItem({
  product,
  index,
  windowCount,
  spacing,
  smoothOffsetRef,
  activeIndex,
  pieceViewId,
  navDirection,
  isNarrow,
  reducedMotion,
}: HangingItemProps) {
  const groupRef = useRef<Group>(null);
  const wasActiveRef = useRef(false);
  const wasPieceActiveRef = useRef(false);
  const velocityRef = useRef({ vx: 0, vz: 0 });
  const opacityRef = useRef(
    isNarrow ? (index === 0 ? 1 : index === 1 ? 0.72 : 0) : index < windowCount ? 1 : 0
  );

  const setHoveredId = useStore((s) => s.setHoveredId);
  const setFocusedIndex = useStore((s) => s.setFocusedIndex);
  const openPiece = useStore((s) => s.openPiece);
  const selectedColorId = useStore((s) => s.selectedColorId);

  const isPieceMode = pieceViewId !== null;
  const isSelectedPiece = pieceViewId === product.id;

  const height = product.railHeight;
  const aspect = CUTOUT_MAP[product.cutoutKey]?.aspect ?? 0.684;
  const width = height * aspect;
  const color = useMemo(
    () => getProductColor(product, isSelectedPiece ? selectedColorId : null),
    [product, isSelectedPiece, selectedColorId]
  );
  const colorImagePath = useMemo(
    () => (isSelectedPiece ? getProductColorImage(product, selectedColorId) : product.cutoutPath),
    [product, isSelectedPiece, selectedColorId]
  );

  const windowCenter = (windowCount - 1) * 0.5;
  const initialX = (index - windowCenter) * spacing;
  const baseZ = isNarrow ? 0 : (index % 6) * 0.038 - 0.095;
  const idleRot = isNarrow ? 0 : clampTurn(IDLE_ROT_Y);

  const springRef = useRef<SpringState>({
    x: initialX,
    xVel: 0,
    y: RAIL_Y,
    yVel: 0,
    z: baseZ,
    zVel: 0,
    scale: isNarrow && index > 0 ? 0.88 : 1,
    scaleVel: 0,
    rotY: idleRot,
    rotYVel: 0,
    swingZ: 0,
    swingZVel: 0,
    swingX: 0,
    swingXVel: 0,
  });

  useEffect(() => {
    const isNowActive = activeIndex === index && !isPieceMode;
    if (isNowActive && !wasActiveRef.current && !reducedMotion) {
      springRef.current.swingZVel += (index % 2 === 0 ? 1 : -1) * 1.35;
      springRef.current.swingXVel += 0.85;
    }
    wasActiveRef.current = isNowActive;
  }, [activeIndex, index, isPieceMode, reducedMotion]);

  useEffect(() => {
    if (isSelectedPiece && !wasPieceActiveRef.current) {
      if (!reducedMotion) {
        const entryOffset = isNarrow ? navDirection * 2.2 : navDirection * 1.65;
        springRef.current.x = (isNarrow ? 0 : -1.02) + entryOffset;
        springRef.current.xVel = -navDirection * 2.4;
        springRef.current.swingZ = -navDirection * 0.22;
        springRef.current.swingZVel = navDirection * 1.1;
        springRef.current.rotY = clampTurn(navDirection * 0.34);
      }
      opacityRef.current = Math.max(opacityRef.current, 0.25);
    }
    wasPieceActiveRef.current = isSelectedPiece;
  }, [isSelectedPiece, navDirection, isNarrow, reducedMotion]);

  useFrame((state, rawDelta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(rawDelta, 0.05);
    const s = springRef.current;
    const offset = smoothOffsetRef.current ?? 0;

    const slotX = (index - windowCenter - offset) * spacing;
    const localSlot = index - offset;

    // On mobile, show the main centered piece at 100% AND let the next/prev piece peek clearly at the edge
    let inWindowAlpha = 1;
    let mobileEdgeScale = 1;
    if (isNarrow) {
      const dist = Math.abs(localSlot);
      inWindowAlpha =
        dist <= 0.35
          ? 1
          : dist <= 1.05
            ? 1 - ((dist - 0.35) / 0.7) * 0.26
            : dist <= 1.55
              ? Math.max(0, 0.74 * (1 - (dist - 1.05) / 0.5))
              : 0;
      mobileEdgeScale = Math.max(0.84, 1 - Math.min(1, dist) * 0.14);
    } else {
      inWindowAlpha =
        localSlot < -0.65
          ? 0
          : localSlot < 0
            ? 1 + localSlot / 0.65
            : localSlot > windowCount - 1 + 0.65
              ? 0
              : localSlot > windowCount - 1
                ? 1 - (localSlot - (windowCount - 1)) / 0.65
                : 1;
    }

    let targetX = slotX;
    let targetY = RAIL_Y;
    let targetZ = isNarrow ? -Math.min(1.5, Math.abs(localSlot)) * 0.28 : baseZ;
    let targetScale = isNarrow ? mobileEdgeScale : 1;
    let targetRotY = isNarrow
      ? clampTurn(Math.max(-1, Math.min(1, -localSlot)) * 0.24)
      : idleRot;
    let targetOpacity = inWindowAlpha;

    if (isPieceMode) {
      if (isSelectedPiece) {
        targetX = isNarrow ? 0 : -1.02;
        targetY = isNarrow ? RAIL_Y + 0.08 : RAIL_Y + 0.04;
        targetZ = isNarrow ? 0.12 : 0.28;
        targetScale = isNarrow ? 0.88 : 1.18;
        targetRotY = 0;
        targetOpacity = 1;
      } else {
        const sign = index < (activeIndex ?? 0) ? -1 : 1;
        targetX = slotX + sign * 0.55;
        targetZ = baseZ - 0.35;
        targetOpacity = 0;
      }
    } else if (!isNarrow && activeIndex !== null) {
      if (activeIndex === index) {
        const pullCenter = spacing < 0.56 ? 0.16 : 0.84;
        targetX = Math.max(-2.15, Math.min(2.15, slotX * pullCenter));
        targetZ = spacing < 0.56 ? 0.34 : 0.24;
        targetRotY = 0;
        targetOpacity = 1;
      } else {
        const diff = index - activeIndex;
        const sign = Math.sign(diff);
        const dist = Math.abs(diff);
        const basePush = spacing < 0.56 ? 0.34 : 0.58;
        const push =
          dist === 1 ? basePush : dist === 2 ? basePush * 0.62 : basePush * 0.38;
        targetX = slotX + sign * push;
        targetZ = baseZ - 0.2;
        targetRotY = clampTurn(idleRot + sign * 0.085);
      }
    }

    const fadeSpeed = targetOpacity > opacityRef.current ? 8.0 : 9.0;
    opacityRef.current +=
      (targetOpacity - opacityRef.current) * Math.min(1, dt * fadeSpeed);

    if (reducedMotion) {
      s.x += (targetX - s.x) * 0.24;
      s.y += (targetY - s.y) * 0.24;
      s.z += (targetZ - s.z) * 0.24;
      s.scale += (targetScale - s.scale) * 0.24;
      s.rotY = clampTurn(s.rotY + (targetRotY - s.rotY) * 0.24);
      s.swingZ = 0;
      s.swingX = 0;
      velocityRef.current.vx = 0;
      velocityRef.current.vz = 0;
    } else {
      const prevX = s.x;
      const prevZ = s.z;
      [s.x, s.xVel] = stepSpring(
        s.x,
        s.xVel,
        targetX,
        isSelectedPiece ? 92 : 118,
        isSelectedPiece ? 14 : 17,
        dt
      );
      [s.y, s.yVel] = stepSpring(s.y, s.yVel, targetY, 100, 15, dt);
      [s.z, s.zVel] = stepSpring(s.z, s.zVel, targetZ, 100, 15, dt);
      [s.scale, s.scaleVel] = stepSpring(s.scale, s.scaleVel, targetScale, 96, 15, dt);
      [s.rotY, s.rotYVel] = stepSpring(s.rotY, s.rotYVel, targetRotY, 88, 14, dt);
      s.rotY = clampTurn(s.rotY);

      const accelX = (s.x - prevX) / Math.max(dt, 0.001);
      const accelZ = (s.z - prevZ) / Math.max(dt, 0.001);
      velocityRef.current.vx = s.xVel;
      velocityRef.current.vz = s.zVel;

      const idleBreathe =
        isSelectedPiece || activeIndex === index || (isNarrow && Math.abs(localSlot) < 0.25)
          ? Math.sin(state.clock.elapsedTime * 1.4 + index) * 0.009
          : 0;
      const targetSwingZ = Math.max(-0.18, Math.min(0.18, -accelX * 0.02 + idleBreathe));
      const targetSwingX = Math.max(-0.1, Math.min(0.1, accelZ * 0.018));

      [s.swingZ, s.swingZVel] = stepSpring(s.swingZ, s.swingZVel, targetSwingZ, 48, 5.2, dt);
      [s.swingX, s.swingXVel] = stepSpring(s.swingX, s.swingXVel, targetSwingX, 46, 5.4, dt);
    }

    group.position.set(s.x, s.y, s.z);
    group.scale.setScalar(s.scale);
    group.rotation.set(s.swingX, s.rotY, s.swingZ);
  });

  const tagAnchor: [number, number, number] = [
    Math.min(width * 0.19, 0.24),
    -height * 0.21,
    0.12,
  ];

  // Compact price tag position hanging neatly beside the hanger collar neck
  const miniTagPos: [number, number, number] = [
    isNarrow ? 0.19 : 0.14,
    -0.06,
    0.14,
  ];

  return (
    <group
      ref={groupRef}
      position={[initialX, RAIL_Y, baseZ]}
      rotation={[0, idleRot, 0]}
      onPointerOver={(e) => {
        if (isPieceMode || opacityRef.current < 0.35) return;
        e.stopPropagation();
        document.body.style.cursor = "pointer";
        setHoveredId(product.id);
        setFocusedIndex(index);
      }}
      onPointerOut={(e) => {
        if (isPieceMode) return;
        e.stopPropagation();
        document.body.style.cursor = "auto";
        setHoveredId(null);
      }}
      onClick={(e) => {
        if (isPieceMode || opacityRef.current < 0.35) return;
        e.stopPropagation();
        document.body.style.cursor = "auto";
        openPiece(product.id, 1);
      }}
    >
      <Suspense fallback={null}>
        <GarmentCutout
          cutoutKey={product.cutoutKey}
          overrideImagePath={colorImagePath}
          photoReady={product.photoReady}
          typeLabel={product.typeLabel}
          sectionLabel={product.section}
          colorHex={color.hex}
          targetHeight={height}
          velocityRef={velocityRef}
          opacityRef={opacityRef}
          reducedMotion={reducedMotion}
          index={index}
        />
      </Suspense>

      {/* Part 2: Small price tag visible on every hanger on the rail */}
      <MiniPriceTag
        product={product}
        position={miniTagPos}
        opacityRef={opacityRef}
        pieceMode={isPieceMode}
        parentVelocityRef={velocityRef}
        reducedMotion={reducedMotion}
      />

      <HangTag
        product={product}
        visible={isSelectedPiece}
        anchorPosition={tagAnchor}
        parentVelocityRef={velocityRef}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

interface GarmentRailProps {
  reducedMotion: boolean;
}

export function GarmentRail({ reducedMotion }: GarmentRailProps) {
  const section = useStore((s) => s.section);
  const railOffset = useStore((s) => s.railOffset);
  const hoveredId = useStore((s) => s.hoveredId);
  const focusedIndex = useStore((s) => s.focusedIndex);
  const activePieceId = useStore((s) => s.activePieceId);
  const navDirection = useStore((s) => s.navDirection);
  const { viewport, size } = useThree();

  const smoothOffsetRef = useRef(0);
  // Only mount products & load images for the currently open section!
  const products = useMemo(() => getSectionProducts(section), [section]);
  const isNarrow = size.width < 768;
  const activeWindowSize = isNarrow ? VISIBLE_WINDOW_MOBILE : VISIBLE_WINDOW_SIZE;
  const windowCount = Math.min(activeWindowSize, products.length);

  useEffect(() => {
    smoothOffsetRef.current = 0;
  }, [section]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const maxOffset = Math.max(0, products.length - activeWindowSize);
    const clampedTarget = Math.max(0, Math.min(maxOffset, railOffset));
    smoothOffsetRef.current +=
      (clampedTarget - smoothOffsetRef.current) *
      Math.min(1, dt * (reducedMotion ? 18 : 10));
  });

  // On mobile, space garments cleanly so 1 is centered and the next peeks clearly in from the edge
  const spacing = useMemo(() => {
    if (isNarrow) return Math.max(1.36, viewport.width * 0.64);
    return Math.min(0.86, Math.max(0.7, (viewport.width - 2.3) / 5.6));
  }, [isNarrow, viewport.width]);

  const railWidth = Math.max(viewport.width + 8, spacing * 12 + 8);

  const activeIndex = useMemo(() => {
    if (activePieceId) {
      const idx = products.findIndex((p) => p.id === activePieceId);
      if (idx >= 0) return idx;
    }
    if (hoveredId) {
      const idx = products.findIndex((p) => p.id === hoveredId);
      if (idx >= 0) return idx;
    }
    return focusedIndex;
  }, [activePieceId, hoveredId, focusedIndex, products]);

  const hasPhotos = useMemo(() => products.some((p) => p.photoReady), [products]);

  return (
    <group>
      {/* Horizontal brushed silver chrome rail bar */}
      <mesh
        position={[0, RAIL_Y, activePieceId ? (isNarrow ? 0.12 : 0.28) : 0]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.024, 0.024, railWidth, 28]} />
        <meshStandardMaterial color="#d8dade" metalness={0.95} roughness={0.16} />
      </mesh>

      {/* Lazy-mounted per open section: switching sections unmounts closed textures */}
      {hasPhotos && (
        <Suspense key={section} fallback={null}>
          {products.map((product, index) => (
            <HangingItem
              key={product.id}
              product={product}
              index={index}
              windowCount={windowCount}
              spacing={spacing}
              smoothOffsetRef={smoothOffsetRef}
              activeIndex={activeIndex}
              pieceViewId={activePieceId}
              navDirection={navDirection}
              isNarrow={isNarrow}
              reducedMotion={reducedMotion}
            />
          ))}
        </Suspense>
      )}
    </group>
  );
}
