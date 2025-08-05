
import { initializeApp, getApps, getApp, type FirebaseOptions, type FirebaseApp } from "firebase/app";

const firebaseConfig: FirebaseOptions = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// This function is now exported so it can be used elsewhere.
export function isFirebaseConfigValid(): boolean {
    return Object.values(firebaseConfig).every(value => !!value);
}

// Initialize Firebase
let app: FirebaseApp | undefined;
if (typeof window !== 'undefined') { // Ensure this only runs on the client
    try {
        if (!getApps().length) {
            if (isFirebaseConfigValid()) {
                app = initializeApp(firebaseConfig);
            } else {
                console.warn('Firebase configuration is invalid');
            }
        } else {
            app = getApp();
        }
    } catch (error) {
        console.error('Error initializing Firebase:', error);
    }
}

export { app };
