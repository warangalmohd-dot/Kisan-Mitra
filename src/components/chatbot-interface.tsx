"use client";

import { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2, Volume2, Mic, Square, MicOff } from 'lucide-react';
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

  // Initialize Speech Recognition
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
          // Auto-send if it's a clear result
          setTimeout(() => sendMessage(transcript), 500);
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
      // Set language based on user selection
      recognitionRef.current.lang = language === 'hi' ? 'hi-IN' : language === 'te' ? 'te-IN' : 'en-US';
      recognitionRef.current.start();
    }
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
      const isQuotaError = error.message?.includes('quota') || error.message?.includes('429');
      toast({
        variant: "destructive",
        title: isQuotaError ? t.errorQuota : t.errorGeneral,
      });
      setMessages(prev => [...prev, { id: (Date.now() + 2).toString(), role: 'bot', content: isQuotaError ? t.errorQuota : t.errorGeneral }]);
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
        toast({ variant: "destructive", title: t.errorGeneral });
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
    hi: ["क्या यह खाने के लिए सुरक्षित है?", "क्या यह फैलेगा?", "दवा कहाँ से खरीदें?", "घरेलू उपचार?"],
    te: ["ఇది తినడం సురక్షితమేనా?", "ఇది వ్యాపిస్తుందా?", "మందులు ఎక్కడ కొనాలి?", "ఇంటి చిట్కాలు?"]
  };

  const suggestions = suggestionQuestions[language as keyof typeof suggestionQuestions] || suggestionQuestions['en'];

  return (
    <Card className="rounded-[2.5rem] border-none overflow-hidden shadow-xl bg-white">
      <CardContent className="p-0">
        <ScrollArea className="h-[450px] p-6">
          <div className="space-y-6">
            {messages.map((msg, i) => (
              <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-[#587e32]' : 'bg-[#facc15]'}`}>
                  {msg.role === 'user' ? <User className="text-white w-6 h-6" /> : <Bot className="text-[#587e32] w-6 h-6" />}
                </div>
                <div className={`p-4 rounded-[1.5rem] max-w-[85%] shadow-sm ${msg.role === 'user' ? 'bg-[#587e32] text-white rounded-tr-none' : 'bg-muted text-foreground rounded-tl-none border border-[#587e32]/5'}`}>
                  <p className="text-sm font-medium leading-relaxed">{msg.content}</p>
                  {msg.role === 'bot' && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className={`h-8 w-8 mt-3 rounded-full transition-colors ${currentlySpeaking === msg.id ? 'bg-red-500 text-white hover:bg-red-600' : 'text-[#587e32] hover:bg-[#587e32]/10'}`} 
                      onClick={() => speakMessage(msg.content, msg.id)}
                      disabled={isAudioLoading !== null && isAudioLoading !== msg.id}
                    >
                      {isAudioLoading === msg.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : currentlySpeaking === msg.id ? (
                        <Square className="h-4 w-4" />
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-2xl bg-[#facc15] flex items-center justify-center animate-pulse">
                  <Bot className="text-[#587e32] w-6 h-6" />
                </div>
                <div className="bg-muted p-5 rounded-[1.5rem] rounded-tl-none flex items-center gap-3">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-[#587e32]/40 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-[#587e32]/40 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-2 h-2 bg-[#587e32]/40 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="p-4 border-t bg-muted/20">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {suggestions.map((q, i) => (
              <Button 
                key={i} 
                variant="outline" 
                size="sm" 
                className="whitespace-nowrap rounded-full text-[10px] font-black uppercase h-9 border-[#587e32]/20 bg-white hover:bg-[#587e32]/5 text-[#587e32]"
                onClick={() => sendMessage(q)}
                disabled={loading}
              >
                {q}
              </Button>
            ))}
          </div>
        </div>

        <div className="p-4 border-t flex gap-3 items-center bg-white">
          <Button 
            variant="outline" 
            size="icon" 
            className={`rounded-full shrink-0 h-12 w-12 transition-all ${isListening ? 'bg-red-500 text-white border-none animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'border-[#587e32]/20 text-[#587e32] hover:bg-[#587e32]/5'}`}
            onClick={toggleListening}
          >
            {isListening ? <Square className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </Button>
          <Input 
            placeholder={isListening ? t.listening : (language === 'hi' ? 'अपना प्रश्न पूछें...' : language === 'te' ? 'మీ ప్రశ్నను అడగండి...' : 'Ask Kisan Mitra...')} 
            className={`rounded-full h-12 border-none px-6 font-medium focus-visible:ring-[#587e32] transition-colors ${isListening ? 'bg-red-50' : 'bg-muted/50'}`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          />
          <Button 
            className="rounded-full h-12 w-12 p-0 bg-[#587e32] hover:bg-[#466528] shadow-lg shrink-0 transition-transform active:scale-95"
            onClick={() => sendMessage()}
            disabled={loading || isListening}
          >
            <Send className="h-6 w-6" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}