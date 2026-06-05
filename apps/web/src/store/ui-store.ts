"use client";

import { create } from "zustand";

type UiState = {
  mobileNavOpen: boolean;
  checkoutIntentOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  setCheckoutIntentOpen: (open: boolean) => void;
};

export const useUiStore = create<UiState>((set) => ({
  mobileNavOpen: false,
  checkoutIntentOpen: false,
  setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
  setCheckoutIntentOpen: (checkoutIntentOpen) => set({ checkoutIntentOpen }),
}));
