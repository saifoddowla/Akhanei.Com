/**
 * @license
 * Akhanei (এখানেই) — Server-Side Dual Authentication (Firebase ID Token + Signed Phone Session) & RBAC Middleware
 */

import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { getOrCreateUser, getUserByUid } from '../db/users.ts';
import { isPhoneSessionToken, verifyPhoneSessionToken } from '../utils/sessionToken.ts';

export interface AuthenticatedDbUser {
  id: number;
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  roles: string[];
  accountStatus?: string;
  walletBalancePaisa: number;
  isKycVerified: boolean;
  referralCode: string;
  lastDivision?: string | null;
  lastDistrict?: string | null;
  lastArea?: string | null;
  lastIpRegion?: string | null;
  lastLocationSource?: string | null;
  locationConsentGranted?: boolean;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: AuthenticatedDbUser;
  authMethod?: 'firebase' | 'phone_session';
}

const PRIVILEGED_ROLES = new Set([
  'master_super_admin',
  'super_admin',
  'admin',
  'operations_manager',
  'finance_manager',
  'advertisement_manager',
  'kyc_verification_officer',
  'content_moderator',
  'section_admin_tutor',
  'vendor_manager',
  'customer_support',
  'editor',
  'content_manager',
  'analyst'
]);

async function authenticateBearerToken(token: string): Promise<{
  dbUser: AuthenticatedDbUser;
  firebaseToken?: DecodedIdToken;
  authMethod: 'firebase' | 'phone_session';
} | null> {
  if (isPhoneSessionToken(token)) {
    const payload = await verifyPhoneSessionToken(token);
    if (!payload) return null;
    const dbUser = await getUserByUid(payload.uid);
    if (!dbUser) return null;
    // Security rule: phone-only sessions cannot impersonate staff/admin accounts
    const normalizedEmail = (dbUser.email || '').trim().toLowerCase();
    if (PRIVILEGED_ROLES.has(dbUser.role) || normalizedEmail === 'saifoddowla@gmail.com') {
      return null;
    }
    return { dbUser, authMethod: 'phone_session' };
  }

  const decodedToken = await adminAuth.verifyIdToken(token);
  const dbUser = await getOrCreateUser(
    decodedToken.uid,
    decodedToken.email || '',
    decodedToken.name || undefined
  );
  return { dbUser, firebaseToken: decodedToken, authMethod: 'firebase' };
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'অননুমোদিত প্রবেশ: টোকেন পাওয়া যায়নি।' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const verified = await authenticateBearerToken(token);
    if (!verified) {
      return res.status(401).json({ error: 'অননুমোদিত প্রবেশ: টোকেন সঠিক নয় বা মেয়াদ শেষ।' });
    }
    const { dbUser, firebaseToken, authMethod } = verified;
    const normalizedEmail = (dbUser.email || '').trim().toLowerCase();
    const isMasterOwner = dbUser.role === 'master_super_admin' || normalizedEmail === 'saifoddowla@gmail.com';
    if (!isMasterOwner && (dbUser.accountStatus === 'suspended' || dbUser.accountStatus === 'deactivated')) {
      return res.status(403).json({
        error: 'আপনার অ্যাকাউন্টটি প্রশাসনিকভাবে স্থগিত বা নিষ্ক্রিয় করা হয়েছে।'
      });
    }
    req.user = firebaseToken;
    req.dbUser = dbUser;
    req.authMethod = authMethod;
    next();
  } catch (error) {
    console.error('Error verifying auth token:', error);
    return res.status(401).json({ error: 'অননুমোদিত প্রবেশ: টোকেন সঠিক নয় বা মেয়াদ শেষ।' });
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.split('Bearer ')[1];
  try {
    const verified = await authenticateBearerToken(token);
    if (verified) {
      req.user = verified.firebaseToken;
      req.dbUser = verified.dbUser;
      req.authMethod = verified.authMethod;
    }
  } catch {
    // Guests proceed cleanly without token
  }
  next();
};

export const hasAnyRole = (dbUser: AuthenticatedDbUser | undefined, allowedRoles: string[]): boolean => {
  if (!dbUser) return false;
  const userRoles = new Set<string>([dbUser.role, ...(dbUser.roles || [])]);
  return allowedRoles.some(r => userRoles.has(r));
};

export const requireRole = (allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.dbUser) {
      return res.status(401).json({ error: 'অননুমোদিত প্রবেশ: লগইন আবশ্যক।' });
    }
    if (!hasAnyRole(req.dbUser, allowedRoles)) {
      return res.status(403).json({ error: 'প্রবেশাধিকার সংরক্ষিত: আপনার পর্যাপ্ত অনুমতি নেই।' });
    }
    next();
  };
};

export const requireMasterRoot = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.dbUser) {
    return res.status(401).json({ error: 'অননুমোদিত প্রবেশ: লগইন আবশ্যক।' });
  }
  const normalizedEmail = (req.dbUser.email || '').trim().toLowerCase();
  if (!hasAnyRole(req.dbUser, ['master_super_admin']) && normalizedEmail !== 'saifoddowla@gmail.com') {
    return res.status(403).json({ error: 'শুধুমাত্র মাস্টার সুপার অ্যাডমিন (/master-root) এই সেকশনে প্রবেশ করতে পারবেন।' });
  }
  next();
};
