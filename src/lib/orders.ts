import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface GuestOrder {
  id: string;
  items: any[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  customer: {
    name: string;
    phone: string;
    address: string;
  };
  paymentMethod: string;
  deliveryMethod: string;
  status: "pending" | "processing" | "delivered";
  createdAt: string;
}

interface OrdersStore {
  orders: GuestOrder[];
  addOrder: (order: Omit<GuestOrder, "id" | "createdAt" | "status">) => string;
  getOrder: (id: string) => GuestOrder | undefined;
}

export const useOrders = create<OrdersStore>()(
  persist(
    (set, get) => ({
      orders: [],
      addOrder: (orderData) => {
        const id = `ORD-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
        const newOrder: GuestOrder = {
          ...orderData,
          id,
          status: "pending",
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ orders: [newOrder, ...state.orders] }));
        return id;
      },
      getOrder: (id) => get().orders.find((o) => o.id === id),
    }),
    {
      name: "united42-orders",
    }
  )
);
