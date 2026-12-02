export interface Symbol {
  id: string;
  label: string;
  imageUrl?: string;
  backgroundColor?: string;
  borderColor?: string;
  type: 'noun' | 'verb' | 'adjective' | 'other' | 'folder';
  linkedBoardId?: string;
}

export interface Board {
  id: string;
  name: string;
  symbols: Symbol[];
  thumbnail?: string;
}

export interface Word {
  id: string;
  text: string;
  symbolId?: string;
  type: 'noun' | 'verb' | 'adjective' | 'other';
}

export interface Sentence {
  id: string;
  words: Word[];
  text: string;
  timestamp: Date;
  isFavorite: boolean;
}

export interface AISuggestion {
  id: string;
  text: string;
  confidence: number; // 0-5
  words: string[];
}

export interface GestureDetection {
  type: 'smile' | 'frown' | 'nod' | 'shake' | 'eyesUp' | 'eyesDown' | 'point';
  confidence: number;
  timestamp: Date;
}

export interface DrawingPrediction {
  label: string;
  confidence: number;
  // emoji?: string;
}
