
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Calendar, Leaf, Search, Trash2, History as HistoryIcon, Home as HomeIcon, MessageCircle, ScanLine } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useCollection, useFirestore, useUser, deleteDocumentNonBlocking } from '@/firebase';
import { collection, doc, query, orderBy } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/provider';
import { useState } from 'react';
import { useLanguage } from '@/components/language-context';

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
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
          <Input 
            placeholder={t.searchRecords} 
            className="pl-12 h-14 rounded-2xl bg-white border-none shadow-sm focus-visible:ring-[#587e32]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#587e32]"></div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredHistory.map((item) => (
              <div key={item.id} className="relative group">
                <Card className="rounded-3xl border-none shadow-sm hover:shadow-md transition-all overflow-hidden bg-white">
                  <CardContent className="p-0 flex items-stretch">
                    <div className="relative w-28 shrink-0 bg-muted">
                      <Image 
                        src={item.plantImageUrl || 'https://picsum.photos/seed/placeholder/200/200'} 
                        alt={item.diseaseName} 
                        fill 
                        className="object-cover" 
                      />
                    </div>
                    <div className="p-4 flex-1 space-y-2">
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold text-lg text-[#587e32]">{item.diseaseName}</h3>
                        <Badge variant="outline" className={`text-[10px] ${item.severityLevel === 'high' || item.severityLevel === 'severe' ? 'text-red-500 bg-red-50' : 'text-[#587e32] bg-[#587e32]/10'} border-none uppercase font-bold`}>
                          {item.severityLevel}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Leaf className="h-3 w-3" />
                        <span>{item.cropType || 'Crop'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        <span>{item.diagnosisDateTime ? new Date(item.diagnosisDateTime).toLocaleDateString() : 'N/A'}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="absolute right-2 top-2 text-destructive opacity-100 bg-white/80 hover:bg-destructive hover:text-white rounded-full h-8 w-8 shadow-sm"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleDelete(item.id);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}

            {filteredHistory.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-50">
                <HistoryIcon className="h-16 w-16 text-muted-foreground" />
                <p className="font-bold">{t.noScans}</p>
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
