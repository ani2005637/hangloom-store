import cutoutsData from "@/data/garmentCutouts.json";

export type StoreSection = "men" | "women" | "boys" | "girls";

export type AdultSize = "XS" | "S" | "M" | "L" | "XL" | "XXL";
export type YouthSize = "XS" | "S" | "M" | "L" | "XL";
export type GarmentSize = AdultSize | YouthSize;

export interface SizeGuideRow {
  size: YouthSize;
  chestCm: string;
  waistCm: string;
  lengthCm: string;
}

export interface GarmentColor {
  id: string;
  name: string;
  hex: string;
  accentHex?: string;
  backdropHex: string;
}

export interface Product {
  id: string;
  section: StoreSection;
  typeLabel: string;
  name: string;
  price: number;
  priceIsPlaceholder: true;
  fabricLine: string;
  fabricDetail: string;
  colors: GarmentColor[];
  defaultColorId: string;
  sizes: GarmentSize[];
  cutoutKey: string;
  cutoutPath: string | null;
  photoReady: boolean;
  railHeight: number;
  sectionOrder: number;
  measurementsIsPlaceholder: true;
}

export const SECTION_OPTIONS: {
  id: StoreSection;
  label: string;
}[] = [
  { id: "men", label: "Men" },
  { id: "women", label: "Women" },
  { id: "boys", label: "Boys" },
  { id: "girls", label: "Girls" },
];

export const ADULT_SIZES: AdultSize[] = ["XS", "S", "M", "L", "XL", "XXL"];
export const YOUTH_SIZES: YouthSize[] = ["XS", "S", "M", "L", "XL"];

export const YOUTH_SIZE_GUIDE: SizeGuideRow[] = [
  { size: "XS", chestCm: "64", waistCm: "56", lengthCm: "46" },
  { size: "S", chestCm: "69", waistCm: "60", lengthCm: "50" },
  { size: "M", chestCm: "74", waistCm: "64", lengthCm: "55" },
  { size: "L", chestCm: "80", waistCm: "68", lengthCm: "60" },
  { size: "XL", chestCm: "86", waistCm: "72", lengthCm: "64" },
];

const CUTOUT_MAP = cutoutsData as Record<
  string,
  { id: string; path: string; width: number; height: number; aspect: number; hookX: number; hookY: number }
>;

function makeProduct(
  spec: Omit<Product, "priceIsPlaceholder" | "measurementsIsPlaceholder" | "cutoutPath" | "photoReady">
): Product {
  const cutout = CUTOUT_MAP[spec.cutoutKey];
  return {
    ...spec,
    priceIsPlaceholder: true,
    measurementsIsPlaceholder: true,
    cutoutPath: cutout ? cutout.path : null,
    photoReady: Boolean(cutout),
  };
}

export const MEN_PRODUCTS: Product[] = [
  makeProduct({
    id: "men-t-shirt",
    section: "men",
    typeLabel: "T-shirt",
    name: "Black Graphic Tee",
    price: 1990,
    fabricLine: "270 GSM heavyweight dry cotton",
    fabricDetail: "Oversized fit with matte abstract geometric chest print.",
    defaultColorId: "obsidian-lime",
    colors: [{ id: "obsidian-lime", name: "Black / Lime", hex: "#1B1B1D", accentHex: "#C8FF00", backdropHex: "#E6E6E3" }],
    sizes: ADULT_SIZES,
    cutoutKey: "black-graphic-tee",
    railHeight: 1.76,
    sectionOrder: 0,
  }),
  makeProduct({
    id: "men-formal-shirt",
    section: "men",
    typeLabel: "Formal shirt",
    name: "White Button Shirt",
    price: 2790,
    fabricLine: "145 GSM crisp cotton poplin",
    fabricDetail: "Relaxed dropped shoulder, curved hem, and tonal matte buttons.",
    defaultColorId: "optic-white",
    colors: [{ id: "optic-white", name: "Optic White", hex: "#F4F4F1", accentHex: "#DCDCD8", backdropHex: "#EDEDEA" }],
    sizes: ADULT_SIZES,
    cutoutKey: "white-button-shirt",
    railHeight: 1.86,
    sectionOrder: 1,
  }),
  makeProduct({
    id: "men-polo",
    section: "men",
    typeLabel: "Polo",
    name: "Forest Piqué Polo",
    price: 2290,
    fabricLine: "240 GSM combed cotton piqué",
    fabricDetail: "Breathable honeycomb knit with tonal two-button placket.",
    defaultColorId: "forest",
    colors: [{ id: "forest", name: "Forest Green", hex: "#213A2A", accentHex: "#192C20", backdropHex: "#E4EAE6" }],
    sizes: ADULT_SIZES,
    cutoutKey: "men-polo",
    railHeight: 1.78,
    sectionOrder: 2,
  }),
  makeProduct({
    id: "men-hoodie",
    section: "men",
    typeLabel: "Hoodie",
    name: "Heavyweight Hoodie",
    price: 4490,
    fabricLine: "460 GSM brushed French terry",
    fabricDetail: "Double-layer structured hood, dropped shoulders, double-needle seams.",
    defaultColorId: "obsidian",
    colors: [
      { id: "obsidian", name: "Obsidian", hex: "#1B1B1D", accentHex: "#2F2F33", backdropHex: "#E6E6E3" },
      { id: "bone", name: "Bone", hex: "#E5E2D9", accentHex: "#CBC6BA", backdropHex: "#EFECE6" },
      { id: "stone", name: "Stone", hex: "#9E9B95", accentHex: "#827F79", backdropHex: "#EAE9E6" },
      { id: "forest", name: "Forest", hex: "#2A3E32", accentHex: "#1E2D24", backdropHex: "#E4EAE6" },
      { id: "sand", name: "Sand", hex: "#C2B299", accentHex: "#A6967D", backdropHex: "#F0ECE4" },
      { id: "crimson", name: "Crimson", hex: "#6B2229", accentHex: "#4F171D", backdropHex: "#EFE5E6" },
    ],
    sizes: ADULT_SIZES,
    cutoutKey: "hoodie",
    railHeight: 1.84,
    sectionOrder: 3,
  }),
  makeProduct({
    id: "men-sweatshirt",
    section: "men",
    typeLabel: "Sweatshirt",
    name: "Cream Sweatshirt",
    price: 3290,
    fabricLine: "420 GSM loopback cotton fleece",
    fabricDetail: "Relaxed crewneck silhouette with thick ribbed cuffs and hem.",
    defaultColorId: "cream",
    colors: [{ id: "cream", name: "Cream", hex: "#ECE4D3", accentHex: "#CFC5B2", backdropHex: "#F1ECE2" }],
    sizes: ADULT_SIZES,
    cutoutKey: "cream-sweatshirt",
    railHeight: 1.82,
    sectionOrder: 4,
  }),
  makeProduct({
    id: "men-track-jacket",
    section: "men",
    typeLabel: "Track jacket",
    name: "Panel Track Jacket",
    price: 4990,
    fabricLine: "180 GSM crinkle nylon & wool rib",
    fabricDetail: "Two-way zip front, stand collar, and articulated contrast sleeves.",
    defaultColorId: "black-white",
    colors: [{ id: "black-white", name: "Black / White", hex: "#1F2022", accentHex: "#DFDDD4", backdropHex: "#E7E6E2" }],
    sizes: ADULT_SIZES,
    cutoutKey: "track-jacket",
    railHeight: 1.84,
    sectionOrder: 5,
  }),
  makeProduct({
    id: "men-denim-jacket",
    section: "men",
    typeLabel: "Denim jacket",
    name: "Washed Denim Jacket",
    price: 5490,
    fabricLine: "14 oz rigid selvedge cotton denim",
    fabricDetail: "Vintage mid-blue stone wash with matte shank buttons and chest flaps.",
    defaultColorId: "washed-indigo",
    colors: [{ id: "washed-indigo", name: "Washed Indigo", hex: "#5C7899", accentHex: "#3C5069", backdropHex: "#E7EBF0" }],
    sizes: ADULT_SIZES,
    cutoutKey: "denim-jacket",
    railHeight: 1.82,
    sectionOrder: 6,
  }),
  makeProduct({
    id: "men-kurta",
    section: "men",
    typeLabel: "Kurta",
    name: "Straight Cotton Kurta",
    price: 2990,
    fabricLine: "160 GSM breathable slub cotton",
    fabricDetail: "Clean straight cut with concealed button placket and side vents.",
    defaultColorId: "off-white",
    colors: [{ id: "off-white", name: "Off-White", hex: "#EFECE4", accentHex: "#D4CFC4", backdropHex: "#EFECE6" }],
    sizes: ADULT_SIZES,
    cutoutKey: "men-kurta",
    railHeight: 1.92,
    sectionOrder: 7,
  }),
  makeProduct({
    id: "men-jeans",
    section: "men",
    typeLabel: "Jeans",
    name: "Straight Denim Jeans",
    price: 3990,
    fabricLine: "13.5 oz mid-blue cotton denim",
    fabricDetail: "Mid-rise five-pocket cut with clean straight-leg drape.",
    defaultColorId: "mid-blue",
    colors: [{ id: "mid-blue", name: "Mid Blue", hex: "#4D6C90", accentHex: "#334A66", backdropHex: "#E6EBF1" }],
    sizes: ADULT_SIZES,
    cutoutKey: "men-jeans",
    railHeight: 2.0,
    sectionOrder: 8,
  }),
  makeProduct({
    id: "men-cargo-pants",
    section: "men",
    typeLabel: "Cargo pants",
    name: "Olive Cargo Pants",
    price: 3890,
    fabricLine: "320 GSM garment-dyed ripstop",
    fabricDetail: "Gusseted bellows pockets, articulated knees, and straight wide leg.",
    defaultColorId: "olive",
    colors: [{ id: "olive", name: "Olive", hex: "#535B41", accentHex: "#3B412E", backdropHex: "#E8EAE4" }],
    sizes: ADULT_SIZES,
    cutoutKey: "olive-cargo-pants",
    railHeight: 2.0,
    sectionOrder: 9,
  }),
  makeProduct({
    id: "men-formal-trousers",
    section: "men",
    typeLabel: "Formal trousers",
    name: "Wide-Leg Trousers",
    price: 3690,
    fabricLine: "310 GSM brushed cotton twill",
    fabricDetail: "Double front pleats, straight wide drape, and concealed hook waist.",
    defaultColorId: "brown-twill",
    colors: [{ id: "brown-twill", name: "Brown Twill", hex: "#6B4E38", accentHex: "#4D3727", backdropHex: "#E9E6E2" }],
    sizes: ADULT_SIZES,
    cutoutKey: "wide-leg-trousers",
    railHeight: 2.0,
    sectionOrder: 10,
  }),
  makeProduct({
    id: "men-shorts",
    section: "men",
    typeLabel: "Shorts",
    name: "Beige Tailored Shorts",
    price: 2190,
    fabricLine: "260 GSM brushed cotton chino",
    fabricDetail: "Relaxed knee-length cut with slant pockets and clean hem finish.",
    defaultColorId: "beige",
    colors: [{ id: "beige", name: "Beige", hex: "#CFC1A8", accentHex: "#B0A289", backdropHex: "#EFEBE3" }],
    sizes: ADULT_SIZES,
    cutoutKey: "beige-shorts",
    railHeight: 1.54,
    sectionOrder: 11,
  }),
];

export const WOMEN_PRODUCTS: Product[] = [
  makeProduct({
    id: "women-top",
    section: "women",
    typeLabel: "Top",
    name: "Ribbed Studio Tank",
    price: 1290,
    fabricLine: "240 GSM organic cotton rib",
    fabricDetail: "Fine 2×2 knit with bound armholes and tonal contrast stripes.",
    defaultColorId: "white-grey",
    colors: [{ id: "white-grey", name: "White / Grey", hex: "#E4E2DA", accentHex: "#8D9094", backdropHex: "#EAEAE6" }],
    sizes: ADULT_SIZES,
    cutoutKey: "tank",
    railHeight: 1.6,
    sectionOrder: 0,
  }),
  makeProduct({
    id: "women-t-shirt",
    section: "women",
    typeLabel: "T-shirt",
    name: "Acid Wash Tee",
    price: 1890,
    fabricLine: "280 GSM combed cotton jersey",
    fabricDetail: "Boxy drop-shoulder cut with garment-dyed acid-lime swirl wash.",
    defaultColorId: "lime-wash",
    colors: [{ id: "lime-wash", name: "Lime Wash", hex: "#B9E924", accentHex: "#1E2A14", backdropHex: "#E9EEE0" }],
    sizes: ADULT_SIZES,
    cutoutKey: "graphic-tee",
    railHeight: 1.74,
    sectionOrder: 1,
  }),
  makeProduct({
    id: "women-shirt",
    section: "women",
    typeLabel: "Shirt",
    name: "Relaxed Poplin Shirt",
    price: 2690,
    fabricLine: "135 GSM washed cotton poplin",
    fabricDetail: "Airy relaxed silhouette with curved shirttail hem.",
    defaultColorId: "powder-blue",
    colors: [{ id: "powder-blue", name: "Powder Blue", hex: "#B9CEE0", accentHex: "#96B0C6", backdropHex: "#EAF0F5" }],
    sizes: ADULT_SIZES,
    cutoutKey: "women-shirt",
    railHeight: 1.84,
    sectionOrder: 2,
  }),
  makeProduct({
    id: "women-kurti",
    section: "women",
    typeLabel: "Kurti",
    name: "Sage Cotton Kurti",
    price: 2490,
    fabricLine: "155 GSM handloom-feel cotton",
    fabricDetail: "Straight silhouette with subtle tonal neckline embroidery.",
    defaultColorId: "sage",
    colors: [{ id: "sage", name: "Sage Green", hex: "#8FA08B", accentHex: "#6F806B", backdropHex: "#E8ECE7" }],
    sizes: ADULT_SIZES,
    cutoutKey: "women-kurti",
    railHeight: 1.9,
    sectionOrder: 3,
  }),
  makeProduct({
    id: "women-saree",
    section: "women",
    typeLabel: "Saree",
    name: "Silk Border Saree",
    price: 6990,
    fabricLine: "Pure woven silk-blend drape",
    fabricDetail: "Deep burgundy finish with a slim minimalist gold woven border.",
    defaultColorId: "burgundy",
    colors: [{ id: "burgundy", name: "Burgundy", hex: "#6A1E2B", accentHex: "#C7A459", backdropHex: "#EFE6E8" }],
    sizes: ADULT_SIZES,
    cutoutKey: "women-saree",
    railHeight: 1.86,
    sectionOrder: 4,
  }),
  makeProduct({
    id: "women-dress",
    section: "women",
    typeLabel: "Dress",
    name: "Linen Midi Dress",
    price: 4290,
    fabricLine: "190 GSM European flax linen",
    fabricDetail: "Soft A-line drape with clean bodice seams and concealed side zip.",
    defaultColorId: "terracotta",
    colors: [{ id: "terracotta", name: "Terracotta", hex: "#B5634B", accentHex: "#924D39", backdropHex: "#F0E7E4" }],
    sizes: ADULT_SIZES,
    cutoutKey: "women-dress",
    railHeight: 1.96,
    sectionOrder: 5,
  }),
  makeProduct({
    id: "women-hoodie",
    section: "women",
    typeLabel: "Hoodie",
    name: "Relaxed Fleece Hoodie",
    price: 3990,
    fabricLine: "400 GSM brushed cotton fleece",
    fabricDetail: "Slightly cropped boxy proportion with double-lined hood.",
    defaultColorId: "dusty-rose",
    colors: [{ id: "dusty-rose", name: "Dusty Rose", hex: "#C89D9B", accentHex: "#A67C7A", backdropHex: "#F1EAEA" }],
    sizes: ADULT_SIZES,
    cutoutKey: "women-hoodie",
    railHeight: 1.8,
    sectionOrder: 6,
  }),
  makeProduct({
    id: "women-denim-jacket",
    section: "women",
    typeLabel: "Denim jacket",
    name: "Cropped Denim Jacket",
    price: 4790,
    fabricLine: "13 oz light-wash cotton denim",
    fabricDetail: "Boxy cropped length with clean welt seams and matte hardware.",
    defaultColorId: "light-wash",
    colors: [{ id: "light-wash", name: "Light Wash", hex: "#8DA6C0", accentHex: "#6F88A3", backdropHex: "#EAEFF4" }],
    sizes: ADULT_SIZES,
    cutoutKey: "women-denim-jacket",
    railHeight: 1.78,
    sectionOrder: 7,
  }),
  makeProduct({
    id: "women-jeans",
    section: "women",
    typeLabel: "Jeans",
    name: "High-Waist Wide Jeans",
    price: 3890,
    fabricLine: "13 oz soft indigo cotton denim",
    fabricDetail: "Tailored high-rise waist falling into an easy wide-leg drape.",
    defaultColorId: "light-indigo",
    colors: [{ id: "light-indigo", name: "Light Indigo", hex: "#7690AD", accentHex: "#5B7490", backdropHex: "#E9EDF2" }],
    sizes: ADULT_SIZES,
    cutoutKey: "women-jeans",
    railHeight: 2.0,
    sectionOrder: 8,
  }),
  makeProduct({
    id: "women-palazzo",
    section: "women",
    typeLabel: "Palazzo pants",
    name: "Pleated Palazzo Pants",
    price: 3290,
    fabricLine: "220 GSM fluid linen-viscose",
    fabricDetail: "Soft front pleats and ultra-wide flowing leg silhouette.",
    defaultColorId: "cream",
    colors: [{ id: "cream", name: "Cream", hex: "#EFEAE0", accentHex: "#D5CEC0", backdropHex: "#F2EFE8" }],
    sizes: ADULT_SIZES,
    cutoutKey: "women-palazzo",
    railHeight: 2.0,
    sectionOrder: 9,
  }),
  makeProduct({
    id: "women-skirt",
    section: "women",
    typeLabel: "Skirt",
    name: "Pleated Midi Skirt",
    price: 2990,
    fabricLine: "210 GSM crisp twill weave",
    fabricDetail: "Knife-pleated fall hitting cleanly below the knee.",
    defaultColorId: "charcoal",
    colors: [{ id: "charcoal", name: "Charcoal", hex: "#353639", accentHex: "#232426", backdropHex: "#E7E7E6" }],
    sizes: ADULT_SIZES,
    cutoutKey: "women-skirt",
    railHeight: 1.88,
    sectionOrder: 10,
  }),
  makeProduct({
    id: "women-coord-set",
    section: "women",
    typeLabel: "Co-ord set",
    name: "Linen Co-ord Set",
    price: 5290,
    fabricLine: "185 GSM matched flax linen",
    fabricDetail: "Matching relaxed button shirt paired with wide drawstring trousers.",
    defaultColorId: "beige",
    colors: [{ id: "beige", name: "Beige", hex: "#D2C6B2", accentHex: "#B5A894", backdropHex: "#EFECE6" }],
    sizes: ADULT_SIZES,
    cutoutKey: "women-coord-set",
    railHeight: 1.94,
    sectionOrder: 11,
  }),
];

export const BOYS_PRODUCTS: Product[] = [
  { key: "boys-t-shirt", type: "T-shirt", name: "Soft Cotton Tee", price: 890, fabric: "200 GSM combed cotton jersey", color: "Sky Blue", hex: "#7FA5C8", h: 1.66 },
  { key: "boys-shirt", type: "Shirt", name: "Oxford Button Shirt", price: 1290, fabric: "140 GSM brushed cotton oxford", color: "White / Slate", hex: "#DFE3E6", h: 1.72 },
  { key: "boys-polo", type: "Polo", name: "Piqué Polo Shirt", price: 1090, fabric: "220 GSM cotton piqué", color: "Navy", hex: "#263654", h: 1.68 },
  { key: "boys-hoodie", type: "Hoodie", name: "Fleece Pullover Hoodie", price: 1890, fabric: "360 GSM soft brushed fleece", color: "Heather Grey", hex: "#A4A7AC", h: 1.76 },
  { key: "boys-sweatshirt", type: "Sweatshirt", name: "Crewneck Sweatshirt", price: 1490, fabric: "340 GSM loopback cotton", color: "Mustard", hex: "#C89B3C", h: 1.74 },
  { key: "boys-jacket", type: "Jacket", name: "Zip Wind Jacket", price: 2290, fabric: "170 GSM lightweight nylon", color: "Olive", hex: "#545D44", h: 1.78 },
  { key: "boys-kurta-set", type: "Kurta set", name: "Cotton Kurta Set", price: 1990, fabric: "155 GSM breathable slub cotton", color: "Ivory", hex: "#ECE8DE", h: 1.84 },
  { key: "boys-jeans", type: "Jeans", name: "Straight Fit Jeans", price: 1690, fabric: "12 oz soft stretch denim", color: "Mid Blue", hex: "#4D6C90", h: 1.88 },
  { key: "boys-joggers", type: "Joggers", name: "Fleece Track Joggers", price: 1290, fabric: "300 GSM brushed cotton jersey", color: "Charcoal", hex: "#36383B", h: 1.84 },
  { key: "boys-shorts", type: "Shorts", name: "Chino Play Shorts", price: 990, fabric: "230 GSM cotton twill", color: "Khaki", hex: "#C2B295", h: 1.52 },
  { key: "boys-dungarees", type: "Dungarees", name: "Denim Dungarees", price: 2190, fabric: "11.5 oz soft washed denim", color: "Indigo", hex: "#547292", h: 1.92 },
  { key: "boys-night-suit", type: "Night suit", name: "Cotton Night Suit", price: 1190, fabric: "170 GSM soft interlock cotton", color: "Sage", hex: "#8FA191", h: 1.84 },
].map((item, idx) =>
  makeProduct({
    id: item.key,
    section: "boys",
    typeLabel: item.type,
    name: item.name,
    price: item.price,
    fabricLine: item.fabric,
    fabricDetail: "Placeholder specification pending product photography.",
    defaultColorId: item.key,
    colors: [{ id: item.key, name: item.color, hex: item.hex, backdropHex: "#EAEAE6" }],
    sizes: YOUTH_SIZES,
    cutoutKey: item.key,
    railHeight: item.h,
    sectionOrder: idx,
  })
);

export const GIRLS_PRODUCTS: Product[] = [
  { key: "girls-top", type: "Top", name: "Ruffle Cotton Top", price: 890, fabric: "170 GSM airy cotton voile", color: "Blush", hex: "#E4C6C4", h: 1.6 },
  { key: "girls-t-shirt", type: "T-shirt", name: "Boxy Pastel Tee", price: 790, fabric: "200 GSM combed cotton jersey", color: "Lilac", hex: "#C4B7D6", h: 1.64 },
  { key: "girls-frock", type: "Frock", name: "Tiered Cotton Frock", price: 1690, fabric: "160 GSM soft woven cotton", color: "Butter Yellow", hex: "#E5D28A", h: 1.82 },
  { key: "girls-party-dress", type: "Party dress", name: "Satin Pleat Dress", price: 2490, fabric: "Soft matte satin-blend drape", color: "Rosewood", hex: "#A85662", h: 1.86 },
  { key: "girls-lehenga", type: "Lehenga", name: "Woven Border Lehenga", price: 3290, fabric: "Light cotton-silk weave", color: "Marigold", hex: "#D99130", h: 1.92 },
  { key: "girls-kurti-set", type: "Kurti set", name: "Printed Kurti Set", price: 1990, fabric: "155 GSM soft breathable cotton", color: "Mint", hex: "#B6D2C5", h: 1.86 },
  { key: "girls-hoodie", type: "Hoodie", name: "Soft Fleece Hoodie", price: 1790, fabric: "360 GSM brushed cotton fleece", color: "Dusty Pink", hex: "#D4A6AA", h: 1.74 },
  { key: "girls-jacket", type: "Jacket", name: "Light Denim Jacket", price: 2190, fabric: "12 oz soft light-wash denim", color: "Light Blue", hex: "#8DA8C2", h: 1.74 },
  { key: "girls-jeans", type: "Jeans", name: "Relaxed Straight Jeans", price: 1690, fabric: "12 oz stretch cotton denim", color: "Light Indigo", hex: "#7690AD", h: 1.88 },
  { key: "girls-leggings", type: "Leggings", name: "Ribbed Cotton Leggings", price: 790, fabric: "240 GSM stretch cotton rib", color: "Charcoal", hex: "#3B3C40", h: 1.82 },
  { key: "girls-skirt", type: "Skirt", name: "Pleated Cotton Skirt", price: 1190, fabric: "200 GSM crisp cotton twill", color: "Plum", hex: "#6B3C55", h: 1.72 },
  { key: "girls-night-suit", type: "Night suit", name: "Cotton Night Suit", price: 1190, fabric: "170 GSM soft interlock cotton", color: "Peach", hex: "#E6C1AE", h: 1.84 },
].map((item, idx) =>
  makeProduct({
    id: item.key,
    section: "girls",
    typeLabel: item.type,
    name: item.name,
    price: item.price,
    fabricLine: item.fabric,
    fabricDetail: "Placeholder specification pending product photography.",
    defaultColorId: item.key,
    colors: [{ id: item.key, name: item.color, hex: item.hex, backdropHex: "#EAEAE6" }],
    sizes: YOUTH_SIZES,
    cutoutKey: item.key,
    railHeight: item.h,
    sectionOrder: idx,
  })
);

export const PRODUCTS: Product[] = [
  ...MEN_PRODUCTS,
  ...WOMEN_PRODUCTS,
  ...BOYS_PRODUCTS,
  ...GIRLS_PRODUCTS,
];

export function getSectionProducts(section: StoreSection): Product[] {
  switch (section) {
    case "men":
      return MEN_PRODUCTS;
    case "women":
      return WOMEN_PRODUCTS;
    case "boys":
      return BOYS_PRODUCTS;
    case "girls":
      return GIRLS_PRODUCTS;
  }
}

export function sectionHasAnyPhotos(section: StoreSection): boolean {
  return getSectionProducts(section).some((p) => p.photoReady);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getDefaultColor(product: Product): GarmentColor {
  return product.colors.find((c) => c.id === product.defaultColorId) ?? product.colors[0];
}
