export interface AnalysisResult {
  id: string;
  imageUri: string;
  scamScore: number;
  verdict: 'scam' | 'uncertain' | 'safe';
  redFlags: string[];
  explanation: string;
  suggestedReply: string;
  nextSteps: string[];
  analyzedAt: number;
}

export interface DemoExample {
  id: string;
  label: 'Obvious Scam' | 'Uncertain' | 'Likely Safe';
  description: string;
  previewColor: string;
  preseededResult: Omit<AnalysisResult, 'id' | 'imageUri' | 'analyzedAt'>;
}

export interface Preferences {}
