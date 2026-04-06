'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Camera, History, MessageCircle, Home as HomeIcon, Globe, ChevronDown, CloudSun, Upload, Leaf, ChevronRight, ScanLine } from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useUser, useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/provider';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useLanguage } from '@/components/language-context';

export default function Home() {
  const { language, setLanguage, t } = useLanguage();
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

  const { data: recentHistory } = useCollection(historyQuery);

  const languages = [
    { name: 'English', code: 'en' },
    { name: 'Hindi', code: 'hi' },
    { name: 'Telugu', code: 'te' }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#fcfcf9] pb-24">
      <header className="bg-[#587e32] pt-14 pb-20 px-6 rounded-b-[4rem] shadow-xl relative overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-white/5 rounded-full blur-3xl" />
        
        <div className="flex justify-between items-start mb-8 relative z-10">
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight uppercase">{t.appName}</h1>
            <p className="text-white/80 text-sm font-medium mt-1">{t.welcome}</p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="rounded-full bg-white/10 text-white border border-white/20 gap-2 hover:bg-white/20 backdrop-blur-sm">
                <Globe className="h-4 w-4" />
                <span className="text-xs font-bold">{languages.find(l => l.code === language)?.name}</span>
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="rounded-2xl p-2 border-none shadow-2xl">
              {languages.map((lang) => (
                <DropdownMenuItem 
                  key={lang.code} 
                  onClick={() => setLanguage(lang.code as any)}
                  className="rounded-xl font-bold text-[#587e32] focus:bg-[#587e32]/10"
                >
                  {lang.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Card className="rounded-[2.5rem] border-none shadow-2xl bg-white/10 backdrop-blur-md text-white border border-white/10 relative z-10">
          <CardContent className="p-6 flex items-center gap-5">
            <div className="bg-yellow-400/20 p-3 rounded-2xl">
              <CloudSun className="text-yellow-400 h-10 w-10" />
            </div>
            <div>
              <p className="text-xs font-black text-white/60 uppercase tracking-widest">{t.weather}</p>
              <h2 className="text-2xl font-black">30°C • Mostly Sunny</h2>
            </div>
          </CardContent>
        </Card>
      </header>

      <main className="px-6 -mt-10 space-y-6 relative z-20">
        <Link href="/scan" className="block">
          <Button className="w-full h-24 rounded-[2.5rem] bg-[#facc15] hover:bg-[#eab308] text-[#587e32] flex items-center justify-center gap-4 shadow-[0_15px_40px_-10px_rgba(250,204,21,0.5)] border-none transition-all active:scale-95 group">
            <div className="bg-white/40 p-3 rounded-2xl group-hover:bg-white/50 transition-colors shadow-inner">
              <Camera className="h-10 w-10" />
            </div>
            <span className="text-2xl font-black uppercase tracking-tighter">{t.detectDisease}</span>
          </Button>
        </Link>

        <div className="grid grid-cols-2 gap-4">
          <Link href="/scan">
            <Card className="p-6 rounded-[2.5rem] border-none bg-white shadow-lg flex flex-col items-center gap-3 active:scale-95 transition-all hover:shadow-xl group">
              <div className="bg-blue-50 p-4 rounded-2xl group-hover:bg-blue-100 transition-colors">
                <Upload className="h-7 w-7 text-blue-500" />
              </div>
              <span className="font-black text-[#587e32] uppercase text-xs tracking-wider">{t.newScan}</span>
            </Card>
          </Link>
          <Link href="/history">
            <Card className="p-6 rounded-[2.5rem] border-none bg-white shadow-lg flex flex-col items-center gap-3 active:scale-95 transition-all hover:shadow-xl group">
              <div className="bg-orange-50 p-4 rounded-2xl group-hover:bg-orange-100 transition-colors">
                <History className="h-7 w-7 text-orange-500" />
              </div>
              <span className="font-black text-[#587e32] uppercase text-xs tracking-wider">{t.myRecords}</span>
            </Card>
          </Link>
        </div>

        <Card className="rounded-[2.5rem] border-none shadow-md bg-white overflow-hidden hover:shadow-lg transition-all active:bg-gray-50 group border border-gray-50">
          <CardContent className="p-6 flex items-center justify-between gap-4">
            <div className="bg-[#587e32]/10 p-3 rounded-2xl">
              <Leaf className="h-6 w-6 text-[#587e32]" />
            </div>
            <div className="flex-1">
              <h4 className="font-black text-sm text-[#587e32] uppercase tracking-tight">{t.expertTip}</h4>
              <p className="text-xs text-gray-500 font-medium leading-tight mt-0.5">{t.expertTipDesc}</p>
            </div>
            <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-[#587e32] group-hover:translate-x-1 transition-all" />
          </CardContent>
        </Card>

        <div className="space-y-4 pb-10">
          <div className="flex justify-between items-center px-1">
            <h3 className="font-black text-xl text-gray-900 tracking-tight">{t.recentScans}</h3>
            <Link href="/history" className="text-xs font-black text-[#587e32] hover:underline uppercase tracking-wider">{t.viewAll}</Link>
          </div>
          
          <div className="min-h-[160px] rounded-[3rem] border-4 border-dashed border-gray-100 flex flex-col items-center justify-center text-center p-8 bg-white/40 backdrop-blur-sm">
            {recentHistory && recentHistory.length > 0 ? (
              <div className="w-full space-y-3">
                 {recentHistory.map(item => (
                   <Link key={item.id} href="/history" className="flex items-center gap-4 p-4 bg-white rounded-[2rem] shadow-sm border border-gray-50 hover:shadow-md transition-all active:scale-[0.98]">
                      <div className="relative h-14 w-14 rounded-2xl overflow-hidden shrink-0 shadow-sm">
                        <Image src={item.plantImageUrl || 'https://picsum.photos/seed/leaf/200/200'} alt={item.diseaseName} fill className="object-cover" />
                      </div>
                      <div className="text-left flex-1 min-w-0">
                        <p className="font-black text-sm text-[#587e32] truncate uppercase leading-tight">{item.diseaseName}</p>
                        <p className="text-[10px] text-gray-400 font-bold mt-1">{new Date(item.diagnosisDateTime).toLocaleDateString()}</p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-200" />
                   </Link>
                 ))}
              </div>
            ) : (
              <div className="py-4">
                <div className="bg-[#587e32]/5 p-6 rounded-full mb-4 inline-block">
                  <Leaf className="h-12 w-12 text-[#587e32]/20" />
                </div>
                <p className="text-base font-black text-gray-400 uppercase tracking-wider">{t.noScans}</p>
                <p className="text-xs text-gray-400 mt-2 max-w-[200px] font-medium leading-relaxed">{t.scanHint}</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-gray-100 flex justify-around items-center p-4 shadow-[0_-10px_30px_rgba(0,0,0,0.05)] z-50 rounded-t-[2.5rem]">
        <Link href="/" className="flex flex-col items-center gap-1 group">
          <HomeIcon className="h-6 w-6 text-[#587e32]" />
          <span className="text-[10px] font-black text-[#587e32] uppercase tracking-tighter">{t.home}</span>
        </Link>
        <Link href="/scan" className="flex flex-col items-center gap-1 group">
          <ScanLine className="h-6 w-6 text-gray-400 group-hover:text-[#587e32] transition-colors" />
          <span className="text-[10px] font-black text-gray-400 group-hover:text-[#587e32] transition-colors uppercase tracking-tighter">{t.scan}</span>
        </Link>
        <Link href="/chat" className="flex flex-col items-center gap-1 group">
          <MessageCircle className="h-6 w-6 text-gray-400 group-hover:text-[#587e32] transition-colors" />
          <span className="text-[10px] font-black text-gray-400 group-hover:text-[#587e32] transition-colors uppercase tracking-tighter">{t.chat}</span>
        </Link>
        <Link href="/history" className="flex flex-col items-center gap-1 group">
          <History className="h-6 w-6 text-gray-400 group-hover:text-[#587e32] transition-colors" />
          <span className="text-[10px] font-black text-gray-400 group-hover:text-[#587e32] transition-colors uppercase tracking-tighter">{t.history}</span>
        </Link>
      </nav>
    </div>
  );
}