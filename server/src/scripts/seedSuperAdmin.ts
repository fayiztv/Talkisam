import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { adminAuth } from '../config/firebase.js';
import { User } from '../models/User.js';

function isFirebaseUserNotFound(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === 'auth/user-not-found'
  );
}

async function seedSuperAdmin(): Promise<void> {
  const email = env.SEED_SUPERADMIN_EMAIL?.trim().toLowerCase();
  const password = env.SEED_SUPERADMIN_PASSWORD;
  const name = env.SEED_SUPERADMIN_NAME?.trim();

  if (!email || !password || !name) {
    console.error(
      'Missing SEED_SUPERADMIN_EMAIL, SEED_SUPERADMIN_PASSWORD, or SEED_SUPERADMIN_NAME in environment.'
    );
    process.exit(1);
  }

  await connectDB();

  let firebaseUid: string;
  let firebaseCreated = false;

  try {
    const existingFbUser = await adminAuth.getUserByEmail(email);
    firebaseUid = existingFbUser.uid;
  } catch (err) {
    if (!isFirebaseUserNotFound(err)) {
      throw err;
    }
    const createdFbUser = await adminAuth.createUser({
      email,
      password,
      displayName: name,
    });
    firebaseUid = createdFbUser.uid;
    firebaseCreated = true;
  }

  const existingMongoUser = await User.findOne({
    $or: [{ firebaseUid }, { email }],
  });

  if (!existingMongoUser) {
    await User.create({
      firebaseUid,
      email,
      name,
      role: 'superAdmin',
      managerId: null,
      department: 'Administration',
      isActive: true,
      createdBy: null,
    });
    console.log(
      `Super admin seeded: ${email} (Firebase: ${firebaseCreated ? 'created' : 'existing'}, Mongo: created)`
    );
  } else {
    const needsUpdate =
      existingMongoUser.firebaseUid !== firebaseUid ||
      existingMongoUser.email !== email ||
      existingMongoUser.name !== name ||
      existingMongoUser.role !== 'superAdmin' ||
      existingMongoUser.managerId !== null ||
      !existingMongoUser.isActive;

    if (!needsUpdate && !firebaseCreated) {
      console.log(`Super admin already up to date (no-op): ${email}`);
    } else {
      existingMongoUser.firebaseUid = firebaseUid;
      existingMongoUser.email = email;
      existingMongoUser.name = name;
      existingMongoUser.role = 'superAdmin';
      existingMongoUser.managerId = null;
      existingMongoUser.isActive = true;
      await existingMongoUser.save();
      console.log(
        `Super admin updated: ${email} (Firebase: ${firebaseCreated ? 'created' : 'existing'}, Mongo: updated)`
      );
    }
  }
}

seedSuperAdmin()
  .catch((err: unknown) => {
    console.error('Seed super admin failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
