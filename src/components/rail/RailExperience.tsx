"use client";

import { Component, type ReactNode, useEffect, useRef, useState } from "react";
import { getSectionProducts } from "@/data/products";
import { getStrings } from "@/lib/i18n";
import { useStore } from "@/store/useStore";
import { RailFallback2D } from "./RailFallback2D";
import { RailOverlay } from "./RailOverlay";
import { StudioScene } from "./StudioScene";
import { BagDrawer } from "./BagDrawer";
import { WishlistDrawer } from "./WishlistDrawer";
import { FlyToBag } from "./FlyToBag";
import { getWindowSizeForWidth } from "./GarmentRail";

class CanvasErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function RailExperience() {
  const [mounted, setMounted] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const dragRef = useRef<{ active: boolean; startX: number; startOffset: number }>({
    active: false,
    startX: 0,
    startOffset: 0,
  });

  const section = useStore((s) => s.section);
  const lang = useStore((s) => s.lang);
  const railOffset = useStore((s) => s.railOffset);
  const focusedIndex = useStore((s) => s.focusedIndex);
  const activePieceId = useStore((s) => s.activePieceId);
  const bagOpen = useStore((s) => s.bagOpen);
  const wishlistOpen = useStore((s) => s.wishlistOpen);
  const sizeAdvisorOpen = useStore((s) => s.sizeAdvisorOpen);

  const setRailOffset = useStore((s) => s.setRailOffset);
  const setFocusedIndex = useStore((s) => s.setFocusedIndex);
  const setHoveredId = useStore((s) => s.setHoveredId);
  const openPiece = useStore((s) => s.openPiece);
  const closePiece = useStore((s) => s.closePiece);
  const stepPiece = useStore((s) => s.stepPiece);
  const clearActive = useStore((s) => s.clearActive);
  const setNotice = useStore((s) => s.setNotice);
  const hydratePrefs = useStore((s) => s.hydratePrefs);

  const t = getStrings(lang);
  const isPieceMode = activePieceId !== null;

  useEffect(() => {
    setMounted(true);
    setWebglAvailable(detectWebGL());
    hydratePrefs();
    void useStore.persist.rehydrate();
  }, [hydratePrefs]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (bagOpen || wishlistOpen || sizeAdvisorOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }

      const list = getSectionProducts(section);
      if (list.length === 0) return;

      const winSize = getWindowSizeForWidth(window.innerWidth);
      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (isPieceMode) {
          stepPiece(1);
        } else {
          setHoveredId(null);
          const next = focusedIndex === null ? 0 : (focusedIndex + 1) % list.length;
          setFocusedIndex(next);
          if (winSize === 1) setRailOffset(next);
          else if (next < railOffset) setRailOffset(next);
          else if (next >= railOffset + winSize) setRailOffset(next - winSize + 1);
        }
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (isPieceMode) {
          stepPiece(-1);
        } else {
          setHoveredId(null);
          const prev =
            focusedIndex === null
              ? list.length - 1
              : (focusedIndex - 1 + list.length) % list.length;
          setFocusedIndex(prev);
          if (winSize === 1) setRailOffset(prev);
          else if (prev < railOffset) setRailOffset(prev);
          else if (prev >= railOffset + winSize) setRailOffset(prev - winSize + 1);
        }
      } else if (e.key === "Escape") {
        if (isPieceMode) {
          closePiece();
        } else {
          clearActive();
          setNotice(null);
        }
      } else if (
        e.key === "Enter" &&
        !isPieceMode &&
        focusedIndex !== null &&
        document.activeElement === document.body
      ) {
        const piece = list[focusedIndex];
        if (piece) openPiece(piece.id, 1);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    bagOpen,
    wishlistOpen,
    sizeAdvisorOpen,
    clearActive,
    closePiece,
    focusedIndex,
    isPieceMode,
    openPiece,
    railOffset,
    section,
    setFocusedIndex,
    setHoveredId,
    setNotice,
    setRailOffset,
    stepPiece,
  ]);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (isPieceMode || bagOpen || wishlistOpen || sizeAdvisorOpen) return;
    const list = getSectionProducts(section);
    const winSize = getWindowSizeForWidth(window.innerWidth);
    if (list.length <= winSize) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startOffset: railOffset,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current.active || isPieceMode) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) < 8) return;
    const list = getSectionProducts(section);
    const winSize = getWindowSizeForWidth(window.innerWidth);
    const maxOffset = Math.max(0, list.length - winSize);
    const sensitivity = winSize === 1 ? 115 : 165;
    const next = Math.max(
      0,
      Math.min(maxOffset, dragRef.current.startOffset - dx / sensitivity)
    );
    setRailOffset(next);
  }

  function handlePointerUp() {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    const list = getSectionProducts(section);
    const winSize = getWindowSizeForWidth(window.innerWidth);
    const maxOffset = Math.max(0, list.length - winSize);
    setRailOffset(Math.max(0, Math.min(maxOffset, Math.round(railOffset))));
  }

  function handleWheel(e: React.WheelEvent<HTMLDivElement>) {
    if (isPieceMode || bagOpen || wishlistOpen || sizeAdvisorOpen) return;
    const list = getSectionProducts(section);
    const winSize = getWindowSizeForWidth(window.innerWidth);
    const maxOffset = Math.max(0, list.length - winSize);
    if (maxOffset <= 0) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;
    if (Math.abs(delta) > 2) {
      const next = Math.max(0, Math.min(maxOffset, railOffset + delta / 260));
      setRailOffset(next);
    }
  }

  if (mounted && !webglAvailable) {
    return (
      <>
        <RailFallback2D />
        <WishlistDrawer />
        <BagDrawer />
      </>
    );
  }

  return (
    <main className="studio-backdrop relative h-[100dvh] w-full overflow-hidden bg-[var(--bg)] text-[var(--ink)]">
      {/* Soft purple glow behind the hanging garments */}
      <div
        aria-hidden="true"
        className="rail-stage-glow pointer-events-none absolute inset-x-[8%] top-[18%] z-0 h-[56%]"
      />

      <div
        className="relative z-10 h-full w-full touch-pan-y select-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
      >
        {mounted ? (
          <CanvasErrorBoundary fallback={<RailFallback2D />}>
            <StudioScene onWebGLUnavailable={() => setWebglAvailable(false)} />
          </CanvasErrorBoundary>
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
              {t.loadingRail}
            </span>
          </div>
        )}
      </div>

      <RailOverlay />
      <FlyToBag />
      <WishlistDrawer />
      <BagDrawer />
    </main>
  );
}
