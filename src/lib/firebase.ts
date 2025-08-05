
import { initializeApp, getApps, getApp, type FirebaseOptions } from "firebase/app";

const firebaseConfig: FirebaseOptions = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Function to check if all required firebase config values are present
function isFirebaseConfigValid(config: FirebaseOptions): boolean {
    return Object.values(config).every(value => !!value);
}

// Initialize Firebase
let app;
if (typeof window !== 'undefined') { // Ensure this only runs on the client
    if (!getApps().length) {
        if (isFirebaseConfigValid(firebaseConfig)) {
            app = initializeApp(firebaseConfig);
        } else {
            console.error("Firebase configuration is missing or incomplete. Please check your .env file.");
        }
    } else {
        app = getApp();
    }
}


export { app };

