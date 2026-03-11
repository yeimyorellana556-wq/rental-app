import React, { useState, useEffect, useCallback } from 'react';
import { api } from './api';
import { Vehicle, Rental } from './types';
import VehicleForm from './components/VehicleForm';
import RentalForm from './components/RentalForm';
import VehicleCatalog from './components/VehicleCatalog';
import './App.css';

type Tab = 'catalog' | 'add-vehicle' | 'rentals';

export default function App() {
  const [tab, setTab] = useState<Tab>('catalog');
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadData = useCallback(async () => {
    try {
      const [v, r] = await Promise.all([api.getVehicles(), api.getRentals()]);
      setVehicles(v);
      setRentals(r);
    } catch {
      showToast('Error al conectar con el servidor. ¿Está corriendo el backend?', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleVehicleCreated = (v: Vehicle) => {
    setVehicles(prev => [v, ...prev]);
    showToast(`Vehículo ${v.brand} ${v.model} registrado ✓`);
  };

  const handleRented = (rental: Rental) => {
    setVehicles(prev => prev.map(v =>
      v.id === rental.vehicleId ? { ...v, status: 'Alquilado' } : v
    ));
    setRentals(prev => [rental, ...prev]);
    setSelectedVehicle(null);
    showToast(`Alquiler confirmado — Total: $${rental.totalPaid.toFixed(2)} ✓`);
    setTab('catalog');
  };

  const handleRentClick = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setTab('rentals');
  };

  const available = vehicles.filter(v => v.status === 'Disponible').length;
  const rented = vehicles.filter(v => v.status === 'Alquilado').length;

  return (
    <div className="app">
      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' ? '✓' : '⚠'} {toast.msg}
        </div>
      )}

      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <span className="logo-icon">🚗</span>
            <div>
              <h1>RentaCar HN</h1>
              <p>Sistema de Gestión de Alquiler</p>
            </div>
          </div>
          <div className="header-stats">
            <div className="stat">
              <span className="stat-n">{vehicles.length}</span>
              <span className="stat-l">Total</span>
            </div>
            <div className="stat">
              <span className="stat-n green">{available}</span>
              <span className="stat-l">Disponibles</span>
            </div>
            <div className="stat">
              <span className="stat-n red">{rented}</span>
              <span className="stat-l">Alquilados</span>
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <nav className="tabs">
        <button className={`tab ${tab === 'catalog' ? 'active' : ''}`} onClick={() => setTab('catalog')}>
          🚙 Catálogo
        </button>
        <button className={`tab ${tab === 'add-vehicle' ? 'active' : ''}`} onClick={() => setTab('add-vehicle')}>
          ➕ Agregar Vehículo
        </button>
        <button className={`tab ${tab === 'rentals' ? 'active' : ''}`} onClick={() => setTab('rentals')}>
          📋 Nuevo Alquiler
        </button>
      </nav>

      {/* Content */}
      <main className="main-content">
        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <p>Conectando con el servidor...</p>
          </div>
        ) : (
          <>
            {tab === 'catalog' && (
              <div>
                <div className="section-header">
                  <h2>Catálogo de Vehículos</h2>
                  <span className="badge">{vehicles.length} vehículos</span>
                </div>
                <VehicleCatalog vehicles={vehicles} onRentClick={handleRentClick} />
              </div>
            )}

            {tab === 'add-vehicle' && (
              <div className="form-section">
                <VehicleForm onCreated={handleVehicleCreated} />
              </div>
            )}

            {tab === 'rentals' && (
              <div className="form-section">
                {selectedVehicle && (
                  <div className="selected-vehicle-banner">
                    <span>🚗 Vehículo pre-seleccionado:</span>
                    <strong>{selectedVehicle.brand} {selectedVehicle.model} ({selectedVehicle.year})</strong>
                  </div>
                )}
                <RentalForm vehicles={vehicles} onRented={handleRented} />

                {rentals.length > 0 && (
                  <div className="card" style={{ marginTop: '2rem' }}>
                    <div className="card-header">
                      <span className="card-icon">📜</span>
                      <div>
                        <h2 className="card-title">Historial de Alquileres</h2>
                        <p className="card-subtitle">{rentals.length} alquileres registrados</p>
                      </div>
                    </div>
                    <div className="rental-list">
                      {rentals.map(r => (
                        <div key={r.id} className="rental-row">
                          <div className="rental-vehicle">
                            🚙 <strong>{r.vehicle.brand} {r.vehicle.model}</strong>
                          </div>
                          <div className="rental-customer">👤 {r.customer.name}</div>
                          <div className="rental-dates">
                            {new Date(r.startDate).toLocaleDateString('es-HN')} →{' '}
                            {new Date(r.endDate).toLocaleDateString('es-HN')}
                          </div>
                          <div className="rental-total">${r.totalPaid.toFixed(2)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
