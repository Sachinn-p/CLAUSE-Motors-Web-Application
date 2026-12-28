import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { MongoClient, type Db, type Document } from 'mongodb';
import type { ActivityEntry, AppStore, RickshawModel } from '../shared/types.js';
import { createSeedStore } from './seed.js';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const LEGACY_STORE_PATH = path.join(DATA_DIR, 'store.json');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

// ponytail: routes still read/modify/write the whole AppStore; collections are synced on each save.
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/clause_motors';
type StringIdDoc = Document & { _id: string };

const client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
let db: Db | null = null;

function ensureDirs() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function database(): Db {
  if (!db) throw new Error('MongoDB store not initialised. Call initStore() first.');
  return db;
}

function col(d: Db, name: string) {
  return d.collection<StringIdDoc>(name);
}

function stripId<T>(doc: StringIdDoc | null, label: string): T {
  if (!doc) throw new Error(`MongoDB collection is missing its ${label} document.`);
  const { _id, ...rest } = doc;
  return rest as T;
}

export async function initStore(): Promise<AppStore> {
  ensureDirs();
  await client.connect();
  db = client.db(process.env.MONGODB_DB);
  const seeded = await col(db, 'settings').findOne({ _id: 'settings' });
  if (!seeded) {
    // First boot: migrate the old single-document `store` collection, else legacy data/store.json, else seed defaults.
    const legacyDoc = await col(db, 'store').findOne({ _id: 'app' });
    let initial: AppStore;
    if (legacyDoc) {
      const { _id, ...store } = legacyDoc;
      initial = store as AppStore;
    } else if (fs.existsSync(LEGACY_STORE_PATH)) {
      initial = JSON.parse(fs.readFileSync(LEGACY_STORE_PATH, 'utf8')) as AppStore;
    } else {
      initial = createSeedStore();
    }
    await writeStore(initial);
    await db.collection('store').drop().catch(() => {});
  }
  return readStore();
}

export async function readStore(): Promise<AppStore> {
  const d = database();
  const [adminDoc, settingsDoc, metaDoc, modelDocs, activityDocs] = await Promise.all([
    col(d, 'admin').findOne({ _id: 'admin' }),
    col(d, 'settings').findOne({ _id: 'settings' }),
    col(d, 'meta').findOne({ _id: 'meta' }),
    col(d, 'models').find().sort({ sortOrder: 1 }).toArray(),
    col(d, 'activity').find().sort({ ord: 1 }).toArray(),
  ]);
  return {
    version: (metaDoc?.version as number) ?? 2,
    admin: stripId<AppStore['admin']>(adminDoc, 'admin'),
    settings: stripId<AppStore['settings']>(settingsDoc, 'settings'),
    models: modelDocs.map((doc) => stripId<RickshawModel>(doc, 'model')),
    activity: activityDocs.map(({ _id, ord, ...entry }) => entry as unknown as ActivityEntry),
  };
}

export async function writeStore(store: AppStore): Promise<void> {
  const d = database();
  await Promise.all([
    col(d, 'admin').updateOne({ _id: 'admin' }, { $set: { ...store.admin } }, { upsert: true }),
    col(d, 'settings').updateOne({ _id: 'settings' }, { $set: { ...store.settings } }, { upsert: true }),
    col(d, 'meta').updateOne({ _id: 'meta' }, { $set: { version: store.version } }, { upsert: true }),
    writeModels(d, store.models),
    writeActivity(d, store.activity),
  ]);
}

async function writeModels(d: Db, models: RickshawModel[]): Promise<void> {
  const c = col(d, 'models');
  if (!models.length) {
    await c.deleteMany({});
    return;
  }
  await c.bulkWrite(
    models.map((m) => ({
      updateOne: { filter: { _id: m.id }, update: { $set: { ...m } }, upsert: true },
    })),
  );
  await c.deleteMany({ _id: { $nin: models.map((m) => m.id) } });
}

async function writeActivity(d: Db, activity: ActivityEntry[]): Promise<void> {
  const c = col(d, 'activity');
  if (!activity.length) {
    await c.deleteMany({});
    return;
  }
  await c.bulkWrite(
    activity.map((a, ord) => ({
      updateOne: { filter: { _id: a.id }, update: { $set: { ...a, ord } }, upsert: true },
    })),
  );
  await c.deleteMany({ _id: { $nin: activity.map((a) => a.id) } });
}

export async function pingStore(): Promise<boolean> {
  try {
    await database().command({ ping: 1 });
    return true;
  } catch {
    return false;
  }
}

export function logActivity(store: AppStore, actor: string, action: string, target: string, detail?: string): void {
  const entry: ActivityEntry = {
    id: `act_${crypto.randomBytes(6).toString('hex')}`,
    at: new Date().toISOString(),
    actor,
    action,
    target,
    detail,
  };
  store.activity = [entry, ...store.activity].slice(0, 60);
}

export function sanitizePublicModel(model: RickshawModel): RickshawModel {
  return {
    ...model,
    internalNotes: '',
  };
}
