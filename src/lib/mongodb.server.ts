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
  // MEMORA_APP_MONGODB_URI is the name the MongoDB integration injects on
  // Vercel; accept it when the canonical MONGODB_URI is absent so the
  // deployed app can reach the database.
  const uri = readEnvValue(env, 'MONGODB_URI') ?? readEnvValue(env, 'MEMORA_APP_MONGODB_URI');
  if (!uri) {
    throw new Error(
      'Missing MONGODB_URI environment variable. Set MONGODB_URI (or MEMORA_APP_MONGODB_URI) in .env or deployment settings.'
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

type IndexSpec = Record<string, 1 | -1>;

type IndexOptions = {
  unique?: boolean;
  expireAfterSeconds?: number;
  sparse?: boolean;
};

// Legacy unique indexes were created against camelCase field names that do not
// exist on the snake_case referral/commerce documents. Every row indexed as
// `null` under those keys, so each one blocked every insert after the first
// (referral invites, referral conversions, coupons, payments, promo
// redemptions). Drop them so already-provisioned databases heal.
const LEGACY_INDEX_DROPS: ReadonlyArray<{ collection: string; index: string }> = [
  { collection: 'referral_codes', index: 'userId_1' },
  { collection: 'referral_conversions', index: 'referredUserId_1' },
  { collection: 'referral_conversions', index: 'referrerUserId_1' },
  { collection: 'referral_rewards', index: 'referrerUserId_1_couponCode_1' },
  { collection: 'referral_milestone_rewards', index: 'userId_1_milestone_1' },
  { collection: 'payments', index: 'razorpayOrderId_1' },
  { collection: 'payments', index: 'userId_1' },
  { collection: 'subscriptions', index: 'userId_1_status_1' },
  { collection: 'promo_redemptions', index: 'userId_1_code_1' },
  { collection: 'promo_redemptions', index: 'code_1_userId_1' },
];

function autoIndexName(keys: IndexSpec): string {
  return Object.entries(keys)
    .map(([field, direction]) => `${field}_${direction}`)
    .join('_');
}

async function ensureIndex(
  collectionName: string,
  db: Db,
  keys: IndexSpec,
  options: IndexOptions = {}
): Promise<void> {
  const collection = db.collection(collectionName);
  try {
    await collection.createIndex(keys, options);
  } catch (error: unknown) {
    const code = (error as { code?: number })?.code;
    if (code === 85 || code === 86) {
      // IndexOptionsConflict / IndexKeySpecsConflict: an incompatible index
      // with the same name exists (e.g. left over from the migration). Replace
      // it with the correct definition.
      try {
        await collection.dropIndex(autoIndexName(keys));
        await collection.createIndex(keys, options);
        return;
      } catch (retryError) {
        console.error(`[MongoDB] Unable to rebuild index on ${collectionName}:`, retryError);
        return;
      }
    }
    // Never let one broken index disable the entire database layer.
    console.error(`[MongoDB] Unable to create index on ${collectionName}:`, error);
  }
}

async function ensureIndexes(db: Db): Promise<void> {
  for (const { collection, index } of LEGACY_INDEX_DROPS) {
    await db
      .collection(collection)
      .dropIndex(index)
      .catch(() => undefined);
  }

  await ensureIndex('users', db, { userId: 1 }, { unique: true });
  await ensureIndex('users', db, { email: 1 }, { unique: true });
  await ensureIndex('sessions', db, { tokenHash: 1 }, { unique: true });
  await ensureIndex('sessions', db, { expiresAt: 1 }, { expireAfterSeconds: 0 });
  await ensureIndex('user_roles', db, { userId: 1, role: 1 }, { unique: true });
  await ensureIndex('albums', db, { id: 1 }, { unique: true });
  await ensureIndex('albums', db, { inviteCode: 1 });
  await ensureIndex('albums', db, { memberIds: 1 });
  await ensureIndex('custom_stickers', db, { userId: 1, id: 1 }, { unique: true });
  await ensureIndex('album_messages', db, { id: 1 }, { unique: true });
  await ensureIndex('album_messages', db, { albumId: 1, createdAt: 1 });
  await ensureIndex('media', db, { sha256: 1 }, { unique: true, sparse: true });

  // Referral, payments, and promo documents use snake_case field names.
  await ensureIndex('referral_codes', db, { user_id: 1 }, { unique: true });
  await ensureIndex('referral_codes', db, { code: 1 }, { unique: true });
  await ensureIndex('referral_conversions', db, { referred_user_id: 1 }, { unique: true });
  await ensureIndex('referral_conversions', db, { referrer_user_id: 1 });
  await ensureIndex('referral_rewards', db, { id: 1 }, { unique: true });
  await ensureIndex(
    'referral_rewards',
    db,
    { referrer_user_id: 1, coupon_code: 1 },
    { unique: true }
  );
  await ensureIndex('referral_milestone_rewards', db, { user_id: 1, milestone: 1 }, { unique: true });
  await ensureIndex('promo_codes', db, { code: 1 }, { unique: true });
  await ensureIndex('promo_redemptions', db, { user_id: 1, code: 1 }, { unique: true });
  await ensureIndex('payments', db, { razorpay_order_id: 1 }, { unique: true });
  await ensureIndex('payments', db, { user_id: 1 });
  await ensureIndex('subscriptions', db, { id: 1 }, { unique: true });
  await ensureIndex('subscriptions', db, { user_id: 1, status: 1 });
  await ensureIndex('student_verifications', db, { user_id: 1, status: 1 });
  await ensureIndex('student_verifications', db, { userId: 1, status: 1 });
  await ensureIndex('webhook_events', db, { id: 1 }, { unique: true });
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
