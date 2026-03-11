import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// ─── GET /vehicles ────────────────────────────────────────────────────────────
// Returns all vehicles (optionally filter by status)
app.get('/vehicles', async (req, res) => {
  try {
    const { status } = req.query;
    const vehicles = await prisma.vehicle.findMany({
      where: status ? { status: status as string } : undefined,
      orderBy: { createdAt: 'desc' },
    });
    res.json(vehicles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener vehículos' });
  }
});

// ─── POST /vehicles ───────────────────────────────────────────────────────────
app.post('/vehicles', async (req, res) => {
  try {
    const { model, brand, year, pricePerDay } = req.body;
    if (!model || !brand || !year || !pricePerDay) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }
    const vehicle = await prisma.vehicle.create({
      data: {
        model: String(model),
        brand: String(brand),
        year: Number(year),
        pricePerDay: Number(pricePerDay),
        status: 'Disponible',
      },
    });
    return res.status(201).json(vehicle);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error al crear vehículo' });
  }
});

// ─── GET /customers ───────────────────────────────────────────────────────────
app.get('/customers', async (_req, res) => {
  try {
    const customers = await prisma.customer.findMany({ orderBy: { name: 'asc' } });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener clientes' });
  }
});

// ─── POST /customers ──────────────────────────────────────────────────────────
app.post('/customers', async (req, res) => {
  try {
    const { name, phone, email, license } = req.body;
    if (!name || !phone || !email || !license) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }
    const customer = await prisma.customer.create({
      data: { name, phone, email, license },
    });
    return res.status(201).json(customer);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'El correo o licencia ya está registrado' });
    }
    return res.status(500).json({ error: 'Error al crear cliente' });
  }
});

// ─── POST /rentals ────────────────────────────────────────────────────────────
app.post('/rentals', async (req, res) => {
  try {
    const { vehicleId, customerId, startDate, endDate } = req.body;

    if (!vehicleId || !customerId || !startDate || !endDate) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    // Check vehicle exists and is available
    const vehicle = await prisma.vehicle.findUnique({ where: { id: Number(vehicleId) } });
    if (!vehicle) {
      return res.status(404).json({ error: 'Vehículo no encontrado' });
    }
    if (vehicle.status === 'Alquilado') {
      return res.status(409).json({ error: 'El vehículo ya está alquilado y no está disponible' });
    }

    // Calculate total
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    if (days <= 0) {
      return res.status(400).json({ error: 'La fecha de fin debe ser posterior a la fecha de inicio' });
    }
    const totalPaid = days * vehicle.pricePerDay;

    // Create rental + update vehicle status in a transaction
    const [rental] = await prisma.$transaction([
      prisma.rental.create({
        data: {
          vehicleId: Number(vehicleId),
          customerId: Number(customerId),
          startDate: start,
          endDate: end,
          totalPaid,
        },
        include: { vehicle: true, customer: true },
      }),
      prisma.vehicle.update({
        where: { id: Number(vehicleId) },
        data: { status: 'Alquilado' },
      }),
    ]);

    return res.status(201).json(rental);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error al registrar alquiler' });
  }
});

// ─── GET /rentals ─────────────────────────────────────────────────────────────
app.get('/rentals', async (_req, res) => {
  try {
    const rentals = await prisma.rental.findMany({
      include: { vehicle: true, customer: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(rentals);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener alquileres' });
  }
});

app.listen(PORT, () => {
  console.log(`🚗 Rental API running on http://localhost:${PORT}`);
});
