/**
 * @license
 * Akhanei (এখানেই) — Database User Helpers (Upsert & Safe Error Handling)
 */

import { and, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { users, userRoleAssignments } from './schema.ts';

const MASTER_OWNER_EMAIL = 'saifoddowla@gmail.com';

const ALLOWED_SELF_ROLES = new Set([
  'customer',
  'classified_seller',
  'guardian',
  'tutor',
  'student'
]);

const REQUESTABLE_CAPABILITY_ROLES = new Set([
  'approved_vendor',
  'reseller',
  'advertiser',
  'affiliate_marketer',
  'teacher'
]);

export function sanitizeDbUser<T extends { phonePinHash?: unknown }>(user: T): Omit<T, 'phonePinHash'> {
  const { phonePinHash: _hiddenPinHash, ...safe } = user;
  return safe;
}

export async function getOrCreateUser(
  uid: string,
  email: string,
  name?: string,
  phone?: string,
  requestedRole?: string,
  referredBy?: string
) {
  try {
    const normalizedEmail = (email || '').trim().toLowerCase();
    const isMasterOwner = normalizedEmail === MASTER_OWNER_EMAIL;
    const displayName = (name || normalizedEmail.split('@')[0] || 'এখানেই ব্যবহারকারী').trim();
    const safeRole = isMasterOwner
      ? 'master_super_admin'
      : requestedRole && ALLOWED_SELF_ROLES.has(requestedRole)
      ? requestedRole
      : 'customer';

    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      const updates: Record<string, unknown> = {};
      if (isMasterOwner && existing[0].role !== 'master_super_admin') {
        updates.role = 'master_super_admin';
        updates.roles = ['master_super_admin', 'admin'];
        updates.isKycVerified = true;
      }
      if (phone && !existing[0].phone) {
        updates.phone = phone.trim();
      }
      if (name && existing[0].name !== name.trim() && existing[0].name === normalizedEmail.split('@')[0]) {
        updates.name = name.trim();
      }
      const prevActiveMs = existing[0].lastActiveAt ? new Date(existing[0].lastActiveAt).getTime() : 0;
      if (!prevActiveMs || Date.now() - prevActiveMs > 15 * 60_000) {
        updates.lastActiveAt = new Date();
      }
      if (Object.keys(updates).length > 0) {
        const updated = await db
          .update(users)
          .set(updates)
          .where(eq(users.uid, uid))
          .returning();
        return sanitizeDbUser(updated[0]);
      }
      return sanitizeDbUser(existing[0]);
    }

    let validReferredBy: string | null = null;
    const cleanRef = (referredBy || '').trim();
    if (cleanRef && !isMasterOwner) {
      const [referrer] = await db
        .select({ uid: users.uid, referralCode: users.referralCode })
        .from(users)
        .where(eq(users.referralCode, cleanRef))
        .limit(1);
      if (referrer && referrer.uid !== uid) {
        validReferredBy = referrer.referralCode;
      }
    }

    const result = await db
      .insert(users)
      .values({
        uid,
        name: displayName,
        email: normalizedEmail || `${uid}@akhanei.com`,
        phone: (phone || '').trim(),
        role: safeRole,
        roles: isMasterOwner ? ['master_super_admin', 'admin'] : [safeRole],
        walletBalancePaisa: 0,
        isKycVerified: isMasterOwner,
        vendorStatus: requestedRole === 'approved_vendor' ? 'pending' : null,
        referralCode: `AKH-${uid.slice(0, 6).toUpperCase()}`,
        referredBy: validReferredBy,
        accountStatus: 'active',
        lastActiveAt: new Date()
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail || `${uid}@akhanei.com`,
          name: displayName
        }
      })
      .returning();

    const createdUser = result[0];

    if (!isMasterOwner && requestedRole && REQUESTABLE_CAPABILITY_ROLES.has(requestedRole)) {
      const existingReq = await db
        .select()
        .from(userRoleAssignments)
        .where(and(eq(userRoleAssignments.uid, uid), eq(userRoleAssignments.role, requestedRole)))
        .limit(1);
      if (existingReq.length === 0) {
        await db
          .insert(userRoleAssignments)
          .values({
            externalId: `ura_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            uid,
            role: requestedRole,
            sectionScope: 'capability',
            status: 'pending',
            requestedNote: 'নিবন্ধনের সময় সক্ষমতা/পোর্টাল অনুমোদনের আবেদন'
          })
          .onConflictDoNothing();
      }
    }

    return sanitizeDbUser(createdUser);
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Failed to synchronize user profile.', { cause: error });
  }
}

export async function getUserByUid(uid: string) {
  try {
    const rows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    return rows[0] ? sanitizeDbUser(rows[0]) : null;
  } catch (error) {
    console.error('Database query failed in getUserByUid:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getAllUsers() {
  try {
    const rows = await db.select().from(users);
    return rows.map(sanitizeDbUser);
  } catch (error) {
    console.error('Database query failed in getAllUsers:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}
