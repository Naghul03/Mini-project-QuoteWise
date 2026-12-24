import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Scale,
  MessageSquare,
  Calculator,
  Building2,
  Layers,
  ChevronDown,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { RatingStars } from '@/components/ui/RatingStars';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { formatCurrency } from '@/utils/format';
import { t } from '@/i18n/translations';

const CATEGORIES = [
  { name: 'E-Commerce Development', count: '140+ features', tag: 'Storefronts & Checkout' },
  { name: 'Mobile Application Development', count: 'iOS & Android', tag: 'React Native & Flutter' },
  { name: 'Enterprise Software', count: 'EMR & ERP', tag: 'High-compliance Systems' },
  { name: 'Business Automation', count: 'Workflows & APIs', tag: 'Approvals & Sync' },
  { name: 'AI and ML Solutions', count: 'Applied Pipelines', tag: 'Classification & Search' },
  { name: 'Cloud Solutions', count: 'AWS & Kubernetes', tag: 'DevOps & VPC' },
  { name: 'UI/UX Design', count: 'Design Systems', tag: 'Prototypes & Audits' },
  { name: 'Web Development', count: 'React & Spring Boot', tag: 'Modern Portals' },
];

const FAQS = [
  {
    q: 'Does QuoteWise AI invent or guess project prices?',
    a: 'Never. The AI assistant only extracts structured requirements, identifies gaps, and suggests classifications. Every rupee amount is calculated deterministically by the selected company’s own pricing rules and approved by a human Company Administrator.',
  },
  {
    q: 'How are newly registered companies treated in search rankings?',
    a: 'New organizations without verified reviews are labeled "New Company" and "No Reviews Yet" instead of receiving zero stars. Our ranking engine uses a neutral prior and gives them fair visibility in a dedicated New Companies spotlight.',
  },
  {
    q: 'Can companies see each other’s pricing catalogs or quotes?',
    a: 'No. Tenant isolation ensures every organization manages its own private pricing datasets, conversations, and quotations. Customers can compare quotations side-by-side in their private portal.',
  },
  {
    q: 'Is this prototype connected to a live database or external AI API?',
    a: 'In this phase, QuoteWise AI runs with simulated AI (AI_MODE=mock), local browser persistence, and a decoupled Spring Boot backend architecture ready for PostgreSQL and Gemini/OpenAI integration.',
  },
];

export const LandingPage: React.FC = () => {
  const [previewTab, setPreviewTab] = useState<'chat' | 'discovery' | 'quote'>('chat');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const { companies, locale } = useQuoteWiseStore();

  const featured = companies
    .filter((c) => c.verificationStatus === 'VERIFIED' && !c.isNewCompany)
    .slice(0, 4);

  return (
    <div className="bg-white">
      {/* Dark Hero Section */}
      <section className="bg-[#0A0A0A] text-white relative overflow-hidden border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#151515] border border-white/15 text-xs font-semibold text-[#FFD60A]">
              <Zap className="w-3.5 h-3.5 text-[#FF6B00]" />
              Service Marketplace & Rule-Based Quotation Engine
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight leading-[1.08] text-white">
              {locale === 'en' ? (
                <>
                  Your ideas. The right company.{' '}
                  <span className="text-[#FF6B00]">The right quote.</span>
                </>
              ) : (
                t(locale, 'heroTitle')
              )}
            </h1>

            <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-xl">
              {t(locale, 'heroSubtitle')}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link to="/explore">
                <Button size="lg" variant="primary" icon={<ArrowRight className="w-4 h-4" />}>
                  {t(locale, 'findCompany')}
                </Button>
              </Link>
              <Link to="/register/company">
                <Button
                  size="lg"
                  variant="outline"
                  className="bg-[#151515] text-white border-white/20 hover:bg-white/10 hover:border-white/40"
                >
                  {t(locale, 'registerCompany')}
                </Button>
              </Link>
            </div>

            <div className="pt-4 grid grid-cols-3 gap-4 border-t border-white/10 max-w-lg">
              <div>
                <p className="text-xl font-extrabold text-white">{companies.length}+</p>
                <p className="text-xs text-neutral-400">Service Organizations</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-[#FFD60A]">100%</p>
                <p className="text-xs text-neutral-400">Admin-Approved Quotes</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-[#FF6B00]">3-Way</p>
                <p className="text-xs text-neutral-400">Customer · Team · AI</p>
              </div>
            </div>
          </motion.div>

          {/* Interactive Product Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="rounded-2xl bg-[#151515] border border-white/15 shadow-2xl overflow-hidden">
              <div className="px-4 py-3 bg-[#0A0A0A] border-b border-white/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FFD60A]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                </div>
                <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl">
                  {(
                    [
                      { id: 'chat', label: '3-Way AI Chat' },
                      { id: 'discovery', label: 'Ranked Match' },
                      { id: 'quote', label: 'Rule-Based Quote' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPreviewTab(tab.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        previewTab === tab.id
                          ? 'bg-[#FF6B00] text-white'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-5 min-h-[320px] flex flex-col justify-between">
                {previewTab === 'chat' && (
                  <div className="space-y-3.5 text-xs">
                    <div className="flex justify-end">
                      <div className="bg-[#FF6B00] text-white px-3.5 py-2.5 rounded-2xl rounded-br-sm max-w-[85%]">
                        <p className="font-semibold text-[11px] opacity-80 mb-0.5">Customer · Ananya (Chennai)</p>
                        I need an e-commerce website for my clothing store with Razorpay UPI checkout and size filters.
                      </div>
                    </div>
                    <div className="bg-[#0A0A0A] border border-[#FFD60A]/40 px-3.5 py-3 rounded-2xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#FFD60A]">
                          <Sparkles className="w-3.5 h-3.5" /> QuoteWise AI (Simulated)
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-neutral-300">
                          Completeness: 90%
                        </span>
                      </div>
                      <p className="text-neutral-300 leading-relaxed">
                        Extracted 4 core requirements. Suggested optional add-on: <strong>Wishlist & Saved Items</strong>.
                        Missing detail: Preferred shipping partner (Shiprocket / Delhivery).
                      </p>
                    </div>
                    <div className="bg-white/10 px-3.5 py-2.5 rounded-2xl rounded-bl-sm max-w-[85%] text-neutral-200">
                      <p className="font-semibold text-[11px] text-[#FF6B00] mb-0.5">
                        Coromandel Commerce Tech · Chennai
                      </p>
                      Catalog features matched! Sending approved quotation QW-2026-2041 for review.
                    </div>
                  </div>
                )}

                {previewTab === 'discovery' && (
                  <div className="space-y-3">
                    <div className="px-3 py-2 rounded-xl bg-[#0A0A0A] border border-white/10 text-xs text-neutral-300">
                      Query: <span className="text-white font-semibold">“e-commerce website for my clothing business”</span>
                    </div>
                    {[
                      { name: 'Coromandel Commerce Tech (Chennai)', score: '94.2', rate: '4.8★ (3)', badge: 'Verified' },
                      { name: 'IndusCommerce Labs (Bengaluru)', score: '91.6', rate: '4.9★ (2)', badge: 'Verified' },
                      { name: 'Vaigai Spark Studio (Madurai)', score: '78.5', rate: 'No Reviews Yet', badge: 'New Company' },
                    ].map((row) => (
                      <div
                        key={row.name}
                        className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10"
                      >
                        <div>
                          <p className="text-sm font-bold text-white">{row.name}</p>
                          <p className="text-xs text-neutral-400">
                            {row.rate} · {row.badge}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#FFD60A] text-[#0A0A0A]">
                            {row.score}% Match
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {previewTab === 'quote' && (
                  <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                      <div>
                        <p className="text-white font-bold text-sm">QW-2026-2041 · v1</p>
                        <p className="text-neutral-400">Calculated from Coromandel INR Pricing Dataset</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
                        Admin Approved
                      </span>
                    </div>
                    <div className="space-y-2 text-neutral-300">
                      <div className="flex justify-between">
                        <span>Product Catalog & Variant Filtering (28h × ₹1,600)</span>
                        <span className="font-semibold text-white">₹44,800</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Shopping Cart & Checkout (24h × 1.15 Risk × ₹1,600)</span>
                        <span className="font-semibold text-white">₹44,160</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Razorpay UPI Payment Gateway (Fixed)</span>
                        <span className="font-semibold text-white">₹35,200</span>
                      </div>
                    </div>
                    <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-sm font-extrabold">
                      <span className="text-[#FFD60A]">Total (after 5% discount + 18% GST)</span>
                      <span className="text-white">₹2,15,232</span>
                    </div>
                  </div>
                )}

                <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-neutral-400">
                  <span>AI understands · Rules calculate · Admins approve</span>
                  <Link to="/login" className="text-[#FFD60A] font-semibold hover:underline">
                    Try Live Demo →
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Popular Service Categories */}
      <section className="py-16 bg-[#F7F7F7] border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <Badge tone="orange">Service Categories</Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A0A0A] mt-2">
                Explore Specialized Engineering Teams
              </h2>
            </div>
            <Link to="/explore" className="text-sm font-semibold text-[#FF6B00] hover:underline">
              Browse all organizations →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CATEGORIES.map((cat) => (
              <Link key={cat.name} to={`/explore?category=${encodeURIComponent(cat.name)}`}>
                <Card hoverable padding="sm" className="h-full">
                  <p className="text-xs font-semibold text-[#FF6B00]">{cat.tag}</p>
                  <h3 className="text-sm font-bold text-[#0A0A0A] mt-1">{cat.name}</h3>
                  <p className="text-xs text-neutral-500 mt-2">{cat.count}</p>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Companies */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Badge tone="yellow">Featured Organizations</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A0A0A] mt-2">
              Verified Service Providers Ready to Quote
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {featured.map((company) => (
              <Card key={company.id} hoverable className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-extrabold text-sm"
                      style={{ backgroundColor: company.logoColor }}
                    >
                      {company.logoText}
                    </div>
                    <Badge tone="success">Verified</Badge>
                  </div>
                  <h3 className="font-bold text-base text-[#0A0A0A]">{company.name}</h3>
                  <p className="text-xs text-neutral-500 mt-1 line-clamp-2">{company.tagline}</p>
                  <div className="mt-3">
                    <RatingStars rating={company.averageRating} reviewCount={company.reviewCount} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {company.technologies.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-700 font-medium"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-5 pt-4 border-t border-neutral-100 flex items-center justify-between">
                  <span className="text-xs text-neutral-500">
                    From {formatCurrency(company.minProjectBudget)}
                  </span>
                  <Link
                    to={`/companies/${company.id}`}
                    className="text-xs font-bold text-[#FF6B00] hover:underline"
                  >
                    View Profile →
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How QuoteWise AI Works */}
      <section id="how-it-works" className="py-16 bg-[#0A0A0A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <Badge tone="yellow">Workflow</Badge>
            <h2 className="text-3xl font-extrabold mt-3">
              How QuoteWise AI Bridges Ideas and Accurate Budgets
            </h2>
            <p className="text-sm text-neutral-400 mt-2">
              A disciplined four-party workflow ensuring clarity before code is ever written.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Natural-Language Discovery',
                desc: 'Describe your project in plain English. Weighted ranking surfaces established & new organizations fairly.',
                icon: MessageSquare,
              },
              {
                step: '02',
                title: 'AI Requirement Intelligence',
                desc: 'Simulated AI extracts features, spots missing details, scores completeness, and suggests optional add-ons.',
                icon: Sparkles,
              },
              {
                step: '03',
                title: 'Company Rule Calculation',
                desc: 'Confirmed features match the company’s private CSV/Excel catalog. Deterministic formulas compute effort and price.',
                icon: Calculator,
              },
              {
                step: '04',
                title: 'Human Approval & Negotiation',
                desc: 'Company Admins audit and approve every quote. Customers compare offers side-by-side or negotiate scope.',
                icon: ShieldCheck,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="p-6 rounded-2xl bg-[#151515] border border-white/10 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#FFD60A]">{item.step}</span>
                    <Icon className="w-5 h-5 text-[#FF6B00]" />
                  </div>
                  <h3 className="text-base font-bold text-white">{item.title}</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Customer & Company Benefits + Features */}
      <section id="features" className="py-16 bg-[#F7F7F7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-8">
          <Card className="space-y-4">
            <Badge tone="orange">For Customers</Badge>
            <h3 className="text-2xl font-extrabold text-[#0A0A0A]">
              Clarity Before You Commit
            </h3>
            <ul className="space-y-3 text-sm text-neutral-700">
              {[
                'Reusable project requirement profiles sent independently to multiple companies',
                'Checklist-driven completeness analyzer prevents vague scopes and hidden surprises',
                'Side-by-side quotation comparison highlighting scope, timeline, and warranty differences',
                'Interactive scope negotiation & verified reviews unlocked after deal completion',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card id="for-companies" dark className="space-y-4">
            <Badge tone="yellow">For Service Companies</Badge>
            <h3 className="text-2xl font-extrabold text-white">
              Your Pricing Rules. Protected & Audit-Ready.
            </h3>
            <ul className="space-y-3 text-sm text-neutral-300">
              {[
                'Upload CSV or Excel pricing datasets with row-level validation & version history',
                'Configure private hourly rates, complexity/risk multipliers, taxes, and discount caps',
                'Human-in-the-loop approval gate ensures no unapproved quote reaches a customer',
                'Analytics tracking conversion rates, negotiation revisions, and AI correction feedback',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <Building2 className="w-4 h-4 text-[#FFD60A] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <Link to="/register/company">
                <Button variant="primary" size="md">
                  Onboard Your Organization
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>

      {/* AI + Transparent Quotation + Comparison Highlights */}
      <section className="py-16 bg-white border-y border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-6">
          <Card>
            <Layers className="w-6 h-6 text-[#FF6B00] mb-3" />
            <h3 className="font-bold text-lg text-[#0A0A0A]">AI Requirement Intelligence</h3>
            <p className="text-sm text-neutral-600 mt-2 leading-relaxed">
              Extracts structured features, classifies complexity & risk, flags missing constraints, and collects human-correction feedback for future ML pipelines.
            </p>
          </Card>
          <Card>
            <Calculator className="w-6 h-6 text-[#FF6B00] mb-3" />
            <h3 className="font-bold text-lg text-[#0A0A0A]">Transparent Quotation Engine</h3>
            <p className="text-sm text-neutral-600 mt-2 leading-relaxed">
              Supports Fixed, Hourly, and Feature-Based formulas (`Base Hours × Complexity × Risk × Rate`) with immutable rule snapshots per quotation version.
            </p>
          </Card>
          <Card>
            <Scale className="w-6 h-6 text-[#FF6B00] mb-3" />
            <h3 className="font-bold text-lg text-[#0A0A0A]">Multi-Company Comparison</h3>
            <p className="text-sm text-neutral-600 mt-2 leading-relaxed">
              Compare independent offers on confirmed features, exclusions, delivery timelines, and verified ratings—never reducing value to price alone.
            </p>
          </Card>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-[#F7F7F7]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <Badge tone="dark">FAQ</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A0A0A] mt-2">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white rounded-2xl border border-neutral-200 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm text-[#0A0A0A] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#FF6B00]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-neutral-600 leading-relaxed border-t border-neutral-100 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
