import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { isFirebaseConfigValid } from '@/lib/firebase';
import { AlertTriangle } from 'lucide-react';
import { SessionProvider } from '@/components/session-provider';

export const metadata: Metadata = {
  title: 'Formulate',
  description: 'An intuitive form builder',
};

const MissingFirebaseConfigWarning = () => {
  if (isFirebaseConfigValid()) {
    return null;
  }
  return (
    <div className="bg-destructive text-destructive-foreground p-2 text-center text-sm flex items-center justify-center gap-2">
      <AlertTriangle className="h-4 w-4" />
      <span className="font-bold">Warning:</span> Firebase is not configured. Please add your client-side credentials to .env.local to enable all features.
    </div>
  )
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter&display=swap" rel="stylesheet"></link>
      </head>
      <body className="font-body antialiased">
        <MissingFirebaseConfigWarning />
        <SessionProvider>
          {children}
        </SessionProvider>
        <Toaster />
      </body>
    </html>
  );
}
