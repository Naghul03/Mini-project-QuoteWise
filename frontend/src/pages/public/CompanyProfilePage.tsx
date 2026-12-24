import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  Globe,
  Clock,
  Bookmark,
  MessageSquare,
  Share2,
  CheckCircle2,
  ExternalLink,
  Calendar,
  Users,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { RatingStars } from '@/components/ui/RatingStars';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { quotewiseApi } from '@/services/api/quotewiseApi';
import { formatCurrency, formatDate } from '@/utils/format';
import { toast } from '@/components/ui/Toast';
import type { Company, Review } from '@/types/domain';

export const CompanyProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    appMode,
    companies,
    reviews,
    projects,
    savedCompanyIdsByUser,
    getCurrentUser,
    toggleSaveCompany,
    sendProjectInquiries,
  } = useQuoteWiseStore();

  const currentUser = getCurrentUser();
  const storeCompany = companies.find((c) => c.id === id);
  const [remoteDetail, setRemoteDetail] = useState<(Company & { reviews: Review[] }) | null>(null);

  useEffect(() => {
    if (appMode === 'connected' && id) {
      quotewiseApi
        .getPublicCompany(id)
        .then(setRemoteDetail)
        .catch(() => {});
    }
  }, [appMode, id]);

  const company = remoteDetail || storeCompany;

  if (!company) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 text-center">
        <h1 className="text-2xl font-bold">Organization not found</h1>
        <Link to="/explore" className="text-[#FF6B00] text-sm font-semibold mt-3 inline-block">
          ← Back to Explore Companies
        </Link>
      </div>
    );
  }

  const companyReviews =
    remoteDetail?.reviews ||
    reviews.filter((r) => r.companyId === company.id && r.moderationStatus === 'VISIBLE');
  const isSaved = currentUser
    ? (savedCompanyIdsByUser[currentUser.id] || []).includes(company.id)
    : false;

  const handleStartConversation = async () => {
    if (!currentUser) {
      toast.info('Sign in to start a conversation', 'Sign in as a Customer to send an inquiry.');
      navigate('/login');
      return;
    }
    if (currentUser.role !== 'CUSTOMER') {
      toast.warning('Customer account required', 'Switch to a Customer account to send an inquiry.');
      return;
    }
    const myProjects = projects.filter((p) => p.customerId === currentUser.id);
    if (myProjects.length === 0) {
      navigate(`/customer/projects?new=1&companyId=${company.id}`);
      return;
    }
    const convs = await sendProjectInquiries(myProjects[0].id, [company.id]);
    toast.success('Conversation opened', `Shared "${myProjects[0].title}" with ${company.name}.`);
    if (convs[0]) navigate(`/customer/conversations?id=${convs[0].id}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Banner + Identity */}
      <Card padding="none" className="overflow-hidden">
        <div
          className="h-32 sm:h-40 w-full relative"
          style={{ backgroundColor: company.bannerAccent }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent" />
        </div>
        <div className="px-6 pb-6 -mt-10 relative flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex items-end gap-4">
            <div
              className="w-20 h-20 rounded-2xl border-4 border-white shadow-lg flex items-center justify-center text-white text-2xl font-extrabold shrink-0"
              style={{ backgroundColor: company.logoColor }}
            >
              {company.logoText}
            </div>
            <div className="pt-10 md:pt-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-[#0A0A0A]">{company.name}</h1>
                {company.verificationStatus === 'VERIFIED' && (
                  <Badge tone="success">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </Badge>
                )}
                {company.isNewCompany && <Badge tone="yellow">New Company</Badge>}
              </div>
              <p className="text-sm text-neutral-600 mt-0.5">{company.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              icon={<Share2 className="w-4 h-4" />}
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href).catch(() => {});
                toast.success('Profile link copied');
              }}
            >
              Share
            </Button>
            <Button
              variant={isSaved ? 'yellow' : 'outline'}
              size="sm"
              icon={<Bookmark className="w-4 h-4" />}
              onClick={() => {
                if (!currentUser) {
                  navigate('/login');
                  return;
                }
                toggleSaveCompany(company.id);
                toast.success(isSaved ? 'Removed from saved' : 'Company saved');
              }}
            >
              {isSaved ? 'Saved' : 'Save Company'}
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<MessageSquare className="w-4 h-4" />}
              onClick={handleStartConversation}
            >
              Start Conversation / Request Quote
            </Button>
          </div>
        </div>

        <div className="px-6 py-4 bg-neutral-50 border-t border-neutral-100 flex flex-wrap items-center gap-6 text-xs text-neutral-600">
          <RatingStars rating={company.averageRating} reviewCount={company.reviewCount} size="md" />
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-neutral-400" /> {company.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-neutral-400" /> Est. {company.yearEstablished}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-neutral-400" /> {company.teamSize} team
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-neutral-400" /> Avg response ~{company.avgResponseHours}h ·{' '}
            <strong className="text-[#0A0A0A]">{company.availability}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-neutral-400" /> {company.website}
          </span>
        </div>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <h2 className="text-lg font-bold text-[#0A0A0A]">Organization Overview</h2>
            <p className="text-sm text-neutral-700 mt-2 leading-relaxed">{company.description}</p>
            <div className="mt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                Core Technologies
              </p>
              <div className="flex flex-wrap gap-2">
                {company.technologies.map((tech) => (
                  <Badge key={tech} tone="neutral">
                    {tech}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-[#0A0A0A] mb-4">Services Offered</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {company.services.map((srv) => (
                <div key={srv.id} className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/50">
                  <Badge tone="orange">{srv.category}</Badge>
                  <h3 className="font-bold text-sm text-[#0A0A0A] mt-2">{srv.name}</h3>
                  <p className="text-xs text-neutral-600 mt-1">{srv.description}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-[#0A0A0A] mb-4">Portfolio</h2>
            {company.portfolio.length === 0 ? (
              <p className="text-sm text-neutral-500">
                This newly registered organization has not published portfolio case studies yet.
              </p>
            ) : (
              <div className="space-y-4">
                {company.portfolio.map((item) => (
                  <div key={item.id} className="p-4 rounded-xl border border-neutral-200">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-sm text-[#0A0A0A]">
                          {item.name} ({item.year})
                        </h3>
                        <p className="text-xs text-[#FF6B00] font-semibold">{item.category}</p>
                      </div>
                      {item.portfolioUrl && (
                        <span className="text-xs text-neutral-400 inline-flex items-center gap-1">
                          Case study <ExternalLink className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-600 mt-2">{item.description}</p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {item.technologies.map((t) => (
                        <span
                          key={t}
                          className="text-[11px] px-2 py-0.5 rounded bg-neutral-100 text-neutral-700"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-[#0A0A0A] mb-4">Verified Customer Reviews</h2>
            {companyReviews.length === 0 ? (
              <div className="py-6 text-center bg-neutral-50 rounded-xl border border-dashed border-neutral-200">
                <p className="text-sm font-bold text-[#0A0A0A]">No Reviews Yet</p>
                <p className="text-xs text-neutral-500 mt-1">
                  Reviews appear here only after verified deal completion.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {companyReviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-xl border border-neutral-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-[#0A0A0A]">{rev.customerName}</p>
                        <p className="text-xs text-neutral-500">
                          {rev.projectTitle} · {formatDate(rev.createdAt)}
                        </p>
                      </div>
                      <RatingStars rating={rev.overallRating} />
                    </div>
                    <p className="text-sm text-neutral-700">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar Pricing Privacy + Experience */}
        <div className="space-y-5">
          <Card dark>
            <p className="text-xs font-bold uppercase tracking-wider text-[#FFD60A]">
              Engagement Range
            </p>
            <p className="text-2xl font-extrabold text-white mt-1">
              {formatCurrency(company.minProjectBudget)} – {formatCurrency(company.maxProjectBudget)}
            </p>
            <p className="text-xs text-neutral-400 mt-2">
              Completed marketplace deals: <strong className="text-white">{company.completedDealsCount}</strong>
            </p>
          </Card>

          <Card>
            <h3 className="font-bold text-sm text-[#0A0A0A]">Public Pricing Policy</h3>
            {company.pricingRule.showPublicPricing ? (
              <div className="mt-2 space-y-2 text-xs text-neutral-600">
                <p>{company.publicPricingSummary || company.pricingRule.pricingPolicyNotes}</p>
                <p className="font-semibold text-[#0A0A0A]">
                  Published Base Rate: {formatCurrency(company.pricingRule.defaultHourlyRate)}/hr
                </p>
              </div>
            ) : (
              <p className="text-xs text-neutral-500 mt-2 leading-relaxed">
                This organization keeps internal hourly rates and catalog multipliers confidential.
                Start a conversation to receive an approved custom quotation.
              </p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
