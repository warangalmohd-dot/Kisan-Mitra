'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Camera, History, MessageCircle, Home as HomeIcon, Globe, ChevronDown, CloudSun, Upload, Leaf, ChevronRight, ScanLine } from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from 'react';
import { useUser, useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/provider';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export default function Home() {
  const [language, setLanguage] = useState('English');
  const { user } = useUser();
  const firestore = useFirestore();

  const historyQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'diagnosisHistory'),
      orderBy('diagnosisDateTime', 'desc'),
      limit(3)
    );
  }, [firestore, user]);

  const { data: recentHistory, isLoading } = useCollection(historyQuery);

  const languages = [
    { name: 'English', code: 'en' },
    { name: 'Hindi', code: 'hi' },
    { name: 'Telugu', code: 'te' }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#fcfcf9] pb-24">
      {/* Header Section - Dark Green */}
      <header className="bg-[#587e32] pt-12 pb-20 px-6 rounded-b-[3rem] shadow-lg relative">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Kisan Mitra</h1>
            <p className="text-white/80 text-sm mt-1">Namaste, Farmer Friend</p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="rounded-full bg-black/10 text-white border-white/20 gap-2 hover:bg-black/20">
                <Globe className="h-4 w-4" />
                <span className="text-xs font-semibold">{language}</span>
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="rounded-xl">
              {languages.map((lang) => (
                <DropdownMenuItem key={lang.code} onClick={() => setLanguage(lang.name)}>
                  {lang.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Weather Card - Floats inside header */}
        <Card className="rounded-3xl border-none shadow-sm bg-white/10 backdrop-blur-md text-white">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="bg-yellow-400/20 p-2 rounded-2xl">
              <CloudSun className="text-yellow-400 h-10 w-10" />
            </div>
            <div>
              <p className="text-xs font-medium text-white/70">Weather in your field</p>
              <h2 className="text-2xl font-bold">30°C • Mostly Sunny</h2>
            </div>
          </CardContent>
        </Card>
      </header>

      <main className="px-6 -mt-10 space-y-6 relative z-10">
        {/* Main Scan Button - Yellow */}
        <Link href="/scan" className="block">
          <Button className="w-full h-20 rounded-3xl bg-[#facc15] hover:bg-[#eab308] text-[#587e32] flex items-center justify-center gap-3 shadow-xl border-none transition-transform active:scale-95 group">
            <div className="bg-white/30 p-2 rounded-xl group-hover:bg-white/40 transition-colors">
              <Camera className="h-8 w-8" />
            </div>
            <span className="text-xl font-black uppercase tracking-tight">Detect Disease</span>
          </Button>
        </Link>

        {/* Action Grid */}
        <div className="grid grid-cols-2 gap-4">
          <Link href="/scan">
            <Card className="p-6 rounded-3xl border-none bg-white shadow-md flex flex-col items-center gap-3 active:scale-95 transition-all">
              <div className="bg-blue-50 p-3 rounded-2xl">
                <Upload className="h-6 w-6 text-blue-500" />
              </div>
              <span className="font-bold text-[#587e32]">New Scan</span>
            </Card>
          </Link>
          <Link href="/history">
            <Card className="p-6 rounded-3xl border-none bg-white shadow-md flex flex-col items-center gap-3 active:scale-95 transition-all">
              <div className="bg-orange-50 p-3 rounded-2xl">
                <History className="h-6 w-6 text-orange-500" />
              </div>
              <span className="font-bold text-[#587e32]">My Records</span>
            </Card>
          </Link>
        </div>

        {/* Seasonal Tip */}
        <Card className="rounded-3xl border-none shadow-sm bg-white overflow-hidden group active:bg-gray-50 transition-colors">
          <CardContent className="p-5 flex items-center justify-between gap-4">
            <div className="bg-[#587e32]/10 p-3 rounded-2xl">
              <Leaf className="h-6 w-6 text-[#587e32]" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-sm text-gray-900">Expert Tip</h4>
              <p className="text-xs text-gray-500 leading-tight">Spray Neem oil early morning to prevent pest infestation.</p>
            </div>
            <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-gray-400" />
          </CardContent>
        </Card>

        {/* Recent History Section */}
        <div className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <h3 className="font-black text-lg text-gray-800 tracking-tight">Recent Scans</h3>
            <Link href="/history" className="text-xs font-bold text-[#587e32] hover:underline">View All</Link>
          </div>
          
          <div className="min-h-[150px] rounded-[2rem] border-2 border-dashed border-gray-100 flex flex-col items-center justify-center text-center p-8 bg-white/50">
            {recentHistory && recentHistory.length > 0 ? (
              <div className="w-full space-y-3">
                 {recentHistory.map(item => (
                   <Link key={item.id} href="/history" className="flex items-center gap-4 p-3 bg-white rounded-2xl shadow-sm border border-gray-50">
                      <div className="relative h-12 w-12 rounded-xl overflow-hidden shrink-0">
                        <Image src={item.plantImageUrl || 'https://picsum.photos/seed/leaf/200/200'} alt={item.diseaseName} fill className="object-cover" />
                      </div>
                      <div className="text-left flex-1">
                        <p className="font-bold text-sm text-[#587e32] line-clamp-1">{item.diseaseName}</p>
                        <p className="text-[10px] text-gray-400">{new Date(item.diagnosisDateTime).toLocaleDateString()}</p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-gray-300" />
                   </Link>
                 ))}
              </div>
            ) : (
              <>
                <div className="bg-[#587e32]/5 p-5 rounded-full mb-4">
                  <Leaf className="h-10 w-10 text-[#587e32]/20" />
                </div>
                <p className="text-sm font-bold text-gray-400">No scans yet</p>
                <p className="text-xs text-gray-400 mt-1 max-w-[180px]">Scan your plant to get expert advice.</p>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-around items-center p-3 shadow-2xl z-50">
        <Link href="/" className="flex flex-col items-center gap-1">
          <HomeIcon className="h-6 w-6 text-[#587e32]" />
          <span className="text-[10px] font-bold text-[#587e32]">Home</span>
        </Link>
        <Link href="/scan" className="flex flex-col items-center gap-1 group">
          <ScanLine className="h-6 w-6 text-gray-400 group-hover:text-[#587e32] transition-colors" />
          <span className="text-[10px] font-bold text-gray-400 group-hover:text-[#587e32]">Scan</span>
        </Link>
        <Link href="/chat" className="flex flex-col items-center gap-1 group">
          <MessageCircle className="h-6 w-6 text-gray-400 group-hover:text-[#587e32] transition-colors" />
          <span className="text-[10px] font-bold text-gray-400 group-hover:text-[#587e32]">Chat</span>
        </Link>
        <Link href="/history" className="flex flex-col items-center gap-1 group">
          <History className="h-6 w-6 text-gray-400 group-hover:text-[#587e32] transition-colors" />
          <span className="text-[10px] font-bold text-gray-400 group-hover:text-[#587e32]">History</span>
        </Link>
      </nav>
    </div>
  );
}
