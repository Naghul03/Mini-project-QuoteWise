import { describe, it, expect } from 'vitest';
import {
  assertValidQuotationTransition,
  calculateFeatureEstimateItem,
  QuotationValidationError,
  recalculateTotals,
  validateFeatureDependencies,
} from '@/services/estimation/quotationEngine';
import { matchRequirementToCatalog } from '@/services/matching/featureMatcher';
import { computeSmoothedRating, rankCompanies } from '@/services/ranking/companyRankingService';
import { validateDatasetRows } from '@/services/pricing/datasetParser';
import { createSeedDatabase } from '@/services/mock/seedData';
import { formatCurrency, formatDate } from '@/utils/format';
import { isValidGstinOptional, isValidIndianPhone, isValidIndianPin } from '@/utils/indianLocations';
import type { PricingFeature, PricingRule, Requirement } from '@/types/domain';

const sampleRule: PricingRule = {
  id: 'pr_test',
  companyId: 'comp_test',
  currency: 'INR',
  defaultHourlyRate: 100,
  complexityMultipliers: { SMALL: 0.75, MEDIUM: 1.0, LARGE: 1.5 },
  riskMultipliers: { LOW: 1.0, MEDIUM: 1.15, HIGH: 1.3 },
  maxDiscountPercent: 10,
  taxPercent: 10,
  pricingPolicyNotes: '',
  showPublicPricing: false,
  updatedAt: '2026-12-01T00:00:00.000Z',
};

const baseReq: Requirement = {
  id: 'req_t1',
  conversationId: 'conv_t1',
  projectId: 'proj_t1',
  companyId: 'comp_test',
  featureName: 'Test Feature',
  description: 'Test description',
  status: 'CONFIRMED',
  complexity: 'LARGE',
  risk: 'HIGH',
  dependencies: [],
  humanCorrected: false,
  optionalFeature: false,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

describe('Quotation Calculation Engine', () => {
  it('calculates FIXED price features using configured fixed price', () => {
    const fixedFeature: PricingFeature = {
      id: 'f_fixed',
      featureCode: 'F1',
      name: 'Payment Gateway',
      category: 'Payments',
      description: 'Stripe',
      keywords: [],
      aliases: [],
      pricingMethod: 'FIXED',
      fixedPrice: 2250,
      baseHours: 20,
      supportedComplexities: ['MEDIUM'],
      supportedRisks: ['LOW'],
      dependencies: [],
      required: true,
      active: true,
    };

    const item = calculateFeatureEstimateItem({
      requirement: baseReq,
      catalogFeature: fixedFeature,
      pricingRule: sampleRule,
    });

    expect(item.lineTotal).toBe(2250);
    expect(item.pricingMethod).toBe('FIXED');
  });

  it('calculates HOURLY price features without complexity/risk multipliers', () => {
    const hourlyFeature: PricingFeature = {
      id: 'f_hourly',
      featureCode: 'F2',
      name: 'Wishlist',
      category: 'Engagement',
      description: 'Wishlist',
      keywords: [],
      aliases: [],
      pricingMethod: 'HOURLY',
      baseHours: 12,
      hourlyRate: 80,
      supportedComplexities: ['SMALL'],
      supportedRisks: ['LOW'],
      dependencies: [],
      required: false,
      active: true,
    };

    const item = calculateFeatureEstimateItem({
      requirement: { ...baseReq, optionalFeature: false },
      catalogFeature: hourlyFeature,
      pricingRule: sampleRule,
    });

    expect(item.estimatedHours).toBe(12);
    expect(item.lineTotal).toBe(960);
  });

  it('applies complexity and risk multipliers in FEATURE_BASED estimation', () => {
    const featureBased: PricingFeature = {
      id: 'f_fb',
      featureCode: 'F3',
      name: 'Checkout Flow',
      category: 'Core',
      description: 'Cart',
      keywords: [],
      aliases: [],
      pricingMethod: 'FEATURE_BASED',
      baseHours: 20,
      hourlyRate: 100,
      supportedComplexities: ['SMALL', 'MEDIUM', 'LARGE'],
      supportedRisks: ['LOW', 'MEDIUM', 'HIGH'],
      dependencies: [],
      required: true,
      active: true,
    };

    // LARGE (1.5) * HIGH (1.3) * 20 hrs = 39 hrs * ₹100 = ₹3900
    const item = calculateFeatureEstimateItem({
      requirement: baseReq,
      catalogFeature: featureBased,
      pricingRule: sampleRule,
    });

    expect(item.complexityMultiplier).toBe(1.5);
    expect(item.riskMultiplier).toBe(1.3);
    expect(item.estimatedHours).toBe(39);
    expect(item.lineTotal).toBe(3900);
  });

  it('enforces discount limits and calculates taxes accurately', () => {
    const item = calculateFeatureEstimateItem({
      requirement: baseReq,
      catalogFeature: {
        id: 'f1',
        featureCode: 'F1',
        name: 'Catalog',
        category: 'Core',
        description: '',
        keywords: [],
        aliases: [],
        pricingMethod: 'FIXED',
        fixedPrice: 1000,
        supportedComplexities: ['MEDIUM'],
        supportedRisks: ['LOW'],
        dependencies: [],
        required: true,
        active: true,
      },
      pricingRule: sampleRule,
    });

    const totals = recalculateTotals([item], sampleRule, 10);
    expect(totals.subtotal).toBe(1000);
    expect(totals.discountAmount).toBe(100);
    expect(totals.taxAmount).toBe(90); // 10% of 900
    expect(totals.finalAmount).toBe(990);

    expect(() => recalculateTotals([item], sampleRule, 15)).toThrow(QuotationValidationError);
  });

  it('never invents prices for unknown features', () => {
    const item = calculateFeatureEstimateItem({
      requirement: baseReq,
      catalogFeature: undefined,
      pricingRule: sampleRule,
    });

    expect(item.isUnknownFeature).toBe(true);
    expect(item.lineTotal).toBe(0);
    expect(item.estimatedHours).toBe(0);
  });

  it('validates feature dependencies and quotation status transitions', () => {
    const itemA = {
      id: '1',
      requirementId: 'r1',
      featureName: 'User Auth',
      pricingMethod: 'FIXED' as const,
      quantity: 1,
      complexity: 'SMALL' as const,
      risk: 'LOW' as const,
      baseHours: 10,
      complexityMultiplier: 1,
      riskMultiplier: 1,
      estimatedHours: 10,
      hourlyRate: 100,
      unitPrice: 500,
      lineTotal: 500,
      optional: false,
      included: false,
      dependencies: [],
      isUnknownFeature: false,
    };
    const itemB = {
      ...itemA,
      id: '2',
      featureName: 'Wishlist',
      included: true,
      dependencies: ['User Auth'],
    };

    const violations = validateFeatureDependencies([itemA, itemB]);
    expect(violations.length).toBe(1);

    expect(() => assertValidQuotationTransition('DRAFT', 'SENT_TO_CUSTOMER')).toThrow(
      QuotationValidationError
    );
    expect(() => assertValidQuotationTransition('APPROVED', 'SENT_TO_CUSTOMER')).not.toThrow();
  });
});

describe('Feature Matching, Ranking, and Dataset Validation', () => {
  it('matches aliases and flags unknown features', () => {
    const seed = createSeedDatabase();
    const novaCatalog = seed.pricingCatalogs.find((c) => c.companyId === 'comp_nova')!.versions[0]
      .features;

    const match = matchRequirementToCatalog(
      { id: 'r1', featureName: 'Customer Sign-In', description: 'Users sign into accounts' },
      novaCatalog
    );
    expect(match.catalogFeatureName).toBe('User Authentication & Customer Accounts');
    expect(match.needsAdminAttention).toBe(false);

    const unknown = matchRequirementToCatalog(
      { id: 'r2', featureName: 'Quantum Blockchain Hologram', description: 'Sci-fi feature' },
      novaCatalog
    );
    expect(unknown.matchMethod).toBe('UNMATCHED');
    expect(unknown.needsAdminAttention).toBe(true);
  });

  it('ranks companies fairly and handles missing ratings without 0 stars', () => {
    const seed = createSeedDatabase();
    const results = rankCompanies(seed.companies, {
      query: 'I need an e-commerce website for my clothing store',
    });

    expect(results.length).toBeGreaterThan(5);
    const sparkByte = results.find((r) => r.company.id === 'comp_sparkbyte')!;
    expect(sparkByte.smoothedRating).toBeNull();
    expect(sparkByte.breakdown.ratings).toBe(12.5);
    expect(computeSmoothedRating(null, 0)).toBeNull();
  });

  it('validates CSV/Excel dataset rows for missing fields, negative prices, duplicates, and invalid dependencies', () => {
    const badRows = [
      {
        feature_id: '1',
        feature_name: '',
        pricing_method: 'INVALID_METHOD',
        fixed_price: -50,
        dependencies: 'NonExistentFeature',
      },
      {
        feature_id: '2',
        feature_name: 'Auth',
        pricing_method: 'FIXED',
        fixed_price: 500,
      },
      {
        feature_id: '3',
        feature_name: 'Auth',
        pricing_method: 'FIXED',
        fixed_price: 600,
      },
    ];

    const res = validateDatasetRows(badRows);
    expect(res.validFeatures.length).toBe(1);
    expect(res.errors.length).toBeGreaterThanOrEqual(4);
  });

  it('formats Indian Rupees (en-IN), IST dates, and validates Indian phone/PIN/GSTIN', () => {
    expect(formatCurrency(150000, 'INR')).toBe('₹1,50,000');
    expect(formatDate('2026-12-10T10:30:00.000Z')).toMatch(/\d{2}\/\d{2}\/2026/);
    expect(isValidIndianPhone('+91 98401 22310')).toBe(true);
    expect(isValidIndianPhone('12345')).toBe(false);
    expect(isValidIndianPin('600006')).toBe(true);
    expect(isValidIndianPin('012345')).toBe(false);
    expect(isValidGstinOptional('33AABCC1234F1Z5')).toBe(true);
    expect(isValidGstinOptional('INVALID')).toBe(false);
  });
});
