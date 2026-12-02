import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { 
  Home, 
  Settings, 
  HelpCircle, 
  MessageSquare, 
  Camera, 
  Pencil,
  Ghost,
  BookOpen,
  Wand2,
  Volume2,
  Share2,
  Moon,
  Sun
} from "lucide-react";
import BoardTab from "@/components/solution/BoardTab";
import CameraTab from "@/components/solution/CameraTab";
import DrawTab from "@/components/solution/DrawTab";
import SettingsPanel from "@/components/SettingsPanel";
import SharePanel from "@/components/SharePanel";
import ToneModeSelector, { type ToneMode } from "@/components/ToneModeSelector";

type TabType = 'board' | 'camera' | 'draw';

const tabs = [
  { id: 'camera' as TabType, label: 'GhostCam', hint: 'Face + blink control', icon: Ghost },
  { id: 'board' as TabType, label: 'Spellboard', hint: 'AAC board', icon: BookOpen },
  { id: 'draw' as TabType, label: 'SketchSpell', hint: 'Draw to express', icon: Wand2 },
];

export default function Solution() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>('camera');
  const [showSettings, setShowSettings] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [toneMode, setToneMode] = useState<ToneMode>('friendly');
  const [halloweenMode, setHalloweenMode] = useState(() => document.documentElement.classList.contains('dark'));
  useState(() => { document.documentElement.classList.toggle('dark', halloweenMode); return null; });
  const toggleTheme = () => { setHalloweenMode(value => { const next = !value; document.documentElement.classList.toggle('dark', next); return next; }); };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Navigation */}
      <header className="h-16 border-b border-border bg-card flex items-center px-4 gap-4 shrink-0">
        {/* Left: Logo & Home */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
            <Volume2 className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-lg text-foreground hidden sm:block">{t("app.name")}</span>
        </Link>

        {/* Center: Tab Navigation */}
        <nav className="flex-1 flex justify-center">
          <div className="flex bg-muted rounded-xl p-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                title={tab.hint}
                aria-label={`${tab.label}: ${tab.hint}`}
                className={`relative flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium transition-all duration-200 ${
                  activeTab === tab.id 
                    ? 'text-primary-foreground' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-primary rounded-lg"
                    transition={{ type: "spring", duration: 0.5 }}
                  />
                )}
                <tab.icon className="w-5 h-5 relative z-10" />
                <span className="relative z-10 hidden sm:block">{tab.label}</span>
              </button>
            ))}
          </div>
        </nav>

        {/* Right: Tone Mode, Share, Settings & Help */}
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={toggleTheme} aria-label="Toggle light and Halloween mode" title={halloweenMode ? 'Use light mode' : 'Use Halloween mode'}>
            {halloweenMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>
          <div className="hidden items-center gap-2 rounded-lg border border-border bg-muted/50 px-2 sm:flex"><span className="text-xs font-semibold text-muted-foreground">Voice tone</span><ToneModeSelector value={toneMode} onChange={setToneMode} /></div>
          <Button variant="ghost" size="icon" onClick={() => setShowShare(true)} aria-label="Share">
            <Share2 className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setShowSettings(true)} aria-label={t("nav.settings")}>
            <Settings className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" aria-label={t("nav.help")}>
            <HelpCircle className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {activeTab === 'board' && (
            <motion.div
              key="board"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <BoardTab toneMode={toneMode} />
            </motion.div>
          )}
          {activeTab === 'camera' && (
            <motion.div
              key="camera"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <CameraTab onCalibrationComplete={() => setActiveTab('board')} />
            </motion.div>
          )}
          {activeTab === 'draw' && (
            <motion.div
              key="draw"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <DrawTab toneMode={toneMode} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Settings Panel */}
      <AnimatePresence>
        {showSettings && (
          <SettingsPanel isOpen={showSettings} onClose={() => setShowSettings(false)} />
        )}
      </AnimatePresence>

      {/* Share Panel */}
      <AnimatePresence>
        {showShare && (
          <SharePanel isOpen={showShare} onClose={() => setShowShare(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
