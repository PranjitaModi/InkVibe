import { createContext, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "inkvibe-cart-v1";

const CartContext = createContext(null);

const getSizeMultiplier = (product, size) => {
  const index = product.sizes.indexOf(size);
  if (index <= 0) return 1;
  if (index === 1) return 1.4;
  return 1.9;
};

const getFinishMultiplier = (finish) => {
  if (finish === "Matte") return 1;
  if (finish === "Glossy") return 1.1;
  return 1.25;
};

export const calculateItemSubtotal = (item) => {
  const subtotal =
    item.product.basePrice *
    (item.quantity / 50) *
    getSizeMultiplier(item.product, item.size) *
    getFinishMultiplier(item.finish) *
    item.turnaround.multiplier;

  return Math.round(subtotal);
};

const calculateTotals = (items) => {
  const subtotal = items.reduce((sum, item) => sum + calculateItemSubtotal(item), 0);
  const gst = 0;
  return { subtotal, gst, total: subtotal };
};

const makeItemId = (item) =>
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
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => item?.product && item?.turnaround) : [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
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

  const value = useMemo(() => {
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
          const nextItem = { ...incoming, id };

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
