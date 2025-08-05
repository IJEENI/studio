
import { initializeApp, getApps, getApp, cert } from 'firebase-admin/app';
import { getAuth as getFirebaseAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

let app: any;

function initializeFirebaseAdmin() {
    if (getApps().length > 0) {
        app = getApp();
        return;
    }

    const firebaseConfig = {
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    };



    if (firebaseConfig.projectId && firebaseConfig.privateKey && firebaseConfig.clientEmail) {
        try {
            // Clean up the private key - remove any extra quotes or formatting
            let cleanPrivateKey = firebaseConfig.privateKey;
            if (cleanPrivateKey.startsWith('"') && cleanPrivateKey.endsWith('"')) {
                cleanPrivateKey = cleanPrivateKey.slice(1, -1);
            }

            const serviceAccount = {
                projectId: firebaseConfig.projectId,
                privateKey: cleanPrivateKey,
                clientEmail: firebaseConfig.clientEmail,
            };

            app = initializeApp({
                credential: cert(serviceAccount),
            });
        } catch (error: any) {
            console.error("Firebase Admin SDK initialization failed", error.message);
            console.error("Error details:", error);
            // Set app to null if initialization fails to prevent further errors
            // @ts-ignore
            app = null;
        }
    } else {
        console.warn("Firebase Admin SDK not initialized. Missing environment variables.");
        console.warn("Required: FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, FIREBASE_CLIENT_EMAIL");
    }
}

// Initialize once when the module is loaded.
initializeFirebaseAdmin();


export function getDb() {
    if (!app) {
        return null;
    }
    return getFirestore();
}

export function getAuth() {
    if (!app) {
        return null;
    }
    return getFirebaseAuth();
}

export function isFirebaseAdminConfigValid(): boolean {
    return !!app;
}
