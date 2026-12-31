"use client";

import { useEffect, useRef } from "react";
import { useStore } from "@/store/useStore";

const FLIGHT_DURATION_MS = 700;

/**
 * Animates a small cutout copy of the garment along a smooth curved quadratic
 * Bézier arc from the product position into the top-right Bag button.
 */
export function FlyToBag() {
  const bagFlight = useStore((s) => s.bagFlight);
  const completeBagFlight = useStore((s) => s.completeBagFlight);
  const setBagOpen = useStore((s) => s.setBagOpen);
  const elRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!bagFlight) return;
    const el = elRef.current;
    if (!el) return;

    const { startX, startY, endX, endY } = bagFlight;
    // Lift the control point cleanly above the chord for an expressive parabolic arc
    const cpX = (startX + endX) * 0.5 + (endX - startX) * 0.08;
    const cpY = Math.min(startY, endY) - Math.max(110, Math.abs(endX - startX) * 0.22);

    const startTime = performance.now();
    let rafId = 0;

    function tick(now: number) {
      const rawT = Math.min(1, (now - startTime) / FLIGHT_DURATION_MS);
      // Smooth ease-in-out cubic
      const t = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
      const omt = 1 - t;

      const x = omt * omt * startX + 2 * omt * t * cpX + t * t * endX;
      const y = omt * omt * startY + 2 * omt * t * cpY + t * t * endY;
      const scale = 1 - t * 0.84;
      const rotate = Math.sin(rawT * Math.PI) * 14 - t * 8;
      const opacity = rawT > 0.85 ? (1 - rawT) / 0.15 : 1;

      if (el) {
        el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale}) rotate(${rotate}deg)`;
        el.style.opacity = String(opacity);
      }

      if (rawT < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        completeBagFlight();
        // Keep open timer outside effect cleanup so clearing bagFlight never cancels it
        window.setTimeout(() => {
          setBagOpen(true);
        }, 280);
      }
    }

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [bagFlight, completeBagFlight, setBagOpen]);

  if (!bagFlight) return null;

  return (
    <img
      ref={elRef}
      src={bagFlight.imageSrc}
      alt=""
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[70] h-[160px] w-[130px] object-contain drop-shadow-[0_14px_24px_rgba(20,20,19,0.22)] will-change-transform"
      style={{
        transform: `translate3d(${bagFlight.startX}px, ${bagFlight.startY}px, 0) translate(-50%, -50%)`,
      }}
    />
  );
}
