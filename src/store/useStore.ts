import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  getProductById,
  getSectionProducts,
  type GarmentColor,
  type GarmentSize,
  type Product,
  type StoreSection,
} from "@/data/products";

export const BAG_STORAGE_KEY = "free-3d-store-bag";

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
    if (typeof candidate.section !== "string" || !VALID_SECTIONS.has(candidate.section as StoreSection)) continue;
    if (typeof candidate.size !== "string") continue;
    if (typeof candidate.quantity !== "number" || !Number.isFinite(candidate.quantity)) continue;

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

interface StoreState {
  section: StoreSection;
  railOffset: number;
  hoveredId: string | null;
  focusedIndex: number | null;
  activePieceId: string | null;
  navDirection: 1 | -1;
  selectedSize: GarmentSize | null;
  bagOpen: boolean;
  bagFlight: BagFlightPayload | null;
  bagBounceTick: number;
  notice: string | null;
  bag: BagItem[];
  setSection: (section: StoreSection) => void;
  setRailOffset: (offset: number) => void;
  setHoveredId: (id: string | null) => void;
  setFocusedIndex: (index: number | null) => void;
  openPiece: (productId: string, direction?: 1 | -1) => void;
  closePiece: () => void;
  stepPiece: (delta: 1 | -1) => void;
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
      selectedSize: null,
      bagOpen: false,
      bagFlight: null,
      bagBounceTick: 0,
      notice: null,
      bag: [],
      setSection: (section) =>
        set({
          section,
          railOffset: 0,
          hoveredId: null,
          focusedIndex: null,
          activePieceId: null,
          selectedSize: null,
          notice: null,
        }),
      setRailOffset: (railOffset) => set({ railOffset }),
      setHoveredId: (hoveredId) => set({ hoveredId }),
      setFocusedIndex: (focusedIndex) => set({ focusedIndex }),
      openPiece: (productId, direction = 1) => {
        const list = getSectionProducts(get().section);
        const idx = list.findIndex((p) => p.id === productId);
        set({
          activePieceId: productId,
          focusedIndex: idx >= 0 ? idx : null,
          hoveredId: null,
          selectedSize: null,
          navDirection: direction,
          notice: null,
        });
      },
      closePiece: () =>
        set({
          activePieceId: null,
          selectedSize: null,
          hoveredId: null,
          notice: null,
        }),
      stepPiece: (delta) => {
        const { activePieceId, section } = get();
        const list = getSectionProducts(section);
        if (list.length === 0) return;
        const currentIdx = activePieceId
          ? list.findIndex((p) => p.id === activePieceId)
          : 0;
        const safeIdx = currentIdx >= 0 ? currentIdx : 0;
        const nextIdx = (safeIdx + delta + list.length) % list.length;
        const nextProduct = list[nextIdx];
        set({
          activePieceId: nextProduct.id,
          focusedIndex: nextIdx,
          hoveredId: null,
          selectedSize: null,
          navDirection: delta,
          notice: null,
        });
      },
      setSelectedSize: (selectedSize) => set({ selectedSize }),
      setBagOpen: (bagOpen) => set({ bagOpen }),
      startBagFlight: (payload) => {
        const product = getProductById(payload.productId);
        if (!product || !product.photoReady || product.section !== payload.section) return;
        if (!product.sizes.includes(payload.size)) return;
        set({
          bagFlight: { ...payload, id: flightSeq++ },
        });
      },
      completeBagFlight: () => {
        const flight = get().bagFlight;
        if (!flight) return;
        const product = getProductById(flight.productId);
        if (
          !product ||
          !product.photoReady ||
          product.section !== flight.section ||
          !product.sizes.includes(flight.size)
        ) {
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
    }),
    {
      name: BAG_STORAGE_KEY,
      storage: safeStorage,
      partialize: (state) => ({ bag: sanitizeBag(state.bag) }),
      skipHydration: true,
      merge: (persisted, current) => {
        const savedBag = (persisted as { bag?: unknown } | undefined)?.bag;
        const cleaned = sanitizeBag(savedBag);
        // Immediately purge stale entries from localStorage on load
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
    const color =
      product.colors.find((c) => c.id === item.colorId) ??
      product.colors[0];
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
