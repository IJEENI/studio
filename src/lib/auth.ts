
import { auth, isFirebaseAdminConfigValid } from '@/lib/firebase-admin';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

export async function getSession(req?: NextRequest) {
    if (!isFirebaseAdminConfigValid() || !auth) {
        return null;
    }
    const cookieStore = cookies();
    const sessionCookie = (await cookieStore).get('__session')?.value || '';
    console.log('Session Cookie:', sessionCookie);
    if (!sessionCookie) {
        return null;
    }
    
    try {
        const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);
        return decodedClaims
    } catch (error) {
        // Session cookie is invalid or expired.
        // It's not a server error, so we don't need to log it.
        return null;
    }
}
