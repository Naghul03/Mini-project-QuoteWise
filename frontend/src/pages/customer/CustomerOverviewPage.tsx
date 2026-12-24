import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  FolderKanban,
  MessageSquare,
  FileText,
  CheckCircle2,
  ArrowRight,
  Bookmark,
  Sparkles,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { RatingStars } from '@/components/ui/RatingStars';
import { EmptyState } from '@/components/ui/EmptyState';
import { QuotationStatusBadge } from '@/components/ui/StatusBadge';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { formatCurrency, formatDateTime } from '@/utils/format';

export const CustomerOverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');
  const {
    getCurrentUser,
    projects,
    conversations,
    quotations,
    companies,
    savedCompanyIdsByUser,
    notifications,
  } = useQuoteWiseStore();

  const user = getCurrentUser();
  if (!user) return null;

  const myProjects = projects.filter((p) => p.customerId === user.id);
  const myConvs = conversations.filter((c) => c.customerId === user.id);
  const unreadMsgs = myConvs.reduce((acc, c) => acc + c.unreadByCustomer, 0);
  const myQuotes = quotations.filter(
    (q) =>
      q.customerId === user.id &&
      ['SENT_TO_CUSTOMER', 'UNDER_NEGOTIATION', 'ACCEPTED_BY_CUSTOMER', 'REVISION_REQUESTED'].includes(
        q.status
      )
  );
  const pendingQuotes = myQuotes.filter((q) =>
    ['SENT_TO_CUSTOMER', 'UNDER_NEGOTIATION'].includes(q.status)
  );
  const acceptedQuotes = myQuotes.filter((q) => q.status === 'ACCEPTED_BY_CUSTOMER');
  const savedIds = savedCompanyIdsByUser[user.id] || [];
  const savedCompanies = companies.filter((c) => savedIds.includes(c.id));
  const recommended = companies
    .filter((c) => c.verificationStatus === 'VERIFIED' && !c.suspended)
    .slice(0, 3);
  const recentNotifs = notifications.filter((n) => n.userId === user.id).slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Welcome & Intelligent Search */}
      <Card dark className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Badge tone="yellow">Welcome back</Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
              Hello, {user.name}
            </h1>
            <p className="text-sm text-neutral-300 mt-1">
              Refine project requirements with AI, request independent quotations, and compare offers side-by-side.
            </p>
          </div>
          <Link to="/customer/projects?new=1">
            <Button variant="primary" icon={<FolderKanban className="w-4 h-4" />}>
              New Project Brief
            </Button>
          </Link>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate(`/customer/explore?q=${encodeURIComponent(searchText)}`);
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Ask naturally: 'I need an e-commerce website for my clothing store'..."
              className="w-full rounded-xl bg-white text-[#0A0A0A] pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
            />
          </div>
          <Button type="submit" variant="yellow">
            Search
          </Button>
        </form>
      </Card>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Projects', value: myProjects.length, icon: FolderKanban, to: '/customer/projects' },
          { label: 'Unread Messages', value: unreadMsgs, icon: MessageSquare, to: '/customer/conversations' },
          { label: 'Pending Quotations', value: pendingQuotes.length, icon: FileText, to: '/customer/quotations' },
          { label: 'Accepted Deals', value: acceptedQuotes.length, icon: CheckCircle2, to: '/customer/quotations' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} to={stat.to}>
              <Card hoverable padding="sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-neutral-500">{stat.label}</span>
                  <Icon className="w-4 h-4 text-[#FF6B00]" />
                </div>
                <p className="text-2xl font-extrabold text-[#0A0A0A] mt-2">{stat.value}</p>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Quotations + Recent Activity */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#0A0A0A]">Recent Quotations</h2>
            <Link to="/customer/compare" className="text-xs font-bold text-[#FF6B00] hover:underline">
              Compare Quotations →
            </Link>
          </div>
          {myQuotes.length === 0 ? (
            <EmptyState
              icon={<FileText className="w-6 h-6" />}
              title="No quotations received yet"
              description="Create a project brief and start a conversation with verified companies to receive rule-calculated quotations."
              action={
                <Button size="sm" onClick={() => navigate('/customer/explore')}>
                  Find Companies
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {myQuotes.map((q) => {
                const comp = companies.find((c) => c.id === q.companyId);
                const ver = q.versions.find((v) => v.id === q.currentVersionId) || q.versions[0];
                return (
                  <Card key={q.id} padding="sm" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-[#0A0A0A]">
                          {q.quotationNumber} · {comp?.name}
                        </span>
                        <QuotationStatusBadge status={q.status} />
                      </div>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {q.projectTitle} · v{ver.versionNumber} · {ver.estimatedDeliveryTimeline}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-base font-extrabold text-[#0A0A0A]">
                        {formatCurrency(ver.finalAmount, ver.pricingRuleSnapshot.currency)}
                      </span>
                      <Link to={`/customer/quotations/${q.id}`}>
                        <Button size="xs" variant="primary">
                          Inspect
                        </Button>
                      </Link>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-extrabold text-[#0A0A0A]">Recent Activity</h2>
          <Card padding="sm" className="space-y-3">
            {recentNotifs.length === 0 ? (
              <p className="text-xs text-neutral-500 py-4 text-center">No recent notifications.</p>
            ) : (
              recentNotifs.map((n) => (
                <Link
                  key={n.id}
                  to={n.linkPath}
                  className="block p-2.5 rounded-xl hover:bg-neutral-50 border border-neutral-100"
                >
                  <p className="text-xs font-bold text-[#0A0A0A]">{n.title}</p>
                  <p className="text-[11px] text-neutral-500 mt-0.5">{n.message}</p>
                  <p className="text-[10px] text-neutral-400 mt-1">{formatDateTime(n.createdAt)}</p>
                </Link>
              ))
            )}
          </Card>
        </div>
      </div>

      {/* Recommended & Saved Organizations */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-[#0A0A0A] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FF6B00]" /> Recommended Companies
            </h2>
            <Link to="/customer/explore" className="text-xs font-bold text-[#FF6B00] hover:underline">
              See all
            </Link>
          </div>
          <div className="space-y-3">
            {recommended.map((c) => (
              <div
                key={c.id}
                className="p-3 rounded-xl border border-neutral-200 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0A0A0A] truncate">{c.name}</p>
                  <RatingStars rating={c.averageRating} reviewCount={c.reviewCount} />
                </div>
                <Link to={`/companies/${c.id}`}>
                  <Button size="xs" variant="outline" icon={<ArrowRight className="w-3.5 h-3.5" />}>
                    View
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-[#0A0A0A] flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[#FF6B00]" /> Saved Organizations
            </h2>
            <Link to="/customer/saved" className="text-xs font-bold text-[#FF6B00] hover:underline">
              Manage
            </Link>
          </div>
          {savedCompanies.length === 0 ? (
            <p className="text-xs text-neutral-500 py-6 text-center">
              Save companies while exploring to shortlist them for your project.
            </p>
          ) : (
            <div className="space-y-3">
              {savedCompanies.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl border border-neutral-200 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-[#0A0A0A]">{c.name}</p>
                      {c.isNewCompany && <Badge tone="yellow">New</Badge>}
                    </div>
                    <p className="text-xs text-neutral-500">{c.location}</p>
                  </div>
                  <Link to={`/companies/${c.id}`}>
                    <Button size="xs" variant="outline">
                      Open
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
