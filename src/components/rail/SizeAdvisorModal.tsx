"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ADULT_SIZES,
  YOUTH_SIZE_GUIDE,
  YOUTH_SIZES,
  type AdultSize,
  type GarmentSize,
  type Product,
} from "@/data/products";
import { getStrings } from "@/lib/i18n";
import {
  estimateBodyMeasurementsFromHW,
  getProductSizeChart,
  type ProductSizeChartMeta,
} from "@/lib/sizeEngine";
import { useStore, type AdultFitProfile } from "@/store/useStore";

interface SizeAdvisorModalProps {
  product: Product;
  activeColorId: string;
  onAddSize: (size: GarmentSize) => void;
}

function cmToFeetLabel(cm: number): string {
  const totalIn = Math.round(cm / 2.54);
  const ft = Math.floor(totalIn / 12);
  const inch = totalIn % 12;
  return `${ft}'${inch}"`;
}

function kgToLb(kg: number): number {
  return Math.round(kg * 2.20462);
}

interface FitAssessment {
  recommendedIdx: number;
  matchPct: number;
  reasons: string[];
  bars: { label: string; score: number; hint: string }[]; // -100 tight, 0 spot-on, +100 loose
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function barHint(score: number): string {
  if (score <= -38) return "Tight";
  if (score <= -15) return "Slightly snug";
  if (score < 16) return "Spot-on";
  if (score < 42) return "Easy";
  return "Loose";
}

function computeAdultFit(
  chart: ProductSizeChartMeta,
  heightCm: number,
  weightKg: number,
  chestShape: "narrow" | "average" | "full",
  stomachShape: "flat" | "average" | "full",
  hipShape: "narrow" | "average" | "wide",
  fitPref: "close" | "designed" | "relaxed",
  directChestCm: number | null,
  directWaistCm: number | null,
  directHipsCm: number | null,
  compareIdxOverride: number | null
): FitAssessment {
  const est = estimateBodyMeasurementsFromHW(heightCm, weightKg, chestShape, stomachShape, hipShape);
  const bodyChest = directChestCm && directChestCm > 50 ? directChestCm : est.chestCm;
  const bodyWaist = directWaistCm && directWaistCm > 45 ? directWaistCm : est.waistCm;
  const bodyHips = directHipsCm && directHipsCm > 55 ? directHipsCm : est.hipsCm;

  const prefShift = fitPref === "close" ? -3 : fitPref === "relaxed" ? 4 : 0;
  const targetChest = bodyChest + chart.intendedEaseCm.chest + prefShift;
  const targetWaist = bodyWaist + chart.intendedEaseCm.waist + prefShift;
  const targetHips = bodyHips + chart.intendedEaseCm.hips + prefShift;

  // Score every actual garment size row in the product-specific chart!
  const weights =
    chart.garmentCategory === "bottom"
      ? { chest: 0, waist: 0.52, hips: 0.48 }
      : chart.garmentCategory === "full"
        ? { chest: 0.36, waist: 0.28, hips: 0.36 }
        : { chest: 0.52, waist: 0.28, hips: 0.20 };

  let recIdx = 0;
  let bestErr = Infinity;
  chart.rows.forEach((row, idx) => {
    const err =
      Math.abs(row.chestCm - targetChest) * weights.chest +
      Math.abs(row.waistCm - targetWaist) * weights.waist +
      Math.abs(row.hipsCm - targetHips) * weights.hips;
    if (err < bestErr) {
      bestErr = err;
      recIdx = idx;
    }
  });

  const chosenIdx = compareIdxOverride !== null ? compareIdxOverride : recIdx;
  const row = chart.rows[chosenIdx];
  const chestDiff = row.chestCm - targetChest;
  const waistDiff = row.waistCm - targetWaist;
  const hipDiff = row.hipsCm - targetHips;
  const idealLenOffset = (heightCm - 172) * 0.22;
  const lengthDiff = row.lengthCm - (chart.rows[recIdx].lengthCm + idealLenOffset);

  const chestScore = clamp(Math.round(chestDiff * 6.5), -88, 88);
  const waistScore = clamp(Math.round(waistDiff * 6.5), -88, 88);
  const hipScore = clamp(Math.round(hipDiff * 6.0), -88, 88);
  const lengthScore = clamp(Math.round(lengthDiff * 5.0), -80, 80);

  const avgAbs =
    Math.abs(chestScore) * (weights.chest || 0.2) +
    Math.abs(waistScore) * weights.waist +
    Math.abs(hipScore) * weights.hips;
  const matchPct = clamp(Math.round(97 - avgAbs * 0.85), 42, 96);

  const usedExact = Boolean(directChestCm || directWaistCm || directHipsCm);
  const reasons: string[] = [];
  reasons.push(
    usedExact
      ? `Matched against ${chart.chartLabel} using your direct cm inputs.`
      : `Matched against ${chart.chartLabel} (estimated body: ${bodyChest}/${bodyWaist}/${bodyHips} cm).`
  );
  if (chosenIdx !== recIdx) {
    reasons.push(
      chosenIdx < recIdx
        ? `Comparing ${row.size} vs recommended ${chart.rows[recIdx].size} — closer fit.`
        : `Comparing ${row.size} vs recommended ${chart.rows[recIdx].size} — extra ease.`
    );
  }
  reasons.push(`Garment ${row.size}: Chest ${row.chestCm} · Waist ${row.waistCm} · Hips ${row.hipsCm} cm (est.).`);

  return {
    recommendedIdx: recIdx,
    matchPct,
    reasons: reasons.slice(0, 3),
    bars: [
      { label: "Chest", score: chestScore, hint: barHint(chestScore) },
      { label: "Waist", score: waistScore, hint: barHint(waistScore) },
      { label: "Hips", score: hipScore, hint: barHint(hipScore) },
      { label: "Length", score: lengthScore, hint: barHint(lengthScore) },
    ],
  };
}

function computeYouthFit(
  heightCm: number,
  ageYrs: number,
  compareIdxOverride: number | null
): FitAssessment {
  // Height & age ONLY (no weight, no body-shape questions!)
  const base = (heightCm - 102) / 14.5 + (ageYrs - 4) * 0.08;
  const recIdx = clamp(Math.round(base), 0, YOUTH_SIZES.length - 1);
  const chosenIdx = compareIdxOverride !== null ? compareIdxOverride : recIdx;
  const delta = chosenIdx - base;

  const chestScore = clamp(Math.round(delta * 48), -85, 85);
  const waistScore = clamp(Math.round(delta * 44), -85, 85);
  const hipScore = clamp(Math.round(delta * 42), -85, 85);
  const lengthScore = clamp(Math.round(delta * 46 - (heightCm - (102 + recIdx * 14.5)) * 1.1), -80, 80);

  const avgAbs = (Math.abs(chestScore) + Math.abs(waistScore) + Math.abs(hipScore) + Math.abs(lengthScore)) / 4;
  const matchPct = clamp(Math.round(95 - avgAbs * 0.72), 45, 94);

  const reasons = [
    chosenIdx === recIdx
      ? `Based on ${heightCm} cm height & age ${ageYrs} (estimate).`
      : `Comparing ${YOUTH_SIZES[chosenIdx]} against our ${YOUTH_SIZES[recIdx]} estimate.`,
    "Allow room to grow if between sizes.",
    "Height & age only — answers are never saved.",
  ];

  return {
    recommendedIdx: recIdx,
    matchPct,
    reasons,
    bars: [
      { label: "Chest", score: chestScore, hint: barHint(chestScore) },
      { label: "Waist", score: waistScore, hint: barHint(waistScore) },
      { label: "Hips", score: hipScore, hint: barHint(hipScore) },
      { label: "Length", score: lengthScore, hint: barHint(lengthScore) },
    ],
  };
}

export function SizeAdvisorModal({ product, onAddSize }: SizeAdvisorModalProps) {
  const open = useStore((s) => s.sizeAdvisorOpen);
  const lang = useStore((s) => s.lang);
  const savedAdultProfile = useStore((s) => s.savedAdultProfile);
  const setSizeAdvisorOpen = useStore((s) => s.setSizeAdvisorOpen);
  const saveAdultProfile = useStore((s) => s.saveAdultProfile);

  const t = getStrings(lang);
  const isYouth = product.section === "boys" || product.section === "girls";
  const sizes = isYouth ? YOUTH_SIZES : ADULT_SIZES;
  const productChart = useMemo(() => getProductSizeChart(product), [product]);

  const [tab, setTab] = useState<"find" | "chart">("find");
  const [heightUnit, setHeightUnit] = useState<"cm" | "ft">("cm");
  const [weightUnit, setWeightUnit] = useState<"kg" | "lb">("kg");

  // Adult inputs (initialized from saved profile when available)
  const [heightCm, setHeightCm] = useState<number>(172);
  const [weightKg, setWeightKg] = useState<number>(68);
  const [chestShape, setChestShape] = useState<"narrow" | "average" | "full">("average");
  const [stomachShape, setStomachShape] = useState<"flat" | "average" | "full">("average");
  const [hipShape, setHipShape] = useState<"narrow" | "average" | "wide">("average");
  const [fitPref, setFitPref] = useState<"close" | "designed" | "relaxed">("designed");
  // Optional direct body measurements (cm)
  const [directChest, setDirectChest] = useState<string>("");
  const [directWaist, setDirectWaist] = useState<string>("");
  const [directHips, setDirectHips] = useState<string>("");

  // Youth inputs (ephemeral ONLY — never saved to localStorage!)
  const [youthHeightCm, setYouthHeightCm] = useState<number>(126);
  const [youthAge, setYouthAge] = useState<number>(7);

  const [compareIdx, setCompareIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    setTab("find");
    setCompareIdx(null);
    if (isYouth) {
      // Always reset youth inputs fresh; never persist or restore!
      setYouthHeightCm(126);
      setYouthAge(7);
    } else if (savedAdultProfile) {
      setHeightCm(savedAdultProfile.heightCm);
      setWeightKg(savedAdultProfile.weightKg);
      setChestShape(savedAdultProfile.chestShape);
      setStomachShape(savedAdultProfile.stomachShape);
      setHipShape(savedAdultProfile.hipShape);
      setFitPref(savedAdultProfile.fitPref);
    }
  }, [open, isYouth, savedAdultProfile]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setSizeAdvisorOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setSizeAdvisorOpen]);

  const assessment = useMemo(() => {
    if (isYouth) {
      return computeYouthFit(youthHeightCm, youthAge, compareIdx);
    }
    const cNum = Number(directChest);
    const wNum = Number(directWaist);
    const hNum = Number(directHips);
    return computeAdultFit(
      productChart,
      heightCm,
      weightKg,
      chestShape,
      stomachShape,
      hipShape,
      fitPref,
      Number.isFinite(cNum) && cNum > 50 ? cNum : null,
      Number.isFinite(wNum) && wNum > 45 ? wNum : null,
      Number.isFinite(hNum) && hNum > 55 ? hNum : null,
      compareIdx
    );
  }, [
    isYouth,
    productChart,
    youthHeightCm,
    youthAge,
    heightCm,
    weightKg,
    chestShape,
    stomachShape,
    hipShape,
    fitPref,
    directChest,
    directWaist,
    directHips,
    compareIdx,
  ]);

  const activeSizeIdx = compareIdx !== null ? compareIdx : assessment.recommendedIdx;
  const activeSize = sizes[activeSizeIdx] as GarmentSize;

  // Ring geometry for estimated fit match %
  const ringR = 40;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - assessment.matchPct / 100);

  function handleApplyAndAdd() {
    if (!isYouth) {
      const profile: AdultFitProfile = {
        size: ADULT_SIZES[assessment.recommendedIdx] as AdultSize,
        heightCm,
        weightKg,
        chestShape,
        stomachShape,
        hipShape,
        fitPref,
      };
      saveAdultProfile(profile);
    }
    onAddSize(activeSize);
    setSizeAdvisorOpen(false);
  }

  function handleSaveRecommendation() {
    if (!isYouth) {
      const profile: AdultFitProfile = {
        size: ADULT_SIZES[assessment.recommendedIdx] as AdultSize,
        heightCm,
        weightKg,
        chestShape,
        stomachShape,
        hipShape,
        fitPref,
      };
      saveAdultProfile(profile);
    }
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="advisor-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSizeAdvisorOpen(false)}
            className="pointer-events-auto fixed inset-0 z-[85] bg-[var(--backdrop-overlay)] backdrop-blur-[3px]"
            aria-hidden="true"
          />

          <motion.div
            key="advisor-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={t.sizeAdvisorTitle}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto fixed inset-x-3 bottom-3 top-auto z-[90] flex max-h-[88dvh] flex-col overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink)] shadow-2xl sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[min(94vw,680px)] sm:-translate-x-1/2 sm:-translate-y-1/2"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3.5 sm:px-6">
              <div>
                <h2 className="text-base font-bold tracking-[-0.02em] text-[var(--ink)] sm:text-lg">
                  {t.sizeAdvisorTitle}
                </h2>
                <p className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[var(--muted)]">
                  {t.sections[product.section]} · {product.name} · {t.estimateLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  handleSaveRecommendation();
                  setSizeAdvisorOpen(false);
                }}
                aria-label={t.close}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--card)] text-sm text-[var(--ink)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
              >
                ×
              </button>
            </div>

            {/* Tabs: Find my size | Size chart */}
            <div className="flex gap-1 border-b border-[var(--border)] bg-[var(--card)]/50 px-5 py-2 sm:px-6">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "find"}
                onClick={() => setTab("find")}
                className={`rounded-full px-4 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors ${
                  tab === "find"
                    ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {t.tabFindMySize}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "chart"}
                onClick={() => setTab("chart")}
                className={`rounded-full px-4 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors ${
                  tab === "chart"
                    ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {t.tabSizeChart}
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
              {tab === "chart" ? (
                <div>
                  <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--muted)]">
                    {isYouth ? `${t.sections[product.section]} · ${t.sizeGuideEst} (cm)` : `${productChart.chartLabel} · garment measurements (cm)`}
                  </p>
                  <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--card)]">
                    <table className="w-full text-left font-mono text-[11px]">
                      <thead>
                        <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                          <th className="px-3 py-2.5">{t.filterSize}</th>
                          <th className="px-3 py-2.5">Chest</th>
                          <th className="px-3 py-2.5">Waist</th>
                          {!isYouth && <th className="px-3 py-2.5">Hips</th>}
                          <th className="px-3 py-2.5">Length</th>
                        </tr>
                      </thead>
                      <tbody>
                        {isYouth
                          ? YOUTH_SIZE_GUIDE.map((row) => (
                              <tr key={row.size} className="border-b border-[var(--border)]/60 last:border-0">
                                <td className="px-3 py-2 font-bold text-[var(--accent)]">{row.size}</td>
                                <td className="px-3 py-2">{row.chestCm}</td>
                                <td className="px-3 py-2">{row.waistCm}</td>
                                <td className="px-3 py-2">{row.lengthCm}</td>
                              </tr>
                            ))
                          : productChart.rows.map((row) => (
                              <tr
                                key={row.size}
                                className={`border-b border-[var(--border)]/60 last:border-0 ${
                                  row.size === ADULT_SIZES[assessment.recommendedIdx]
                                    ? "bg-[var(--accent-soft)]"
                                    : ""
                                }`}
                              >
                                <td className="px-3 py-2 font-bold text-[var(--accent)]">{row.size}</td>
                                <td className="px-3 py-2">{row.chestCm}</td>
                                <td className="px-3 py-2">{row.waistCm}</td>
                                <td className="px-3 py-2">{row.hipsCm}</td>
                                <td className="px-3 py-2">{row.lengthCm}</td>
                              </tr>
                            ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {/* Left column: Sliders & questions */}
                  <div className="space-y-4">
                    {isYouth && (
                      <div className="rounded-xl border border-[var(--purple)]/35 bg-[var(--purple-soft)] px-3 py-2 font-mono text-[10px] text-[var(--ink)]">
                        {t.youthPrivacyNote}
                      </div>
                    )}

                    {/* Height slider (cm / ft) */}
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--ink)]">
                          Height
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[var(--accent)]">
                            {heightUnit === "cm"
                              ? `${isYouth ? youthHeightCm : heightCm} cm`
                              : cmToFeetLabel(isYouth ? youthHeightCm : heightCm)}
                          </span>
                          <div className="inline-flex rounded-full border border-[var(--border-strong)] bg-[var(--card)] p-0.5 font-mono text-[9px]">
                            {(["cm", "ft"] as const).map((u) => (
                              <button
                                key={u}
                                type="button"
                                onClick={() => setHeightUnit(u)}
                                className={`rounded-full px-2 py-0.5 font-bold uppercase ${
                                  heightUnit === u
                                    ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                                    : "text-[var(--muted)]"
                                }`}
                              >
                                {u}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                      <input
                        type="range"
                        aria-label="Height"
                        min={isYouth ? 95 : 145}
                        max={isYouth ? 170 : 205}
                        value={isYouth ? youthHeightCm : heightCm}
                        onChange={(e) => {
                          setCompareIdx(null);
                          if (isYouth) setYouthHeightCm(Number(e.target.value));
                          else setHeightCm(Number(e.target.value));
                        }}
                        className="mt-2 w-full accent-[#ff6a1a]"
                      />
                    </div>

                    {isYouth ? (
                      /* Youth: Age ONLY — NO weight, NO body-shape questions */
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--ink)]">
                            Age
                          </span>
                          <span className="font-mono text-xs font-bold text-[var(--accent)]">
                            {youthAge} yrs
                          </span>
                        </div>
                        <input
                          type="range"
                          aria-label="Age"
                          min={2}
                          max={14}
                          value={youthAge}
                          onChange={(e) => {
                            setCompareIdx(null);
                            setYouthAge(Number(e.target.value));
                          }}
                          className="mt-2 w-full accent-[#ff6a1a]"
                        />
                      </div>
                    ) : (
                      <>
                        {/* Adult Weight slider (kg / lb) */}
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--ink)]">
                              Weight
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-[var(--accent)]">
                                {weightUnit === "kg" ? `${weightKg} kg` : `${kgToLb(weightKg)} lb`}
                              </span>
                              <div className="inline-flex rounded-full border border-[var(--border-strong)] bg-[var(--card)] p-0.5 font-mono text-[9px]">
                                {(["kg", "lb"] as const).map((u) => (
                                  <button
                                    key={u}
                                    type="button"
                                    onClick={() => setWeightUnit(u)}
                                    className={`rounded-full px-2 py-0.5 font-bold uppercase ${
                                      weightUnit === u
                                        ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                                        : "text-[var(--muted)]"
                                    }`}
                                  >
                                    {u}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                          <input
                            type="range"
                            aria-label="Weight"
                            min={40}
                            max={130}
                            value={weightKg}
                            onChange={(e) => {
                              setCompareIdx(null);
                              setWeightKg(Number(e.target.value));
                            }}
                            className="mt-2 w-full accent-[#ff6a1a]"
                          />
                        </div>

                        {/* Body shape selectors (adult only) */}
                        <div className="space-y-2.5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3">
                          <span className="block font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                            Body shape
                          </span>

                          {(
                            [
                              {
                                label: "Bust / Chest",
                                value: chestShape,
                                setter: setChestShape,
                                opts: [
                                  { id: "narrow", label: "Slim" },
                                  { id: "average", label: "Average" },
                                  { id: "full", label: "Full" },
                                ],
                              },
                              {
                                label: "Stomach",
                                value: stomachShape,
                                setter: setStomachShape,
                                opts: [
                                  { id: "flat", label: "Flat" },
                                  { id: "average", label: "Average" },
                                  { id: "full", label: "Full" },
                                ],
                              },
                              {
                                label: "Hips",
                                value: hipShape,
                                setter: setHipShape,
                                opts: [
                                  { id: "narrow", label: "Narrow" },
                                  { id: "average", label: "Average" },
                                  { id: "wide", label: "Wide" },
                                ],
                              },
                            ] as const
                          ).map((group) => (
                            <div key={group.label}>
                              <span className="text-[11px] font-medium text-[var(--ink-soft)]">
                                {group.label}
                              </span>
                              <div className="mt-1 grid grid-cols-3 gap-1.5">
                                {group.opts.map((opt) => (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => {
                                      setCompareIdx(null);
                                      (group.setter as (v: string) => void)(opt.id);
                                    }}
                                    className={`h-8 rounded-lg border font-mono text-[10px] font-semibold transition-colors ${
                                      group.value === opt.id
                                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                                        : "border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink)] hover:border-[var(--accent)]"
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Optional exact body measurements in cm */}
                        <div className="space-y-1.5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3">
                          <span className="block font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                            Exact measurements (optional, cm)
                          </span>
                          <div className="grid grid-cols-3 gap-1.5">
                            <label className="block">
                              <span className="font-mono text-[9px] text-[var(--muted)]">Chest</span>
                              <input
                                type="number"
                                min={60}
                                max={150}
                                placeholder="e.g. 98"
                                value={directChest}
                                onChange={(e) => {
                                  setCompareIdx(null);
                                  setDirectChest(e.target.value);
                                }}
                                data-size-input-chest
                                className="mt-0.5 h-8 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2 font-mono text-[10px] text-[var(--ink)] outline-none focus:border-[var(--accent)]"
                              />
                            </label>
                            <label className="block">
                              <span className="font-mono text-[9px] text-[var(--muted)]">Waist</span>
                              <input
                                type="number"
                                min={50}
                                max={145}
                                placeholder="e.g. 84"
                                value={directWaist}
                                onChange={(e) => {
                                  setCompareIdx(null);
                                  setDirectWaist(e.target.value);
                                }}
                                data-size-input-waist
                                className="mt-0.5 h-8 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2 font-mono text-[10px] text-[var(--ink)] outline-none focus:border-[var(--accent)]"
                              />
                            </label>
                            <label className="block">
                              <span className="font-mono text-[9px] text-[var(--muted)]">Hips</span>
                              <input
                                type="number"
                                min={65}
                                max={155}
                                placeholder="e.g. 100"
                                value={directHips}
                                onChange={(e) => {
                                  setCompareIdx(null);
                                  setDirectHips(e.target.value);
                                }}
                                data-size-input-hips
                                className="mt-0.5 h-8 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2 font-mono text-[10px] text-[var(--ink)] outline-none focus:border-[var(--accent)]"
                              />
                            </label>
                          </div>
                        </div>

                        {/* Fit preference */}
                        <div>
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--ink)]">
                            Fit preference
                          </span>
                          <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                            {(
                              [
                                { id: "close", label: "Close" },
                                { id: "designed", label: "As designed" },
                                { id: "relaxed", label: "Relaxed" },
                              ] as const
                            ).map((fp) => (
                              <button
                                key={fp.id}
                                type="button"
                                onClick={() => {
                                  setCompareIdx(null);
                                  setFitPref(fp.id);
                                }}
                                className={`h-9 rounded-xl border font-mono text-[10px] font-semibold transition-colors ${
                                  fitPref === fp.id
                                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                                    : "border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)] hover:border-[var(--accent)]"
                                }`}
                              >
                                {fp.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Right column: Live size ring, reasons, fit bars, compare slider, Add to bag */}
                  <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
                    <div className="flex items-center gap-4">
                      {/* Size ring with estimated fit match % */}
                      <div className="relative h-24 w-24 shrink-0">
                        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                          <circle
                            cx="50"
                            cy="50"
                            r={ringR}
                            fill="none"
                            stroke="var(--border-strong)"
                            strokeWidth="8"
                          />
                          <circle
                            cx="50"
                            cy="50"
                            r={ringR}
                            fill="none"
                            stroke="var(--accent)"
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeDasharray={ringC}
                            strokeDashoffset={ringOffset}
                            style={{ transition: "stroke-dashoffset 0.25s ease" }}
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span
                            data-advisor-result-size
                            className="text-2xl font-extrabold leading-none text-[var(--ink)]"
                          >
                            {activeSize}
                          </span>
                          <span className="mt-0.5 font-mono text-[9px] font-bold text-[var(--accent)]">
                            {assessment.matchPct}% est.
                          </span>
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--accent)]">
                          {activeSizeIdx === assessment.recommendedIdx
                            ? "Estimated match"
                            : `Comparing ${activeSize} (pick: ${sizes[assessment.recommendedIdx]})`}
                        </p>
                        <ul className="mt-1.5 space-y-1 text-[11px] leading-snug text-[var(--ink-soft)]">
                          {assessment.reasons.map((r, i) => (
                            <li key={i}>• {r}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Fit bars: Chest, Waist, Hips, Length */}
                    <div className="space-y-2.5">
                      {assessment.bars.map((bar) => {
                        const pct = clamp(50 + bar.score * 0.45, 8, 92);
                        return (
                          <div key={bar.label}>
                            <div className="flex items-center justify-between font-mono text-[10px]">
                              <span className="font-semibold uppercase text-[var(--ink)]">
                                {bar.label}
                              </span>
                              <span className="text-[var(--muted)]">{bar.hint}</span>
                            </div>
                            <div className="relative mt-1 h-2 w-full rounded-full bg-[var(--bg-elevated)]">
                              {/* Spot-on center zone */}
                              <div className="absolute inset-y-0 left-[38%] right-[38%] rounded-full bg-[var(--purple-soft)]" />
                              <div
                                className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--card)] bg-[var(--accent)] shadow transition-all duration-200"
                                style={{ left: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                      <div className="flex justify-between font-mono text-[8.5px] uppercase tracking-[0.08em] text-[var(--muted)]">
                        <span>Tight</span>
                        <span>Spot-on</span>
                        <span>Loose</span>
                      </div>
                    </div>

                    {/* Compare sizes slider */}
                    <div>
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span className="font-semibold uppercase text-[var(--ink)]">
                          Compare sizes
                        </span>
                        <span className="text-[var(--muted)]">{activeSize}</span>
                      </div>
                      <input
                        type="range"
                        aria-label="Compare sizes"
                        min={0}
                        max={sizes.length - 1}
                        step={1}
                        value={activeSizeIdx}
                        onChange={(e) => setCompareIdx(Number(e.target.value))}
                        className="mt-1.5 w-full accent-[#ff6a1a]"
                      />
                      <div className="mt-1 flex justify-between font-mono text-[9px] text-[var(--muted)]">
                        {sizes.map((s, idx) => (
                          <span
                            key={s}
                            className={idx === activeSizeIdx ? "font-bold text-[var(--accent)]" : ""}
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <button
                        type="button"
                        disabled={!product.photoReady}
                        onClick={handleApplyAndAdd}
                        className="h-11 w-full rounded-full bg-[var(--accent)] font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        {product.photoReady
                          ? `${t.addToBag} — ${activeSize}`
                          : t.photoComingSoon}
                      </button>
                      <p className="text-center font-mono text-[9px] uppercase tracking-[0.08em] text-[var(--muted)]">
                        {t.estimateLabel}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
