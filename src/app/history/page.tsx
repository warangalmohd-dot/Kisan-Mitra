'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Calendar, Leaf, Search, Trash2, History as HistoryIcon, Home as HomeIcon, MessageCircle, ScanLine, ChevronRight } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useCollection, useFirestore, useUser, deleteDocumentNonBlocking } from '@/firebase';
import { collection, doc, query, orderBy } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/provider';
import { useState } from 'react';
import { useLanguage } from '@/components/language-context';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function HistoryPage() {
  const { t } = useLanguage();
  const { user } = useUser();
  const firestore = useFirestore();
  const [searchQuery, setSearchQuery] = useState('');

  const historyQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'diagnosisHistory'),
      orderBy('diagnosisDateTime', 'desc')
    );
  }, [firestore, user]);

  const { data: history, isLoading } = useCollection(historyQuery);

  const filteredHistory = history?.filter(item => 
    item.diseaseName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.cropType?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const handleDelete = (id: string) => {
    if (!firestore || !user) return;
    const docRef = doc(firestore, 'users', user.uid, 'diagnosisHistory', id);
    deleteDocumentNonBlocking(docRef);
  };

  return (
    <div className="min-h-screen bg-[#fcfcf9] pb-24">
      <header className="sticky top-0 z-50 bg-[#587e32] text-white p-4 flex items-center gap-3 shadow-md">
        <Link href="/">
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 rounded-full">
            <ArrowLeft className="h-6 w-6" />
          </Button>
        </Link>
        <h1 className="text-xl font-bold">{t.pastRecords}</h1>
      </header>

      <main className="p-4 max-w-2xl mx-auto space-y-6">
        <div className="relative group">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Search className="text-[#587e32] h-5 w-5 transition-transform group-focus-within:scale-110" />
          </div>
          <Input 
            placeholder={t.searchRecords} 
            className="pl-12 h-16 rounded-[1.5rem] bg-white border-none shadow-sm focus-visible:ring-2 focus-visible:ring-[#587e32] text-lg font-medium"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-[#587e32]/20 border-t-[#587e32]"></div>
            <p className="text-[#587e32] font-bold animate-pulse">{t.loading}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredHistory.map((item) => (
              <Card key={item.id} className="rounded-[2rem] border-none shadow-sm hover:shadow-md transition-all overflow-hidden bg-white group active:scale-[0.98]">
                <CardContent className="p-0 flex items-stretch h-32">
                  <div className="relative w-32 shrink-0 bg-muted">
                    <Image 
                      src={item.plantImageUrl || 'https://picsum.photos/seed/placeholder/200/200'} 
                      alt={item.diseaseName} 
                      fill 
                      className="object-cover" 
                    />
                    <div className="absolute inset-0 bg-black/5" />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between min-w-0">
                    <div className="space-y-1">
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="font-bold text-base text-[#587e32] truncate leading-tight flex-1">
                          {item.diseaseName}
                        </h3>
                        <Badge variant="outline" className={`text-[9px] shrink-0 border-none uppercase font-black px-2 h-5 flex items-center ${item.severityLevel === 'high' || item.severityLevel === 'severe' ? 'text-red-600 bg-red-50' : 'text-[#587e32] bg-[#587e32]/10'}`}>
                          {item.severityLevel}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                        <Leaf className="h-3 w-3 text-[#587e32]" />
                        <span className="truncate">{item.cropType || 'Crop'}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                        <Calendar className="h-3 w-3" />
                        <span>{item.diagnosisDateTime ? new Date(item.diagnosisDateTime).toLocaleDateString() : 'N/A'}</span>
                      </div>
                      
                      <div className="flex items-center gap-1">
                         <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="rounded-[2rem]">
                            <AlertDialogHeader>
                              <AlertDialogTitle className="text-[#587e32] font-black">{t.pastRecords}</AlertDialogTitle>
                              <AlertDialogDescription className="text-gray-600 font-medium">
                                Are you sure you want to delete this diagnosis record? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter className="gap-2">
                              <AlertDialogCancel className="rounded-xl border-none bg-gray-100 font-bold">{t.reset}</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => handleDelete(item.id)}
                                className="rounded-xl bg-red-500 hover:bg-red-600 font-bold"
                              >
                                {t.delete}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                        <ChevronRight className="h-4 w-4 text-gray-300" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredHistory.length === 0 && (
              <div className="flex flex-col items-center justify-center py-24 gap-6 text-center px-8">
                <div className="bg-[#587e32]/5 p-8 rounded-full animate-bounce duration-[2000ms]">
                  <HistoryIcon className="h-20 w-20 text-[#587e32]/20" />
                </div>
                <div className="space-y-2">
                  <p className="font-black text-2xl text-[#587e32]">{t.noScans}</p>
                  <p className="text-gray-400 font-medium max-w-xs mx-auto">{t.scanHint}</p>
                </div>
                <Link href="/scan">
                   <Button className="rounded-2xl bg-[#facc15] text-[#587e32] font-black px-8 h-12 shadow-lg hover:bg-[#eab308]">
                     {t.detectDisease}
                   </Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-around items-center p-3 shadow-2xl z-50">
        <Link href="/" className="flex flex-col items-center gap-1 group">
          <HomeIcon className="h-6 w-6 text-gray-400 group-hover:text-[#587e32] transition-colors" />
          <span className="text-[10px] font-bold text-gray-400 group-hover:text-[#587e32]">{t.home}</span>
        </Link>
        <Link href="/scan" className="flex flex-col items-center gap-1 group">
          <ScanLine className="h-6 w-6 text-gray-400 group-hover:text-[#587e32] transition-colors" />
          <span className="text-[10px] font-bold text-gray-400 group-hover:text-[#587e32]">{t.scan}</span>
        </Link>
        <Link href="/chat" className="flex flex-col items-center gap-1 group">
          <MessageCircle className="h-6 w-6 text-gray-400 group-hover:text-[#587e32] transition-colors" />
          <span className="text-[10px] font-bold text-gray-400 group-hover:text-[#587e32]">{t.chat}</span>
        </Link>
        <Link href="/history" className="flex flex-col items-center gap-1">
          <HistoryIcon className="h-6 w-6 text-[#587e32]" />
          <span className="text-[10px] font-bold text-[#587e32]">{t.history}</span>
        </Link>
      </nav>
    </div>
  );
}