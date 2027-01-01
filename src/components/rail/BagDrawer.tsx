"use client";

import { useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FREE_SHIPPING_THRESHOLD_INR, formatPrice } from "@/lib/config";
import { getStrings } from "@/lib/i18n";
import { selectValidBagEntries, useStore } from "@/store/useStore";
import { getProductColorImage } from "@/data/products";

export function BagDrawer() {
  const bagOpen = useStore((s) => s.bagOpen);
  const bag = useStore((s) => s.bag);
  const lang = useStore((s) => s.lang);
  const setBagOpen = useStore((s) => s.setBagOpen);
  const updateQuantity = useStore((s) => s.updateQuantity);
  const removeFromBag = useStore((s) => s.removeFromBag);

  const t = getStrings(lang);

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
            className="fixed inset-0 z-[70] bg-[var(--backdrop-overlay)] backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <motion.aside
            key="bag-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={t.bagLabel}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 z-[80] flex w-full max-w-[400px] flex-col border-l border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--ink)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.14em]">
                {t.bagTitle(bagCount)}
              </h2>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                aria-label={t.close}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--card)] text-sm text-[var(--ink)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                ×
              </button>
            </div>

            <div className="border-b border-[var(--border)] px-5 py-3.5">
              <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em]">
                <span>
                  {unlocked
                    ? t.freeShippingUnlocked
                    : t.addMoreForFreeShipping(formatPrice(remaining))}
                </span>
                <span className="shrink-0 text-[var(--muted)]">{Math.round(progress)}%</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
                <motion.div
                  initial={false}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-[var(--accent)]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {entries.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                  <p className="text-sm font-medium text-[var(--muted)]">{t.bagEmpty}</p>
                  <button
                    type="button"
                    onClick={() => setBagOpen(false)}
                    className="rounded-full bg-[var(--accent)] px-5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
                  >
                    {t.continueShopping}
                  </button>
                </div>
              ) : (
                <ul className="space-y-3">
                  {entries.map(({ item, product, color }) => (
                    <li
                      key={`${item.productId}-${item.section}-${item.colorId}-${item.size}`}
                      className="flex gap-3.5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3"
                    >
                      <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-elevated)] p-1.5">
                        {getProductColorImage(product, item.colorId) ? (
                          <img
                            src={getProductColorImage(product, item.colorId) ?? ""}
                            alt={`${product.name} in ${color.name}`}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <span className="text-center font-mono text-[8px] font-bold uppercase text-[var(--muted)]">
                            {t.photoComingSoon}
                          </span>
                        )}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-semibold text-[var(--ink)]">
                              {product.name}
                            </h3>
                            <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--muted)]">
                              {t.sections[item.section]} · {t.filterSize} {item.size}
                            </p>
                            <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.05em] text-[var(--muted)]/80">
                              {color.name} · {product.typeLabel}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-xs font-semibold text-[var(--ink)]">
                            {formatPrice(product.price * item.quantity)}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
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
                              className="h-7 w-7 rounded-full text-sm transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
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
                              className="h-7 w-7 rounded-full text-sm transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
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
                            className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--muted)] underline underline-offset-4 transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                          >
                            {t.remove}
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t border-[var(--border)] bg-[var(--card)] px-5 py-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--muted)]">
                  {t.subtotal}
                </span>
                <span className="text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <p className="mt-1 font-mono text-[10px] text-[var(--muted)]">
                {t.bagDemoNote}
              </p>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                className="mt-3 w-full rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                {t.continueShopping}
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
