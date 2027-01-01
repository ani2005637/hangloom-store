"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  TICKER_ITEMS,
  formatPrice,
} from "@/lib/config";
import { getStrings } from "@/lib/i18n";
import {
  getDefaultColor,
  getSectionProducts,
  SECTION_OPTIONS,
  sectionHasAnyPhotos,
} from "@/data/products";
import { selectBagCount, useStore, type CollectionMode } from "@/store/useStore";
import { PiecePanel } from "./PiecePanel";
import { VISIBLE_WINDOW_MOBILE, VISIBLE_WINDOW_SIZE } from "./GarmentRail";

function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" /><path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" /><path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

function HeartIcon({ filled }: { filled?: boolean }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

export function RailOverlay() {
  const section = useStore((s) => s.section);
  const railOffset = useStore((s) => s.railOffset);
  const hoveredId = useStore((s) => s.hoveredId);
  const focusedIndex = useStore((s) => s.focusedIndex);
  const activePieceId = useStore((s) => s.activePieceId);
  const notice = useStore((s) => s.notice);
  const bagCount = useStore(selectBagCount);
  const bagBounceTick = useStore((s) => s.bagBounceTick);

  const theme = useStore((s) => s.theme);
  const lang = useStore((s) => s.lang);
  const collectionMode = useStore((s) => s.collectionMode);
  const searchOpen = useStore((s) => s.searchOpen);
  const searchQuery = useStore((s) => s.searchQuery);
  const wishlistCount = useStore((s) => s.wishlist.length);

  const setSection = useStore((s) => s.setSection);
  const setRailOffset = useStore((s) => s.setRailOffset);
  const setFocusedIndex = useStore((s) => s.setFocusedIndex);
  const setHoveredId = useStore((s) => s.setHoveredId);
  const openPiece = useStore((s) => s.openPiece);
  const closePiece = useStore((s) => s.closePiece);
  const setBagOpen = useStore((s) => s.setBagOpen);
  const setNotice = useStore((s) => s.setNotice);

  const toggleTheme = useStore((s) => s.toggleTheme);
  const toggleLang = useStore((s) => s.toggleLang);
  const setCollectionMode = useStore((s) => s.setCollectionMode);
  const setSearchOpen = useStore((s) => s.setSearchOpen);
  const setSearchQuery = useStore((s) => s.setSearchQuery);
  const setWishlistOpen = useStore((s) => s.setWishlistOpen);

  const t = getStrings(lang);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [isMobileRail, setIsMobileRail] = useState(false);

  useEffect(() => {
    const update = () => setIsMobileRail(window.innerWidth < 768);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const products = useMemo(() => getSectionProducts(section), [section]);
  // Show Coming soon screen only while a section has zero real photos yet
  const isComingSoonSection = !sectionHasAnyPhotos(section);
  const isPieceMode = activePieceId !== null && !isComingSoonSection;
  const activeWindowSize = isMobileRail ? VISIBLE_WINDOW_MOBILE : VISIBLE_WINDOW_SIZE;
  const maxOffset = Math.max(0, products.length - activeWindowSize);
  const canSlide = maxOffset > 0 && !isComingSoonSection;
  const activeDotIndex = Math.max(0, Math.min(maxOffset, Math.round(railOffset)));
  const windowStart = activeDotIndex + 1;
  const windowEnd = Math.min(products.length, activeDotIndex + activeWindowSize);
  const sectionTitle = t.sections[section];

  const activeProduct = useMemo(() => {
    if (hoveredId) {
      const found = products.find((p) => p.id === hoveredId);
      if (found) return found;
    }
    if (focusedIndex !== null && products[focusedIndex]) {
      return products[focusedIndex];
    }
    if (isMobileRail && products[activeDotIndex]) {
      return products[activeDotIndex];
    }
    return null;
  }, [hoveredId, focusedIndex, products, isMobileRail, activeDotIndex]);

  const activeColor = activeProduct ? getDefaultColor(activeProduct) : null;

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => {
        const c = getDefaultColor(p);
        return `${p.name} ${p.typeLabel} ${c.name} ${p.fabricLine}`
          .toLowerCase()
          .includes(q);
      })
      .slice(0, 6);
  }, [products, searchQuery]);

  useEffect(() => {
    if (searchOpen) {
      const id = window.setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [searchOpen]);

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
    const next = Math.max(0, Math.min(maxOffset, Math.round(railOffset) + delta));
    setRailOffset(next);
    if (isMobileRail) {
      setFocusedIndex(next);
    }
  }

  function jumpToTypeIndex(index: number) {
    setHoveredId(null);
    setFocusedIndex(index);
    const idealOffset = isMobileRail
      ? index
      : Math.max(0, Math.min(maxOffset, index - 2));
    setRailOffset(idealOffset);
  }

  function handleNavMode(mode: CollectionMode) {
    setCollectionMode(mode);
    if (isPieceMode) closePiece();
    if (mode === "shop") {
      setNotice(null);
      return;
    }
    const firstMatchIdx = products.findIndex((p) =>
      mode === "new"
        ? Boolean(p.isNew)
        : typeof p.compareAtPrice === "number" && p.compareAtPrice > p.price
    );
    if (firstMatchIdx >= 0) {
      jumpToTypeIndex(firstMatchIdx);
      setNotice(
        mode === "new"
          ? `${t.navNew}: ${products[firstMatchIdx].name}`
          : `${t.navSale}: ${products[firstMatchIdx].name} — ${formatPrice(products[firstMatchIdx].price)}`
      );
    }
  }

  const navItems: { mode: CollectionMode; label: string }[] = [
    { mode: "shop", label: t.navShop },
    { mode: "new", label: t.navNew },
    { mode: "sale", label: t.navSale },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between">
      {/* Top header & section switcher */}
      <div className="relative z-30">
        <header className="pointer-events-auto border-b border-[var(--border)] bg-[var(--glass)] px-3 py-2.5 backdrop-blur-md sm:px-6 sm:py-3">
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 md:flex-nowrap">
            {/* Left: Back to rail OR brandless 3D Rail pill */}
            <div className="flex shrink-0 items-center">
              {isPieceMode ? (
                <button
                  type="button"
                  onClick={closePiece}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--card)] px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  <span aria-hidden="true">←</span>
                  <span>{t.backToRail}</span>
                </button>
              ) : (
                <a
                  href="#rail-top"
                  onClick={(e) => {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--card)] px-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--ink)] transition-colors hover:border-[var(--accent)]"
                >
                  <span
                    className="h-2 w-2 rounded-full bg-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <span>{t.brandlessTag}</span>
                </a>
              )}
            </div>

            {/* Center nav: Shop, New Arrivals, Sale (second row on narrow mobile, inline md+) */}
            <nav
              aria-label="Store navigation"
              className="order-3 flex w-full items-center justify-center gap-1 pt-1 md:order-2 md:w-auto md:pt-0"
            >
              {navItems.map((item) => {
                const active = collectionMode === item.mode;
                return (
                  <button
                    key={item.mode}
                    type="button"
                    onClick={() => handleNavMode(item.mode)}
                    className={`rounded-full px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:px-3.5 sm:text-[10.5px] ${
                      active
                        ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                        : "text-[var(--ink-soft)] hover:bg-[var(--card)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Right controls: Search, Language (EN/HI), Theme, Wishlist, Bag */}
            <div className="order-2 flex shrink-0 items-center gap-1 sm:gap-1.5 md:order-3">
              <button
                type="button"
                aria-label={t.searchLabel}
                aria-expanded={searchOpen}
                onClick={() => setSearchOpen(!searchOpen)}
                className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                  searchOpen
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                    : "border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)] hover:border-[var(--accent)]"
                }`}
              >
                <SearchIcon />
              </button>

              <button
                type="button"
                onClick={toggleLang}
                aria-label={lang === "en" ? "Switch to Hindi" : "Switch to English"}
                className="flex h-9 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--card)] px-2.5 font-mono text-[10px] font-bold tracking-[0.06em] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                {lang === "en" ? "हिं" : "EN"}
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === "dark" ? t.themeToLight : t.themeToDark}
                title={theme === "dark" ? t.themeToLight : t.themeToDark}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                {theme === "dark" ? <SunIcon /> : <MoonIcon />}
              </button>

              <button
                type="button"
                data-wishlist-button
                aria-label={`${t.wishlistLabel} (${wishlistCount})`}
                onClick={() => setWishlistOpen(true)}
                className="relative flex h-9 items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--card)] px-2.5 font-mono text-[10px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <HeartIcon filled={wishlistCount > 0} />
                <span className="tabular-nums">{wishlistCount}</span>
              </button>

              <motion.button
                key={`bag-${bagBounceTick}`}
                type="button"
                data-bag-button
                initial={bagBounceTick > 0 ? { scale: 1 } : false}
                animate={
                  bagBounceTick > 0
                    ? { scale: [1, 1.18, 0.94, 1.06, 1] }
                    : { scale: 1 }
                }
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => setBagOpen(true)}
                aria-label={`${t.bagLabel} (${bagCount})`}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:px-3.5"
              >
                <BagIcon />
                <span className="hidden sm:inline">{t.bagLabel}</span>
                <span className="tabular-nums">({bagCount})</span>
              </motion.button>
            </div>
          </div>

          {/* Expandable search panel */}
          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="mx-auto mt-2.5 max-w-2xl pb-1">
                  <div className="flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--card)] px-4 py-1.5">
                    <SearchIcon />
                    <input
                      ref={searchInputRef}
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      aria-label={t.searchLabel}
                      className="w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="font-mono text-[10px] uppercase text-[var(--muted)] hover:text-[var(--ink)]"
                      >
                        {t.clearSearch}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSearchOpen(false)}
                      aria-label={t.close}
                      className="text-sm text-[var(--muted)] hover:text-[var(--ink)]"
                    >
                      ×
                    </button>
                  </div>

                  {searchQuery.trim() && (
                    <div className="mt-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-2 shadow-xl">
                      {searchMatches.length === 0 ? (
                        <p className="px-3 py-2 text-center font-mono text-[10px] text-[var(--muted)]">
                          {t.noMatches}
                        </p>
                      ) : (
                        <ul className="divide-y divide-[var(--border)]">
                          {searchMatches.map((p) => (
                            <li key={p.id}>
                              <button
                                type="button"
                                onClick={() => openPiece(p.id, 1)}
                                className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-[var(--bg-elevated)]"
                              >
                                <div className="min-w-0">
                                  <span className="block truncate text-xs font-semibold text-[var(--ink)]">
                                    {p.name}
                                  </span>
                                  <span className="block font-mono text-[10px] uppercase text-[var(--muted)]">
                                    {p.typeLabel} · {getDefaultColor(p).name}
                                  </span>
                                </div>
                                <span className="shrink-0 font-mono text-[11px] font-bold text-[var(--accent)]">
                                  {formatPrice(p.price)}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Men / Women / Boys / Girls isolated section switcher + 12 type buttons */}
        {!isPieceMode && (
          <div className="mt-2.5 flex flex-col items-center gap-1.5 px-3 sm:mt-3">
            <nav
              aria-label="Store sections"
              className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--glass-strong)] p-1 shadow-lg backdrop-blur-md"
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
                    className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:px-4 sm:text-[10.5px] ${
                      isSelected
                        ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                        : "text-[var(--ink-soft)] hover:bg-[var(--card-hover)] hover:text-[var(--ink)]"
                    }`}
                  >
                    <span>{t.sections[opt.id]}</span>
                    {soon && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[8px] font-bold ${
                          isSelected
                            ? "bg-black/20 text-[var(--accent-ink)]"
                            : "bg-[var(--purple-soft)] text-[var(--ink)]"
                        }`}
                      >
                        {t.soonBadge}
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
                className="pointer-events-auto flex max-w-[96vw] items-center gap-1 overflow-x-auto rounded-full border border-[var(--border)] bg-[var(--glass)] px-2 py-1 backdrop-blur-md [scrollbar-width:none] sm:flex-wrap sm:justify-center sm:overflow-visible sm:rounded-2xl"
              >
                {products.map((product, index) => {
                  const isSelected = activeProduct?.id === product.id;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => jumpToTypeIndex(index)}
                      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:text-[10px] ${
                        isSelected
                          ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                          : "text-[var(--ink-soft)] hover:bg-[var(--card)] hover:text-[var(--ink)]"
                      }`}
                    >
                      <span>{product.typeLabel}</span>
                      {!product.photoReady && (
                        <span
                          aria-label={t.photoComingSoon}
                          title={t.photoComingSoon}
                          className={`h-1.5 w-1.5 rounded-full ${
                            isSelected ? "bg-black/45" : "bg-[var(--muted)]"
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
        <div className="pointer-events-auto mx-auto my-auto w-[92vw] max-w-xl rounded-3xl border border-[var(--border-strong)] bg-[var(--glass-strong)] p-6 text-center shadow-2xl backdrop-blur-md sm:p-10">
          <span className="inline-block rounded-full bg-[var(--accent)] px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--accent-ink)]">
            {t.comingSoon}
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
            {sectionTitle}
          </h1>

          <div className="mt-6 flex flex-wrap justify-center gap-1.5">
            {products.map((item) => (
              <span
                key={item.id}
                className="rounded-full border border-[var(--border-strong)] bg-[var(--card)] px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--ink-soft)]"
              >
                {item.typeLabel}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Left / Right rail slide arrows (absolute inside hero stage) */}
      {!isPieceMode && !isComingSoonSection && canSlide && (
        <div className="pointer-events-none absolute inset-x-2.5 top-[56%] z-20 flex -translate-y-1/2 justify-between sm:inset-x-6 sm:top-1/2">
          <button
            type="button"
            onClick={() => slideBy(isMobileRail ? -1 : -2)}
            disabled={railOffset <= 0.05}
            aria-label="Slide rail left"
            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--glass-strong)] text-lg text-[var(--ink)] shadow-lg backdrop-blur-md transition-all hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:h-11 sm:w-11"
          >
            <span aria-hidden="true">‹</span>
          </button>
          <button
            type="button"
            onClick={() => slideBy(isMobileRail ? 1 : 2)}
            disabled={railOffset >= maxOffset - 0.05}
            aria-label="Slide rail right"
            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--glass-strong)] text-lg text-[var(--ink)] shadow-lg backdrop-blur-md transition-all hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:h-11 sm:w-11"
          >
            <span aria-hidden="true">›</span>
          </button>
        </div>
      )}

      {/* Bottom hero area */}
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
                  className="mx-auto mb-2 max-w-[92vw] rounded-full border border-[var(--border-strong)] bg-[var(--card)] px-4 py-2 text-center font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--ink)] shadow-2xl sm:text-[11px]"
                >
                  {notice}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex min-h-[96px] flex-col items-center justify-end px-4 pb-3 sm:min-h-[108px] sm:pb-4">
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
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-[var(--border-strong)]"
                        style={{ backgroundColor: activeColor.hex }}
                        aria-hidden="true"
                      />
                      <h1 className="text-lg font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-2xl">
                        {activeProduct.name}
                      </h1>
                      {!activeProduct.photoReady && (
                        <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
                          {t.photoComingSoon}
                        </span>
                      )}
                    </div>

                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--muted)]">
                      {sectionTitle} · {activeProduct.typeLabel} ·{" "}
                      {formatPrice(activeProduct.price)} ({t.priceEst})
                    </p>

                    <button
                      type="button"
                      onClick={() => openPiece(activeProduct.id, 1)}
                      className="mt-0.5 rounded-full bg-[var(--accent)] px-5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:text-[11px]"
                    >
                      {t.viewPiece}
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
                    <p className="text-sm font-medium tracking-[-0.01em] text-[var(--ink-soft)] sm:text-base">
                      {canSlide
                        ? `${t.dragHint} · ${t.showingOf(windowStart, windowEnd, products.length)}`
                        : t.hoverHint}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--muted)]">
                      {t.placeholderNote}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Part 2: Rail pagination dots (works on mobile and desktop) */}
              {canSlide && (
                <div
                  data-rail-dots
                  role="tablist"
                  aria-label="Rail position"
                  className="pointer-events-auto mt-2.5 flex items-center justify-center gap-1.5"
                >
                  {Array.from({ length: maxOffset + 1 }).map((_, idx) => {
                    const isCurrent = idx === activeDotIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        aria-label={`Slide to position ${idx + 1} of ${maxOffset + 1}`}
                        onClick={() => {
                          setHoveredId(null);
                          setRailOffset(idx);
                          if (isMobileRail) setFocusedIndex(idx);
                        }}
                        className={`h-2 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                          isCurrent
                            ? "w-6 bg-[var(--accent)]"
                            : "w-2 bg-[var(--border-strong)] hover:bg-[var(--ink-soft)]"
                        }`}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="h-2" />
        )}

        {/* Orange accent infinite ticker separating rail and product grid */}
        <div
          className="ticker-wrap pointer-events-auto w-full overflow-hidden border-t border-black/15 bg-[var(--accent)] py-2"
          aria-label="Drop highlights"
        >
          <div className="ticker-track">
            {tickerContent.map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="flex shrink-0 items-center font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent-ink)] sm:text-[11px]"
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
    </div>
  );
}
