import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Settings,
  HelpCircle,
  Ghost,
  BookOpen,
  Wand2,
  Volume2,
  Share2,
  Moon,
  Sun,
  Zap,
} from "lucide-react";
import BoardTab from "@/components/solution/BoardTab";
import CameraTab from "@/components/solution/CameraTab";
import DrawTab from "@/components/solution/DrawTab";
import SettingsPanel from "@/components/SettingsPanel";
import SharePanel from "@/components/SharePanel";
import ToneModeSelector, { type ToneMode } from "@/components/ToneModeSelector";

type TabType = "board" | "camera" | "draw";

const tabs = [
  { id: "camera" as TabType, label: "GhostCam",   hint: "Face + blink control", icon: Ghost,    color: "text-fuchsia-400" },
  { id: "board"  as TabType, label: "Spellboard", hint: "AAC board",             icon: BookOpen, color: "text-cyan-400"    },
  { id: "draw"   as TabType, label: "SketchSpell",hint: "Draw to express",        icon: Wand2,    color: "text-emerald-400" },
];

export default function Solution() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab]   = useState<TabType>("camera");
  const [showSettings, setShowSettings] = useState(false);
  const [showShare, setShowShare]   = useState(false);
  const [toneMode, setToneMode]     = useState<ToneMode>("friendly");
  const [halloweenMode, setHalloweenMode] = useState(
    () => document.documentElement.classList.contains("dark")
  );

  const toggleTheme = () =>
    setHalloweenMode((v) => {
      const next = !v;
      document.documentElement.classList.toggle("dark", next);
      return next;
    });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ── Top Navigation ──────────────────────────────── */}
      <header className="h-14 border-b border-border bg-card/95 backdrop-blur-md flex items-center px-3 gap-3 shrink-0 relative z-20">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 via-primary to-emerald-400 flex items-center justify-center shadow-glow">
            <Volume2 className="w-4 h-4 text-black" />
            {/* Halloween pulse ring */}
            <span className="absolute inset-0 rounded-xl bg-cyan-400/30 dark:animate-ping opacity-0 dark:opacity-60" />
          </div>
          <span className="font-display font-bold text-base text-foreground hidden sm:block tracking-tight">
            {t("app.name")}
          </span>
        </Link>

        {/* ── Tab Navigation — pill style with neon active ── */}
        <nav className="flex-1 flex justify-center">
          <div className="relative flex items-center gap-1 bg-muted/70 dark:bg-muted/40 backdrop-blur rounded-2xl p-1 border border-border">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  title={tab.hint}
                  aria-label={`${tab.label}: ${tab.hint}`}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all duration-200 ${
                    isActive
                      ? "text-black dark:text-background"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 dark:from-cyan-400 dark:to-emerald-400"
                      style={{
                        boxShadow: "0 0 18px rgba(0,229,255,.5), 0 0 36px rgba(74,222,128,.25)",
                      }}
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <tab.icon
                    className={`w-4 h-4 relative z-10 ${
                      isActive ? "text-black dark:text-background" : tab.color
                    }`}
                  />
                  <span className="relative z-10 hidden sm:block">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* ── Right: controls ───────────────────────────── */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Tone mode — only on larger screens */}
          <div className="hidden items-center gap-2 rounded-xl border border-border bg-muted/50 px-2.5 py-1.5 sm:flex">
            <Zap className="w-3 h-3 text-yellow-400 dark:text-yellow-300 shrink-0" />
            <span className="text-[11px] font-semibold text-muted-foreground whitespace-nowrap">Tone</span>
            <ToneModeSelector value={toneMode} onChange={setToneMode} />
          </div>

          {/* Theme toggle */}
          <Button
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            aria-label="Toggle Halloween mode"
            title={halloweenMode ? "Light mode" : "Halloween mode"}
            className="relative h-9 w-9 dark:border-fuchsia-500/50 dark:hover:border-fuchsia-400"
          >
            {halloweenMode ? (
              <Sun className="w-4 h-4 text-yellow-300" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-500" />
            )}
            {halloweenMode && (
              <span className="absolute inset-0 rounded-md bg-fuchsia-500/10 dark:animate-pulse" />
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowShare(true)}
            aria-label="Share"
            className="h-9 w-9 dark:hover:text-cyan-300"
          >
            <Share2 className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowSettings(true)}
            aria-label={t("nav.settings")}
            className="h-9 w-9 dark:hover:text-cyan-300"
          >
            <Settings className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("nav.help")}
            className="h-9 w-9 dark:hover:text-cyan-300"
          >
            <HelpCircle className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* ── Neon ambient scanline (dark only) ───────────── */}
      <div className="pointer-events-none fixed inset-0 z-0 hidden dark:block opacity-[0.025]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,229,255,.5) 2px, rgba(0,229,255,.5) 3px)",
          backgroundSize: "100% 4px",
        }}
      />

      {/* ── Main Content ─────────────────────────────────── */}
      <main className="flex-1 overflow-hidden relative z-10">
        <AnimatePresence mode="wait">
          {activeTab === "board" && (
            <motion.div
              key="board"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.18 }}
              className="h-full"
            >
              <BoardTab toneMode={toneMode} />
            </motion.div>
          )}
          {activeTab === "camera" && (
            <motion.div
              key="camera"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.18 }}
              className="h-full"
            >
              <CameraTab onCalibrationComplete={() => setActiveTab("board")} />
            </motion.div>
          )}
          {activeTab === "draw" && (
            <motion.div
              key="draw"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.18 }}
              className="h-full"
            >
              <DrawTab toneMode={toneMode} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Panels */}
      <AnimatePresence>
        {showSettings && (
          <SettingsPanel isOpen={showSettings} onClose={() => setShowSettings(false)} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showShare && (
          <SharePanel isOpen={showShare} onClose={() => setShowShare(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
