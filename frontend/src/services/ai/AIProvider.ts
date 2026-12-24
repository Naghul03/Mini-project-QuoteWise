import type {
  AIAnalysis,
  ComplexityLevel,
  CustomerProject,
  Message,
  Quotation,
  Requirement,
  RequirementSuggestion,
  RiskLevel,
  Company,
} from '@/types/domain';

export type AIMode = 'mock' | 'gemini' | 'openai' | 'local';

export const AI_CONFIG = {
  mode: ((import.meta as unknown as { env?: Record<string, string> })?.env?.VITE_AI_MODE ||
    'mock') as AIMode,
};

export interface ExtractedRequirementDraft {
  featureName: string;
  description: string;
  complexity: ComplexityLevel;
  risk: RiskLevel;
  dependencies: string[];
  optionalFeature: boolean;
}

export interface AIAnalyzeRequest {
  conversationId: string;
  project: CustomerProject;
  messages: Message[];
  existingRequirements: Requirement[];
  latestCustomerMessage?: string;
}

export interface AIAnalyzeResponse {
  scenario: string;
  replyMessage: string;
  extractedRequirements: ExtractedRequirementDraft[];
  suggestions: Array<{
    featureName: string;
    rationale: string;
    recommendedComplexity: ComplexityLevel;
    recommendedRisk: RiskLevel;
    dependencies: string[];
  }>;
  analysis: Omit<AIAnalysis, 'id' | 'conversationId' | 'updatedAt'>;
}

export interface AINegotiationAssistRequest {
  quotation: Quotation;
  targetBudget?: number;
  customerMessage: string;
}

export interface AINegotiationAssistResponse {
  suggestions: string[];
  recommendedRemovableItemIds: string[];
  assistantSummary: string;
}

export interface AIQuotationCompareRequest {
  projectTitle: string;
  quotations: Array<{
    company: Company;
    quotation: Quotation;
  }>;
}

export interface AIQuotationCompareResponse {
  headline: string;
  summaryPoints: string[];
  tradeoffs: string[];
  isSimulated: true;
}

export interface AIProvider {
  readonly mode: AIMode;
  analyzeConversation(request: AIAnalyzeRequest): AIAnalyzeResponse;
  summarizeConversation(messages: Message[], project: CustomerProject): string;
  assistNegotiation(request: AINegotiationAssistRequest): AINegotiationAssistResponse;
  compareQuotations(request: AIQuotationCompareRequest): AIQuotationCompareResponse;
}
