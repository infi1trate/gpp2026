import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  createShopifyCart,
  addLineToShopifyCart,
  updateShopifyCartLine,
  removeLineFromShopifyCart,
  fetchCartStatus,
} from "@/lib/shopifyApi";

export interface CartItemSnapshot {
  variantId: string;
  productTitle: string;
  variantTitle: string;
  imageUrl?: string;
  price: { amount: string; currencyCode: string };
}

export interface CartItem extends CartItemSnapshot {
  lineId: string | null;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  cartId: string | null;
  checkoutUrl: string | null;
  isLoading: boolean;
  isSyncing: boolean;
  addItem: (snapshot: CartItemSnapshot, quantity: number) => Promise<void>;
  updateQuantity: (variantId: string, quantity: number) => Promise<void>;
  removeItem: (variantId: string) => Promise<void>;
  clearCart: () => void;
  syncCart: () => Promise<void>;
  getCheckoutUrl: () => string | null;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      cartId: null,
      checkoutUrl: null,
      isLoading: false,
      isSyncing: false,

      addItem: async (snapshot, quantity) => {
        const { items, cartId, clearCart } = get();
        const existing = items.find((i) => i.variantId === snapshot.variantId);
        set({ isLoading: true });
        try {
          if (!cartId) {
            const result = await createShopifyCart(snapshot.variantId, quantity);
            if (result) {
              set({
                cartId: result.cartId,
                checkoutUrl: result.checkoutUrl,
                items: [{ ...snapshot, lineId: result.lineId, quantity }],
              });
            }
          } else if (existing && existing.lineId) {
            const newQty = existing.quantity + quantity;
            const result = await updateShopifyCartLine(cartId, existing.lineId, newQty);
            if (result.success) {
              set({ items: get().items.map((i) => i.variantId === snapshot.variantId ? { ...i, quantity: newQty } : i) });
            } else if (result.cartNotFound) {
              clearCart();
            }
          } else {
            const result = await addLineToShopifyCart(cartId, snapshot.variantId, quantity);
            if (result.success) {
              set({ items: [...get().items, { ...snapshot, lineId: result.lineId ?? null, quantity }] });
            } else if (result.cartNotFound) {
              clearCart();
            }
          }
        } finally {
          set({ isLoading: false });
        }
      },

      updateQuantity: async (variantId, quantity) => {
        if (quantity <= 0) { await get().removeItem(variantId); return; }
        const { items, cartId, clearCart } = get();
        const item = items.find((i) => i.variantId === variantId);
        if (!item?.lineId || !cartId) return;
        set({ isLoading: true });
        try {
          const result = await updateShopifyCartLine(cartId, item.lineId, quantity);
          if (result.success) {
            set({ items: get().items.map((i) => i.variantId === variantId ? { ...i, quantity } : i) });
          } else if (result.cartNotFound) {
            clearCart();
          }
        } finally {
          set({ isLoading: false });
        }
      },

      removeItem: async (variantId) => {
        const { items, cartId, clearCart } = get();
        const item = items.find((i) => i.variantId === variantId);
        if (!item?.lineId || !cartId) return;
        set({ isLoading: true });
        try {
          const result = await removeLineFromShopifyCart(cartId, item.lineId);
          if (result.success) {
            const remaining = get().items.filter((i) => i.variantId !== variantId);
            remaining.length === 0 ? clearCart() : set({ items: remaining });
          } else if (result.cartNotFound) {
            clearCart();
          }
        } finally {
          set({ isLoading: false });
        }
      },

      clearCart: () => set({ items: [], cartId: null, checkoutUrl: null }),
      getCheckoutUrl: () => get().checkoutUrl,

      syncCart: async () => {
        const { cartId, isSyncing, clearCart } = get();
        if (!cartId || isSyncing) return;
        set({ isSyncing: true });
        try {
          const cart = await fetchCartStatus(cartId);
          if (cart === null) return; // network/api failure — preserve local
          if (!cart || cart.totalQuantity === 0) clearCart();
        } finally {
          set({ isSyncing: false });
        }
      },
    }),
    {
      name: "gpp-shopify-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ items: s.items, cartId: s.cartId, checkoutUrl: s.checkoutUrl }),
    }
  )
);
