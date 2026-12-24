import type {
  AIAnalyzeRequest,
  AIAnalyzeResponse,
  AINegotiationAssistRequest,
  AINegotiationAssistResponse,
  AIProvider,
  AIQuotationCompareRequest,
  AIQuotationCompareResponse,
  ExtractedRequirementDraft,
} from './AIProvider';
import type { CompletenessCheckItem, CustomerProject, Message } from '@/types/domain';
import { formatCurrency } from '@/utils/format';

interface ScenarioBlueprint {
  key: string;
  label: string;
  keywords: string[];
  catalogKeywords: Array<{
    matchTerms: string[];
    featureName: string;
    description: string;
    complexity: 'SMALL' | 'MEDIUM' | 'LARGE';
    risk: 'LOW' | 'MEDIUM' | 'HIGH';
    dependencies: string[];
  }>;
  suggestions: Array<{
    featureName: string;
    rationale: string;
    recommendedComplexity: 'SMALL' | 'MEDIUM' | 'LARGE';
    recommendedRisk: 'LOW' | 'MEDIUM' | 'HIGH';
    dependencies: string[];
  }>;
  clarifications: string[];
}

const SCENARIOS: ScenarioBlueprint[] = [
  {
    key: 'ecommerce',
    label: 'E-Commerce Storefront & Order Platform',
    keywords: ['ecommerce', 'e-commerce', 'clothing', 'store', 'shop', 'cart', 'checkout', 'catalog', 'retail', 'product'],
    catalogKeywords: [
      {
        matchTerms: ['login', 'sign in', 'account', 'auth', 'register', 'customer account'],
        featureName: 'User Authentication & Customer Accounts',
        description: 'Secure customer registration, sign-in, password reset, and profile management.',
        complexity: 'MEDIUM',
        risk: 'LOW',
        dependencies: [],
      },
      {
        matchTerms: ['catalog', 'products', 'clothing', 'inventory', 'filter', 'search', 'variants', 'size'],
        featureName: 'Product Catalog & Variant Filtering',
        description: 'Searchable catalog with categories, size/color variants, and stock visibility.',
        complexity: 'MEDIUM',
        risk: 'LOW',
        dependencies: [],
      },
      {
        matchTerms: ['cart', 'checkout', 'basket', 'order'],
        featureName: 'Shopping Cart & Checkout Flow',
        description: 'Multi-step cart, shipping calculation, promo codes, and order confirmation.',
        complexity: 'MEDIUM',
        risk: 'MEDIUM',
        dependencies: ['Product Catalog & Variant Filtering', 'User Authentication & Customer Accounts'],
      },
      {
        matchTerms: ['payment', 'stripe', 'razorpay', 'card', 'upi', 'pay'],
        featureName: 'Payment Gateway Integration',
        description: 'PCI-compliant online payment capture, webhooks, and refund handling.',
        complexity: 'MEDIUM',
        risk: 'HIGH',
        dependencies: ['Shopping Cart & Checkout Flow'],
      },
      {
        matchTerms: ['admin', 'dashboard', 'manage orders', 'cms', 'inventory management'],
        featureName: 'Admin Order & Inventory Dashboard',
        description: 'Back-office panel to manage SKUs, stock levels, fulfillments, and refunds.',
        complexity: 'LARGE',
        risk: 'MEDIUM',
        dependencies: ['Product Catalog & Variant Filtering'],
      },
    ],
    suggestions: [
      {
        featureName: 'Wishlist & Saved Items',
        rationale: 'Increases repeat visits for apparel and retail shoppers.',
        recommendedComplexity: 'SMALL',
        recommendedRisk: 'LOW',
        dependencies: ['User Authentication & Customer Accounts'],
      },
      {
        featureName: 'Automated Order Tracking & Email/SMS Alerts',
        rationale: 'Reduces customer support tickets after checkout.',
        recommendedComplexity: 'SMALL',
        recommendedRisk: 'LOW',
        dependencies: ['Shopping Cart & Checkout Flow'],
      },
      {
        featureName: 'Coupon & Loyalty Discount Engine',
        rationale: 'Supports seasonal campaigns and promotional codes.',
        recommendedComplexity: 'MEDIUM',
        recommendedRisk: 'LOW',
        dependencies: ['Shopping Cart & Checkout Flow'],
      },
    ],
    clarifications: [
      'Which payment providers (e.g., Stripe, Razorpay, PayPal) and currencies should be supported?',
      'Do you require multi-warehouse inventory tracking or a single store inventory?',
      'Should guest checkout be allowed alongside registered customer accounts?',
    ],
  },
  {
    key: 'hospital',
    label: 'Hospital & Clinic Management System',
    keywords: ['hospital', 'clinic', 'patient', 'doctor', 'medical', 'ehr', 'emr', 'appointment', 'pharmacy', 'lab', 'healthcare'],
    catalogKeywords: [
      {
        matchTerms: ['patient', 'registration', 'records', 'emr', 'ehr'],
        featureName: 'Patient Registration & Electronic Medical Records',
        description: 'Digital patient intake, medical history, allergies, and visit summaries.',
        complexity: 'LARGE',
        risk: 'HIGH',
        dependencies: ['Role-Based Access Control'],
      },
      {
        matchTerms: ['appointment', 'booking', 'schedule', 'slot', 'doctor'],
        featureName: 'Doctor Scheduling & Appointment Booking',
        description: 'Department-wise calendars, slot conflict checks, and patient reminders.',
        complexity: 'MEDIUM',
        risk: 'MEDIUM',
        dependencies: [],
      },
      {
        matchTerms: ['billing', 'invoice', 'insurance', 'claim', 'payment'],
        featureName: 'Hospital Billing & Invoicing',
        description: 'Itemized consultation, lab, and pharmacy billing with receipt generation.',
        complexity: 'LARGE',
        risk: 'HIGH',
        dependencies: ['Patient Registration & Electronic Medical Records'],
      },
      {
        matchTerms: ['role', 'rbac', 'staff', 'nurse', 'login', 'security', 'hipaa'],
        featureName: 'Role-Based Access Control',
        description: 'Strict permissions for doctors, nurses, billing clerks, and administrators.',
        complexity: 'MEDIUM',
        risk: 'HIGH',
        dependencies: [],
      },
    ],
    suggestions: [
      {
        featureName: 'Lab & Diagnostic Report Upload Portal',
        rationale: 'Allows pathology teams to attach PDFs and lab metrics directly to patient visits.',
        recommendedComplexity: 'MEDIUM',
        recommendedRisk: 'MEDIUM',
        dependencies: ['Patient Registration & Electronic Medical Records'],
      },
      {
        featureName: 'Audit Logging & Compliance Trail',
        rationale: 'Tracks every view or edit on sensitive clinical records for regulatory readiness.',
        recommendedComplexity: 'MEDIUM',
        recommendedRisk: 'HIGH',
        dependencies: ['Role-Based Access Control'],
      },
    ],
    clarifications: [
      'Do you need HIPAA / ABDM / local healthcare data compliance controls and encryption at rest?',
      'Will pharmacies and diagnostic labs share the same system or integrate via API?',
      'How many concurrent clinics or branches need to be supported?',
    ],
  },
  {
    key: 'restaurant',
    label: 'Restaurant Ordering & POS Companion',
    keywords: ['restaurant', 'food', 'menu', 'delivery', 'table', 'kitchen', 'pos', 'dining', 'cafe', 'order'],
    catalogKeywords: [
      {
        matchTerms: ['menu', 'dishes', 'categories', 'modifiers'],
        featureName: 'Digital Menu & Add-on Modifiers',
        description: 'Dynamic food menu with dietary tags, spice levels, and paid add-ons.',
        complexity: 'SMALL',
        risk: 'LOW',
        dependencies: [],
      },
      {
        matchTerms: ['order', 'cart', 'delivery', 'pickup', 'takeaway'],
        featureName: 'Online Food Ordering & Checkout',
        description: 'Pickup, dine-in QR, and local delivery ordering flow.',
        complexity: 'MEDIUM',
        risk: 'MEDIUM',
        dependencies: ['Digital Menu & Add-on Modifiers'],
      },
      {
        matchTerms: ['table', 'reservation', 'booking'],
        featureName: 'Table Reservation Management',
        description: 'Floor capacity planning and instant table booking confirmations.',
        complexity: 'SMALL',
        risk: 'LOW',
        dependencies: [],
      },
      {
        matchTerms: ['kitchen', 'kds', 'live status', 'tracking'],
        featureName: 'Kitchen Display & Live Order Tracking',
        description: 'Real-time order queue for kitchen staff with customer status updates.',
        complexity: 'MEDIUM',
        risk: 'MEDIUM',
        dependencies: ['Online Food Ordering & Checkout'],
      },
    ],
    suggestions: [
      {
        featureName: 'QR Code Table Ordering',
        rationale: 'Lets dine-in guests scan and reorder beverages or desserts without waiting.',
        recommendedComplexity: 'SMALL',
        recommendedRisk: 'LOW',
        dependencies: ['Digital Menu & Add-on Modifiers'],
      },
      {
        featureName: 'Loyalty Points & Repeat Customer Offers',
        rationale: 'Drives direct orders instead of high-commission third-party aggregators.',
        recommendedComplexity: 'MEDIUM',
        recommendedRisk: 'LOW',
        dependencies: ['Online Food Ordering & Checkout'],
      },
    ],
    clarifications: [
      'Is this a mobile app (iOS/Android), a responsive web ordering site, or both?',
      'Do you need integration with an existing POS system (e.g., Square, Toast, Petpooja)?',
      'Will delivery rely on in-house riders or third-party dispatch APIs?',
    ],
  },
  {
    key: 'mobile',
    label: 'Cross-Platform Mobile Application',
    keywords: ['mobile', 'ios', 'android', 'app', 'react native', 'flutter', 'push notification', 'offline'],
    catalogKeywords: [
      {
        matchTerms: ['auth', 'login', 'otp', 'biometric', 'sign in'],
        featureName: 'Mobile Authentication & OTP / Biometrics',
        description: 'Phone/email onboarding with session tokens and biometric unlock.',
        complexity: 'MEDIUM',
        risk: 'MEDIUM',
        dependencies: [],
      },
      {
        matchTerms: ['push', 'notification', 'alerts', 'fcm'],
        featureName: 'Push Notifications (FCM / APNs)',
        description: 'Segmented real-time alerts and deep-linking into app screens.',
        complexity: 'SMALL',
        risk: 'LOW',
        dependencies: [],
      },
      {
        matchTerms: ['profile', 'settings', 'preferences'],
        featureName: 'User Profile & Preferences',
        description: 'Editable customer details, notification toggles, and saved preferences.',
        complexity: 'SMALL',
        risk: 'LOW',
        dependencies: ['Mobile Authentication & OTP / Biometrics'],
      },
      {
        matchTerms: ['api', 'backend', 'sync', 'cloud'],
        featureName: 'REST API & Cloud Backend Integration',
        description: 'Secure API layer connecting mobile clients to cloud data and storage.',
        complexity: 'MEDIUM',
        risk: 'MEDIUM',
        dependencies: [],
      },
    ],
    suggestions: [
      {
        featureName: 'Offline Data Caching & Sync',
        rationale: 'Keeps core screens usable on poor cellular networks.',
        recommendedComplexity: 'MEDIUM',
        recommendedRisk: 'MEDIUM',
        dependencies: ['REST API & Cloud Backend Integration'],
      },
      {
        featureName: 'App Analytics & Crash Telemetry',
        rationale: 'Captures funnel drop-offs and mobile crash traces post-launch.',
        recommendedComplexity: 'SMALL',
        recommendedRisk: 'LOW',
        dependencies: [],
      },
    ],
    clarifications: [
      'Are both iOS and Android required at launch, and do you prefer React Native or Flutter?',
      'Do you already have App Store / Google Play developer accounts set up?',
      'Are any device hardware features required (camera, GPS tracking, Bluetooth)?',
    ],
  },
  {
    key: 'automation',
    label: 'Business Workflow & Process Automation',
    keywords: ['automate', 'automation', 'workflow', 'erp', 'crm', 'internal', 'approval', 'reporting', 'spreadsheet', 'sync'],
    catalogKeywords: [
      {
        matchTerms: ['workflow', 'approval', 'trigger', 'rule', 'automate'],
        featureName: 'Workflow Automation & Approval Engine',
        description: 'Configurable multi-step approvals, SLA timers, and automated task routing.',
        complexity: 'LARGE',
        risk: 'MEDIUM',
        dependencies: ['Role-Based Access Control'],
      },
      {
        matchTerms: ['report', 'analytics', 'export', 'dashboard', 'kpi'],
        featureName: 'Operational Analytics & Automated Reports',
        description: 'Scheduled CSV/PDF executive summaries and live KPI dashboards.',
        complexity: 'MEDIUM',
        risk: 'LOW',
        dependencies: [],
      },
      {
        matchTerms: ['integration', 'webhook', 'slack', 'email', 'erp', 'crm'],
        featureName: 'Third-Party API & Webhook Connectors',
        description: 'Bi-directional sync with email, Slack, CRM, and accounting tools.',
        complexity: 'MEDIUM',
        risk: 'MEDIUM',
        dependencies: [],
      },
      {
        matchTerms: ['role', 'user', 'permission', 'sso', 'login'],
        featureName: 'Role-Based Access Control',
        description: 'Department permissions, SSO readiness, and activity logs.',
        complexity: 'MEDIUM',
        risk: 'LOW',
        dependencies: [],
      },
    ],
    suggestions: [
      {
        featureName: 'CSV / Excel Bulk Import & Validation',
        rationale: 'Helps teams migrate legacy spreadsheets cleanly.',
        recommendedComplexity: 'SMALL',
        recommendedRisk: 'LOW',
        dependencies: [],
      },
      {
        featureName: 'Exception Alerts & Retry Queue',
        rationale: 'Prevents silent failures when external webhooks time out.',
        recommendedComplexity: 'MEDIUM',
        recommendedRisk: 'MEDIUM',
        dependencies: ['Third-Party API & Webhook Connectors'],
      },
    ],
    clarifications: [
      'Which existing tools (e.g., Tally, Zoho, SAP, Slack, Google Workspace) must be connected?',
      'Approximately how many employees and monthly workflow runs do you expect?',
      'Should the solution be cloud-hosted or deployed inside your private VPC?',
    ],
  },
];

function detectScenario(text: string): ScenarioBlueprint {
  const lower = text.toLowerCase();
  let best = SCENARIOS[0];
  let bestHits = -1;
  for (const s of SCENARIOS) {
    const hits = s.keywords.reduce((acc, kw) => (lower.includes(kw) ? acc + 1 : acc), 0);
    if (hits > bestHits) {
      bestHits = hits;
      best = s;
    }
  }
  return best;
}

export function evaluateCompleteness(
  project: CustomerProject,
  messages: Message[],
  extractedNames: string[]
): {
  score: number;
  checklist: CompletenessCheckItem[];
  missingInformation: string[];
} {
  const fullText = [
    project.title,
    project.description,
    project.objectives.join(' '),
    project.targetUsers,
    project.platformType,
    project.integrations.join(' '),
    project.hostingPreference,
    project.securityRequirements,
    ...messages.map((m) => m.content),
  ]
    .join(' ')
    .toLowerCase();

  const hasFeatures =
    project.coreRequirements.length >= 2 || extractedNames.length >= 2;

  const checklist: CompletenessCheckItem[] = [
    {
      key: 'objective',
      label: 'Project objective',
      completed: project.description.trim().length > 20 || project.objectives.length > 0,
      critical: true,
      detail: project.objectives[0] || project.title,
    },
    {
      key: 'platformType',
      label: 'Platform type (Web / Mobile / Both)',
      completed:
        project.platformType.trim().length > 0 ||
        /\b(web|website|mobile|ios|android|desktop|cloud)\b/i.test(fullText),
      critical: true,
      detail: project.platformType || undefined,
    },
    {
      key: 'targetUsers',
      label: 'Target users & personas',
      completed: project.targetUsers.trim().length > 2,
      critical: true,
      detail: project.targetUsers || undefined,
    },
    {
      key: 'coreFeatures',
      label: 'Core features defined',
      completed: hasFeatures,
      critical: true,
      detail: `${Math.max(project.coreRequirements.length, extractedNames.length)} features captured`,
    },
    {
      key: 'integrations',
      label: 'External integrations',
      completed:
        project.integrations.length > 0 ||
        /\b(stripe|razorpay|paypal|pos|api|slack|erp|crm|no integration|none)\b/i.test(fullText),
      critical: false,
      detail: project.integrations.join(', ') || undefined,
    },
    {
      key: 'budget',
      label: 'Budget range',
      completed: project.budgetMax > 0,
      critical: true,
      detail:
        project.budgetMax > 0
          ? `${formatCurrency(project.budgetMin)} – ${formatCurrency(project.budgetMax)}`
          : undefined,
    },
    {
      key: 'timeline',
      label: 'Expected timeline',
      completed: project.expectedTimeline.trim().length > 1,
      critical: true,
      detail: project.expectedTimeline || undefined,
    },
    {
      key: 'hosting',
      label: 'Hosting & deployment preference',
      completed:
        project.hostingPreference.trim().length > 1 ||
        /\b(aws|azure|gcp|cloud|vercel|on-prem|vpc|hosting)\b/i.test(fullText),
      critical: false,
      detail: project.hostingPreference || undefined,
    },
    {
      key: 'maintenance',
      label: 'Post-launch maintenance expectation',
      completed:
        typeof project.maintenanceNeeded === 'boolean' &&
        (project.maintenanceNeeded || /\b(maintenance|support|sla|retainer)\b/i.test(fullText)),
      critical: false,
      detail: project.maintenanceNeeded ? 'Maintenance requested' : undefined,
    },
    {
      key: 'security',
      label: 'Security & compliance requirements',
      completed:
        project.securityRequirements.trim().length > 2 ||
        /\b(ssl|gdpr|hipaa|pci|rbac|2fa|auth|encryption|security)\b/i.test(fullText),
      critical: false,
      detail: project.securityRequirements || undefined,
    },
  ];

  const completedCount = checklist.filter((c) => c.completed).length;
  const score = Math.round((completedCount / checklist.length) * 100);
  const missingInformation = checklist
    .filter((c) => !c.completed)
    .map((c) => c.label);

  return { score, checklist, missingInformation };
}

export class MockAIProvider implements AIProvider {
  readonly mode = 'mock' as const;

  analyzeConversation(request: AIAnalyzeRequest): AIAnalyzeResponse {
    const combinedText = [
      request.project.title,
      request.project.description,
      request.project.serviceCategory,
      request.project.coreRequirements.join(' '),
      ...request.messages.map((m) => m.content),
      request.latestCustomerMessage || '',
    ].join(' ');

    const scenario = detectScenario(combinedText);
    const lowerLatest = (request.latestCustomerMessage || combinedText).toLowerCase();
    const existingNamesLower = new Set(
      request.existingRequirements.map((r) => r.featureName.toLowerCase())
    );

    const extractedRequirements: ExtractedRequirementDraft[] = [];

    for (const item of scenario.catalogKeywords) {
      const matched = item.matchTerms.some((term) => lowerLatest.includes(term));
      if (matched && !existingNamesLower.has(item.featureName.toLowerCase())) {
        extractedRequirements.push({
          featureName: item.featureName,
          description: item.description,
          complexity: item.complexity,
          risk: item.risk,
          dependencies: item.dependencies,
          optionalFeature: false,
        });
      }
    }

    // Also inspect generic high-signal phrases in latest customer message
    if (
      /\b(analytics|dashboard|reports)\b/i.test(lowerLatest) &&
      !existingNamesLower.has('reporting & analytics dashboard') &&
      !extractedRequirements.some((r) => r.featureName.toLowerCase().includes('dashboard'))
    ) {
      extractedRequirements.push({
        featureName: 'Reporting & Analytics Dashboard',
        description: 'Interactive KPI overview with date-range filters and CSV export.',
        complexity: 'MEDIUM',
        risk: 'LOW',
        dependencies: [],
        optionalFeature: false,
      });
    }

    if (
      /\b(chat|messaging|support ticket)\b/i.test(lowerLatest) &&
      !existingNamesLower.has('in-app messaging & support')
    ) {
      extractedRequirements.push({
        featureName: 'In-App Messaging & Support',
        description: 'Direct customer support chat thread with notification alerts.',
        complexity: 'MEDIUM',
        risk: 'LOW',
        dependencies: [],
        optionalFeature: false,
      });
    }

    // Fallback: if initial turn and nothing extracted yet, extract top 2 core scenario features
    if (request.existingRequirements.length === 0 && extractedRequirements.length === 0) {
      for (const fallback of scenario.catalogKeywords.slice(0, 2)) {
        extractedRequirements.push({
          featureName: fallback.featureName,
          description: fallback.description,
          complexity: fallback.complexity,
          risk: fallback.risk,
          dependencies: fallback.dependencies,
          optionalFeature: false,
        });
      }
    }

    const allFeatureNames = [
      ...request.existingRequirements.map((r) => r.featureName),
      ...extractedRequirements.map((r) => r.featureName),
    ];

    const { score, checklist, missingInformation } = evaluateCompleteness(
      request.project,
      request.messages,
      allFeatureNames
    );

    const ambiguities: string[] = [];
    if (!/\b(ios|android|web|browser|mobile)\b/i.test(combinedText)) {
      ambiguities.push('Target delivery platform (Web vs. Mobile) is not yet explicitly locked.');
    }
    if (!/\b(stripe|razorpay|paypal|cash|invoice|payment)\b/i.test(combinedText) && scenario.key === 'ecommerce') {
      ambiguities.push('Preferred payment gateway and currency handling need confirmation.');
    }
    if (/\b(fast|scalable|ai|smart|modern)\b/i.test(lowerLatest)) {
      ambiguities.push('Qualitative terms ("fast", "smart", "scalable") should be translated into concrete user counts or SLAs.');
    }

    const clarificationQuestions = [...scenario.clarifications];
    if (!request.project.expectedTimeline) {
      clarificationQuestions.unshift('What is your target launch date or preferred milestone schedule?');
    }

    const suggestions = scenario.suggestions.filter(
      (s) => !existingNamesLower.has(s.featureName.toLowerCase())
    );

    const replyParts: string[] = [];
    replyParts.push(
      `[Simulated AI — ${scenario.label}] I analyzed the latest discussion for "${request.project.title}".`
    );
    if (extractedRequirements.length > 0) {
      replyParts.push(
        `Extracted ${extractedRequirements.length} new requirement(s): ${extractedRequirements
          .map((r) => `${r.featureName} (${r.complexity} complexity, ${r.risk} risk)`)
          .join('; ')}.`
      );
    } else {
      replyParts.push('Updated project context with no duplicate features added.');
    }
    if (missingInformation.length > 0) {
      replyParts.push(
        `Requirement completeness is currently ${score}%. Remaining gaps: ${missingInformation
          .slice(0, 3)
          .join(', ')}.`
      );
    } else {
      replyParts.push(`Requirement completeness reached ${score}% — ready for company catalog matching.`);
    }
    replyParts.push(
      `Next clarification: ${clarificationQuestions[0]} (Note: Final pricing is calculated strictly by company rules and approved by an administrator.)`
    );

    return {
      scenario: scenario.label,
      replyMessage: replyParts.join('\n\n'),
      extractedRequirements,
      suggestions,
      analysis: {
        scenario: scenario.label,
        summary: this.summarizeConversation(request.messages, request.project),
        completenessScore: score,
        checklist,
        missingInformation,
        clarificationQuestions: clarificationQuestions.slice(0, 4),
        ambiguities,
        isSimulated: true,
      },
    };
  }

  summarizeConversation(messages: Message[], project: CustomerProject): string {
    const customerMsgs = messages.filter((m) => m.senderType === 'CUSTOMER');
    const companyMsgs = messages.filter((m) => m.senderType === 'COMPANY');
    return `Project "${project.title}" (${project.serviceCategory}) for ${
      project.targetUsers || 'target users'
    }. Budget: ${formatCurrency(project.budgetMin)}–${formatCurrency(
      project.budgetMax
    )}, Timeline: ${project.expectedTimeline || 'TBD'}. ${customerMsgs.length} customer message(s) and ${
      companyMsgs.length
    } company response(s) recorded.`;
  }

  assistNegotiation(request: AINegotiationAssistRequest): AINegotiationAssistResponse {
    const latestVersion =
      request.quotation.versions.find((v) => v.id === request.quotation.currentVersionId) ||
      request.quotation.versions[request.quotation.versions.length - 1];

    const optionalItems = latestVersion.items.filter((i) => i.optional && i.included);
    const nonCoreItems = latestVersion.items
      .filter((i) => i.included)
      .sort((a, b) => b.lineTotal - a.lineTotal);

    const suggestions: string[] = [];
    const recommendedRemovableItemIds: string[] = [];

    if (optionalItems.length > 0) {
      const savings = optionalItems.reduce((s, i) => s + i.lineTotal, 0);
      suggestions.push(
        `Deferring ${optionalItems.length} optional add-on(s) (${optionalItems
          .map((i) => i.featureName)
          .join(', ')}) to Phase 2 could reduce subtotal by approx. ${formatCurrency(savings)}.`
      );
      recommendedRemovableItemIds.push(...optionalItems.map((i) => i.id));
    }

    if (request.targetBudget && request.targetBudget < latestVersion.finalAmount) {
      const gap = latestVersion.finalAmount - request.targetBudget;
      suggestions.push(
        `Target budget (${formatCurrency(request.targetBudget)}) is ${formatCurrency(
          gap
        )} below the current approved quote (${formatCurrency(
          latestVersion.finalAmount
        )}). Consider phased delivery or requesting a company-reviewed discount within policy limits.`
      );
    }

    if (nonCoreItems.length > 2) {
      suggestions.push(
        `Simplifying "${nonCoreItems[0].featureName}" to an MVP scope may reduce estimated effort.`
      );
    }

    suggestions.push(
      'Reminder: QuoteWise AI cannot approve discounts or bind pricing. Any scope or price adjustment requires Company Administrator approval.'
    );

    return {
      suggestions,
      recommendedRemovableItemIds,
      assistantSummary: `Simulated negotiation advisory prepared for ${request.quotation.quotationNumber} (${latestVersion.items.length} line items).`,
    };
  }

  compareQuotations(request: AIQuotationCompareRequest): AIQuotationCompareResponse {
    if (request.quotations.length === 0) {
      return {
        headline: 'No quotations selected for comparison.',
        summaryPoints: [],
        tradeoffs: [],
        isSimulated: true,
      };
    }

    const enriched = request.quotations.map(({ company, quotation }) => {
      const ver =
        quotation.versions.find((v) => v.id === quotation.currentVersionId) ||
        quotation.versions[quotation.versions.length - 1];
      return { company, quotation, ver };
    });

    const sortedByPrice = [...enriched].sort((a, b) => a.ver.finalAmount - b.ver.finalAmount);
    const lowest = sortedByPrice[0];
    const highest = sortedByPrice[sortedByPrice.length - 1];

    const summaryPoints = enriched.map(({ company, ver }) => {
      const includedCount = ver.items.filter((i) => i.included).length;
      const optionalCount = ver.items.filter((i) => i.optional).length;
      const ratingLabel =
        company.averageRating !== null
          ? `${company.averageRating.toFixed(1)}★ (${company.reviewCount} reviews)`
          : 'New Company (No Reviews Yet)';
      return `${company.name}: ${formatCurrency(ver.finalAmount, ver.pricingRuleSnapshot.currency)} · ${includedCount} included feature(s), ${optionalCount} optional · Timeline: ${ver.estimatedDeliveryTimeline} · Rating: ${ratingLabel}.`;
    });

    const tradeoffs: string[] = [];
    if (enriched.length >= 2) {
      const spread = highest.ver.finalAmount - lowest.ver.finalAmount;
      tradeoffs.push(
        `Price spread across quotes is ${formatCurrency(spread)} (${lowest.company.name} at ${formatCurrency(
          lowest.ver.finalAmount
        )} vs. ${highest.company.name} at ${formatCurrency(
          highest.ver.finalAmount
        )}). Lower price does not automatically mean equivalent scope—inspect excluded items and post-launch support.`
      );
    }

    const withHighestRating = [...enriched]
      .filter((e) => e.company.averageRating !== null)
      .sort((a, b) => (b.company.averageRating || 0) - (a.company.averageRating || 0))[0];

    if (withHighestRating) {
      tradeoffs.push(
        `${withHighestRating.company.name} holds the highest verified customer rating (${withHighestRating.company.averageRating?.toFixed(
          1
        )}★) with ${withHighestRating.company.completedDealsCount} completed deal(s).`
      );
    }

    const fastest = enriched[0];
    tradeoffs.push(
      `Review payment terms and assumptions carefully: e.g., ${fastest.company.name} lists "${fastest.ver.paymentTerms}" and "${fastest.ver.maintenanceTerms}".`
    );

    return {
      headline: `Comparison across ${enriched.length} independent company quotation(s) for "${request.projectTitle}"`,
      summaryPoints,
      tradeoffs,
      isSimulated: true,
    };
  }
}

export const mockAIProvider = new MockAIProvider();
