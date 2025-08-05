
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/firebase-admin";
import { initializeApp, cert, getApps, getApp } from 'firebase-admin/app';
import { getAuth as getFirebaseAuth } from 'firebase-admin/auth';

export async function POST(request: NextRequest) {
  try {
    // Initialize Firebase Admin if not already initialized
    if (getApps().length === 0) {
      const firebaseConfig = {
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      };

      if (firebaseConfig.projectId && firebaseConfig.privateKey && firebaseConfig.clientEmail) {
        try {
          // Clean up the private key
          let cleanPrivateKey = firebaseConfig.privateKey;
          // Remove surrounding quotes if present
          if (cleanPrivateKey.startsWith('"') && cleanPrivateKey.endsWith('"')) {
            cleanPrivateKey = cleanPrivateKey.slice(1, -1);
          }
          // Convert \\n to actual newlines
          cleanPrivateKey = cleanPrivateKey.replace(/\\n/g, '\n');
          // Ensure the key starts and ends properly
          if (!cleanPrivateKey.includes('-----BEGIN PRIVATE KEY-----')) {
            cleanPrivateKey = `-----BEGIN PRIVATE KEY-----\n${cleanPrivateKey}\n-----END PRIVATE KEY-----`;
          }

          const serviceAccount = {
            projectId: firebaseConfig.projectId,
            privateKey: cleanPrivateKey,
            clientEmail: firebaseConfig.clientEmail,
          };

          initializeApp({
            credential: cert(serviceAccount),
            projectId: firebaseConfig.projectId,
          });
        } catch (error: any) {
          console.error("Firebase Admin SDK initialization failed:", error);
          console.error("Error stack:", error.stack);
          return NextResponse.json({
            error: "Firebase Admin initialization failed",
            details: error.message
          }, { status: 500 });
        }
      } else {
        console.error("Missing Firebase configuration:", {
          projectId: !!firebaseConfig.projectId,
          privateKey: !!firebaseConfig.privateKey,
          clientEmail: !!firebaseConfig.clientEmail
        });
        return NextResponse.json({ error: "Missing Firebase configuration" }, { status: 500 });
      }
    }

    const authorization = request.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Missing or invalid authorization header" }, { status: 401 });
    }

    const idToken = authorization.split("Bearer ")[1];
    if (!idToken) {
      return NextResponse.json({ error: "Missing ID token" }, { status: 401 });
    }

    const auth = getFirebaseAuth();

    try {
      const decodedToken = await auth.verifyIdToken(idToken);

      if (decodedToken) {
        // Generate session cookie with enhanced options
        const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
        const sessionCookie = await auth.createSessionCookie(idToken, {
          expiresIn,
        });

        // Enhanced session cookie options
        const options = {
          name: "__session",
          value: sessionCookie,
          maxAge: expiresIn / 1000, // Convert to seconds
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax' as const,
          path: '/',
        };

        // Create user session data
        const userSession = {
          uid: decodedToken.uid,
          email: decodedToken.email,
          emailVerified: decodedToken.email_verified || false,
          displayName: decodedToken.name || null,
          picture: decodedToken.picture || null,
          providerId: decodedToken.provider_id || 'firebase',
          signInProvider: decodedToken.sign_in_provider || null,
        };

        // Add the cookie to the browser
        const response = NextResponse.json({
          success: true,
          user: userSession
        }, { status: 200 });
        response.cookies.set(options);
        return response;
      }

      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    } catch (error: any) {
      console.error("Token verification failed:", error);
      return NextResponse.json({ error: "Invalid or expired token" }, { status: 401 });
    }
  } catch (error) {
    console.error("Auth sign-in error:", error);
    return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
  }
}
