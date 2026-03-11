# Sistema de Gestión de Alquiler de Vehículos

Aplicación full-stack desarrollada con **Node.js + Express + Prisma + SQLite** (backend) y **React + TypeScript** (frontend).

---

## 🚀 Instrucciones de instalación y ejecución

### Requisitos previos
- Node.js v18 o superior
- npm v9 o superior

---

### 1. Clonar el repositorio

```bash
git clone <URL_DEL_REPO>
cd rental-app
```

---

### 2. Configurar e iniciar el BACKEND

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npx ts-node src/seed.ts    # Carga 3 vehículos, 3 clientes, 3 alquileres
npm run dev                 # Servidor en http://localhost:3001
```

---

### 3. Configurar e iniciar el FRONTEND

Abre una **nueva terminal**:

```bash
cd frontend
npm install
npm start                   # App en http://localhost:3000
```

---

## 📡 Endpoints del API

| Método | Ruta         | Descripción                                   |
|--------|--------------|-----------------------------------------------|
| GET    | /vehicles    | Lista todos los vehículos (filtro por `?status=Disponible`) |
| POST   | /vehicles    | Registra un nuevo vehículo                    |
| GET    | /customers   | Lista todos los clientes                      |
| POST   | /customers   | Registra un nuevo cliente                     |
| POST   | /rentals     | Crea un alquiler (calcula total automáticamente) |
| GET    | /rentals     | Lista todos los alquileres con relaciones     |

### Ejemplo POST /rentals

```json
{
  "vehicleId": 1,
  "customerId": 1,
  "startDate": "2025-07-01",
  "endDate": "2025-07-05"
}
```

**Respuesta:**
```json
{
  "id": 1,
  "vehicleId": 1,
  "customerId": 1,
  "startDate": "2025-07-01T00:00:00.000Z",
  "endDate": "2025-07-05T00:00:00.000Z",
  "totalPaid": 180.00,
  "vehicle": { "brand": "Toyota", "model": "Corolla", ... },
  "customer": { "name": "María González", ... }
}
```

---

## 🏗 Estructura del proyecto

```
rental-app/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma      # Modelos: Vehicle, Customer, Rental
│   ├── src/
│   │   ├── index.ts           # Express API server
│   │   └── seed.ts            # Script de datos iniciales
│   ├── .env                   # DATABASE_URL
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── VehicleForm.tsx    # Formulario registro vehículo
    │   │   ├── RentalForm.tsx     # Formulario de alquiler
    │   │   └── VehicleCatalog.tsx # Catálogo con tarjetas
    │   ├── App.tsx
    │   ├── App.css
    │   ├── api.ts             # Cliente HTTP
    │   └── types.ts           # Interfaces TypeScript
    └── package.json
```

---

## 🔒 Lógica de integridad de datos

- **No se puede alquilar** un vehículo con estado `"Alquilado"` (el servidor retorna 409).
- Al crear un alquiler, el backend usa una **transacción Prisma** para: crear el registro de alquiler + cambiar el estado del vehículo a `"Alquilado"` de forma atómica.
- El **total se calcula en el backend**: `días × precio_por_día`.
- El frontend refleja el cambio de estado **sin recargar la página**.
