import { MongoClient, type Db } from 'mongodb';

const DEFAULT_DB_NAME = 'memora';

type RuntimeEnv = Record<string, unknown>;

type MongoGlobal = typeof globalThis & {
  __memoraMongoClientPromise?: Promise<MongoClient> | undefined;
  __memoraMongoUri?: string | undefined;
  __memoraMongoIndexesReady?: Promise<void> | undefined;
};

const mongoGlobal = globalThis as MongoGlobal;

function readEnvValue(env: unknown, key: string): string | undefined {
  if (env && typeof env === 'object') {
    const val = (env as RuntimeEnv)[key];
    if (typeof val === 'string' && val.trim().length > 0) return val.trim();
  }
  const val = process.env[key];
  return typeof val === 'string' && val.trim().length > 0 ? val.trim() : undefined;
}

export function getMongoUri(env?: unknown): string {
  const uri = readEnvValue(env, 'MONGODB_URI');
  if (!uri) {
    throw new Error(
      'Missing MONGODB_URI environment variable. Set MONGODB_URI in .env or deployment settings.'
    );
  }
  return uri;
}

export async function getMongoClient(env?: unknown): Promise<MongoClient> {
  const uri = getMongoUri(env);
  if (!mongoGlobal.__memoraMongoClientPromise || mongoGlobal.__memoraMongoUri !== uri) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    });
    mongoGlobal.__memoraMongoUri = uri;
    mongoGlobal.__memoraMongoIndexesReady = undefined;
    mongoGlobal.__memoraMongoClientPromise = client.connect().catch((err) => {
      mongoGlobal.__memoraMongoClientPromise = undefined;
      mongoGlobal.__memoraMongoIndexesReady = undefined;
      throw err;
    });
  }
  return mongoGlobal.__memoraMongoClientPromise;
}

async function ensureIndexes(db: Db): Promise<void> {
  await Promise.all([
    db.collection('users').createIndex({ userId: 1 }, { unique: true }),
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db.collection('sessions').createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection('sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection('user_roles').createIndex({ userId: 1, role: 1 }, { unique: true }),
    db.collection('albums').createIndex({ id: 1 }, { unique: true }),
    db.collection('albums').createIndex({ inviteCode: 1 }),
    db.collection('albums').createIndex({ memberIds: 1 }),
    db.collection('custom_stickers').createIndex({ userId: 1, id: 1 }, { unique: true }),
    db.collection('album_messages').createIndex({ id: 1 }, { unique: true }),
    db.collection('album_messages').createIndex({ albumId: 1, createdAt: 1 }),
    db.collection('media').createIndex({ sha256: 1 }, { unique: true, sparse: true }),
    db.collection('referral_codes').createIndex({ userId: 1 }, { unique: true }),
    db.collection('referral_codes').createIndex({ code: 1 }, { unique: true }),
    db.collection('referral_conversions').createIndex({ referredUserId: 1 }, { unique: true }),
    db.collection('referral_conversions').createIndex({ referrerUserId: 1 }),
    db.collection('referral_rewards').createIndex({ id: 1 }, { unique: true }),
    db.collection('referral_rewards').createIndex(
      { referrerUserId: 1, couponCode: 1 },
      { unique: true }
    ),
    db.collection('referral_milestone_rewards').createIndex(
      { userId: 1, milestone: 1 },
      { unique: true }
    ),
    db.collection('promo_codes').createIndex({ code: 1 }, { unique: true }),
    db.collection('promo_redemptions').createIndex({ userId: 1, code: 1 }, { unique: true }),
    db.collection('payments').createIndex({ razorpayOrderId: 1 }, { unique: true }),
    db.collection('payments').createIndex({ userId: 1 }),
    db.collection('subscriptions').createIndex({ id: 1 }, { unique: true }),
    db.collection('subscriptions').createIndex({ userId: 1, status: 1 }),
    db.collection('student_verifications').createIndex({ userId: 1, status: 1 }),
    db.collection('webhook_events').createIndex({ id: 1 }, { unique: true }),
  ]);
}

export async function getMongoDb(env?: unknown): Promise<Db> {
  const client = await getMongoClient(env);
  const defaultDb = client.db();
  const db =
    !defaultDb.databaseName || defaultDb.databaseName === 'test'
      ? client.db(DEFAULT_DB_NAME)
      : defaultDb;

  if (!mongoGlobal.__memoraMongoIndexesReady) {
    mongoGlobal.__memoraMongoIndexesReady = ensureIndexes(db).catch((err) => {
      mongoGlobal.__memoraMongoIndexesReady = undefined;
      throw err;
    });
  }
  await mongoGlobal.__memoraMongoIndexesReady;
  return db;
}
