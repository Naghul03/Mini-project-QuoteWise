export type UserRole =
  | 'CUSTOMER'
  | 'COMPANY_ADMIN'
  | 'COMPANY_REPRESENTATIVE'
  | 'PLATFORM_ADMIN';

export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  companyId?: string;
  phoneNumber?: string;
  preferredLocale?: 'en' | 'ta' | 'hi';
  isDemo?: boolean;
  avatarUrl?: string;
  status: AccountStatus;
  title?: string;
  createdAt: string;
  updatedAt: string;
}

export type ProfileStatus = 'DRAFT' | 'PUBLISHED' | 'SUSPENDED';
export type VerificationStatus =
  | 'UNVERIFIED'
  | 'VERIFICATION_PENDING'
  | 'VERIFIED'
  | 'VERIFICATION_REJECTED'
  | 'PENDING'
  | 'REJECTED';
export type AvailabilityStatus = 'AVAILABLE' | 'LIMITED' | 'BOOKED';

export interface Service {
  id: string;
  companyId: string;
  name: string;
  category: string;
  description: string;
  tags: string[];
}

export interface PortfolioProject {
  id: string;
  companyId: string;
  name: string;
  description: string;
  technologies: string[];
  category: string;
  portfolioUrl?: string;
  imageUrl?: string;
  year: number;
}

export type ComplexityLevel = 'SMALL' | 'MEDIUM' | 'LARGE';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type PricingMethod = 'FIXED' | 'HOURLY' | 'FEATURE_BASED';

export interface PricingRule {
  id: string;
  companyId: string;
  currency: string;
  defaultHourlyRate: number;
  complexityMultipliers: Record<ComplexityLevel, number>;
  riskMultipliers: Record<RiskLevel, number>;
  maxDiscountPercent: number;
  taxPercent: number;
  taxInclusive?: boolean;
  gstRegistrationInfo?: string;
  pricingPolicyNotes: string;
  showPublicPricing: boolean;
  updatedAt: string;
}

export interface PricingFeature {
  id: string;
  featureCode: string;
  name: string;
  category: string;
  description: string;
  keywords: string[];
  aliases: string[];
  pricingMethod: PricingMethod;
  fixedPrice?: number;
  baseHours?: number;
  hourlyRate?: number;
  supportedComplexities: ComplexityLevel[];
  supportedRisks: RiskLevel[];
  dependencies: string[]; // feature names or codes
  required: boolean;
  active: boolean;
}

export interface PricingCatalogVersion {
  id: string;
  catalogId: string;
  versionNumber: number;
  status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  features: PricingFeature[];
  pricingRuleSnapshot: PricingRule;
  sourceFileName?: string;
  importSummary?: string;
  createdBy: string;
  createdAt: string;
  activatedAt?: string;
}

export interface PricingCatalog {
  id: string;
  companyId: string;
  activeVersionId?: string;
  versions: PricingCatalogVersion[];
  updatedAt: string;
}

export interface DatasetValidationError {
  rowNumber: number;
  field: string;
  message: string;
  rawValue?: string;
}

export interface DatasetUpload {
  id: string;
  companyId: string;
  fileName: string;
  fileType: 'CSV' | 'XLSX' | 'TEMPLATE' | 'MANUAL';
  totalRows: number;
  validRows: number;
  errorCount: number;
  errors: DatasetValidationError[];
  status: 'VALIDATED' | 'FAILED' | 'APPLIED';
  uploadedBy: string;
  createdAt: string;
}

export interface CompanyMember {
  id: string;
  companyId: string;
  userId: string;
  name: string;
  email: string;
  role: 'COMPANY_ADMIN' | 'COMPANY_REPRESENTATIVE';
  title: string;
  active: boolean;
  joinedAt: string;
}

export interface Company {
  id: string;
  name: string;
  tagline: string;
  description: string;
  logoText: string;
  logoColor: string;
  bannerAccent: string;
  businessEmail: string;
  phoneNumber?: string;
  website: string;
  location: string;
  state?: string;
  city?: string;
  pinCode?: string;
  businessAddress?: string;
  businessType?: string;
  gstin?: string;
  supportsRemote?: boolean;
  yearEstablished: number;
  teamSize: string;
  profileStatus?: ProfileStatus;
  verificationStatus: VerificationStatus;
  isNewCompany: boolean;
  isDemo?: boolean;
  publishedAt?: string;
  suspended?: boolean;
  availability: AvailabilityStatus;
  avgResponseHours: number;
  minProjectBudget: number;
  maxProjectBudget: number;
  services: Service[];
  technologies: string[];
  portfolio: PortfolioProject[];
  pricingRule: PricingRule;
  averageRating: number | null; // null when no verified reviews yet
  reviewCount: number;
  completedDealsCount: number;
  publicPricingSummary?: string;
  createdAt: string;
  updatedAt: string;
}

export type ProjectStatus = 'DRAFT' | 'OPEN' | 'IN_QUOTATION' | 'AWARDED' | 'COMPLETED';

export interface CustomerProject {
  id: string;
  customerId: string;
  title: string;
  description: string;
  serviceCategory: string;
  objectives: string[];
  targetUsers: string;
  budgetMin: number;
  budgetMax: number;
  expectedTimeline: string;
  platformType: string;
  integrations: string[];
  hostingPreference: string;
  maintenanceNeeded: boolean;
  securityRequirements: string;
  coreRequirements: string[];
  optionalRequirements: string[];
  attachments: string[];
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
}

export type InquiryStatus =
  | 'NEW'
  | 'IN_CONVERSATION'
  | 'QUOTATION_DRAFT'
  | 'QUOTATION_SENT'
  | 'NEGOTIATING'
  | 'ACCEPTED'
  | 'DECLINED';

export interface CompanyInquiry {
  id: string;
  projectId: string;
  customerId: string;
  companyId: string;
  conversationId: string;
  status: InquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export type ParticipantType = 'CUSTOMER' | 'COMPANY' | 'AI_ASSISTANT';

export interface ConversationParticipant {
  id: string;
  name: string;
  type: ParticipantType;
  roleLabel: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderType: ParticipantType;
  content: string;
  attachments?: string[];
  isSimulatedAI?: boolean;
  metadata?: {
    extractedFeatureNames?: string[];
    clarificationQuestions?: string[];
    scenarioDetected?: string;
  };
  createdAt: string;
}

export type RequirementStatus =
  | 'REQUESTED'
  | 'SUGGESTED'
  | 'CONFIRMED'
  | 'DECLINED'
  | 'NEEDS_CLARIFICATION'
  | 'OUT_OF_SCOPE';

export interface FeatureMatch {
  requirementId: string;
  catalogFeatureId?: string;
  catalogFeatureName?: string;
  confidence: number; // 0 to 1
  matchMethod: 'EXACT' | 'ALIAS' | 'KEYWORD' | 'TOKEN_SIMILARITY' | 'MANUAL' | 'UNMATCHED';
  needsAdminAttention: boolean;
  manualHoursOverride?: number;
  manualFixedPriceOverride?: number;
}

export interface Requirement {
  id: string;
  conversationId: string;
  projectId: string;
  companyId: string;
  featureName: string;
  description: string;
  sourceMessageId?: string;
  status: RequirementStatus;
  complexity: ComplexityLevel;
  risk: RiskLevel;
  dependencies: string[];
  catalogMatch?: FeatureMatch;
  humanCorrected: boolean;
  humanCorrectionNote?: string;
  optionalFeature: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RequirementSuggestion {
  id: string;
  conversationId: string;
  featureName: string;
  rationale: string;
  recommendedComplexity: ComplexityLevel;
  recommendedRisk: RiskLevel;
  dependencies: string[];
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
  createdAt: string;
}

export interface CompletenessCheckItem {
  key:
    | 'objective'
    | 'platformType'
    | 'targetUsers'
    | 'coreFeatures'
    | 'integrations'
    | 'budget'
    | 'timeline'
    | 'hosting'
    | 'maintenance'
    | 'security';
  label: string;
  completed: boolean;
  critical: boolean;
  detail?: string;
}

export interface AIAnalysis {
  id: string;
  conversationId: string;
  scenario: string;
  summary: string;
  completenessScore: number; // 0-100 checklist percentage
  checklist: CompletenessCheckItem[];
  missingInformation: string[];
  clarificationQuestions: string[];
  ambiguities: string[];
  isSimulated: true;
  updatedAt: string;
}

export interface Conversation {
  id: string;
  inquiryId: string;
  projectId: string;
  customerId: string;
  companyId: string;
  title: string;
  participants: ConversationParticipant[];
  unreadByCustomer: number;
  unreadByCompany: number;
  scopeConfirmedByCustomer: boolean;
  documentedAssumptions: string[];
  lastMessageAt: string;
  createdAt: string;
}

export interface EstimateItem {
  id: string;
  requirementId: string;
  featureName: string;
  catalogFeatureId?: string;
  pricingMethod: PricingMethod | 'MANUAL';
  quantity: number;
  complexity: ComplexityLevel;
  risk: RiskLevel;
  baseHours: number;
  complexityMultiplier: number;
  riskMultiplier: number;
  estimatedHours: number;
  hourlyRate: number;
  unitPrice: number;
  lineTotal: number;
  optional: boolean;
  included: boolean;
  dependencies: string[];
  isUnknownFeature: boolean;
  notes?: string;
}

export interface Estimate {
  id: string;
  companyId: string;
  projectId: string;
  conversationId: string;
  pricingRuleSnapshot: PricingRule;
  items: EstimateItem[];
  totalHours: number;
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  taxPercent: number;
  taxAmount: number;
  finalAmount: number;
  createdAt: string;
}

export type QuotationStatus =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'REJECTED_BY_COMPANY'
  | 'SENT_TO_CUSTOMER'
  | 'UNDER_NEGOTIATION'
  | 'REVISION_REQUESTED'
  | 'ACCEPTED_BY_CUSTOMER'
  | 'REJECTED_BY_CUSTOMER'
  | 'EXPIRED'
  | 'SUPERSEDED';

export interface QuotationItem extends EstimateItem {}

export interface QuotationVersion {
  id: string;
  quotationId: string;
  versionNumber: number;
  status: QuotationStatus;
  pricingRuleSnapshot: PricingRule;
  items: QuotationItem[];
  totalHours: number;
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  taxPercent: number;
  taxAmount: number;
  finalAmount: number;
  assumptions: string[];
  exclusions: string[];
  estimatedDeliveryTimeline: string;
  paymentTerms: string;
  validityDate: string;
  maintenanceTerms: string;
  supportTerms: string;
  changeSummary: string;
  createdBy: string;
  createdAt: string;
}

export interface Approval {
  id: string;
  quotationId: string;
  versionId: string;
  companyId: string;
  reviewerId: string;
  reviewerName: string;
  decision: 'APPROVED' | 'REJECTED' | 'CLARIFICATION_REQUESTED';
  reason?: string;
  createdAt: string;
}

export interface Quotation {
  id: string;
  quotationNumber: string;
  inquiryId: string;
  projectId: string;
  customerId: string;
  companyId: string;
  conversationId: string;
  projectTitle: string;
  projectScope: string;
  currentVersionId: string;
  versions: QuotationVersion[];
  status: QuotationStatus;
  approvals: Approval[];
  customerDecisionNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CounterOffer {
  id: string;
  negotiationId: string;
  quotationId: string;
  versionId: string;
  senderRole: 'CUSTOMER' | 'COMPANY';
  senderId: string;
  senderName: string;
  proposedBudget?: number;
  requestedDiscountPercent?: number;
  requestedTimeline?: string;
  removedOptionalItemIds?: string[];
  addedOptionalItemIds?: string[];
  message: string;
  aiSuggestions?: string[];
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COUNTERED';
  createdAt: string;
}

export interface Negotiation {
  id: string;
  quotationId: string;
  inquiryId: string;
  customerId: string;
  companyId: string;
  status: 'OPEN' | 'RESOLVED' | 'CLOSED';
  offers: CounterOffer[];
  createdAt: string;
  updatedAt: string;
}

export type DealLifecycleStatus =
  | 'DEAL_CONFIRMED'
  | 'WORK_IN_PROGRESS'
  | 'COMPLETION_REQUESTED'
  | 'COMPLETED';

export interface Deal {
  id: string;
  quotationId: string;
  acceptedVersionId: string;
  acceptedVersionNumber: number;
  inquiryId: string;
  projectId: string;
  customerId: string;
  companyId: string;
  projectTitle: string;
  agreedAmount: number;
  currency: string;
  agreedTimeline: string;
  confirmedScopeItems: string[];
  lifecycleStatus: DealLifecycleStatus;
  confirmedAt: string;
  completedAt?: string;
}

export interface ReviewCategoryRatings {
  qualityOfWork: number;
  communication: number;
  pricingTransparency: number;
  timelyDelivery: number;
  customerSupport: number;
}

export interface Review {
  id: string;
  dealId: string;
  companyId: string;
  customerId: string;
  customerName: string;
  projectTitle: string;
  overallRating: number;
  categories: ReviewCategoryRatings;
  comment: string;
  reported: boolean;
  reportReason?: string;
  moderationStatus: 'VISIBLE' | 'HIDDEN';
  createdAt: string;
  updatedAt: string;
}

export type NotificationType =
  | 'NEW_INQUIRY'
  | 'NEW_MESSAGE'
  | 'REQUIREMENTS_CONFIRMED'
  | 'QUOTATION_SUBMITTED'
  | 'QUOTATION_APPROVED'
  | 'QUOTATION_REJECTED'
  | 'COUNTEROFFER_RECEIVED'
  | 'REVISED_QUOTATION_RECEIVED'
  | 'QUOTATION_ACCEPTED'
  | 'QUOTATION_REJECTED_BY_CUSTOMER'
  | 'COMPLETION_CONFIRMATION'
  | 'REVIEW_RECEIVED';

export interface Notification {
  id: string;
  userId: string;
  companyId?: string;
  type: NotificationType;
  title: string;
  message: string;
  linkPath: string;
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  entityType: 'QUOTATION' | 'REQUIREMENT' | 'PRICING_CATALOG' | 'COMPANY' | 'REVIEW';
  entityId: string;
  companyId?: string;
  field: string;
  previousValue: string;
  newValue: string;
  modifiedBy: string;
  reason: string;
  createdAt: string;
}

export interface AIClassificationFeedback {
  id: string;
  requirementId: string;
  companyId: string;
  featureName: string;
  featureDescription: string;
  originalComplexity: ComplexityLevel;
  correctedComplexity: ComplexityLevel;
  originalRisk: RiskLevel;
  correctedRisk: RiskLevel;
  correctionReason: string;
  correctedBy: string;
  createdAt: string;
}

export interface ReportedOrganization {
  id: string;
  companyId: string;
  companyName: string;
  reportedByUserId: string;
  reason: string;
  status: 'OPEN' | 'RESOLVED' | 'DISMISSED';
  createdAt: string;
}

export interface CompanyRankingResult {
  company: Company;
  totalScore: number; // 0 to 100
  breakdown: {
    relevance: number; // max 45
    ratings: number; // max 25
    experience: number; // max 15
    availability: number; // max 10
    budget: number; // max 5
  };
  smoothedRating: number | null;
  matchedTerms: string[];
  matchExplanation: string;
}
