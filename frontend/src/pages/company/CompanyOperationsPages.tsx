import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  Inbox,
  Cpu,
  Users,
  Star,
  BarChart3,
  UserCheck,
  Flag,
  MessageSquare,
  Plus,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, Textarea } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { RatingStars } from '@/components/ui/RatingStars';
import { DealStatusBadge, RequirementStatusBadge } from '@/components/ui/StatusBadge';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { formatCurrency, formatDate, formatDateTime, generateId } from '@/utils/format';
import { toast } from '@/components/ui/Toast';
import type { AvailabilityStatus, DealLifecycleStatus } from '@/types/domain';

export const CompanyProfileEditPage: React.FC = () => {
  const { getCurrentUser, companies, updateCompanyProfile, publishCompanyProfile } =
    useQuoteWiseStore();
  const user = getCurrentUser();
  const company = companies.find((c) => c.id === user?.companyId);

  const [tagline, setTagline] = useState(company?.tagline || '');
  const [description, setDescription] = useState(company?.description || '');
  const [stateName, setStateName] = useState(company?.state || 'Tamil Nadu');
  const [city, setCity] = useState(company?.city || 'Chennai');
  const [pinCode, setPinCode] = useState(company?.pinCode || '');
  const [phoneNumber, setPhoneNumber] = useState(company?.phoneNumber || '');
  const [gstin, setGstin] = useState(company?.gstin || '');
  const [website, setWebsite] = useState(company?.website || '');
  const [availability, setAvailability] = useState<AvailabilityStatus>(
    company?.availability || 'AVAILABLE'
  );
  const [publicSummary, setPublicSummary] = useState(company?.publicPricingSummary || '');

  if (!company) return null;

  const isPublished = company.profileStatus === 'PUBLISHED';

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Company Profile</h1>
            <Badge tone={isPublished ? 'success' : 'warning'}>
              {company.profileStatus || 'PUBLISHED'}
            </Badge>
            <Badge tone={company.verificationStatus === 'VERIFIED' ? 'success' : 'neutral'}>
              {company.verificationStatus}
            </Badge>
          </div>
          <p className="text-sm text-neutral-500">
            Publish your profile to appear in Customer Discovery across India.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={isPublished ? 'outline' : 'primary'}
            size="sm"
            onClick={async () => {
              await publishCompanyProfile(!isPublished);
              toast.success(
                !isPublished ? 'Organization profile published!' : 'Organization moved to Draft'
              );
            }}
          >
            {isPublished ? 'Unpublish (Move to Draft)' : 'Publish Profile'}
          </Button>
          <Link to={`/companies/${company.id}`}>
            <Button variant="outline" size="sm">
              Preview Public Profile
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await updateCompanyProfile(company.id, {
                tagline,
                description,
                state: stateName,
                city,
                pinCode,
                phoneNumber,
                gstin,
                location: `${city}, ${stateName}`,
                website,
                availability,
                publicPricingSummary: publicSummary,
              });
              toast.success('Company profile updated');
            } catch (err) {
              toast.error('Update failed', err instanceof Error ? err.message : 'Error');
            }
          }}
          className="space-y-4"
        >
          <Input label="Tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} />
          <Textarea
            label="Overview Description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="grid sm:grid-cols-3 gap-3">
            <Input label="State" value={stateName} onChange={(e) => setStateName(e.target.value)} />
            <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} />
            <Input label="PIN Code" value={pinCode} onChange={(e) => setPinCode(e.target.value)} />
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <Input
              label="Indian Mobile (+91)"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
            />
            <Input
              label="Optional GSTIN"
              value={gstin}
              onChange={(e) => setGstin(e.target.value)}
            />
            <Input label="Website" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Availability
              </label>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value as AvailabilityStatus)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 text-sm bg-white"
              >
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="LIMITED">LIMITED</option>
                <option value="BOOKED">BOOKED</option>
              </select>
            </div>
            <Input
              label="Public Pricing Summary"
              value={publicSummary}
              onChange={(e) => setPublicSummary(e.target.value)}
            />
          </div>
          <Button type="submit" variant="primary">
            Save Profile Changes
          </Button>
        </form>
      </Card>
    </div>
  );
};

export const CompanyServicesPage: React.FC = () => {
  const { getCurrentUser, companies, updateCompanyProfile } = useQuoteWiseStore();
  const user = getCurrentUser();
  const company = companies.find((c) => c.id === user?.companyId);

  const [srvName, setSrvName] = useState('');
  const [srvCategory, setSrvCategory] = useState('Web Development');
  const [srvDesc, setSrvDesc] = useState('');
  const [srvTags, setSrvTags] = useState('');

  if (!company) return null;

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!srvName.trim()) return;
    updateCompanyProfile(company.id, {
      services: [
        ...company.services,
        {
          id: generateId('srv'),
          companyId: company.id,
          name: srvName.trim(),
          category: srvCategory,
          description: srvDesc.trim() || `${srvName} services`,
          tags: srvTags
            .split(',')
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean),
        },
      ],
    });
    setSrvName('');
    setSrvDesc('');
    setSrvTags('');
    toast.success('Service added to public catalog');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Service Catalog</h1>
        <p className="text-sm text-neutral-500">
          Services and tags power QuoteWise AI discovery matching.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {company.services.map((srv) => (
          <Card key={srv.id} className="space-y-2">
            <Badge tone="orange">{srv.category}</Badge>
            <h2 className="font-bold text-base text-[#0A0A0A]">{srv.name}</h2>
            <p className="text-xs text-neutral-600">{srv.description}</p>
            <div className="flex flex-wrap gap-1 pt-1">
              {srv.tags.map((t) => (
                <span key={t} className="text-[11px] px-2 py-0.5 rounded bg-neutral-100 text-neutral-700">
                  #{t}
                </span>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <Card className="max-w-2xl">
        <h3 className="text-base font-bold text-[#0A0A0A] mb-3">Add New Service Offering</h3>
        <form onSubmit={handleAddService} className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <Input
              label="Service Title"
              value={srvName}
              onChange={(e) => setSrvName(e.target.value)}
              required
            />
            <Input
              label="Category"
              value={srvCategory}
              onChange={(e) => setSrvCategory(e.target.value)}
            />
          </div>
          <Input
            label="Description"
            value={srvDesc}
            onChange={(e) => setSrvDesc(e.target.value)}
          />
          <Input
            label="Search Tags (comma separated)"
            placeholder="ecommerce, clothing, stripe, portal"
            value={srvTags}
            onChange={(e) => setSrvTags(e.target.value)}
          />
          <Button type="submit" size="sm" icon={<Plus className="w-4 h-4" />}>
            Add Service
          </Button>
        </form>
      </Card>
    </div>
  );
};

export const CompanyInquiriesPage: React.FC = () => {
  const navigate = useNavigate();
  const { getCurrentUser, inquiries, projects, users } = useQuoteWiseStore();
  const user = getCurrentUser();
  if (!user?.companyId) return null;

  const list = inquiries.filter((i) => i.companyId === user.companyId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Customer Inquiries</h1>
        <p className="text-sm text-neutral-500">
          Private project briefs shared directly with your organization.
        </p>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={<Inbox className="w-6 h-6" />}
          title="No customer inquiries yet"
          description="Customers who discover your organization will initiate shared conversations here."
        />
      ) : (
        <div className="space-y-3">
          {list.map((inq) => {
            const proj = projects.find((p) => p.id === inq.projectId);
            const cust = users.find((u) => u.id === inq.customerId);
            return (
              <Card
                key={inq.id}
                padding="sm"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-[#0A0A0A]">{proj?.title}</span>
                    <Badge tone="orange">{inq.status}</Badge>
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Customer: {cust?.name} · Budget: {formatCurrency(proj?.budgetMin || 0)}–
                    {formatCurrency(proj?.budgetMax || 0)} · {formatDate(inq.createdAt)}
                  </p>
                </div>
                <Button
                  size="xs"
                  variant="primary"
                  icon={<MessageSquare className="w-3.5 h-3.5" />}
                  onClick={() => navigate(`/company/conversations?id=${inq.conversationId}`)}
                >
                  Open 3-Way Chat
                </Button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const CompanyRequirementsPage: React.FC = () => {
  const { getCurrentUser, requirements, conversations, aiFeedbacks } = useQuoteWiseStore();
  const user = getCurrentUser();
  if (!user?.companyId) return null;

  const compReqs = requirements.filter((r) => r.companyId === user.companyId);
  const compFeedback = aiFeedbacks.filter((f) => f.companyId === user.companyId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A]">
          AI Requirement Analysis & Catalog Matching
        </h1>
        <p className="text-sm text-neutral-500">
          Inspect extracted requirements, unknown features needing manual estimation, and logged human corrections.
        </p>
      </div>

      <Card padding="none" className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-neutral-50 text-neutral-500 uppercase border-b border-neutral-200">
            <tr>
              <th className="px-4 py-3">Feature</th>
              <th className="px-4 py-3">Conversation</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Complexity / Risk</th>
              <th className="px-4 py-3">Catalog Match</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {compReqs.map((r) => {
              const conv = conversations.find((c) => c.id === r.conversationId);
              return (
                <tr key={r.id}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#0A0A0A]">{r.featureName}</p>
                    <p className="text-[11px] text-neutral-500">{r.description}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/company/conversations?id=${r.conversationId}`}
                      className="text-[#FF6B00] font-semibold hover:underline"
                    >
                      {conv?.title || r.conversationId}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <RequirementStatusBadge status={r.status} />
                  </td>
                  <td className="px-4 py-3">
                    {r.complexity} / {r.risk}
                    {r.humanCorrected && <Badge tone="yellow" className="ml-1.5">Human Corrected</Badge>}
                  </td>
                  <td className="px-4 py-3">
                    {r.catalogMatch?.matchMethod === 'UNMATCHED' ? (
                      <Badge tone="warning">Unmatched — Needs Admin</Badge>
                    ) : (
                      <span>
                        {r.catalogMatch?.catalogFeatureName} ({Math.round((r.catalogMatch?.confidence || 0) * 100)}%)
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      <Card>
        <h2 className="text-sm font-bold text-[#0A0A0A] flex items-center gap-2 mb-3">
          <Cpu className="w-4 h-4 text-[#FF6B00]" /> AI Classification Feedback Log (ML Training Readiness)
        </h2>
        {compFeedback.length === 0 ? (
          <p className="text-xs text-neutral-500">No AI classification overrides recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {compFeedback.map((fb) => (
              <div key={fb.id} className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-xs">
                <p className="font-bold text-[#0A0A0A]">{fb.featureName}</p>
                <p className="text-neutral-600 mt-0.5">
                  Complexity: {fb.originalComplexity} → <strong>{fb.correctedComplexity}</strong> · Risk:{' '}
                  {fb.originalRisk} → <strong>{fb.correctedRisk}</strong>
                </p>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Reason: {fb.correctionReason} · By {fb.correctedBy} ({formatDateTime(fb.createdAt)})
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export const CompanyDealsPage: React.FC = () => {
  const { getCurrentUser, deals, users, updateDealLifecycle } = useQuoteWiseStore();
  const user = getCurrentUser();
  if (!user?.companyId) return null;

  const compDeals = deals.filter((d) => d.companyId === user.companyId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Customers & Active Deals</h1>
        <p className="text-sm text-neutral-500">
          Lightweight service lifecycle from Deal Confirmed to Completion.
        </p>
      </div>

      {compDeals.length === 0 ? (
        <EmptyState
          icon={<Users className="w-6 h-6" />}
          title="No confirmed deals yet"
          description="Accepted quotations automatically appear here as active deals."
        />
      ) : (
        <div className="space-y-4">
          {compDeals.map((deal) => {
            const cust = users.find((u) => u.id === deal.customerId);
            return (
              <Card key={deal.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-base text-[#0A0A0A]">{deal.projectTitle}</span>
                    <DealStatusBadge status={deal.lifecycleStatus} />
                  </div>
                  <p className="text-xs text-neutral-600">
                    Customer: <strong>{cust?.name}</strong> · Agreed:{' '}
                    <strong>{formatCurrency(deal.agreedAmount, deal.currency)}</strong> (v
                    {deal.acceptedVersionNumber}) · Timeline: {deal.agreedTimeline}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {deal.lifecycleStatus === 'COMPLETED' ? (
                    <Badge tone="success">Customer Confirmed Completion</Badge>
                  ) : (
                    <select
                      value={deal.lifecycleStatus}
                      onChange={async (e) => {
                        try {
                          await updateDealLifecycle(deal.id, e.target.value as DealLifecycleStatus);
                          toast.success('Deal lifecycle updated');
                        } catch (err) {
                          toast.error('Update failed', err instanceof Error ? err.message : 'Unable to update');
                        }
                      }}
                      className="rounded-xl border border-neutral-300 px-3 py-2 text-xs font-semibold bg-white"
                    >
                      <option value="DEAL_CONFIRMED">Deal Confirmed</option>
                      <option value="WORK_IN_PROGRESS">Work In Progress</option>
                      <option value="COMPLETION_REQUESTED">Request Completion Confirmation</option>
                    </select>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const CompanyReviewsPage: React.FC = () => {
  const { getCurrentUser, reviews, companies, reportReview } = useQuoteWiseStore();
  const user = getCurrentUser();
  const company = companies.find((c) => c.id === user?.companyId);
  if (!company) return null;

  const compReviews = reviews.filter(
    (r) => r.companyId === company.id && r.moderationStatus === 'VISIBLE'
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Verified Customer Reviews</h1>
          <p className="text-sm text-neutral-500">
            Ratings come exclusively from customers with completed deals.
          </p>
        </div>
        <RatingStars rating={company.averageRating} reviewCount={company.reviewCount} size="md" />
      </div>

      {compReviews.length === 0 ? (
        <EmptyState
          icon={<Star className="w-6 h-6" />}
          title="No Reviews Yet"
          description="Verified reviews will appear here after customers confirm deal completion."
        />
      ) : (
        <div className="space-y-3">
          {compReviews.map((r) => (
            <Card key={r.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-sm text-[#0A0A0A]">
                    {r.customerName} · {r.projectTitle}
                  </p>
                  <p className="text-xs text-neutral-500">{formatDate(r.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <RatingStars rating={r.overallRating} />
                  {!r.reported ? (
                    <Button
                      size="xs"
                      variant="ghost"
                      icon={<Flag className="w-3.5 h-3.5" />}
                      onClick={() => {
                        reportReview(r.id, 'Flagged by company for platform admin review');
                        toast.info('Review flagged for Platform Admin moderation');
                      }}
                    >
                      Report
                    </Button>
                  ) : (
                    <Badge tone="warning">Reported</Badge>
                  )}
                </div>
              </div>
              <p className="text-sm text-neutral-700">{r.comment}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export const CompanyAnalyticsPage: React.FC = () => {
  const { getCurrentUser, quotations, negotiations, aiFeedbacks, companies } = useQuoteWiseStore();
  const user = getCurrentUser();
  const company = companies.find((c) => c.id === user?.companyId);
  if (!company) return null;

  const compQuotes = quotations.filter((q) => q.companyId === company.id);
  const compNegs = negotiations.filter((n) => n.companyId === company.id);
  const compFeedback = aiFeedbacks.filter((f) => f.companyId === company.id);

  const avgRevisions =
    compQuotes.length > 0
      ? (compQuotes.reduce((s, q) => s + q.versions.length, 0) / compQuotes.length).toFixed(1)
      : '0';

  const rejectionReasons = compQuotes
    .filter((q) => q.customerDecisionNote)
    .map((q) => ({ number: q.quotationNumber, note: q.customerDecisionNote! }));

  return (
    <div className="space-y-6">
      <div>
        <Badge tone="yellow">ML-Ready Feedback & Outcomes (No Models Trained Yet)</Badge>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A] mt-1">
          Company Analytics & Future Learning Datasets
        </h1>
        <p className="text-sm text-neutral-500">
          Statistical metrics from live records plus structured feedback datasets for future Random Forest, XGBoost, and Logistic Regression training.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card padding="sm">
          <p className="text-xs text-neutral-500">Total Quotations</p>
          <p className="text-2xl font-extrabold mt-1">{compQuotes.length}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-neutral-500">Negotiations Handled</p>
          <p className="text-2xl font-extrabold mt-1">{compNegs.length}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-neutral-500">Avg Versions / Quote</p>
          <p className="text-2xl font-extrabold mt-1">{avgRevisions}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-neutral-500">AI Human Corrections</p>
          <p className="text-2xl font-extrabold mt-1">{compFeedback.length}</p>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-sm font-bold text-[#0A0A0A] flex items-center gap-2 mb-3">
            <BarChart3 className="w-4 h-4 text-[#FF6B00]" /> Business Outcome Feedback Dataset
          </h2>
          <div className="space-y-2 text-xs">
            {compQuotes.map((q) => {
              const ver = q.versions.find((v) => v.id === q.currentVersionId) || q.versions[0];
              return (
                <div
                  key={q.id}
                  className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center justify-between"
                >
                  <div>
                    <p className="font-bold text-[#0A0A0A]">
                      {q.quotationNumber} · {q.projectTitle}
                    </p>
                    <p className="text-neutral-500">
                      Status: {q.status} · {q.versions.length} revision(s)
                      {q.customerDecisionNote ? ` · Note: "${q.customerDecisionNote}"` : ''}
                    </p>
                  </div>
                  <span className="font-bold">
                    {formatCurrency(ver.finalAmount, company.pricingRule.currency)}
                  </span>
                </div>
              );
            })}
          </div>
          {rejectionReasons.length > 0 && (
            <div className="mt-4 pt-3 border-t border-neutral-100 text-xs">
              <p className="font-bold text-neutral-700">Recorded Rejection Reasons:</p>
              {rejectionReasons.map((r) => (
                <p key={r.number} className="text-neutral-600 mt-1">
                  • {r.number}: {r.note}
                </p>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-sm font-bold text-[#0A0A0A] mb-3">
            Requirement Intelligence Feedback (AI vs. Human Estimator)
          </h2>
          {compFeedback.length === 0 ? (
            <p className="text-xs text-neutral-500">
              Override any AI complexity or risk classification in a conversation to populate training samples.
            </p>
          ) : (
            <div className="space-y-2 text-xs">
              {compFeedback.map((f) => (
                <div key={f.id} className="p-3 rounded-xl bg-neutral-50 border border-neutral-200">
                  <p className="font-bold text-[#0A0A0A]">{f.featureName}</p>
                  <p className="text-neutral-600">
                    AI: ({f.originalComplexity}, {f.originalRisk}) → Human: ({f.correctedComplexity},{' '}
                    {f.correctedRisk})
                  </p>
                  <p className="text-[11px] text-neutral-500 mt-0.5">{f.correctionReason}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export const CompanyTeamPage: React.FC = () => {
  const { getCurrentUser, companyMembers } = useQuoteWiseStore();
  const user = getCurrentUser();
  if (!user?.companyId) return null;

  const members = companyMembers.filter((m) => m.companyId === user.companyId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Team Management</h1>
        <p className="text-sm text-neutral-500">
          Company Administrators hold quotation approval authority; Representatives handle customer discovery and draft estimates.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {members.map((m) => (
          <Card key={m.id} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-neutral-100">
                <UserCheck className="w-5 h-5 text-[#FF6B00]" />
              </div>
              <div>
                <p className="font-bold text-sm text-[#0A0A0A]">{m.name}</p>
                <p className="text-xs text-neutral-500">
                  {m.title} · {m.email}
                </p>
              </div>
            </div>
            <Badge tone={m.role === 'COMPANY_ADMIN' ? 'orange' : 'neutral'}>
              {m.role === 'COMPANY_ADMIN' ? 'Admin' : 'Rep'}
            </Badge>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const CompanySettingsPage: React.FC = () => {
  const { getCurrentUser, companies, resetDemoData, appMode } = useQuoteWiseStore();
  const user = getCurrentUser();
  const company = companies.find((c) => c.id === user?.companyId);

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Company Workspace Settings</h1>
        <p className="text-sm text-neutral-500">
          Tenant isolation & demonstration environment controls for {company?.name}.
        </p>
      </div>
      <Card className="space-y-4">
        <div className="flex items-center gap-3">
          <Building2 className="w-5 h-5 text-[#FF6B00]" />
          <div>
            <p className="text-sm font-bold text-[#0A0A0A]">{company?.name}</p>
            <p className="text-xs text-neutral-500">
              Tenant ID: {company?.id} · Mode:{' '}
              {appMode === 'connected' ? 'Connected Database Backend (AI_MODE=mock)' : 'Standalone Mock (AI_MODE=mock)'}
            </p>
          </div>
        </div>
        {appMode === 'mock' ? (
          <div className="pt-4 border-t border-neutral-100 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-[#0A0A0A]">Reset All Demonstration Data</p>
              <p className="text-xs text-neutral-500">
                Restores initial seeded organizations, catalogs, and conversations.
              </p>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                resetDemoData();
                toast.info('Demo data restored');
              }}
            >
              Reset Demo Data
            </Button>
          </div>
        ) : (
          <div className="pt-4 border-t border-neutral-100 text-xs text-neutral-500">
            Data is persisted directly in your configured relational database (`mini` MySQL / PostgreSQL) and synchronized via REST & WebSocket.
          </div>
        )}
      </Card>
    </div>
  );
};
