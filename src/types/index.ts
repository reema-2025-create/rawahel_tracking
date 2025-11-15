export interface Vehicle {
  id: string;
  plateNumber: string;
  type: string;
  tankCapacity: number;
  standardConsumption: number;
  defaultSpeed?: number;
}

export interface Driver {
  id: string;
  name: string;
  phoneNumber: string;
  notes?: string;
}

export interface FuelLog {
  id: string;
  date: string;
  vehicleId: string;
  driverId: string;
  fuelType: 'بترول' | 'ديزل';
  invoiceNumber: string;
  odometerReading: number;
  fuelAmount: number;
  totalPrice: number;
  distance?: number;
  consumption?: number;
}

export interface Settings {
  petrolPricePerLiter: number;
  dieselPricePerLiter: number;
  defaultSpeed: number;
  currency: string;
}
