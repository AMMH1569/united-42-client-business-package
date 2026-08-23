import { create } from "zustand";
import { persist } from "zustand/middleware";

interface RecentlyViewedStore {
  productIds: string[];
  addProduct: (productId: string) => void;
}

export const useRecentlyViewed = create<RecentlyViewedStore>()(
  persist(
    (set) => ({
      productIds: [],
      addProduct: (productId) => {
        set((state) => {
          const filtered = state.productIds.filter((id) => id !== productId);
          return {
            productIds: [productId, ...filtered].slice(0, 10),
          };
        });
      },
    }),
    {
      name: "united42-recently-viewed",
    }
  )
);
