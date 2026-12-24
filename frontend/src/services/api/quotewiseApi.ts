import { apiRequest, setAuthToken } from './apiClient';
import type {
  Company,
  CustomerProject,
  Deal,
  Notification,
  PricingCatalog,
  PricingFeature,
  PricingRule,
  Quotation,
  QuotationVersion,
  Requirement,
  RequirementSuggestion,
  Review,
  User,
  AIAnalysis,
  Conversation,
  Message,
  Negotiation,
  AuditLog,
  AIClassificationFeedback,
  DatasetUpload,
} from '@/types/domain';

function parseJsonSafe<T>(val: unknown, fallback: T): T {
  if (val == null) return fallback;
  if (typeof val !== 'string') return val as T;
  try {
    return JSON.parse(val) as T;
  } catch {
    return fallback;
  }
}

export function mapCompanyDto(raw: Record<string, unknown>): Company {
  return {
    id: String(raw.id),
    name: String(raw.name),
    tagline: String(raw.tagline || ''),
    description: String(raw.description || ''),
    logoText: String(raw.logoText || 'QW'),
    logoColor: String(raw.logoColor || '#FF6B00'),
    bannerAccent: String(raw.bannerAccent || '#0A0A0A'),
    businessEmail: String(raw.businessEmail || ''),
    phoneNumber: raw.phoneNumber ? String(raw.phoneNumber) : undefined,
    website: String(raw.website || ''),
    location: String(raw.location || `${raw.city || ''}, ${raw.state || ''}`),
    state: raw.state ? String(raw.state) : undefined,
    city: raw.city ? String(raw.city) : undefined,
    pinCode: raw.pinCode ? String(raw.pinCode) : undefined,
    businessType: raw.businessType ? String(raw.businessType) : undefined,
    gstin: raw.gstin ? String(raw.gstin) : undefined,
    supportsRemote: Boolean(raw.supportsRemote ?? true),
    yearEstablished: Number(raw.yearEstablished || 2024),
    teamSize: String(raw.teamSize || '10-25'),
    profileStatus: (raw.profileStatus as Company['profileStatus']) || 'PUBLISHED',
    verificationStatus: (raw.verificationStatus as Company['verificationStatus']) || 'UNVERIFIED',
    isNewCompany: Boolean(raw.newCompany ?? raw.isNewCompany ?? false),
    isDemo: Boolean(raw.demo ?? raw.isDemo ?? false),
    publishedAt: raw.publishedAt ? String(raw.publishedAt) : undefined,
    suspended: raw.profileStatus === 'SUSPENDED',
    availability: (raw.availability as Company['availability']) || 'AVAILABLE',
    avgResponseHours: Number(raw.avgResponseHours || 4),
    minProjectBudget: Number(raw.minProjectBudget || 25000),
    maxProjectBudget: Number(raw.maxProjectBudget || 1500000),
    services: Array.isArray(raw.services) ? (raw.services as Company['services']) : [],
    technologies: Array.isArray(raw.technologies)
      ? (raw.technologies as string[])
      : parseJsonSafe<string[]>(raw.technologiesJson, []),
    portfolio: Array.isArray(raw.portfolio)
      ? (raw.portfolio as Record<string, unknown>[]).map((p) => ({
          id: String(p.id),
          companyId: String(p.companyId),
          name: String(p.name),
          description: String(p.description),
          technologies: parseJsonSafe<string[]>(p.technologiesJson, []),
          category: String(p.category || ''),
          portfolioUrl: p.portfolioUrl ? String(p.portfolioUrl) : undefined,
          year: Number(p.projectYear || p.year || 2025),
        }))
      : [],
    pricingRule: raw.pricingRule
      ? mapPricingRule(raw.pricingRule as Record<string, unknown>)
      : {
          id: `pr_${raw.id}`,
          companyId: String(raw.id),
          currency: 'INR',
          defaultHourlyRate: 1500,
          complexityMultipliers: { SMALL: 0.75, MEDIUM: 1.0, LARGE: 1.5 },
          riskMultipliers: { LOW: 1.0, MEDIUM: 1.15, HIGH: 1.3 },
          maxDiscountPercent: 12,
          taxPercent: 18,
          taxInclusive: false,
          pricingPolicyNotes: '',
          showPublicPricing: Boolean(raw.showPublicPricing),
          updatedAt: String(raw.updatedAt || new Date().toISOString()),
        },
    averageRating: raw.averageRating != null ? Number(raw.averageRating) : null,
    reviewCount: Number(raw.reviewCount || 0),
    completedDealsCount: Number(raw.completedDealsCount || 0),
    publicPricingSummary: raw.publicPricingSummary ? String(raw.publicPricingSummary) : undefined,
    createdAt: String(raw.createdAt || new Date().toISOString()),
    updatedAt: String(raw.updatedAt || new Date().toISOString()),
  };
}

export function mapPricingRule(r: Record<string, unknown>): PricingRule {
  return {
    id: String(r.id),
    companyId: String(r.companyId),
    currency: String(r.currency || 'INR'),
    defaultHourlyRate: Number(r.defaultHourlyRate || 1500),
    complexityMultipliers: {
      SMALL: Number(r.smallMultiplier ?? 0.75),
      MEDIUM: Number(r.mediumMultiplier ?? 1.0),
      LARGE: Number(r.largeMultiplier ?? 1.5),
    },
    riskMultipliers: {
      LOW: Number(r.lowRiskMultiplier ?? 1.0),
      MEDIUM: Number(r.mediumRiskMultiplier ?? 1.15),
      HIGH: Number(r.highRiskMultiplier ?? 1.3),
    },
    maxDiscountPercent: Number(r.maxDiscountPercent ?? 12),
    taxPercent: Number(r.taxPercent ?? 18),
    taxInclusive: Boolean(r.taxInclusive ?? false),
    gstRegistrationInfo: r.gstRegistrationInfo ? String(r.gstRegistrationInfo) : undefined,
    pricingPolicyNotes: String(r.pricingPolicyNotes || ''),
    showPublicPricing: Boolean(r.showPublicPricing ?? false),
    updatedAt: String(r.updatedAt || new Date().toISOString()),
  };
}

export function mapQuotationDto(dto: Record<string, unknown>): {
  quotation: Quotation;
  auditLogs: AuditLog[];
} {
  const q = dto.quotation as Record<string, unknown>;
  const verList = (dto.versions as Record<string, unknown>[]) || [];
  const approvals = (dto.approvals as Record<string, unknown>[]) || [];
  const auditRaw = (dto.auditLogs as Record<string, unknown>[]) || [];

  const versions: QuotationVersion[] = verList.map((entry) => {
    const v = entry.version as Record<string, unknown>;
    const snap = (entry.snapshot as Record<string, unknown>) || {};
    const items = (entry.items as Record<string, unknown>[]) || [];
    return {
      id: String(v.id),
      quotationId: String(v.quotationId),
      versionNumber: Number(v.versionNumber),
      status: v.status as Quotation['status'],
      pricingRuleSnapshot: mapPricingRule({ ...snap, id: snap.id || 'snap', companyId: q.companyId }),
      items: items.map((i) => ({
        id: String(i.id),
        requirementId: String(i.requirementId || ''),
        featureName: String(i.featureName),
        catalogFeatureId: i.catalogFeatureId ? String(i.catalogFeatureId) : undefined,
        pricingMethod: (i.pricingMethod as QuotationVersion['items'][0]['pricingMethod']) || 'FEATURE_BASED',
        quantity: Number(i.quantity || 1),
        complexity: (i.complexity as QuotationVersion['items'][0]['complexity']) || 'MEDIUM',
        risk: (i.risk as QuotationVersion['items'][0]['risk']) || 'LOW',
        baseHours: Number(i.baseHours || 0),
        complexityMultiplier: Number(i.complexityMultiplier || 1),
        riskMultiplier: Number(i.riskMultiplier || 1),
        estimatedHours: Number(i.estimatedHours || 0),
        hourlyRate: Number(i.hourlyRate || 0),
        unitPrice: Number(i.unitPrice || 0),
        lineTotal: Number(i.lineTotal || 0),
        optional: Boolean(i.optionalItem ?? i.optional),
        included: Boolean(i.included ?? true),
        dependencies: parseJsonSafe<string[]>(i.dependenciesJson, []),
        isUnknownFeature: Boolean(i.unknownFeature ?? i.isUnknownFeature),
        notes: i.notes ? String(i.notes) : undefined,
      })),
      totalHours: Number(v.totalHours || 0),
      subtotal: Number(v.subtotal || 0),
      discountPercent: Number(v.discountPercent || 0),
      discountAmount: Number(v.discountAmount || 0),
      taxPercent: Number(v.taxPercent || 0),
      taxAmount: Number(v.taxAmount || 0),
      finalAmount: Number(v.finalAmount || 0),
      assumptions: parseJsonSafe<string[]>(v.assumptionsJson, []),
      exclusions: parseJsonSafe<string[]>(v.exclusionsJson, []),
      estimatedDeliveryTimeline: String(v.estimatedDeliveryTimeline || ''),
      paymentTerms: String(v.paymentTerms || ''),
      validityDate: String(v.validityDate || ''),
      maintenanceTerms: String(v.maintenanceTerms || ''),
      supportTerms: String(v.supportTerms || ''),
      changeSummary: String(v.changeSummary || ''),
      createdBy: String(v.createdBy || ''),
      createdAt: String(v.createdAt || new Date().toISOString()),
    };
  });

  const quotation: Quotation = {
    id: String(q.id),
    quotationNumber: String(q.quotationNumber),
    inquiryId: String(q.inquiryId),
    projectId: String(q.projectId),
    customerId: String(q.customerId),
    companyId: String(q.companyId),
    conversationId: String(q.conversationId),
    projectTitle: String(q.projectTitle),
    projectScope: String(q.projectScope),
    currentVersionId: String(q.currentVersionId || versions[versions.length - 1]?.id || ''),
    versions,
    status: q.status as Quotation['status'],
    approvals: approvals.map((a) => ({
      id: String(a.id),
      quotationId: String(a.quotationId),
      versionId: String(a.versionId),
      companyId: String(a.companyId),
      reviewerId: String(a.reviewerId),
      reviewerName: String(a.reviewerName),
      decision: a.decision as Quotation['approvals'][0]['decision'],
      reason: a.reason ? String(a.reason) : undefined,
      createdAt: String(a.createdAt),
    })),
    customerDecisionNote: q.customerDecisionNote ? String(q.customerDecisionNote) : undefined,
    createdAt: String(q.createdAt),
    updatedAt: String(q.updatedAt),
  };

  const auditLogs: AuditLog[] = auditRaw.map((a) => ({
    id: String(a.id),
    entityType: a.entityType as AuditLog['entityType'],
    entityId: String(a.entityId),
    companyId: a.companyId ? String(a.companyId) : undefined,
    field: String(a.fieldName || a.field),
    previousValue: String(a.previousValue || ''),
    newValue: String(a.newValue || ''),
    modifiedBy: String(a.modifiedBy),
    reason: String(a.reason || ''),
    createdAt: String(a.createdAt),
  }));

  return { quotation, auditLogs };
}

function mapProjectDto(p: Record<string, unknown>): CustomerProject {
  return {
    id: String(p.id),
    customerId: String(p.customerId),
    title: String(p.title),
    description: String(p.description),
    serviceCategory: String(p.serviceCategory),
    objectives: parseJsonSafe<string[]>(p.objectivesJson, []),
    targetUsers: String(p.targetUsers || ''),
    budgetMin: Number(p.budgetMin || 0),
    budgetMax: Number(p.budgetMax || 0),
    expectedTimeline: String(p.expectedTimeline || ''),
    platformType: String(p.platformType || ''),
    integrations: parseJsonSafe<string[]>(p.integrationsJson, []),
    hostingPreference: String(p.hostingPreference || ''),
    maintenanceNeeded: Boolean(p.maintenanceNeeded),
    securityRequirements: String(p.securityRequirements || ''),
    coreRequirements: parseJsonSafe<string[]>(p.coreRequirementsJson, []),
    optionalRequirements: parseJsonSafe<string[]>(p.optionalRequirementsJson, []),
    attachments: [],
    status: p.status as CustomerProject['status'],
    createdAt: String(p.createdAt),
    updatedAt: String(p.updatedAt),
  };
}

export const quotewiseApi = {
  async me(): Promise<User | null> {
    return apiRequest<User | null>('/auth/me');
  },

  async demoAccounts(): Promise<User[]> {
    return apiRequest<User[]>('/auth/demo-accounts');
  },

  async login(email: string, password: string): Promise<User> {
    const res = await apiRequest<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(res.token);
    return res.user;
  },

  async demoLogin(userId: string): Promise<User> {
    const res = await apiRequest<{ user: User; token: string }>(`/auth/demo-login/${userId}`, {
      method: 'POST',
    });
    setAuthToken(res.token);
    return res.user;
  },

  async registerCustomer(payload: {
    name: string;
    email: string;
    password: string;
    phoneNumber?: string;
    businessName?: string;
    city?: string;
    state?: string;
    pinCode?: string;
    title?: string;
  }): Promise<User> {
    const res = await apiRequest<{ user: User; token: string }>('/auth/register/customer', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAuthToken(res.token);
    return res.user;
  },

  async registerCompany(payload: Record<string, unknown>): Promise<User> {
    const res = await apiRequest<{ user: User; token: string }>('/auth/register/company', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAuthToken(res.token);
    return res.user;
  },

  async logout(): Promise<void> {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } finally {
      setAuthToken(null);
    }
  },

  async searchCompanies(params: Record<string, string | number | boolean | undefined> = {}): Promise<{
    items: Array<Company & { totalScore?: number; breakdown?: unknown; matchExplanation?: string }>;
    total: number;
  }> {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== 'ALL') qs.set(k, String(v));
    });
    const raw = await apiRequest<{ items: Record<string, unknown>[]; total: number }>(
      `/companies/search?${qs.toString()}`
    );
    return {
      items: raw.items.map((item) => ({
        ...mapCompanyDto(item),
        totalScore: item.totalScore !== undefined ? Number(item.totalScore) : undefined,
        breakdown: item.breakdown,
        matchExplanation: item.matchExplanation ? String(item.matchExplanation) : undefined,
      })),
      total: raw.total,
    };
  },

  async getPublicCompany(id: string): Promise<Company & { reviews: Review[] }> {
    const raw = await apiRequest<Record<string, unknown>>(`/companies/${id}`);
    return {
      ...mapCompanyDto(raw),
      reviews: ((raw.reviews as Record<string, unknown>[]) || []).map((r) => ({
        id: String(r.id),
        dealId: String(r.dealId),
        companyId: String(r.companyId),
        customerId: String(r.customerId),
        customerName: String(r.customerName),
        projectTitle: String(r.projectTitle),
        overallRating: Number(r.overallRating),
        categories: {
          qualityOfWork: Number(r.qualityOfWork),
          communication: Number(r.communication),
          pricingTransparency: Number(r.pricingTransparency),
          timelyDelivery: Number(r.timelyDelivery),
          customerSupport: Number(r.customerSupport),
        },
        comment: String(r.comment),
        reported: Boolean(r.reported),
        reportReason: r.reportReason ? String(r.reportReason) : undefined,
        moderationStatus: (r.moderationStatus as Review['moderationStatus']) || 'VISIBLE',
        createdAt: String(r.createdAt),
        updatedAt: String(r.updatedAt),
      })),
    };
  },

  async getMyCompany(): Promise<{
    company: Company;
    pricingRule: PricingRule;
    members: unknown[];
  }> {
    const raw = await apiRequest<Record<string, unknown>>('/companies/me');
    const comp = mapCompanyDto({
      ...(raw.company as Record<string, unknown>),
      portfolio: raw.portfolio,
      pricingRule: raw.pricingRule,
    });
    return {
      company: comp,
      pricingRule: comp.pricingRule,
      members: (raw.members as unknown[]) || [],
    };
  },

  async updateMyCompany(updates: Record<string, unknown>): Promise<Company> {
    const raw = await apiRequest<Record<string, unknown>>('/companies/me', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    return mapCompanyDto(raw);
  },

  async publishMyCompany(publish: boolean): Promise<Company> {
    const raw = await apiRequest<Record<string, unknown>>(`/companies/me/publish?publish=${publish}`, {
      method: 'POST',
    });
    return mapCompanyDto(raw);
  },

  async addCompanyService(payload: {
    name: string;
    category: string;
    description: string;
    tags: string[];
  }): Promise<void> {
    await apiRequest('/companies/me/services', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async addCompanyPortfolio(payload: {
    name: string;
    category: string;
    description: string;
    technologies: string[];
    year: number;
  }): Promise<void> {
    await apiRequest('/companies/me/portfolio', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getMyCatalog(): Promise<{
    pricingRule: PricingRule;
    catalog: PricingCatalog;
    uploads: DatasetUpload[];
  }> {
    const raw = await apiRequest<Record<string, unknown>>('/catalogs/me');
    const rule = mapPricingRule(raw.pricingRule as Record<string, unknown>);
    const cat = raw.catalog as Record<string, unknown>;
    const vers = (raw.versions as Record<string, unknown>[]) || [];
    const uploads = (raw.uploads as DatasetUpload[]) || [];
    return {
      pricingRule: rule,
      catalog: {
        id: String(cat.id),
        companyId: String(cat.companyId),
        activeVersionId: cat.activeVersionId ? String(cat.activeVersionId) : undefined,
        updatedAt: String(cat.updatedAt),
        versions: vers.map((v) => ({
          id: String(v.id),
          catalogId: String(cat.id),
          versionNumber: Number(v.versionNumber),
          status: v.status as 'ACTIVE' | 'ARCHIVED' | 'DRAFT',
          pricingRuleSnapshot: rule,
          sourceFileName: v.sourceFileName ? String(v.sourceFileName) : undefined,
          importSummary: v.importSummary ? String(v.importSummary) : undefined,
          createdBy: String(v.createdBy),
          createdAt: String(v.createdAt),
          features: ((v.features as Record<string, unknown>[]) || []).map((f) => ({
            id: String(f.id),
            featureCode: String(f.featureCode),
            name: String(f.name),
            category: String(f.category),
            description: String(f.description),
            keywords: parseJsonSafe<string[]>(f.keywordsJson, []),
            aliases: parseJsonSafe<string[]>(f.aliasesJson, []),
            pricingMethod: f.pricingMethod as PricingFeature['pricingMethod'],
            fixedPrice: f.fixedPrice != null ? Number(f.fixedPrice) : undefined,
            baseHours: f.baseHours != null ? Number(f.baseHours) : undefined,
            hourlyRate: f.hourlyRate != null ? Number(f.hourlyRate) : undefined,
            supportedComplexities: ['SMALL', 'MEDIUM', 'LARGE'],
            supportedRisks: ['LOW', 'MEDIUM', 'HIGH'],
            dependencies: [],
            required: Boolean(f.required ?? true),
            active: Boolean(f.active ?? true),
          })),
        })),
      },
      uploads,
    };
  },

  async updatePricingRules(updates: Record<string, unknown>): Promise<PricingRule> {
    const raw = await apiRequest<Record<string, unknown>>('/catalogs/me/rules', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    return mapPricingRule(raw);
  },

  async uploadDatasetFile(file: File): Promise<{
    totalRows: number;
    validFeatures: Record<string, unknown>[];
    errors: Array<{ rowNumber: number; field: string; message: string; rawValue?: string }>;
  }> {
    const form = new FormData();
    form.append('file', file);
    return apiRequest('/datasets/upload', { method: 'POST', body: form });
  },

  async activateCatalog(
    features: PricingFeature[],
    sourceFileName: string,
    importSummary: string
  ): Promise<void> {
    await apiRequest('/catalogs/me/activate', {
      method: 'POST',
      body: JSON.stringify({ features, sourceFileName, importSummary }),
    });
  },

  async getProjects(): Promise<CustomerProject[]> {
    const list = await apiRequest<Record<string, unknown>[]>('/projects');
    return list.map(mapProjectDto);
  },

  async createProject(payload: Record<string, unknown>): Promise<CustomerProject> {
    const p = await apiRequest<Record<string, unknown>>('/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return mapProjectDto(p);
  },

  async getInquiries(): Promise<{
    inquiries: Array<{
      id: string;
      projectId: string;
      customerId: string;
      companyId: string;
      conversationId: string;
      status: string;
      createdAt: string;
      updatedAt: string;
      customerName?: string;
      companyName?: string;
    }>;
    projects: CustomerProject[];
    customerUsers: User[];
  }> {
    const list = await apiRequest<Record<string, unknown>[]>('/inquiries');
    const projects: CustomerProject[] = [];
    const seenProj = new Set<string>();
    const customerUsers: User[] = [];
    const seenCust = new Set<string>();

    const inquiries = list.map((row) => {
      const inq = row.inquiry as Record<string, unknown>;
      const projRaw = row.project as Record<string, unknown> | null;
      if (projRaw && !seenProj.has(String(projRaw.id))) {
        seenProj.add(String(projRaw.id));
        projects.push(mapProjectDto(projRaw));
      }
      const customerId = String(inq.customerId);
      if (row.customerName && !seenCust.has(customerId)) {
        seenCust.add(customerId);
        const now = String(inq.createdAt || new Date().toISOString());
        customerUsers.push({
          id: customerId,
          name: String(row.customerName),
          email: '',
          role: 'CUSTOMER',
          status: 'ACTIVE',
          createdAt: now,
          updatedAt: now,
        });
      }
      return {
        id: String(inq.id),
        projectId: String(inq.projectId),
        customerId,
        companyId: String(inq.companyId),
        conversationId: String(inq.conversationId),
        status: String(inq.status),
        createdAt: String(inq.createdAt),
        updatedAt: String(inq.updatedAt),
        customerName: row.customerName ? String(row.customerName) : undefined,
        companyName: row.companyName ? String(row.companyName) : undefined,
      };
    });

    return { inquiries, projects, customerUsers };
  },

  async sendInquiries(projectId: string, companyIds: string[]): Promise<Conversation[]> {
    return apiRequest<Conversation[]>('/inquiries', {
      method: 'POST',
      body: JSON.stringify({ projectId, companyIds }),
    });
  },

  async getConversations(): Promise<Conversation[]> {
    const list = await apiRequest<Record<string, unknown>[]>('/conversations');
    return list.map((c) => ({
      id: String(c.id),
      inquiryId: String(c.inquiryId),
      projectId: String(c.projectId),
      customerId: String(c.customerId),
      companyId: String(c.companyId),
      title: String(c.title),
      participants: [],
      unreadByCustomer: Number(c.unreadByCustomer || 0),
      unreadByCompany: Number(c.unreadByCompany || 0),
      scopeConfirmedByCustomer: Boolean(c.scopeConfirmedByCustomer),
      documentedAssumptions: parseJsonSafe<string[]>(c.documentedAssumptionsJson, []),
      lastMessageAt: String(c.lastMessageAt),
      createdAt: String(c.createdAt),
    }));
  },

  async getConversationRoom(conversationId: string): Promise<{
    messages: Message[];
    requirements: Requirement[];
    suggestions: RequirementSuggestion[];
    analysis: AIAnalysis | null;
    project: CustomerProject | null;
  }> {
    const raw = await apiRequest<Record<string, unknown>>(`/conversations/${conversationId}/room`);
    const msgs = ((raw.messages as Record<string, unknown>[]) || []).map((m) => ({
      id: String(m.id),
      conversationId: String(m.conversationId),
      senderId: String(m.senderId),
      senderName: String(m.senderName),
      senderType: m.senderType as Message['senderType'],
      content: String(m.content),
      isSimulatedAI: Boolean(m.simulatedAi ?? m.isSimulatedAI),
      createdAt: String(m.createdAt),
    }));

    const reqs = ((raw.requirements as Record<string, unknown>[]) || []).map((entry) => {
      const r = entry.requirement as Record<string, unknown>;
      const fm = entry.catalogMatch as Record<string, unknown> | null;
      return {
        id: String(r.id),
        conversationId: String(r.conversationId),
        projectId: String(r.projectId),
        companyId: String(r.companyId),
        featureName: String(r.featureName),
        description: String(r.description),
        status: r.status as Requirement['status'],
        complexity: r.complexity as Requirement['complexity'],
        risk: r.risk as Requirement['risk'],
        dependencies: parseJsonSafe<string[]>(r.dependenciesJson, []),
        catalogMatch: fm
          ? {
              requirementId: String(r.id),
              catalogFeatureId: fm.catalogFeatureId ? String(fm.catalogFeatureId) : undefined,
              catalogFeatureName: fm.catalogFeatureName ? String(fm.catalogFeatureName) : undefined,
              confidence: Number(fm.confidence || 0),
              matchMethod: fm.matchMethod as NonNullable<Requirement['catalogMatch']>['matchMethod'],
              needsAdminAttention: Boolean(fm.needsAdminAttention),
              manualHoursOverride: fm.manualHoursOverride != null ? Number(fm.manualHoursOverride) : undefined,
              manualFixedPriceOverride:
                fm.manualFixedPriceOverride != null ? Number(fm.manualFixedPriceOverride) : undefined,
            }
          : undefined,
        humanCorrected: Boolean(r.humanCorrected),
        humanCorrectionNote: r.humanCorrectionNote ? String(r.humanCorrectionNote) : undefined,
        optionalFeature: Boolean(r.optionalFeature),
        createdAt: String(r.createdAt),
        updatedAt: String(r.updatedAt),
      };
    });

    const sugs = ((raw.suggestions as Record<string, unknown>[]) || []).map((s) => ({
      id: String(s.id),
      conversationId: String(s.conversationId),
      featureName: String(s.featureName),
      rationale: String(s.rationale),
      recommendedComplexity: s.recommendedComplexity as RequirementSuggestion['recommendedComplexity'],
      recommendedRisk: s.recommendedRisk as RequirementSuggestion['recommendedRisk'],
      dependencies: parseJsonSafe<string[]>(s.dependenciesJson, []),
      status: s.status as RequirementSuggestion['status'],
      createdAt: String(s.createdAt),
    }));

    const aRaw = raw.analysis as Record<string, unknown> | null;
    const analysis: AIAnalysis | null = aRaw
      ? {
          id: String(aRaw.id),
          conversationId: String(aRaw.conversationId),
          scenario: String(aRaw.scenario),
          summary: String(aRaw.summary),
          completenessScore: Number(aRaw.completenessScore || 0),
          checklist: parseJsonSafe(aRaw.checklistJson, []),
          missingInformation: parseJsonSafe(aRaw.missingInfoJson, []),
          clarificationQuestions: parseJsonSafe(aRaw.clarificationQuestionsJson, []),
          ambiguities: parseJsonSafe(aRaw.ambiguitiesJson, []),
          isSimulated: true,
          updatedAt: String(aRaw.updatedAt),
        }
      : null;

    const project = raw.project ? mapProjectDto(raw.project as Record<string, unknown>) : null;
    return { messages: msgs, requirements: reqs, suggestions: sugs, analysis, project };
  },

  async sendMessage(conversationId: string, content: string, askAI = false): Promise<void> {
    await apiRequest(`/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content, askAI }),
    });
  },

  async markConversationRead(conversationId: string): Promise<void> {
    await apiRequest(`/conversations/${conversationId}/read`, { method: 'POST' });
  },

  async confirmScope(conversationId: string, assumptions: string[] = []): Promise<void> {
    await apiRequest(`/conversations/${conversationId}/confirm-scope`, {
      method: 'POST',
      body: JSON.stringify({ assumptions }),
    });
  },

  async respondSuggestion(suggestionId: string, accept: boolean): Promise<void> {
    await apiRequest(`/suggestions/${suggestionId}/respond?accept=${accept}`, { method: 'POST' });
  },

  async updateRequirement(requirementId: string, payload: Record<string, unknown>): Promise<void> {
    await apiRequest(`/requirements/${requirementId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async addManualRequirement(conversationId: string, payload: Record<string, unknown>): Promise<void> {
    await apiRequest(`/conversations/${conversationId}/requirements`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getQuotations(): Promise<{
    quotations: Quotation[];
    auditLogs: AuditLog[];
    customerUsers: User[];
  }> {
    const rawList = await apiRequest<Record<string, unknown>[]>('/quotations');
    const quotations: Quotation[] = [];
    const auditLogs: AuditLog[] = [];
    const customerUsers: User[] = [];
    const seenCust = new Set<string>();
    for (const dto of rawList) {
      const mapped = mapQuotationDto(dto);
      quotations.push(mapped.quotation);
      auditLogs.push(...mapped.auditLogs);
      if (dto.customerName && !seenCust.has(mapped.quotation.customerId)) {
        seenCust.add(mapped.quotation.customerId);
        customerUsers.push({
          id: mapped.quotation.customerId,
          name: String(dto.customerName),
          email: '',
          role: 'CUSTOMER',
          status: 'ACTIVE',
          createdAt: mapped.quotation.createdAt,
          updatedAt: mapped.quotation.updatedAt,
        });
      }
    }
    return { quotations, auditLogs, customerUsers };
  },

  async generateQuotation(conversationId: string): Promise<Quotation> {
    const dto = await apiRequest<Record<string, unknown>>(`/quotations/generate/${conversationId}`, {
      method: 'POST',
    });
    return mapQuotationDto(dto).quotation;
  },

  async editDraftQuotation(quotationId: string, payload: Record<string, unknown>): Promise<Quotation> {
    const dto = await apiRequest<Record<string, unknown>>(`/quotations/${quotationId}/draft`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return mapQuotationDto(dto).quotation;
  },

  async reviewApproval(
    quotationId: string,
    decision: 'APPROVED' | 'REJECTED' | 'CLARIFICATION_REQUESTED',
    reason: string,
    sendImmediately = true
  ): Promise<Quotation> {
    const dto = await apiRequest<Record<string, unknown>>(`/approvals/${quotationId}`, {
      method: 'POST',
      body: JSON.stringify({ decision, reason, sendImmediately }),
    });
    return mapQuotationDto(dto).quotation;
  },

  async customerRespondQuotation(
    quotationId: string,
    decision: 'ACCEPT' | 'REJECT' | 'REQUEST_CHANGES',
    note?: string
  ): Promise<{ deal?: Deal }> {
    return apiRequest<{ deal?: Deal }>(`/quotations/${quotationId}/respond`, {
      method: 'POST',
      body: JSON.stringify({ decision, note }),
    });
  },

  async getNegotiations(): Promise<Negotiation[]> {
    const list = await apiRequest<Record<string, unknown>[]>('/negotiations');
    return list.map((row) => {
      const n = row.negotiation as Record<string, unknown>;
      const offers = (row.offers as Record<string, unknown>[]) || [];
      return {
        id: String(n.id),
        quotationId: String(n.quotationId),
        inquiryId: String(n.inquiryId),
        customerId: String(n.customerId),
        companyId: String(n.companyId),
        status: n.status as Negotiation['status'],
        createdAt: String(n.createdAt),
        updatedAt: String(n.updatedAt),
        offers: offers.map((o) => ({
          id: String(o.id),
          negotiationId: String(o.negotiationId),
          quotationId: String(o.quotationId),
          versionId: String(o.versionId),
          senderRole: o.senderRole as 'CUSTOMER' | 'COMPANY',
          senderId: String(o.senderId),
          senderName: String(o.senderName),
          proposedBudget: o.proposedBudget != null ? Number(o.proposedBudget) : undefined,
          requestedDiscountPercent:
            o.requestedDiscountPercent != null ? Number(o.requestedDiscountPercent) : undefined,
          requestedTimeline: o.requestedTimeline ? String(o.requestedTimeline) : undefined,
          message: String(o.message),
          aiSuggestions: parseJsonSafe<string[]>(o.aiSuggestionsJson, []),
          status: o.status as Negotiation['offers'][0]['status'],
          createdAt: String(o.createdAt),
        })),
      };
    });
  },

  async submitCounterOffer(quotationId: string, payload: Record<string, unknown>): Promise<void> {
    await apiRequest(`/negotiations/${quotationId}/counteroffer`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async respondNegotiation(quotationId: string, payload: Record<string, unknown>): Promise<void> {
    await apiRequest(`/negotiations/${quotationId}/respond`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getDeals(): Promise<Deal[]> {
    const list = await apiRequest<Record<string, unknown>[]>('/deals');
    return list.map((d) => ({
      id: String(d.id),
      quotationId: String(d.quotationId),
      acceptedVersionId: String(d.acceptedVersionId),
      acceptedVersionNumber: Number(d.acceptedVersionNumber),
      inquiryId: String(d.inquiryId),
      projectId: String(d.projectId),
      customerId: String(d.customerId),
      companyId: String(d.companyId),
      projectTitle: String(d.projectTitle),
      agreedAmount: Number(d.agreedAmount),
      currency: String(d.currency || 'INR'),
      agreedTimeline: String(d.agreedTimeline),
      confirmedScopeItems: parseJsonSafe<string[]>(d.confirmedScopeJson, []),
      lifecycleStatus: d.lifecycleStatus as Deal['lifecycleStatus'],
      confirmedAt: String(d.confirmedAt),
      completedAt: d.completedAt ? String(d.completedAt) : undefined,
    }));
  },

  async updateDealLifecycle(dealId: string, nextStatus: string): Promise<void> {
    await apiRequest(`/deals/${dealId}/lifecycle?nextStatus=${encodeURIComponent(nextStatus)}`, {
      method: 'POST',
    });
  },

  async getMyReviews(): Promise<Review[]> {
    const list = await apiRequest<Record<string, unknown>[]>('/reviews/mine');
    return list.map((r) => ({
      id: String(r.id),
      dealId: String(r.dealId),
      companyId: String(r.companyId),
      customerId: String(r.customerId),
      customerName: String(r.customerName),
      projectTitle: String(r.projectTitle),
      overallRating: Number(r.overallRating),
      categories: {
        qualityOfWork: Number(r.qualityOfWork),
        communication: Number(r.communication),
        pricingTransparency: Number(r.pricingTransparency),
        timelyDelivery: Number(r.timelyDelivery),
        customerSupport: Number(r.customerSupport),
      },
      comment: String(r.comment),
      reported: Boolean(r.reported),
      reportReason: r.reportReason ? String(r.reportReason) : undefined,
      moderationStatus: (r.moderationStatus as Review['moderationStatus']) || 'VISIBLE',
      createdAt: String(r.createdAt),
      updatedAt: String(r.updatedAt),
    }));
  },

  async submitReview(payload: Record<string, unknown>): Promise<Review> {
    return apiRequest<Review>('/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async editReview(reviewId: string, payload: Record<string, unknown>): Promise<void> {
    await apiRequest(`/reviews/${reviewId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async reportReview(reviewId: string, reason: string): Promise<void> {
    await apiRequest(`/reviews/${reviewId}/report`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },

  async getNotifications(): Promise<Notification[]> {
    return apiRequest<Notification[]>('/notifications');
  },

  async markNotificationRead(id: string): Promise<void> {
    await apiRequest(`/notifications/${id}/read`, { method: 'POST' });
  },

  async markAllNotificationsRead(): Promise<void> {
    await apiRequest('/notifications/read-all', { method: 'POST' });
  },

  async getSavedCompanyIds(): Promise<string[]> {
    return apiRequest<string[]>('/customers/saved');
  },

  async toggleSavedCompany(companyId: string): Promise<{ saved: boolean }> {
    return apiRequest<{ saved: boolean }>(`/customers/saved/${companyId}`, { method: 'POST' });
  },

  async getCompanyAnalytics(): Promise<{
    aiFeedbacks: AIClassificationFeedback[];
  }> {
    return apiRequest('/analytics/company');
  },

  async getAdminOverview(): Promise<{
    companies: Record<string, unknown>[];
    users: User[];
    flaggedReviews: Record<string, unknown>[];
  }> {
    return apiRequest('/admin/overview');
  },

  async adminVerifyCompany(companyId: string, status: string, notes = ''): Promise<void> {
    await apiRequest(
      `/admin/companies/${companyId}/verify?status=${encodeURIComponent(status)}&notes=${encodeURIComponent(notes)}`,
      { method: 'POST' }
    );
  },

  async adminToggleSuspend(companyId: string): Promise<void> {
    await apiRequest(`/admin/companies/${companyId}/suspend`, { method: 'POST' });
  },

  async adminToggleUserStatus(userId: string): Promise<void> {
    await apiRequest(`/admin/users/${userId}/toggle-status`, { method: 'POST' });
  },

  async adminModerateReview(reviewId: string, moderationStatus: string): Promise<void> {
    await apiRequest(
      `/admin/reviews/${reviewId}/moderate?moderationStatus=${encodeURIComponent(moderationStatus)}`,
      { method: 'POST' }
    );
  },
};
