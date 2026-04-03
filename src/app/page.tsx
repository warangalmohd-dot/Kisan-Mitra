import Link from 'next/link';
import { Camera, History, BookOpen, Store, CloudSun, Leaf, Globe, ChevronDown, Lightbulb } from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-[#F8F9FA] pb-20">
      {/* Dark Green Header Section */}
      <section className="bg-[#344E2C] text-white pt-12 pb-24 px-6 rounded-b-[3rem] shadow-lg relative">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Kisan Mitra AI</h1>
            <p className="text-white/80 mt-1">Welcome back, Farmer</p>
          </div>
          <Button variant="ghost" className="bg-white/10 hover:bg-white/20 text-white rounded-full px-4 py-2 border border-white/20 gap-2 h-10">
            <Globe className="h-4 w-4" />
            <span className="text-sm">English</span>
            <ChevronDown className="h-4 w-4 opacity-50" />
          </Button>
        </div>

        {/* Weather Widget Inside Green Section */}
        <Card className="bg-white/10 border-white/10 backdrop-blur-md text-white border-none shadow-none">
          <CardContent className="flex items-center justify-between p-5">
            <div className="flex items-center gap-3">
              <div className="bg-yellow-400/20 p-2 rounded-xl">
                <CloudSun className="text-yellow-400 h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-white/60">Today's Weather</p>
                <h2 className="text-xl font-bold">32°C, Sunny</h2>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/40">Andhra Pradesh</p>
              <p className="text-xs font-medium">Humidity: 65%</p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Main Action Buttons */}
      <main className="px-6 -mt-12 space-y-4">
        <Link href="/scan" className="block">
          <Button className="w-full h-20 bg-[#FACC15] hover:bg-[#EAB308] text-[#344E2C] rounded-3xl text-xl font-bold shadow-xl border-none gap-4">
            <Camera className="h-8 w-8" />
            DETECT DISEASE
          </Button>
        </Link>

        <Link href="/history" className="block">
          <Button variant="outline" className="w-full h-16 bg-white border-none shadow-md rounded-2xl text-lg font-bold text-gray-700 gap-3">
            <History className="h-6 w-6 text-gray-400" />
            Records
          </Button>
        </Link>

        <div className="grid grid-cols-2 gap-4">
          <Link href="/guide" className="block">
            <Card className="bg-white border-none shadow-sm rounded-2xl p-4 flex flex-col items-center gap-2 hover:shadow-md transition-shadow">
              <BookOpen className="h-8 w-8 text-[#344E2C]" />
              <span className="font-bold text-sm">Guides</span>
            </Card>
          </Link>
          <Link href="/shops" className="block">
            <Card className="bg-white border-none shadow-sm rounded-2xl p-4 flex flex-col items-center gap-2 hover:shadow-md transition-shadow">
              <Store className="h-8 w-8 text-[#344E2C]" />
              <span className="font-bold text-sm">Nearby Shops</span>
            </Card>
          </Link>
        </div>

        {/* Seasonal Tip Card */}
        <Card className="bg-[#344E2C]/5 border-none rounded-3xl overflow-hidden mt-6">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="bg-[#344E2C] p-3 rounded-2xl">
                <Lightbulb className="text-white h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-[#344E2C]">Seasonal Tip</h3>
                <p className="text-sm text-gray-600 leading-relaxed mt-1">
                  Keep your soil moist but not waterlogged during the summer to prevent root rot in tomato crops.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Footer Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-around p-3 shadow-[0_-4px_10px_rgba(0,0,0,0.03)]">
        <Button variant="ghost" size="icon" className="flex flex-col h-auto gap-1 text-[#344E2C]">
          <Leaf className="h-6 w-6" />
          <span className="text-[10px] font-bold">Home</span>
        </Button>
        <Link href="/history">
          <Button variant="ghost" size="icon" className="flex flex-col h-auto gap-1 text-gray-400">
            <History className="h-6 w-6" />
            <span className="text-[10px]">Records</span>
          </Button>
        </Link>
        <Link href="/shops">
          <Button variant="ghost" size="icon" className="flex flex-col h-auto gap-1 text-gray-400">
            <Store className="h-6 w-6" />
            <span className="text-[10px]">Shops</span>
          </Button>
        </Link>
      </nav>
    </div>
  );
}
