
export interface ImageState {
  original: string | null;
  processed: string | null;
  mask?: string | null;
  isProcessing: boolean;
  error: string | null;
}

export interface HistoryItem {
  id: string;
  original: string;
  processed: string;
  timestamp: number;
}
