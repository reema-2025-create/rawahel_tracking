import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { FuelLog } from '@/types';

interface FuelLogStore {
  fuelLogs: FuelLog[];
  addFuelLog: (log: FuelLog) => void;
  addFuelLogs: (logs: FuelLog[]) => void;
  updateFuelLog: (id: string, log: Partial<FuelLog>) => void;
  deleteFuelLog: (id: string) => void;
  getFuelLogById: (id: string) => FuelLog | undefined;
  getFuelLogsByVehicle: (vehicleId: string) => FuelLog[];
  isInvoiceNumberExists: (invoiceNumber: string, excludeId?: string) => boolean;
}

export const useFuelLogStore = create<FuelLogStore>()(
  persist(
    (set, get) => ({
      fuelLogs: [],
      addFuelLog: (log) =>
        set((state) => ({ fuelLogs: [...state.fuelLogs, log] })),
      addFuelLogs: (newLogs) =>
        set((state) => ({ fuelLogs: [...state.fuelLogs, ...newLogs] })),
      updateFuelLog: (id, updatedLog) =>
        set((state) => ({
          fuelLogs: state.fuelLogs.map((l) =>
            l.id === id ? { ...l, ...updatedLog } : l
          ),
        })),
      deleteFuelLog: (id) =>
        set((state) => ({
          fuelLogs: state.fuelLogs.filter((l) => l.id !== id),
        })),
      getFuelLogById: (id) => get().fuelLogs.find((l) => l.id === id),
      getFuelLogsByVehicle: (vehicleId) =>
        get().fuelLogs.filter((l) => l.vehicleId === vehicleId),
      isInvoiceNumberExists: (invoiceNumber, excludeId) => 
        get().fuelLogs.some((l) => 
          l.invoiceNumber === invoiceNumber && l.id !== excludeId
        ),
    }),
    {
      name: 'fuel-log-storage',
    }
  )
);
