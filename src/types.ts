export type AnalysisType = 'PROS_CONS' | 'COMPARISON' | 'SWOT';

export type PlanType = 'BASIC' | 'PREMIUM';

export interface SubscriptionState {
  plan: PlanType;
  usageCount: number;
  lastUsageDate: string; // YYYY-MM-DD
  expiryDate?: string; // For premium
  isCancelled: boolean;
}

export interface ProsConsResult {
  pros: string[];
  cons: string[];
  verdict: string;
}

export interface ComparisonResult {
  options: string[];
  criteria: string[];
  data: Record<string, string[]>; // optionName -> [valueForCriterion1, valueForCriterion2, ...]
  verdict: string;
}

export interface SWOTResult {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  verdict: string;
}

export interface AnalysisResponse {
  type: AnalysisType;
  content: ProsConsResult | ComparisonResult | SWOTResult;
}
