import React, { useState } from 'react';
import { api } from '../api';
import { Vehicle } from '../types';

interface Props {
  onCreated: (v: Vehicle) => void;
}

export default function VehicleForm({ onCreated }: Props) {
  const [form, setForm] = useState({ model: '', brand: '', year: '', pricePerDay: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!form.model || !form.brand || !form.year || !form.pricePerDay) {
      setError('Todos los campos son requeridos.'); return;
    }
    try {
      setLoading(true);
      const vehicle = await api.createVehicle({
        model: form.model, brand: form.brand,
        year: parseInt(form.year), pricePerDay: parseFloat(form.pricePerDay),
      });
      onCreated(vehicle);
      setForm({ model: '', brand: '', year: '', pricePerDay: '' });
      setSuccess(`¡Vehículo "${vehicle.brand} ${vehicle.model}" registrado exitosamente!`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-icon">🚗</span>
        <div>
          <h2 className="card-title">Registrar Vehículo</h2>
          <p className="card-subtitle">Agrega un nuevo vehículo al catálogo</p>
        </div>
      </div>

      {error && <div className="alert alert-error">⚠ {error}</div>}
      {success && <div className="alert alert-success">✓ {success}</div>}

      <form onSubmit={handleSubmit} className="form-grid">
        <div className="field">
          <label>Marca</label>
          <input name="brand" value={form.brand} onChange={handleChange} placeholder="Ej. Toyota" />
        </div>
        <div className="field">
          <label>Modelo</label>
          <input name="model" value={form.model} onChange={handleChange} placeholder="Ej. Corolla" />
        </div>
        <div className="field">
          <label>Año</label>
          <input name="year" type="number" value={form.year} onChange={handleChange} placeholder="Ej. 2023" min="1990" max="2030" />
        </div>
        <div className="field">
          <label>Precio por día ($)</label>
          <input name="pricePerDay" type="number" step="0.01" value={form.pricePerDay} onChange={handleChange} placeholder="Ej. 45.00" min="1" />
        </div>
        <button type="submit" className="btn btn-primary full-width" disabled={loading}>
          {loading ? <span className="spinner-sm" /> : null}
          {loading ? 'Registrando...' : 'Registrar Vehículo'}
        </button>
      </form>
    </div>
  );
}
