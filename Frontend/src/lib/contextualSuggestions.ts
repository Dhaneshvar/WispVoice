import type { Board, Symbol, Word } from "@/types/aac";

const RELATIONS: Record<string, string[]> = {
  bottle: ["water", "drink", "open", "cold", "more", "please"],
  water: ["drink", "more", "please", "cold", "want"],
  drink: ["water", "milk", "more", "please", "want"],
  food: ["eat", "hungry", "more", "please", "good"],
  pizza: ["eat", "more", "hot", "please", "drink"],
  apple: ["eat", "more", "please", "good"],
  hungry: ["eat", "food", "more", "please"],
  thirsty: ["drink", "water", "please", "more"],
  home: ["go", "want", "help", "please"],
  go: ["home", "outside", "want", "please"],
  help: ["please", "need", "call", "caregiver"],
  pain: ["help", "medicine", "doctor", "please"],
  open: ["close", "door", "please"],
  more: ["please", "want", "stop", "enough"],
};

export function getContextualSymbols(words: Word[], boards: Board[], limit = 8): Symbol[] {
  const last = words.at(-1)?.text.toLowerCase().trim();
  if (!last) return [];
  const preferred = RELATIONS[last] || [];
  const all = boards.flatMap((board) => board.symbols);
  const normalized = new Set<string>();
  const result: Symbol[] = [];
  for (const label of preferred) {
    const match = all.find((symbol) => symbol.label.toLowerCase() === label && !normalized.has(symbol.label.toLowerCase()));
    if (match) { result.push(match); normalized.add(label); }
  }
  return result.slice(0, limit);
}
