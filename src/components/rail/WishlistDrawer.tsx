"use client";

import { useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import { getDefaultColor, getProductById, type Product } from "@/data/products";
import { formatPrice } from "@/lib/config";
import { getStrings } from "@/lib/i18n";
import { useStore } from "@/store/useStore";

export function WishlistDrawer() {
  const wishlistOpen = useStore((s) => s.wishlistOpen);
  const wishlist = useStore((s) => s.wishlist);
  const lang = useStore((s) => s.lang);
  const setWishlistOpen = useStore((s) => s.setWishlistOpen);
  const removeWishlist = useStore((s) => s.removeWishlist);
  const openPiece = useStore((s) => s.openPiece);

  const t = getStrings(lang);

  const items = useMemo(() => {
    const list: Product[] = [];
    for (const id of wishlist) {
      const p = getProductById(id);
      if (p) list.push(p);
    }
    return list;
  }, [wishlist]);

  useEffect(() => {
    if (!wishlistOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        setWishlistOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [wishlistOpen, setWishlistOpen]);

  return (
    <AnimatePresence>
      {wishlistOpen && (
        <>
          <motion.div
            key="wish-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setWishlistOpen(false)}
            className="fixed inset-0 z-[70] bg-[var(--backdrop-overlay)] backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <motion.aside
            key="wish-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={t.wishlistLabel}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 z-[80] flex w-full max-w-[400px] flex-col border-l border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--ink)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.14em]">
                {t.wishlistTitle(items.length)}
              </h2>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                aria-label={t.close}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--card)] text-sm text-[var(--ink)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                ×
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                  <p className="max-w-[240px] text-sm text-[var(--muted)]">
                    {t.wishlistEmpty}
                  </p>
                  <button
                    type="button"
                    onClick={() => setWishlistOpen(false)}
                    className="rounded-full bg-[var(--accent)] px-5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
                  >
                    {t.continueShopping}
                  </button>
                </div>
              ) : (
                <ul className="space-y-3">
                  {items.map((product) => {
                    const color = getDefaultColor(product);
                    const onSale =
                      typeof product.compareAtPrice === "number" &&
                      product.compareAtPrice > product.price;
                    return (
                      <li
                        key={product.id}
                        className="flex gap-3.5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3"
                      >
                        <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-elevated)] p-1.5">
                          {product.cutoutPath ? (
                            <img
                              src={product.cutoutPath}
                              alt={`${product.name} in ${color.name}`}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <span className="text-center font-mono text-[8px] font-bold uppercase tracking-[0.06em] text-[var(--muted)]">
                              {t.photoComingSoon}
                            </span>
                          )}
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            <h3 className="truncate text-sm font-semibold text-[var(--ink)]">
                              {product.name}
                            </h3>
                            <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--muted)]">
                              {t.sections[product.section]} · {product.typeLabel}
                            </p>
                            <div className="mt-1 flex items-center gap-2">
                              <span className="font-mono text-xs font-semibold text-[var(--ink)]">
                                {formatPrice(product.price)}
                              </span>
                              {onSale && product.compareAtPrice && (
                                <span className="font-mono text-[11px] text-[var(--muted)] line-through">
                                  {formatPrice(product.compareAtPrice)}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="mt-2.5 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openPiece(product.id, 1)}
                              className="rounded-full bg-[var(--accent)] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
                            >
                              {t.moveToView}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeWishlist(product.id)}
                              className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--muted)] underline underline-offset-4 transition-colors hover:text-[var(--ink)]"
                            >
                              {t.remove}
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
