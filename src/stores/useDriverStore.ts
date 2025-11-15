import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Driver } from '@/types';

interface DriverStore {
  drivers: Driver[];
  addDriver: (driver: Driver) => void;
  addDrivers: (drivers: Driver[]) => void;
  updateDriver: (id: string, driver: Partial<Driver>) => void;
  deleteDriver: (id: string) => void;
  getDriverById: (id: string) => Driver | undefined;
}

export const useDriverStore = create<DriverStore>()(
  persist(
    (set, get) => ({
      drivers: [],
      addDriver: (driver) =>
        set((state) => ({ drivers: [...state.drivers, driver] })),
      addDrivers: (newDrivers) =>
        set((state) => ({ drivers: [...state.drivers, ...newDrivers] })),
      updateDriver: (id, updatedDriver) =>
        set((state) => ({
          drivers: state.drivers.map((d) =>
            d.id === id ? { ...d, ...updatedDriver } : d
          ),
        })),
      deleteDriver: (id) =>
        set((state) => ({
          drivers: state.drivers.filter((d) => d.id !== id),
        })),
      getDriverById: (id) => get().drivers.find((d) => d.id === id),
    }),
    {
      name: 'driver-storage',
    }
  )
);
