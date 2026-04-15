import { getApps, initializeApp, cert, applicationDefault } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";


const app =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp(
        process.env.FIREBASE_PROJECT_ID
          ? {
              credential: applicationDefault(),
              projectId: process.env.FIREBASE_PROJECT_ID,
            }
          : undefined
      );

export const adminDb = getFirestore(app);
export const adminAuth = getAuth(app);