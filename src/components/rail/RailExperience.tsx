"use client";

import { Component, type ReactNode, useEffect, useRef, useState } from "react";
import { getSectionProducts } from "@/data/products";
import { useStore } from "@/store/useStore";
import { RailFallback2D } from "./RailFallback2D";
import { RailOverlay } from "./RailOverlay";
import { StudioScene } from "./StudioScene";
import { VISIBLE_WINDOW_SIZE } from "./GarmentRail";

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
  const railOffset = useStore((s) => s.railOffset);
  const focusedIndex = useStore((s) => s.focusedIndex);
  const activePieceId = useStore((s) => s.activePieceId);
  const bagOpen = useStore((s) => s.bagOpen);
  const setRailOffset = useStore((s) => s.setRailOffset);
  const setFocusedIndex = useStore((s) => s.setFocusedIndex);
  const setHoveredId = useStore((s) => s.setHoveredId);
  const openPiece = useStore((s) => s.openPiece);
  const closePiece = useStore((s) => s.closePiece);
  const stepPiece = useStore((s) => s.stepPiece);
  const clearActive = useStore((s) => s.clearActive);
  const setNotice = useStore((s) => s.setNotice);

  useEffect(() => {
    setMounted(true);
    setWebglAvailable(detectWebGL());
    void useStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (bagOpen) return;
      const list = getSectionProducts(section);
      if (list.length === 0) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (activePieceId) {
          stepPiece(1);
        } else {
          setHoveredId(null);
          const next = focusedIndex === null ? 0 : (focusedIndex + 1) % list.length;
          setFocusedIndex(next);
          if (next < railOffset) setRailOffset(next);
          else if (next >= railOffset + VISIBLE_WINDOW_SIZE)
            setRailOffset(next - VISIBLE_WINDOW_SIZE + 1);
        }
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (activePieceId) {
          stepPiece(-1);
        } else {
          setHoveredId(null);
          const prev =
            focusedIndex === null
              ? list.length - 1
              : (focusedIndex - 1 + list.length) % list.length;
          setFocusedIndex(prev);
          if (prev < railOffset) setRailOffset(prev);
          else if (prev >= railOffset + VISIBLE_WINDOW_SIZE)
            setRailOffset(prev - VISIBLE_WINDOW_SIZE + 1);
        }
      } else if (e.key === "Escape") {
        if (activePieceId) {
          closePiece();
        } else {
          clearActive();
          setNotice(null);
        }
      } else if (
        e.key === "Enter" &&
        !activePieceId &&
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
    activePieceId,
    bagOpen,
    clearActive,
    closePiece,
    focusedIndex,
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
    if (activePieceId || bagOpen) return;
    const list = getSectionProducts(section);
    if (list.length <= VISIBLE_WINDOW_SIZE) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startOffset: railOffset,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current.active || activePieceId) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) < 8) return;
    const list = getSectionProducts(section);
    const maxOffset = Math.max(0, list.length - VISIBLE_WINDOW_SIZE);
    const sensitivity = window.innerWidth < 768 ? 105 : 165;
    const next = Math.max(0, Math.min(maxOffset, dragRef.current.startOffset - dx / sensitivity));
    setRailOffset(next);
  }

  function handlePointerUp() {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    const list = getSectionProducts(section);
    const maxOffset = Math.max(0, list.length - VISIBLE_WINDOW_SIZE);
    setRailOffset(Math.max(0, Math.min(maxOffset, Math.round(railOffset))));
  }

  function handleWheel(e: React.WheelEvent<HTMLDivElement>) {
    if (activePieceId || bagOpen) return;
    const list = getSectionProducts(section);
    const maxOffset = Math.max(0, list.length - VISIBLE_WINDOW_SIZE);
    if (maxOffset <= 0) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;
    if (Math.abs(delta) > 2) {
      const next = Math.max(0, Math.min(maxOffset, railOffset + delta / 260));
      setRailOffset(next);
    }
  }

  if (mounted && !webglAvailable) {
    return <RailFallback2D />;
  }

  return (
    <main className="studio-backdrop relative h-[100dvh] w-full overflow-hidden">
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
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#595955]">
              Loading rail…
            </span>
          </div>
        )}
      </div>

      <RailOverlay />
    </main>
  );
}
