export interface Vehicle {
  id: number;
  model: string;
  brand: string;
  year: number;
  pricePerDay: number;
  status: 'Disponible' | 'Alquilado';
  createdAt: string;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string;
  license: string;
  createdAt: string;
}

export interface Rental {
  id: number;
  vehicleId: number;
  customerId: number;
  vehicle: Vehicle;
  customer: Customer;
  startDate: string;
  endDate: string;
  totalPaid: number;
  createdAt: string;
}
