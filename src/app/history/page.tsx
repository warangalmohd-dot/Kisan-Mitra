
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Calendar, Leaf, ChevronRight, Search, Trash2, History as HistoryIcon, LayoutDashboard, Camera, MessageSquare } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useCollection, useFirestore, useUser, deleteDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/provider';
import { useState } from 'react';

export default function HistoryPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [searchQuery, setSearchQuery] = useState('');

  const historyQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'diagnosisHistory');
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
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b p-4 flex items-center gap-3">
        <Link href="/">
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="h-6 w-6" />
          </Button>
        </Link>
        <h1 className="text-xl font-bold">Past Diagnosis</h1>
      </header>

      <main className="p-4 max-w-2xl mx-auto space-y-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
          <Input 
            placeholder="Search past scans..." 
            className="pl-12 h-14 rounded-2xl bg-white border-primary/10 shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredHistory.map((item) => (
              <div key={item.id} className="relative group">
                <Link href={`/scan`} className="block">
                  <Card className="rounded-2xl border-primary/5 hover:border-primary/20 transition-all hover:shadow-md overflow-hidden bg-white">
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
                          <h3 className="font-bold text-lg text-primary">{item.diseaseName}</h3>
                          <Badge variant="outline" className={`text-[10px] ${item.severityLevel === 'high' || item.severityLevel === 'severe' ? 'text-red-500 bg-red-50' : 'text-primary bg-primary/10'} border-none uppercase font-bold`}>
                            {item.severityLevel}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Leaf className="h-4 w-4" />
                          <span>{item.cropType || 'Crop'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          <span>{item.diagnosisDateTime ? new Date(item.diagnosisDateTime).toLocaleDateString() : 'N/A'}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="absolute right-2 top-2 text-destructive opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 hover:bg-destructive hover:text-white rounded-full h-8 w-8"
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
                <p className="font-medium">No history found yet</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Consistent Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-gray-100 flex justify-around p-4 shadow-[0_-8px_30px_rgba(0,0,0,0.04)] z-50">
        <Link href="/" className="flex flex-col items-center gap-1 group text-muted-foreground">
          <LayoutDashboard className="h-6 w-6 group-hover:text-primary transition-colors" />
          <span className="text-[10px] font-bold">Home</span>
        </Link>
        <Link href="/scan" className="flex flex-col items-center gap-1 group text-muted-foreground">
          <Camera className="h-6 w-6 group-hover:text-primary transition-colors" />
          <span className="text-[10px] font-bold">Scan</span>
        </Link>
        <Link href="/history" className="flex flex-col items-center gap-1 group">
          <HistoryIcon className="h-6 w-6 text-primary" />
          <span className="text-[10px] font-bold text-primary">History</span>
        </Link>
        <Link href="/scan#chat" className="flex flex-col items-center gap-1 group text-muted-foreground">
          <MessageSquare className="h-6 w-6 group-hover:text-primary transition-colors" />
          <span className="text-[10px] font-bold">Chat</span>
        </Link>
      </nav>
    </div>
  );
}
