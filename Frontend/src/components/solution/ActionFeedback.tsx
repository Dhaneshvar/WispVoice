import { useEffect, useState } from "react";
import { Mic, MicOff } from "lucide-react";

export default function ActionFeedback() {
  const [message, setMessage] = useState("");
  const [muted, setMuted] = useState(() => localStorage.getItem("wispvoice.voiceMuted") === "true");
  useEffect(() => {
    const nodes = document.querySelectorAll("[data-ghostcam]");
    const source = nodes[nodes.length - 1];
    if (!source) return;
    const observer = new MutationObserver(() => {
      const text = source.textContent || "";
      const action = text.includes("Blink click") ? "Blink detected — clicking" : "";
      if (!action) return;
      setMessage(action);
      window.setTimeout(() => setMessage(""), 1800);
      if (!muted && "speechSynthesis" in window) { window.speechSynthesis.cancel(); window.speechSynthesis.speak(new SpeechSynthesisUtterance(action)); }
    });
    observer.observe(source, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [muted]);
  useEffect(() => {
    const dock = document.querySelectorAll("[data-ghostcam]")[document.querySelectorAll("[data-ghostcam]").length - 1] as HTMLElement | undefined;
    const button = dock?.querySelector("button") as HTMLElement | null;
    if (!dock || !button) return;
    let moving = false; let dx = 0; let dy = 0;
    const move = (event: PointerEvent) => { if (!moving) return; dock.style.left = `${Math.max(8, event.clientX - dx)}px`; dock.style.top = `${Math.max(72, event.clientY - dy)}px`; dock.style.right = "auto"; dock.style.bottom = "auto"; };
    const end = () => { moving = false; window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", end); };
    const start = (event: PointerEvent) => { if (dock.querySelector("video")) return; moving = true; const rect = dock.getBoundingClientRect(); dx = event.clientX - rect.left; dy = event.clientY - rect.top; window.addEventListener("pointermove", move); window.addEventListener("pointerup", end); };
    button.addEventListener("pointerdown", start);
    return () => { button.removeEventListener("pointerdown", start); end(); };
  }, []);
  const toggle = () => { const value = !muted; setMuted(value); localStorage.setItem("wispvoice.voiceMuted", String(value)); if (value) window.speechSynthesis?.cancel(); };
  return <><div className={`pointer-events-none fixed left-1/2 top-1/2 z-[70] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-300/50 bg-slate-950/90 px-5 py-2 text-sm font-semibold text-white shadow-xl transition-all ${message ? "scale-100 opacity-100" : "scale-95 opacity-0"}`}>{message}</div><button onClick={toggle} title={muted ? "Unmute voice feedback" : "Mute voice feedback"} className="fixed bottom-5 left-5 z-[70] flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-primary shadow-lg">{muted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}</button></>;
}
