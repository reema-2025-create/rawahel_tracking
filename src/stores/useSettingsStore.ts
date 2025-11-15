import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Settings } from '@/types';

interface SettingsStore {
  settings: Settings;
  updateSettings: (settings: Partial<Settings>) => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
    settings: {
      petrolPricePerLiter: 2.33,
      dieselPricePerLiter: 2.50,
      defaultSpeed: 80,
      currency: 'ريال',
    },
      updateSettings: (updatedSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...updatedSettings },
        })),
    }),
    {
      name: 'settings-storage',
    }
  )
);
