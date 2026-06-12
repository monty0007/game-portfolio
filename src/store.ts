import { create } from "zustand";
import { DEFAULT_VEHICLE } from "./vehicles";

// "genai-<id>" | "power-<id>" | "achievements" | "blogs" | "about" | "contact" | "skills"
export type ZoneId = string | null;

type GameState = {
  started: boolean;
  activeZone: ZoneId;
  vehicleId: string;
  start: () => void;
  stop: () => void;
  setZone: (zone: ZoneId) => void;
  clearZone: (zone: ZoneId) => void;
  setVehicle: (id: string) => void;
};

export const useGame = create<GameState>((set) => ({
  started: false,
  activeZone: null,
  vehicleId: localStorage.getItem("vehicle") ?? DEFAULT_VEHICLE,
  start: () => set({ started: true }),
  stop: () => set({ started: false, activeZone: null }),
  setZone: (zone) => set({ activeZone: zone }),
  clearZone: (zone) =>
    set((s) => (s.activeZone === zone ? { activeZone: null } : {})),
  setVehicle: (id) => {
    localStorage.setItem("vehicle", id);
    set({ vehicleId: id });
  },
}));

// Mutable input state (outside React to avoid re-renders every frame)
export const input = {
  forward: false,
  back: false,
  left: false,
  right: false,
  brake: false,
  reset: false,
};
