export enum PlateType {
  STANDARD = 'Standard',
  TEMPORARY = 'Temporary (NT)',
  STATE = 'State/Government',
  MILITARY = 'Military',
  UNKNOWN = 'Unknown'
}

export interface PlateAnalysisResult {
  rawText: string;
  formattedNumber: string;
  plateType: PlateType;
  confidence: number; // 0 to 1
  correctionNote?: string;
}

export interface ProcessedImage {
  id: string;
  file: File;
  previewUrl: string;
  status: 'idle' | 'processing' | 'success' | 'error';
  result?: PlateAnalysisResult;
  errorMsg?: string;
}