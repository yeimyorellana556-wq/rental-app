import React from 'react';
import { Vehicle } from '../types';

interface Props {
  vehicles: Vehicle[];
  onRentClick: (vehicle: Vehicle) => void;
}

export default function VehicleCatalog({ vehicles, onRentClick }: Props) {
  if (vehicles.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon">🚘</span>
        <p>No hay vehículos registrados aún.</p>
      </div>
    );
  }

  return (
    <div className="catalog-grid">
      {vehicles.map(vehicle => (
        <div key={vehicle.id} className={`vehicle-card ${vehicle.status === 'Alquilado' ? 'rented' : ''}`}>
          <div className="vehicle-badge">
            <span className={`status-dot ${vehicle.status === 'Disponible' ? 'dot-green' : 'dot-red'}`} />
            {vehicle.status}
          </div>

          <div className="vehicle-emoji">🚙</div>

          <div className="vehicle-info">
            <h3 className="vehicle-name">{vehicle.brand} {vehicle.model}</h3>
            <p className="vehicle-year">{vehicle.year}</p>
          </div>

          <div className="vehicle-price">
            <span className="price-amount">${vehicle.pricePerDay.toFixed(2)}</span>
            <span className="price-label">/ día</span>
          </div>

          {vehicle.status === 'Disponible' ? (
            <button
              className="btn btn-primary vehicle-btn"
              onClick={() => onRentClick(vehicle)}
            >
              Alquilar
            </button>
          ) : (
            <button className="btn btn-disabled vehicle-btn" disabled>
              No disponible
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
