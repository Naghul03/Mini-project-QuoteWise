import * as XLSX from 'xlsx';
import type {
  ComplexityLevel,
  DatasetValidationError,
  PricingFeature,
  PricingMethod,
  RiskLevel,
} from '@/types/domain';
import { generateId } from '@/utils/format';

export interface ParsedDatasetResult {
  validFeatures: PricingFeature[];
  errors: DatasetValidationError[];
  totalRows: number;
  rawRows: Array<Record<string, unknown>>;
}

const SUPPORTED_METHODS: PricingMethod[] = ['FIXED', 'HOURLY', 'FEATURE_BASED'];

function parseList(val: unknown): string[] {
  if (!val) return [];
  return String(val)
    .split(/[;|,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseComplexityList(val: unknown): ComplexityLevel[] {
  const items = parseList(val).map((s) => s.toUpperCase());
  const valid = items.filter((i): i is ComplexityLevel =>
    ['SMALL', 'MEDIUM', 'LARGE'].includes(i)
  );
  return valid.length > 0 ? valid : ['SMALL', 'MEDIUM', 'LARGE'];
}

function parseRiskList(val: unknown): RiskLevel[] {
  const items = parseList(val).map((s) => s.toUpperCase());
  const valid = items.filter((i): i is RiskLevel => ['LOW', 'MEDIUM', 'HIGH'].includes(i));
  return valid.length > 0 ? valid : ['LOW', 'MEDIUM', 'HIGH'];
}

export function validateDatasetRows(rows: Array<Record<string, unknown>>): ParsedDatasetResult {
  const validFeatures: PricingFeature[] = [];
  const errors: DatasetValidationError[] = [];
  const seenNames = new Set<string>();

  // Pass 1: collect all declared feature names for dependency verification
  const allNames = new Set<string>();
  for (const row of rows) {
    const name = String(row.feature_name || row.featureName || row.name || '').trim();
    if (name) allNames.add(name.toLowerCase());
  }

  rows.forEach((row, index) => {
    const rowNumber = index + 2; // 1-indexed header + row
    const featureCode = String(
      row.feature_id || row.featureCode || row.id || `FEAT-${100 + index}`
    ).trim();
    const name = String(row.feature_name || row.featureName || row.name || '').trim();
    const category = String(row.category || row.feature_category || 'General').trim();
    const description = String(row.description || row.feature_description || '').trim();
    const rawMethod = String(row.pricing_method || row.pricingMethod || '')
      .trim()
      .toUpperCase()
      .replace(/[\s-]+/g, '_');

    let rowHasError = false;

    if (!name) {
      errors.push({
        rowNumber,
        field: 'feature_name',
        message: 'Feature name is required.',
      });
      rowHasError = true;
    } else if (seenNames.has(name.toLowerCase())) {
      errors.push({
        rowNumber,
        field: 'feature_name',
        message: `Duplicate feature name "${name}".`,
        rawValue: name,
      });
      rowHasError = true;
    } else {
      seenNames.add(name.toLowerCase());
    }

    if (!SUPPORTED_METHODS.includes(rawMethod as PricingMethod)) {
      errors.push({
        rowNumber,
        field: 'pricing_method',
        message: `Unsupported pricing method "${rawMethod || '(empty)'}". Use FIXED, HOURLY, or FEATURE_BASED.`,
        rawValue: rawMethod,
      });
      rowHasError = true;
    }

    const pricingMethod = (SUPPORTED_METHODS.includes(rawMethod as PricingMethod)
      ? rawMethod
      : 'FEATURE_BASED') as PricingMethod;

    const fixedPriceRaw = row.fixed_price ?? row.fixedPrice;
    const baseHoursRaw = row.base_hours ?? row.baseHours;
    const hourlyRateRaw = row.hourly_rate ?? row.hourlyRate;

    const fixedPrice =
      fixedPriceRaw !== undefined && fixedPriceRaw !== '' ? Number(fixedPriceRaw) : undefined;
    const baseHours =
      baseHoursRaw !== undefined && baseHoursRaw !== '' ? Number(baseHoursRaw) : undefined;
    const hourlyRate =
      hourlyRateRaw !== undefined && hourlyRateRaw !== '' ? Number(hourlyRateRaw) : undefined;

    if (fixedPrice !== undefined && (Number.isNaN(fixedPrice) || fixedPrice < 0)) {
      errors.push({
        rowNumber,
        field: 'fixed_price',
        message: 'Fixed price must be a non-negative number.',
        rawValue: String(fixedPriceRaw),
      });
      rowHasError = true;
    }

    if (baseHours !== undefined && (Number.isNaN(baseHours) || baseHours < 0)) {
      errors.push({
        rowNumber,
        field: 'base_hours',
        message: 'Base hours must be a non-negative number.',
        rawValue: String(baseHoursRaw),
      });
      rowHasError = true;
    }

    if (hourlyRate !== undefined && (Number.isNaN(hourlyRate) || hourlyRate < 0)) {
      errors.push({
        rowNumber,
        field: 'hourly_rate',
        message: 'Hourly rate must be a non-negative number.',
        rawValue: String(hourlyRateRaw),
      });
      rowHasError = true;
    }

    if (pricingMethod === 'FIXED' && (fixedPrice === undefined || Number.isNaN(fixedPrice))) {
      errors.push({
        rowNumber,
        field: 'fixed_price',
        message: 'FIXED pricing method requires a valid fixed_price.',
      });
      rowHasError = true;
    }

    if (
      (pricingMethod === 'HOURLY' || pricingMethod === 'FEATURE_BASED') &&
      (baseHours === undefined || Number.isNaN(baseHours))
    ) {
      errors.push({
        rowNumber,
        field: 'base_hours',
        message: `${pricingMethod} pricing method requires valid base_hours.`,
      });
      rowHasError = true;
    }

    const dependencies = parseList(row.dependencies);
    for (const dep of dependencies) {
      if (dep.toLowerCase() === name.toLowerCase()) {
        errors.push({
          rowNumber,
          field: 'dependencies',
          message: `Feature "${name}" cannot depend on itself.`,
          rawValue: dep,
        });
        rowHasError = true;
      } else if (!allNames.has(dep.toLowerCase())) {
        errors.push({
          rowNumber,
          field: 'dependencies',
          message: `Dependency "${dep}" was not found in this dataset.`,
          rawValue: dep,
        });
        rowHasError = true;
      }
    }

    if (!rowHasError) {
      validFeatures.push({
        id: generateId('pf'),
        featureCode,
        name,
        category,
        description: description || `${name} module`,
        keywords: parseList(row.keywords),
        aliases: parseList(row.aliases),
        pricingMethod,
        fixedPrice,
        baseHours,
        hourlyRate,
        supportedComplexities: parseComplexityList(row.supported_complexities),
        supportedRisks: parseRiskList(row.supported_risks),
        dependencies,
        required: String(row.required ?? 'true').toLowerCase() !== 'false',
        active: String(row.active ?? 'true').toLowerCase() !== 'false',
      });
    }
  });

  return {
    validFeatures,
    errors,
    totalRows: rows.length,
    rawRows: rows,
  };
}

export async function parsePricingFile(file: File): Promise<ParsedDatasetResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });
  return validateDatasetRows(rows);
}

export const SAMPLE_TEMPLATE_ROWS = [
  {
    feature_id: 'FEAT-001',
    feature_name: 'User Authentication & Customer Accounts',
    category: 'Security & Auth',
    description: 'Sign up, login, password reset, and JWT session handling',
    keywords: 'login;sign in;auth;register;account',
    aliases: 'User Login;Customer Sign-In;Authentication',
    pricing_method: 'FEATURE_BASED',
    fixed_price: '',
    base_hours: 18,
    hourly_rate: 1500,
    supported_complexities: 'SMALL;MEDIUM;LARGE',
    supported_risks: 'LOW;MEDIUM;HIGH',
    dependencies: '',
    required: 'true',
    active: 'true',
  },
  {
    feature_id: 'FEAT-002',
    feature_name: 'Product Catalog & Variant Filtering',
    category: 'E-Commerce Core',
    description: 'Searchable catalog with size/color variants and category facets',
    keywords: 'catalog;products;clothing;variants;filter;search',
    aliases: 'Product Listing;Storefront Catalog',
    pricing_method: 'FEATURE_BASED',
    fixed_price: '',
    base_hours: 28,
    hourly_rate: 1500,
    supported_complexities: 'SMALL;MEDIUM;LARGE',
    supported_risks: 'LOW;MEDIUM;HIGH',
    dependencies: '',
    required: 'true',
    active: 'true',
  },
  {
    feature_id: 'FEAT-003',
    feature_name: 'Payment Gateway Integration',
    category: 'Payments',
    description: 'Razorpay UPI, Cards & Netbanking checkout, webhooks, and refund handling',
    keywords: 'payment;razorpay;upi;checkout;card;netbanking',
    aliases: 'Online Payments;Checkout Gateway',
    pricing_method: 'FIXED',
    fixed_price: 45000,
    base_hours: 20,
    hourly_rate: '',
    supported_complexities: 'MEDIUM;LARGE',
    supported_risks: 'MEDIUM;HIGH',
    dependencies: 'User Authentication & Customer Accounts',
    required: 'true',
    active: 'true',
  },
  {
    feature_id: 'FEAT-004',
    feature_name: 'Wishlist & Saved Items',
    category: 'Engagement',
    description: 'Allow shoppers to save products for later purchase',
    keywords: 'wishlist;favorites;saved items',
    aliases: 'Saved Products',
    pricing_method: 'HOURLY',
    fixed_price: '',
    base_hours: 10,
    hourly_rate: 1400,
    supported_complexities: 'SMALL;MEDIUM',
    supported_risks: 'LOW',
    dependencies: 'User Authentication & Customer Accounts',
    required: 'false',
    active: 'true',
  },
];

export function downloadSamplePricingTemplate(format: 'csv' | 'xlsx' = 'xlsx'): void {
  const worksheet = XLSX.utils.json_to_sheet(SAMPLE_TEMPLATE_ROWS);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'PricingCatalog');
  if (format === 'csv') {
    XLSX.writeFile(workbook, 'quotewise-pricing-template.csv', { bookType: 'csv' });
  } else {
    XLSX.writeFile(workbook, 'quotewise-pricing-template.xlsx');
  }
}

export const INDUSTRY_STARTER_TEMPLATES: Record<
  string,
  Array<Record<string, unknown>>
> = {
  'E-Commerce & Retail': SAMPLE_TEMPLATE_ROWS.concat([
    {
      feature_id: 'FEAT-005',
      feature_name: 'Shopping Cart & Checkout Flow',
      category: 'E-Commerce Core',
      description: 'Cart state, shipping rules, promo codes, and order confirmation',
      keywords: 'cart;checkout;basket;order',
      aliases: 'Checkout System',
      pricing_method: 'FEATURE_BASED',
      fixed_price: '',
      base_hours: 24,
      hourly_rate: 1500,
      supported_complexities: 'SMALL;MEDIUM;LARGE',
      supported_risks: 'LOW;MEDIUM;HIGH',
      dependencies: 'Product Catalog & Variant Filtering',
      required: 'true',
      active: 'true',
    },
    {
      feature_id: 'FEAT-006',
      feature_name: 'Admin Order & Inventory Dashboard',
      category: 'Operations',
      description: 'Back-office SKU management, fulfillment status, and returns',
      keywords: 'admin;dashboard;inventory;orders',
      aliases: 'Merchant Admin Panel',
      pricing_method: 'FEATURE_BASED',
      fixed_price: '',
      base_hours: 34,
      hourly_rate: 1600,
      supported_complexities: 'MEDIUM;LARGE',
      supported_risks: 'LOW;MEDIUM',
      dependencies: 'Product Catalog & Variant Filtering',
      required: 'true',
      active: 'true',
    },
  ]),
  'Healthcare & Clinic Systems': [
    {
      feature_id: 'HC-001',
      feature_name: 'Role-Based Access Control',
      category: 'Security',
      description: 'Access separation for doctors, nurses, billing, and admins',
      keywords: 'role;rbac;staff;security;login',
      aliases: 'Staff Permissions',
      pricing_method: 'FEATURE_BASED',
      fixed_price: '',
      base_hours: 22,
      hourly_rate: 2000,
      supported_complexities: 'MEDIUM;LARGE',
      supported_risks: 'MEDIUM;HIGH',
      dependencies: '',
      required: 'true',
      active: 'true',
    },
    {
      feature_id: 'HC-002',
      feature_name: 'Patient Registration & Electronic Medical Records',
      category: 'Clinical Core',
      description: 'Patient demographics, clinical history, and visit chart management',
      keywords: 'patient;emr;ehr;records;medical',
      aliases: 'Patient EMR',
      pricing_method: 'FEATURE_BASED',
      fixed_price: '',
      base_hours: 48,
      hourly_rate: 2000,
      supported_complexities: 'MEDIUM;LARGE',
      supported_risks: 'HIGH',
      dependencies: 'Role-Based Access Control',
      required: 'true',
      active: 'true',
    },
    {
      feature_id: 'HC-003',
      feature_name: 'Doctor Scheduling & Appointment Booking',
      category: 'Scheduling',
      description: 'Slot conflict checking, triage queues, and SMS reminders',
      keywords: 'appointment;doctor;schedule;booking',
      aliases: 'Appointment Engine',
      pricing_method: 'FIXED',
      fixed_price: 75000,
      base_hours: 28,
      hourly_rate: '',
      supported_complexities: 'SMALL;MEDIUM',
      supported_risks: 'MEDIUM',
      dependencies: '',
      required: 'true',
      active: 'true',
    },
  ],
  'Mobile & Restaurant Apps': [
    {
      feature_id: 'MOB-001',
      feature_name: 'Mobile Authentication & OTP / Biometrics',
      category: 'Mobile Security',
      description: 'Phone OTP onboarding and biometric app unlock',
      keywords: 'mobile;otp;biometric;login;auth',
      aliases: 'Mobile Login',
      pricing_method: 'FEATURE_BASED',
      fixed_price: '',
      base_hours: 20,
      hourly_rate: 1600,
      supported_complexities: 'SMALL;MEDIUM',
      supported_risks: 'MEDIUM',
      dependencies: '',
      required: 'true',
      active: 'true',
    },
    {
      feature_id: 'MOB-002',
      feature_name: 'Digital Menu & Add-on Modifiers',
      category: 'Restaurant',
      description: 'Categorized dishes, combo builders, and dietary tags',
      keywords: 'menu;food;restaurant;dishes;modifiers',
      aliases: 'Food Menu',
      pricing_method: 'FIXED',
      fixed_price: 30000,
      base_hours: 14,
      hourly_rate: '',
      supported_complexities: 'SMALL;MEDIUM',
      supported_risks: 'LOW',
      dependencies: '',
      required: 'true',
      active: 'true',
    },
    {
      feature_id: 'MOB-003',
      feature_name: 'Push Notifications (FCM / APNs)',
      category: 'Engagement',
      description: 'Real-time order updates and promotional pushes',
      keywords: 'push;notification;fcm;alerts',
      aliases: 'Mobile Push Alerts',
      pricing_method: 'HOURLY',
      fixed_price: '',
      base_hours: 12,
      hourly_rate: 1500,
      supported_complexities: 'SMALL',
      supported_risks: 'LOW',
      dependencies: '',
      required: 'false',
      active: 'true',
    },
  ],
};
