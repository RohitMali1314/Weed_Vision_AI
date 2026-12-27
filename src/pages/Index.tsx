import { useState, useEffect, useRef } from "react";
import { Upload, Loader2, AlertCircle, Sparkles, Leaf, Download, FileText } from "lucide-react";
import { motion } from "framer-motion";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ImageUpload } from "@/components/ImageUpload";
import { ResultsDisplay } from "@/components/ResultsDisplay";
import { DetectionTable } from "@/components/DetectionTable";
import { FieldReviewGuidance } from "@/components/FertilizerRecommendations";
import { SupportChat } from "@/components/SupportChat";
import { WhatsAppShare } from "@/components/WhatsAppShare";
import { NearbyShopLocator } from "@/components/NearbyShopLocator";
import { FeedbackSection } from "@/components/FeedbackSection";
import { DashboardStats } from "@/components/DashboardStats";
import { ScanHistory } from "@/components/ScanHistory";
import { SprayManagement } from "@/components/SprayManagement";
import { FarmProfitCalculator } from "@/components/FarmProfitCalculator";
import { MarketPrices } from "@/components/MarketPrices";
import { AgriStore } from "@/components/AgriStore";
import { HomeHero, ScanGuide } from "@/components/HomeHero";
import { FarmWeather } from "@/components/FarmWeather";
import { FarmNotebook, FarmResources } from "@/components/FarmNotebook";
import { exportScanCsv, parsePrediction, validateImage } from "@/lib/prediction";
import "@/weedvision.css";
import { deviceSupabase as supabase } from "@/lib/deviceSupabase";
import { getDeviceId } from "@/lib/deviceId";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

export interface Detection {
  label: string;
  confidence: number;
  bbox?: [number, number, number, number];
}

export interface PredictionResult {
  detections: Detection[];
  result_image_url: string;
  original_image_url: string;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};

const Index = () => {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingTime, setProcessingTime] = useState(0);
  const [results, setResults] = useState<PredictionResult | null>(null);
  const [scannedAt, setScannedAt] = useState("");
  const [exportingReport, setExportingReport] = useState(false);
  const [scanCount, setScanCount] = useState(0);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const activeRequest = useRef<AbortController | null>(null);
  const previewRef = useRef<string | null>(null);
  const { toast } = useToast();
  const { t } = useTranslation();

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isProcessing) {
      setProcessingTime(0);
      interval = setInterval(() => {
        setProcessingTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isProcessing]);

  useEffect(() => () => {
    activeRequest.current?.abort();
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
  }, []);

  const handleImageSelect = (file: File) => {
    if (activeRequest.current) return;
    const error = validateImage(file);
    if (error) {
      toast({title: t("toast.failed"), description: t(error), variant: "destructive"});
      return;
    }
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = URL.createObjectURL(file);
    setSelectedImage(file);
    setImagePreview(previewRef.current);
    setResults(null);
    setAnalysisError(null);
  };

  const handleProcessImage = async () => {
    if (activeRequest.current) return;
    if (!selectedImage) {
      toast({ title: t("toast.noImage"), description: t("toast.selectImage"), variant: "destructive" });
      return;
    }
    const controller = new AbortController();
    activeRequest.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 120000);
    setIsProcessing(true);
    setAnalysisError(null);
    setResults(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedImage);
      const response = await fetch("https://weed-yolo-backend-weed-yolo-backend.hf.space/predict", {
        method: "POST", body: formData, signal: controller.signal,
      });
      if (!response.ok) throw new Error("Failed to process image");
      const result = parsePrediction(await response.json());
      if (controller.signal.aborted) return;
      setScannedAt(new Date().toISOString());
      setResults(result);
      toast({
        title: t("toast.complete"),
        description: `${t("toast.found")} ${result.detections.length} ${t("toast.detections")}`,
      });
      requestAnimationFrame(() => document.getElementById("results")?.scrollIntoView({ block: "start", behavior: "smooth" }));

      // Saving is independent from inference. A persistence failure must not hide the result.
      try {
        const avgConf = result.detections.length
          ? result.detections.reduce((sum, d) => sum + d.confidence, 0) / result.detections.length : 0;
        const { error } = await supabase.from("scan_history").insert({
          device_id: getDeviceId(),
          detections: result.detections as any,
          fertilizers: [],
          detection_count: result.detections.length,
          avg_confidence: Math.round(avgConf * 100) / 100,
          result_image_url: result.result_image_url,
        }).abortSignal(controller.signal);
        if (error) throw error;
        setScanCount(prev => prev + 1);
      } catch {
        toast({ title: t("upgrade.historySaveError"), description: t("upgrade.historySaveDescription") });
      }
    } catch {
      const message = t(controller.signal.aborted ? "upgrade.analysisTimeout" : "toast.backendError");
      setAnalysisError(message);
      toast({ title: t("toast.failed"), description: message, variant: "destructive" });
    } finally {
      window.clearTimeout(timeout);
      activeRequest.current = null;
      setIsProcessing(false);
    }
  };

  const handleExportReport = async () => {
    if (!results || exportingReport) return;
    setExportingReport(true);
    try {
      const { downloadDetectionReport } = await import("@/lib/detectionReport");
      await downloadDetectionReport(results, scannedAt, imagePreview || undefined);
    } catch { toast({ title: t("upgrade.reportError"), variant: "destructive" }); }
    finally { setExportingReport(false); }
  };

  const handleReset = () => {
    if (activeRequest.current) return;
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
    setSelectedImage(null);
    setImagePreview(null);
    setResults(null);
    setAnalysisError(null);
  };

  return (
    <div className="wv-home min-h-screen">
      <HomeHero />
      <main>
      <section id="scan" aria-labelledby="scan-heading" className="wv-segment wv-section">
        <div className="wv-wrap">
          <div className="mb-5 flex items-end justify-between gap-3 flex-wrap">
            <div><h2 id="scan-heading" className="wv-section-heading">{t("upgrade.scanTitle")}</h2><p className="mt-1 text-sm text-muted-foreground">{t("upgrade.scanDescription")}</p></div>
            <span className="text-xs font-semibold text-primary bg-primary/10 px-3 py-1.5 rounded-full">YOLOv11</span>
          </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_.8fr] gap-5 lg:gap-7">
          {/* Upload Section */}
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Card className="wv-panel min-w-0">
              <CardHeader className="border-b border-border/30 pb-5">
                <CardTitle className="flex items-center gap-3 text-2xl">
                  <div className="p-2.5 bg-primary/15 rounded-xl border border-primary/20">
                    <Upload className="h-5 w-5 text-primary" />
                  </div>
                  {t("upload.title")}
                </CardTitle>
                <CardDescription className="text-base text-muted-foreground">
                  {t("upload.description")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5 p-4 sm:p-6">
                <ImageUpload onImageSelect={handleImageSelect} disabled={isProcessing} />
                {analysisError && <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription role="status">{analysisError}</AlertDescription></Alert>}
                
                {imagePreview && (
                  <motion.div
                    className="space-y-5"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                  >
                    <div className="relative group rounded-xl overflow-hidden">
                      <div className="absolute -inset-0.5 bg-gradient-primary rounded-xl blur opacity-20 group-hover:opacity-40 transition-all duration-500"></div>
                      <img
                        src={imagePreview}
                        alt={t("results.originalImage")}
                        className="relative w-full h-64 md:h-72 object-contain bg-secondary rounded-xl border border-border/50"
                      />
                      <div className="absolute top-3 left-3 glass-subtle px-3 py-1.5 text-sm font-medium text-foreground">
                        ✓ {t("upload.ready")}
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      <Button
                        onClick={handleProcessImage}
                        disabled={isProcessing}
                        className="flex-1 h-12 text-base font-semibold bg-gradient-primary hover:opacity-90 text-primary-foreground shadow-glow hover:shadow-glow-accent transition-all duration-300"
                        size="lg"
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="h-5 w-5 animate-spin mr-2" />
                            {t("upload.analyzing")}
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-5 w-5 mr-2" />
                            {t("upload.analyze")}
                          </>
                        )}
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={handleReset}
                        disabled={isProcessing}
                        className="px-6 h-12 border-border/50 hover:bg-secondary hover:border-primary/30 transition-all duration-300"
                        size="lg"
                      >
                        {t("upload.reset")}
                      </Button>
                    </div>
                    
                    {isProcessing && processingTime >= 5 && (
                      <Alert className="border-warning/40 bg-warning/8 glass-subtle">
                        <AlertCircle className="h-4 w-4 text-warning" />
                        <AlertDescription className="text-warning-foreground">
                          {t("upload.coldStartWarning", "Server is waking up... First requests may take 30-60 seconds on free hosting. Please wait!")}
                          <span className="ml-2 font-mono text-sm">({processingTime}s)</span>
                        </AlertDescription>
                      </Alert>
                    )}
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <ScanGuide />
        </div>

        {/* Results Flow */}
        {results && (
          <motion.div
            id="results"
            className="mt-10 space-y-6 scroll-mt-36"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Detection Results Table */}
            <motion.div variants={itemVariants}>
              <Card className="wv-panel overflow-hidden">
                <CardHeader className="border-b border-border/30">
                  <CardTitle className="flex items-center gap-3 text-xl">
                    <div className="p-2.5 bg-accent/15 rounded-xl border border-accent/20">
                      <span className="text-lg">🔍</span>
                    </div>
                    {t("results.title")}
                  </CardTitle>
                  <CardDescription className="text-base">
                    {t("results.detected")} {results.detections.length} {t("results.instances")}
                  </CardDescription>
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    <Button onClick={handleExportReport} disabled={exportingReport} className="h-11 flex-1 sm:flex-none">
                      {exportingReport ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <FileText className="w-4 h-4 mr-2"/>}{t("upgrade.exportPdf")}
                    </Button>
                    <Button variant="outline" className="h-11 flex-1 sm:flex-none" onClick={() => exportScanCsv(results.detections)}><Download className="w-4 h-4 mr-2"/>{t("upgrade.exportCsv")}</Button>
                  </div>
                  <p className="text-xs text-muted-foreground">{t("upgrade.pdfNote")}</p>
                </CardHeader>
                <CardContent className="p-3 sm:p-6">
                  <DetectionTable detections={results.detections} />
                </CardContent>
              </Card>
            </motion.div>

            {/* Field Analysis Results */}
            <motion.div variants={itemVariants}>
              <ResultsDisplay results={results} />
            </motion.div>
            
            {/* Review guidance: never turn a model label into chemical dosing. */}
            <motion.div variants={itemVariants}>
              <FieldReviewGuidance detections={results.detections} />
            </motion.div>

            {/* Nearby Shop Locator */}
            <motion.div variants={itemVariants}>
              <NearbyShopLocator />
            </motion.div>

            {/* Spray Management */}
            <motion.div variants={itemVariants}>
              <SprayManagement />
            </motion.div>

            {/* WhatsApp Share */}
            <motion.div variants={itemVariants} className="flex justify-center">
              <WhatsAppShare detections={results.detections} />
            </motion.div>
          </motion.div>
        )}
        </div>
      </section>

      <section id="history" aria-labelledby="history-heading" className="wv-wrap wv-section">
        <div className="mb-5"><h2 id="history-heading" className="wv-section-heading">{t("upgrade.dashboardTitle")}</h2><p className="mt-1 text-sm text-muted-foreground">{t("upgrade.dashboardDescription")}</p></div>
        <div className="space-y-5">
          <DashboardStats key={`stats-${scanCount}`} />
          <ScanHistory key={`history-${scanCount}`} onHistoryChanged={() => setScanCount(count => count + 1)} />
        </div>
      </section>

      <FarmNotebook />

      <section id="market" aria-labelledby="market-heading" className="wv-segment wv-section">
        <div className="wv-wrap space-y-5">
          <div><h2 id="market-heading" className="wv-section-heading">{t("upgrade.farmTools")}</h2><p className="mt-1 text-sm text-muted-foreground">{t("upgrade.farmToolsDescription")}</p></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            <MarketPrices />
            <div className="space-y-5 min-w-0"><FarmWeather /><FarmProfitCalculator /></div>
          </div>
        </div>
      </section>

      <section id="store" aria-labelledby="store-heading" className="wv-wrap wv-section">
        <h2 id="store-heading" className="wv-section-heading mb-4">{t("upgrade.navStore")}</h2>
        <AgriStore />
      </section>
      <FarmResources />
      <section id="feedback" aria-label={t("upgrade.feedbackTitle")} className="wv-wrap pb-12"><FeedbackSection /></section>
      </main>

      <SupportChat />
      
      {/* Footer */}
      <footer className="border-t bg-card">
        <div className="wv-wrap py-9">
          <div className="flex items-center justify-center gap-2 text-primary font-bold mb-5"><Leaf className="h-5 w-5"/> WeedVision AI</div>
          <div className="text-center">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              {t("footer.developedBy")}
            </h3>
            <div className="flex flex-wrap justify-center gap-3">
              {["Rohit Mali", "Sakshi Padalkar", "Shivam Narevekar"].map((name) => (
                <span
                  key={name}
                  className="px-5 py-2.5 glass-subtle hover-lift text-foreground font-medium cursor-default"
                >
                  {name}
                </span>
              ))}
            </div>
            <p className="mt-5 text-sm text-muted-foreground">
              {t("footer.tagline")}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
