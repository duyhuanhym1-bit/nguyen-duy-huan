
export interface HistoryItem {
  id: string;
  imageUrl: string;
  originalName?: string;
  originalImageUrl?: string;
  originalImage?: OriginalImage;
  createdAt?: number;
  promptStyle?: string;
  workflow?: 'background' | 'decor';
  lightingPreset?: string;
  pickedColor?: string | null;
  decorations?: string[];
  sessionId?: string;
  sessionName?: string;
}

export interface OriginalImage {
  id: string;
  data: string;
  type: string;
  url: string;
  name?: string;
  width?: number;
  height?: number;
}

export interface DecorItem {
  id: string;
  data: string; // base64
  type: string; // mimeType
  url: string;  // blob URL for display
}

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}