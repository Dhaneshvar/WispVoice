import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { apiUrl } from "@/lib/api";
import {
  Pencil,
  Eraser,
  Undo2,
  Trash2,
  Send,
  Sparkles,
  Volume2,
  X,
  Check,
  Download,
  Loader2
} from "lucide-react";
import type { DrawingPrediction } from "@/types/aac";
import type { ToneMode } from "@/components/ToneModeSelector";

const brushSizes = [4, 8, 16];
const colors = ["#2C3E50", "#E74C3C", "#3498DB", "#27AE60", "#F39C12", "#9B59B6", "#1ABC9C", "#E67E22"];

interface DrawTabProps {
  toneMode: ToneMode;
}

interface CanvasState {
  imageData: ImageData;
}

export default function DrawTab({ toneMode }: DrawTabProps) {
  const { t, i18n } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushSize, setBrushSize] = useState(8);
  const [brushColor, setBrushColor] = useState(colors[0]);
  const [isEraser, setIsEraser] = useState(false);
  const [predictions, setPredictions] = useState<DrawingPrediction[]>([]);
  const [collectedWords, setCollectedWords] = useState<{ text: string; thumbnail?: string }[]>([]);
  const [generatedSentences, setGeneratedSentences] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [undoStack, setUndoStack] = useState<CanvasState[]>([]);
  const lastPos = useRef({ x: 0, y: 0 });

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);

  // Save canvas state for undo
  const saveState = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setUndoStack(prev => [...prev.slice(-19), { imageData }]);
  }, []);

  // Undo last action
  const handleUndo = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas || undoStack.length === 0) return;
    
    const newStack = [...undoStack];
    const lastState = newStack.pop();
    
    if (lastState) {
      ctx.putImageData(lastState.imageData, 0, 0);
      setUndoStack(newStack);
    }
  }, [undoStack]);

  // Save canvas as image
  const handleSave = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const link = document.createElement('a');
    link.download = `drawing-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, []);

  const getCanvasCoords = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    
    if ('touches' in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    }
    
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    saveState();
    const coords = getCanvasCoords(e);
    lastPos.current = coords;
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;

    const coords = getCanvasCoords(e);
    
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(coords.x, coords.y);
    ctx.strokeStyle = isEraser ? '#FFFFFF' : brushColor;
    ctx.lineWidth = isEraser ? brushSize * 2 : brushSize;
    ctx.stroke();
    
    lastPos.current = coords;
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    saveState();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;
    
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setPredictions([]);
  };

  // Get tone instruction for AI
  const getToneInstruction = (tone: ToneMode): string => {
    const toneInstructions: Record<ToneMode, string> = {
      soft: "Respond in a gentle, calm, and soothing manner.",
      angry: "Respond with an assertive, emphatic, and intense tone.",
      happy: "Respond in a cheerful, enthusiastic, and positive way.",
      sad: "Respond with a somber, melancholic, and empathetic tone.",
      urgent: "Respond with urgency and importance, emphasizing immediacy.",
      friendly: "Respond in a warm, welcoming, and conversational manner."
    };
    return toneInstructions[tone];
  };

  // Analyze drawing with AI
  const analyzeDrawing = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    setIsAnalyzing(true);
    setPredictions([]);
    
    try {
      // Get base64 image from canvas
      const base64Image = canvas.toDataURL('image/png');
      
      const response = await fetch(apiUrl('/api/draw-identify'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
                        
                    image: base64Image
                  }
            
            )
      })

      const data = await response.json();
      console.log("data", data);
      // result is a JSON string like: [{"label":"rock","confidence":0.8}]
      let label = "drawing";
      try {
        const parsed = JSON.parse(data.result);
        label = (Array.isArray(parsed) ? parsed[0]?.label : parsed?.label) || "drawing";
      } catch {
        label = String(data.result || "drawing").trim() || "drawing";
      }
      setPredictions([...predictions, { label, confidence: 0.9 }]);
      
      // // Parse JSON from response
      // const jsonMatch = content.match(/\{[\s\S]*"predictions"[\s\S]*\}/);
      // if (jsonMatch) {
      //   const parsed = JSON.parse(jsonMatch[0]);
      //   if (parsed.predictions && Array.isArray(parsed.predictions)) {
      //     setPredictions(parsed.predictions);
      //   }
      // }
    } catch (error) {
      console.error('Error analyzing drawing:', error);
      // Fallback predictions
      setPredictions([
        { label: "drawing", confidence: 0.5 }
      ]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const selectPrediction = (prediction: DrawingPrediction) => {
    const canvas = canvasRef.current;
    const thumbnail = canvas?.toDataURL('image/png');
    
    setCollectedWords(prev => [...prev, { text: prediction.label, thumbnail }]);
    clearCanvas();
    setPredictions([]);
  };

  const removeWord = (index: number) => {
    setCollectedWords(prev => prev.filter((_, i) => i !== index));
  };

  const generateSentence = async () => {
    // Only call API when >= 2 words are collected
    if (collectedWords.length < 2) return;
    
    const words = collectedWords.map(w => w.text);
    setIsGenerating(true);
    setAiError(null);
    
    try {
  const response = await fetch(apiUrl("/api/drawComplete"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ words, tone: toneMode })
  });

  const text = await response.text();
  console.log("RAW RESPONSE:", text);

  if (!text) {
    throw new Error("Empty response from server");
  }

  const data = JSON.parse(text);

  if (data.success && data.result) {
    console.log("Result:", data.result);

    // data.result is a STRING → parse it
    const sentences: string[] = Array.isArray(data.result)
      ? data.result
      : JSON.parse(data.result);

    setGeneratedSentences(sentences);
  } else {
    throw new Error(data.error || "AI generation failed");
  }

} catch (error) {
  console.error("Error generating suggestions:", error);
  setAiError(t("draw.aiError"));

  // ✅ Fallback sentences
  setGeneratedSentences([
    `I see a ${words.join(" and a ")}`,
    `There is a ${words.join(", a ")} here`,
    words.length > 1
      ? `The ${words[0]} is near the ${words.slice(1).join(" and ")}`
      : `This looks like a ${words[0]}`
  ]);
}
 finally {
      setIsGenerating(false);
    }
  };

  const speakSentence = (sentence: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.rate = 0.9;
      
      const voices = window.speechSynthesis.getVoices();
      const langCode = i18n.language;
      const voice = voices.find(v => v.lang.startsWith(langCode)) || voices[0];
      if (voice) utterance.voice = voice;
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const startNewDrawing = () => {
    setCollectedWords([]);
    setGeneratedSentences([]);
    setUndoStack([]);
    clearCanvas();
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col lg:flex-row gap-4 p-4">
      {/* Left: Drawing Canvas */}
      <div className="flex-1 flex flex-col bg-card rounded-xl border border-border overflow-hidden min-w-0">
        {/* Toolbar */}
        <div className="p-3 border-b border-border flex items-center gap-3 flex-wrap">
          {/* Brush/Eraser Toggle */}
          <div className="flex bg-muted rounded-lg p-1">
            <button
              onClick={() => setIsEraser(false)}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                !isEraser ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"
              }`}
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsEraser(true)}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                isEraser ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"
              }`}
            >
              <Eraser className="w-4 h-4" />
            </button>
          </div>

          {/* Brush Sizes */}
          <div className="flex items-center gap-1">
            {brushSizes.map(size => (
              <button
                key={size}
                onClick={() => setBrushSize(size)}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                  brushSize === size ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80"
                }`}
              >
                <div
                  className="rounded-full bg-current"
                  style={{ width: size / 2 + 2, height: size / 2 + 2 }}
                />
              </button>
            ))}
          </div>

          {/* Colors */}
          <div className="flex items-center gap-1">
            {colors.slice(0, 6).map(color => (
              <button
                key={color}
                onClick={() => {
                  setBrushColor(color);
                  setIsEraser(false);
                }}
                className={`w-7 h-7 rounded-full transition-transform hover:scale-110 ${
                  brushColor === color && !isEraser ? "ring-2 ring-primary ring-offset-2" : ""
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>

          <div className="flex-1" />

          {/* Actions */}
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            title={t("draw.undo")}
          >
            <Undo2 className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleSave}
            title={t("draw.save")}
          >
            <Download className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={clearCanvas}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>

        {/* Canvas */}
        <div className="flex-1 relative bg-canvas-bg min-h-0">
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
          />
        </div>

        {/* Submit Drawing */}
        <div className="p-3 border-t border-border flex items-center justify-between gap-3 bg-muted/30">
          <p className="text-sm text-muted-foreground truncate">
            {t("draw.drawAndClick")}
          </p>
          <Button
            variant="default"
            onClick={analyzeDrawing}
            disabled={isAnalyzing}
            className="gap-2 shrink-0"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="hidden sm:inline">{t("draw.analyzing")}</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">{t("draw.analyzeDrawing")}</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Right: Recognition & Words */}
      <div className="w-full lg:w-96 flex flex-col gap-4 min-w-0">
        {/* Predictions */}
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-accent shrink-0" />
            <span className="font-medium truncate">{t("draw.recognizedAs")}</span>
          </div>
          
          {predictions.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              {t("draw.drawToSee")}
            </p>
          ) : (
            <div className="space-y-2">
              {predictions.map((pred, i) => (
                <motion.button
                  key={pred.label}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  onClick={() => selectPrediction(pred)}
                  className="w-full p-3 rounded-xl bg-suggestion-bg border border-suggestion-border hover:border-primary/50 transition-all flex items-center justify-between"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* <span className="text-2xl shrink-0">{pred.emoji}</span> */}
                    <span className="font-medium truncate">{pred.label}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm text-muted-foreground">
                      {Math.round(pred.confidence * 100)}%
                    </span>
                    <Check className="w-4 h-4 text-secondary" />
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>

        {/* Collected Words */}
        <div className="bg-card rounded-xl border border-border p-4 flex-1 min-h-0 overflow-hidden flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <span className="font-medium truncate">{t("draw.collectedWords")}</span>
            <span className="text-sm text-muted-foreground shrink-0">{collectedWords.length} {t("draw.words")}</span>
          </div>
          
          {collectedWords.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              {t("draw.selectRecognized")}
            </p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2 mb-4 overflow-auto">
                <AnimatePresence mode="popLayout">
                  {collectedWords.map((word, i) => (
                    <motion.span
                      key={`${word.text}-${i}`}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-word-noun border-2 border-primary/30 text-sm font-medium max-w-full"
                    >
                      <span className="truncate">{word.text}</span>
                      <button
                        onClick={() => removeWord(i)}
                        className="w-4 h-4 rounded-full bg-foreground/10 hover:bg-foreground/20 flex items-center justify-center shrink-0"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </motion.span>
                  ))}
                </AnimatePresence>
              </div>

              <Button
                variant="default"
                className="w-full gap-2"
                onClick={generateSentence}
                disabled={collectedWords.length < 2 || isGenerating}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t("draw.generating")}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    {t("draw.generateSentence")}
                  </>
                )}
              </Button>
              {aiError && (
                <p className="text-xs text-destructive mt-2 text-center">{aiError}</p>
              )}
            </>
          )}
        </div>

        {/* Generated Sentences */}
        {generatedSentences.length > 0 && (
          <div className="bg-card rounded-xl border border-border p-4">
            <span className="font-medium mb-3 block truncate">{t("draw.aiSentences")}</span>
            <div className="space-y-2">
              {generatedSentences.map((sentence, i) => (
                <motion.button
                  key={sentence}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  onClick={() => speakSentence(sentence)}
                  className="w-full p-3 rounded-xl bg-suggestion-bg border border-suggestion-border hover:border-primary/50 transition-all text-left flex items-center justify-between gap-2"
                >
                  <span className="font-medium truncate">"{sentence}"</span>
                  <Volume2 className="w-4 h-4 text-muted-foreground shrink-0" />
                </motion.button>
              ))}
            </div>
            
            <Button
              variant="secondary"
              className="w-full mt-3 gap-2"
              onClick={startNewDrawing}
            >
              <Pencil className="w-4 h-4" />
              {t("draw.startNewDrawing")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
