import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { apiUrl } from "@/lib/api";
import {
  AlertTriangle,
  X,
  Volume2,
  Phone,
  Heart,
  HelpCircle
  ,Siren
} from "lucide-react";

const emergencyPhrases = [
  { key: "needHelp", icon: HelpCircle, color: "bg-destructive" },
  { key: "inPain", icon: Heart, color: "bg-destructive" },
  { key: "callCaregiver", icon: Phone, color: "bg-accent" },
  { key: "medicalEmergency", icon: AlertTriangle, color: "bg-destructive" },
];

export default function EmergencyButton() {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [alarmActive, setAlarmActive] = useState(false);

  useEffect(() => {
    if (!alarmActive) return;
    const ring = () => {
      const audio = new AudioContext();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = "sawtooth"; oscillator.frequency.setValueAtTime(680, audio.currentTime); oscillator.frequency.linearRampToValueAtTime(940, audio.currentTime + .35); gain.gain.value = .1;
      oscillator.connect(gain); gain.connect(audio.destination); oscillator.start(); oscillator.stop(audio.currentTime + .45);
      window.setTimeout(() => void audio.close(), 600);
    };
    ring(); const timer = window.setInterval(ring, 900);
    return () => window.clearInterval(timer);
  }, [alarmActive]);

  const speakEmergency = (phrase: string) => {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(phrase);
      utterance.rate = 0.8; // Slower for clarity
      utterance.volume = 1; // Maximum volume
      utterance.pitch = 1.1; // Slightly higher for urgency
      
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

  const handleEmergencyClick = (key: string) => {
    const phrase = t(`emergency.${key}`);
    setAlarmActive(true);
    speakEmergency(phrase);
    const audio = new AudioContext();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = "sawtooth"; oscillator.frequency.value = 720; gain.gain.value = 0.08;
    oscillator.connect(gain); gain.connect(audio.destination); oscillator.start(); oscillator.stop(audio.currentTime + 0.45);
    fetch(apiUrl("/api/emergency"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ category: key, label: phrase }) }).catch(() => undefined);
  };

  return (
    <>
      {/* Floating Emergency Button - Always Visible */}
      <motion.button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-28 z-[100] w-20 h-20 rounded-full bg-destructive text-destructive-foreground shadow-2xl flex items-center justify-center sm:right-28"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        aria-label={t("emergency.title")}
      >
        <AlertTriangle className="w-8 h-8" />
        {/* Pulse animation ring */}
        <span className="absolute inset-0 rounded-full bg-destructive animate-ping opacity-30" />
      </motion.button>

      {/* Emergency Modal */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[101] bg-foreground/80"
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 50 }}
              className="fixed inset-4 z-[102] flex items-center justify-center"
            >
              <div className="bg-card rounded-3xl shadow-2xl max-w-lg w-full p-6 border-4 border-destructive">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-destructive flex items-center justify-center">
                      <AlertTriangle className="w-6 h-6 text-destructive-foreground" />
                    </div>
                    <Siren className={`h-6 w-6 text-destructive ${alarmActive ? "animate-pulse" : ""}`} />
                    <h2 className="text-2xl font-display font-bold text-destructive">
                      {t("emergency.title")}
                    </h2>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="w-10 h-10 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center transition-colors"
                    aria-label={t("emergency.close")}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Emergency Phrases */}
                <div className="grid grid-cols-1 gap-4">
                  {emergencyPhrases.map((phrase) => (
                    <motion.button
                      key={phrase.key}
                      onClick={() => handleEmergencyClick(phrase.key)}
                      className={`${phrase.color} text-destructive-foreground p-6 rounded-2xl flex items-center gap-4 shadow-lg`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <phrase.icon className="w-8 h-8 shrink-0" />
                      <span className="text-xl font-bold flex-1 text-left">
                        {t(`emergency.${phrase.key}`)}
                      </span>
                      <Volume2 className="w-6 h-6 shrink-0 opacity-70" />
                    </motion.button>
                  ))}
                </div>

                {/* Close button */}
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full mt-6"
                  onClick={() => setIsOpen(false)}
                >
                  {t("emergency.close")}
                </Button>
                {alarmActive && <Button variant="destructive" size="lg" className="mt-3 w-full gap-2" onClick={() => setAlarmActive(false)}><Siren className="h-5 w-5" />Stop siren — caretaker arrived</Button>}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
