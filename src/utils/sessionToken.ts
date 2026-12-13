/**
 * @license
 * Akhanei.Com — Signed Phone Session Token & Scrypt PIN Hashing
 * Zero hardcoded secrets: reads env vars or generates & persists a runtime secret inside system_settings.
 */

import crypto from 'crypto';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { systemSettingsTable } from '../db/schema.ts';

const PHONE_TOKEN_PREFIX = 'AKH_PHONE.';
let cachedSecret: string | null = null;

async function getSigningSecret(): Promise<string> {
  if (cachedSecret) return cachedSecret;
  const envSecret = (process.env.SESSION_SECRET || process.env.TUTOR_VAULT_SECRET || '').trim();
  if (envSecret.length >= 16) {
    cachedSecret = envSecret;
    return cachedSecret;
  }
  const [existing] = await db
    .select()
    .from(systemSettingsTable)
    .where(eq(systemSettingsTable.configKey, 'session_hmac_secret'))
    .limit(1);
  const stored = typeof existing?.payload?.secret === 'string' ? existing.payload.secret : '';
  if (stored.length >= 32) {
    cachedSecret = stored;
    return cachedSecret;
  }
  const generated = crypto.randomBytes(32).toString('hex');
  await db
    .insert(systemSettingsTable)
    .values({
      configKey: 'session_hmac_secret',
      payload: { secret: generated, rotatedAt: new Date().toISOString() }
    })
    .onConflictDoNothing();
  const [recheck] = await db
    .select()
    .from(systemSettingsTable)
    .where(eq(systemSettingsTable.configKey, 'session_hmac_secret'))
    .limit(1);
  cachedSecret =
    typeof recheck?.payload?.secret === 'string' && recheck.payload.secret.length >= 32
      ? recheck.payload.secret
      : generated;
  return cachedSecret;
}

export function hashPhonePin(pin: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pin, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPhonePin(pin: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, hexKey] = storedHash.split(':');
  if (!salt || !hexKey) return false;
  try {
    const derived = crypto.scryptSync(pin, salt, 64);
    const storedBuf = Buffer.from(hexKey, 'hex');
    if (derived.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derived, storedBuf);
  } catch {
    return false;
  }
}

export interface PhoneSessionPayload {
  uid: string;
  phone: string;
  iat: number;
  exp: number;
}

export function isPhoneSessionToken(token: string): boolean {
  return token.startsWith(PHONE_TOKEN_PREFIX);
}

export async function signPhoneSessionToken(uid: string, phone: string, ttlDays = 30): Promise<string> {
  const secret = await getSigningSecret();
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: PhoneSessionPayload = {
    uid,
    phone,
    iat: nowSec,
    exp: nowSec + ttlDays * 24 * 60 * 60
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(`${PHONE_TOKEN_PREFIX}${payloadB64}`).digest('base64url');
  return `${PHONE_TOKEN_PREFIX}${payloadB64}.${sig}`;
}

export async function verifyPhoneSessionToken(token: string): Promise<PhoneSessionPayload | null> {
  if (!isPhoneSessionToken(token)) return null;
  const body = token.slice(PHONE_TOKEN_PREFIX.length);
  const parts = body.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return null;
  try {
    const secret = await getSigningSecret();
    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(`${PHONE_TOKEN_PREFIX}${payloadB64}`)
      .digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as PhoneSessionPayload;
    if (!parsed?.uid || !parsed?.phone || !parsed?.exp) return null;
    if (Math.floor(Date.now() / 1000) > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}
