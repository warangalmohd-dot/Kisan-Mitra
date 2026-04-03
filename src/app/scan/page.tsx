
"use client";

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Camera, Upload, Loader2, Volume2, MessageSquare, AlertCircle, ShieldCheck, RefreshCcw } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { detectPlantDiseaseFromImage, DetectPlantDiseaseFromImageOutput } from '@/ai/flows/detect-plant-disease-from-image-flow';
import { generateTreatmentRecommendations, GenerateTreatmentRecommendationsOutput } from '@/ai/flows/generate-treatment-recommendations-flow';
import { ChatbotInterface } from '@/components/chatbot-interface';
import { useLanguage } from '@/components/language-context';
import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';

export default function ScanPage() {
  const { language, t } = useLanguage();
  const { user } = useUser();
  const firestore = useFirestore();
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchingRecs, setFetchingRecs] = useState(false);
  const [diagnosis, setDiagnosis] = useState<DetectPlantDiseaseFromImageOutput | null>(null);
  const [recommendations, setRecommendations] = useState<GenerateTreatmentRecommendationsOutput | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUri = e.target?.result as string;
        setImage(dataUri);
        processImage(dataUri);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async (dataUri: string) => {
    setLoading(true);
    setDiagnosis(null);
    setRecommendations(null);
    try {
      const result = await detectPlantDiseaseFromImage({ photoDataUri: dataUri });
      setDiagnosis(result);
    } catch (error) {
      console.error("Diagnosis failed", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (diagnosis) {
      const fetchRecs = async () => {
        setFetchingRecs(true);
        try {
          const treatment = await generateTreatmentRecommendations({
            diseaseName: diagnosis.diseaseName,
            cropType: "General Crop",
            severityLevel: diagnosis.severityLevel as any,
            localWeatherConditions: "Hot and Humid",
            location: "Local Farm",
            language: language as any
          });
          setRecommendations(treatment);

          if (user && firestore) {
            addDocumentNonBlocking(collection(firestore, 'users', user.uid, 'diagnosisHistory'), {
              userId: user.uid,
              diagnosisDateTime: new Date().toISOString(),
              plantImageUrl: image,
              cropType: "General Crop",
              diseaseName: diagnosis.diseaseName,
              confidenceScore: diagnosis.confidenceScore,
              severityLevel: diagnosis.severityLevel,
              organicTreatment: treatment.recommendations.find(r => r.type === 'organic')?.solutionName || '',
              chemicalTreatment: treatment.recommendations.find(r => r.type === 'chemical')?.solutionName || '',
              treatmentDosageAndTiming: treatment.recommendations[0]?.dosage || '',
              generalAdvice: treatment.generalAdvice
            });
          }
        } catch (error) {
          console.error("Failed to fetch recommendations", error);
        } finally {
          setFetchingRecs(false);
        }
      };
      fetchRecs();
    }
  }, [diagnosis, language, user, firestore, image]);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const langMap: Record<string, string> = { en: 'en-US', hi: 'hi-IN', te: 'te-IN' };
      utterance.lang = langMap[language] || 'en-US';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleReset = () => {
    setImage(null);
    setDiagnosis(null);
    setRecommendations(null);
  };

  return (
    <div className="min-h-screen bg-[#fcfcf9] pb-24">
      <header className="sticky top-0 z-50 bg-[#587e32] text-white p-4 flex items-center gap-3 shadow-md">
        <Link href="/">
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 rounded-full">
            <ArrowLeft className="h-6 w-6" />
          </Button>
        </Link>
        <h1 className="text-xl font-bold">{t.appName}</h1>
      </header>

      <main className="p-4 max-w-2xl mx-auto space-y-6">
        {!image && (
          <div className="space-y-6 pt-10">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-black text-[#587e32] tracking-tight">{t.checkPlant}</h2>
              <p className="text-muted-foreground font-medium">{t.takePhoto}</p>
            </div>
            <div 
              className="aspect-square w-full rounded-[3rem] border-4 border-dashed border-[#587e32]/20 bg-white flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-[#587e32]/5 transition-all shadow-sm active:scale-95"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="bg-[#587e32]/10 p-8 rounded-full">
                <Camera className="h-20 w-20 text-[#587e32]" />
              </div>
              <p className="font-black text-[#587e32] uppercase tracking-wider">{t.tapCapture}</p>
              <input 
                type="file" 
                accept="image/*" 
                capture="environment" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={handleImageUpload} 
              />
            </div>
            <Button 
              variant="outline" 
              className="w-full h-16 text-lg rounded-2xl gap-2 border-[#587e32]/20 font-bold text-[#587e32]"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-6 w-6" />
              {t.uploadGallery}
            </Button>
          </div>
        )}

        {image && loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="relative">
              <Loader2 className="h-16 w-16 text-[#587e32] animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <RefreshCcw className="h-6 w-6 text-[#587e32]/40" />
              </div>
            </div>
            <div className="text-center">
              <h3 className="text-2xl font-black text-[#587e32]">{t.analyzing}</h3>
              <p className="text-muted-foreground font-medium">{t.analyzingDesc}</p>
            </div>
          </div>
        )}

        {image && diagnosis && !loading && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="overflow-hidden rounded-[2.5rem] border-none shadow-xl bg-white">
              <div className="relative aspect-video w-full">
                <Image src={image} alt="Diagnosis" fill className="object-cover" />
                <div className="absolute top-4 right-4">
                   <Badge className="bg-[#587e32] text-white px-4 py-1.5 rounded-full font-bold shadow-lg border-none uppercase">
                      {diagnosis.severityLevel} {t.severity}
                   </Badge>
                </div>
              </div>
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <div className="space-y-1">
                    <p className="text-xs font-black text-muted-foreground uppercase tracking-widest">{t.diagnosis}</p>
                    <h2 className="text-3xl font-black text-[#587e32] leading-none">{diagnosis.diseaseName}</h2>
                  </div>
                  <div className="text-right bg-[#587e32]/5 p-3 rounded-2xl border border-[#587e32]/10">
                    <div className="text-[10px] font-black text-[#587e32] uppercase tracking-tighter">{t.confidence}</div>
                    <div className="text-2xl font-black text-[#587e32]">{(diagnosis.confidenceScore * 100).toFixed(0)}%</div>
                  </div>
                </div>

                {fetchingRecs ? (
                  <div className="flex items-center justify-center py-8 gap-3 bg-muted/30 rounded-3xl animate-pulse">
                    <Loader2 className="h-5 w-5 animate-spin text-[#587e32]" />
                    <span className="text-sm font-bold text-[#587e32]">{t.loading}</span>
                  </div>
                ) : recommendations ? (
                  <div className="space-y-4">
                    <Button 
                      className="w-full h-14 rounded-2xl gap-3 bg-[#facc15] hover:bg-[#eab308] text-[#587e32] font-black shadow-lg border-none transition-all active:scale-95"
                      onClick={() => speak(recommendations.generalAdvice)}
                    >
                      <Volume2 className="h-7 w-7" />
                      {t.listenAdvice}
                    </Button>
                    <div className="p-5 bg-[#587e32]/5 rounded-3xl border border-[#587e32]/10">
                       <p className="text-[#587e32] leading-relaxed font-medium italic text-lg">
                        "{recommendations.generalAdvice}"
                      </p>
                    </div>
                  </div>
                ) : null}
              </CardContent>
            </Card>

            {recommendations && !fetchingRecs && (
              <Tabs defaultValue="organic" className="w-full">
                <TabsList className="grid w-full grid-cols-2 rounded-2xl h-14 mb-4 bg-[#587e32]/10 p-1.5">
                  <TabsTrigger value="organic" className="rounded-xl font-black text-xs uppercase data-[state=active]:bg-[#587e32] data-[state=active]:text-white transition-all">{t.organic}</TabsTrigger>
                  <TabsTrigger value="chemical" className="rounded-xl font-black text-xs uppercase data-[state=active]:bg-[#587e32] data-[state=active]:text-white transition-all">{t.chemical}</TabsTrigger>
                </TabsList>
                
                {['organic', 'chemical'].map(type => (
                  <TabsContent key={type} value={type} className="mt-0 space-y-4">
                      {recommendations.recommendations.filter(r => r.type === type).map((rec, i) => (
                        <Card key={i} className="rounded-3xl border-none bg-white shadow-md overflow-hidden">
                          <CardHeader className="pb-3 bg-muted/20">
                            <CardTitle className="text-lg font-black text-[#587e32] flex items-center gap-3">
                              <div className={`p-2 rounded-xl ${type === 'organic' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                                {type === 'organic' ? <ShieldCheck className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
                              </div>
                              {rec.solutionName}
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">{t.dosage}</p>
                                <p className="font-bold text-[#587e32]">{rec.dosage}</p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">{t.timing}</p>
                                <p className="font-bold text-[#587e32]">{rec.applicationTiming}</p>
                              </div>
                            </div>
                            <div className="pt-2 border-t border-dashed">
                              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider mb-1">{t.notes}</p>
                              <p className="text-sm text-gray-600 font-medium leading-relaxed">{rec.additionalNotes}</p>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                      {recommendations.recommendations.filter(r => r.type === type).length === 0 && (
                        <div className="p-8 text-center bg-white rounded-3xl opacity-50">
                          <p className="font-bold text-muted-foreground">No {type} solutions found.</p>
                        </div>
                      )}
                  </TabsContent>
                ))}
              </Tabs>
            )}

            <div className="pt-6">
              <div className="flex items-center gap-3 mb-4 px-1">
                <div className="bg-[#587e32] p-2 rounded-xl">
                  <MessageSquare className="text-white h-5 w-5" />
                </div>
                <h3 className="text-2xl font-black text-[#587e32] tracking-tight">{t.askQuestions}</h3>
              </div>
              <ChatbotInterface 
                diseaseName={diagnosis.diseaseName} 
                severityLevel={diagnosis.severityLevel} 
                confidenceScore={diagnosis.confidenceScore * 100}
                language={language as any}
                treatmentRecommendations={recommendations?.recommendations.map(r => r.solutionName).join(', ') || ''}
              />
            </div>

            <Button variant="outline" className="w-full h-14 rounded-2xl font-black text-[#587e32] border-[#587e32]/20 hover:bg-[#587e32]/5 mb-10" onClick={handleReset}>
              {t.reset}
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
