import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ProfileStore {
  name: string;
  phone: string;
  address: string;
  updateProfile: (data: Partial<{ name: string; phone: string; address: string }>) => void;
}

export const useProfile = create<ProfileStore>()(
  persist(
    (set) => ({
      name: "",
      phone: "",
      address: "",
      updateProfile: (data) => set((state) => ({ ...state, ...data })),
    }),
    {
      name: "united42-profile",
    }
  )
);
