
'use client';

import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { FirebaseClientProvider, useAuth, initiateAnonymousSignIn } from '@/firebase';
import { LanguageProvider } from '@/components/language-context';
import { useEffect } from 'react';

// We wrap the inner content to access hooks
function AuthInitializer({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  
  useEffect(() => {
    if (auth) {
      initiateAnonymousSignIn(auth);
    }
  }, [auth]);

  return <>{children}</>;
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
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-background text-foreground min-h-screen">
        <FirebaseClientProvider>
          <AuthInitializer>
            <LanguageProvider>
              {children}
              <Toaster />
            </LanguageProvider>
          </AuthInitializer>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
