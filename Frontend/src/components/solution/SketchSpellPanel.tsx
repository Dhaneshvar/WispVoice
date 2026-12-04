import { useRef, useState } from "react";
import { Check, ChevronDown, ChevronUp, Loader2, Pencil, Redo2, Sparkles, Trash2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiUrl } from "@/lib/api";

const COLORS = ["#1e1e2e", "#ef4444", "#3b82f6", "#22c55e", "#f97316", "#a855f7"];
const SIZES = [3, 6, 12, 20];

export default function SketchSpellPanel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const undoStack = useRef<ImageData[]>([]);
  const redoStack = useRef<ImageData[]>([]);
  const [word, setWord] = useState("");
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [brushColor, setBrushColor] = useState(COLORS[0]);
  const [brushSize, setBrushSize] = useState(SIZES[1]);

  const snapshot = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    return canvas && ctx ? ctx.getImageData(0, 0, canvas.width, canvas.height) : null;
  };

  const restore = (image: ImageData | null) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx && image) ctx.putImageData(image, 0, 0);
  };

  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);

    if (event.type === "pointerdown") {
      canvas.setPointerCapture(event.pointerId);
      const before = snapshot();
      if (before) undoStack.current.push(before);
      redoStack.current = [];
      setCanUndo(true);
      setCanRedo(false);
      drawing.current = true;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = brushSize;
      ctx.strokeStyle = brushColor;
      ctx.beginPath();
      ctx.moveTo(x, y);
      // draw a dot for single taps
      ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
      ctx.fillStyle = brushColor;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x, y);
    } else if (event.type === "pointermove" && drawing.current) {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = brushSize;
      ctx.strokeStyle = brushColor;
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
  };

  const stopDrawing = () => { drawing.current = false; };

  const undo = () => {
    const current = snapshot();
    const previous = undoStack.current.pop();
    if (current) redoStack.current.push(current);
    restore(previous ?? null);
    if (!previous) {
      // Restore to blank
      const canvas = canvasRef.current;
      canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    }
    setCanUndo(undoStack.current.length > 0);
    setCanRedo(true);
    setWord("");
  };

  const redo = () => {
    const current = snapshot();
    const next = redoStack.current.pop();
    if (current) undoStack.current.push(current);
    restore(next ?? null);
    setCanUndo(true);
    setCanRedo(redoStack.current.length > 0);
  };

  const clear = () => {
    const current = snapshot();
    if (current) undoStack.current.push(current);
    const canvas = canvasRef.current;
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    redoStack.current = [];
    setCanUndo(true);
    setCanRedo(false);
    setWord("");
  };

  const analyze = async () => {
    setLoading(true);
    try {
      const image = canvasRef.current?.toDataURL("image/png");
      const response = await fetch(apiUrl("/api/draw-identify"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image }),
      });
      const data = await response.json();
      // result is a JSON string like: [{"label":"rock","confidence":0.8}]
      try {
        const parsed = JSON.parse(data.result);
        const label = Array.isArray(parsed) ? parsed[0]?.label : parsed?.label;
        setWord((label || "drawing").toString().trim());
      } catch {
        // Fallback: result might already be a plain string
        const raw = String(data.result || "drawing").trim();
        setWord(raw || "drawing");
      }
    } catch {
      setWord("drawing");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-3 dark:border-[rgba(251,146,60,.4)] dark:bg-[hsl(32_30%_16%)]">
      {/* Header */}
      <div className="mb-2 flex items-center justify-between">
        <button
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-2 text-left"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 text-white">
            <Pencil className="h-4 w-4" />
          </span>
          <span>
            <span className="block text-sm font-semibold">SketchSpell</span>
            <span className="block text-[10px] text-muted-foreground">Draw a word or idea</span>
          </span>
        </button>
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" title="Undo" disabled={!canUndo} onClick={undo} className="h-8 w-8">
            <Undo2 className="h-3.5 w-3.5" />
          </Button>
          <Button size="icon" variant="ghost" title="Redo" disabled={!canRedo} onClick={redo} className="h-8 w-8">
            <Redo2 className="h-3.5 w-3.5" />
          </Button>
          <Button size="icon" variant="ghost" title="Clear" onClick={clear} className="h-8 w-8">
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
          <Button size="icon" variant="ghost" onClick={() => setExpanded((v) => !v)} className="h-8 w-8">
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {expanded && (
        <>
          {/* Brush controls */}
          <div className="mb-2 flex items-center gap-3 flex-wrap">
            {/* Color swatches */}
            <div className="flex items-center gap-1">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setBrushColor(c)}
                  title={`Color ${c}`}
                  className="rounded-full transition-transform"
                  style={{
                    width: 20,
                    height: 20,
                    background: c,
                    border: brushColor === c ? "3px solid #f97316" : "2px solid transparent",
                    outline: brushColor === c ? "1px solid #fff" : "none",
                    transform: brushColor === c ? "scale(1.25)" : "scale(1)",
                  }}
                />
              ))}
            </div>
            {/* Size swatches */}
            <div className="flex items-center gap-1.5">
              {SIZES.map((s) => (
                <button
                  key={s}
                  onClick={() => setBrushSize(s)}
                  title={`Brush size ${s}`}
                  className="flex items-center justify-center rounded-full bg-white border transition-transform"
                  style={{
                    width: 24,
                    height: 24,
                    borderColor: brushSize === s ? "#f97316" : "#e2e8f0",
                    transform: brushSize === s ? "scale(1.2)" : "scale(1)",
                  }}
                >
                  <span
                    className="rounded-full"
                    style={{
                      width: Math.max(4, s * 0.8),
                      height: Math.max(4, s * 0.8),
                      background: brushColor,
                    }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Canvas */}
          <canvas
            ref={canvasRef}
            width={600}
            height={320}
            onPointerDown={point}
            onPointerMove={point}
            onPointerUp={stopDrawing}
            onPointerLeave={stopDrawing}
            onPointerCancel={stopDrawing}
            className="h-56 w-full touch-none rounded-lg border-2 border-orange-200 bg-white cursor-crosshair sm:h-64 select-none"
            style={{ touchAction: "none" }}
          />

          <div className="mt-1 flex justify-between px-1 text-[10px] text-muted-foreground">
            <span>{canUndo ? "Stroke recorded — undo available" : "Start drawing above"}</span>
            <span>Mouse · Touch · Stylus</span>
          </div>

          <Button
            onClick={analyze}
            disabled={loading}
            size="sm"
            className="mt-2 w-full gap-2 bg-orange-500 hover:bg-orange-600"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Analyze drawing
          </Button>

          {word && (
            <div className="mt-2 flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs dark:bg-slate-900 border border-orange-100">
              <span>
                <span className="text-muted-foreground">AI found: </span>
                <strong className="text-orange-600">{word}</strong>
              </span>
              <Check className="h-4 w-4 text-emerald-500" />
            </div>
          )}
        </>
      )}
    </div>
  );
}
