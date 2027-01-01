import { ADULT_SIZES, type AdultSize, type Product } from "@/data/products";

export type SizeFitPref = "close" | "designed" | "relaxed";

export interface ProductMeasureRow {
  size: AdultSize;
  chestCm: number;
  waistCm: number;
  hipsCm: number;
  lengthCm: number;
}

export interface ProductSizeChartMeta {
  chartLabel: string;
  garmentCategory: "top" | "outerwear" | "bottom" | "full";
  intendedEaseCm: { chest: number; waist: number; hips: number };
  rows: ProductMeasureRow[];
}

function buildRows(
  chest: [number, number, number, number, number, number],
  waist: [number, number, number, number, number, number],
  hips: [number, number, number, number, number, number],
  length: [number, number, number, number, number, number]
): ProductMeasureRow[] {
  return ADULT_SIZES.map((size, i) => ({
    size,
    chestCm: chest[i],
    waistCm: waist[i],
    hipsCm: hips[i],
    lengthCm: length[i],
  }));
}

/**
 * Product-specific garment measurements (estimates/placeholders in cm).
 * Used directly by the free JS Smart Size Recommendation Engine to compute
 * real ease (garment measurement - body measurement) per product type.
 */
export function getProductSizeChart(product: Product): ProductSizeChartMeta {
  const key = product.cutoutKey;
  const type = product.typeLabel.toLowerCase();

  if (key.includes("hoodie") || type.includes("sweatshirt")) {
    return {
      chartLabel: "Relaxed Fleece Tops (Est.)",
      garmentCategory: "outerwear",
      intendedEaseCm: { chest: 14, waist: 12, hips: 10 },
      rows: buildRows(
        [102, 108, 114, 120, 127, 134],
        [98, 104, 110, 116, 123, 130],
        [98, 104, 110, 116, 123, 130],
        [66, 68, 70, 72, 74, 76]
      ),
    };
  }

  if (type.includes("jacket")) {
    return {
      chartLabel: "Layering Jackets (Est.)",
      garmentCategory: "outerwear",
      intendedEaseCm: { chest: 12, waist: 10, hips: 8 },
      rows: buildRows(
        [98, 104, 110, 116, 123, 130],
        [92, 98, 104, 110, 117, 124],
        [94, 100, 106, 112, 119, 126],
        [63, 65, 67, 69, 71, 73]
      ),
    };
  }

  if (type.includes("shorts")) {
    return {
      chartLabel: "Tailored Shorts (Est.)",
      garmentCategory: "bottom",
      intendedEaseCm: { chest: 0, waist: 2, hips: 8 },
      rows: buildRows(
        [86, 92, 98, 104, 111, 118],
        [72, 78, 84, 90, 97, 104],
        [94, 100, 106, 112, 119, 126],
        [44, 46, 48, 50, 52, 54]
      ),
    };
  }

  if (type.includes("skirt")) {
    return {
      chartLabel: "Pleated Midi Skirt (Est.)",
      garmentCategory: "bottom",
      intendedEaseCm: { chest: 0, waist: 1, hips: 14 },
      rows: buildRows(
        [84, 90, 96, 102, 109, 116],
        [66, 72, 78, 84, 91, 98],
        [100, 106, 112, 118, 125, 132],
        [76, 77, 78, 80, 81, 82]
      ),
    };
  }

  if (type.includes("jeans") || type.includes("cargo") || type.includes("trouser") || type.includes("palazzo")) {
    return {
      chartLabel: `${product.typeLabel} (Est.)`,
      garmentCategory: "bottom",
      intendedEaseCm: { chest: 0, waist: 2, hips: type.includes("palazzo") || type.includes("cargo") ? 12 : 7 },
      rows: buildRows(
        [86, 92, 98, 104, 111, 118],
        [71, 77, 83, 89, 96, 103],
        [96, 102, 108, 114, 121, 128],
        [98, 100, 102, 104, 106, 108]
      ),
    };
  }

  if (type.includes("dress") || type.includes("kurta") || type.includes("kurti") || type.includes("co-ord")) {
    return {
      chartLabel: `${product.typeLabel} (Est.)`,
      garmentCategory: "full",
      intendedEaseCm: { chest: 8, waist: 8, hips: 10 },
      rows: buildRows(
        [92, 98, 104, 110, 117, 124],
        [78, 84, 90, 96, 103, 110],
        [98, 104, 110, 116, 123, 130],
        [104, 106, 108, 110, 112, 114]
      ),
    };
  }

  if (type.includes("shirt") || type.includes("polo")) {
    return {
      chartLabel: `${product.typeLabel} (Est.)`,
      garmentCategory: "top",
      intendedEaseCm: { chest: 9, waist: 7, hips: 6 },
      rows: buildRows(
        [94, 100, 106, 112, 119, 126],
        [88, 94, 100, 106, 113, 120],
        [92, 98, 104, 110, 117, 124],
        [69, 71, 73, 75, 77, 79]
      ),
    };
  }

  // Default t-shirt / tank
  return {
    chartLabel: "Everyday Tops & Tees (Est.)",
    garmentCategory: "top",
    intendedEaseCm: { chest: 10, waist: 9, hips: 8 },
    rows: buildRows(
      [96, 102, 108, 114, 121, 128],
      [92, 98, 104, 110, 117, 124],
      [94, 100, 106, 112, 119, 126],
      [66, 68, 70, 72, 74, 76]
    ),
  };
}

export interface DirectBodyMeasurements {
  chestCm: number | null;
  waistCm: number | null;
  hipsCm: number | null;
}

export function estimateBodyMeasurementsFromHW(
  heightCm: number,
  weightKg: number,
  chestShape: "narrow" | "average" | "full",
  stomachShape: "flat" | "average" | "full",
  hipShape: "narrow" | "average" | "wide"
): { chestCm: number; waistCm: number; hipsCm: number } {
  const bmi = weightKg / Math.pow(heightCm / 100, 2);
  let chestCm = 52 + bmi * 1.9 + (heightCm - 165) * 0.16;
  let waistCm = 38 + bmi * 1.95 + (heightCm - 165) * 0.12;
  let hipsCm = 54 + bmi * 1.92 + (heightCm - 165) * 0.15;

  if (chestShape === "narrow") chestCm -= 4;
  if (chestShape === "full") chestCm += 5;
  if (stomachShape === "flat") waistCm -= 4;
  if (stomachShape === "full") waistCm += 6;
  if (hipShape === "narrow") hipsCm -= 4;
  if (hipShape === "wide") hipsCm += 5;

  return {
    chestCm: Math.round(chestCm),
    waistCm: Math.round(waistCm),
    hipsCm: Math.round(hipsCm),
  };
}
