"use client";

import { useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FREE_SHIPPING_THRESHOLD_INR, formatPrice } from "@/lib/config";
import { selectValidBagEntries, useStore } from "@/store/useStore";

export function BagDrawer() {
  const bagOpen = useStore((s) => s.bagOpen);
  const bag = useStore((s) => s.bag);
  const setBagOpen = useStore((s) => s.setBagOpen);
  const updateQuantity = useStore((s) => s.updateQuantity);
  const removeFromBag = useStore((s) => s.removeFromBag);

  // Derive title count, subtotal, free-shipping bar, and rendered list from the EXACT same array
  const entries = useMemo(() => selectValidBagEntries({ bag }), [bag]);
  const bagCount = useMemo(
    () => entries.reduce((sum, entry) => sum + entry.item.quantity, 0),
    [entries]
  );
  const subtotal = useMemo(
    () => entries.reduce((sum, entry) => sum + entry.product.price * entry.item.quantity, 0),
    [entries]
  );

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD_INR - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD_INR) * 100);
  const unlocked = remaining === 0 && subtotal > 0;

  useEffect(() => {
    if (!bagOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        setBagOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [bagOpen, setBagOpen]);

  return (
    <AnimatePresence>
      {bagOpen && (
        <>
          <motion.div
            key="bag-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setBagOpen(false)}
            className="pointer-events-auto fixed inset-0 z-40 bg-[#141413]/28 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <motion.aside
            key="bag-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="pointer-events-auto fixed inset-y-0 right-0 z-50 flex w-full max-w-[400px] flex-col border-l border-[#141413]/12 bg-[#f7f7f4] text-[#141413] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#141413]/10 px-5 py-4">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.14em]">
                Bag ({bagCount})
              </h2>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                aria-label="Close bag"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#141413]/16 bg-white text-sm text-[#141413] transition-colors hover:bg-[#141413] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413]"
              >
                ×
              </button>
            </div>

            <div className="border-b border-[#141413]/10 px-5 py-3.5">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em]">
                <span>
                  {unlocked
                    ? "Free shipping unlocked"
                    : `Add ${formatPrice(remaining)} more for free shipping`}
                </span>
                <span className="text-[#595955]">{Math.round(progress)}%</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#141413]/10">
                <motion.div
                  initial={false}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className={`h-full rounded-full ${unlocked ? "bg-[#c8ff00]" : "bg-[#141413]"}`}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {entries.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                  <p className="text-sm font-medium text-[#141413]/80">
                    Your bag is empty.
                  </p>
                  <button
                    type="button"
                    onClick={() => setBagOpen(false)}
                    className="rounded-full bg-[#141413] px-5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#c8ff00] hover:text-[#141413]"
                  >
                    Browse the rail
                  </button>
                </div>
              ) : (
                <ul className="space-y-4">
                  {entries.map(({ item, product, color }) => (
                    <li
                      key={`${item.productId}-${item.section}-${item.colorId}-${item.size}`}
                      className="flex gap-3.5 rounded-2xl border border-[#141413]/10 bg-white p-3"
                    >
                      <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-xl bg-[#ecece9] p-1.5">
                        {product.cutoutPath ? (
                          <img
                            src={product.cutoutPath}
                            alt={`${product.name} in ${color.name}`}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <span className="text-center font-mono text-[9px] uppercase text-[#595955]">
                            Soon
                          </span>
                        )}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-semibold text-[#141413]">
                              {product.name}
                            </h3>
                            <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#595955]">
                              {item.section.toUpperCase()} · Size {item.size}
                            </p>
                            <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#595955]/80">
                              {color.name} · {product.typeLabel}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-xs font-semibold text-[#141413]">
                            {formatPrice(product.price * item.quantity)}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-[#141413]/16 bg-[#f7f7f4]">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.section,
                                  item.colorId,
                                  item.size,
                                  -1
                                )
                              }
                              aria-label={`Decrease quantity of ${product.name}`}
                              className="h-7 w-7 rounded-full text-sm transition-colors hover:bg-[#141413] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413]"
                            >
                              −
                            </button>
                            <span
                              className="min-w-[26px] text-center font-mono text-[11px] font-semibold"
                              aria-label={`Quantity ${item.quantity}`}
                            >
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.section,
                                  item.colorId,
                                  item.size,
                                  1
                                )
                              }
                              aria-label={`Increase quantity of ${product.name}`}
                              className="h-7 w-7 rounded-full text-sm transition-colors hover:bg-[#141413] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413]"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              removeFromBag(
                                item.productId,
                                item.section,
                                item.colorId,
                                item.size
                              )
                            }
                            className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#595955] underline underline-offset-4 transition-colors hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413]"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t border-[#141413]/10 bg-white px-5 py-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-[0.1em] text-[#595955]">
                  Subtotal
                </span>
                <span className="text-lg font-bold tracking-[-0.02em] text-[#141413]">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <p className="mt-1 font-mono text-[10px] text-[#595955]">
                Placeholder pricing · Demo bag only (checkout preview arrives in Phase 5).
              </p>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                className="mt-3 w-full rounded-full border border-[#141413]/18 bg-[#f7f7f4] py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#141413] transition-colors hover:bg-[#141413] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413]"
              >
                Continue shopping
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
