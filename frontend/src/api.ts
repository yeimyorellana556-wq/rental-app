const BASE_URL = 'http://localhost:3001';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error del servidor');
  return data as T;
}

export const api = {
  getVehicles: (status?: string) =>
    request<any[]>(`/vehicles${status ? `?status=${status}` : ''}`),

  createVehicle: (body: object) =>
    request<any>('/vehicles', { method: 'POST', body: JSON.stringify(body) }),

  getCustomers: () => request<any[]>('/customers'),

  createCustomer: (body: object) =>
    request<any>('/customers', { method: 'POST', body: JSON.stringify(body) }),

  createRental: (body: object) =>
    request<any>('/rentals', { method: 'POST', body: JSON.stringify(body) }),

  getRentals: () => request<any[]>('/rentals'),
};
