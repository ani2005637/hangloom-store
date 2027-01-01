import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  getProductById,
  getSectionProducts,
  type AdultSize,
  type GarmentColor,
  type GarmentSize,
  type Product,
  type StoreSection,
} from "@/data/products";
import type { AppLang } from "@/lib/i18n";

export const BAG_STORAGE_KEY = "free-3d-store-bag";
export const THEME_STORAGE_KEY = "free-3d-store-theme";
export const LANG_STORAGE_KEY = "free-3d-store-lang";
export const WISHLIST_STORAGE_KEY = "free-3d-store-wishlist";
export const ADULT_SIZE_PROFILE_KEY = "free-3d-store-adult-size";

export type AppTheme = "dark" | "light";
export type CollectionMode = "shop" | "new" | "sale";

export interface AdultFitProfile {
  size: AdultSize;
  heightCm: number;
  weightKg: number;
  chestShape: "narrow" | "average" | "full";
  stomachShape: "flat" | "average" | "full";
  hipShape: "narrow" | "average" | "wide";
  fitPref: "close" | "designed" | "relaxed";
}

export interface BagItem {
  productId: string;
  section: StoreSection;
  colorId: string;
  size: GarmentSize;
  quantity: number;
}

export interface ValidBagEntry {
  item: BagItem;
  product: Product;
  color: GarmentColor;
}

export interface BagFlightPayload {
  id: number;
  imageSrc: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  productId: string;
  section: StoreSection;
  colorId: string;
  size: GarmentSize;
}

const VALID_SECTIONS = new Set<StoreSection>(["men", "women", "boys", "girls"]);
const VALID_ADULT_SIZES = new Set<AdultSize>(["XS", "S", "M", "L", "XL", "XXL"]);

/**
 * Removes any saved bag item whose product, section, color, size, or quantity
 * is missing or no longer matches the current catalogue. Merges duplicates.
 */
export function sanitizeBag(raw: unknown): BagItem[] {
  if (!Array.isArray(raw)) return [];

  const merged = new Map<string, BagItem>();

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const candidate = entry as Partial<BagItem>;

    if (typeof candidate.productId !== "string") continue;
    if (
      typeof candidate.section !== "string" ||
      !VALID_SECTIONS.has(candidate.section as StoreSection)
    )
      continue;
    if (typeof candidate.size !== "string") continue;
    if (typeof candidate.quantity !== "number" || !Number.isFinite(candidate.quantity))
      continue;

    const qty = Math.floor(candidate.quantity);
    if (qty < 1) continue;

    const product = getProductById(candidate.productId);
    if (!product || product.section !== candidate.section) continue;
    if (!product.sizes.includes(candidate.size as GarmentSize)) continue;

    const color =
      product.colors.find((c) => c.id === candidate.colorId) ??
      product.colors.find((c) => c.id === product.defaultColorId) ??
      product.colors[0];
    if (!color) continue;

    const key = `${product.id}::${product.section}::${color.id}::${candidate.size}`;
    const existing = merged.get(key);
    if (existing) {
      existing.quantity += qty;
    } else {
      merged.set(key, {
        productId: product.id,
        section: product.section,
        colorId: color.id,
        size: candidate.size as GarmentSize,
        quantity: qty,
      });
    }
  }

  return Array.from(merged.values());
}

export function sanitizeWishlist(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item === "string" && getProductById(item)) {
      seen.add(item);
    }
  }
  return Array.from(seen);
}

function writeBagToStorage(bag: BagItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      BAG_STORAGE_KEY,
      JSON.stringify({ state: { bag }, version: 0 })
    );
  } catch {
    // Ignore storage quota/access errors
  }
}

function writeStringPref(key: string, value: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota/access errors
  }
}

function writeJsonPref(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota/access errors
  }
}

function applyThemeAttr(theme: AppTheme) {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", theme);
}

interface StoreState {
  section: StoreSection;
  railOffset: number;
  hoveredId: string | null;
  focusedIndex: number | null;
  activePieceId: string | null;
  navDirection: 1 | -1;
  selectedColorId: string | null;
  selectedSize: GarmentSize | null;
  bagOpen: boolean;
  bagFlight: BagFlightPayload | null;
  bagBounceTick: number;
  notice: string | null;
  bag: BagItem[];

  theme: AppTheme;
  lang: AppLang;
  collectionMode: CollectionMode;
  searchOpen: boolean;
  searchQuery: string;
  wishlist: string[];
  wishlistOpen: boolean;

  // Part 3 Size Advisor (saved for Men/Women ONLY — never Boys/Girls)
  sizeAdvisorOpen: boolean;
  savedAdultProfile: AdultFitProfile | null;


  setSection: (section: StoreSection) => void;
  setRailOffset: (offset: number) => void;
  setHoveredId: (id: string | null) => void;
  setFocusedIndex: (index: number | null) => void;
  openPiece: (productId: string, direction?: 1 | -1) => void;
  closePiece: () => void;
  stepPiece: (delta: 1 | -1) => void;
  setSelectedColorId: (colorId: string | null) => void;
  setSelectedSize: (size: GarmentSize | null) => void;
  setBagOpen: (open: boolean) => void;
  startBagFlight: (payload: Omit<BagFlightPayload, "id">) => void;
  completeBagFlight: () => void;
  setNotice: (message: string | null) => void;
  clearActive: () => void;
  addToBag: (item: Omit<BagItem, "quantity">) => void;
  updateQuantity: (
    productId: string,
    section: StoreSection,
    colorId: string,
    size: GarmentSize,
    delta: number
  ) => void;
  removeFromBag: (
    productId: string,
    section: StoreSection,
    colorId: string,
    size: GarmentSize
  ) => void;

  hydratePrefs: () => void;
  setTheme: (theme: AppTheme) => void;
  toggleTheme: () => void;
  setLang: (lang: AppLang) => void;
  toggleLang: () => void;
  setCollectionMode: (mode: CollectionMode) => void;
  setSearchOpen: (open: boolean) => void;
  setSearchQuery: (query: string) => void;
  toggleWishlist: (productId: string) => void;
  removeWishlist: (productId: string) => void;
  setWishlistOpen: (open: boolean) => void;
  setSizeAdvisorOpen: (open: boolean) => void;
  saveAdultProfile: (profile: AdultFitProfile) => void;
}

const safeStorage = createJSONStorage(() =>
  typeof window !== "undefined"
    ? window.localStorage
    : {
        getItem: () => null,
        setItem: () => {},
        removeItem: () => {},
      }
);

let flightSeq = 1;

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      section: "men",
      railOffset: 0,
      hoveredId: null,
      focusedIndex: null,
      activePieceId: null,
      navDirection: 1,
      selectedColorId: null,
      selectedSize: null,
      bagOpen: false,
      bagFlight: null,
      bagBounceTick: 0,
      notice: null,
      bag: [],

      theme: "dark",
      lang: "en",
      collectionMode: "shop",
      searchOpen: false,
      searchQuery: "",
      wishlist: [],
      wishlistOpen: false,

      sizeAdvisorOpen: false,
      savedAdultProfile: null,


      setSection: (section) =>
        set({
          section,
          railOffset: 0,
          hoveredId: null,
          focusedIndex: null,
          activePieceId: null,
          selectedColorId: null,
          selectedSize: null,
          sizeAdvisorOpen: false,
          collectionMode: "shop",
          notice: null,
        }),
      setRailOffset: (railOffset) => set({ railOffset }),
      setHoveredId: (hoveredId) => set({ hoveredId }),
      setFocusedIndex: (focusedIndex) => set({ focusedIndex }),
      openPiece: (productId, direction = 1) => {
        const product = getProductById(productId);
        const targetSection = product ? product.section : get().section;
        const list = getSectionProducts(targetSection);
        const idx = list.findIndex((p) => p.id === productId);
        set({
          section: targetSection,
          activePieceId: productId,
          focusedIndex: idx >= 0 ? idx : null,
          hoveredId: null,
          selectedColorId: product?.defaultColorId ?? null,
          selectedSize: null,
          navDirection: direction,
          notice: null,
          wishlistOpen: false,
          searchOpen: false,
          sizeAdvisorOpen: false,
        });
      },
      closePiece: () =>
        set({
          activePieceId: null,
          selectedColorId: null,
          selectedSize: null,
          sizeAdvisorOpen: false,
        }),
      stepPiece: (delta) => {
        const { section, activePieceId } = get();
        const list = getSectionProducts(section);
        if (list.length === 0) return;
        const currentIdx = list.findIndex((p) => p.id === activePieceId);
        const nextIdx =
          currentIdx < 0 ? 0 : (currentIdx + delta + list.length) % list.length;
        const nextProduct = list[nextIdx];
        set({
          activePieceId: nextProduct.id,
          focusedIndex: nextIdx,
          selectedColorId: nextProduct.defaultColorId,
          selectedSize: null,
          navDirection: delta,
          notice: null,
          sizeAdvisorOpen: false,
        });
      },
      setSelectedColorId: (selectedColorId) => set({ selectedColorId }),
      setSelectedSize: (selectedSize) => set({ selectedSize }),
      setBagOpen: (bagOpen) =>
        set((state) => ({
          bagOpen,
          wishlistOpen: bagOpen ? false : state.wishlistOpen,
          sizeAdvisorOpen: bagOpen ? false : state.sizeAdvisorOpen,
        })),
      startBagFlight: (payload) =>
        set({
          bagFlight: {
            ...payload,
            id: flightSeq++,
          },
        }),
      completeBagFlight: () => {
        const flight = get().bagFlight;
        if (!flight) return;
        const product = getProductById(flight.productId);
        if (!product || !product.photoReady || product.section !== flight.section) {
          set({ bagFlight: null });
          return;
        }
        set((state) => {
          const clean = sanitizeBag(state.bag);
          const idx = clean.findIndex(
            (b) =>
              b.productId === flight.productId &&
              b.section === flight.section &&
              b.colorId === flight.colorId &&
              b.size === flight.size
          );
          if (idx >= 0) {
            clean[idx] = { ...clean[idx], quantity: clean[idx].quantity + 1 };
          } else {
            clean.push({
              productId: flight.productId,
              section: flight.section,
              colorId: flight.colorId,
              size: flight.size,
              quantity: 1,
            });
          }
          writeBagToStorage(clean);
          return {
            bag: clean,
            bagFlight: null,
            bagBounceTick: state.bagBounceTick + 1,
          };
        });
      },
      setNotice: (notice) => set({ notice }),
      clearActive: () =>
        set((state) =>
          state.activePieceId
            ? state
            : { hoveredId: null, focusedIndex: null, notice: null }
        ),
      addToBag: ({ productId, section, colorId, size }) => {
        const product = getProductById(productId);
        if (!product || !product.photoReady || product.section !== section) return;
        if (!product.sizes.includes(size)) return;
        set((state) => {
          const clean = sanitizeBag(state.bag);
          const idx = clean.findIndex(
            (b) =>
              b.productId === productId &&
              b.section === section &&
              b.colorId === colorId &&
              b.size === size
          );
          if (idx >= 0) {
            clean[idx] = { ...clean[idx], quantity: clean[idx].quantity + 1 };
          } else {
            clean.push({ productId, section, colorId, size, quantity: 1 });
          }
          writeBagToStorage(clean);
          return { bag: clean, bagBounceTick: state.bagBounceTick + 1 };
        });
      },
      updateQuantity: (productId, section, colorId, size, delta) =>
        set((state) => {
          const clean = sanitizeBag(state.bag);
          const idx = clean.findIndex(
            (b) =>
              b.productId === productId &&
              b.section === section &&
              b.colorId === colorId &&
              b.size === size
          );
          if (idx < 0) {
            writeBagToStorage(clean);
            return { bag: clean };
          }
          const nextQty = clean[idx].quantity + delta;
          const next =
            nextQty <= 0
              ? clean.filter((_, i) => i !== idx)
              : clean.map((item, i) => (i === idx ? { ...item, quantity: nextQty } : item));
          writeBagToStorage(next);
          return { bag: next };
        }),
      removeFromBag: (productId, section, colorId, size) =>
        set((state) => {
          const next = sanitizeBag(state.bag).filter(
            (b) =>
              !(
                b.productId === productId &&
                b.section === section &&
                b.colorId === colorId &&
                b.size === size
              )
          );
          writeBagToStorage(next);
          return { bag: next };
        }),

      hydratePrefs: () => {
        if (typeof window === "undefined") return;
        try {
          const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
          const theme: AppTheme = savedTheme === "light" ? "light" : "dark";
          applyThemeAttr(theme);

          const savedLang = window.localStorage.getItem(LANG_STORAGE_KEY);
          const lang: AppLang = savedLang === "hi" ? "hi" : "en";

          const savedWish = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
          const wishlist = savedWish ? sanitizeWishlist(JSON.parse(savedWish)) : [];

          let savedAdultProfile: AdultFitProfile | null = null;
          const rawProfile = window.localStorage.getItem(ADULT_SIZE_PROFILE_KEY);
          if (rawProfile) {
            const parsed = JSON.parse(rawProfile) as Partial<AdultFitProfile>;
            if (
              parsed &&
              typeof parsed.size === "string" &&
              VALID_ADULT_SIZES.has(parsed.size as AdultSize) &&
              typeof parsed.heightCm === "number" &&
              typeof parsed.weightKg === "number"
            ) {
              savedAdultProfile = {
                size: parsed.size as AdultSize,
                heightCm: parsed.heightCm,
                weightKg: parsed.weightKg,
                chestShape:
                  parsed.chestShape === "narrow" || parsed.chestShape === "full"
                    ? parsed.chestShape
                    : "average",
                stomachShape:
                  parsed.stomachShape === "flat" || parsed.stomachShape === "full"
                    ? parsed.stomachShape
                    : "average",
                hipShape:
                  parsed.hipShape === "narrow" || parsed.hipShape === "wide"
                    ? parsed.hipShape
                    : "average",
                fitPref:
                  parsed.fitPref === "close" || parsed.fitPref === "relaxed"
                    ? parsed.fitPref
                    : "designed",
              };
            }
          }

          set({ theme, lang, wishlist, savedAdultProfile });
        } catch {
          applyThemeAttr("dark");
        }
      },
      setTheme: (theme) => {
        applyThemeAttr(theme);
        writeStringPref(THEME_STORAGE_KEY, theme);
        set({ theme });
      },
      toggleTheme: () => {
        const next: AppTheme = get().theme === "dark" ? "light" : "dark";
        applyThemeAttr(next);
        writeStringPref(THEME_STORAGE_KEY, next);
        set({ theme: next });
      },
      setLang: (lang) => {
        writeStringPref(LANG_STORAGE_KEY, lang);
        set({ lang });
      },
      toggleLang: () => {
        const next: AppLang = get().lang === "en" ? "hi" : "en";
        writeStringPref(LANG_STORAGE_KEY, next);
        set({ lang: next });
      },
      setCollectionMode: (collectionMode) => set({ collectionMode }),
      setSearchOpen: (searchOpen) => set({ searchOpen }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      toggleWishlist: (productId) => {
        if (!getProductById(productId)) return;
        set((state) => {
          const exists = state.wishlist.includes(productId);
          const next = exists
            ? state.wishlist.filter((id) => id !== productId)
            : [...state.wishlist, productId];
          writeJsonPref(WISHLIST_STORAGE_KEY, next);
          return { wishlist: next };
        });
      },
      removeWishlist: (productId) =>
        set((state) => {
          const next = state.wishlist.filter((id) => id !== productId);
          writeJsonPref(WISHLIST_STORAGE_KEY, next);
          return { wishlist: next };
        }),
      setWishlistOpen: (wishlistOpen) =>
        set((state) => ({
          wishlistOpen,
          bagOpen: wishlistOpen ? false : state.bagOpen,
          sizeAdvisorOpen: wishlistOpen ? false : state.sizeAdvisorOpen,
        })),
      setSizeAdvisorOpen: (sizeAdvisorOpen) => set({ sizeAdvisorOpen }),
      saveAdultProfile: (profile) => {
        // Strictly persist adult Men/Women profiles only!
        writeJsonPref(ADULT_SIZE_PROFILE_KEY, profile);
        set({ savedAdultProfile: profile });
      },
    }),
    {
      name: BAG_STORAGE_KEY,
      storage: safeStorage,
      partialize: (state) => ({ bag: sanitizeBag(state.bag) }),
      skipHydration: true,
      merge: (persisted, current) => {
        const savedBag = (persisted as { bag?: unknown } | undefined)?.bag;
        const cleaned = sanitizeBag(savedBag);
        writeBagToStorage(cleaned);
        return {
          ...current,
          bag: cleaned,
        };
      },
    }
  )
);

/**
 * Single source of truth for everything rendered in the bag UI:
 * displayed list, header count, drawer title, subtotal, and free-shipping bar.
 */
export function selectValidBagEntries(state: Pick<StoreState, "bag">): ValidBagEntry[] {
  const cleaned = sanitizeBag(state.bag);
  const entries: ValidBagEntry[] = [];
  for (const item of cleaned) {
    const product = getProductById(item.productId);
    if (!product || product.section !== item.section) continue;
    const color = product.colors.find((c) => c.id === item.colorId) ?? product.colors[0];
    if (!color) continue;
    entries.push({ item, product, color });
  }
  return entries;
}

export function selectBagCount(state: Pick<StoreState, "bag">): number {
  return selectValidBagEntries(state).reduce((sum, entry) => sum + entry.item.quantity, 0);
}

export function selectBagSubtotal(state: Pick<StoreState, "bag">): number {
  return selectValidBagEntries(state).reduce(
    (sum, entry) => sum + entry.product.price * entry.item.quantity,
    0
  );
}

export function isVariantInBag(
  bag: BagItem[],
  productId: string,
  colorId: string,
  size: GarmentSize | null
): boolean {
  if (!size) return false;
  return sanitizeBag(bag).some(
    (b) => b.productId === productId && b.colorId === colorId && b.size === size
  );
}
