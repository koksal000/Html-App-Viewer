
"use client";

import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { InstanceList } from '@/components/app/InstanceList';
import { useEffect } from 'react';

export default function Home() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => console.log('Service Worker registered with scope:', registration.scope))
        .catch((error) => console.error('Service Worker registration failed:', error));
    }
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-primary"><path d="m12 14 4-4"/><path d="M20 11.42V6.5a2 2 0 0 0-2-2h-5.5"/><path d="M14.5 2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-5.5Z"/></svg>
            <h1 className="text-xl font-bold">Hermes HTML Viewer</h1>
          </Link>
          <Button asChild style={{ backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))' }}
            className="hover:bg-accent/90"
          >
            <Link href="/create">
              <PlusCircle className="mr-2 h-4 w-4" />
              New Instance
            </Link>
          </Button>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8 md:px-6">
        <InstanceList />
      </main>
    </div>
  );
}
