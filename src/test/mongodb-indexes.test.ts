// @vitest-environment node
// Regression tests for the Supabase → MongoDB migration bugs in ensureIndexes:
// unique indexes were created on camelCase field names that do not exist on the
// snake_case referral/commerce documents, so every row indexed as `null` and
// each such index blocked every insert after the first (referral invites,
// conversions, coupons, payments, promo redemptions). A failing createIndex
// also rejected getMongoDb entirely, turning every /api request into a 500.
import { beforeEach, describe, expect, it, vi } from 'vitest';

interface CreateIndexCall {
  collection: string;
  keys: Record<string, number>;
  options?: unknown;
}

const createIndexCalls: CreateIndexCall[] = [];
const dropIndexCalls: Array<{ collection: string; index: string }> = [];
const failingCollections = new Set<string>();

vi.mock('mongodb', () => {
  class FakeCollection {
    constructor(private readonly name: string) {}
    async createIndex(keys: Record<string, number>, options?: unknown): Promise<string> {
      if (failingCollections.has(this.name)) {
        const error = new Error('duplicate key error') as Error & { code?: number };
        error.code = 11000;
        throw error;
      }
      createIndexCalls.push({ collection: this.name, keys, options });
      return Object.keys(keys).join('_');
    }
    async dropIndex(index: string): Promise<boolean> {
      dropIndexCalls.push({ collection: this.name, index });
      return true;
    }
  }
  class FakeDb {
    databaseName = 'memora';
    collection(name: string) {
      return new FakeCollection(name);
    }
    async command() {
      return { ok: 1 };
    }
  }
  class FakeMongoClient {
    connect() {
      return Promise.resolve(this);
    }
    db() {
      return new FakeDb();
    }
  }
  return { MongoClient: FakeMongoClient, Binary: class FakeBinary {} };
});

import { getMongoDb, getMongoUri } from '@/lib/mongodb.server';

function indexesFor(collection: string): CreateIndexCall[] {
  return createIndexCalls.filter((call) => call.collection === collection);
}

describe('MongoDB index provisioning', () => {
  beforeEach(() => {
    process.env['MONGODB_URI'] = 'mongodb://localhost:27017/memora-test';
    createIndexCalls.length = 0;
    dropIndexCalls.length = 0;
    failingCollections.clear();
    const mongoGlobal = globalThis as Record<string, unknown>;
    delete mongoGlobal['__memoraMongoClientPromise'];
    delete mongoGlobal['__memoraMongoUri'];
    delete mongoGlobal['__memoraMongoIndexesReady'];
  });

  it('creates unique indexes on the field names the referral/commerce documents actually use', async () => {
    await getMongoDb();

    expect(indexesFor('referral_codes')).toContainEqual({
      collection: 'referral_codes',
      keys: { user_id: 1 },
      options: { unique: true },
    });
    expect(indexesFor('referral_conversions')).toContainEqual({
      collection: 'referral_conversions',
      keys: { referred_user_id: 1 },
      options: { unique: true },
    });
    expect(indexesFor('referral_rewards')).toContainEqual({
      collection: 'referral_rewards',
      keys: { referrer_user_id: 1, coupon_code: 1 },
      options: { unique: true },
    });
    expect(indexesFor('referral_milestone_rewards')).toContainEqual({
      collection: 'referral_milestone_rewards',
      keys: { user_id: 1, milestone: 1 },
      options: { unique: true },
    });
    expect(indexesFor('payments')).toContainEqual({
      collection: 'payments',
      keys: { razorpay_order_id: 1 },
      options: { unique: true },
    });
    expect(indexesFor('promo_redemptions')).toContainEqual({
      collection: 'promo_redemptions',
      keys: { user_id: 1, code: 1 },
      options: { unique: true },
    });

    // No unique index may reference a field these documents do not carry.
    const brokenFieldsByCollection: Record<string, string[]> = {
      referral_codes: ['userId'],
      referral_conversions: ['referredUserId', 'referrerUserId'],
      referral_rewards: ['referrerUserId', 'couponCode'],
      referral_milestone_rewards: ['userId'],
      payments: ['razorpayOrderId'],
      promo_redemptions: ['userId'],
    };
    for (const [collection, brokenFields] of Object.entries(brokenFieldsByCollection)) {
      for (const call of indexesFor(collection)) {
        for (const field of brokenFields) {
          expect(call.keys).not.toHaveProperty(field);
        }
      }
    }
  });

  it('drops the legacy misnamed indexes that block inserts on existing databases', async () => {
    await getMongoDb();

    expect(dropIndexCalls).toContainEqual({ collection: 'referral_codes', index: 'userId_1' });
    expect(dropIndexCalls).toContainEqual({
      collection: 'referral_conversions',
      index: 'referredUserId_1',
    });
    expect(dropIndexCalls).toContainEqual({
      collection: 'referral_rewards',
      index: 'referrerUserId_1_couponCode_1',
    });
    expect(dropIndexCalls).toContainEqual({
      collection: 'referral_milestone_rewards',
      index: 'userId_1_milestone_1',
    });
    expect(dropIndexCalls).toContainEqual({ collection: 'payments', index: 'razorpayOrderId_1' });
    expect(dropIndexCalls).toContainEqual({
      collection: 'promo_redemptions',
      index: 'userId_1_code_1',
    });
  });

  it('still resolves getMongoDb when index creation fails', async () => {
    failingCollections.add('referral_codes');

    await expect(getMongoDb()).resolves.toBeDefined();
  });
});

describe('MongoDB URI resolution', () => {
  beforeEach(() => {
    delete process.env['MONGODB_URI'];
    delete process.env['MEMORA_APP_MONGODB_URI'];
  });

  it('prefers the canonical MONGODB_URI name', () => {
    expect(getMongoUri({ MONGODB_URI: 'mongodb://canonical/memora' })).toBe(
      'mongodb://canonical/memora'
    );
    process.env['MONGODB_URI'] = 'mongodb://process/memora';
    expect(getMongoUri()).toBe('mongodb://process/memora');
  });

  it('falls back to the integration-provided MEMORA_APP_MONGODB_URI name', () => {
    process.env['MEMORA_APP_MONGODB_URI'] = 'mongodb://integration/memora';
    expect(getMongoUri()).toBe('mongodb://integration/memora');
    expect(getMongoUri({ MEMORA_APP_MONGODB_URI: 'mongodb://integration-env/memora' })).toBe(
      'mongodb://integration-env/memora'
    );
  });

  it('throws a clear error when no MongoDB URI is configured under either name', () => {
    expect(() => getMongoUri()).toThrow(/Missing MONGODB_URI/);
  });
});
