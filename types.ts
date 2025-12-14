export interface ProcessedHadith {
  original: string;
  cleaned: string;
}

export interface ProcessingState {
  isLoading: boolean;
  error: string | null;
  result: string[] | null;
}