import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

import { connectToDatabase } from '../configs/db';
import { rolePermissions } from '../configs/permissions.config';
import { UserRole } from '../enums/role.enum';
import { authRepository } from '../repositories/auth.repository';
import { brandRepository } from '../repositories/brand.repository';
import { roleRepository } from '../repositories/role.repository';

const brands = [
  { name: 'BMW', country: 'Germany' },
  { name: 'MERCEDES-BENZ', country: 'Germany' },
  { name: 'AUDI', country: 'Germany' },
  { name: 'VOLKSWAGEN', country: 'Germany' },
  { name: 'TOYOTA', country: 'Japan' },
  { name: 'HONDA', country: 'Japan' },
  { name: 'NISSAN', country: 'Japan' },
  { name: 'MAZDA', country: 'Japan' },
  { name: 'FORD', country: 'USA' },
  { name: 'CHEVROLET', country: 'USA' },
  { name: 'HYUNDAI', country: 'South Korea' },
  { name: 'KIA', country: 'South Korea' },
  { name: 'SKODA', country: 'Czech Republic' },
  { name: 'RENAULT', country: 'France' },
  { name: 'PEUGEOT', country: 'France' },
];

async function seedRoles() {
  for (const role of Object.values(UserRole)) {
    const existingRole = await roleRepository.findByName(role);

    if (existingRole) {
      console.log(`Role already exists: ${role}`);
      continue;
    }

    await roleRepository.createRole(role, rolePermissions[role]);

    console.log(`Role created: ${role}`);
  }
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured');
  }

  const existingUser = await authRepository.findByEmail(email);

  if (existingUser) {
    if (existingUser.role !== UserRole.ADMIN) {
      throw new Error('ADMIN_EMAIL belongs to a non-admin user');
    }

    console.log('Administrator already exists');
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await authRepository.createUser({
    email,
    password: hashedPassword,
    name: 'Administrator',
    role: UserRole.ADMIN,
  });

  console.log('Administrator created successfully');
}

async function seedBrands() {
  for (const brand of brands) {
    const existingBrand = await brandRepository.findBrandByName(brand.name);

    if (existingBrand) {
      console.log(`Brand already exists: ${brand.name}`);
      continue;
    }

    await brandRepository.createBrand(brand);

    console.log(`Brand created: ${brand.name}`);
  }
}

async function seed() {
  try {
    await connectToDatabase();

    console.log('Connected to MongoDB');

    await seedRoles();
    await seedAdmin();
    await seedBrands();

    console.log('Seed completed successfully');
  } catch (error) {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void seed();
