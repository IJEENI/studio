
import { auth } from 'firebase-admin';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

export async function getSession(req?: NextRequest) {
    const sessionCookie = cookies().get('__session')?.value || '';

    if (!sessionCookie) {
        return null;
    }
    
    try {
        const decodedClaims = await auth().verifySessionCookie(sessionCookie, true);
        return decodedClaims;
    } catch (error) {
        console.error('Error verifying session cookie:', error);
        return null;
    }
}
