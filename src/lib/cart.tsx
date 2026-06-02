import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "@/lib/data";

export type CartArtwork = {
  name: string;
  size: number;
  type: string;
};

export type CartCustomization = {
  printSides?: string;
  dimensions?: { width: string; height: string; unit: string } | null;
  notes?: string;
  contactName?: string;
  contactPhone?: string;
};

export type CartItem = {
  id: string;
  product: Product;
  quantity: number;
  size: string;
  finish: string;
  turnaround: Product["turnarounds"][number];
  artwork: CartArtwork | null;
  customization?: CartCustomization;
};

export type AddCartItemInput = {
  product: Product;
  quantity: number;
  size: string;
  finish: string;
  turnaround: Product["turnarounds"][number];
  artwork: CartArtwork | null;
  customization?: CartCustomization;
};

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  gst: number;
  total: number;
  addItem: (item: AddCartItemInput) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
};

const STORAGE_KEY = "inkvibe-cart-v1";

const CartContext = createContext<CartContextValue | null>(null);

const getSizeMultiplier = (product: Product, size: string) => {
  const index = product.sizes.indexOf(size);
  if (index <= 0) return 1;
  if (index === 1) return 1.4;
  return 1.9;
};

const getFinishMultiplier = (finish: string) => {
  if (finish === "Matte") return 1;
  if (finish === "Glossy") return 1.1;
  return 1.25;
};

export const calculateItemSubtotal = (item: Pick<CartItem, "product" | "quantity" | "size" | "finish" | "turnaround">) => {
  const subtotal =
    item.product.basePrice *
    (item.quantity / 50) *
    getSizeMultiplier(item.product, item.size) *
    getFinishMultiplier(item.finish) *
    item.turnaround.multiplier;

  return Math.round(subtotal);
};

const calculateTotals = (items: CartItem[]) => {
  const subtotal = items.reduce((sum, item) => sum + calculateItemSubtotal(item), 0);
  const gst = 0;
  return { subtotal, gst, total: subtotal };
};

const makeItemId = (item: AddCartItemInput) =>
  [
    item.product.slug,
    item.size,
    item.finish,
    item.turnaround.label,
    item.artwork?.name ?? "no-artwork",
    item.customization?.printSides ?? "default-side",
    item.customization?.dimensions?.width ?? "default-width",
    item.customization?.dimensions?.height ?? "default-height",
  ].join("|");

const loadCart = () => {
  if (typeof window === "undefined") return [] as CartItem[];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [] as CartItem[];
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed.filter((item) => item?.product && item?.turnaround) : [];
  } catch {
    return [] as CartItem[];
  }
};

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setItems(loadCart());
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, isMounted]);

  const value = useMemo<CartContextValue>(() => {
    const { subtotal, gst, total } = calculateTotals(items);

    return {
      items,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal,
      gst,
      total,
      addItem: (incoming) => {
        const id = makeItemId(incoming);
        setItems((current) => {
          const existingIndex = current.findIndex((item) => item.id === id);
          const nextItem: CartItem = { ...incoming, id };

          if (existingIndex >= 0) {
            const next = [...current];
            next[existingIndex] = nextItem;
            return next;
          }

          return [nextItem, ...current];
        });
      },
      updateQuantity: (id, quantity) => {
        setItems((current) =>
          current
            .map((item) => (item.id === id ? { ...item, quantity } : item))
            .filter((item) => item.quantity > 0),
        );
      },
      removeItem: (id) => {
        setItems((current) => current.filter((item) => item.id !== id));
      },
      clearCart: () => {
        setItems([]);
      },
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
