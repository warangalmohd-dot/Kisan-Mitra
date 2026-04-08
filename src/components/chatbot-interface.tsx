
"use client";

import { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2, Volume2, Mic, Square } from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { multilingualDiseaseChatbot } from '@/ai/flows/multilingual-disease-chatbot-flow';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';
import { useLanguage } from '@/components/language-context';
import { useToast } from '@/hooks/use-toast';

interface Message {
  id: string;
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
  const { t } = useLanguage();
  const { toast } = useToast();
  const isGeneral = diseaseName === "General Inquiry";
  
  const welcomeMessages: Record<string, string> = {
    en: isGeneral 
      ? "Hello! I am Kisan Mitra. How can I help you with your crops today?"
      : `I am Kisan Mitra. I see your plant has ${diseaseName}. How can I help you treat it?`,
    hi: isGeneral
      ? "नमस्ते! मैं किसान मित्र हूँ। मैं आज आपकी फसलों में कैसे मदद कर सकता हूँ?"
      : `मैं किसान मित्र हूँ। आपके पौधे में ${diseaseName} की पहचान हुई है। मैं इलाज में आपकी क्या मदद कर सकता हूँ?`,
    te: isGeneral
      ? "నమస్కారం! నేను కిసాన్ మిత్రను. ఈ రోజు నేను మీ పంటలకు ఎలా సహాయపడగలను?"
      : `నేను కిసాన్ మిత్రను. మీ మొక్కకు ${diseaseName} ఉన్నట్లు గమనించాను. దీని చికిత్సలో నేను మీకు ఎలా సహాయపడగలను?`
  };

  const [messages, setMessages] = useState<Message[]>([
    { id: 'welcome', role: 'bot', content: welcomeMessages[language] || welcomeMessages['en'] }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentlySpeaking, setCurrentlySpeaking] = useState<string | null>(null);
  const [isAudioLoading, setIsAudioLoading] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages, loading]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onstart = () => setIsListening(true);
      recognitionRef.current.onend = () => setIsListening(false);
      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
        if (event.error !== 'no-speech') {
          toast({ variant: "destructive", title: t.errorGeneral });
        }
      };

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInput(transcript);
          setTimeout(() => sendMessage(transcript), 600);
        }
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [language, t.errorGeneral]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      if (!recognitionRef.current) {
        toast({ variant: "destructive", title: t.speechNotSupported });
        return;
      }
      recognitionRef.current.lang = language === 'hi' ? 'hi-IN' : language === 'te' ? 'te-IN' : 'en-US';
      recognitionRef.current.start();
    }
  };

  const isBusyError = (error: any) => {
    const msg = error.message?.toLowerCase() || '';
    return msg.includes('quota') || 
           msg.includes('429') || 
           msg.includes('503') || 
           msg.includes('unavailable') ||
           msg.includes('high demand') ||
           msg.includes('overloaded');
  };

  const sendMessage = async (text?: string) => {
    const messageText = text || input;
    if (!messageText.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: messageText };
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

      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'bot', content: response.answer }]);
    } catch (error: any) {
      const isBusy = isBusyError(error);
      const errorMsg = isBusy ? t.errorQuota : t.errorGeneral;
      toast({
        variant: "destructive",
        title: errorMsg,
      });
      setMessages(prev => [...prev, { id: (Date.now() + 2).toString(), role: 'bot', content: errorMsg }]);
    } finally {
      setLoading(false);
    }
  };

  const speakMessage = async (text: string, id: string) => {
    if (currentlySpeaking === id) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      setCurrentlySpeaking(null);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    setIsAudioLoading(id);
    try {
      const { audioUri } = await textToSpeech({ text, language: language as any });
      
      const newAudio = new window.Audio(audioUri);
      audioRef.current = newAudio;
      
      newAudio.onplay = () => {
        setCurrentlySpeaking(id);
        setIsAudioLoading(null);
      };
      
      newAudio.onended = () => {
        setCurrentlySpeaking(null);
        audioRef.current = null;
      };
      
      newAudio.onerror = () => {
        setIsAudioLoading(null);
        setCurrentlySpeaking(null);
      };

      newAudio.play();
    } catch (error) {
      console.error("TTS failed", error);
      setIsAudioLoading(null);
      toast({ variant: "destructive", title: t.errorGeneral });
    }
  };

  const suggestionQuestions = {
    en: ["Is it safe to eat?", "Will it spread?", "Where to buy medicine?", "Home remedies?"],
    hi: ["क्या यह खाने के लिए सुरक्षित है?", "क्या यह फैलेगा?", "दవా कहाँ से खरीदें?", "घरेलू उपचार?"],
    te: ["ఇది తినడం సురక్షితమేనా?", "ఇది వ్యాపిస్తుందా?", "మందులు ఎక్కడ కొనాలి?", "ఇంటి చిట్కాలు?"]
  };

  const suggestions = suggestionQuestions[language as keyof typeof suggestionQuestions] || suggestionQuestions['en'];

  return (
    <Card className="rounded-[3rem] border-none overflow-hidden shadow-2xl bg-white border border-gray-100">
      <CardContent className="p-0">
        <ScrollArea className="h-[480px] p-6" ref={scrollRef}>
          <div className="space-y-6">
            {messages.map((msg, i) => (
              <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-[#587e32]' : 'bg-[#facc15]'}`}>
                  {msg.role === 'user' ? <User className="text-white w-6 h-6" /> : <Bot className="text-[#587e32] w-6 h-6" />}
                </div>
                <div className={`p-4 rounded-[1.8rem] max-w-[82%] shadow-sm ${msg.role === 'user' ? 'bg-[#587e32] text-white rounded-tr-none' : 'bg-muted/50 text-foreground rounded-tl-none border border-gray-100'}`}>
                  <p className="text-sm font-bold leading-relaxed">{msg.content}</p>
                  {msg.role === 'bot' && msg.id !== 'welcome' && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className={`h-9 w-9 mt-4 rounded-full transition-all ${currentlySpeaking === msg.id ? 'bg-red-500 text-white hover:bg-red-600 scale-110' : 'text-[#587e32] hover:bg-[#587e32]/10 bg-[#587e32]/5'}`} 
                      onClick={() => speakMessage(msg.content, msg.id)}
                      disabled={isAudioLoading !== null && isAudioLoading !== msg.id}
                    >
                      {isAudioLoading === msg.id ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : currentlySpeaking === msg.id ? (
                        <Square className="h-5 w-5 fill-current" />
                      ) : (
                        <Volume2 className="h-5 w-5" />
                      )}
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#facc15] flex items-center justify-center animate-pulse">
                  <Bot className="text-[#587e32] w-6 h-6" />
                </div>
                <div className="bg-muted/30 p-5 rounded-[1.8rem] rounded-tl-none flex items-center gap-2 border border-dashed border-gray-200">
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 bg-[#587e32]/40 rounded-full animate-bounce"></span>
                    <span className="w-2.5 h-2.5 bg-[#587e32]/40 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-2.5 h-2.5 bg-[#587e32]/40 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="p-4 border-t bg-muted/10">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {suggestions.map((q, i) => (
              <Button 
                key={i} 
                variant="outline" 
                size="sm" 
                className="whitespace-nowrap rounded-full text-[10px] font-black uppercase h-10 border-[#587e32]/10 bg-white hover:bg-[#587e32]/5 text-[#587e32] shadow-sm px-4"
                onClick={() => sendMessage(q)}
                disabled={loading}
              >
                {q}
              </Button>
            ))}
          </div>
        </div>

        <div className="p-5 border-t flex gap-3 items-center bg-white">
          <Button 
            variant="outline" 
            size="icon" 
            className={`rounded-full shrink-0 h-14 w-14 transition-all ${isListening ? 'bg-red-500 text-white border-none shadow-xl animate-mic-pulse' : 'border-[#587e32]/10 text-[#587e32] hover:bg-[#587e32]/5 bg-gray-50'}`}
            onClick={toggleListening}
          >
            {isListening ? <Square className="h-7 w-7 fill-current" /> : <Mic className="h-7 w-7" />}
          </Button>
          <div className="flex-1 relative">
            <Input 
              placeholder={isListening ? t.listening : (language === 'hi' ? 'अपना प्रश्न पूछें...' : language === 'te' ? 'మీ ప్రశ్నను అడగండి...' : 'Ask Kisan Mitra...')} 
              className={`rounded-full h-14 border-none px-6 font-bold focus-visible:ring-0 shadow-inner transition-colors pr-14 ${isListening ? 'bg-red-50 text-red-600' : 'bg-muted/50'}`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              disabled={isListening}
            />
            <Button 
              className="absolute right-1 top-1 rounded-full h-12 w-12 p-0 bg-[#587e32] hover:bg-[#466528] shadow-lg shrink-0 transition-transform active:scale-90"
              onClick={() => sendMessage()}
              disabled={loading || isListening || !input.trim()}
            >
              <Send className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
