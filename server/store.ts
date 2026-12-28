import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { ActivityEntry, AppStore, RickshawModel } from '../shared/types.js';
import { createSeedStore } from './seed.js';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const STORE_PATH = path.join(DATA_DIR, 'store.json');
const BACKUP_PATH = path.join(DATA_DIR, 'store.bak.json');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

// ponytail: Single-process JSON store with atomic temp-rename and rolling backup; upgrade to SQLite if multi-instance scaling is needed.
let cachedStore: AppStore | null = null;

function ensureDirs() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function readStore(): AppStore {
  ensureDirs();
  if (cachedStore) return cachedStore;
  if (!fs.existsSync(STORE_PATH)) {
    const seed = createSeedStore();
    writeStore(seed);
    return seed;
  }
  const raw = fs.readFileSync(STORE_PATH, 'utf8');
  cachedStore = JSON.parse(raw) as AppStore;
  return cachedStore;
}

export function writeStore(store: AppStore): void {
  ensureDirs();
  const serialized = JSON.stringify(store, null, 2);
  if (fs.existsSync(STORE_PATH)) {
    fs.copyFileSync(STORE_PATH, BACKUP_PATH);
  }
  const tmpPath = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, serialized, 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
  cachedStore = store;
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
