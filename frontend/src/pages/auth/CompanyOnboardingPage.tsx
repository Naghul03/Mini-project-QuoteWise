import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Plus, Trash2, Building2, ArrowLeft, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PricingDatasetManager } from '@/features/pricing-catalog/PricingDatasetManager';
import { INDUSTRY_STARTER_TEMPLATES, validateDatasetRows } from '@/services/pricing/datasetParser';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { toast } from '@/components/ui/Toast';
import {
  INDIAN_STATES,
  INDIAN_STATES_CITIES,
  isValidGstinOptional,
  isValidIndianPhone,
  isValidIndianPin,
} from '@/utils/indianLocations';
import type { PricingFeature, PricingRule } from '@/types/domain';
import { cn } from '@/utils/cn';

const SERVICE_CATEGORIES = [
  'E-Commerce Development',
  'Web Development',
  'Mobile Application Development',
  'Enterprise Software',
  'Business Automation',
  'AI and ML Solutions',
  'Cloud Solutions',
  'UI/UX Design',
];

const STEPS = [
  'Organization Info',
  'Service Expertise',
  'Portfolio',
  'Pricing Dataset (INR)',
  'Review & Publish',
];

export const CompanyOnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const registerCompany = useQuoteWiseStore((s) => s.registerCompany);
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Step 1: Indian Organization Info
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [website, setWebsite] = useState('https://');
  const [stateName, setStateName] = useState('Tamil Nadu');
  const [city, setCity] = useState('Chennai');
  const [pinCode, setPinCode] = useState('600006');
  const [businessAddress, setBusinessAddress] = useState('');
  const [businessType, setBusinessType] = useState('Private Limited');
  const [gstin, setGstin] = useState('');
  const [supportsRemote, setSupportsRemote] = useState(true);
  const [yearEstablished, setYearEstablished] = useState('2025');
  const [teamSize, setTeamSize] = useState('10-25');
  const [publishNow, setPublishNow] = useState(true);

  // Step 2: Services
  const [selectedServices, setSelectedServices] = useState<string[]>([
    'E-Commerce Development',
    'Web Development',
  ]);
  const [technologiesInput, setTechnologiesInput] = useState(
    'React, TypeScript, Spring Boot, MySQL, Razorpay'
  );

  // Step 3: Portfolio
  const [portfolioItems, setPortfolioItems] = useState<
    Array<{
      name: string;
      description: string;
      technologies: string;
      category: string;
      portfolioUrl: string;
      year: number;
    }>
  >([
    {
      name: '',
      description: '',
      technologies: 'React, Razorpay',
      category: 'E-Commerce Development',
      portfolioUrl: '',
      year: 2025,
    },
  ]);

  // Step 4: INR Pricing Dataset & Rules
  const starterRes = validateDatasetRows(INDUSTRY_STARTER_TEMPLATES['E-Commerce & Retail']);
  const [features, setFeatures] = useState<PricingFeature[]>(
    starterRes.validFeatures.map((f) => ({
      ...f,
      hourlyRate: f.hourlyRate ? f.hourlyRate * 20 : 1500,
      fixedPrice: f.fixedPrice ? f.fixedPrice * 20 : undefined,
    }))
  );
  const [pricingRule, setPricingRule] = useState<PricingRule>({
    id: 'draft_rule',
    companyId: 'draft',
    currency: 'INR',
    defaultHourlyRate: 1500,
    complexityMultipliers: { SMALL: 0.75, MEDIUM: 1.0, LARGE: 1.5 },
    riskMultipliers: { LOW: 1.0, MEDIUM: 1.15, HIGH: 1.3 },
    maxDiscountPercent: 12,
    taxPercent: 18,
    taxInclusive: false,
    gstRegistrationInfo: 'Optional GST',
    pricingPolicyNotes: 'Transparent INR milestone pricing.',
    showPublicPricing: true,
    updatedAt: new Date().toISOString(),
  });

  const toggleService = (srv: string) => {
    setSelectedServices((prev) =>
      prev.includes(srv) ? prev.filter((s) => s !== srv) : [...prev, srv]
    );
  };

  const canProceed = () => {
    if (step === 0) {
      if (!adminName.trim() || !adminEmail.trim() || !password.trim() || !companyName.trim()) {
        toast.error('Complete required fields', 'Admin name, email, password, and company name are required.');
        return false;
      }
      if (password.length < 6) {
        toast.error('Password too short', 'Use at least 6 characters.');
        return false;
      }
      if (!isValidIndianPhone(phoneNumber)) {
        toast.error('Invalid Indian mobile number', 'Use 10 digits starting with 6–9 (optional +91).');
        return false;
      }
      if (!isValidIndianPin(pinCode)) {
        toast.error('Invalid PIN code', 'Enter a 6-digit Indian PIN code.');
        return false;
      }
      if (!isValidGstinOptional(gstin)) {
        toast.error('Invalid GSTIN', 'Leave GSTIN blank or enter a valid 15-character GSTIN.');
        return false;
      }
    }
    if (step === 1 && selectedServices.length === 0) {
      toast.error('Select at least one service');
      return false;
    }
    if (step === 3 && features.length === 0) {
      toast.error('Add or import at least one pricing feature');
      return false;
    }
    return true;
  };

  const handlePublish = async () => {
    setSubmitting(true);
    try {
      const validPortfolio = portfolioItems
        .filter((p) => p.name.trim())
        .map((p) => ({
          name: p.name.trim(),
          description: p.description.trim() || 'Delivered client engagement.',
          technologies: p.technologies
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
          category: p.category,
          portfolioUrl: p.portfolioUrl || undefined,
          year: p.year,
        }));

      await registerCompany({
        adminName: adminName.trim(),
        adminEmail: adminEmail.trim(),
        password,
        companyName: companyName.trim(),
        tagline: tagline.trim() || `${selectedServices[0]} specialists in ${city}`,
        description:
          description.trim() ||
          `${companyName.trim()} delivers ${selectedServices.join(', ').toLowerCase()} across India.`,
        logoText: companyName
          .trim()
          .split(/\s+/)
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase(),
        businessEmail: businessEmail.trim() || adminEmail.trim(),
        phoneNumber: phoneNumber.trim() || undefined,
        website: website.trim(),
        location: `${city}, ${stateName}`,
        state: stateName,
        city,
        pinCode: pinCode.trim() || undefined,
        businessAddress: businessAddress.trim() || undefined,
        businessType,
        gstin: gstin.trim() ? gstin.trim().toUpperCase() : undefined,
        supportsRemote,
        yearEstablished: Number(yearEstablished) || 2025,
        teamSize,
        services: selectedServices.map((s) => ({
          name: s,
          category: s,
          description: `End-to-end ${s.toLowerCase()} delivery.`,
          tags: s.toLowerCase().split(/[\s/&]+/),
        })),
        technologies: technologiesInput
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        portfolio: validPortfolio,
        features,
        pricingRule: {
          currency: pricingRule.currency,
          defaultHourlyRate: pricingRule.defaultHourlyRate,
          complexityMultipliers: pricingRule.complexityMultipliers,
          riskMultipliers: pricingRule.riskMultipliers,
          maxDiscountPercent: pricingRule.maxDiscountPercent,
          taxPercent: pricingRule.taxPercent,
          taxInclusive: pricingRule.taxInclusive,
          gstRegistrationInfo: pricingRule.gstRegistrationInfo,
          pricingPolicyNotes: pricingRule.pricingPolicyNotes,
          showPublicPricing: pricingRule.showPublicPricing,
        },
        publishImmediately: publishNow,
      });

      toast.success(
        `${companyName} ${publishNow ? 'published' : 'saved as Draft'}!`,
        'Displayed as "New Company" with "No Reviews Yet" until your first verified deal review.'
      );
      navigate('/company');
    } catch (err) {
      toast.error('Company registration failed', err instanceof Error ? err.message : 'Error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] py-10 px-4 bg-[#F7F7F7]">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Badge tone="orange">Indian Company Onboarding Wizard</Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A0A0A] mt-2">
              Register Your Organization on QuoteWise AI
            </h1>
          </div>
          <span className="text-xs font-semibold text-neutral-500">
            Step {step + 1} of {STEPS.length}
          </span>
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-5 gap-2">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => idx < step && setStep(idx)}
              className={cn(
                'p-2.5 rounded-xl border text-left transition-all cursor-pointer',
                idx === step
                  ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                  : idx < step
                  ? 'bg-[#FFF3B0] text-[#0A0A0A] border-[#FFD60A]'
                  : 'bg-white text-neutral-400 border-neutral-200'
              )}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center text-[11px]">
                  {idx < step ? <Check className="w-3 h-3" /> : idx + 1}
                </span>
                <span className="hidden sm:inline truncate">{label}</span>
              </div>
            </button>
          ))}
        </div>

        {step === 0 && (
          <Card padding="lg" className="space-y-5">
            <h2 className="text-lg font-bold text-[#0A0A0A]">
              Step 1: Indian Organization & Administrator Information
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <Input
                label="Administrator Name *"
                placeholder="e.g. Suresh Natarajan"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
              />
              <Input
                label="Administrator Email *"
                type="email"
                placeholder="suresh@company.in"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
              />
              <Input
                label="Password *"
                type="password"
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Registered Business Name *"
                placeholder="e.g. Test Chennai Solutions"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
              <Input
                label="Business Email"
                type="email"
                placeholder="hello@company.in"
                value={businessEmail}
                onChange={(e) => setBusinessEmail(e.target.value)}
              />
              <Input
                label="Indian Mobile Number"
                placeholder="+91 98400 11223"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
              <Input
                label="Website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div className="grid sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  State / UT *
                </label>
                <select
                  value={stateName}
                  onChange={(e) => {
                    setStateName(e.target.value);
                    setCity(INDIAN_STATES_CITIES[e.target.value]?.[0] || '');
                  }}
                  className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  City *
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm"
                >
                  {(INDIAN_STATES_CITIES[stateName] || []).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="PIN Code"
                placeholder="600006"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
              />
              <Input
                label="Optional GSTIN"
                placeholder="33AABCC1234F1Z5"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <Input
                label="Business Address"
                placeholder="Street / Tech Park"
                value={businessAddress}
                onChange={(e) => setBusinessAddress(e.target.value)}
              />
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Business Type
                </label>
                <select
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm"
                >
                  <option>Private Limited</option>
                  <option>LLP</option>
                  <option>Proprietorship</option>
                  <option>Partnership</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Est. Year"
                  type="number"
                  value={yearEstablished}
                  onChange={(e) => setYearEstablished(e.target.value)}
                />
                <Input
                  label="Team Size"
                  value={teamSize}
                  onChange={(e) => setTeamSize(e.target.value)}
                />
              </div>
            </div>

            <Input
              label="Tagline"
              placeholder="e.g. Custom D2C storefronts & Razorpay UPI solutions"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
            />
            <Textarea
              label="Organization Description"
              rows={3}
              placeholder="Describe your engineering expertise and delivery capabilities..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={supportsRemote}
                onChange={(e) => setSupportsRemote(e.target.checked)}
                className="rounded border-neutral-300 text-[#FF6B00]"
              />
              Supports remote delivery across India
            </label>
          </Card>
        )}

        {step === 1 && (
          <Card padding="lg" className="space-y-5">
            <h2 className="text-lg font-bold text-[#0A0A0A]">
              Step 2: Service Expertise & Stack
            </h2>
            <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
              {SERVICE_CATEGORIES.map((srv) => {
                const active = selectedServices.includes(srv);
                return (
                  <button
                    key={srv}
                    type="button"
                    onClick={() => toggleService(srv)}
                    className={cn(
                      'p-3.5 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer',
                      active
                        ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                        : 'bg-white text-neutral-700 border-neutral-200 hover:border-[#FF6B00]'
                    )}
                  >
                    {srv}
                  </button>
                );
              })}
            </div>
            <Input
              label="Core Technologies (comma separated)"
              value={technologiesInput}
              onChange={(e) => setTechnologiesInput(e.target.value)}
            />
          </Card>
        )}

        {step === 2 && (
          <Card padding="lg" className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#0A0A0A]">Step 3: Portfolio Projects</h2>
                <p className="text-xs text-neutral-500">
                  Showcase representative engagements (optional for new organizations).
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                icon={<Plus className="w-4 h-4" />}
                onClick={() =>
                  setPortfolioItems((prev) => [
                    ...prev,
                    {
                      name: '',
                      description: '',
                      technologies: '',
                      category: selectedServices[0] || 'Web Development',
                      portfolioUrl: '',
                      year: 2025,
                    },
                  ])
                }
              >
                Add Project
              </Button>
            </div>
            {portfolioItems.map((item, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-neutral-600">Project #{idx + 1}</span>
                  {portfolioItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setPortfolioItems((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <Input
                    label="Project Name"
                    value={item.name}
                    onChange={(e) =>
                      setPortfolioItems((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x))
                      )
                    }
                  />
                  <Input
                    label="Technologies Used"
                    value={item.technologies}
                    onChange={(e) =>
                      setPortfolioItems((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, technologies: e.target.value } : x))
                      )
                    }
                  />
                </div>
                <Input
                  label="Project Description"
                  value={item.description}
                  onChange={(e) =>
                    setPortfolioItems((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x))
                    )
                  }
                />
              </div>
            ))}
          </Card>
        )}

        {step === 3 && (
          <PricingDatasetManager
            features={features}
            pricingRule={pricingRule}
            onChangeFeatures={setFeatures}
            onChangeRule={(updates) => setPricingRule((r) => ({ ...r, ...updates }))}
            mode="onboarding"
          />
        )}

        {step === 4 && (
          <Card padding="lg" className="space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#FF6B00] text-white flex items-center justify-center font-extrabold">
                  {companyName.slice(0, 2).toUpperCase() || <Building2 className="w-6 h-6" />}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-extrabold text-[#0A0A0A]">{companyName}</h2>
                    <Badge tone="yellow">New Company</Badge>
                    <Badge tone="neutral">No Reviews Yet</Badge>
                    <Badge tone="neutral">Unverified</Badge>
                  </div>
                  <p className="text-xs text-neutral-500">
                    {city}, {stateName} · Est. {yearEstablished} · {teamSize} team
                    {gstin ? ` · GSTIN ${gstin.toUpperCase()}` : ''}
                  </p>
                </div>
              </div>
              <Button variant="outline" size="xs" onClick={() => setStep(0)}>
                Edit Info
              </Button>
            </div>

            <label className="flex items-center gap-2.5 p-3.5 rounded-xl border border-neutral-200 bg-neutral-50 text-xs font-semibold text-[#0A0A0A] cursor-pointer">
              <input
                type="checkbox"
                checked={publishNow}
                onChange={(e) => setPublishNow(e.target.checked)}
                className="rounded border-neutral-300 text-[#FF6B00]"
              />
              Publish organization profile immediately so customers can discover it (uncheck to keep in Draft)
            </label>
          </Card>
        )}

        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            disabled={step === 0}
            icon={<ArrowLeft className="w-4 h-4" />}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            Previous
          </Button>
          {step < STEPS.length - 1 ? (
            <Button
              variant="primary"
              icon={<ArrowRight className="w-4 h-4" />}
              onClick={() => {
                if (canProceed()) setStep((s) => s + 1);
              }}
            >
              Continue
            </Button>
          ) : (
            <Button variant="primary" size="lg" loading={submitting} onClick={handlePublish}>
              {publishNow ? 'Publish Company & Activate Catalog' : 'Save Draft & Open Portal'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
