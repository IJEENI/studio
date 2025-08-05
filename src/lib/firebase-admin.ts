
import * as admin from 'firebase-admin';

let app: admin.app.App;

function initializeFirebaseAdmin() {
    if (admin.apps.length > 0) {
        app = admin.app();
        return;
    }

    const firebaseConfig = {
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    };

    if (firebaseConfig.projectId && firebaseConfig.privateKey && firebaseConfig.clientEmail) {
        try {
            app = admin.initializeApp({
                credential: admin.credential.cert(firebaseConfig),
                databaseURL: `https://${firebaseConfig.projectId}.firebaseio.com`,
            });
            console.log("Firebase Admin SDK initialized successfully.");
        } catch (error: any) {
            console.error("Firebase Admin SDK initialization failed", error.message);
            // Set app to null if initialization fails to prevent further errors
            // @ts-ignore
            app = null;
        }
    } else {
        console.warn("Firebase Admin SDK not initialized. Missing environment variables.");
    }
}

// Initialize once when the module is loaded.
initializeFirebaseAdmin();


export function getDb() {
    if (!app) {
        return null;
    }
    return admin.firestore();
}

export function getAuth() {
    if (!app) {
        return null;
    }
    return admin.auth();
}

export function isFirebaseAdminConfigValid(): boolean {
    return !!app;
}

export const db = getDb();
export const auth = getAuth();
