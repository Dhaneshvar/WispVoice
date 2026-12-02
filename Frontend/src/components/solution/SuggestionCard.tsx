import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Volume2, Star } from "lucide-react";
import type { AISuggestion } from "@/types/aac";

interface SuggestionCardProps {
  suggestion: AISuggestion;
  onUse: () => void;
}

export default function SuggestionCard({ suggestion, onUse }: SuggestionCardProps) {
  const renderStars = () => {
    return Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={`w-3.5 h-3.5 ${
          i < suggestion.confidence
            ? "fill-accent text-accent"
            : "text-muted-foreground/30"
        }`}
      />
    ));
  };

  return (
    <motion.div
      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-suggestion-bg border border-suggestion-border hover:border-primary/50 transition-colors cursor-pointer"
      onClick={onUse}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
    >
      <div className="flex-1 min-w-0">
        <p className="text-foreground font-medium truncate">"{suggestion.text}"</p>
      </div>
      
      <div className="flex items-center gap-2 shrink-0">
        <div className="flex gap-0.5">
          {renderStars()}
        </div>
        <Button variant="secondary" size="sm" className="gap-1">
          <Volume2 className="w-4 h-4" />
          Use
        </Button>
      </div>
    </motion.div>
  );
}
