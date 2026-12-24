import { create } from 'zustand';
import type { QuoteWiseDatabaseState } from '@/services/mock/seedData';
import { quoteWiseRepository } from '@/repositories/quoteWiseRepository';
import { API_CONFIG, ApiConnectionError } from '@/services/api/apiClient';
import { quotewiseApi, mapCompanyDto } from '@/services/api/quotewiseApi';
import { wsClient } from '@/services/api/wsClient';
import { mockAIProvider } from '@/services/ai/MockAIProvider';
import { matchRequirementToCatalog } from '@/services/matching/featureMatcher';
import {
  assertValidQuotationTransition,
  buildEstimate,
  QuotationValidationError,
  recalculateTotals,
  validateFeatureDependencies,
} from '@/services/estimation/quotationEngine';
import type {
  Company,
  CompanyInquiry,
  ComplexityLevel,
  Conversation,
  CustomerProject,
  DatasetUpload,
  Deal,
  DealLifecycleStatus,
  Message,
  Negotiation,
  Notification,
  PortfolioProject,
  PricingCatalogVersion,
  PricingFeature,
  PricingRule,
  Quotation,
  QuotationItem,
  QuotationStatus,
  QuotationVersion,
  Requirement,
  RequirementStatus,
  Review,
  ReviewCategoryRatings,
  RiskLevel,
  Service,
  User,
} from '@/types/domain';
import type { AppLocale } from '@/i18n/translations';
import { generateId, roundMoney } from '@/utils/format';

export interface CompanyRegistrationPayload {
  adminName: string;
  adminEmail: string;
  password?: string;
  companyName: string;
  tagline: string;
  description: string;
  logoText: string;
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
  services: Omit<Service, 'id' | 'companyId'>[];
  technologies: string[];
  portfolio: Omit<PortfolioProject, 'id' | 'companyId'>[];
  features: PricingFeature[];
  pricingRule: Omit<PricingRule, 'id' | 'companyId' | 'updatedAt'>;
  sourceFileName?: string;
  publishImmediately?: boolean;
}

interface QuoteWiseStore extends QuoteWiseDatabaseState {
  currentUserId: string | null;
  connectedUser: User | null;
  appMode: 'connected' | 'mock';
  isHydrating: boolean;
  backendError: string | null;
  demoAccounts: User[];
  hideDemo: boolean;
  locale: AppLocale;

  setLocale: (locale: AppLocale) => void;
  setHideDemo: (hide: boolean) => void;
  hydrateFromBackend: () => Promise<void>;
  loadConversationRoom: (conversationId: string) => Promise<void>;

  // Auth & Session
  getCurrentUser: () => User | null;
  loginDemo: (userId: string) => Promise<void> | void;
  loginWithPassword: (email: string, password: string) => Promise<{ ok: boolean; error?: string; user?: User }>;
  loginByEmail: (email: string) => { ok: boolean; error?: string; user?: User };
  registerCustomer: (
    name: string,
    email: string,
    title?: string,
    extra?: {
      password?: string;
      phoneNumber?: string;
      businessName?: string;
      city?: string;
      state?: string;
      pinCode?: string;
    }
  ) => Promise<User> | User;
  registerCompany: (payload: CompanyRegistrationPayload) => Promise<{ user: User; company?: Company }> | { user: User; company: Company };
  logout: () => Promise<void> | void;
  resetDemoData: () => void;

  // Customer & Company Discovery
  toggleSaveCompany: (companyId: string) => Promise<void> | void;
  createProject: (
    data: Omit<CustomerProject, 'id' | 'customerId' | 'status' | 'createdAt' | 'updatedAt'>
  ) => Promise<CustomerProject> | CustomerProject;
  sendProjectInquiries: (projectId: string, companyIds: string[]) => Promise<Conversation[]> | Conversation[];

  // 3-Way Conversations & AI Requirement Intelligence
  markConversationRead: (conversationId: string) => Promise<void> | void;
  sendMessage: (
    conversationId: string,
    content: string,
    options?: { askAI?: boolean; attachments?: string[] }
  ) => Promise<void> | void;
  runAIAnalysis: (conversationId: string, triggerMessage?: string) => Promise<void> | void;
  respondToSuggestion: (suggestionId: string, accept: boolean) => Promise<void> | void;
  updateRequirement: (
    requirementId: string,
    updates: Partial<Pick<Requirement, 'status' | 'complexity' | 'risk' | 'optionalFeature' | 'featureName' | 'description'>>,
    correctionReason?: string
  ) => Promise<void> | void;
  addManualRequirement: (
    conversationId: string,
    featureName: string,
    description: string,
    complexity: ComplexityLevel,
    risk: RiskLevel,
    optionalFeature?: boolean
  ) => Promise<void> | void;
  overrideRequirementCatalogMatch: (
    requirementId: string,
    params: {
      catalogFeatureId?: string;
      manualHoursOverride?: number;
      manualFixedPriceOverride?: number;
    }
  ) => Promise<void> | void;
  confirmConversationScope: (conversationId: string, assumptions?: string[]) => Promise<void> | void;

  // Pricing Catalog Management
  updateCompanyProfile: (companyId: string, updates: Partial<Company>) => Promise<void> | void;
  publishCompanyProfile: (publish: boolean) => Promise<void>;
  updatePricingRules: (companyId: string, updates: Partial<PricingRule>) => Promise<void> | void;
  saveAndActivateCatalog: (
    companyId: string,
    features: PricingFeature[],
    sourceFileName?: string,
    importSummary?: string,
    uploadRecord?: Omit<DatasetUpload, 'id' | 'companyId' | 'createdAt'>
  ) => Promise<PricingCatalogVersion | undefined> | PricingCatalogVersion;

  // Quotations & Human Approval
  generateDraftQuotation: (conversationId: string) => Promise<Quotation> | Quotation;
  editDraftQuotation: (
    quotationId: string,
    updates: {
      items?: QuotationItem[];
      discountPercent?: number;
      assumptions?: string[];
      exclusions?: string[];
      estimatedDeliveryTimeline?: string;
      paymentTerms?: string;
      validityDate?: string;
      maintenanceTerms?: string;
      supportTerms?: string;
      reason: string;
    }
  ) => Promise<void> | void;
  submitQuotationForReview: (quotationId: string) => void;
  reviewQuotation: (
    quotationId: string,
    decision: 'APPROVED' | 'REJECTED' | 'CLARIFICATION_REQUESTED',
    reason: string,
    sendImmediately?: boolean
  ) => Promise<void> | void;
  sendApprovedQuotationToCustomer: (quotationId: string) => void;

  // Customer Quotation Actions & Negotiation
  customerRespondQuotation: (
    quotationId: string,
    decision: 'ACCEPT' | 'REJECT' | 'REQUEST_CHANGES',
    note?: string
  ) => Promise<Deal | null> | Deal | null;
  submitCounterOffer: (params: {
    quotationId: string;
    proposedBudget?: number;
    requestedDiscountPercent?: number;
    requestedTimeline?: string;
    removedOptionalItemIds?: string[];
    message: string;
  }) => Promise<void> | void;
  companyRespondNegotiation: (params: {
    quotationId: string;
    offerId: string;
    action: 'ACCEPT' | 'REJECT' | 'REVISE';
    revisedItems?: QuotationItem[];
    revisedDiscountPercent?: number;
    revisedTimeline?: string;
    message: string;
    autoApproveAndSend?: boolean;
  }) => Promise<void> | void;

  // Deal Lifecycle & Verified Reviews
  updateDealLifecycle: (dealId: string, nextStatus: DealLifecycleStatus) => Promise<void> | void;
  submitReview: (params: {
    dealId: string;
    categories: ReviewCategoryRatings;
    comment: string;
  }) => Promise<Review> | Review;
  editReview: (
    reviewId: string,
    categories: ReviewCategoryRatings,
    comment: string
  ) => Promise<void> | void;
  reportReview: (reviewId: string, reason: string) => Promise<void> | void;

  // Notifications & Platform Admin
  markNotificationRead: (notificationId: string) => Promise<void> | void;
  markAllNotificationsRead: () => Promise<void> | void;
  adminVerifyCompany: (companyId: string, status: 'VERIFIED' | 'VERIFICATION_REJECTED' | 'REJECTED') => Promise<void> | void;
  adminToggleCompanySuspension: (companyId: string) => Promise<void> | void;
  adminToggleUserStatus: (userId: string) => Promise<void> | void;
  adminModerateReview: (reviewId: string, moderationStatus: 'VISIBLE' | 'HIDDEN') => Promise<void> | void;
  adminResolveOrgReport: (reportId: string, status: 'RESOLVED' | 'DISMISSED') => void;
}

function persistAndReturn(state: QuoteWiseDatabaseState): QuoteWiseDatabaseState {
  quoteWiseRepository.saveState(state);
  return state;
}

function extractDb(s: QuoteWiseStore): QuoteWiseDatabaseState {
  return {
    users: s.users,
    companies: s.companies,
    companyMembers: s.companyMembers,
    pricingCatalogs: s.pricingCatalogs,
    datasetUploads: s.datasetUploads,
    projects: s.projects,
    inquiries: s.inquiries,
    conversations: s.conversations,
    messages: s.messages,
    requirements: s.requirements,
    suggestions: s.suggestions,
    aiAnalyses: s.aiAnalyses,
    quotations: s.quotations,
    negotiations: s.negotiations,
    deals: s.deals,
    reviews: s.reviews,
    notifications: s.notifications,
    auditLogs: s.auditLogs,
    aiFeedbacks: s.aiFeedbacks,
    reportedOrganizations: s.reportedOrganizations,
    savedCompanyIdsByUser: s.savedCompanyIdsByUser,
  };
}

function getActiveCatalogFeatures(
  catalogs: QuoteWiseDatabaseState['pricingCatalogs'],
  companyId: string
): PricingFeature[] {
  const cat = catalogs.find((c) => c.companyId === companyId);
  if (!cat) return [];
  const ver = cat.versions.find((v) => v.id === cat.activeVersionId) || cat.versions[0];
  return ver ? ver.features : [];
}

function recomputeCompanyRating(
  companyId: string,
  reviews: Review[],
  deals: Deal[]
): { averageRating: number | null; reviewCount: number; completedDealsCount: number } {
  const visible = reviews.filter(
    (r) => r.companyId === companyId && r.moderationStatus === 'VISIBLE'
  );
  const completedDealsCount = deals.filter(
    (d) => d.companyId === companyId && d.lifecycleStatus === 'COMPLETED'
  ).length;
  if (visible.length === 0) {
    return { averageRating: null, reviewCount: 0, completedDealsCount };
  }
  const avg = visible.reduce((s, r) => s + r.overallRating, 0) / visible.length;
  return {
    averageRating: Number(avg.toFixed(1)),
    reviewCount: visible.length,
    completedDealsCount,
  };
}

const initialDb: QuoteWiseDatabaseState =
  API_CONFIG.mode === 'mock'
    ? quoteWiseRepository.loadState()
    : {
        users: [],
        companies: [],
        companyMembers: [],
        pricingCatalogs: [],
        datasetUploads: [],
        projects: [],
        inquiries: [],
        conversations: [],
        messages: [],
        requirements: [],
        suggestions: [],
        aiAnalyses: [],
        quotations: [],
        negotiations: [],
        deals: [],
        reviews: [],
        notifications: [],
        auditLogs: [],
        aiFeedbacks: [],
        reportedOrganizations: [],
        savedCompanyIdsByUser: {},
      };

const initialUserId = API_CONFIG.mode === 'mock' ? quoteWiseRepository.loadSessionUserId() : null;
let unsubNotifWs: (() => void) | null = null;
let unsubConvWs: (() => void) | null = null;

export const useQuoteWiseStore = create<QuoteWiseStore>((set, get) => ({
  ...initialDb,
  currentUserId: initialUserId,
  connectedUser: null,
  appMode: API_CONFIG.mode,
  isHydrating: false,
  backendError: null,
  demoAccounts: [],
  hideDemo: false,
  locale: 'en',

  setLocale: (locale) => set({ locale }),

  setHideDemo: (hide) => {
    set({ hideDemo: hide });
    if (get().appMode === 'connected') {
      void get().hydrateFromBackend();
    }
  },

  hydrateFromBackend: async () => {
    if (get().appMode !== 'connected') return;
    set({ isHydrating: true, backendError: null });
    try {
      const [searchRes, demoAccs, meUser] = await Promise.all([
        quotewiseApi.searchCompanies({ hideDemo: get().hideDemo, size: 100 }),
        API_CONFIG.demoEnabled ? quotewiseApi.demoAccounts().catch(() => []) : Promise.resolve([]),
        quotewiseApi.me().catch(() => null),
      ]);

      let companies = searchRes.items;
      let projects: CustomerProject[] = [];
      let inquiries: CompanyInquiry[] = [];
      let conversations: Conversation[] = [];
      let quotations: Quotation[] = [];
      let auditLogs: QuoteWiseDatabaseState['auditLogs'] = [];
      let negotiations: Negotiation[] = [];
      let deals: Deal[] = [];
      let reviews: Review[] = [];
      let notifications: Notification[] = [];
      let pricingCatalogs = get().pricingCatalogs;
      let datasetUploads = get().datasetUploads;
      let savedCompanyIdsByUser = get().savedCompanyIdsByUser;
      let aiFeedbacks = get().aiFeedbacks;
      let users = demoAccs;

      if (meUser) {
        const [inqRes, convRes, quotRes, negRes, dealRes, revRes, notifRes] = await Promise.all([
          quotewiseApi.getInquiries(),
          quotewiseApi.getConversations(),
          quotewiseApi.getQuotations(),
          quotewiseApi.getNegotiations(),
          quotewiseApi.getDeals(),
          quotewiseApi.getMyReviews(),
          quotewiseApi.getNotifications(),
        ]);

        inquiries = inqRes.inquiries as CompanyInquiry[];
        conversations = convRes;
        quotations = quotRes.quotations;
        auditLogs = quotRes.auditLogs;
        negotiations = negRes;
        deals = dealRes;
        reviews = revRes;
        notifications = notifRes;

        const mergedUsersMap = new Map<string, User>();
        demoAccs.forEach((u) => mergedUsersMap.set(u.id, u));
        inqRes.customerUsers.forEach((u) => {
          if (!mergedUsersMap.has(u.id)) mergedUsersMap.set(u.id, u);
        });
        quotRes.customerUsers.forEach((u) => {
          if (!mergedUsersMap.has(u.id)) mergedUsersMap.set(u.id, u);
        });
        users = Array.from(mergedUsersMap.values());

        if (meUser.role === 'CUSTOMER') {
          const [pList, savedIds] = await Promise.all([
            quotewiseApi.getProjects(),
            quotewiseApi.getSavedCompanyIds(),
          ]);
          projects = pList;
          savedCompanyIdsByUser = { [meUser.id]: savedIds };
        } else if (meUser.role === 'COMPANY_ADMIN' || meUser.role === 'COMPANY_REPRESENTATIVE') {
          projects = inqRes.projects;
          const [myComp, myCat, analytics] = await Promise.all([
            quotewiseApi.getMyCompany(),
            quotewiseApi.getMyCatalog(),
            quotewiseApi.getCompanyAnalytics().catch(() => ({ aiFeedbacks: [] })),
          ]);
          companies = [
            myComp.company,
            ...companies.filter((c) => c.id !== myComp.company.id),
          ];
          pricingCatalogs = [myCat.catalog];
          datasetUploads = myCat.uploads;
          aiFeedbacks = analytics.aiFeedbacks || [];
        } else if (meUser.role === 'PLATFORM_ADMIN') {
          projects = inqRes.projects;
          const adminData = await quotewiseApi.getAdminOverview();
          companies = adminData.companies.map(mapCompanyDto);
          users = adminData.users;
          reviews = adminData.flaggedReviews.map((r) => ({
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
        }

        // Subscribe to real-time WebSocket notifications
        if (unsubNotifWs) unsubNotifWs();
        wsClient.connect();
        unsubNotifWs = wsClient.subscribe(`/topic/notifications/${meUser.id}`, (payload) => {
          const notif = payload as Notification;
          set((s) => ({
            notifications: [notif, ...s.notifications.filter((n) => n.id !== notif.id)],
          }));
        });
      }

      set({
        connectedUser: meUser,
        currentUserId: meUser?.id || null,
        users,
        demoAccounts: demoAccs,
        companies,
        projects,
        inquiries,
        conversations,
        quotations,
        auditLogs,
        negotiations,
        deals,
        reviews,
        notifications,
        pricingCatalogs,
        datasetUploads,
        savedCompanyIdsByUser,
        aiFeedbacks,
        isHydrating: false,
        backendError: null,
      });
    } catch (err) {
      const msg =
        err instanceof ApiConnectionError
          ? err.message
          : err instanceof Error
          ? err.message
          : 'Failed to connect to QuoteWise backend.';
      set({ isHydrating: false, backendError: msg });
    }
  },

  loadConversationRoom: async (conversationId) => {
    if (get().appMode !== 'connected') return;
    const room = await quotewiseApi.getConversationRoom(conversationId);
    await quotewiseApi.markConversationRead(conversationId).catch(() => {});

    set((s) => ({
      projects: room.project
        ? [
            ...s.projects.filter((p) => p.id !== room.project!.id),
            room.project,
          ]
        : s.projects,
      messages: [
        ...s.messages.filter((m) => m.conversationId !== conversationId),
        ...room.messages,
      ],
      requirements: [
        ...s.requirements.filter((r) => r.conversationId !== conversationId),
        ...room.requirements,
      ],
      suggestions: [
        ...s.suggestions.filter((sg) => sg.conversationId !== conversationId),
        ...room.suggestions,
      ],
      aiAnalyses: room.analysis
        ? [
            ...s.aiAnalyses.filter((a) => a.conversationId !== conversationId),
            room.analysis,
          ]
        : s.aiAnalyses,
    }));

    // Live WebSocket subscription for Browser A <-> Browser B real-time chat
    if (unsubConvWs) unsubConvWs();
    unsubConvWs = wsClient.subscribe(`/topic/conversations/${conversationId}`, (payload) => {
      const raw = payload as Record<string, unknown>;
      const msg: Message = {
        id: String(raw.id),
        conversationId: String(raw.conversationId),
        senderId: String(raw.senderId),
        senderName: String(raw.senderName),
        senderType: raw.senderType as Message['senderType'],
        content: String(raw.content),
        isSimulatedAI: Boolean(raw.simulatedAi ?? raw.isSimulatedAI),
        createdAt: String(raw.createdAt),
      };
      set((s) => ({
        messages: s.messages.some((m) => m.id === msg.id)
          ? s.messages
          : [...s.messages, msg],
      }));
    });
  },

  getCurrentUser: () => {
    if (get().appMode === 'connected') {
      return get().connectedUser;
    }
    const uid = get().currentUserId;
    if (!uid) return null;
    return get().users.find((u) => u.id === uid) || null;
  },

  loginDemo: async (userId) => {
    if (get().appMode === 'connected') {
      const user = await quotewiseApi.demoLogin(userId);
      set({ connectedUser: user, currentUserId: user.id });
      await get().hydrateFromBackend();
      return;
    }
    quoteWiseRepository.saveSessionUserId(userId);
    set({ currentUserId: userId });
  },

  loginWithPassword: async (email, password) => {
    if (get().appMode === 'connected') {
      try {
        const user = await quotewiseApi.login(email, password);
        set({ connectedUser: user, currentUserId: user.id });
        await get().hydrateFromBackend();
        return { ok: true, user };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : 'Login failed' };
      }
    }
    return get().loginByEmail(email);
  },

  loginByEmail: (email) => {
    const found = get().users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!found) {
      return { ok: false, error: 'No demo account matched that email.' };
    }
    if (found.status === 'SUSPENDED') {
      return { ok: false, error: 'This account is suspended.' };
    }
    quoteWiseRepository.saveSessionUserId(found.id);
    set({ currentUserId: found.id });
    return { ok: true, user: found };
  },

  registerCustomer: async (name, email, title, extra) => {
    if (get().appMode === 'connected') {
      const user = await quotewiseApi.registerCustomer({
        name,
        email,
        password: extra?.password || 'Demo@1234',
        phoneNumber: extra?.phoneNumber,
        businessName: extra?.businessName,
        city: extra?.city,
        state: extra?.state,
        pinCode: extra?.pinCode,
        title,
      });
      set({ connectedUser: user, currentUserId: user.id });
      await get().hydrateFromBackend();
      return user;
    }

    const now = new Date().toISOString();
    const user: User = {
      id: generateId('user_cust'),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: 'CUSTOMER',
      status: 'ACTIVE',
      title: title || 'Project Owner',
      createdAt: now,
      updatedAt: now,
    };
    set((state) => {
      const db = extractDb(state);
      const next = persistAndReturn({ ...db, users: [...db.users, user] });
      return { ...next, currentUserId: user.id };
    });
    quoteWiseRepository.saveSessionUserId(user.id);
    return user;
  },

  registerCompany: async (payload) => {
    if (get().appMode === 'connected') {
      const user = await quotewiseApi.registerCompany({
        adminName: payload.adminName,
        adminEmail: payload.adminEmail,
        password: payload.password || 'Demo@1234',
        companyName: payload.companyName,
        tagline: payload.tagline,
        description: payload.description,
        businessEmail: payload.businessEmail,
        phoneNumber: payload.phoneNumber,
        website: payload.website,
        state: payload.state || 'Tamil Nadu',
        city: payload.city || 'Chennai',
        pinCode: payload.pinCode,
        businessAddress: payload.businessAddress,
        businessType: payload.businessType,
        gstin: payload.gstin,
        supportsRemote: payload.supportsRemote ?? true,
        yearEstablished: payload.yearEstablished,
        teamSize: payload.teamSize,
      });

      // Persist onboarding services, portfolio, pricing rules, catalog & publish state
      for (const s of payload.services) {
        await quotewiseApi.addCompanyService(s);
      }
      for (const p of payload.portfolio) {
        await quotewiseApi.addCompanyPortfolio({
          name: p.name,
          category: p.category,
          description: p.description,
          technologies: p.technologies,
          year: p.year,
        });
      }
      if (payload.technologies.length > 0) {
        await quotewiseApi.updateMyCompany({ technologies: payload.technologies });
      }
      await quotewiseApi.updatePricingRules({
        defaultHourlyRate: payload.pricingRule.defaultHourlyRate,
        smallMultiplier: payload.pricingRule.complexityMultipliers.SMALL,
        mediumMultiplier: payload.pricingRule.complexityMultipliers.MEDIUM,
        largeMultiplier: payload.pricingRule.complexityMultipliers.LARGE,
        lowRiskMultiplier: payload.pricingRule.riskMultipliers.LOW,
        mediumRiskMultiplier: payload.pricingRule.riskMultipliers.MEDIUM,
        highRiskMultiplier: payload.pricingRule.riskMultipliers.HIGH,
        maxDiscountPercent: payload.pricingRule.maxDiscountPercent,
        taxPercent: payload.pricingRule.taxPercent,
        taxInclusive: payload.pricingRule.taxInclusive ?? false,
        gstRegistrationInfo: payload.pricingRule.gstRegistrationInfo,
        pricingPolicyNotes: payload.pricingRule.pricingPolicyNotes,
        showPublicPricing: payload.pricingRule.showPublicPricing,
      });
      if (payload.features.length > 0) {
        await quotewiseApi.activateCatalog(
          payload.features,
          payload.sourceFileName || 'onboarding_catalog.csv',
          `${payload.features.length} pricing record(s) activated during onboarding.`
        );
      }
      if (payload.publishImmediately !== false) {
        await quotewiseApi.publishMyCompany(true);
      }

      set({ connectedUser: user, currentUserId: user.id });
      await get().hydrateFromBackend();
      const company = get().companies.find((c) => c.id === user.companyId);
      return { user, company };
    }

    const now = new Date().toISOString();
    const companyId = generateId('comp');
    const userId = generateId('user_cadmin');

    const pricingRule: PricingRule = {
      ...payload.pricingRule,
      id: generateId('pr'),
      companyId,
      updatedAt: now,
    };
    const services: Service[] = payload.services.map((s) => ({
      ...s,
      id: generateId('srv'),
      companyId,
    }));
    const portfolio: PortfolioProject[] = payload.portfolio.map((p) => ({
      ...p,
      id: generateId('port'),
      companyId,
    }));

    const company: Company = {
      id: companyId,
      name: payload.companyName,
      tagline: payload.tagline,
      description: payload.description,
      logoText: payload.logoText || payload.companyName.slice(0, 2).toUpperCase(),
      logoColor: '#FF6B00',
      bannerAccent: '#0A0A0A',
      businessEmail: payload.businessEmail,
      phoneNumber: payload.phoneNumber,
      website: payload.website,
      location: payload.location,
      state: payload.state,
      city: payload.city,
      pinCode: payload.pinCode,
      gstin: payload.gstin,
      supportsRemote: payload.supportsRemote ?? true,
      yearEstablished: payload.yearEstablished,
      teamSize: payload.teamSize,
      profileStatus: payload.publishImmediately === false ? 'DRAFT' : 'PUBLISHED',
      verificationStatus: 'UNVERIFIED',
      isNewCompany: true,
      isDemo: false,
      availability: 'AVAILABLE',
      avgResponseHours: 3,
      minProjectBudget: 35000,
      maxProjectBudget: 1500000,
      services,
      technologies: payload.technologies,
      portfolio,
      pricingRule,
      averageRating: null,
      reviewCount: 0,
      completedDealsCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    const user: User = {
      id: userId,
      name: payload.adminName,
      email: payload.adminEmail.toLowerCase(),
      role: 'COMPANY_ADMIN',
      companyId,
      status: 'ACTIVE',
      title: 'Company Administrator',
      createdAt: now,
      updatedAt: now,
    };

    const catalogId = generateId('cat');
    const verId = generateId('ver');
    const catalog = {
      id: catalogId,
      companyId,
      activeVersionId: verId,
      versions: [
        {
          id: verId,
          catalogId,
          versionNumber: 1,
          status: 'ACTIVE' as const,
          features: payload.features,
          pricingRuleSnapshot: pricingRule,
          sourceFileName: payload.sourceFileName || 'onboarding_catalog.csv',
          importSummary: `${payload.features.length} pricing record(s) activated.`,
          createdBy: payload.adminName,
          createdAt: now,
          activatedAt: now,
        },
      ],
      updatedAt: now,
    };

    set((state) => {
      const db = extractDb(state);
      const next = persistAndReturn({
        ...db,
        users: [...db.users, user],
        companies: [...db.companies, company],
        companyMembers: [
          ...db.companyMembers,
          {
            id: generateId('cm'),
            companyId,
            userId,
            name: payload.adminName,
            email: payload.adminEmail.toLowerCase(),
            role: 'COMPANY_ADMIN',
            title: 'Company Administrator',
            active: true,
            joinedAt: now,
          },
        ],
        pricingCatalogs: [...db.pricingCatalogs, catalog],
      });
      return { ...next, currentUserId: user.id };
    });

    quoteWiseRepository.saveSessionUserId(user.id);
    return { user, company };
  },

  logout: async () => {
    if (get().appMode === 'connected') {
      wsClient.disconnect();
      await quotewiseApi.logout().catch(() => {});
      set({ connectedUser: null, currentUserId: null });
      await get().hydrateFromBackend();
      return;
    }
    quoteWiseRepository.saveSessionUserId(null);
    set({ currentUserId: null });
  },

  resetDemoData: () => {
    const fresh = quoteWiseRepository.resetState();
    quoteWiseRepository.saveSessionUserId(null);
    set({ ...fresh, currentUserId: null });
  },

  toggleSaveCompany: async (companyId) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.toggleSavedCompany(companyId);
      const user = get().getCurrentUser();
      if (user) {
        const ids = await quotewiseApi.getSavedCompanyIds();
        set((s) => ({
          savedCompanyIdsByUser: { ...s.savedCompanyIdsByUser, [user.id]: ids },
        }));
      }
      return;
    }
    const user = get().getCurrentUser();
    if (!user) return;
    set((state) => {
      const db = extractDb(state);
      const current = db.savedCompanyIdsByUser[user.id] || [];
      const exists = current.includes(companyId);
      const updated = exists ? current.filter((id) => id !== companyId) : [...current, companyId];
      return persistAndReturn({
        ...db,
        savedCompanyIdsByUser: { ...db.savedCompanyIdsByUser, [user.id]: updated },
      });
    });
  },

  createProject: async (data) => {
    if (get().appMode === 'connected') {
      const proj = await quotewiseApi.createProject(data as unknown as Record<string, unknown>);
      set((s) => ({ projects: [proj, ...s.projects] }));
      return proj;
    }
    const user = get().getCurrentUser();
    if (!user) throw new Error('Must be logged in to create a project.');
    const now = new Date().toISOString();
    const project: CustomerProject = {
      ...data,
      id: generateId('proj'),
      customerId: user.id,
      status: 'OPEN',
      createdAt: now,
      updatedAt: now,
    };
    set((state) => {
      const db = extractDb(state);
      return persistAndReturn({ ...db, projects: [project, ...db.projects] });
    });
    return project;
  },

  sendProjectInquiries: async (projectId, companyIds) => {
    if (get().appMode === 'connected') {
      const convs = await quotewiseApi.sendInquiries(projectId, companyIds);
      await get().hydrateFromBackend();
      return convs;
    }

    const state = get();
    const user = state.getCurrentUser();
    if (!user) throw new Error('Authentication required');
    const project = state.projects.find((p) => p.id === projectId);
    if (!project) throw new Error('Project not found');
    if (project.customerId !== user.id) {
      throw new Error('Unauthorized: customers can only send inquiries for their own projects.');
    }

    const now = new Date().toISOString();
    const createdConversations: Conversation[] = [];
    const newInquiries: CompanyInquiry[] = [];
    const newMessages: Message[] = [];
    const newNotifs: Notification[] = [];

    for (const companyId of companyIds) {
      const existingConv = state.conversations.find(
        (c) => c.projectId === projectId && c.companyId === companyId
      );
      if (existingConv) {
        createdConversations.push(existingConv);
        continue;
      }
      const company = state.companies.find((c) => c.id === companyId);
      if (!company) continue;
      const companyAdmin = state.users.find(
        (u) => u.companyId === companyId && u.role === 'COMPANY_ADMIN'
      );
      const convId = generateId('conv');
      const inqId = generateId('inq');

      newInquiries.push({
        id: inqId,
        projectId,
        customerId: user.id,
        companyId,
        conversationId: convId,
        status: 'IN_CONVERSATION',
        createdAt: now,
        updatedAt: now,
      });

      const conversation: Conversation = {
        id: convId,
        inquiryId: inqId,
        projectId,
        customerId: user.id,
        companyId,
        title: `${project.title} — ${company.name}`,
        participants: [
          { id: user.id, name: user.name, type: 'CUSTOMER', roleLabel: 'Customer' },
          {
            id: companyAdmin?.id || company.id,
            name: companyAdmin?.name || `${company.name} Team`,
            type: 'COMPANY',
            roleLabel: 'Company Admin',
          },
          { id: 'ai_assistant', name: 'QuoteWise AI', type: 'AI_ASSISTANT', roleLabel: 'Simulated AI Assistant' },
        ],
        unreadByCustomer: 0,
        unreadByCompany: 1,
        scopeConfirmedByCustomer: false,
        documentedAssumptions: [],
        lastMessageAt: now,
        createdAt: now,
      };
      createdConversations.push(conversation);

      newMessages.push({
        id: generateId('msg'),
        conversationId: convId,
        senderId: user.id,
        senderName: user.name,
        senderType: 'CUSTOMER',
        content: `Project Inquiry: "${project.title}"\n${project.description}`,
        createdAt: now,
      });
    }

    if (newInquiries.length > 0) {
      set((s) => {
        const db = extractDb(s);
        return persistAndReturn({
          ...db,
          inquiries: [...newInquiries, ...db.inquiries],
          conversations: [...createdConversations, ...db.conversations],
          messages: [...db.messages, ...newMessages],
          notifications: [...newNotifs, ...db.notifications],
        });
      });
      for (const conv of createdConversations) {
        if (newInquiries.some((i) => i.conversationId === conv.id)) {
          await get().runAIAnalysis(conv.id, newMessages.find((m) => m.conversationId === conv.id)?.content);
        }
      }
    }
    return createdConversations;
  },

  markConversationRead: async (conversationId) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.markConversationRead(conversationId).catch(() => {});
      return;
    }
    const user = get().getCurrentUser();
    if (!user) return;
    set((state) => {
      const db = extractDb(state);
      return persistAndReturn({
        ...db,
        conversations: db.conversations.map((c) =>
          c.id === conversationId
            ? user.role === 'CUSTOMER'
              ? { ...c, unreadByCustomer: 0 }
              : { ...c, unreadByCompany: 0 }
            : c
        ),
      });
    });
  },

  sendMessage: async (conversationId, content, options) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.sendMessage(conversationId, content, Boolean(options?.askAI));
      await get().loadConversationRoom(conversationId);
      return;
    }

    const state = get();
    const user = state.getCurrentUser();
    if (!user || !content.trim()) return;
    const conv = state.conversations.find((c) => c.id === conversationId);
    if (!conv) return;
    const isCustomer = user.role === 'CUSTOMER';
    const now = new Date().toISOString();

    const msg: Message = {
      id: generateId('msg'),
      conversationId,
      senderId: user.id,
      senderName: user.name,
      senderType: isCustomer ? 'CUSTOMER' : 'COMPANY',
      content: content.trim(),
      attachments: options?.attachments,
      createdAt: now,
    };

    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        messages: [...db.messages, msg],
        conversations: db.conversations.map((c) =>
          c.id === conversationId ? { ...c, lastMessageAt: now } : c
        ),
      });
    });
    if (options?.askAI || (isCustomer && content.length > 25)) {
      await get().runAIAnalysis(conversationId, content);
    }
  },

  runAIAnalysis: async (conversationId, triggerMessage) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.sendMessage(conversationId, triggerMessage || '', true);
      await get().loadConversationRoom(conversationId);
      return;
    }

    const state = get();
    const conv = state.conversations.find((c) => c.id === conversationId);
    if (!conv) return;
    const project = state.projects.find((p) => p.id === conv.projectId);
    if (!project) return;
    const convMessages = state.messages.filter((m) => m.conversationId === conversationId);
    const existingReqs = state.requirements.filter((r) => r.conversationId === conversationId);
    const catalogFeatures = getActiveCatalogFeatures(state.pricingCatalogs, conv.companyId);

    const aiResponse = mockAIProvider.analyzeConversation({
      conversationId,
      project,
      messages: convMessages,
      existingRequirements: existingReqs,
      latestCustomerMessage: triggerMessage,
    });

    const now = new Date().toISOString();
    const newRequirements: Requirement[] = aiResponse.extractedRequirements.map((draft) => {
      const reqId = generateId('req');
      const match = matchRequirementToCatalog(
        { id: reqId, featureName: draft.featureName, description: draft.description },
        catalogFeatures
      );
      return {
        id: reqId,
        conversationId,
        projectId: project.id,
        companyId: conv.companyId,
        featureName: draft.featureName,
        description: draft.description,
        status: match.needsAdminAttention ? 'NEEDS_CLARIFICATION' : 'REQUESTED',
        complexity: draft.complexity,
        risk: draft.risk,
        dependencies: draft.dependencies,
        catalogMatch: match,
        humanCorrected: false,
        optionalFeature: draft.optionalFeature,
        createdAt: now,
        updatedAt: now,
      };
    });

    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        requirements: [...db.requirements, ...newRequirements],
      });
    });
  },

  respondToSuggestion: async (suggestionId, accept) => {
    if (get().appMode === 'connected') {
      const sug = get().suggestions.find((s) => s.id === suggestionId);
      await quotewiseApi.respondSuggestion(suggestionId, accept);
      if (sug) await get().loadConversationRoom(sug.conversationId);
      return;
    }
    const state = get();
    const sug = state.suggestions.find((s) => s.id === suggestionId);
    if (!sug) return;
    const conv = state.conversations.find((c) => c.id === sug.conversationId);
    if (!conv) return;
    const now = new Date().toISOString();

    let addedReq: Requirement | null = null;
    if (accept) {
      const catalogFeatures = getActiveCatalogFeatures(state.pricingCatalogs, conv.companyId);
      const reqId = generateId('req');
      addedReq = {
        id: reqId,
        conversationId: conv.id,
        projectId: conv.projectId,
        companyId: conv.companyId,
        featureName: sug.featureName,
        description: sug.rationale,
        status: 'CONFIRMED',
        complexity: sug.recommendedComplexity,
        risk: sug.recommendedRisk,
        dependencies: sug.dependencies,
        catalogMatch: matchRequirementToCatalog(
          { id: reqId, featureName: sug.featureName, description: sug.rationale },
          catalogFeatures
        ),
        humanCorrected: false,
        optionalFeature: true,
        createdAt: now,
        updatedAt: now,
      };
    }

    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        suggestions: db.suggestions.map((item) =>
          item.id === suggestionId ? { ...item, status: accept ? 'ACCEPTED' : 'DECLINED' } : item
        ),
        requirements: addedReq ? [...db.requirements, addedReq] : db.requirements,
      });
    });
  },

  updateRequirement: async (requirementId, updates, correctionReason) => {
    if (get().appMode === 'connected') {
      const req = get().requirements.find((r) => r.id === requirementId);
      await quotewiseApi.updateRequirement(requirementId, { ...updates, correctionReason });
      if (req) await get().loadConversationRoom(req.conversationId);
      return;
    }
    const now = new Date().toISOString();
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        requirements: db.requirements.map((r) =>
          r.id === requirementId ? { ...r, ...updates, updatedAt: now } : r
        ),
      });
    });
  },

  addManualRequirement: async (
    conversationId,
    featureName,
    description,
    complexity,
    risk,
    optionalFeature = false
  ) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.addManualRequirement(conversationId, {
        featureName,
        description,
        complexity,
        risk,
        optionalFeature,
      });
      await get().loadConversationRoom(conversationId);
      return;
    }
    const state = get();
    const conv = state.conversations.find((c) => c.id === conversationId);
    if (!conv) return;
    const reqId = generateId('req');
    const catalogFeatures = getActiveCatalogFeatures(state.pricingCatalogs, conv.companyId);
    const match = matchRequirementToCatalog({ id: reqId, featureName, description }, catalogFeatures);
    const now = new Date().toISOString();
    const req: Requirement = {
      id: reqId,
      conversationId,
      projectId: conv.projectId,
      companyId: conv.companyId,
      featureName,
      description,
      status: match.needsAdminAttention ? 'NEEDS_CLARIFICATION' : 'CONFIRMED',
      complexity,
      risk,
      dependencies: [],
      catalogMatch: match,
      humanCorrected: false,
      optionalFeature,
      createdAt: now,
      updatedAt: now,
    };
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({ ...db, requirements: [...db.requirements, req] });
    });
  },

  overrideRequirementCatalogMatch: async (requirementId, params) => {
    if (get().appMode === 'connected') {
      const req = get().requirements.find((r) => r.id === requirementId);
      await quotewiseApi.updateRequirement(requirementId, params);
      if (req) await get().loadConversationRoom(req.conversationId);
      return;
    }
    const state = get();
    const req = state.requirements.find((r) => r.id === requirementId);
    if (!req) return;
    const catalogFeatures = getActiveCatalogFeatures(state.pricingCatalogs, req.companyId);
    const selectedFeature = params.catalogFeatureId
      ? catalogFeatures.find((f) => f.id === params.catalogFeatureId)
      : undefined;
    const now = new Date().toISOString();
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        requirements: db.requirements.map((r) =>
          r.id === requirementId
            ? {
                ...r,
                status: 'CONFIRMED' as RequirementStatus,
                humanCorrected: true,
                catalogMatch: {
                  requirementId,
                  catalogFeatureId: selectedFeature?.id,
                  catalogFeatureName: selectedFeature?.name,
                  confidence: selectedFeature ? 1.0 : 0.8,
                  matchMethod: 'MANUAL',
                  needsAdminAttention: false,
                  manualHoursOverride: params.manualHoursOverride,
                  manualFixedPriceOverride: params.manualFixedPriceOverride,
                },
                updatedAt: now,
              }
            : r
        ),
      });
    });
  },

  confirmConversationScope: async (conversationId, assumptions = []) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.confirmScope(conversationId, assumptions);
      await get().loadConversationRoom(conversationId);
      await get().hydrateFromBackend();
      return;
    }
    const now = new Date().toISOString();
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        conversations: db.conversations.map((c) =>
          c.id === conversationId ? { ...c, scopeConfirmedByCustomer: true } : c
        ),
        requirements: db.requirements.map((r) =>
          r.conversationId === conversationId && r.status === 'REQUESTED'
            ? { ...r, status: 'CONFIRMED', updatedAt: now }
            : r
        ),
      });
    });
  },

  updateCompanyProfile: async (companyId, updates) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.updateMyCompany(updates as unknown as Record<string, unknown>);
      await get().hydrateFromBackend();
      return;
    }
    const user = get().getCurrentUser();
    if (user && user.companyId && user.companyId !== companyId && user.role !== 'PLATFORM_ADMIN') {
      throw new Error('Tenant isolation error: cannot edit another company.');
    }
    const now = new Date().toISOString();
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        companies: db.companies.map((c) =>
          c.id === companyId ? { ...c, ...updates, updatedAt: now } : c
        ),
      });
    });
  },

  publishCompanyProfile: async (publish) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.publishMyCompany(publish);
      await get().hydrateFromBackend();
    }
  },

  updatePricingRules: async (companyId, updates) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.updatePricingRules({
        defaultHourlyRate: updates.defaultHourlyRate,
        smallMultiplier: updates.complexityMultipliers?.SMALL,
        mediumMultiplier: updates.complexityMultipliers?.MEDIUM,
        largeMultiplier: updates.complexityMultipliers?.LARGE,
        lowRiskMultiplier: updates.riskMultipliers?.LOW,
        mediumRiskMultiplier: updates.riskMultipliers?.MEDIUM,
        highRiskMultiplier: updates.riskMultipliers?.HIGH,
        maxDiscountPercent: updates.maxDiscountPercent,
        taxPercent: updates.taxPercent,
        taxInclusive: updates.taxInclusive,
        gstRegistrationInfo: updates.gstRegistrationInfo,
        pricingPolicyNotes: updates.pricingPolicyNotes,
        showPublicPricing: updates.showPublicPricing,
      });
      await get().hydrateFromBackend();
      return;
    }
    const user = get().getCurrentUser();
    if (user && user.companyId && user.companyId !== companyId) {
      throw new Error('Tenant isolation error: cannot edit another company pricing rules.');
    }
    const now = new Date().toISOString();
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        companies: db.companies.map((c) =>
          c.id === companyId
            ? { ...c, pricingRule: { ...c.pricingRule, ...updates, updatedAt: now }, updatedAt: now }
            : c
        ),
      });
    });
  },

  saveAndActivateCatalog: async (companyId, features, sourceFileName, importSummary, uploadRecord) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.activateCatalog(
        features,
        sourceFileName || 'catalog.csv',
        importSummary || `${features.length} features activated`
      );
      await get().hydrateFromBackend();
      return undefined;
    }
    const state = get();
    const user = state.getCurrentUser();
    if (user && user.companyId && user.companyId !== companyId) {
      throw new Error('Tenant isolation error: cannot modify another company catalog.');
    }
    const company = state.companies.find((c) => c.id === companyId);
    if (!company) throw new Error('Company not found');
    const now = new Date().toISOString();
    const existingCatalog = state.pricingCatalogs.find((c) => c.companyId === companyId);
    const catalogId = existingCatalog?.id || generateId('cat');
    const nextVersionNumber = existingCatalog ? existingCatalog.versions.length + 1 : 1;
    const verId = generateId('ver');

    const newVersion: PricingCatalogVersion = {
      id: verId,
      catalogId,
      versionNumber: nextVersionNumber,
      status: 'ACTIVE',
      features,
      pricingRuleSnapshot: JSON.parse(JSON.stringify(company.pricingRule)),
      sourceFileName: sourceFileName || `catalog_v${nextVersionNumber}.csv`,
      importSummary: importSummary || `${features.length} features activated.`,
      createdBy: user?.name || 'Company Admin',
      createdAt: now,
      activatedAt: now,
    };

    set((s) => {
      const db = extractDb(s);
      const updatedCatalogs = existingCatalog
        ? db.pricingCatalogs.map((cat) =>
            cat.id === catalogId
              ? {
                  ...cat,
                  activeVersionId: verId,
                  versions: [
                    ...cat.versions.map((v) =>
                      v.status === 'ACTIVE' ? { ...v, status: 'ARCHIVED' as const } : v
                    ),
                    newVersion,
                  ],
                  updatedAt: now,
                }
              : cat
          )
        : [
            ...db.pricingCatalogs,
            { id: catalogId, companyId, activeVersionId: verId, versions: [newVersion], updatedAt: now },
          ];
      return persistAndReturn({
        ...db,
        pricingCatalogs: updatedCatalogs,
        datasetUploads: uploadRecord
          ? [{ ...uploadRecord, id: generateId('du'), companyId, createdAt: now }, ...db.datasetUploads]
          : db.datasetUploads,
      });
    });
    return newVersion;
  },

  generateDraftQuotation: async (conversationId) => {
    if (get().appMode === 'connected') {
      const q = await quotewiseApi.generateQuotation(conversationId);
      await get().hydrateFromBackend();
      return q;
    }
    const state = get();
    const user = state.getCurrentUser();
    const conv = state.conversations.find((c) => c.id === conversationId);
    if (!conv) throw new Error('Conversation not found');
    const company = state.companies.find((c) => c.id === conv.companyId);
    const project = state.projects.find((p) => p.id === conv.projectId);
    if (!company || !project) throw new Error('Company or project missing');

    const convReqs = state.requirements.filter((r) => r.conversationId === conversationId);
    const catalogFeatures = getActiveCatalogFeatures(state.pricingCatalogs, company.id);
    const estimate = buildEstimate({
      companyId: company.id,
      projectId: project.id,
      conversationId,
      requirements: convReqs,
      catalogFeatures,
      pricingRule: company.pricingRule,
    });

    const now = new Date().toISOString();
    const quotationId = generateId('quot');
    const versionId = generateId('qv');
    const qNumber = `QW-2026-${Math.floor(1050 + Math.random() * 8900)}`;

    const version: QuotationVersion = {
      id: versionId,
      quotationId,
      versionNumber: 1,
      status: 'DRAFT',
      pricingRuleSnapshot: estimate.pricingRuleSnapshot,
      items: estimate.items,
      totalHours: estimate.totalHours,
      subtotal: estimate.subtotal,
      discountPercent: estimate.discountPercent,
      discountAmount: estimate.discountAmount,
      taxPercent: estimate.taxPercent,
      taxAmount: estimate.taxAmount,
      finalAmount: estimate.finalAmount,
      assumptions: ['Client provides brand assets'],
      exclusions: ['Third-party hosting & gateway charges'],
      estimatedDeliveryTimeline: project.expectedTimeline || '8 weeks',
      paymentTerms: '30% advance, 40% staging UAT, 30% go-live',
      validityDate: '2027-02-28',
      maintenanceTerms: '30 days warranty',
      supportTerms: 'IST business-hours support',
      changeSummary: 'Draft quotation generated',
      createdBy: user?.name || company.name,
      createdAt: now,
    };

    const quotation: Quotation = {
      id: quotationId,
      quotationNumber: qNumber,
      inquiryId: conv.inquiryId,
      projectId: project.id,
      customerId: conv.customerId,
      companyId: company.id,
      conversationId,
      projectTitle: project.title,
      projectScope: project.description,
      currentVersionId: versionId,
      versions: [version],
      status: 'DRAFT',
      approvals: [],
      createdAt: now,
      updatedAt: now,
    };

    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({ ...db, quotations: [quotation, ...db.quotations] });
    });
    return quotation;
  },

  editDraftQuotation: async (quotationId, updates) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.editDraftQuotation(quotationId, updates as unknown as Record<string, unknown>);
      await get().hydrateFromBackend();
      return;
    }
    const state = get();
    const user = state.getCurrentUser();
    const quotation = state.quotations.find((q) => q.id === quotationId);
    if (!quotation) throw new Error('Quotation not found');
    const currentVer = quotation.versions.find((v) => v.id === quotation.currentVersionId);
    if (!currentVer) throw new Error('Version not found');

    const calc = recalculateTotals(
      updates.items ?? currentVer.items,
      currentVer.pricingRuleSnapshot,
      updates.discountPercent ?? currentVer.discountPercent
    );
    const now = new Date().toISOString();
    const updatedVer: QuotationVersion = {
      ...currentVer,
      ...calc,
      assumptions: updates.assumptions ?? currentVer.assumptions,
      exclusions: updates.exclusions ?? currentVer.exclusions,
      estimatedDeliveryTimeline:
        updates.estimatedDeliveryTimeline ?? currentVer.estimatedDeliveryTimeline,
      paymentTerms: updates.paymentTerms ?? currentVer.paymentTerms,
      validityDate: updates.validityDate ?? currentVer.validityDate,
    };

    const auditLogs = [...state.auditLogs];
    if (roundMoney(currentVer.finalAmount) !== roundMoney(updatedVer.finalAmount)) {
      auditLogs.unshift({
        id: generateId('aud'),
        entityType: 'QUOTATION',
        entityId: quotationId,
        companyId: quotation.companyId,
        field: 'finalAmount',
        previousValue: String(currentVer.finalAmount),
        newValue: String(updatedVer.finalAmount),
        modifiedBy: user?.name || 'Admin',
        reason: updates.reason,
        createdAt: now,
      });
    }
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        quotations: db.quotations.map((q) =>
          q.id === quotationId
            ? {
                ...q,
                versions: q.versions.map((v) => (v.id === currentVer.id ? updatedVer : v)),
                updatedAt: now,
              }
            : q
        ),
        auditLogs,
      });
    });
  },

  submitQuotationForReview: (quotationId) => {
    const state = get();
    const quotation = state.quotations.find((q) => q.id === quotationId);
    if (!quotation) return;
    assertValidQuotationTransition(quotation.status, 'PENDING_REVIEW');
    const now = new Date().toISOString();
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        quotations: db.quotations.map((q) =>
          q.id === quotationId ? { ...q, status: 'PENDING_REVIEW', updatedAt: now } : q
        ),
      });
    });
  },

  reviewQuotation: async (quotationId, decision, reason, sendImmediately = true) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.reviewApproval(quotationId, decision, reason, sendImmediately);
      await get().hydrateFromBackend();
      return;
    }
    const state = get();
    const user = state.getCurrentUser();
    if (!user || (user.role !== 'COMPANY_ADMIN' && user.role !== 'PLATFORM_ADMIN')) {
      throw new Error('Only a Company Administrator can approve or reject quotations.');
    }
    const quotation = state.quotations.find((q) => q.id === quotationId);
    if (!quotation) throw new Error('Quotation not found');
    if (user.companyId && user.companyId !== quotation.companyId) {
      throw new Error('Tenant isolation error: cannot review another organization quotation.');
    }
    const nextStatus: QuotationStatus =
      decision === 'APPROVED'
        ? sendImmediately
          ? 'SENT_TO_CUSTOMER'
          : 'APPROVED'
        : decision === 'REJECTED'
        ? 'REJECTED_BY_COMPANY'
        : 'DRAFT';
    const now = new Date().toISOString();
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        quotations: db.quotations.map((q) =>
          q.id === quotationId
            ? {
                ...q,
                status: nextStatus,
                versions: q.versions.map((v) =>
                  v.id === q.currentVersionId ? { ...v, status: nextStatus } : v
                ),
                updatedAt: now,
              }
            : q
        ),
      });
    });
  },

  sendApprovedQuotationToCustomer: (quotationId) => {
    const state = get();
    const quotation = state.quotations.find((q) => q.id === quotationId);
    if (!quotation || quotation.status !== 'APPROVED') {
      throw new QuotationValidationError('An unapproved quotation can never be sent to the customer.');
    }
    const now = new Date().toISOString();
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        quotations: db.quotations.map((q) =>
          q.id === quotationId ? { ...q, status: 'SENT_TO_CUSTOMER', updatedAt: now } : q
        ),
      });
    });
  },

  customerRespondQuotation: async (quotationId, decision, note) => {
    if (get().appMode === 'connected') {
      const res = await quotewiseApi.customerRespondQuotation(quotationId, decision, note);
      await get().hydrateFromBackend();
      return res.deal || null;
    }

    const state = get();
    const user = state.getCurrentUser();
    const quotation = state.quotations.find((q) => q.id === quotationId);
    if (!quotation) throw new Error('Quotation not found');
    const currentVer = quotation.versions.find((v) => v.id === quotation.currentVersionId);
    if (!currentVer) throw new Error('Version not found');
    if (quotation.status !== 'SENT_TO_CUSTOMER' && quotation.status !== 'UNDER_NEGOTIATION') {
      throw new QuotationValidationError('Only approved sent quotations can be responded to.');
    }
    const now = new Date().toISOString();
    if (decision === 'ACCEPT') {
      const deal: Deal = {
        id: generateId('deal'),
        quotationId: quotation.id,
        acceptedVersionId: currentVer.id,
        acceptedVersionNumber: currentVer.versionNumber,
        inquiryId: quotation.inquiryId,
        projectId: quotation.projectId,
        customerId: quotation.customerId,
        companyId: quotation.companyId,
        projectTitle: quotation.projectTitle,
        agreedAmount: currentVer.finalAmount,
        currency: currentVer.pricingRuleSnapshot.currency,
        agreedTimeline: currentVer.estimatedDeliveryTimeline,
        confirmedScopeItems: currentVer.items.filter((i) => i.included).map((i) => i.featureName),
        lifecycleStatus: 'DEAL_CONFIRMED',
        confirmedAt: now,
      };
      set((s) => {
        const db = extractDb(s);
        return persistAndReturn({
          ...db,
          quotations: db.quotations.map((q) =>
            q.id === quotationId
              ? { ...q, status: 'ACCEPTED_BY_CUSTOMER', customerDecisionNote: note, updatedAt: now }
              : q
          ),
          deals: [deal, ...db.deals],
        });
      });
      return deal;
    }
    const nextStatus: QuotationStatus =
      decision === 'REJECT' ? 'REJECTED_BY_CUSTOMER' : 'REVISION_REQUESTED';
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        quotations: db.quotations.map((q) =>
          q.id === quotationId
            ? { ...q, status: nextStatus, customerDecisionNote: note, updatedAt: now }
            : q
        ),
      });
    });
    return null;
  },

  submitCounterOffer: async (params) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.submitCounterOffer(params.quotationId, params);
      await get().hydrateFromBackend();
      return;
    }
    const state = get();
    const user = state.getCurrentUser();
    if (!user) throw new Error('Login required');
    const quotation = state.quotations.find((q) => q.id === params.quotationId);
    if (!quotation) throw new Error('Quotation not found');
    const now = new Date().toISOString();
    const existingNeg = state.negotiations.find((n) => n.quotationId === quotation.id);
    const negId = existingNeg?.id || generateId('neg');
    const offer = {
      id: generateId('co'),
      negotiationId: negId,
      quotationId: quotation.id,
      versionId: quotation.currentVersionId,
      senderRole: 'CUSTOMER' as const,
      senderId: user.id,
      senderName: user.name,
      proposedBudget: params.proposedBudget,
      requestedDiscountPercent: params.requestedDiscountPercent,
      requestedTimeline: params.requestedTimeline,
      removedOptionalItemIds: params.removedOptionalItemIds,
      message: params.message,
      status: 'PENDING' as const,
      createdAt: now,
    };
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        negotiations: existingNeg
          ? db.negotiations.map((n) =>
              n.id === negId ? { ...n, status: 'OPEN', offers: [...n.offers, offer], updatedAt: now } : n
            )
          : [
              {
                id: negId,
                quotationId: quotation.id,
                inquiryId: quotation.inquiryId,
                customerId: quotation.customerId,
                companyId: quotation.companyId,
                status: 'OPEN',
                offers: [offer],
                createdAt: now,
                updatedAt: now,
              },
              ...db.negotiations,
            ],
        quotations: db.quotations.map((q) =>
          q.id === quotation.id ? { ...q, status: 'UNDER_NEGOTIATION', updatedAt: now } : q
        ),
      });
    });
  },

  companyRespondNegotiation: async (params) => {
    if (get().appMode === 'connected') {
      const excludedItemIds = (params.revisedItems || [])
        .filter((i) => !i.included)
        .map((i) => i.id);
      await quotewiseApi.respondNegotiation(params.quotationId, {
        offerId: params.offerId,
        action: params.action,
        excludedItemIds,
        revisedDiscountPercent: params.revisedDiscountPercent,
        revisedTimeline: params.revisedTimeline,
        message: params.message,
      });
      await get().hydrateFromBackend();
      return;
    }

    const state = get();
    const user = state.getCurrentUser();
    if (!user) throw new Error('Login required');
    const quotation = state.quotations.find((q) => q.id === params.quotationId);
    if (!quotation) throw new Error('Quotation not found');
    const currentVer = quotation.versions.find((v) => v.id === quotation.currentVersionId);
    if (!currentVer) throw new Error('Version not found');
    const itemsToUse = params.revisedItems ?? currentVer.items;
    const depViolations = validateFeatureDependencies(itemsToUse);
    if (depViolations.length > 0) throw new QuotationValidationError(depViolations[0]);

    const calc = recalculateTotals(
      itemsToUse,
      currentVer.pricingRuleSnapshot,
      params.revisedDiscountPercent ?? currentVer.discountPercent
    );
    const now = new Date().toISOString();
    const newVerId = generateId('qv');
    const newVersion: QuotationVersion = {
      ...currentVer,
      id: newVerId,
      versionNumber: quotation.versions.length + 1,
      status: 'SENT_TO_CUSTOMER',
      ...calc,
      estimatedDeliveryTimeline:
        params.revisedTimeline ?? currentVer.estimatedDeliveryTimeline,
      changeSummary: params.message,
      createdBy: user.name,
      createdAt: now,
    };
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        quotations: db.quotations.map((q) =>
          q.id === quotation.id
            ? {
                ...q,
                currentVersionId: newVerId,
                status: 'SENT_TO_CUSTOMER',
                versions: [
                  ...q.versions.map((v) =>
                    v.id === currentVer.id ? { ...v, status: 'SUPERSEDED' as const } : v
                  ),
                  newVersion,
                ],
                updatedAt: now,
              }
            : q
        ),
      });
    });
  },

  updateDealLifecycle: async (dealId, nextStatus) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.updateDealLifecycle(dealId, nextStatus);
      await get().hydrateFromBackend();
      return;
    }
    const state = get();
    const deal = state.deals.find((d) => d.id === dealId);
    if (!deal) return;
    const now = new Date().toISOString();
    set((s) => {
      const db = extractDb(s);
      const updatedDeals = db.deals.map((d) =>
        d.id === dealId
          ? { ...d, lifecycleStatus: nextStatus, completedAt: nextStatus === 'COMPLETED' ? now : d.completedAt }
          : d
      );
      const stats = recomputeCompanyRating(deal.companyId, db.reviews, updatedDeals);
      return persistAndReturn({
        ...db,
        deals: updatedDeals,
        companies: db.companies.map((c) => (c.id === deal.companyId ? { ...c, ...stats } : c)),
      });
    });
  },

  submitReview: async ({ dealId, categories, comment }) => {
    if (get().appMode === 'connected') {
      const rev = await quotewiseApi.submitReview({ dealId, ...categories, comment });
      await get().hydrateFromBackend();
      return rev;
    }
    const state = get();
    const user = state.getCurrentUser();
    if (!user) throw new Error('Must be logged in');
    const deal = state.deals.find((d) => d.id === dealId);
    if (!deal) throw new Error('Deal not found');
    if (deal.lifecycleStatus !== 'COMPLETED') {
      throw new Error('Verified reviews require service completion confirmation first.');
    }
    if (state.reviews.some((r) => r.dealId === dealId)) {
      throw new Error('A review has already been submitted for this completed deal.');
    }
    const overallRating = Number(
      (
        (categories.qualityOfWork +
          categories.communication +
          categories.pricingTransparency +
          categories.timelyDelivery +
          categories.customerSupport) /
        5
      ).toFixed(1)
    );
    const now = new Date().toISOString();
    const review: Review = {
      id: generateId('rev'),
      dealId,
      companyId: deal.companyId,
      customerId: user.id,
      customerName: user.name,
      projectTitle: deal.projectTitle,
      overallRating,
      categories,
      comment: comment.trim(),
      reported: false,
      moderationStatus: 'VISIBLE',
      createdAt: now,
      updatedAt: now,
    };
    set((s) => {
      const db = extractDb(s);
      const nextReviews = [review, ...db.reviews];
      const stats = recomputeCompanyRating(deal.companyId, nextReviews, db.deals);
      return persistAndReturn({
        ...db,
        reviews: nextReviews,
        companies: db.companies.map((c) => (c.id === deal.companyId ? { ...c, ...stats } : c)),
      });
    });
    return review;
  },

  editReview: async (reviewId, categories, comment) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.editReview(reviewId, { ...categories, comment });
      await get().hydrateFromBackend();
      return;
    }
    const state = get();
    const user = state.getCurrentUser();
    const review = state.reviews.find((r) => r.id === reviewId);
    if (!review || !user || review.customerId !== user.id) return;
    const overallRating = Number(
      (
        (categories.qualityOfWork +
          categories.communication +
          categories.pricingTransparency +
          categories.timelyDelivery +
          categories.customerSupport) /
        5
      ).toFixed(1)
    );
    const now = new Date().toISOString();
    set((s) => {
      const db = extractDb(s);
      const nextReviews = db.reviews.map((r) =>
        r.id === reviewId ? { ...r, categories, comment: comment.trim(), overallRating, updatedAt: now } : r
      );
      const stats = recomputeCompanyRating(review.companyId, nextReviews, db.deals);
      return persistAndReturn({
        ...db,
        reviews: nextReviews,
        companies: db.companies.map((c) => (c.id === review.companyId ? { ...c, ...stats } : c)),
      });
    });
  },

  reportReview: async (reviewId, reason) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.reportReview(reviewId, reason);
      await get().hydrateFromBackend();
      return;
    }
    const now = new Date().toISOString();
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        reviews: db.reviews.map((r) =>
          r.id === reviewId ? { ...r, reported: true, reportReason: reason, updatedAt: now } : r
        ),
      });
    });
  },

  markNotificationRead: async (notificationId) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.markNotificationRead(notificationId);
      set((s) => ({
        notifications: s.notifications.map((n) =>
          n.id === notificationId ? { ...n, read: true } : n
        ),
      }));
      return;
    }
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        notifications: db.notifications.map((n) =>
          n.id === notificationId ? { ...n, read: true } : n
        ),
      });
    });
  },

  markAllNotificationsRead: async () => {
    if (get().appMode === 'connected') {
      await quotewiseApi.markAllNotificationsRead();
      set((s) => ({
        notifications: s.notifications.map((n) => ({ ...n, read: true })),
      }));
      return;
    }
    const user = get().getCurrentUser();
    if (!user) return;
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        notifications: db.notifications.map((n) =>
          n.userId === user.id ? { ...n, read: true } : n
        ),
      });
    });
  },

  adminVerifyCompany: async (companyId, status) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.adminVerifyCompany(companyId, status);
      await get().hydrateFromBackend();
      return;
    }
    const now = new Date().toISOString();
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        companies: db.companies.map((c) =>
          c.id === companyId ? { ...c, verificationStatus: status, updatedAt: now } : c
        ),
      });
    });
  },

  adminToggleCompanySuspension: async (companyId) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.adminToggleSuspend(companyId);
      await get().hydrateFromBackend();
      return;
    }
    const now = new Date().toISOString();
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        companies: db.companies.map((c) =>
          c.id === companyId ? { ...c, suspended: !c.suspended, updatedAt: now } : c
        ),
      });
    });
  },

  adminToggleUserStatus: async (userId) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.adminToggleUserStatus(userId);
      await get().hydrateFromBackend();
      return;
    }
    const now = new Date().toISOString();
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        users: db.users.map((u) =>
          u.id === userId ? { ...u, status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE', updatedAt: now } : u
        ),
      });
    });
  },

  adminModerateReview: async (reviewId, moderationStatus) => {
    if (get().appMode === 'connected') {
      await quotewiseApi.adminModerateReview(reviewId, moderationStatus);
      await get().hydrateFromBackend();
      return;
    }
    const review = get().reviews.find((r) => r.id === reviewId);
    if (!review) return;
    const now = new Date().toISOString();
    set((s) => {
      const db = extractDb(s);
      const nextReviews = db.reviews.map((r) =>
        r.id === reviewId ? { ...r, moderationStatus, reported: false, updatedAt: now } : r
      );
      const stats = recomputeCompanyRating(review.companyId, nextReviews, db.deals);
      return persistAndReturn({
        ...db,
        reviews: nextReviews,
        companies: db.companies.map((c) => (c.id === review.companyId ? { ...c, ...stats } : c)),
      });
    });
  },

  adminResolveOrgReport: (reportId, status) => {
    set((s) => {
      const db = extractDb(s);
      return persistAndReturn({
        ...db,
        reportedOrganizations: db.reportedOrganizations.map((r) =>
          r.id === reportId ? { ...r, status } : r
        ),
      });
    });
  },
}));
