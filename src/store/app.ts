import { create } from "zustand";

type AppState = {
  counter: number;
  inc: () => void;
};

export const useAppStore = create<AppState>((set) => ({
  counter: 0,
  inc: () => set((s) => ({ counter: s.counter + 1 }))
}));
