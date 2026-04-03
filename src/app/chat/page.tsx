'use client';

import Link from 'next/link';
import { ArrowLeft, MessageCircle, Home as HomeIcon, History, ScanLine, Globe, ChevronDown } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { ChatbotInterface } from '@/components/chatbot-interface';
import { useState } from 'react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export default function ChatPage() {
  const [language, setLanguage] = useState<'en' | 'hi' | 'te'>('en');

  const languageNames: Record<string, string> = {
    en: 'English',
    hi: 'Hindi',
    te: 'Telugu'
  };

  return (
    <div className="min-h-screen bg-[#fcfcf9] pb-24">
      <header className="sticky top-0 z-50 bg-[#587e32] text-white p-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <Link href="/">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 rounded-full">
              <ArrowLeft className="h-6 w-6" />
            </Button>
          </Link>
          <h1 className="text-xl font-bold">Kisan Mitra Chat</h1>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="rounded-full bg-white/10 text-white gap-2 hover:bg-white/20">
              <Globe className="h-4 w-4" />
              <span className="text-xs font-semibold">{languageNames[language]}</span>
              <ChevronDown className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-xl">
            <DropdownMenuItem onClick={() => setLanguage('en')}>English</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('hi')}>Hindi</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('te')}>Telugu</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <main className="p-4 max-w-2xl mx-auto">
        <div className="mb-4">
           <h2 className="text-2xl font-black text-[#587e32] tracking-tight">AI Farming Expert</h2>
           <p className="text-sm text-gray-500">Ask any questions about crops, pests, or fertilizers.</p>
        </div>
        
        <ChatbotInterface 
          diseaseName="General Inquiry" 
          severityLevel="N/A" 
          confidenceScore={100}
          language={language}
          treatmentRecommendations="General farming advice"
        />
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-around items-center p-3 shadow-2xl z-50">
        <Link href="/" className="flex flex-col items-center gap-1 group">
          <HomeIcon className="h-6 w-6 text-gray-400 group-hover:text-[#587e32] transition-colors" />
          <span className="text-[10px] font-bold text-gray-400 group-hover:text-[#587e32]">Home</span>
        </Link>
        <Link href="/scan" className="flex flex-col items-center gap-1 group">
          <ScanLine className="h-6 w-6 text-gray-400 group-hover:text-[#587e32] transition-colors" />
          <span className="text-[10px] font-bold text-gray-400 group-hover:text-[#587e32]">Scan</span>
        </Link>
        <Link href="/chat" className="flex flex-col items-center gap-1">
          <MessageCircle className="h-6 w-6 text-[#587e32]" />
          <span className="text-[10px] font-bold text-[#587e32]">Chat</span>
        </Link>
        <Link href="/history" className="flex flex-col items-center gap-1 group">
          <History className="h-6 w-6 text-gray-400 group-hover:text-[#587e32] transition-colors" />
          <span className="text-[10px] font-bold text-gray-400 group-hover:text-[#587e32]">History</span>
        </Link>
      </nav>
    </div>
  );
}
