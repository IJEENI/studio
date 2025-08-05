import * as admin from 'firebase-admin';

const firebaseConfig = {
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    privateKey: process.env.NEXT_PUBLIC_FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    clientEmail: process.env.NEXT_PUBLIC_FIREBASE_CLIENT_EMAIL,
};

let db: admin.firestore.Firestore;
let auth: admin.auth.Auth;

// Function to initialize Firebase Admin SDK
const initializeFirebaseAdmin = () => {
  try {
    if (firebaseConfig.projectId && firebaseConfig.privateKey && firebaseConfig.clientEmail) {
        admin.initializeApp({
 credential: admin.credential.cert(firebaseConfig),
 databaseURL: `https://${firebaseConfig.projectId}.firebaseio.com`,
        });
        db = admin.firestore();
        auth = admin.auth();
        console.log("Firebase Admin SDK initialized successfully.");
    } else {
        console.warn("Firebase Admin SDK not initialized. Missing environment variables (FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, FIREBASE_CLIENT_EMAIL). Using mock services.");
        initializeMockFirebase();
    }
  } catch (error) {
    console.error('Firebase admin initialization error', error);
    console.warn("Using mock Firebase services due to initialization error.");
    initializeMockFirebase();
  }
};

// Function to initialize mock Firebase services
const initializeMockFirebase = () => {
    const mockDb = {
        collection: (collectionPath: string) => ({
            doc: (docPath: string) => ({
                get: () => Promise.resolve({ exists: false, data: () => null }),
                set: () => Promise.resolve(),
                update: () => Promise.resolve(),
                delete: () => Promise.resolve(),
                collection: (subCollectionPath: string) => ({
                    get: () => Promise.resolve({ empty: true, docs: [] }),
                    orderBy: () => ({
                        get: () => Promise.resolve({ empty: true, docs: [] }),
                    }),
                    doc: () => ({
                        get: () => Promise.resolve({ exists: false, data: () => null }),
                    }),
                }),
            }),
            where: () => ({
                get: () => Promise.resolve({ empty: true, docs: [] }),
            }),
            get: () => Promise.resolve({ empty: true, docs: [] }),
            add: () => Promise.resolve({ id: 'mock-id' }),
            orderBy: () => ({
                get: () => Promise.resolve({ empty: true, docs: [] }),
            }),
        }),
        runTransaction: (updateFunction: (transaction: any) => Promise<any>) => {
             console.warn("Firebase is not configured, transaction is not running.");
             return Promise.resolve();
        },
    };
    const mockAuth = {
        verifyIdToken: () => Promise.reject("Firebase not configured"),
        createSessionCookie: () => Promise.reject("Firebase not configured"),
        verifySessionCookie: () => Promise.reject("Firebase not configured"),
    };
    // Cast to unknown first, then to the desired type
    db = mockDb as unknown as admin.firestore.Firestore;
    auth = mockAuth as unknown as admin.auth.Auth;
    console.warn("Using mock Firebase services. Connect to Firebase for full functionality.");
};

// Initialize Firebase Admin SDK when the module is loaded
if (!admin.apps.length) {
  initializeFirebaseAdmin();
} else {
  // If already initialized (e.g., in a development environment with hot-reloading)
    db = admin.firestore();
    auth = admin.auth();
  console.log("Firebase Admin SDK already initialized.");
}


export { db, auth };