import { useState, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Upload,
  FolderOpen,
  Volume2,
  VolumeX,
  Trash2,
  Clock,
  Sparkles,
  Loader2
  ,Search, ChevronUp, ChevronDown
} from "lucide-react";
import type { Board, Symbol, Word, Sentence, AISuggestion } from "@/types/aac";
import type { ToneMode } from "@/components/ToneModeSelector";
import SymbolButton from "@/components/solution/SymbolButton";
import WordPill from "@/components/solution/WordPill";
import { parseOBZFile } from "@/lib/obzParser";
import { Progress } from "@/components/ui/progress";
import GhostCamPreview from "@/components/solution/GhostCamPreview";
import { apiUrl } from "@/lib/api";
import ActionFeedback from "@/components/solution/ActionFeedback";
import SketchSpellPanel from "@/components/solution/SketchSpellPanel";
import { getContextualSymbols } from "@/lib/contextualSuggestions";

interface BoardTabProps {
  toneMode: ToneMode;
}

// Sample board data for demo
const sampleBoard: Board = {
  id: "sample-1",
  name: "Core Words",
  symbols: [
    { id: "1", label: "I", type: "noun", backgroundColor: "#E3F2FD" },
    { id: "2", label: "you", type: "noun", backgroundColor: "#E3F2FD" },
    { id: "3", label: "want", type: "verb", backgroundColor: "#E8F5E9" },
    { id: "4", label: "need", type: "verb", backgroundColor: "#E8F5E9" },
    { id: "5", label: "like", type: "verb", backgroundColor: "#E8F5E9" },
    { id: "6", label: "help", type: "verb", backgroundColor: "#E8F5E9" },
    { id: "7", label: "go", type: "verb", backgroundColor: "#E8F5E9" },
    { id: "8", label: "stop", type: "verb", backgroundColor: "#E8F5E9" },
    { id: "9", label: "more", type: "adjective", backgroundColor: "#FFF3E0" },
    { id: "10", label: "different", type: "adjective", backgroundColor: "#FFF3E0" },
    { id: "11", label: "good", type: "adjective", backgroundColor: "#FFF3E0" },
    { id: "12", label: "bad", type: "adjective", backgroundColor: "#FFF3E0" },
    { id: "13", label: "eat", type: "verb", backgroundColor: "#E8F5E9" },
    { id: "14", label: "drink", type: "verb", backgroundColor: "#E8F5E9" },
    { id: "15", label: "play", type: "verb", backgroundColor: "#E8F5E9" },
    { id: "16", label: "home", type: "noun", backgroundColor: "#E3F2FD" },
  ]
};

const sampleBoard2: Board = {
  id: "sample-2",
  name: "Food & Drinks",
  symbols: [
    { id: "f1", label: "pizza", type: "noun", backgroundColor: "#E3F2FD" },
    { id: "f2", label: "water", type: "noun", backgroundColor: "#E3F2FD" },
    { id: "f3", label: "apple", type: "noun", backgroundColor: "#E3F2FD" },
    { id: "f4", label: "milk", type: "noun", backgroundColor: "#E3F2FD" },
    { id: "f5", label: "hungry", type: "adjective", backgroundColor: "#FFF3E0" },
    { id: "f6", label: "thirsty", type: "adjective", backgroundColor: "#FFF3E0" },
  ]
};

export default function BoardTab({ toneMode }: BoardTabProps) {
  const { t, i18n } = useTranslation();
  const [boards, setBoards] = useState<Board[]>([sampleBoard, sampleBoard2]);
  const [activeBoard, setActiveBoard] = useState<Board>(sampleBoard);
  const [speakerMuted, setSpeakerMuted] = useState(() => localStorage.getItem("wispvoice.speakerMuted") === "true");
  const [selectedWords, setSelectedWords] = useState<Word[]>([]);
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [history, setHistory] = useState<Sentence[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [boardQuery, setBoardQuery] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [leftWidth, setLeftWidth] = useState(140);
  const [rightWidth, setRightWidth] = useState(320);
  const gridRef = useRef<HTMLDivElement>(null);
  const resizing = useRef<"left" | "right" | null>(null);
  const startResize = (side: "left" | "right") => { resizing.current = side; const move = (event: PointerEvent) => { if (resizing.current === "left") setLeftWidth(Math.max(96, Math.min(280, event.clientX - 12))); if (resizing.current === "right") setRightWidth(Math.max(240, Math.min(520, window.innerWidth - event.clientX - 12))); }; const end = () => { resizing.current = null; window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", end); }; window.addEventListener("pointermove", move); window.addEventListener("pointerup", end); };
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contextualSymbols = useMemo(() => getContextualSymbols(selectedWords, boards), [selectedWords, boards]);
  const visibleBoards = useMemo(() => {
    const query = boardQuery.trim().toLowerCase();
    if (!query) return boards;
    return boards.filter((board) => board.name.toLowerCase().includes(query) || board.symbols.some((symbol) => symbol.label.toLowerCase().includes(query)));
  }, [boardQuery, boards]);
  const cycleBoard = (direction: 1 | -1) => {
    const list = visibleBoards.length ? visibleBoards : boards;
    const index = Math.max(0, list.findIndex((board) => board.id === activeBoard.id));
    setActiveBoard(list[(index + direction + list.length) % list.length]);
  };

  // Generate AI suggestions based on selected words (only when >= 2 words)
  const generateSuggestions = useCallback(async (words: Word[]) => {
    // Only call API when >= 2 words are selected
    if (words.length < 2) {
      setSuggestions([]);
      setAiError(null);
      return;
    }
    
    setIsLoadingSuggestions(true);
    setAiError(null);
    
    try {
      const wordTexts = words.map(w => w.text);
      console.log("w", wordTexts);
      
      const response = await fetch(apiUrl('/api/board-complete'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ words: wordTexts, tone: toneMode })
      });

      const text = await response.text();
      console.log("RAW RESPONSE:", text);

      const data = text ? JSON.parse(text) : {};
      console.log("Data", data['result']);
     const sentences: string[] = JSON.parse(data.result);
      const aiSuggestions: AISuggestion[] = sentences.map((text, i) => ({
            id: String(i + 1),
            text,
            confidence: 5 - i,
            words: text.split(' ')
          }));
          setSuggestions(aiSuggestions);
      // setSuggestions(data['result'])

      
      // const data = await response.json();
      // output eg:
//       const data = {
//     "result": "[\"I want to sleep.\", \"I am tired and need to rest.\"]",
//     "success": true
// }
      // console.log(response, JSON.parse(data))
      
      // if (data.success && data.result) {
      //   // Parse the AI response - expecting array of sentences
      //   const content = data.result;
      //   const jsonMatch = content.match(/\[[\s\S]*\]/);
        
      //   if (jsonMatch) {
      //     const sentences: string[] = JSON.parse(jsonMatch[0]);
      //     const aiSuggestions: AISuggestion[] = sentences.map((text, i) => ({
      //       id: String(i + 1),
      //       text,
      //       confidence: 5 - i,
      //       words: text.split(' ')
      //     }));
      //     setSuggestions(aiSuggestions);
      //   } else {
      //     // Fallback: treat content as single sentence
      //     setSuggestions([{ id: "1", text: content, confidence: 5, words: content.split(' ') }]);
      //   }
      // } else {
      //   // Handle error from backend
      //   setAiError(data.error || t("board.aiError"));
      //   // Fallback suggestions
      //   const basePhrase = wordTexts.join(" ");
      //   setSuggestions([
      //     { id: "1", text: `${basePhrase}, please`, confidence: 5, words: [...wordTexts, "please"] },
      //     { id: "2", text: `${basePhrase} now`, confidence: 4, words: [...wordTexts, "now"] },
      //     { id: "3", text: `Can ${basePhrase}?`, confidence: 3, words: ["Can", ...wordTexts, "?"] }
      //   ]);
      // }
    } catch (error) {
      console.error('Error generating suggestions:', error);
      setAiError(t("board.aiError"));
      // Fallback suggestions
      const wordTexts = words.map(w => w.text);
      const basePhrase = wordTexts.join(" ");
      // setSuggestions([
      //   { id: "1", text: `${basePhrase}, please`, confidence: 5, words: [...wordTexts, "please"] },
      //   { id: "2", text: `${basePhrase} now`, confidence: 4, words: [...wordTexts, "now"] },
      //   { id: "3", text: `Can ${basePhrase}?`, confidence: 3, words: ["Can", ...wordTexts, "?"] }
      // ]);
    } finally {
      setIsLoadingSuggestions(false);
    }
  }, [toneMode, t]);

  // Translate symbol label based on current language
  const translateLabel = useCallback((label: string): string => {
    const translationKey = `words.${label.toLowerCase()}`;
    const translated = t(translationKey, { defaultValue: '' });
    // If translation exists and is different from the key, use it
    return translated && translated !== translationKey ? translated : label;
  }, [t]);

  const handleSymbolClick = (symbol: Symbol) => {
    const translatedLabel = translateLabel(symbol.label);
    const newWord: Word = {
      id: `${symbol.id}-${Date.now()}`,
      text: translatedLabel,
      symbolId: symbol.id,
      type: symbol.type === 'folder' ? 'other' : symbol.type
    };
    const updatedWords = [...selectedWords, newWord];
    setSelectedWords(updatedWords);
    generateSuggestions(updatedWords);
  };

  const handleRemoveWord = (wordId: string) => {
    const updatedWords = selectedWords.filter(w => w.id !== wordId);
    setSelectedWords(updatedWords);
    generateSuggestions(updatedWords);
  };

  const handleClearAll = () => {
    setSelectedWords([]);
    setSuggestions([]);
  };

  const handleDeleteBoard = (boardId: string) => {
    if (boards.length <= 1) return;
    const remaining = boards.filter((board) => board.id !== boardId);
    setBoards(remaining);
    if (activeBoard.id === boardId) setActiveBoard(remaining[0]);
  };

  const handleUseSuggestion = (suggestion: AISuggestion) => {
    speakText(suggestion.text);
    saveSentence(suggestion.text);
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      
      // Try to find a voice for the current language
      const voices = window.speechSynthesis.getVoices();
      const langCode = i18n.language;
      const voice = voices.find(v => v.lang.startsWith(langCode)) || voices[0];
      if (voice) {
        utterance.voice = voice;
      }
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSpeak = () => {
    if (speakerMuted) return;
    const text = selectedWords.map(w => w.text).join(" ");
    if (text) {
      speakText(text);
      saveSentence(text);
    }
  };

  const saveSentence = (text: string) => {
    const sentence: Sentence = {
      id: `sentence-${Date.now()}`,
      words: [...selectedWords],
      text,
      timestamp: new Date(),
      isFavorite: false
    };
    setHistory(prev => [sentence, ...prev]);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    setIsUploading(true);
    setUploadProgress(10);
    setUploadError(null);
    
    try {
      const allBoards: Board[] = [];
      const totalFiles = files.length;
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Update progress
        setUploadProgress(10 + (i / totalFiles) * 80);
        
        if (!file.name.endsWith('.obz')) {
          console.warn(`Skipping non-.obz file: ${file.name}`);
          continue;
        }
        
        const parsedBoards = await parseOBZFile(file);
        allBoards.push(...parsedBoards);
      }
      
      setUploadProgress(95);
      
      if (allBoards.length === 0) {
        setUploadError(t("board.noValidBoards"));
      } else {
        // Replace sample boards with uploaded ones
        setBoards(allBoards);
        setActiveBoard(allBoards[0]);
        setSelectedWords([]);
        setSuggestions([]);
      }
      
      setUploadProgress(100);
    } catch (error) {
      console.error("Error parsing .obz file:", error);
      setUploadError(error instanceof Error ? error.message : t("board.uploadError"));
    } finally {
      // Reset after a short delay so user sees 100%
      setTimeout(() => {
        setIsUploading(false);
        setUploadProgress(0);
      }, 500);
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="h-[calc(100vh-3.5rem)] flex flex-col lg:flex-row gap-2 p-2">
      {/* Left Panel: Board Selector */}
      <div
        style={{ width: `clamp(96px, ${leftWidth}px, 22vw)`, maxWidth: typeof window !== "undefined" && window.innerWidth >= 1024 ? "22vw" : undefined }}
        className="w-full lg:shrink-0 bg-card rounded-2xl border border-border p-2 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible lg:overflow-y-auto custom-scrollbar dark:border-cyan-500/25 dark:shadow-[0_0_20px_rgba(0,229,255,.05)]"
      >
        {/* Upload Section */}
        <div className="shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".obz"
            multiple
            className="hidden"
            onChange={handleFileUpload}
          />
          <Button
            variant="outline"
            size="sm"
            className="w-full gap-1 text-xs"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            {isUploading ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Upload className="w-3 h-3" />
            )}
            <span className="hidden lg:inline">
              {isUploading ? t("board.uploading") : t("board.uploadBoard")}
            </span>
          </Button>
          
          {/* Upload Progress */}
          {isUploading && (
            <div className="mt-2">
              <Progress value={uploadProgress} className="h-1.5" />
            </div>
          )}
          
          {/* Upload Error */}
          {uploadError && (
            <p className="text-xs text-destructive mt-1 text-center">{uploadError}</p>
          )}
          <div className="mt-2 flex items-center gap-1 rounded-lg border border-border bg-background px-2"><Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" /><input value={boardQuery} onChange={(event) => setBoardQuery(event.target.value)} placeholder="Find bed, water..." className="min-w-0 flex-1 bg-transparent py-2 text-xs outline-none" aria-label="Search boards and symbols" /></div>
          <div className="mt-2 flex items-center justify-between gap-1"><Button size="icon" variant="outline" onClick={() => cycleBoard(-1)} title="Previous board" className="h-7 w-7"><ChevronUp className="h-3.5 w-3.5" /></Button><span className="truncate text-[10px] text-muted-foreground">{visibleBoards.length} board{visibleBoards.length === 1 ? "" : "s"} found</span><Button size="icon" variant="outline" onClick={() => cycleBoard(1)} title="Next board" className="h-7 w-7"><ChevronDown className="h-3.5 w-3.5" /></Button></div>
        </div>

        {/* Board Thumbnails */}
        <div className="flex lg:flex-col gap-2 flex-1">
          {visibleBoards.map((board) => (
            <button
              key={board.id}
              onClick={() => setActiveBoard(board)}
              className={`shrink-0 p-2 rounded-xl border-2 transition-all text-left ${
                activeBoard.id === board.id
                  ? "border-primary bg-primary-light dark:border-cyan-400 dark:bg-[hsl(185_38%_18%)] dark:shadow-[0_0_10px_rgba(0,210,235,.2)]"
                  : "border-transparent bg-muted hover:border-border dark:hover:border-[rgba(74,222,128,.5)] dark:bg-[hsl(222_24%_17%)]"
              }`}
            >
              <FolderOpen className="w-4 h-4 text-primary mb-1" />
              <p className="text-xs font-medium truncate">{board.name}</p>
              <div className="mt-1 grid grid-cols-4 gap-0.5 rounded-md bg-background/70 p-1">
                {board.symbols.slice(0, 4).map((symbol) => (
                  <span
                    key={symbol.id}
                    className="flex h-5 items-center justify-center overflow-hidden rounded text-[9px] font-semibold
                      text-slate-700 dark:text-cyan-200
                      dark:bg-[hsl(222_24%_24%)]"
                    style={{ backgroundColor: symbol.backgroundColor || "#e2e8f0" }}
                  >
                    {symbol.imageUrl
                      ? <img src={symbol.imageUrl} alt="" className="h-full w-full object-contain" />
                      : symbol.label.slice(0, 2)}
                  </span>
                ))}
              </div>
              <div className="flex items-center justify-between gap-1"><p className="text-[10px] text-muted-foreground">{board.symbols.length} {t("board.symbols")}</p><span role="button" tabIndex={0} onClick={(event) => { event.stopPropagation(); handleDeleteBoard(board.id); }} className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" title="Delete board"><Trash2 className="h-3 w-3" /></span></div>
            </button>
          ))}
        </div>
      </div>

      <div onPointerDown={() => startResize("left")} title="Drag to resize board list" className="hidden lg:block w-2 shrink-0 cursor-col-resize rounded-full bg-border/40 hover:bg-primary/60 transition-colors" />

      {/* Center: Main Board Area */}
      <div className="flex-1 flex flex-col gap-2 min-w-0 min-h-0 overflow-hidden">
        {contextualSymbols.length > 0 && (
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-3 shadow-sm dark:border-cyan-500/30 dark:bg-cyan-950/20 dark:shadow-[0_0_16px_rgba(0,229,255,.07)]">
            <div className="mb-2 flex items-center justify-between"><div><p className="text-sm font-semibold text-primary dark:text-cyan-300">Suggested next words</p><p className="text-[11px] text-muted-foreground">Based on “{selectedWords.at(-1)?.text}”</p></div><span className="rounded-full bg-primary/10 px-2 py-1 text-[10px] font-medium text-primary dark:bg-cyan-950/60 dark:text-cyan-300">Contextual</span></div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-8">{contextualSymbols.map((symbol) => <button key={`context-${symbol.id}`} onClick={() => handleSymbolClick(symbol)} className="rounded-lg border border-primary/20 bg-card p-2 text-center transition hover:border-primary hover:shadow-md dark:border-cyan-500/25 dark:hover:border-cyan-400 dark:hover:shadow-[0_0_12px_rgba(0,229,255,.2)]"><span className="block truncate text-xs font-semibold">{symbol.label}</span><span className="mt-1 block text-[10px] text-muted-foreground">Add next</span></button>)}</div>
          </div>
        )}
        {/* SYMBOL GRID - Scrollable with arrow buttons */}
        <div className="relative flex-1 min-h-0 bg-card rounded-2xl border-2 border-primary/20 shadow-lg flex flex-col overflow-hidden dark:border-cyan-500/25 dark:shadow-[0_0_24px_rgba(0,229,255,.07)]">
          {/* Scroll up arrow */}
          <button
            onClick={() => { gridRef.current?.scrollBy({ top: -160, behavior: "smooth" }); }}
            className="absolute top-2 right-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-card border border-border shadow hover:bg-muted transition-colors dark:border-cyan-500/40 dark:hover:border-cyan-400 dark:hover:shadow-[0_0_10px_rgba(0,229,255,.3)]"
            aria-label="Scroll symbols up"
          >
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          </button>
          {/* Scroll down arrow */}
          <button
            onClick={() => { gridRef.current?.scrollBy({ top: 160, behavior: "smooth" }); }}
            className="absolute bottom-2 right-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-card border border-border shadow hover:bg-muted transition-colors dark:border-cyan-500/40 dark:hover:border-cyan-400 dark:hover:shadow-[0_0_10px_rgba(0,229,255,.3)]"
            aria-label="Scroll symbols down"
          >
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </button>
          <div ref={gridRef} className="flex-1 overflow-y-auto overflow-x-hidden p-4 pr-12 custom-scrollbar">
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-2">
              {activeBoard.symbols.map((symbol) => (
                <SymbolButton
                  key={symbol.id}
                  symbol={{
                    ...symbol,
                    label: translateLabel(symbol.label)
                  }}
                  onClick={() => handleSymbolClick(symbol)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Compact Sentence Builder */}
        <div className="bg-card rounded-2xl border border-border p-3 dark:border-emerald-500/25 dark:shadow-[0_0_16px_rgba(74,222,128,.06)]">
          <div className="flex items-center gap-3">
            {/* Word Pills Area */}
            <div className="flex-1 min-h-[48px] flex flex-wrap gap-1.5 items-center p-2 bg-muted rounded-xl dark:bg-[hsl(222_24%_18%)]">
              <AnimatePresence mode="popLayout">
                {selectedWords.length === 0 ? (
                  <span className="text-sm text-muted-foreground">{t("board.clickSymbols")}</span>
                ) : (
                  selectedWords.map((word) => (
                    <motion.div
                      key={word.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      layout
                    >
                      <WordPill
                        word={word}
                        onRemove={() => handleRemoveWord(word.id)}
                      />
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>

            {/* Action Buttons - Inline */}
            <div className="flex gap-2 shrink-0">
              {selectedWords.length > 0 && (
                <Button variant="ghost" size="icon" onClick={handleClearAll} className="text-destructive hover:text-destructive h-10 w-10">
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
              <Button
                variant="speak"
                size="lg"
                className="gap-2 px-6"
                onClick={handleSpeak}
                disabled={selectedWords.length === 0}
              >
                {speakerMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                {t("board.speak")}
              </Button>
              <Button variant="outline" size="icon" title={speakerMuted ? "Unmute speaker" : "Mute speaker"} onClick={() => { const value = !speakerMuted; setSpeakerMuted(value); localStorage.setItem("wispvoice.speakerMuted", String(value)); if (value) window.speechSynthesis?.cancel(); }} className="h-10 w-10 text-primary">{speakerMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}</Button>
            </div>
          </div>

          {/* Compact AI Suggestions - Horizontal */}
          {(suggestions.length > 0 || aiError || isLoadingSuggestions) && selectedWords.length >= 2 && (
            <div className="mt-2 pt-2 border-t border-border">
              <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1">
                <Sparkles className="w-4 h-4 text-accent shrink-0" />
                {isLoadingSuggestions && (
                  <span className="text-xs text-muted-foreground animate-pulse">{t("board.thinking")}</span>
                )}
                {aiError && (
                  <span className="text-xs text-destructive shrink-0">{aiError}</span>
                )}
                {suggestions.map((suggestion,k) => (
                  <button
                    key={k}
                    onClick={() => handleUseSuggestion(suggestion)}
                    className="shrink-0 px-3 py-1.5 text-sm suggestion-card rounded-full hover:border-primary transition-colors border dark:border-cyan-500/40 dark:bg-cyan-950/30 dark:text-cyan-100 dark:hover:border-cyan-400 dark:hover:shadow-[0_0_10px_rgba(0,229,255,.2)]"
                  >
                    {suggestion.text}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <GhostCamPreview />
        <ActionFeedback />
      </div>

      <div onPointerDown={() => startResize("right")} title="Drag to resize SketchSpell tools" className="hidden lg:block w-2 shrink-0 cursor-col-resize rounded-full bg-border/40 hover:bg-primary/60 transition-colors" />

      {/* Right Panel: SketchSpell and History */}
      <div style={{ width: `clamp(240px, ${rightWidth}px, 34vw)`, maxWidth: typeof window !== "undefined" && window.innerWidth >= 1024 ? "34vw" : undefined }} className="w-full lg:shrink-0 flex flex-col gap-2 min-h-0">
        <SketchSpellPanel />
        <div className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2 dark:border-emerald-500/25"><span className="text-sm font-semibold">Workspace tools</span><Button variant="outline" size="sm" onClick={() => setShowHistory(value => !value)} className="gap-2"><Clock className="h-4 w-4" />{showHistory ? "Hide history" : "History"}</Button></div>
        {showHistory && <div className="bg-card rounded-xl border border-border flex-1 min-h-0 flex flex-col">
        <div className="p-3 border-b border-border flex items-center gap-2">
          <Clock className="w-5 h-5 text-muted-foreground" />
          <span className="font-medium">{t("board.history")}</span>
        </div>
        
        <div className="flex-1 overflow-auto p-3 space-y-2 custom-scrollbar">
          {history.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              {t("board.historyEmpty")}
            </p>
          ) : (
            history.map((sentence) => (
              <div
                key={sentence.id}
                className="p-3 rounded-lg bg-muted hover:bg-muted/80 transition-colors cursor-pointer group"
                onClick={() => speakText(sentence.text)}
              >
                <p className="text-sm font-medium">{sentence.text}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {sentence.timestamp.toLocaleTimeString()}
                </p>
              </div>
            ))
          )}
        </div>
        </div>}
      </div>
    </div>
  );
}
