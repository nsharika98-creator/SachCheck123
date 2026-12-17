export type PageName = 'home' | 'check' | 'learn' | 'history' | 'about';

export type CheckMode = 'message' | 'image';

export type CheckLanguage = 'English' | 'Telugu' | 'Hindi';

export type VerdictType = 'Likely True' | 'Unverified' | 'Likely False / Scam';

export type ConfidenceLevel = 'Low' | 'Medium' | 'High';

export interface CheckAnalysis {
  verdict: VerdictType;
  confidence: ConfidenceLevel;
  red_flags: string[];
  how_to_verify: string[];
  summary: string;
}

export interface CheckResult extends CheckAnalysis {
  id: string;
  type: CheckMode;
  language: CheckLanguage;
  createdAt: string;
  inputPreview: string;
  fullInputText?: string;
  imageThumbnail?: string;
  reply?: string;
}

export interface SampleForwardItem {
  id: string;
  title: string;
  text: string;
}
