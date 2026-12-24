import type {
  ComplexityLevel,
  Estimate,
  EstimateItem,
  PricingFeature,
  PricingRule,
  QuotationStatus,
  Requirement,
  RiskLevel,
} from '@/types/domain';
import { generateId, roundMoney } from '@/utils/format';

export interface CalculationResult {
  items: EstimateItem[];
  totalHours: number;
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  taxPercent: number;
  taxAmount: number;
  finalAmount: number;
}

export class QuotationValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'QuotationValidationError';
  }
}

export function calculateFeatureEstimateItem(params: {
  requirement: Requirement;
  catalogFeature?: PricingFeature;
  pricingRule: PricingRule;
  quantity?: number;
  manualHoursOverride?: number;
  manualFixedPriceOverride?: number;
}): EstimateItem {
  const { requirement, catalogFeature, pricingRule } = params;
  const quantity = Math.max(1, params.quantity ?? 1);
  const complexity: ComplexityLevel = requirement.complexity;
  const risk: RiskLevel = requirement.risk;

  const complexityMultiplier = pricingRule.complexityMultipliers[complexity] ?? 1.0;
  const riskMultiplier = pricingRule.riskMultipliers[risk] ?? 1.0;

  if (!catalogFeature) {
    const manualHours =
      params.manualHoursOverride ?? requirement.catalogMatch?.manualHoursOverride ?? 0;
    const manualFixed =
      params.manualFixedPriceOverride ?? requirement.catalogMatch?.manualFixedPriceOverride;

    if (manualFixed !== undefined && manualFixed >= 0) {
      return {
        id: generateId('item'),
        requirementId: requirement.id,
        featureName: requirement.featureName,
        pricingMethod: 'MANUAL',
        quantity,
        complexity,
        risk,
        baseHours: manualHours,
        complexityMultiplier: 1,
        riskMultiplier: 1,
        estimatedHours: manualHours * quantity,
        hourlyRate: pricingRule.defaultHourlyRate,
        unitPrice: roundMoney(manualFixed),
        lineTotal: roundMoney(manualFixed * quantity),
        optional: requirement.optionalFeature,
        included: !requirement.optionalFeature,
        dependencies: requirement.dependencies,
        isUnknownFeature: true,
        notes: 'Manual fixed price set by company administrator',
      };
    }

    if (manualHours > 0) {
      const estimatedHours = roundMoney(manualHours * complexityMultiplier * riskMultiplier);
      const unitPrice = roundMoney(estimatedHours * pricingRule.defaultHourlyRate);
      return {
        id: generateId('item'),
        requirementId: requirement.id,
        featureName: requirement.featureName,
        pricingMethod: 'MANUAL',
        quantity,
        complexity,
        risk,
        baseHours: manualHours,
        complexityMultiplier,
        riskMultiplier,
        estimatedHours: roundMoney(estimatedHours * quantity),
        hourlyRate: pricingRule.defaultHourlyRate,
        unitPrice,
        lineTotal: roundMoney(unitPrice * quantity),
        optional: requirement.optionalFeature,
        included: !requirement.optionalFeature,
        dependencies: requirement.dependencies,
        isUnknownFeature: true,
        notes: 'Manual effort estimate set by company administrator',
      };
    }

    // Unknown feature with NO admin override: zero price, flagged as unknown
    return {
      id: generateId('item'),
      requirementId: requirement.id,
      featureName: requirement.featureName,
      pricingMethod: 'MANUAL',
      quantity,
      complexity,
      risk,
      baseHours: 0,
      complexityMultiplier,
      riskMultiplier,
      estimatedHours: 0,
      hourlyRate: pricingRule.defaultHourlyRate,
      unitPrice: 0,
      lineTotal: 0,
      optional: requirement.optionalFeature,
      included: !requirement.optionalFeature,
      dependencies: requirement.dependencies,
      isUnknownFeature: true,
      notes: 'Unmatched feature — requires administrator manual estimation before approval',
    };
  }

  const hourlyRate =
    catalogFeature.hourlyRate && catalogFeature.hourlyRate > 0
      ? catalogFeature.hourlyRate
      : pricingRule.defaultHourlyRate;

  if (catalogFeature.pricingMethod === 'FIXED') {
    const fixed = catalogFeature.fixedPrice ?? 0;
    if (fixed < 0) {
      throw new QuotationValidationError(`Negative fixed price for feature ${catalogFeature.name}`);
    }
    const baseHours = catalogFeature.baseHours ?? 0;
    return {
      id: generateId('item'),
      requirementId: requirement.id,
      featureName: catalogFeature.name,
      catalogFeatureId: catalogFeature.id,
      pricingMethod: 'FIXED',
      quantity,
      complexity,
      risk,
      baseHours,
      complexityMultiplier: 1,
      riskMultiplier: 1,
      estimatedHours: roundMoney(baseHours * quantity),
      hourlyRate,
      unitPrice: roundMoney(fixed),
      lineTotal: roundMoney(fixed * quantity),
      optional: requirement.optionalFeature || !catalogFeature.required,
      included: !requirement.optionalFeature,
      dependencies: Array.from(new Set([...requirement.dependencies, ...catalogFeature.dependencies])),
      isUnknownFeature: false,
    };
  }

  const baseHours = catalogFeature.baseHours ?? 0;
  if (baseHours < 0 || hourlyRate < 0) {
    throw new QuotationValidationError(`Negative hours or rate for ${catalogFeature.name}`);
  }

  if (catalogFeature.pricingMethod === 'HOURLY') {
    const estimatedHours = roundMoney(baseHours);
    const unitPrice = roundMoney(estimatedHours * hourlyRate);
    return {
      id: generateId('item'),
      requirementId: requirement.id,
      featureName: catalogFeature.name,
      catalogFeatureId: catalogFeature.id,
      pricingMethod: 'HOURLY',
      quantity,
      complexity,
      risk,
      baseHours,
      complexityMultiplier: 1,
      riskMultiplier: 1,
      estimatedHours: roundMoney(estimatedHours * quantity),
      hourlyRate,
      unitPrice,
      lineTotal: roundMoney(unitPrice * quantity),
      optional: requirement.optionalFeature || !catalogFeature.required,
      included: !requirement.optionalFeature,
      dependencies: Array.from(new Set([...requirement.dependencies, ...catalogFeature.dependencies])),
      isUnknownFeature: false,
    };
  }

  // FEATURE_BASED: Base Hours × Complexity Multiplier × Risk Multiplier × Hourly Rate
  const estimatedHours = roundMoney(baseHours * complexityMultiplier * riskMultiplier);
  const unitPrice = roundMoney(estimatedHours * hourlyRate);
  return {
    id: generateId('item'),
    requirementId: requirement.id,
    featureName: catalogFeature.name,
    catalogFeatureId: catalogFeature.id,
    pricingMethod: 'FEATURE_BASED',
    quantity,
    complexity,
    risk,
    baseHours,
    complexityMultiplier,
    riskMultiplier,
    estimatedHours: roundMoney(estimatedHours * quantity),
    hourlyRate,
    unitPrice,
    lineTotal: roundMoney(unitPrice * quantity),
    optional: requirement.optionalFeature || !catalogFeature.required,
    included: !requirement.optionalFeature,
    dependencies: Array.from(new Set([...requirement.dependencies, ...catalogFeature.dependencies])),
    isUnknownFeature: false,
  };
}

export function recalculateTotals(
  items: EstimateItem[],
  pricingRule: PricingRule,
  requestedDiscountPercent = 0
): CalculationResult {
  if (requestedDiscountPercent < 0) {
    throw new QuotationValidationError('Discount percentage cannot be negative.');
  }
  if (requestedDiscountPercent > pricingRule.maxDiscountPercent) {
    throw new QuotationValidationError(
      `Requested discount (${requestedDiscountPercent}%) exceeds company limit of ${pricingRule.maxDiscountPercent}%.`
    );
  }

  const normalizedItems = items.map((item) => {
    if (item.unitPrice < 0 || item.estimatedHours < 0 || item.quantity < 1) {
      throw new QuotationValidationError(`Invalid negative numeric values on "${item.featureName}".`);
    }
    let unitPrice = item.unitPrice;
    let estimatedHours = item.estimatedHours;

    if (item.pricingMethod === 'FEATURE_BASED') {
      const cMult = pricingRule.complexityMultipliers[item.complexity] ?? 1.0;
      const rMult = pricingRule.riskMultipliers[item.risk] ?? 1.0;
      estimatedHours = roundMoney(item.baseHours * cMult * rMult * item.quantity);
      unitPrice = roundMoney(item.baseHours * cMult * rMult * item.hourlyRate);
      return {
        ...item,
        complexityMultiplier: cMult,
        riskMultiplier: rMult,
        estimatedHours,
        unitPrice,
        lineTotal: roundMoney(unitPrice * item.quantity),
      };
    }

    if (item.pricingMethod === 'HOURLY') {
      estimatedHours = roundMoney(item.baseHours * item.quantity);
      unitPrice = roundMoney(item.baseHours * item.hourlyRate);
      return {
        ...item,
        estimatedHours,
        unitPrice,
        lineTotal: roundMoney(unitPrice * item.quantity),
      };
    }

    return {
      ...item,
      lineTotal: roundMoney(item.unitPrice * item.quantity),
    };
  });

  const includedItems = normalizedItems.filter((i) => i.included);
  const totalHours = roundMoney(includedItems.reduce((sum, i) => sum + i.estimatedHours, 0));
  const subtotal = roundMoney(includedItems.reduce((sum, i) => sum + i.lineTotal, 0));
  const discountAmount = roundMoney(subtotal * (requestedDiscountPercent / 100));
  const taxableAmount = Math.max(0, roundMoney(subtotal - discountAmount));
  const taxAmount = roundMoney(taxableAmount * (pricingRule.taxPercent / 100));
  const finalAmount = roundMoney(taxableAmount + taxAmount);

  return {
    items: normalizedItems,
    totalHours,
    subtotal,
    discountPercent: requestedDiscountPercent,
    discountAmount,
    taxPercent: pricingRule.taxPercent,
    taxAmount,
    finalAmount,
  };
}

export function buildEstimate(params: {
  companyId: string;
  projectId: string;
  conversationId: string;
  requirements: Requirement[];
  catalogFeatures: PricingFeature[];
  pricingRule: PricingRule;
  discountPercent?: number;
}): Estimate {
  const activeReqs = params.requirements.filter(
    (r) => r.status === 'CONFIRMED' || r.status === 'REQUESTED' || r.status === 'NEEDS_CLARIFICATION'
  );

  const rawItems = activeReqs.map((req) => {
    const matchedFeature = req.catalogMatch?.catalogFeatureId
      ? params.catalogFeatures.find((f) => f.id === req.catalogMatch?.catalogFeatureId)
      : undefined;
    return calculateFeatureEstimateItem({
      requirement: req,
      catalogFeature: matchedFeature,
      pricingRule: params.pricingRule,
    });
  });

  const calc = recalculateTotals(rawItems, params.pricingRule, params.discountPercent ?? 0);

  return {
    id: generateId('est'),
    companyId: params.companyId,
    projectId: params.projectId,
    conversationId: params.conversationId,
    pricingRuleSnapshot: JSON.parse(JSON.stringify(params.pricingRule)) as PricingRule,
    items: calc.items,
    totalHours: calc.totalHours,
    subtotal: calc.subtotal,
    discountPercent: calc.discountPercent,
    discountAmount: calc.discountAmount,
    taxPercent: calc.taxPercent,
    taxAmount: calc.taxAmount,
    finalAmount: calc.finalAmount,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Validate feature dependencies when toggling optional features in interactive quotation editor.
 */
export function validateFeatureDependencies(items: EstimateItem[]): string[] {
  const includedNames = items
    .filter((i) => i.included)
    .map((i) => i.featureName.toLowerCase());
  const violations: string[] = [];
  for (const item of items) {
    if (!item.included) continue;
    for (const dep of item.dependencies) {
      const depLower = dep.toLowerCase();
      const satisfied = includedNames.some(
        (inc) =>
          inc === depLower ||
          (inc.length >= 5 && (inc.includes(depLower) || depLower.includes(inc)))
      );
      if (!satisfied) {
        violations.push(`"${item.featureName}" depends on "${dep}", which is currently excluded.`);
      }
    }
  }
  return violations;
}

const VALID_TRANSITIONS: Record<QuotationStatus, QuotationStatus[]> = {
  DRAFT: ['PENDING_REVIEW', 'APPROVED', 'REJECTED_BY_COMPANY', 'SUPERSEDED'],
  PENDING_REVIEW: ['APPROVED', 'REJECTED_BY_COMPANY', 'DRAFT'],
  APPROVED: ['SENT_TO_CUSTOMER', 'DRAFT', 'SUPERSEDED'],
  REJECTED_BY_COMPANY: ['DRAFT'],
  SENT_TO_CUSTOMER: [
    'UNDER_NEGOTIATION',
    'REVISION_REQUESTED',
    'ACCEPTED_BY_CUSTOMER',
    'REJECTED_BY_CUSTOMER',
    'EXPIRED',
    'SUPERSEDED',
  ],
  UNDER_NEGOTIATION: ['REVISION_REQUESTED', 'SUPERSEDED', 'ACCEPTED_BY_CUSTOMER', 'REJECTED_BY_CUSTOMER'],
  REVISION_REQUESTED: ['DRAFT', 'PENDING_REVIEW', 'SUPERSEDED'],
  ACCEPTED_BY_CUSTOMER: [],
  REJECTED_BY_CUSTOMER: ['REVISION_REQUESTED'],
  EXPIRED: ['DRAFT'],
  SUPERSEDED: [],
};

export function assertValidQuotationTransition(
  current: QuotationStatus,
  next: QuotationStatus
): void {
  if (current === next) return;
  const allowed = VALID_TRANSITIONS[current] || [];
  if (!allowed.includes(next)) {
    throw new QuotationValidationError(
      `Invalid quotation status transition from ${current} to ${next}.`
    );
  }
}

export function canSendQuotationToCustomer(status: QuotationStatus): boolean {
  return status === 'APPROVED' || status === 'SENT_TO_CUSTOMER';
}
