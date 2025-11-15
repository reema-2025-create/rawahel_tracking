import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Vehicle } from '@/types';

interface VehicleStore {
  vehicles: Vehicle[];
  addVehicle: (vehicle: Vehicle) => void;
  addVehicles: (vehicles: Vehicle[]) => void;
  updateVehicle: (id: string, vehicle: Partial<Vehicle>) => void;
  deleteVehicle: (id: string) => void;
  getVehicleById: (id: string) => Vehicle | undefined;
}

export const useVehicleStore = create<VehicleStore>()(
  persist(
    (set, get) => ({
      vehicles: [],
      addVehicle: (vehicle) =>
        set((state) => ({ vehicles: [...state.vehicles, vehicle] })),
      addVehicles: (newVehicles) =>
        set((state) => ({ vehicles: [...state.vehicles, ...newVehicles] })),
      updateVehicle: (id, updatedVehicle) =>
        set((state) => ({
          vehicles: state.vehicles.map((v) =>
            v.id === id ? { ...v, ...updatedVehicle } : v
          ),
        })),
      deleteVehicle: (id) =>
        set((state) => ({
          vehicles: state.vehicles.filter((v) => v.id !== id),
        })),
      getVehicleById: (id) => get().vehicles.find((v) => v.id === id),
    }),
    {
      name: 'vehicle-storage',
    }
  )
);
