import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import type { AdminUser } from '../shared/types.js';

export const SESSION_COOKIE = 'clause_admin_session';
const SECRET_PATH = path.resolve(process.cwd(), 'data/.session-secret');
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  if (process.env.CLAUSE_SESSION_SECRET) return process.env.CLAUSE_SESSION_SECRET;
  fs.mkdirSync(path.dirname(SECRET_PATH), { recursive: true });
  if (fs.existsSync(SECRET_PATH)) {
    return fs.readFileSync(SECRET_PATH, 'utf8').trim();
  }
  const secret = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(SECRET_PATH, secret, { mode: 0o600 });
  return secret;
}

const SECRET = getSessionSecret();

export function verifyPassword(password: string, hashHex: string, saltHex: string): boolean {
  const computed = crypto.scryptSync(password, saltHex, 64);
  const expected = Buffer.from(hashHex, 'hex');
  if (computed.length !== expected.length) return false;
  return crypto.timingSafeEqual(computed, expected);
}

export function signSessionToken(user: AdminUser): string {
  const payload = Buffer.from(
    JSON.stringify({ email: user.email, name: user.name, exp: Date.now() + SESSION_TTL_MS })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): AdminUser | null {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.email !== 'string' || typeof parsed.exp !== 'number') return null;
    if (Date.now() > parsed.exp) return null;
    return { email: parsed.email, name: String(parsed.name || parsed.email) };
  } catch {
    return null;
  }
}

export function getAdminFromRequest(req: Request): AdminUser | null {
  const token = req.cookies?.[SESSION_COOKIE];
  return verifySessionToken(token);
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = getAdminFromRequest(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required. Please sign in to the dealer admin portal.' });
    return;
  }
  (req as Request & { adminUser?: AdminUser }).adminUser = user;
  next();
}
