import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { Vehicle, Customer, Rental } from '../types';

interface Props {
  vehicles: Vehicle[];
  onRented: (rental: Rental) => void;
}

export default function RentalForm({ vehicles, onRented }: Props) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [form, setForm] = useState({ vehicleId: '', customerId: '', startDate: '', endDate: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<{ days: number; total: number } | null>(null);

  useEffect(() => {
    api.getCustomers().then(setCustomers).catch(() => {});
  }, []);

  // Preview calculation
  useEffect(() => {
    if (form.vehicleId && form.startDate && form.endDate) {
      const v = vehicles.find(v => v.id === parseInt(form.vehicleId));
      if (!v) return;
      const days = Math.ceil(
        (new Date(form.endDate).getTime() - new Date(form.startDate).getTime()) / (1000 * 60 * 60 * 24)
      );
      if (days > 0) setPreview({ days, total: days * v.pricePerDay });
      else setPreview(null);
    } else {
      setPreview(null);
    }
  }, [form, vehicles]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.vehicleId || !form.customerId || !form.startDate || !form.endDate) {
      setError('Todos los campos son requeridos.'); return;
    }
    try {
      setLoading(true);
      const rental = await api.createRental({
        vehicleId: parseInt(form.vehicleId),
        customerId: parseInt(form.customerId),
        startDate: form.startDate,
        endDate: form.endDate,
      });
      onRented(rental);
      setForm({ vehicleId: '', customerId: '', startDate: '', endDate: '' });
      setPreview(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const availableVehicles = vehicles.filter(v => v.status === 'Disponible');

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-icon">📋</span>
        <div>
          <h2 className="card-title">Registrar Alquiler</h2>
          <p className="card-subtitle">Asigna un vehículo disponible a un cliente</p>
        </div>
      </div>

      {error && <div className="alert alert-error">⚠ {error}</div>}

      <form onSubmit={handleSubmit} className="form-grid">
        <div className="field">
          <label>Vehículo disponible</label>
          <select name="vehicleId" value={form.vehicleId} onChange={handleChange}>
            <option value="">— Selecciona un vehículo —</option>
            {availableVehicles.map(v => (
              <option key={v.id} value={v.id}>
                {v.brand} {v.model} ({v.year}) — ${v.pricePerDay}/día
              </option>
            ))}
          </select>
          {availableVehicles.length === 0 && (
            <span className="field-hint">No hay vehículos disponibles en este momento.</span>
          )}
        </div>

        <div className="field">
          <label>Cliente</label>
          <select name="customerId" value={form.customerId} onChange={handleChange}>
            <option value="">— Selecciona un cliente —</option>
            {customers.map(c => (
              <option key={c.id} value={c.id}>{c.name} — {c.license}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>Fecha de inicio</label>
          <input type="date" name="startDate" value={form.startDate} onChange={handleChange} />
        </div>

        <div className="field">
          <label>Fecha de fin</label>
          <input type="date" name="endDate" value={form.endDate} onChange={handleChange} />
        </div>

        {preview && (
          <div className="preview-box">
            <span>📅 {preview.days} días</span>
            <span className="preview-total">Total: <strong>${preview.total.toFixed(2)}</strong></span>
          </div>
        )}

        <button type="submit" className="btn btn-accent full-width" disabled={loading || availableVehicles.length === 0}>
          {loading ? <span className="spinner-sm" /> : null}
          {loading ? 'Procesando...' : 'Confirmar Alquiler'}
        </button>
      </form>
    </div>
  );
}
