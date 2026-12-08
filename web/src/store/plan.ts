import { create } from "zustand";

interface PlanState {
  ids: string[];
  add: (id: string) => void;
  remove: (id: string) => void;
  toggle: (id: string) => void;
}

export const usePlanStore = create<PlanState>((set) => ({
  ids: ["p1", "p2", "p5"],
  add: (id) =>
    set((state) => (state.ids.includes(id) ? state : { ids: [...state.ids, id] })),
  remove: (id) => set((state) => ({ ids: state.ids.filter((item) => item !== id) })),
  toggle: (id) =>
    set((state) => ({
      ids: state.ids.includes(id) ? state.ids.filter((item) => item !== id) : [...state.ids, id],
    })),
}));
