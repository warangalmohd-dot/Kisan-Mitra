import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Calendar, Leaf, ChevronRight, Search } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export default function HistoryPage() {
  const dummyHistory = [
    { 
      id: 1, 
      date: 'Oct 24, 2023', 
      disease: 'Leaf Blight', 
      crop: 'Tomato', 
      severity: 'Medium', 
      image: 'https://picsum.photos/seed/hist1/200/200' 
    },
    { 
      id: 2, 
      date: 'Sep 12, 2023', 
      disease: 'Powdery Mildew', 
      crop: 'Grape', 
      severity: 'High', 
      image: 'https://picsum.photos/seed/hist2/200/200' 
    },
    { 
      id: 3, 
      date: 'Aug 05, 2023', 
      disease: 'Rust', 
      crop: 'Corn', 
      severity: 'Low', 
      image: 'https://picsum.photos/seed/hist3/200/200' 
    },
  ];

  return (
    <div className="min-h-screen bg-background">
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
          <Input placeholder="Search past scans..." className="pl-12 h-14 rounded-2xl bg-white border-primary/10 shadow-sm" />
        </div>

        <div className="space-y-4">
          {dummyHistory.map((item) => (
            <Link key={item.id} href={`/history/${item.id}`} className="block group">
              <Card className="rounded-2xl border-primary/5 hover:border-primary/20 transition-all hover:shadow-md overflow-hidden bg-white">
                <CardContent className="p-0 flex items-stretch">
                  <div className="relative w-28 shrink-0">
                    <Image src={item.image} alt={item.disease} fill className="object-cover" />
                  </div>
                  <div className="p-4 flex-1 space-y-2">
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-lg text-primary">{item.disease}</h3>
                      <Badge variant="outline" className={`text-[10px] ${item.severity === 'High' ? 'text-red-500 bg-red-50' : 'text-primary bg-primary/10'} border-none uppercase font-bold`}>
                        {item.severity}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Leaf className="h-4 w-4" />
                      <span>{item.crop}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>{item.date}</span>
                    </div>
                  </div>
                  <div className="flex items-center pr-4">
                    <ChevronRight className="text-primary/30 group-hover:text-primary h-6 w-6" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {dummyHistory.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-50">
            <History className="h-16 w-16 text-muted-foreground" />
            <p className="font-medium">No history found yet</p>
          </div>
        )}
      </main>
    </div>
  );
}
