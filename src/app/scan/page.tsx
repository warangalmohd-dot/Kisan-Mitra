"use client";

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Camera, Upload, Loader2, Volume2, MessageSquare, AlertCircle, ShieldCheck } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { detectPlantDiseaseFromImage, DetectPlantDiseaseFromImageOutput } from '@/ai/flows/detect-plant-disease-from-image-flow';
import { generateTreatmentRecommendations, GenerateTreatmentRecommendationsOutput } from '@/ai/flows/generate-treatment-recommendations-flow';
import { ChatbotInterface } from '@/components/chatbot-interface';

export default function ScanPage() {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchingRecs, setFetchingRecs] = useState(false);
  const [diagnosis, setDiagnosis] = useState<DetectPlantDiseaseFromImageOutput | null>(null);
  const [recommendations, setRecommendations] = useState<GenerateTreatmentRecommendationsOutput | null>(null);
  const [language, setLanguage] = useState<'en' | 'hi' | 'te' | 'ur'>('en');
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
    try {
      const result = await detectPlantDiseaseFromImage({ photoDataUri: dataUri });
      setDiagnosis(result);
      // Recommendations will be fetched by the useEffect hook watching diagnosis and language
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
            cropType: "General Vegetable",
            severityLevel: diagnosis.severityLevel as 'low' | 'medium' | 'high',
            localWeatherConditions: "Hot and Humid",
            location: "Andhra Pradesh, India",
            language: language
          });
          setRecommendations(treatment);
        } catch (error) {
          console.error("Failed to fetch recommendations", error);
        } finally {
          setFetchingRecs(false);
        }
      };
      fetchRecs();
    }
  }, [diagnosis, language]);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      const langMap: Record<string, string> = { en: 'en-US', hi: 'hi-IN', te: 'te-IN', ur: 'ur-PK' };
      utterance.lang = langMap[language] || 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleReset = () => {
    setImage(null);
    setDiagnosis(null);
    setRecommendations(null);
  };

  return (
    <div className="min-h-screen bg-background pb-10">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft className="h-6 w-6" />
            </Button>
          </Link>
          <h1 className="text-xl font-bold">Plant Doctor</h1>
        </div>
        <div className="flex gap-1">
           {['en', 'hi', 'te', 'ur'].map(lang => (
             <Button 
                key={lang}
                variant={language === lang ? 'default' : 'outline'} 
                size="sm" 
                className="text-[10px] h-7 px-2 uppercase font-bold"
                onClick={() => setLanguage(lang as any)}
             >
               {lang}
             </Button>
           ))}
        </div>
      </header>

      <main className="p-4 max-w-2xl mx-auto space-y-6">
        {!image && (
          <div className="space-y-6 pt-10">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">Check Your Plant</h2>
              <p className="text-muted-foreground">Take a clear photo of the leaf</p>
            </div>
            <div 
              className="aspect-square w-full rounded-3xl border-4 border-dashed border-primary/20 bg-white flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-primary/5 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera className="h-20 w-20 text-primary/40" />
              <p className="font-medium text-primary/60">Tap to Capture Leaf</p>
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
              className="w-full h-16 text-lg rounded-2xl gap-2 border-primary/20"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-6 w-6" />
              Upload from Gallery
            </Button>
          </div>
        )}

        {image && loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="h-12 w-12 text-primary animate-spin" />
            <div className="text-center">
              <h3 className="text-xl font-bold">Analyzing Plant...</h3>
              <p className="text-muted-foreground">Our AI pathologist is checking the symptoms.</p>
            </div>
          </div>
        )}

        {image && diagnosis && !loading && (
          <div className="space-y-6">
            <Card className="overflow-hidden rounded-3xl border-none shadow-xl bg-white">
              <div className="relative aspect-video w-full">
                <Image src={image} alt="Diagnosis" fill className="object-cover" />
              </div>
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <Badge variant="outline" className="mb-2 bg-primary/10 text-primary border-none uppercase font-bold">
                      {diagnosis.severityLevel} Severity
                    </Badge>
                    <h2 className="text-2xl font-bold text-primary">{diagnosis.diseaseName}</h2>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-muted-foreground uppercase">Confidence</div>
                    <div className="text-2xl font-black text-primary">{(diagnosis.confidenceScore * 100).toFixed(0)}%</div>
                  </div>
                </div>

                {fetchingRecs ? (
                  <div className="flex items-center justify-center py-4 gap-2">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    <span className="text-sm font-medium">Translating advice...</span>
                  </div>
                ) : recommendations ? (
                  <>
                    <Button 
                      className="w-full h-14 rounded-2xl gap-2 bg-accent hover:bg-accent/90 text-accent-foreground font-bold shadow-md mb-4"
                      onClick={() => speak(recommendations.generalAdvice)}
                    >
                      <Volume2 className="h-6 w-6" />
                      Listen to Advice (TTS)
                    </Button>
                    <p className="text-muted-foreground leading-relaxed italic">
                      "{recommendations.generalAdvice}"
                    </p>
                  </>
                ) : null}
              </CardContent>
            </Card>

            {recommendations && !fetchingRecs && (
              <Tabs defaultValue="organic" className="w-full">
                <TabsList className="grid w-full grid-cols-2 rounded-xl h-12 mb-4 bg-primary/10">
                  <TabsTrigger value="organic" className="rounded-lg font-bold data-[state=active]:bg-primary data-[state=active]:text-white">Organic Solution</TabsTrigger>
                  <TabsTrigger value="chemical" className="rounded-lg font-bold data-[state=active]:bg-primary data-[state=active]:text-white">Chemical Solution</TabsTrigger>
                </TabsList>
                
                {['organic', 'chemical'].map(type => (
                  <TabsContent key={type} value={type} className="mt-0">
                    <div className="space-y-4">
                      {recommendations.recommendations.filter(r => r.type === type).map((rec, i) => (
                        <Card key={i} className="rounded-2xl border-primary/10 bg-white">
                          <CardHeader className="pb-2">
                            <CardTitle className="text-lg flex items-center gap-2">
                              {type === 'organic' ? <ShieldCheck className="text-green-500 h-5 w-5" /> : <AlertCircle className="text-orange-500 h-5 w-5" />}
                              {rec.solutionName}
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-3">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-xs font-bold text-muted-foreground uppercase">Dosage</p>
                                <p className="font-medium">{rec.dosage}</p>
                              </div>
                              <div>
                                <p className="text-xs font-bold text-muted-foreground uppercase">Timing</p>
                                <p className="font-medium">{rec.applicationTiming}</p>
                              </div>
                            </div>
                            <div>
                              <p className="text-xs font-bold text-muted-foreground uppercase">Important Notes</p>
                              <p className="text-sm text-muted-foreground">{rec.additionalNotes}</p>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            )}

            <div className="pt-6">
              <h3 className="text-xl font-bold flex items-center gap-2 mb-4">
                <MessageSquare className="text-primary h-6 w-6" />
                Ask More Questions
              </h3>
              <ChatbotInterface 
                diseaseName={diagnosis.diseaseName} 
                severityLevel={diagnosis.severityLevel} 
                confidenceScore={diagnosis.confidenceScore * 100}
                language={language}
                treatmentRecommendations={recommendations?.recommendations.map(r => r.solutionName).join(', ') || ''}
              />
            </div>

            <Button variant="outline" className="w-full h-14 rounded-2xl font-bold" onClick={handleReset}>
              Reset & Scan Another
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
