export type AnalysisType = 'pros-cons' | 'table' | 'swot';

export interface DecisionOption {
  id: string;
  name: string;
  description?: string;
}

export interface DecisionCriteria {
  id: string;
  name: string;
  weight: number; // 1 to 5
}

// Option ID -> Criteria ID -> Score (1 to 10)
export type ScoringMatrix = Record<string, Record<string, number>>;

export interface ProsConsAnalysis {
  options: {
    optionId: string;
    optionName: string;
    pros: { point: string; impact: 'high' | 'medium' | 'low'; description: string }[];
    cons: { point: string; impact: 'high' | 'medium' | 'low'; description: string }[];
  }[];
  verdict: {
    recommendedOptionId: string;
    recommendedOptionName: string;
    reasoning: string;
    keyTradeOff: string;
  };
}

export interface SwotAnalysis {
  optionId: string;
  optionName: string;
  strengths: { point: string; details: string }[];
  weaknesses: { point: string; details: string }[];
  opportunities: { point: string; details: string }[];
  threats: { point: string; details: string }[];
  strategicTakeaways: string[];
}

export interface TableAnalysis {
  criteria: {
    name: string;
    description: string;
    importance: 'critical' | 'important' | 'moderate';
  }[];
  comparisons: {
    criteriaName: string;
    optionsData: {
      optionId: string;
      optionName: string;
      score: number; // 1 to 10 rating by AI
      verdictText: string; // short summary of why
    }[];
  }[];
  narrativeSummary: string;
}

export interface Decision {
  id: string;
  title: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  options: DecisionOption[];
  criteria: DecisionCriteria[];
  scoring: ScoringMatrix;
  analysisType: AnalysisType;
  status: 'draft' | 'analyzing' | 'completed';
  aiAnalysis?: {
    prosCons?: ProsConsAnalysis;
    swot?: SwotAnalysis[]; // array because we can do SWOT for each option!
    table?: TableAnalysis;
  };
  finalChoiceId?: string; // what the user actually picked
  userReflection?: string; // notes the user writes after deciding
}
