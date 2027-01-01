"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { formatPrice } from "@/lib/config";
import { getStrings } from "@/lib/i18n";
import {
  getProductById,
  getProductColor,
  getProductColorImage,
  getProductModelMedia,
  getSectionProducts,
  YOUTH_SIZE_GUIDE,
  type GarmentSize,
} from "@/data/products";
import { isVariantInBag, useStore } from "@/store/useStore";
import { SizeAdvisorModal } from "./SizeAdvisorModal";

export function PiecePanel() {
  const section = useStore((s) => s.section);
  const lang = useStore((s) => s.lang);
  const activePieceId = useStore((s) => s.activePieceId);
  const selectedColorId = useStore((s) => s.selectedColorId);
  const selectedSize = useStore((s) => s.selectedSize);
  const bag = useStore((s) => s.bag);
  const bagFlight = useStore((s) => s.bagFlight);
  const wishlist = useStore((s) => s.wishlist);
  const savedAdultProfile = useStore((s) => s.savedAdultProfile);

  const setSelectedColorId = useStore((s) => s.setSelectedColorId);
  const setSelectedSize = useStore((s) => s.setSelectedSize);
  const addToBag = useStore((s) => s.addToBag);
  const startBagFlight = useStore((s) => s.startBagFlight);
  const setBagOpen = useStore((s) => s.setBagOpen);
  const stepPiece = useStore((s) => s.stepPiece);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const setNotice = useStore((s) => s.setNotice);
  const setSizeAdvisorOpen = useStore((s) => s.setSizeAdvisorOpen);

  const t = getStrings(lang);

  const [sizeError, setSizeError] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [mediaMode, setMediaMode] = useState<"model" | "hanger" | "video">("model");

  const list = getSectionProducts(section);
  const rawProduct = activePieceId ? getProductById(activePieceId) : undefined;
  // Strictly isolate product view to active section
  const product = rawProduct && rawProduct.section === section ? rawProduct : undefined;
  const color = product ? getProductColor(product, selectedColorId) : undefined;
  const colorImage = product ? getProductColorImage(product, selectedColorId) : null;
  const modelMedia = product ? getProductModelMedia(product) : null;
  const currentIdx = product ? list.findIndex((p) => p.id === product.id) : -1;

  useEffect(() => {
    setSizeError(false);
  }, [activePieceId, selectedSize]);

  useEffect(() => {
    setSizeGuideOpen(false);
    // Show AI model image first when available (Men & Women only); never auto-load video
    setMediaMode(modelMedia ? "model" : "hanger");
  }, [activePieceId, section, modelMedia]);

  if (!product || !color) return null;

  const isYouthSection = product.section === "boys" || product.section === "girls";
  const isComingSoonPhoto = !product.photoReady || !colorImage;
  const alreadyInBag = isVariantInBag(bag, product.id, color.id, selectedSize);
  const isFlying = bagFlight !== null;
  const isSaved = wishlist.includes(product.id);
  const onSale =
    typeof product.compareAtPrice === "number" && product.compareAtPrice > product.price;
  const hasMultipleColors = product.colors.length > 1;

  function triggerAddForSize(sizeToAdd: GarmentSize) {
    if (!product || !color || isFlying || isComingSoonPhoto || !colorImage) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      addToBag({
        productId: product.id,
        section: product.section,
        colorId: color.id,
        size: sizeToAdd,
      });
      setBagOpen(true);
      return;
    }

    const bagBtn = document.querySelector("[data-bag-button]") as HTMLElement | null;
    const bagRect = bagBtn?.getBoundingClientRect();
    const isMobile = window.innerWidth < 768;

    startBagFlight({
      imageSrc: colorImage,
      startX: isMobile ? window.innerWidth * 0.5 : window.innerWidth * 0.34,
      startY: isMobile ? window.innerHeight * 0.33 : window.innerHeight * 0.45,
      endX: bagRect ? bagRect.left + bagRect.width * 0.5 : window.innerWidth - 54,
      endY: bagRect ? bagRect.top + bagRect.height * 0.5 : 38,
      productId: product.id,
      section: product.section,
      colorId: color.id,
      size: sizeToAdd,
    });
  }

  function handleAddClick() {
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    if (alreadyInBag) {
      setBagOpen(true);
      return;
    }
    triggerAddForSize(selectedSize);
  }

  return (
    <>
      {/* Left studio showcase for Men & Women AI model image + lazy 6s silent video */}
      <AnimatePresence mode="wait">
        {modelMedia && mediaMode !== "hanger" && (
          <motion.div
            key={`${product.id}-scrim`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 bg-[var(--bg)]/92 backdrop-blur-md"
          >
            <div className="rail-stage-glow absolute left-[8vw] top-1/2 h-[64vh] w-[42vw] -translate-y-1/2 opacity-75" />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {modelMedia && mediaMode !== "hanger" && (
          <motion.div
            key={`${product.id}-${mediaMode}`}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            data-ai-model-stage
            className="pointer-events-auto relative z-10 mx-auto mb-1.5 aspect-[3/4] h-[220px] overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[#111116] shadow-2xl md:fixed md:left-[10vw] md:top-1/2 md:mx-0 md:mb-0 md:h-[min(78vh,680px)] md:-translate-y-1/2 md:rounded-3xl"
          >
            {mediaMode === "video" && modelMedia.videoPath ? (
              <video
                src={modelMedia.videoPath}
                poster={modelMedia.imagePath}
                autoPlay
                loop
                muted
                playsInline
                controls
                data-ai-model-video
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <img
                src={modelMedia.imagePath}
                alt={`${product.name} worn by AI model`}
                data-ai-model-image
                className="h-full w-full object-cover object-top"
              />
            )}

            {/* Required label */}
            <span
              data-ai-model-label
              className="pointer-events-none absolute left-2 top-2 rounded-full border border-white/20 bg-black/75 px-2 py-0.5 font-mono text-[7px] font-bold uppercase tracking-[0.08em] text-white backdrop-blur-md md:left-3 md:top-3 md:px-2.5 md:py-1 md:text-[9px] md:tracking-[0.1em]"
            >
              AI model image
            </span>

            {/* Lazy Play button (video ONLY loads after click) */}
            {mediaMode === "model" && modelMedia.videoPath && (
              <button
                type="button"
                data-ai-model-play
                onClick={() => setMediaMode("video")}
                className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/25 bg-black/75 px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur-md transition-all hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
              >
                <span aria-hidden="true">▶</span>
                <span>Play</span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.aside
          key={product.id}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          aria-label={`${product.name} details`}
          className={`pointer-events-auto relative z-10 mx-3 mb-1.5 overflow-y-auto rounded-3xl border border-[var(--border-strong)] bg-[var(--glass-strong)] p-4 text-[var(--ink)] shadow-2xl backdrop-blur-md md:fixed md:right-[5vw] md:top-1/2 md:mx-0 md:mb-0 md:max-h-[84vh] md:w-[392px] md:-translate-y-1/2 md:p-6 ${
            modelMedia && mediaMode !== "hanger" ? "max-h-[38dvh]" : "max-h-[58vh]"
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">
                {t.sections[product.section]} · {product.typeLabel} ·{" "}
                {String(Math.max(1, currentIdx + 1)).padStart(2, "0")} /{" "}
                {String(list.length).padStart(2, "0")}
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-[-0.03em] text-[var(--ink)] md:text-[28px]">
                {product.name}
              </h1>
            </div>
            <div className="shrink-0 text-right">
              <span className="block font-mono text-sm font-bold text-[var(--ink)] md:text-base">
                {formatPrice(product.price)}
              </span>
              {onSale && product.compareAtPrice && (
                <span className="block font-mono text-[11px] text-[var(--muted)] line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
            </div>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <p className="text-sm font-medium text-[var(--ink-soft)]">
              {product.fabricLine}
            </p>
            {onSale && (
              <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
                {t.saleBadge}
              </span>
            )}
            {product.isNew && (
              <span className="rounded-full border border-[var(--purple)]/45 bg-[var(--purple-soft)] px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-[var(--ink)]">
                {t.newBadge}
              </span>
            )}
            {isComingSoonPhoto && (
              <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
                {t.photoComingSoon}
              </span>
            )}
          </div>

          <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
            {product.fabricDetail}
          </p>

          {/* Media switcher thumbnails: AI model image (first) / Hanger photo / Play 6s video */}
          {modelMedia && (
            <div className="mt-3.5 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                  AI model image
                </span>
                {modelMedia.videoPath && mediaMode !== "video" && (
                  <button
                    type="button"
                    data-ai-model-thumb-play
                    onClick={() => setMediaMode("video")}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
                  >
                    <span aria-hidden="true">▶</span>
                    <span>Play 6s</span>
                  </button>
                )}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  data-media-thumb="model"
                  aria-pressed={mediaMode === "model" || mediaMode === "video"}
                  onClick={() => setMediaMode("model")}
                  className={`flex items-center gap-2 rounded-xl border p-1 pr-2.5 transition-all ${
                    mediaMode === "model" || mediaMode === "video"
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <img
                    src={modelMedia.imagePath}
                    alt={`${product.name} AI model`}
                    className="h-11 w-9 rounded-lg object-cover object-top"
                  />
                  <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em]">
                    Model
                  </span>
                </button>

                {product.cutoutPath && (
                  <button
                    type="button"
                    data-media-thumb="hanger"
                    aria-pressed={mediaMode === "hanger"}
                    onClick={() => setMediaMode("hanger")}
                    className={`flex items-center gap-2 rounded-xl border p-1 pr-2.5 transition-all ${
                      mediaMode === "hanger"
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                        : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <img
                      src={colorImage ?? product.cutoutPath}
                      alt={`${product.name} hanger photo`}
                      className="h-11 w-9 rounded-lg bg-[var(--bg)] object-contain p-0.5"
                    />
                    <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em]">
                      Hanger
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Round colour swatches with names (changes 3D garment photo live) */}
          <div className="mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink)]">
                Colour: <span className="font-normal text-[var(--ink-soft)]">{color.name}</span>
              </span>
              {color.isColorPreview && (
                <span
                  data-color-preview-badge
                  className="rounded-full border border-[var(--purple)]/45 bg-[var(--purple-soft)] px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-[var(--ink)]"
                >
                  {t.colorPreviewBadge}
                </span>
              )}
            </div>

            <div
              role="radiogroup"
              aria-label="Colour options"
              className="mt-2 flex flex-wrap gap-2"
            >
              {product.colors.map((c) => {
                const isActive = c.id === color.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    data-color-swatch={c.id}
                    onClick={() => {
                      setSelectedColorId(c.id);
                      if (modelMedia) setMediaMode("hanger");
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border py-1 pl-1 pr-2.5 text-[10px] font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                      isActive
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]"
                        : "border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink-soft)] hover:border-[var(--accent)]"
                    }`}
                    title={c.isColorPreview ? `${c.name} (${t.colorPreviewBadge})` : c.name}
                  >
                    <span
                      className={`h-5 w-5 rounded-full border border-white/25 ${
                        isActive ? "ring-2 ring-[var(--accent)] ring-offset-1 ring-offset-[var(--card)]" : ""
                      }`}
                      style={{ backgroundColor: c.hex }}
                      aria-hidden="true"
                    />
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.05em]">
                      {c.name}
                    </span>
                  </button>
                );
              })}
            </div>
            {hasMultipleColors && (
              <p className="mt-1.5 font-mono text-[9px] text-[var(--muted)]">
                Original photo shown first; extra swatches marked &ldquo;{t.colorPreviewBadge}&rdquo;.
              </p>
            )}
          </div>

          {/* Sizes (below details) + Size Advisor trigger */}
          <div className="mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink)]">
                {t.filterSize}
              </span>
              <div className="flex items-center gap-3">
                {isYouthSection && (
                  <button
                    type="button"
                    aria-expanded={sizeGuideOpen}
                    onClick={() => setSizeGuideOpen((v) => !v)}
                    className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)] underline underline-offset-4 hover:text-[var(--ink)]"
                  >
                    {t.sizeGuide}
                  </button>
                )}
                <button
                  type="button"
                  data-open-size-advisor
                  onClick={() => setSizeAdvisorOpen(true)}
                  className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--accent)] underline underline-offset-4 hover:opacity-80"
                >
                  {!isYouthSection && savedAdultProfile
                    ? t.yourSizeCheckAgain(savedAdultProfile.size)
                    : t.findMySize}
                </button>
              </div>
            </div>

            <div
              role="radiogroup"
              aria-label={t.filterSize}
              className={`mt-2 grid gap-1.5 ${
                product.sizes.length === 5 ? "grid-cols-5" : "grid-cols-6"
              }`}
            >
              {product.sizes.map((size) => {
                const selected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={isComingSoonPhoto}
                    onClick={() => setSelectedSize(size)}
                    className={`h-10 rounded-xl border font-mono text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40 ${
                      selected
                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                        : "border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink)] hover:border-[var(--accent)]"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            {sizeError && (
              <p role="alert" className="mt-2 font-mono text-[10px] font-medium text-[var(--accent)]">
                {t.selectSizeFirst}
              </p>
            )}

            {/* Boys / Girls expandable size guide (cm, estimates only) */}
            <AnimatePresence>
              {isYouthSection && sizeGuideOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]"
                >
                  <div className="p-3">
                    <p className="mb-2 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                      {t.sizeGuide} · {t.sizeGuideEst}
                    </p>
                    <table className="w-full text-left font-mono text-[10px] text-[var(--ink)]">
                      <thead>
                        <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                          <th className="py-1">{t.filterSize}</th>
                          <th className="py-1">Chest</th>
                          <th className="py-1">Waist</th>
                          <th className="py-1">Length</th>
                        </tr>
                      </thead>
                      <tbody>
                        {YOUTH_SIZE_GUIDE.map((row) => (
                          <tr key={row.size} className="border-b border-[var(--border)]/60 last:border-0">
                            <td className="py-1 font-semibold">{row.size}</td>
                            <td className="py-1">{row.chestCm}</td>
                            <td className="py-1">{row.waistCm}</td>
                            <td className="py-1">{row.lengthCm}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Action buttons: Add to bag + Wishlist + Try on (Men/Women only) */}
          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              disabled={isComingSoonPhoto || isFlying}
              onClick={handleAddClick}
              className={`h-11 w-full rounded-full font-mono text-xs font-bold uppercase tracking-[0.14em] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-45 ${
                alreadyInBag
                  ? "bg-[#c8ff00] text-[#141413] hover:brightness-95"
                  : "bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
              }`}
            >
              {isComingSoonPhoto
                ? t.photoComingSoon
                : isFlying
                  ? t.adding
                  : alreadyInBag
                    ? t.inTheBag
                    : t.addToBag}
            </button>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-pressed={isSaved}
                className={`h-10 rounded-full border font-mono text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors ${
                  isSaved
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink)] hover:border-[var(--accent)]"
                }`}
              >
                {isSaved ? `♥ ${t.wishlistLabel}` : `♡ ${t.wishlistLabel}`}
              </button>

            </div>
          </div>

          {/* Prev / Next strictly within active section */}
          <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3.5">
            <button
              type="button"
              onClick={() => stepPiece(-1)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <span aria-hidden="true">←</span>
              <span>{t.prevPiece}</span>
            </button>

            <button
              type="button"
              onClick={() => stepPiece(1)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <span>{t.nextPiece}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>

          <p className="mt-2.5 text-center font-mono text-[9px] uppercase tracking-[0.08em] text-[var(--muted)]">
            {t.placeholderNote}
          </p>
        </motion.aside>
      </AnimatePresence>

      <SizeAdvisorModal
        product={product}
        activeColorId={color.id}
        onAddSize={(sz) => {
          setSelectedSize(sz);
          triggerAddForSize(sz);
        }}
      />
    </>
  );
}
