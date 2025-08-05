
import { getAuth, isFirebaseAdminConfigValid } from '@/lib/firebase-admin';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

export interface SessionUser {
    uid: string;
    email: string | null;
    emailVerified: boolean;
    displayName: string | null;
    picture?: string | null;
    providerId: string;
    signInProvider: string | null;
    claims: {
        [key: string]: any;
    };
}

export async function getSession(req?: NextRequest): Promise<SessionUser | null> {
    if (!isFirebaseAdminConfigValid()) {
        console.error('Firebase Admin not initialized');
        return null;
    }

    const auth = getAuth();
    if (!auth) {
        console.error('Firebase Auth not available');
        return null;
    }

    const cookieStore = cookies();
    const sessionCookie = (await cookieStore).get('__session')?.value || '';
    if (!sessionCookie) {
        return null;
    }

    try {
        const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);

        // Return a more structured session object
        return {
            uid: decodedClaims.uid,
            email: decodedClaims.email || null,
            emailVerified: decodedClaims.email_verified || false,
            displayName: decodedClaims.name || null,
            picture: decodedClaims.picture || null,
            providerId: decodedClaims.provider_id || 'firebase',
            signInProvider: decodedClaims.sign_in_provider || null,
            claims: decodedClaims
        };
    } catch (error) {
        // Session cookie is invalid or expired.
        return null;
    }
}

export async function validateSession(session: SessionUser | null): Promise<boolean> {
    if (!session) {
        return false;
    }

    // Check if session has required fields
    if (!session.uid || !session.email) {
        return false;
    }

    // Check if email is verified (optional, depending on your requirements)
    // if (!session.emailVerified) {
    //     return false;
    // }

    return true;
}

export async function refreshSession(): Promise<SessionUser | null> {
    // This could be enhanced to refresh the session token
    // For now, we'll just return the current session
    return await getSession();
}

export function isSessionExpired(session: SessionUser | null): boolean {
    if (!session) {
        return true;
    }

    // Check if the session has expired based on Firebase claims
    const now = Math.floor(Date.now() / 1000);
    const authTime = session.claims.auth_time || 0;
    const sessionDuration = 60 * 60 * 24 * 5; // 5 days in seconds

    return (now - authTime) > sessionDuration;
}
