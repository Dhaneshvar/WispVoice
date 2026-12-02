import { motion } from "framer-motion";
import type { Symbol } from "@/types/aac";

interface SymbolButtonProps {
  symbol: Symbol;
  onClick: () => void;
}

export default function SymbolButton({ symbol, onClick }: SymbolButtonProps) {
  const getTypeColor = () => {
    switch (symbol.type) {
      case 'noun':
        return 'bg-word-noun border-primary/20 hover:border-primary';
      case 'verb':
        return 'bg-word-verb border-secondary/20 hover:border-secondary';
      case 'adjective':
        return 'bg-word-adjective border-accent/20 hover:border-accent';
      default:
        return 'bg-word-other border-muted-foreground/20 hover:border-muted-foreground';
    }
  };

  return (
    <motion.button
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all duration-200 min-h-[70px] shadow-sm hover:shadow-md overflow-hidden ${getTypeColor()}`}
      whileHover={{ scale: 1.05, y: -3 }}
      whileTap={{ scale: 0.95 }}
    >
      {symbol.imageUrl ? (
        <img
          src={symbol.imageUrl}
          alt={symbol.label}
          className="w-10 h-10 object-contain mb-1 shrink-0"
        />
      ) : (
        <div className="w-10 h-10 rounded-lg bg-background/50 flex items-center justify-center mb-1 text-xl font-bold text-foreground/70 shrink-0">
          {symbol.label.charAt(0).toUpperCase()}
        </div>
      )}
      <span className="text-xs font-semibold text-foreground text-center leading-tight line-clamp-2 w-full break-words">
        {symbol.label}
      </span>
    </motion.button>
  );
}
