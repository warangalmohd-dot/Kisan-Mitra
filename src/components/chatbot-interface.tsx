"use client";

import { useState } from 'react';
import { Send, User, Bot, Loader2, Volume2, Mic } from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { multilingualDiseaseChatbot } from '@/ai/flows/multilingual-disease-chatbot-flow';

interface Message {
  role: 'user' | 'bot';
  content: string;
}

interface ChatbotInterfaceProps {
  diseaseName: string;
  severityLevel: string;
  confidenceScore: number;
  treatmentRecommendations: string;
  language: 'en' | 'hi' | 'te' | 'ur';
}

export function ChatbotInterface({
  diseaseName,
  severityLevel,
  confidenceScore,
  treatmentRecommendations,
  language
}: ChatbotInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'bot', content: "Hello! I am your AI crop expert. I see your plant has " + diseaseName + ". How can I help you today?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async (text?: string) => {
    const messageText = text || input;
    if (!messageText.trim()) return;

    const userMsg: Message = { role: 'user', content: messageText };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await multilingualDiseaseChatbot({
        question: messageText,
        language,
        diseaseName,
        confidenceScore,
        severityLevel,
        treatmentRecommendations
      });

      setMessages(prev => [...prev, { role: 'bot', content: response.answer }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'bot', content: "Sorry, I'm having trouble connecting right now." }]);
    } finally {
      setLoading(false);
    }
  };

  const speakMessage = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      const langMap: Record<string, string> = { en: 'en-US', hi: 'hi-IN', te: 'te-IN', ur: 'ur-PK' };
      utterance.lang = langMap[language] || 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  const suggestionQuestions = [
    "Is it safe to eat?",
    "Will it spread to other plants?",
    "Where can I buy pesticides?",
    "Can I use home remedies?"
  ];

  return (
    <Card className="rounded-3xl border-primary/10 overflow-hidden shadow-lg bg-white">
      <CardContent className="p-0">
        <ScrollArea className="h-[400px] p-4">
          <div className="space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-primary' : 'bg-accent'}`}>
                  {msg.role === 'user' ? <User className="text-white w-5 h-5" /> : <Bot className="text-white w-5 h-5" />}
                </div>
                <div className={`p-3 rounded-2xl max-w-[80%] shadow-sm ${msg.role === 'user' ? 'bg-primary text-white rounded-tr-none' : 'bg-secondary text-foreground rounded-tl-none'}`}>
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                  {msg.role === 'bot' && (
                    <Button variant="ghost" size="icon" className="h-6 w-6 mt-2 text-primary" onClick={() => speakMessage(msg.content)}>
                      <Volume2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center animate-pulse">
                  <Bot className="text-white w-5 h-5" />
                </div>
                <div className="bg-secondary p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-xs font-medium italic">Expert is typing...</span>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Suggestions */}
        <div className="p-4 border-t bg-muted/30">
          <p className="text-[10px] font-bold text-muted-foreground uppercase mb-2">Suggested Questions</p>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {suggestionQuestions.map((q, i) => (
              <Button 
                key={i} 
                variant="outline" 
                size="sm" 
                className="whitespace-nowrap rounded-full text-xs h-8 border-primary/20 bg-white"
                onClick={() => sendMessage(q)}
                disabled={loading}
              >
                {q}
              </Button>
            ))}
          </div>
        </div>

        {/* Input area */}
        <div className="p-4 border-t flex gap-2 items-center bg-white">
          <Button variant="outline" size="icon" className="rounded-full shrink-0 border-primary/20 text-primary">
            <Mic className="h-5 w-5" />
          </Button>
          <Input 
            placeholder="Type your question..." 
            className="rounded-full h-12 bg-muted/50 border-none px-6 focus-visible:ring-primary"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          />
          <Button 
            className="rounded-full h-12 w-12 p-0 bg-primary shadow-md shrink-0"
            onClick={() => sendMessage()}
            disabled={loading}
          >
            <Send className="h-5 w-5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
