import './env.js';
import express from 'express';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { z } from 'zod';
import {
  SESSION_COOKIE,
  getAdminFromRequest,
  requireAdmin,
  signSessionToken,
  verifyPassword,
} from './auth.js';
import {
  UPLOADS_DIR,
  initStore,
  logActivity,
  pingStore,
  readStore,
  sanitizePublicModel,
  writeStore,
} from './store.js';
import type { AdminUser, MediaAsset, RickshawModel } from '../shared/types.js';
import { slugifyCode } from '../shared/format.js';

const PORT = Number(process.env.PORT || 4000);
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// Basic security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// ponytail: Simple in-memory login throttle per IP; adequate for single-node dealer admin desk.
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const slot = loginAttempts.get(ip);
  if (!slot || now > slot.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  slot.count += 1;
  return slot.count <= 12;
}

const imageSchema = z.object({
  id: z.string().min(1).max(80),
  url: z
    .string()
    .min(1)
    .max(500)
    .refine(
      (u) => u.startsWith('/') || u.startsWith('https://') || u.startsWith('http://'),
      'Image URL must be a local path or http(s) URL'
    ),
  alt: z.string().max(240),
  viewLabel: z.string().max(60),
  provisional: z.boolean().optional(),
});

const specsSchema = z.object({
  batteryType: z.string().max(120),
  batteryCapacity: z.string().max(120),
  rangeKm: z.string().max(120),
  chargingTimeHours: z.string().max(120),
  motorPowerW: z.string().max(120),
  seats: z.string().max(120),
  payloadKg: z.string().max(120),
  maxSpeedKmh: z.string().max(120),
  colours: z.string().max(160),
  warranty: z.string().max(160),
});

const modelInputSchema = z
  .object({
    code: z.string().trim().min(1, 'Model code is required').max(40),
    name: z.string().trim().min(1, 'Model name is required').max(80),
    category: z.string().trim().min(1).max(40).default('E-Rickshaw'),
    finish: z.string().trim().max(120).default(''),
    status: z.enum(['published', 'hold', 'draft']).default('draft'),
    sortOrder: z.number().int().min(1).max(999).optional(),
    priceMin: z.number().nonnegative().nullable(),
    priceMax: z.number().nonnegative().nullable(),
    priceNote: z.string().max(240).default(''),
    shortDescription: z.string().max(240).default(''),
    description: z.string().max(2000).default(''),
    images: z.array(imageSchema).max(12).default([]),
    specs: specsSchema,
    internalNotes: z.string().max(1000).default(''),
  })
  .refine(
    (d) => d.priceMin === null || d.priceMax === null || d.priceMax >= d.priceMin,
    { message: 'Maximum price must be greater than or equal to minimum price', path: ['priceMax'] }
  );

const settingsSchema = z.object({
  companyName: z.string().trim().min(1).max(100),
  shortName: z.string().trim().min(1).max(40),
  tagline: z.string().max(140),
  heroHeadline: z.string().trim().min(1).max(100),
  heroSupportingLine: z.string().max(120),
  heroDescription: z.string().max(500),
  featuredModelId: z.string().max(80),
  aboutHeading: z.string().max(140),
  aboutBody: z.string().max(2000),
  aboutHighlights: z.array(z.string().max(220)).max(6),
  phoneDisplay: z.string().trim().min(5).max(40),
  phoneHref: z.string().trim().min(5).max(30),
  whatsappDigits: z.string().trim().min(7).max(20),
  email: z.string().max(120).refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Invalid email address'),
  addressLine: z.string().max(200),
  areaLabel: z.string().max(160),
  workingHours: z.string().max(160),
  directionsVerified: z.boolean(),
  directionsUrl: z
    .string()
    .max(2000)
    .refine(
      (v) =>
        !v ||
        v.startsWith('https://') ||
        v.startsWith('http://') ||
        /<iframe[^>]*\ssrc=["']https?:\/\/[^"']+["']/i.test(v),
      'Paste a Google Maps URL or iframe embed code.',
    ),
  mapNote: z.string().max(400),
});

function safeResolve(baseDir: string, ...segments: string[]): string | null {
  const resolved = path.resolve(baseDir, ...segments);
  if (!resolved.startsWith(baseDir + path.sep)) return null;
  return resolved;
}

// Validate image magic bytes (PNG, JPEG, WEBP)
function isValidImageSignature(buf: Buffer): boolean {
  if (buf.length < 12) return false;
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isWebp =
    buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
  return isPng || isJpeg || isWebp;
}

const uploadStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ['.png', '.jpg', '.jpeg', '.webp'].includes(ext) ? ext : '.webp';
    cb(null, `upload-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${safeExt}`);
  },
});

const upload = multer({
  storage: uploadStorage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = ['image/png', 'image/jpeg', 'image/webp'].includes(file.mimetype);
    cb(ok ? null : new Error('Only PNG, JPEG, or WEBP images are allowed.') as unknown as null, ok);
  },
});

// ---- Public API ----

app.get('/api/health', async (_req, res) => {
  res.json({ ok: true, db: (await pingStore()) ? 'connected' : 'disconnected', time: new Date().toISOString() });
});

app.get('/api/bootstrap', async (_req, res) => {
  const store = await readStore();
  const models = store.models
    .filter((m) => m.status === 'published')
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(sanitizePublicModel);
  res.json({ settings: store.settings, models });
});

app.get('/api/models/:id', async (req, res) => {
  const store = await readStore();
  const model = store.models.find(
    (m) => (m.id === req.params.id || slugifyCode(m.code) === req.params.id.toLowerCase()) && m.status === 'published'
  );
  if (!model) {
    res.status(404).json({ error: 'Model not found.' });
    return;
  }
  res.json({ model: sanitizePublicModel(model), settings: store.settings });
});

// Serve hold-folder media ONLY if authenticated as admin OR currently attached to a published model.
app.get('/media/hold/:folder/:file', async (req, res) => {
  const store = await readStore();
  const relUrl = `/media/hold/${req.params.folder}/${req.params.file}`;
  const isPubliclyUsed = store.models.some(
    (m) => m.status === 'published' && m.images.some((img) => img.url === relUrl)
  );
  if (!isPubliclyUsed && !getAdminFromRequest(req)) {
    res.status(401).json({ error: 'This held media asset requires admin authentication.' });
    return;
  }
  const target = safeResolve(UPLOADS_DIR, req.params.folder, req.params.file);
  if (!target || !fs.existsSync(target)) {
    res.status(404).end();
    return;
  }
  res.sendFile(target);
});

// Serve admin-uploaded images from data/uploads/
app.get('/uploads/:file', (req, res) => {
  const target = safeResolve(UPLOADS_DIR, req.params.file);
  if (!target || !fs.existsSync(target)) {
    res.status(404).end();
    return;
  }
  res.sendFile(target);
});

// ---- Auth API ----

app.post('/api/auth/login', async (req, res) => {
  if (!checkRateLimit(req.ip || 'local')) {
    res.status(429).json({ error: 'Too many sign-in attempts. Please wait a minute and try again.' });
    return;
  }
  const parsed = z
    .object({ email: z.string().email(), password: z.string().min(1) })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Enter a valid email address and password.' });
    return;
  }
  const store = await readStore();
  const emailMatches = parsed.data.email.trim().toLowerCase() === store.admin.email.toLowerCase();
  const ok =
    emailMatches &&
    verifyPassword(parsed.data.password, store.admin.passwordHash, store.admin.passwordSalt);
  if (!ok) {
    res.status(401).json({ error: 'Incorrect email or password.' });
    return;
  }
  const user: AdminUser = { email: store.admin.email, name: store.admin.name };
  const token = signSessionToken(user);
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: req.secure,
    maxAge: 1000 * 60 * 60 * 24 * 7,
    path: '/',
  });
  res.json({ user });
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie(SESSION_COOKIE, { path: '/' });
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  const user = getAdminFromRequest(req);
  res.json({ user });
});

// ---- Admin API ----

app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
  const store = await readStore();
  const models = [...store.models].sort((a, b) => a.sortOrder - b.sortOrder);
  const published = models.filter((m) => m.status === 'published');
  const hold = models.filter((m) => m.status === 'hold');
  const draft = models.filter((m) => m.status === 'draft');
  const missingPhotos = published.filter((m) => m.images.length === 0);
  const specsPending = models.filter(
    (m) =>
      !m.specs.batteryType &&
      !m.specs.batteryCapacity &&
      !m.specs.rangeKm &&
      !m.specs.motorPowerW &&
      !m.specs.seats
  );
  res.json({
    models,
    settings: store.settings,
    activity: store.activity.slice(0, 30),
    stats: {
      total: models.length,
      published: published.length,
      hold: hold.length,
      draft: draft.length,
      missingPhotos: missingPhotos.length,
      specsPending: specsPending.length,
    },
  });
});

app.post('/api/admin/models', requireAdmin, async (req, res) => {
  const parsed = modelInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid model data.' });
    return;
  }
  const store = await readStore();
  const user = (req as express.Request & { adminUser: AdminUser }).adminUser;
  const maxOrder = store.models.reduce((acc, m) => Math.max(acc, m.sortOrder), 0);
  const idSlug = slugifyCode(parsed.data.code) || 'model';
  const uniqueSuffix = crypto.randomBytes(3).toString('hex');
  const now = new Date().toISOString();

  const created: RickshawModel = {
    id: `mdl_${idSlug}_${uniqueSuffix}`,
    ...parsed.data,
    sortOrder: parsed.data.sortOrder ?? maxOrder + 1,
    updatedAt: now,
  };
  store.models.push(created);
  logActivity(store, user.name, 'Created model', created.code, `Status: ${created.status}`);
  await writeStore(store);
  res.status(201).json({ model: created });
});

app.put('/api/admin/models/:id', requireAdmin, async (req, res) => {
  const parsed = modelInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid model data.' });
    return;
  }
  const store = await readStore();
  const idx = store.models.findIndex((m) => m.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Model record not found.' });
    return;
  }
  const user = (req as express.Request & { adminUser: AdminUser }).adminUser;
  const existing = store.models[idx];
  const updated: RickshawModel = {
    ...existing,
    ...parsed.data,
    id: existing.id, // preserve immutable internal record ID
    sortOrder: parsed.data.sortOrder ?? existing.sortOrder,
    updatedAt: new Date().toISOString(),
  };
  store.models[idx] = updated;
  logActivity(
    store,
    user.name,
    'Updated model',
    updated.code,
    `${updated.status} · ${updated.images.length} photo(s)`
  );
  await writeStore(store);
  res.json({ model: updated });
});

app.post('/api/admin/models/reorder', requireAdmin, async (req, res) => {
  const parsed = z.object({ ids: z.array(z.string()).min(1) }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Provide ordered model IDs.' });
    return;
  }
  const store = await readStore();
  const user = (req as express.Request & { adminUser: AdminUser }).adminUser;
  const map = new Map(store.models.map((m) => [m.id, m]));
  let order = 1;
  for (const id of parsed.data.ids) {
    const m = map.get(id);
    if (m) {
      m.sortOrder = order++;
      m.updatedAt = new Date().toISOString();
    }
  }
  for (const m of store.models) {
    if (!parsed.data.ids.includes(m.id)) {
      m.sortOrder = order++;
    }
  }
  logActivity(store, user.name, 'Reordered catalogue', `${store.models.length} models`);
  await writeStore(store);
  res.json({ models: [...store.models].sort((a, b) => a.sortOrder - b.sortOrder) });
});

app.delete('/api/admin/models/:id', requireAdmin, async (req, res) => {
  const store = await readStore();
  const idx = store.models.findIndex((m) => m.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Model record not found.' });
    return;
  }
  const user = (req as express.Request & { adminUser: AdminUser }).adminUser;
  const [removed] = store.models.splice(idx, 1);
  if (store.settings.featuredModelId === removed.id) {
    const fallback = store.models.find((m) => m.status === 'published');
    store.settings.featuredModelId = fallback?.id || '';
  }
  logActivity(store, user.name, 'Deleted model', removed.code);
  await writeStore(store);
  res.json({ ok: true });
});

app.post('/api/admin/upload', requireAdmin, async (req, res) => {
  try {
    await new Promise<void>((resolve, reject) => {
      upload.single('image')(req, res, (err) => (err ? reject(err) : resolve()));
    });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message || 'Image upload failed.' });
    return;
  }
  if (!req.file) {
    res.status(400).json({ error: 'Choose a PNG, JPEG, or WEBP image file.' });
    return;
  }
  const header = Buffer.alloc(16);
  const fd = fs.openSync(req.file.path, 'r');
  fs.readSync(fd, header, 0, 16, 0);
  fs.closeSync(fd);
  if (!isValidImageSignature(header)) {
    fs.unlinkSync(req.file.path);
    res.status(400).json({ error: 'File contents do not match a valid PNG, JPEG, or WEBP image.' });
    return;
  }
  const store = await readStore();
  const user = (req as express.Request & { adminUser: AdminUser }).adminUser;
  const url = `/uploads/${req.file.filename}`;
  logActivity(store, user.name, 'Uploaded image', req.file.originalname);
  await writeStore(store);
  res.status(201).json({
    id: `img_${crypto.randomBytes(4).toString('hex')}`,
    url,
    filename: req.file.filename,
  });
});

app.get('/api/admin/media', requireAdmin, async (_req, res) => {
  const store = await readStore();
  const usage = new Map<string, string[]>();
  for (const m of store.models) {
    for (const img of m.images) {
      const list = usage.get(img.url) ?? [];
      list.push(m.code);
      usage.set(img.url, list);
    }
  }

  const assets: MediaAsset[] = [];

  // Candidate public model images
  const publicModelsRoot = path.resolve(process.cwd(), 'public/images/models');
  if (fs.existsSync(publicModelsRoot)) {
    for (const group of fs.readdirSync(publicModelsRoot).sort()) {
      const dir = path.join(publicModelsRoot, group);
      if (!fs.statSync(dir).isDirectory()) continue;
      for (const file of fs.readdirSync(dir).sort()) {
        if (!/\.(webp|png|jpe?g)$/i.test(file)) continue;
        const url = `/images/models/${group}/${file}`;
        assets.push({
          id: `pub_${group}_${file}`,
          url,
          filename: file,
          group: group.toUpperCase() + ' (Catalogue)',
          alt: `${group.toUpperCase()} — ${file}`,
          public: true,
          usedBy: usage.get(url) ?? [],
        });
      }
    }
  }

  // Hold BL 642 YAARI images
  const holdDir = path.join(UPLOADS_DIR, 'hold-bl642-yaari');
  if (fs.existsSync(holdDir)) {
    for (const file of fs.readdirSync(holdDir).sort()) {
      if (!/\.(webp|png|jpe?g)$/i.test(file)) continue;
      const url = `/media/hold/hold-bl642-yaari/${file}`;
      assets.push({
        id: `hold_${file}`,
        url,
        filename: file,
        group: 'E · HOLD (BL 642 YAARI)',
        alt: `BL 642 YAARI — ${file}`,
        public: false,
        usedBy: usage.get(url) ?? [],
      });
    }
  }

  // Admin uploaded images
  if (fs.existsSync(UPLOADS_DIR)) {
    for (const file of fs.readdirSync(UPLOADS_DIR).sort()) {
      if (!file.startsWith('upload-')) continue;
      const url = `/uploads/${file}`;
      assets.push({
        id: `upl_${file}`,
        url,
        filename: file,
        group: 'Uploaded by Dealer',
        alt: file,
        public: true,
        usedBy: usage.get(url) ?? [],
      });
    }
  }

  res.json({ assets });
});

app.delete('/api/admin/media', requireAdmin, async (req, res) => {
  const parsed = z.object({ url: z.string().min(1).max(500) }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Image URL is required.' });
    return;
  }
  const url = parsed.data.url;
  const publicModelsRoot = path.resolve(process.cwd(), 'public/images/models');
  let target: string | null = null;
  if (url.startsWith('/images/models/')) {
    target = safeResolve(publicModelsRoot, url.slice('/images/models/'.length));
  } else if (url.startsWith('/media/hold/')) {
    target = safeResolve(UPLOADS_DIR, url.slice('/media/hold/'.length));
  } else if (url.startsWith('/uploads/')) {
    target = safeResolve(UPLOADS_DIR, url.slice('/uploads/'.length));
  }
  if (!target || !/\.(webp|png|jpe?g)$/i.test(target) || !fs.existsSync(target) || !fs.statSync(target).isFile()) {
    res.status(404).json({ error: 'Image not found.' });
    return;
  }
  const store = await readStore();
  const usedBy = store.models.filter((m) => m.images.some((img) => img.url === url)).map((m) => m.code);
  if (usedBy.length) {
    res.status(409).json({ error: `Image is in use by ${usedBy.join(', ')}. Remove it from the model first.` });
    return;
  }
  fs.unlinkSync(target);
  const user = (req as express.Request & { adminUser: AdminUser }).adminUser;
  logActivity(store, user.name, 'Deleted image', path.basename(target));
  await writeStore(store);
  res.json({ ok: true });
});

app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  const parsed = settingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid business settings.' });
    return;
  }
  const store = await readStore();
  const user = (req as express.Request & { adminUser: AdminUser }).adminUser;
  const iframeSrc = parsed.data.directionsUrl.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i)?.[1];
  store.settings = {
    ...parsed.data,
    directionsUrl: (iframeSrc ?? parsed.data.directionsUrl).trim(),
    updatedAt: new Date().toISOString(),
  };
  logActivity(store, user.name, 'Updated business settings', store.settings.companyName);
  await writeStore(store);
  res.json({ settings: store.settings });
});

// ---- Production Static Serving ----
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/')) {
      next();
      return;
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// Initialize store on boot
const initial = await initStore();
app.listen(PORT, () => {
  console.log(`CLAUSE API server running on http://localhost:${PORT}`);
  console.log(`Dealer admin login: ${initial.admin.email}`);
});
