import * as admin from 'firebase-admin';

const firebaseConfig = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
};

if (!admin.apps.length) {
  try {
    if (firebaseConfig.projectId && firebaseConfig.privateKey && firebaseConfig.clientEmail) {
        admin.initializeApp({
          credential: admin.credential.cert(firebaseConfig),
          databaseURL: `https://${firebaseConfig.projectId}.firebaseio.com`,
        });
    } else {
        console.warn("Firebase Admin SDK not initialized. Missing environment variables (FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, FIREBASE_CLIENT_EMAIL). Some server-side functionality will be disabled.");
    }
  } catch (error) {
    console.error('Firebase admin initialization error', error);
  }
}

let db: admin.firestore.Firestore;
let auth: admin.auth.Auth;

if (admin.apps.length > 0) {
    db = admin.firestore();
    auth = admin.auth();
} else {
    // Provide mock instances to prevent runtime errors in development if firebase is not configured
    // This allows the application to run without a Firebase connection.
    console.warn("Using mock Firebase services. Connect to Firebase for full functionality.");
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
    db = mockDb as unknown as admin.firestore.Firestore;
    auth = mockAuth as admin.auth.Auth;
}


export { db, auth };