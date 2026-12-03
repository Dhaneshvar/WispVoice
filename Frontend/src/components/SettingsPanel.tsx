import { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { languages } from "@/i18n";
import {
  Settings as SettingsIcon,
  X,
  Globe,
  Volume2,
  Type,
  Contrast,
  Check,
  Info,
  ExternalLink
} from "lucide-react";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsPanel({ isOpen, onClose }: SettingsPanelProps) {
  const { t, i18n } = useTranslation();
  const [speechRate, setSpeechRate] = useState(1);
  const [volume, setVolume] = useState(1);
  const [fontSize, setFontSize] = useState(18);
  const [highContrast, setHighContrast] = useState(false);
  const [cursorSensitivity, setCursorSensitivity] = useState(() => Number(localStorage.getItem("wispvoice.cursorSensitivity") || "1.6"));
  const [nosePointerEnabled, setNosePointerEnabled] = useState(() => localStorage.getItem("wispvoice.nosePointer") !== "false");

  const changeLanguage = (langCode: string) => {
    i18n.changeLanguage(langCode);
    localStorage.setItem('i18nextLng', langCode);
  };

  const testVoice = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(t("app.name"));
      utterance.rate = speechRate;
      utterance.volume = volume;
      window.speechSynthesis.speak(utterance);
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-card rounded-2xl shadow-2xl max-w-md w-full mx-4 max-h-[80vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <SettingsIcon className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-display font-semibold">{t("settings.title")}</h2>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-auto space-y-6 flex-1">
          {/* Language Selection */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Globe className="w-5 h-5 text-primary" />
              <span className="font-medium">{t("settings.language")}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => changeLanguage(lang.code)}
                  className={`p-3 rounded-xl border-2 transition-all flex items-center justify-between ${
                    i18n.language === lang.code
                      ? "border-primary bg-primary-light"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div>
                    <p className="font-medium">{lang.nativeName}</p>
                    <p className="text-sm text-muted-foreground">{lang.name}</p>
                  </div>
                  {i18n.language === lang.code && (
                    <Check className="w-5 h-5 text-primary" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border p-3">
            <div><p className="font-medium">Nose pointer</p><p className="text-xs text-muted-foreground">Pause face cursor while keeping camera preview.</p></div>
            <button onClick={() => { const value = !nosePointerEnabled; setNosePointerEnabled(value); localStorage.setItem("wispvoice.nosePointer", String(value)); window.dispatchEvent(new CustomEvent("wispvoice-pointer", { detail: value })); }} className={`h-7 w-12 rounded-full transition-colors ${nosePointerEnabled ? "bg-primary" : "bg-muted"}`} aria-label="Toggle nose pointer"><span className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${nosePointerEnabled ? "translate-x-6" : "translate-x-1"}`} /></button>
          </div>

          {/* Voice Settings */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Volume2 className="w-5 h-5 text-primary" />
              <span className="font-medium">{t("settings.voiceSettings")}</span>
            </div>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>{t("settings.speechRate")}</span>
                  <span className="text-muted-foreground">{speechRate.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={speechRate}
                  onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>{t("settings.volume")}</span>
                  <span className="text-muted-foreground">{Math.round(volume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <Button variant="outline" size="sm" onClick={testVoice} className="gap-2">
                <Volume2 className="w-4 h-4" />
                Test Voice
              </Button>
            </div>
          </div>

          {/* Font Size */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Type className="w-5 h-5 text-primary" />
              <span className="font-medium">{t("settings.fontSize")}</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span>Size</span>
              <span className="text-muted-foreground">{fontSize}px</span>
            </div>
            <input
              type="range"
              min="14"
              max="28"
              step="2"
              value={fontSize}
              onChange={(e) => setFontSize(parseInt(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          {/* High Contrast */}
          <div>
            <div className="flex items-center justify-between mb-3"><span className="font-medium">GhostCam cursor sensitivity</span><span className="text-sm text-muted-foreground">{cursorSensitivity.toFixed(1)}x</span></div>
            <input type="range" min="0.6" max="3" step="0.1" value={cursorSensitivity} onChange={(e) => { const value = Number(e.target.value); setCursorSensitivity(value); localStorage.setItem("wispvoice.cursorSensitivity", String(value)); window.dispatchEvent(new CustomEvent("wispvoice-sensitivity", { detail: value })); }} className="w-full accent-primary" />
            <p className="mt-1 text-xs text-muted-foreground">Higher values make it easier to reach side panels.</p>
          </div>

          {/* High Contrast */}
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Contrast className="w-5 h-5 text-primary" />
                <span className="font-medium">{t("settings.highContrast")}</span>
              </div>
              <button
                onClick={() => setHighContrast(!highContrast)}
                className={`w-12 h-7 rounded-full transition-colors ${
                  highContrast ? "bg-primary" : "bg-muted"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-md transition-transform ${
                    highContrast ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* About and license */}
          <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Info className="w-5 h-5 text-primary" />
              <span className="font-medium">About WispVoice</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Communicate your way with AAC boards, drawing, voice, and optional hands-free control.
            </p>
            <div className="flex flex-wrap gap-3 text-sm">
              <a
                href="/LICENSE.txt"
                target="_blank"
                rel="noreferrer"
                className="text-primary hover:underline"
              >
                MIT License
              </a>
              <a
                href="https://github.com/Dhaneshvar/WispVoice"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                Source on GitHub <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border">
          <Button variant="default" className="w-full" onClick={onClose}>
            {t("settings.save")}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
