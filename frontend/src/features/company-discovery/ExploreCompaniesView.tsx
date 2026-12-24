import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  Sparkles,
  Bookmark,
  MessageSquare,
  SlidersHorizontal,
  CheckCircle2,
  MapPin,
  ArrowUpRight,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { RatingStars } from '@/components/ui/RatingStars';
import { EmptyState } from '@/components/ui/EmptyState';
import { rankCompanies } from '@/services/ranking/companyRankingService';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { formatCurrency } from '@/utils/format';
import { INDIAN_STATES, ALL_INDIAN_CITIES } from '@/utils/indianLocations';
import { toast } from '@/components/ui/Toast';
import type { AvailabilityStatus, CompanyRankingResult } from '@/types/domain';

const SAMPLE_QUERIES = [
  'I need an e-commerce website for my clothing business.',
  'I need a billing system for my supermarket.',
  'I want to develop a restaurant ordering application.',
  'I need an ERP solution for my manufacturing company.',
  'I want a hospital management system.',
];

export const ExploreCompaniesView: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    companies,
    projects,
    savedCompanyIdsByUser,
    hideDemo,
    setHideDemo,
    getCurrentUser,
    toggleSaveCompany,
    sendProjectInquiries,
  } = useQuoteWiseStore();

  const currentUser = getCurrentUser();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'ALL');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [cityFilter, setCityFilter] = useState('ALL');
  const [minRating, setMinRating] = useState<number>(0);
  const [availability, setAvailability] = useState<'ALL' | AvailabilityStatus>('ALL');
  const [verificationFilter, setVerificationFilter] = useState('ALL');
  const [techFilter, setTechFilter] = useState('');
  const [budgetMaxFilter, setBudgetMaxFilter] = useState<string>('');
  const [onlyNew, setOnlyNew] = useState(false);
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'relevance' | 'rating' | 'experience' | 'budget'>('relevance');

  const ranked = useMemo(() => {
    const budgetNum = budgetMaxFilter ? Number(budgetMaxFilter) : undefined;
    const base = rankCompanies(companies, {
      query,
      serviceCategory: category,
      budgetMax: budgetNum,
    });

    const filtered = base.filter((res) => {
      const c = res.company;
      if (c.profileStatus && c.profileStatus !== 'PUBLISHED') return false;
      if (hideDemo && c.isDemo) return false;
      if (onlyNew && !c.isNewCompany) return false;
      if (remoteOnly && c.supportsRemote === false) return false;
      if (stateFilter !== 'ALL' && c.state !== stateFilter) return false;
      if (cityFilter !== 'ALL' && c.city !== cityFilter) return false;
      if (verificationFilter !== 'ALL' && c.verificationStatus !== verificationFilter) return false;
      if (minRating > 0 && (c.averageRating === null || c.averageRating < minRating)) return false;
      if (availability !== 'ALL' && c.availability !== availability) return false;
      if (
        techFilter.trim() &&
        !c.technologies.some((t) => t.toLowerCase().includes(techFilter.trim().toLowerCase()))
      ) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'rating') return (b.company.averageRating ?? 0) - (a.company.averageRating ?? 0);
      if (sortBy === 'experience') return b.breakdown.experience - a.breakdown.experience;
      if (sortBy === 'budget') return b.breakdown.budget - a.breakdown.budget;
      return b.totalScore - a.totalScore;
    });
  }, [
    companies,
    query,
    category,
    stateFilter,
    cityFilter,
    minRating,
    availability,
    verificationFilter,
    techFilter,
    budgetMaxFilter,
    onlyNew,
    remoteOnly,
    hideDemo,
    sortBy,
  ]);

  const establishedResults = ranked.filter((r) => !r.company.isNewCompany);
  const newCompanyResults = ranked.filter((r) => r.company.isNewCompany);

  const savedSet = new Set(
    currentUser ? savedCompanyIdsByUser[currentUser.id] || [] : []
  );

  const handleStartConversation = async (companyId: string, companyName: string) => {
    if (!currentUser) {
      toast.info('Please sign in first', 'Sign in as a Customer to start a conversation.');
      navigate('/login');
      return;
    }
    if (currentUser.role !== 'CUSTOMER') {
      toast.warning('Customer account needed', 'Switch to a Customer account to send an inquiry.');
      return;
    }
    const myProjects = projects.filter((p) => p.customerId === currentUser.id);
    if (myProjects.length === 0) {
      navigate(`/customer/projects?new=1&companyId=${companyId}`);
      return;
    }
    const convs = await sendProjectInquiries(myProjects[0].id, [companyId]);
    toast.success(`Inquiry sent to ${companyName}`, `Project: ${myProjects[0].title}`);
    if (convs[0]) navigate(`/customer/conversations?id=${convs[0].id}`);
  };

  const renderCompanyCard = (res: CompanyRankingResult) => {
    const { company, totalScore, breakdown, matchExplanation } = res;
    const isSaved = savedSet.has(company.id);

    return (
      <Card key={company.id} hoverable className="flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shrink-0"
                style={{ backgroundColor: company.logoColor }}
              >
                {company.logoText}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-bold text-base text-[#0A0A0A] truncate">
                    {company.name}
                  </h3>
                  {company.verificationStatus === 'VERIFIED' && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-neutral-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3" /> {company.location} · {company.availability}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="inline-block px-2.5 py-1 rounded-full bg-[#FFF3B0] border border-[#FFD60A] text-xs font-extrabold text-[#0A0A0A]">
                {totalScore}% Match
              </span>
            </div>
          </div>

          <p className="text-xs text-neutral-600 mt-3 line-clamp-2 leading-relaxed">
            {company.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {company.isNewCompany && <Badge tone="yellow">New Company</Badge>}
            {company.isDemo && <Badge tone="neutral">Demo Sample</Badge>}
            {company.verificationStatus === 'UNVERIFIED' && <Badge tone="neutral">Unverified</Badge>}
            <RatingStars rating={company.averageRating} reviewCount={company.reviewCount} />
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {company.services.slice(0, 2).map((s) => (
              <Badge key={s.id} tone="orange">
                {s.category}
              </Badge>
            ))}
            {company.technologies.slice(0, 3).map((t) => (
              <span
                key={t}
                className="text-[11px] px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-700 font-medium"
              >
                {t}
              </span>
            ))}
          </div>

          <div className="mt-3 p-2.5 rounded-xl bg-neutral-50 border border-neutral-100 text-[11px] text-neutral-600">
            <p className="font-semibold text-[#0A0A0A]">{matchExplanation}</p>
            <p className="mt-0.5 text-neutral-500">
              Rel {breakdown.relevance}/45 · Rat {breakdown.ratings}/25 · Exp {breakdown.experience}/15 · Avail {breakdown.availability}/10 · Bud {breakdown.budget}/5
            </p>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-neutral-600">
            {formatCurrency(company.minProjectBudget, 'INR')}–{formatCurrency(company.maxProjectBudget, 'INR')}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              size="xs"
              variant={isSaved ? 'yellow' : 'outline'}
              icon={<Bookmark className="w-3.5 h-3.5" />}
              onClick={() => {
                if (!currentUser) {
                  navigate('/login');
                  return;
                }
                void toggleSaveCompany(company.id);
              }}
            >
              {isSaved ? 'Saved' : 'Save'}
            </Button>
            <Link to={`/companies/${company.id}`}>
              <Button size="xs" variant="outline" icon={<ArrowUpRight className="w-3.5 h-3.5" />}>
                Profile
              </Button>
            </Link>
            <Button
              size="xs"
              variant="primary"
              icon={<MessageSquare className="w-3.5 h-3.5" />}
              onClick={() => void handleStartConversation(company.id, company.name)}
            >
              Chat
            </Button>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <Card dark className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <Badge tone="yellow">Deterministic Weighted Ranking (45/25/15/10/5)</Badge>
            <h1 className="text-2xl font-extrabold text-white mt-2">
              Discover Indian Service Organizations
            </h1>
          </div>
          <span className="text-xs text-neutral-400">
            INR Budgets · Remote & City-Level Discovery
          </span>
        </div>

        <div className="relative">
          <Search className="w-5 h-5 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Describe what you need (e.g., 'I need an e-commerce website for my clothing business')"
            className="w-full rounded-xl bg-white text-[#0A0A0A] pl-12 pr-4 py-3.5 text-sm font-medium placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-neutral-400 inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#FFD60A]" /> Try:
          </span>
          {SAMPLE_QUERIES.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setQuery(sample)}
              className="text-xs px-3 py-1 rounded-full bg-white/10 hover:bg-[#FF6B00] text-neutral-200 transition-colors cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>
      </Card>

      <Card padding="sm">
        <div className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wider mb-3">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#FF6B00]" /> India Filters & Sorting
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 text-xs">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-neutral-300 px-3 py-2 bg-white"
          >
            <option value="ALL">All Categories</option>
            <option value="E-Commerce Development">E-Commerce</option>
            <option value="Web Development">Web Development</option>
            <option value="Mobile Application Development">Mobile Apps</option>
            <option value="Enterprise Software">Enterprise / Hospital</option>
            <option value="Business Automation">Business Automation</option>
            <option value="UI/UX Design">UI/UX Design</option>
          </select>

          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="rounded-xl border border-neutral-300 px-3 py-2 bg-white"
          >
            <option value="ALL">All States</option>
            {INDIAN_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="rounded-xl border border-neutral-300 px-3 py-2 bg-white"
          >
            <option value="ALL">All Cities</option>
            {ALL_INDIAN_CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Max Budget (₹)"
            value={budgetMaxFilter}
            onChange={(e) => setBudgetMaxFilter(e.target.value)}
            className="rounded-xl border border-neutral-300 px-3 py-2"
          />

          <select
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="rounded-xl border border-neutral-300 px-3 py-2 bg-white"
          >
            <option value={0}>Any Rating</option>
            <option value={4.5}>4.5★ & up</option>
            <option value={4.0}>4.0★ & up</option>
          </select>

          <input
            type="text"
            placeholder="Tech (e.g. Razorpay)"
            value={techFilter}
            onChange={(e) => setTechFilter(e.target.value)}
            className="rounded-xl border border-neutral-300 px-3 py-2"
          />

          <select
            value={verificationFilter}
            onChange={(e) => setVerificationFilter(e.target.value)}
            className="rounded-xl border border-neutral-300 px-3 py-2 bg-white"
          >
            <option value="ALL">All Verification</option>
            <option value="VERIFIED">Verified Only</option>
            <option value="UNVERIFIED">Unverified</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'relevance' | 'rating' | 'experience' | 'budget')
            }
            className="rounded-xl border border-neutral-300 px-3 py-2 bg-white font-semibold"
          >
            <option value="relevance">Sort: Match Score</option>
            <option value="rating">Sort: Rating</option>
            <option value="experience">Sort: Experience</option>
            <option value="budget">Sort: Budget Fit</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyNew}
                onChange={(e) => setOnlyNew(e.target.checked)}
                className="rounded border-neutral-300 text-[#FF6B00]"
              />
              New Companies Only
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={remoteOnly}
                onChange={(e) => setRemoteOnly(e.target.checked)}
                className="rounded border-neutral-300 text-[#FF6B00]"
              />
              Remote-Capable Across India
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={hideDemo}
                onChange={(e) => setHideDemo(e.target.checked)}
                className="rounded border-neutral-300 text-[#FF6B00]"
              />
              Hide Demo Companies
            </label>
          </div>
          <span className="text-xs text-neutral-500">{ranked.length} organization(s) matched</span>
        </div>
      </Card>

      {ranked.length === 0 ? (
        <EmptyState
          icon={<Search className="w-6 h-6" />}
          title="No matching companies found"
          description="Try broadening your search keywords or clearing location/demo filters."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery('');
                setCategory('ALL');
                setStateFilter('ALL');
                setCityFilter('ALL');
                setMinRating(0);
                setAvailability('ALL');
                setVerificationFilter('ALL');
                setTechFilter('');
                setBudgetMaxFilter('');
                setOnlyNew(false);
                setRemoteOnly(false);
                setHideDemo(false);
              }}
            >
              Reset All Filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-8">
          {establishedResults.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-extrabold text-[#0A0A0A]">
                Ranked Established Organizations ({establishedResults.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {establishedResults.map(renderCompanyCard)}
              </div>
            </section>
          )}

          {newCompanyResults.length > 0 && (
            <section className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <Badge tone="yellow">Fair Visibility Spotlight</Badge>
                  <h2 className="text-lg font-extrabold text-[#0A0A0A] mt-1">
                    Relevant New Companies ({newCompanyResults.length})
                  </h2>
                </div>
                <p className="text-xs text-neutral-500">
                  New organizations display “No Reviews Yet” instead of zero stars.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {newCompanyResults.map(renderCompanyCard)}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
