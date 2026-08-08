export type MeetingCategory =
  | 'business'
  | 'sprint'
  | 'client'
  | 'brainstorming'
  | 'review';

export interface MeetingCategoryInfo {
  id: MeetingCategory;
  title: string;
  description: string;
  icon: string;
  focusAreas: string[];
  recommendedSlides: string[];
}

export interface AudioValidationResult {
  isValid: boolean;
  fileSizeMB: number;
  durationSeconds: number;
  format: string;
  contentType: 'speech' | 'music' | 'silence' | 'noise' | 'unknown';
  confidence: number;
  errorMessage?: string;
  details?: {
    avgVolumeDb: number;
    spectralCentroidHz: number;
    harmonicRatio: number;
  };
}

export interface TranscriptItem {
  id: string;
  speaker: string;
  timestamp: string;
  text: string;
}

export interface MeetingTranscript {
  fullText: string;
  segments: TranscriptItem[];
  durationFormatted: string;
  wordCount: number;
  language: string;
}

export interface ActionItem {
  id: string;
  task: string;
  owner: string;
  priority: 'High' | 'Medium' | 'Low';
  deadline: string;
}

export interface DecisionItem {
  id: string;
  topic: string;
  decision: string;
  rationale?: string;
}

export interface SlideContent {
  slideNumber: number;
  title: string;
  subtitle?: string;
  bulletPoints: string[];
  highlights?: string[];
  tableData?: {
    headers: string[];
    rows: string[][];
  };
  type: 'title' | 'agenda' | 'summary' | 'points' | 'decisions' | 'actions' | 'next_steps';
}

export interface AIAnalysisResult {
  meetingTitle: string;
  category: MeetingCategory;
  date: string;
  executiveSummary: string;
  agenda: string[];
  keyPoints: string[];
  decisions: DecisionItem[];
  actionItems: ActionItem[];
  nextSteps: string[];
  slides: SlideContent[];
}

export interface X402PaymentChallenge {
  status: 402;
  message: string;
  priceAlgo: number;
  payeeAddress: string;
  challengeToken: string;
  network: 'algorand-testnet' | 'algorand-mainnet';
  timestamp: number;
}

export interface PaymentReceipt {
  verified: boolean;
  txId: string;
  senderAddress: string;
  amountAlgo: number;
  timestamp: number;
  blockRound?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  citation?: string;
}
