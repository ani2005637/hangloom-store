"use client";

import { getDefaultColor, getSectionProducts } from "@/data/products";
import { formatPrice } from "@/lib/config";
import { getStrings } from "@/lib/i18n";
import { selectBagCount, useStore } from "@/store/useStore";

export function RailFallback2D() {
  const section = useStore((s) => s.section);
  const lang = useStore((s) => s.lang);
  const bagCount = useStore(selectBagCount);
  const setBagOpen = useStore((s) => s.setBagOpen);
  const openPiece = useStore((s) => s.openPiece);

  const t = getStrings(lang);
  const products = getSectionProducts(section);

  return (
    <section className="studio-backdrop px-4 py-8 sm:px-8">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <span className="rounded-full border border-[var(--border-strong)] bg-[var(--card)] px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--ink)]">
          {t.brandlessTag}
        </span>
        <button
          type="button"
          onClick={() => setBagOpen(true)}
          className="rounded-full bg-[var(--accent)] px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--accent-ink)]"
        >
          {t.bagLabel} ({bagCount})
        </button>
      </div>

      <div className="mx-auto mt-8 max-w-5xl text-center">
        <h1 className="text-3xl font-bold tracking-[-0.04em] text-[var(--ink)] sm:text-5xl">
          {t.sections[section]}
        </h1>
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
          {t.view2dActive} · {t.placeholderNote}
        </p>

        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {products.map((product) => {
            const color = getDefaultColor(product);
            return (
              <li
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 text-left"
              >
                <button
                  type="button"
                  onClick={() => openPiece(product.id, 1)}
                  className="mb-4 flex aspect-[3/4] items-center justify-center rounded-xl bg-[var(--bg-elevated)] p-3"
                >
                  {product.cutoutPath ? (
                    <img
                      src={product.cutoutPath}
                      alt={`${product.name} in ${color.name}`}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <span className="rounded-full bg-[var(--accent)] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[var(--accent-ink)]">
                      {t.photoComingSoon}
                    </span>
                  )}
                </button>
                <div>
                  <h2 className="text-sm font-semibold text-[var(--ink)]">{product.name}</h2>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--muted)]">
                    {product.typeLabel} · {formatPrice(product.price)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
