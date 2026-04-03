
'use client';

import Link from 'next/link';
import { Camera, History, MessageSquare, LayoutDashboard, Globe, ChevronDown, CloudSun, Upload } from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from 'react';

export default function Home() {
  const [language, setLanguage] = useState('Eng');

  return (
    <div className="flex flex-col min-h-screen bg-background pb-24">
      {/* Header Section from Sketch */}
      <header className="p-6 pt-10 flex justify-between items-center">
        <h1 className="text-2xl font-black tracking-tighter text-primary">KISAN MITRA</h1>
        <Button variant="outline" size="sm" className="rounded-xl gap-2 border-primary/20">
          <Globe className="h-4 w-4" />
          <span className="text-xs font-bold uppercase">{language}</span>
          <ChevronDown className="h-3 w-3 opacity-50" />
        </Button>
      </header>

      <main className="px-6 flex-1 space-y-8">
        {/* News/Weather Area from Sketch */}
        <Card className="rounded-3xl border-none shadow-sm bg-accent/10">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-white p-3 rounded-2xl shadow-sm">
                <CloudSun className="text-orange-500 h-8 w-8" />
              </div>
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase">Today's Forecast</p>
                <h2 className="text-2xl font-bold">32°C Sunny</h2>
              </div>
            </div>
            <div className="text-right text-xs font-medium text-muted-foreground">
              Clear sky<br />No rain expected
            </div>
          </CardContent>
        </Card>

        {/* Central Upload Button from Sketch */}
        <div className="flex flex-col items-center justify-center py-10 gap-6">
          <Link href="/scan" className="w-full">
            <Button className="w-full h-32 rounded-[2.5rem] bg-primary hover:bg-primary/90 text-white flex flex-col gap-3 shadow-2xl shadow-primary/20 border-none transition-transform active:scale-95">
              <Upload className="h-10 w-10" />
              <span className="text-xl font-black uppercase tracking-widest">upload photo</span>
            </Button>
          </Link>
          <p className="text-sm text-muted-foreground font-medium">Capture or upload leaf photo for instant diagnosis</p>
        </div>

        {/* Quick Tips */}
        <div className="space-y-4">
          <h3 className="font-bold text-sm text-muted-foreground uppercase px-2">Quick Access</h3>
          <div className="grid grid-cols-2 gap-4">
             <Link href="/history">
                <Card className="p-4 rounded-2xl border-none bg-white shadow-sm flex items-center gap-3">
                   <History className="h-5 w-5 text-primary" />
                   <span className="font-bold text-sm">Records</span>
                </Card>
             </Link>
             <Link href="/scan">
                <Card className="p-4 rounded-2xl border-none bg-white shadow-sm flex items-center gap-3">
                   <Camera className="h-5 w-5 text-primary" />
                   <span className="font-bold text-sm">Camera</span>
                </Card>
             </Link>
          </div>
        </div>
      </main>

      {/* Redesigned Bottom Navigation from Sketch */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-gray-100 flex justify-around p-4 shadow-[0_-8px_30px_rgba(0,0,0,0.04)] z-50">
        <Link href="/" className="flex flex-col items-center gap-1 group">
          <LayoutDashboard className="h-6 w-6 text-primary" />
          <span className="text-[10px] font-bold text-primary">Home</span>
        </Link>
        <Link href="/scan" className="flex flex-col items-center gap-1 group text-muted-foreground">
          <Camera className="h-6 w-6 group-hover:text-primary transition-colors" />
          <span className="text-[10px] font-bold">Scan</span>
        </Link>
        <Link href="/history" className="flex flex-col items-center gap-1 group text-muted-foreground">
          <History className="h-6 w-6 group-hover:text-primary transition-colors" />
          <span className="text-[10px] font-bold">History</span>
        </Link>
        <Link href="/scan#chat" className="flex flex-col items-center gap-1 group text-muted-foreground">
          <MessageSquare className="h-6 w-6 group-hover:text-primary transition-colors" />
          <span className="text-[10px] font-bold">Chat</span>
        </Link>
      </nav>
    </div>
  );
}
