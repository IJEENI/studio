'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { app } from '@/lib/firebase';
import { getAuth, onAuthStateChanged, User } from 'firebase/auth';

interface SessionUser {
    uid: string;
    email: string | null;
    emailVerified: boolean;
    displayName: string | null;
    picture?: string | null;
    providerId: string;
    signInProvider: string | null;
}

interface SessionContextType {
    user: SessionUser | null;
    loading: boolean;
    signOut: () => Promise<void>;
    refreshSession: () => Promise<void>;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function useSession() {
    const context = useContext(SessionContext);
    if (context === undefined) {
        throw new Error('useSession must be used within a SessionProvider');
    }
    return context;
}

interface SessionProviderProps {
    children: ReactNode;
    initialSession?: SessionUser | null;
}

export function SessionProvider({ children, initialSession }: SessionProviderProps) {
    const [user, setUser] = useState<SessionUser | null>(initialSession || null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const { toast } = useToast();

    useEffect(() => {
        if (!app) {
            setLoading(false);
            return;
        }

        const auth = getAuth(app);
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: User | null) => {
            if (firebaseUser) {
                // Get ID token for server-side session validation
                try {
                    const idToken = await firebaseUser.getIdToken(true);

                    // Validate session with server
                    const response = await fetch('/api/auth/sign-in', {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${idToken}`
                        }
                    });

                    if (response.ok) {
                        const data = await response.json();
                        setUser(data.user);
                    } else {
                        // Server session validation failed, sign out client
                        await auth.signOut();
                        setUser(null);
                        router.push('/sign-in');
                    }
                } catch (error) {
                    console.error('Session validation failed:', error);
                    await auth.signOut();
                    setUser(null);
                    router.push('/sign-in');
                }
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, [router]);

    const signOut = async () => {
        try {
            if (app) {
                const auth = getAuth(app);
                await auth.signOut();
            }

            await fetch('/api/auth/sign-out', {
                method: 'POST',
            });

            setUser(null);
            router.push('/sign-in');

            toast({
                title: 'Success',
                description: 'You have been signed out successfully.',
            });
        } catch (error) {
            console.error('Sign out error:', error);
            toast({
                title: 'Error',
                description: 'Failed to sign out. Please try again.',
                variant: 'destructive',
            });
        }
    };

    const refreshSession = async () => {
        if (!app || !user) return;

        try {
            const auth = getAuth(app);
            const currentUser = auth.currentUser;

            if (currentUser) {
                const idToken = await currentUser.getIdToken(true);

                const response = await fetch('/api/auth/sign-in', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${idToken}`
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    setUser(data.user);
                }
            }
        } catch (error) {
            console.error('Session refresh failed:', error);
        }
    };

    const value: SessionContextType = {
        user,
        loading,
        signOut,
        refreshSession,
    };

    return (
        <SessionContext.Provider value={value}>
            {children}
        </SessionContext.Provider>
    );
} 