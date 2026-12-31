"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { formatPrice, PLACEHOLDER_NOTE } from "@/lib/config";
import {
  getDefaultColor,
  getProductById,
  getSectionProducts,
  YOUTH_SIZE_GUIDE,
} from "@/data/products";
import { isVariantInBag, useStore } from "@/store/useStore";

export function PiecePanel() {
  const section = useStore((s) => s.section);
  const activePieceId = useStore((s) => s.activePieceId);
  const selectedSize = useStore((s) => s.selectedSize);
  const bag = useStore((s) => s.bag);
  const bagFlight = useStore((s) => s.bagFlight);
  const setSelectedSize = useStore((s) => s.setSelectedSize);
  const addToBag = useStore((s) => s.addToBag);
  const startBagFlight = useStore((s) => s.startBagFlight);
  const setBagOpen = useStore((s) => s.setBagOpen);
  const stepPiece = useStore((s) => s.stepPiece);

  const [sizeError, setSizeError] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const list = getSectionProducts(section);
  const rawProduct = activePieceId ? getProductById(activePieceId) : undefined;
  // Strictly isolate product view to active section
  const product = rawProduct && rawProduct.section === section ? rawProduct : undefined;
  const color = product ? getDefaultColor(product) : undefined;
  const currentIdx = product ? list.findIndex((p) => p.id === product.id) : -1;

  useEffect(() => {
    setSizeError(false);
  }, [activePieceId, selectedSize]);

  useEffect(() => {
    setSizeGuideOpen(false);
  }, [activePieceId, section]);

  if (!product || !color) return null;

  const isYouthSection = product.section === "boys" || product.section === "girls";
  const isComingSoonPhoto = !product.photoReady || !product.cutoutPath;
  const alreadyInBag = isVariantInBag(bag, product.id, color.id, selectedSize);
  const isFlying = bagFlight !== null;

  function handleAddClick() {
    if (!product || !color || isFlying || isComingSoonPhoto || !product.cutoutPath) return;
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    if (alreadyInBag) {
      setBagOpen(true);
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      addToBag({
        productId: product.id,
        section: product.section,
        colorId: color.id,
        size: selectedSize,
      });
      setBagOpen(true);
      return;
    }

    const bagBtn = document.querySelector("[data-bag-button]") as HTMLElement | null;
    const bagRect = bagBtn?.getBoundingClientRect();
    const isMobile = window.innerWidth < 768;

    startBagFlight({
      imageSrc: product.cutoutPath,
      startX: isMobile ? window.innerWidth * 0.5 : window.innerWidth * 0.34,
      startY: isMobile ? window.innerHeight * 0.33 : window.innerHeight * 0.45,
      endX: bagRect ? bagRect.left + bagRect.width * 0.5 : window.innerWidth - 54,
      endY: bagRect ? bagRect.top + bagRect.height * 0.5 : 38,
      productId: product.id,
      section: product.section,
      colorId: color.id,
      size: selectedSize,
    });
  }

  return (
    <AnimatePresence mode="wait">
      <motion.aside
        key={product.id}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        aria-label={`${product.name} details`}
        className="pointer-events-auto mx-3 mb-2 max-h-[60vh] overflow-y-auto rounded-3xl border border-[#141413]/10 bg-white/90 p-5 shadow-[0_18px_48px_rgba(20,20,19,0.08)] backdrop-blur-md md:fixed md:right-[7vw] md:top-1/2 md:mx-0 md:mb-0 md:max-h-[82vh] md:w-[368px] md:-translate-y-1/2 md:rounded-3xl md:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#595955]">
              {product.section.toUpperCase()} · {product.typeLabel} ·{" "}
              {String(Math.max(1, currentIdx + 1)).padStart(2, "0")} /{" "}
              {String(list.length).padStart(2, "0")}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-[-0.03em] text-[#141413] md:text-3xl">
              {product.name}
            </h1>
          </div>
          <span className="shrink-0 font-mono text-sm font-semibold text-[#141413] md:text-base">
            {formatPrice(product.price)}
          </span>
        </div>

        <p className="mt-1.5 text-sm font-medium text-[#141413]/85">
          {product.fabricLine}
        </p>

        <div className="mt-2.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#595955]">
          <span
            className="h-2.5 w-2.5 rounded-full border border-[#141413]/25"
            style={{ backgroundColor: color.hex }}
            aria-hidden="true"
          />
          <span>{color.name}</span>
          <span aria-hidden="true">·</span>
          <span>Placeholder price</span>
        </div>

        {isComingSoonPhoto && (
          <div className="mt-4 rounded-xl border border-[#141413]/15 bg-[#f4f3ef] px-3 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#141413]">
            Photo coming soon · Add <span className="underline">{product.cutoutKey}.jpg</span> to{" "}
            <span className="underline">assets/photos/</span> to enable adding to bag.
          </div>
        )}

        {/* Size selector — shown ONLY inside the product view, below product details */}
        <div className="mt-5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#141413]">
              Select size
            </span>
            <div className="flex items-center gap-3">
              {isYouthSection && (
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen((v) => !v)}
                  className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#141413] underline underline-offset-4 hover:text-[#595955] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413]"
                >
                  {sizeGuideOpen ? "Hide size guide" : "Size guide"}
                </button>
              )}
              {!isComingSoonPhoto && sizeError && (
                <span
                  role="alert"
                  className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#b42318]"
                >
                  Choose a size first
                </span>
              )}
            </div>
          </div>

          <motion.div
            animate={sizeError ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
            transition={{ duration: 0.34 }}
            className={`mt-2 grid gap-1.5 ${isYouthSection ? "grid-cols-5" : "grid-cols-6"}`}
            role="radiogroup"
            aria-label="Size"
          >
            {product.sizes.map((size) => {
              const isSelected = selectedSize === size;
              const sizeInBag = isVariantInBag(bag, product.id, color.id, size);
              return (
                <button
                  key={size}
                  type="button"
                  role="radio"
                  disabled={isComingSoonPhoto}
                  aria-checked={isSelected}
                  onClick={() => setSelectedSize(size)}
                  className={`relative rounded-lg border py-2 font-mono text-[11px] font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] disabled:cursor-not-allowed disabled:opacity-45 ${
                    isSelected
                      ? "border-[#141413] bg-[#141413] text-white"
                      : sizeError
                        ? "border-[#b42318]/60 bg-white text-[#141413] hover:border-[#141413]"
                        : "border-[#141413]/15 bg-white/80 text-[#141413] hover:border-[#141413]/60"
                  }`}
                >
                  {size}
                  {sizeInBag && (
                    <span
                      aria-hidden="true"
                      className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#c8ff00]"
                    />
                  )}
                </button>
              );
            })}
          </motion.div>

          {/* Youth size guide table (cm, marked as estimates) */}
          <AnimatePresence>
            {isYouthSection && sizeGuideOpen && (
              <motion.div
                key="youth-size-guide"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden"
              >
                <div className="mt-3 rounded-xl border border-[#141413]/12 bg-[#f7f7f4] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#141413]">
                      Size guide (cm)
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.06em] text-[#595955]">
                      Estimates only
                    </span>
                  </div>
                  <table className="mt-2 w-full text-left font-mono text-[10px] text-[#141413]">
                    <thead>
                      <tr className="border-b border-[#141413]/10 text-[#595955]">
                        <th className="py-1 font-medium">Size</th>
                        <th className="py-1 font-medium">Chest</th>
                        <th className="py-1 font-medium">Waist</th>
                        <th className="py-1 font-medium">Length</th>
                      </tr>
                    </thead>
                    <tbody>
                      {YOUTH_SIZE_GUIDE.map((row) => (
                        <tr key={row.size} className="border-b border-[#141413]/5 last:border-b-0">
                          <td className="py-1 font-semibold">{row.size}</td>
                          <td className="py-1">{row.chestCm} cm</td>
                          <td className="py-1">{row.waistCm} cm</td>
                          <td className="py-1">{row.lengthCm} cm</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Add to bag button */}
        <button
          type="button"
          onClick={handleAddClick}
          disabled={isComingSoonPhoto || isFlying}
          className={`mt-4 w-full rounded-full py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] disabled:cursor-not-allowed ${
            isComingSoonPhoto
              ? "border border-[#141413]/15 bg-[#ecece9] text-[#595955]"
              : alreadyInBag
                ? "bg-[#c8ff00] text-[#141413] hover:brightness-95"
                : isFlying
                  ? "bg-[#141413]/80 text-[#c8ff00]"
                  : "bg-[#141413] text-[#f5f5f2] hover:bg-[#2a2a28]"
          }`}
        >
          {isComingSoonPhoto
            ? "Photo coming soon"
            : alreadyInBag
              ? "In the bag"
              : isFlying
                ? "Adding…"
                : "Add to bag"}
        </button>

        {/* Previous / Next arrows — strictly scoped to current section */}
        <div className="mt-4 flex items-center justify-between border-t border-[#141413]/10 pt-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => stepPiece(-1)}
              aria-label={`Previous ${product.section} piece`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#141413]/18 bg-white text-[#141413] transition-colors hover:bg-[#141413] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413]"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              onClick={() => stepPiece(1)}
              aria-label={`Next ${product.section} piece`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#141413]/18 bg-white text-[#141413] transition-colors hover:bg-[#141413] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413]"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#595955]">
            {isComingSoonPhoto
              ? "Cannot add yet"
              : alreadyInBag
                ? "Click to open bag"
                : PLACEHOLDER_NOTE}
          </span>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
