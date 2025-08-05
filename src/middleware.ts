import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Get the session cookie
    const sessionCookie = request.cookies.get('__session')?.value;

    // Protected routes that require authentication
    const protectedRoutes = [
        '/build',
        '/surveys/[id]/responses', // Only protect responses, not survey viewing
        '/api/surveys',
        '/api/auth/sign-out'
    ];

    // Check if the current path is protected
    const isProtectedRoute = protectedRoutes.some(route => {
        if (route.includes('[') && route.includes(']')) {
            // Handle dynamic routes like /surveys/[id]/responses
            const routePattern = route.replace(/\[.*?\]/g, '[^/]+');
            const regex = new RegExp(`^${routePattern}$`);
            return regex.test(pathname);
        }
        return pathname.startsWith(route);
    });

    // Auth routes that should redirect to home if already authenticated
    const authRoutes = ['/sign-in', '/sign-up'];

    // If accessing a protected route without a session, redirect to sign-in
    if (isProtectedRoute && !sessionCookie) {
        const signInUrl = new URL('/sign-in', request.url);
        signInUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(signInUrl);
    }

    // If accessing auth routes with a session, redirect to home
    if (authRoutes.some(route => pathname.startsWith(route)) && sessionCookie) {
        return NextResponse.redirect(new URL('/', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
}; 