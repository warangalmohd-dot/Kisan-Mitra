
'use client';

import Link from 'next/link';
import { ArrowLeft, MessageCircle, Home as HomeIcon, History, ScanLine } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { ChatbotInterface } from '@/components/chatbot-interface';

export default function ChatPage() {
  return (
    <div className="min-h-screen bg-[#fcfcf9] pb-24">
      <header className="sticky top-0 z-50 bg-[#587e32] text-white p-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <Link href="/">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 rounded-full">
              <ArrowLeft className="h-6 w-6" />
            </Button>
          </Link>
          <h1 className="text-xl font-bold">Mitra Chat</h1>
        </div>
      </header>

      <main className="p-4 max-w-2xl mx-auto">
        <div className="mb-4">
           <h2 className="text-2xl font-black text-[#587e32] tracking-tight">Expert Help</h2>
           <p className="text-sm text-gray-500">Ask anything about your crops and plant health.</p>
        </div>
        
        <ChatbotInterface 
          diseaseName="General Inquiry" 
          severityLevel="N/A" 
          confidenceScore={100}
          language="en"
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
