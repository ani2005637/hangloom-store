"use client";

import { useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  COLLECTION_LABEL,
  HERO_WORDMARK,
  PLACEHOLDER_NOTE,
  TICKER_ITEMS,
  formatPrice,
} from "@/lib/config";
import {
  getDefaultColor,
  getSectionProducts,
  SECTION_OPTIONS,
  sectionHasAnyPhotos,
} from "@/data/products";
import { selectBagCount, useStore } from "@/store/useStore";
import { PiecePanel } from "./PiecePanel";
import { BagDrawer } from "./BagDrawer";
import { FlyToBag } from "./FlyToBag";
import { VISIBLE_WINDOW_SIZE } from "./GarmentRail";

export function RailOverlay() {
  const section = useStore((s) => s.section);
  const railOffset = useStore((s) => s.railOffset);
  const hoveredId = useStore((s) => s.hoveredId);
  const focusedIndex = useStore((s) => s.focusedIndex);
  const activePieceId = useStore((s) => s.activePieceId);
  const notice = useStore((s) => s.notice);
  const bagCount = useStore(selectBagCount);
  const bagBounceTick = useStore((s) => s.bagBounceTick);

  const setSection = useStore((s) => s.setSection);
  const setRailOffset = useStore((s) => s.setRailOffset);
  const setFocusedIndex = useStore((s) => s.setFocusedIndex);
  const setHoveredId = useStore((s) => s.setHoveredId);
  const openPiece = useStore((s) => s.openPiece);
  const closePiece = useStore((s) => s.closePiece);
  const setBagOpen = useStore((s) => s.setBagOpen);
  const setNotice = useStore((s) => s.setNotice);

  const products = useMemo(() => getSectionProducts(section), [section]);
  // Show Coming soon screen only while a section has zero real photos yet
  const isComingSoonSection = !sectionHasAnyPhotos(section);
  const isPieceMode = activePieceId !== null && !isComingSoonSection;
  const maxOffset = Math.max(0, products.length - VISIBLE_WINDOW_SIZE);
  const canSlide = maxOffset > 0 && !isComingSoonSection;
  const windowStart = Math.round(railOffset) + 1;
  const windowEnd = Math.min(products.length, Math.round(railOffset) + VISIBLE_WINDOW_SIZE);
  const sectionTitle =
    SECTION_OPTIONS.find((s) => s.id === section)?.label ?? section;

  const activeProduct = useMemo(() => {
    if (hoveredId) {
      const found = products.find((p) => p.id === hoveredId);
      if (found) return found;
    }
    if (focusedIndex !== null && products[focusedIndex]) {
      return products[focusedIndex];
    }
    return null;
  }, [hoveredId, focusedIndex, products]);

  const activeColor = activeProduct ? getDefaultColor(activeProduct) : null;

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(id);
  }, [notice, setNotice]);

  const tickerContent = useMemo(
    () => [...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS],
    []
  );

  function slideBy(delta: number) {
    setRailOffset(Math.max(0, Math.min(maxOffset, Math.round(railOffset) + delta)));
  }

  function jumpToTypeIndex(index: number) {
    setHoveredId(null);
    setFocusedIndex(index);
    const idealOffset = Math.max(0, Math.min(maxOffset, index - 2));
    setRailOffset(idealOffset);
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between">
      {/* Top header & section switcher — the ONLY way to change section */}
      <div className="relative z-30">
        <header className="flex items-center justify-between px-4 pt-4 sm:px-7 sm:pt-5">
          {isPieceMode ? (
            <button
              type="button"
              onClick={closePiece}
              className="pointer-events-auto inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#141413]/18 bg-white/88 px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#141413] backdrop-blur-sm transition-colors hover:bg-[#141413] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] sm:px-4 sm:text-[11px]"
            >
              <span aria-hidden="true">←</span>
              <span>Back to rail</span>
            </button>
          ) : (
            <span className="pointer-events-auto inline-flex min-h-[38px] items-center rounded-full border border-[#141413]/12 bg-white/70 px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#141413] backdrop-blur-sm sm:text-[11px]">
              {COLLECTION_LABEL}
            </span>
          )}

          <span className="pointer-events-auto rounded-full bg-[#c8ff00] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#141413] shadow-[0_1px_0_rgba(20,20,19,0.08)] sm:px-5 sm:text-xs">
            {HERO_WORDMARK}
          </span>

          <motion.button
            key={`bag-bounce-${bagBounceTick}`}
            data-bag-button
            type="button"
            initial={bagBounceTick > 0 ? { scale: 1 } : false}
            animate={
              bagBounceTick > 0
                ? { scale: [1, 1.28, 0.9, 1.08, 1] }
                : { scale: 1 }
            }
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => setBagOpen(true)}
            className={`pointer-events-auto inline-flex min-h-[38px] items-center rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] backdrop-blur-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] sm:px-4 sm:text-[11px] ${
              bagCount > 0
                ? "border-[#141413]/20 bg-[#c8ff00] text-[#141413] hover:brightness-95"
                : "border-[#141413]/18 bg-white/85 text-[#141413] hover:bg-[#141413] hover:text-white"
            }`}
            aria-label={`Shopping bag with ${bagCount} items`}
          >
            Bag ({bagCount})
          </motion.button>
        </header>

        {/* Top section switcher: Men, Women, Boys, Girls */}
        {!isPieceMode && (
          <div className="mt-2.5 flex flex-col items-center gap-2 px-3">
            <nav
              aria-label="Sections"
              className="pointer-events-auto flex w-fit flex-nowrap items-center justify-center gap-1 rounded-full border border-[#141413]/12 bg-white/75 p-1 backdrop-blur-sm"
            >
              {SECTION_OPTIONS.map((opt) => {
                const isSelected = section === opt.id;
                const soon = !sectionHasAnyPhotos(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSection(opt.id)}
                    className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] sm:px-4 sm:text-[11px] ${
                      isSelected
                        ? "bg-[#141413] text-[#c8ff00]"
                        : "text-[#141413]/75 hover:bg-white hover:text-[#141413]"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {soon && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[8px] font-bold ${
                          isSelected
                            ? "bg-[#c8ff00]/20 text-[#c8ff00]"
                            : "bg-[#141413]/10 text-[#595955]"
                        }`}
                      >
                        Soon
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* 12 Clothing type buttons inside active rail section */}
            {!isComingSoonSection && (
              <nav
                aria-label={`${sectionTitle} clothing types`}
                className="pointer-events-auto flex max-w-[96vw] items-center gap-1 overflow-x-auto rounded-full border border-[#141413]/10 bg-white/65 px-2 py-1 backdrop-blur-sm [scrollbar-width:none] sm:flex-wrap sm:justify-center sm:overflow-visible sm:rounded-2xl"
              >
                {products.map((product, index) => {
                  const isSelected = activeProduct?.id === product.id;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => jumpToTypeIndex(index)}
                      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] sm:text-[10px] ${
                        isSelected
                          ? "bg-[#141413] text-[#c8ff00]"
                          : "text-[#141413]/75 hover:bg-white hover:text-[#141413]"
                      }`}
                    >
                      <span>{product.typeLabel}</span>
                      {!product.photoReady && (
                        <span
                          aria-label="Photo coming soon"
                          title="Photo coming soon"
                          className={`h-1.5 w-1.5 rounded-full ${
                            isSelected ? "bg-[#c8ff00]/65" : "bg-[#141413]/30"
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </nav>
            )}
          </div>
        )}
      </div>

      {/* Minimal Coming soon screen: ONLY title, "Coming soon", and that section's types */}
      {isComingSoonSection && (
        <div className="pointer-events-auto mx-auto my-auto w-[92vw] max-w-xl rounded-3xl border border-[#141413]/10 bg-white/86 p-6 text-center shadow-[0_20px_56px_rgba(20,20,19,0.08)] backdrop-blur-md sm:p-10">
          <span className="inline-block rounded-full bg-[#c8ff00] px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#141413]">
            Coming soon
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[#141413] sm:text-4xl">
            {sectionTitle}
          </h1>

          <div className="mt-6 flex flex-wrap justify-center gap-1.5">
            {products.map((item) => (
              <span
                key={item.id}
                className="rounded-full border border-[#141413]/12 bg-[#f5f4f0] px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[#141413]/85"
              >
                {item.typeLabel}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Left / Right rail slide arrows */}
      {!isPieceMode && !isComingSoonSection && canSlide && (
        <div className="pointer-events-none fixed inset-x-3 top-1/2 z-20 flex -translate-y-1/2 justify-between sm:inset-x-6">
          <button
            type="button"
            onClick={() => slideBy(-2)}
            disabled={railOffset <= 0.05}
            aria-label="Slide rail left"
            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-[#141413]/18 bg-white/85 text-lg text-[#141413] shadow-sm backdrop-blur-sm transition-all hover:bg-[#141413] hover:text-white disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] sm:h-11 sm:w-11"
          >
            <span aria-hidden="true">‹</span>
          </button>
          <button
            type="button"
            onClick={() => slideBy(2)}
            disabled={railOffset >= maxOffset - 0.05}
            aria-label="Slide rail right"
            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-[#141413]/18 bg-white/85 text-lg text-[#141413] shadow-sm backdrop-blur-sm transition-all hover:bg-[#141413] hover:text-white disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] sm:h-11 sm:w-11"
          >
            <span aria-hidden="true">›</span>
          </button>
        </div>
      )}

      {/* Bottom area */}
      <div className="relative z-20 flex flex-col">
        {isPieceMode ? (
          <PiecePanel />
        ) : !isComingSoonSection ? (
          <>
            <AnimatePresence>
              {notice && (
                <motion.div
                  key="notice"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.25 }}
                  role="status"
                  aria-live="polite"
                  className="mx-auto mb-2 max-w-[92vw] rounded-full bg-[#141413] px-4 py-2 text-center font-mono text-[10px] uppercase tracking-[0.06em] text-[#f4f4f1] shadow-lg sm:text-[11px]"
                >
                  {notice}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex min-h-[104px] flex-col items-center justify-end px-4 pb-3 sm:min-h-[112px] sm:pb-4">
              <AnimatePresence mode="wait">
                {activeProduct && activeColor ? (
                  <motion.div
                    key={activeProduct.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-auto flex flex-col items-center gap-1.5 text-center"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-[#141413]/20"
                        style={{ backgroundColor: activeColor.hex }}
                        aria-hidden="true"
                      />
                      <h1 className="text-lg font-semibold tracking-[-0.02em] text-[#141413] sm:text-2xl">
                        {activeProduct.name}
                      </h1>
                      {!activeProduct.photoReady && (
                        <span className="rounded-full bg-[#141413] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-[#c8ff00]">
                          Photo coming soon
                        </span>
                      )}
                    </div>

                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#595955]">
                      {activeProduct.section} · {activeProduct.typeLabel} ·{" "}
                      {formatPrice(activeProduct.price)} <span className="opacity-70">(est.)</span>
                    </p>

                    <button
                      type="button"
                      onClick={() => openPiece(activeProduct.id, 1)}
                      className="mt-1 rounded-full bg-[#141413] px-5 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#f5f5f2] transition-all hover:bg-[#c8ff00] hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] sm:text-[11px]"
                    >
                      View the piece
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.24 }}
                    className="flex flex-col items-center gap-1 text-center"
                  >
                    <p className="text-sm font-medium tracking-[-0.01em] text-[#141413]/80 sm:text-base">
                      {canSlide
                        ? `Drag, swipe or pick a type · Showing ${windowStart}–${windowEnd} of ${products.length}`
                        : "Hover or select a piece on the rail"}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#595955]">
                      {PLACEHOLDER_NOTE}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        ) : (
          <div className="h-2" />
        )}

        {/* Acid-lime infinite ticker along bottom */}
        <div
          className="ticker-wrap pointer-events-auto w-full overflow-hidden border-t border-[#141413]/12 bg-[#c8ff00] py-2"
          aria-label="Drop highlights"
        >
          <div className="ticker-track">
            {tickerContent.map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="flex shrink-0 items-center font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#141413] sm:text-[11px]"
              >
                <span className="px-4">{item}</span>
                <span aria-hidden="true" className="opacity-45">
                  ·
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <FlyToBag />
      <BagDrawer />
    </div>
  );
}
