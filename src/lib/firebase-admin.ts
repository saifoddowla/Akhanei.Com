/**
 * @license
 * Akhanei (এখানেই) — Server-side Firebase Admin Initialization (Static Config Import)
 */

import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import firebaseConfig from '../../firebase-applet-config.json' with { type: 'json' };

if (!getApps().length) {
  initializeApp({
    projectId: firebaseConfig.projectId
  });
}

export const adminAuth = getAuth();
