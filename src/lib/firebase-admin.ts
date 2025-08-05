
import * as admin from 'firebase-admin';

// Check if the app is already initialized to prevent re-initialization
if (!admin.apps.length) {
    const firebaseConfig = {
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    };

    try {
        if (firebaseConfig.projectId && firebaseConfig.privateKey && firebaseConfig.clientEmail) {
            admin.initializeApp({
                credential: admin.credential.cert(firebaseConfig),
                databaseURL: `https://${firebaseConfig.projectId}.firebaseio.com`,
            });
            console.log("Firebase Admin SDK initialized successfully.");
        } else {
            console.warn("Firebase Admin SDK not initialized. Missing environment variables.");
        }
    } catch (error) {
        console.error('Firebase admin initialization error', error);
    }
}

const db = admin.apps.length ? admin.firestore() : null;
const auth = admin.apps.length ? admin.auth() : null;

// This function is now exported so it can be used elsewhere.
export function isFirebaseAdminConfigValid(): boolean {
    return admin.apps.length > 0;
}


export { db, auth };
