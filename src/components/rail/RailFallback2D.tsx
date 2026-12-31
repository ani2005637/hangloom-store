"use client";

import {
  COLLECTION_LABEL,
  HERO_WORDMARK,
  PLACEHOLDER_NOTE,
  TICKER_ITEMS,
  formatPrice,
} from "@/lib/config";
import { getDefaultColor, MEN_PRODUCTS } from "@/data/products";

export function RailFallback2D() {
  return (
    <main className="studio-backdrop flex min-h-screen flex-col justify-between overflow-y-auto">
      <header className="flex items-center justify-between px-4 py-5 sm:px-7">
        <span className="rounded-full border border-[#141413]/12 bg-white/70 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#141413]">
          {COLLECTION_LABEL}
        </span>
        <span className="rounded-full bg-[#c8ff00] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#141413]">
          {HERO_WORDMARK}
        </span>
        <span className="rounded-full border border-[#141413]/18 bg-white/80 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#141413]">
          Bag (0)
        </span>
      </header>

      <section className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-[-0.04em] text-[#141413] sm:text-5xl">
            Men
          </h1>
          <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#595955]">
            2D view active · {PLACEHOLDER_NOTE}
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {MEN_PRODUCTS.map((product) => {
            const color = getDefaultColor(product);
            return (
              <li
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-[#141413]/10 bg-white/75 p-4"
              >
                <div
                  className="mb-4 flex aspect-[3/4] items-center justify-center rounded-xl p-3"
                  style={{ backgroundColor: color.backdropHex }}
                >
                  {product.cutoutPath ? (
                    <img
                      src={product.cutoutPath}
                      alt={`${product.name} in ${color.name}`}
                      className="h-full w-full object-contain drop-shadow-[0_14px_20px_rgba(20,20,19,0.14)]"
                    />
                  ) : (
                    <span className="rounded-full bg-[#141413] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#c8ff00]">
                      Photo coming soon
                    </span>
                  )}
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#141413]">{product.name}</h2>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#595955]">
                    {product.typeLabel} · {formatPrice(product.price)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <footer className="border-t border-[#141413]/12 bg-[#c8ff00] px-4 py-2 text-center font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#141413]">
        {TICKER_ITEMS.join(" · ")}
      </footer>
    </main>
  );
}
