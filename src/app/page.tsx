import Link from 'next/link';
import { Camera, History, BookOpen, Store, CloudSun, Leaf } from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen pb-20">
      {/* Header */}
      <header className="p-6 pt-10 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="bg-primary p-2 rounded-xl">
            <Leaf className="text-primary-foreground h-8 w-8" />
          </div>
          <h1 className="text-3xl font-bold text-primary">CropPulse AI</h1>
        </div>
        <p className="text-muted-foreground">Expert Plant Care in Your Pocket</p>
      </header>

      {/* Weather Widget (Simulated) */}
      <section className="px-6 mb-8">
        <Card className="bg-accent/10 border-accent/20">
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm font-medium text-accent-foreground/70">Andhra Pradesh, India</p>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                32°C <CloudSun className="text-orange-400 h-6 w-6" />
              </h2>
              <p className="text-sm text-muted-foreground mt-1">Disease Risk: <span className="text-orange-500 font-bold uppercase">Medium</span></p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium">Humidity: 65%</p>
              <p className="text-sm font-medium">Wind: 12km/h</p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Core Actions */}
      <main className="px-6 grid grid-cols-1 gap-6 flex-1">
        <Link href="/scan" className="block group">
          <Card className="farmer-button bg-primary hover:bg-primary/90 text-primary-foreground h-48">
            <Camera className="h-16 w-16" />
            <span className="text-2xl font-bold">SCAN PLANT</span>
          </Card>
        </Link>

        <div className="grid grid-cols-2 gap-6">
          <Link href="/history" className="block group">
            <Card className="farmer-button bg-white border-primary/20 hover:border-primary h-40">
              <History className="h-10 w-10 text-primary" />
              <span className="text-lg font-bold text-primary">History</span>
            </Card>
          </Link>
          <Link href="/guide" className="block group">
            <Card className="farmer-button bg-white border-primary/20 hover:border-primary h-40">
              <BookOpen className="h-10 w-10 text-primary" />
              <span className="text-lg font-bold text-primary">Guides</span>
            </Card>
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <Link href="/shops" className="block group">
            <Card className="farmer-button bg-white border-primary/20 hover:border-primary h-40">
              <Store className="h-10 w-10 text-primary" />
              <span className="text-lg font-bold text-primary">Nearby Shops</span>
            </Card>
          </Link>
          <Card className="farmer-button bg-secondary border-none h-40 opacity-70">
            <div className="text-center">
              <p className="text-xs uppercase font-bold tracking-widest text-primary/50 mb-1">Coming Soon</p>
              <span className="text-lg font-bold text-primary">Marketplace</span>
            </div>
          </Card>
        </div>
      </main>

      {/* Footer Navigation (Optional for single page feel, but we'll stick to a dashboard) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-border flex justify-around p-3 md:hidden">
        <Button variant="ghost" size="icon" className="flex flex-col h-auto gap-1 text-primary">
          <Leaf className="h-6 w-6" />
          <span className="text-[10px]">Home</span>
        </Button>
        <Button variant="ghost" size="icon" className="flex flex-col h-auto gap-1 text-muted-foreground">
          <History className="h-6 w-6" />
          <span className="text-[10px]">History</span>
        </Button>
        <Button variant="ghost" size="icon" className="flex flex-col h-auto gap-1 text-muted-foreground">
          <Store className="h-6 w-6" />
          <span className="text-[10px]">Shops</span>
        </Button>
      </nav>
    </div>
  );
}
