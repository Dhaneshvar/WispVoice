import JSZip from "jszip";
import type { Board, Symbol } from "@/types/aac";

interface OBZManifest {
  format: string;
  root: string;
  paths?: {
    boards?: Record<string, string>;
    images?: Record<string, string>;
  };
}

interface OBZButton {
  id: string;
  label?: string;
  image_id?: string;
  background_color?: string;
  border_color?: string;
  load_board?: {
    id?: string;
    path?: string;
  };
  action?: string;
  actions?: string[];
  vocalization?: string;
}

interface OBZGrid {
  rows: number;
  columns: number;
  order: (string | null)[][];
}

interface OBZBoard {
  id: string;
  name?: string;
  buttons?: OBZButton[];
  grid?: OBZGrid;
  images?: Array<{
    id: string;
    url?: string;
    data?: string;
    content_type?: string;
    path?: string;
  }>;
}

function getWordType(label: string): 'noun' | 'verb' | 'adjective' | 'other' | 'folder' {
  // Simple heuristic - can be improved
  const verbs = ['want', 'need', 'like', 'go', 'stop', 'help', 'eat', 'drink', 'play', 'make', 'get', 'put', 'take', 'give', 'see', 'look', 'come', 'know', 'think', 'feel', 'do', 'have', 'be', 'say', 'tell', 'ask', 'use', 'find', 'open', 'close', 'turn', 'read', 'write', 'watch', 'listen', 'sleep', 'wake', 'run', 'walk', 'sit', 'stand'];
  const adjectives = ['good', 'bad', 'big', 'small', 'more', 'less', 'different', 'same', 'new', 'old', 'happy', 'sad', 'hot', 'cold', 'fast', 'slow', 'loud', 'quiet', 'hard', 'soft', 'clean', 'dirty', 'wet', 'dry', 'full', 'empty', 'hungry', 'thirsty', 'tired', 'sick', 'all', 'some', 'many', 'few'];
  
  const lowerLabel = label.toLowerCase();
  
  if (verbs.some(v => lowerLabel.includes(v))) return 'verb';
  if (adjectives.some(a => lowerLabel.includes(a))) return 'adjective';
  
  return 'noun';
}

function getBackgroundColor(type: 'noun' | 'verb' | 'adjective' | 'other' | 'folder', originalColor?: string): string {
  if (originalColor) return originalColor;
  
  switch (type) {
    case 'noun': return '#E3F2FD';
    case 'verb': return '#E8F5E9';
    case 'adjective': return '#FFF3E0';
    case 'folder': return '#F3E5F5';
    default: return '#F5F5F5';
  }
}

export async function parseOBZFile(file: File): Promise<Board[]> {
  const zip = new JSZip();
  const contents = await zip.loadAsync(file);
  
  // Find and parse manifest
  const manifestFile = contents.file("manifest.json");
  if (!manifestFile) {
    throw new Error("Invalid .obz file: manifest.json not found");
  }
  
  const manifestText = await manifestFile.async("text");
  const manifest: OBZManifest = JSON.parse(manifestText);
  
  const boards: Board[] = [];
  const imageCache: Map<string, string> = new Map();
  
  // First pass: cache all images
  for (const [path, zipFile] of Object.entries(contents.files)) {
    if (zipFile.dir) continue;
    
    const ext = path.split('.').pop()?.toLowerCase();
    if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'].includes(ext || '')) {
      try {
        const imageData = await zipFile.async("base64");
        const mimeType = ext === 'svg' ? 'image/svg+xml' : `image/${ext === 'jpg' ? 'jpeg' : ext}`;
        imageCache.set(path, `data:${mimeType};base64,${imageData}`);
      } catch (e) {
        console.warn(`Failed to load image: ${path}`, e);
      }
    }
  }
  
  // Second pass: parse all board files (.obf or .json)
  for (const [path, zipFile] of Object.entries(contents.files)) {
    if (zipFile.dir) continue;
    
    // OpenAAC uses .obf for board files, but some use .json
    const isBoard = path.endsWith('.obf') || (path.endsWith('.json') && path !== 'manifest.json');
    if (!isBoard) continue;
    
    try {
      const boardText = await zipFile.async("text");
      const obzBoard: OBZBoard = JSON.parse(boardText);
      
      // Build image lookup for this board
      const boardImages: Map<string, string> = new Map();
      if (obzBoard.images) {
        for (const img of obzBoard.images) {
          if (img.data) {
            boardImages.set(img.id, `data:${img.content_type || 'image/png'};base64,${img.data}`);
          } else if (img.url) {
            boardImages.set(img.id, img.url);
          } else if (img.path) {
            // Look for the image in the zip
            const cachedImage = imageCache.get(img.path) || imageCache.get(`images/${img.path}`);
            if (cachedImage) {
              boardImages.set(img.id, cachedImage);
            }
          }
        }
      }
      
      // Convert buttons to symbols
      const symbols: Symbol[] = [];
      
      if (obzBoard.buttons) {
        for (const button of obzBoard.buttons) {
          if (!button.label && !button.vocalization) continue;
          
          const label = button.label || button.vocalization || '';
          const isFolder = !!button.load_board;
          const type = isFolder ? 'folder' : getWordType(label);
          
          const symbol: Symbol = {
            id: `${obzBoard.id}-${button.id}`,
            label,
            type,
            backgroundColor: button.background_color || getBackgroundColor(type),
            borderColor: button.border_color,
            linkedBoardId: button.load_board?.id || button.load_board?.path,
          };
          
          // Add image if available
          if (button.image_id && boardImages.has(button.image_id)) {
            symbol.imageUrl = boardImages.get(button.image_id);
          }
          
          symbols.push(symbol);
        }
      }
      
      // Only add boards with symbols
      if (symbols.length > 0) {
        const boardName = obzBoard.name || path.split('/').pop()?.replace(/\.(obf|json)$/, '') || 'Unnamed Board';
        boards.push({
          id: obzBoard.id || path.replace(/\.(obf|json)$/, ''),
          name: boardName,
          symbols,
        });
        console.log(`Parsed board: ${boardName} with ${symbols.length} symbols`);
      }
    } catch (e) {
      console.warn(`Failed to parse board: ${path}`, e);
    }
  }
  
  // Sort boards - put the root board first
  if (manifest.root) {
    boards.sort((a, b) => {
      if (a.id === manifest.root || a.name?.toLowerCase().includes('home')) return -1;
      if (b.id === manifest.root || b.name?.toLowerCase().includes('home')) return 1;
      return a.name.localeCompare(b.name);
    });
  }
  
  return boards;
}
