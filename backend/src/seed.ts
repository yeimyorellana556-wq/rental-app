import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Vehicles
  const v1 = await prisma.vehicle.upsert({
    where: { id: 1 },
    update: {},
    create: { model: 'Corolla', brand: 'Toyota', year: 2022, pricePerDay: 45.00, status: 'Disponible' },
  });
  const v2 = await prisma.vehicle.upsert({
    where: { id: 2 },
    update: {},
    create: { model: 'Civic', brand: 'Honda', year: 2023, pricePerDay: 55.00, status: 'Disponible' },
  });
  const v3 = await prisma.vehicle.upsert({
    where: { id: 3 },
    update: {},
    create: { model: 'Tucson', brand: 'Hyundai', year: 2021, pricePerDay: 65.00, status: 'Disponible' },
  });

  // Customers
  const c1 = await prisma.customer.upsert({
    where: { email: 'maria.gonzalez@email.com' },
    update: {},
    create: { name: 'María González', phone: '+504 9999-1111', email: 'maria.gonzalez@email.com', license: 'HN-001-2020' },
  });
  const c2 = await prisma.customer.upsert({
    where: { email: 'carlos.lopez@email.com' },
    update: {},
    create: { name: 'Carlos López', phone: '+504 9888-2222', email: 'carlos.lopez@email.com', license: 'HN-002-2019' },
  });
  const c3 = await prisma.customer.upsert({
    where: { email: 'ana.martinez@email.com' },
    update: {},
    create: { name: 'Ana Martínez', phone: '+504 9777-3333', email: 'ana.martinez@email.com', license: 'HN-003-2021' },
  });

  // Rentals
  await prisma.rental.create({
    data: {
      vehicleId: v1.id,
      customerId: c1.id,
      startDate: new Date('2025-06-01'),
      endDate: new Date('2025-06-05'),
      totalPaid: 4 * v1.pricePerDay,
    },
  });
  await prisma.vehicle.update({ where: { id: v1.id }, data: { status: 'Alquilado' } });

  await prisma.rental.create({
    data: {
      vehicleId: v2.id,
      customerId: c2.id,
      startDate: new Date('2025-06-03'),
      endDate: new Date('2025-06-07'),
      totalPaid: 4 * v2.pricePerDay,
    },
  });
  await prisma.vehicle.update({ where: { id: v2.id }, data: { status: 'Alquilado' } });

  await prisma.rental.create({
    data: {
      vehicleId: v3.id,
      customerId: c3.id,
      startDate: new Date('2025-06-10'),
      endDate: new Date('2025-06-15'),
      totalPaid: 5 * v3.pricePerDay,
    },
  });
  await prisma.vehicle.update({ where: { id: v3.id }, data: { status: 'Alquilado' } });

  console.log('✅ Database seeded: 3 vehicles, 3 customers, 3 rentals');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
