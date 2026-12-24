import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Inbox,
  MessageSquare,
  FileText,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Star,
  Clock,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { formatCurrency } from '@/utils/format';

export const CompanyOverviewPage: React.FC = () => {
  const {
    getCurrentUser,
    companies,
    inquiries,
    conversations,
    quotations,
    reviews,
  } = useQuoteWiseStore();

  const user = getCurrentUser();
  const company = companies.find((c) => c.id === user?.companyId);

  const stats = useMemo(() => {
    if (!company) return null;
    const compInq = inquiries.filter((i) => i.companyId === company.id);
    const compConvs = conversations.filter((c) => c.companyId === company.id);
    const compQuotes = quotations.filter((q) => q.companyId === company.id);
    const pendingApprovals = compQuotes.filter(
      (q) => q.status === 'PENDING_REVIEW' || q.status === 'DRAFT'
    );
    const accepted = compQuotes.filter((q) => q.status === 'ACCEPTED_BY_CUSTOMER');
    const rejected = compQuotes.filter(
      (q) => q.status === 'REJECTED_BY_CUSTOMER' || q.status === 'REJECTED_BY_COMPANY'
    );
    const decidedCount = accepted.length + rejected.length;
    const conversionRate =
      decidedCount > 0 ? Math.round((accepted.length / decidedCount) * 100) : 0;

    const totalValue = compQuotes.reduce((sum, q) => {
      const ver = q.versions.find((v) => v.id === q.currentVersionId) || q.versions[0];
      return sum + (ver?.finalAmount || 0);
    }, 0);
    const avgQuoteValue = compQuotes.length > 0 ? totalValue / compQuotes.length : 0;

    // Derive monthly quotation activity from actual quotation timestamps
    const monthBuckets = new Map<string, { month: string; generated: number; accepted: number; rejected: number; value: number }>();
    for (const q of compQuotes) {
      const d = new Date(q.createdAt);
      const label = d.toLocaleDateString('en-IN', { month: 'short' });
      const cur = monthBuckets.get(label) || { month: label, generated: 0, accepted: 0, rejected: 0, value: 0 };
      const ver = q.versions.find((v) => v.id === q.currentVersionId) || q.versions[0];
      cur.generated += 1;
      cur.value += Math.round(ver?.finalAmount || 0);
      if (q.status === 'ACCEPTED_BY_CUSTOMER') cur.accepted += 1;
      if (q.status === 'REJECTED_BY_CUSTOMER' || q.status === 'REJECTED_BY_COMPANY') cur.rejected += 1;
      monthBuckets.set(label, cur);
    }

    // Popular services from quotation items
    const serviceCounts = new Map<string, number>();
    for (const q of compQuotes) {
      const ver = q.versions.find((v) => v.id === q.currentVersionId) || q.versions[0];
      for (const item of ver?.items || []) {
        if (item.included) {
          serviceCounts.set(item.featureName, (serviceCounts.get(item.featureName) || 0) + 1);
        }
      }
    }
    const popularFeatures = Array.from(serviceCounts.entries())
      .map(([name, count]) => ({ name: name.slice(0, 22), count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Review distribution
    const compReviews = reviews.filter(
      (r) => r.companyId === company.id && r.moderationStatus === 'VISIBLE'
    );
    const ratingDist = [5, 4, 3, 2, 1].map((stars) => ({
      name: `${stars}★`,
      count: compReviews.filter((r) => Math.round(r.overallRating) === stars).length,
    }));

    return {
      totalInquiries: compInq.length,
      activeConvs: compConvs.length,
      generatedQuotes: compQuotes.length,
      pendingCount: pendingApprovals.length,
      acceptedCount: accepted.length,
      rejectedCount: rejected.length,
      conversionRate,
      avgQuoteValue,
      monthlyData: Array.from(monthBuckets.values()),
      popularFeatures,
      ratingDist,
    };
  }, [company, inquiries, conversations, quotations, reviews]);

  if (!company || !stats) return null;

  const PIE_COLORS = ['#FF6B00', '#FFD60A', '#0A0A0A', '#737373', '#d4d4d4'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge tone="orange">Company Dashboard</Badge>
          <h1 className="text-2xl font-extrabold text-[#0A0A0A] mt-1">
            {company.name} Overview
          </h1>
          <p className="text-sm text-neutral-500">
            Metrics derived live from stored inquiries, quotations, approvals, and verified reviews.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/company/pricing">
            <Button variant="outline" size="sm">
              Manage Pricing Catalog
            </Button>
          </Link>
          <Link to="/company/approvals">
            <Button variant="primary" size="sm">
              Pending Approvals ({stats.pendingCount})
            </Button>
          </Link>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Inquiries', value: stats.totalInquiries, icon: Inbox },
          { label: 'Active Conversations', value: stats.activeConvs, icon: MessageSquare },
          { label: 'Quotations Generated', value: stats.generatedQuotes, icon: FileText },
          { label: 'Pending Approvals', value: stats.pendingCount, icon: Clock },
          { label: 'Accepted Proposals', value: stats.acceptedCount, icon: CheckCircle2 },
          { label: 'Rejected Proposals', value: stats.rejectedCount, icon: XCircle },
          { label: 'Conversion Rate', value: `${stats.conversionRate}%`, icon: TrendingUp },
          {
            label: 'Avg Quotation Value',
            value: formatCurrency(stats.avgQuoteValue, company.pricingRule.currency),
            icon: FileText,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} padding="sm">
              <div className="flex items-center justify-between text-xs text-neutral-500">
                <span>{kpi.label}</span>
                <Icon className="w-4 h-4 text-[#FF6B00]" />
              </div>
              <p className="text-2xl font-extrabold text-[#0A0A0A] mt-2">{kpi.value}</p>
            </Card>
          );
        })}
      </div>

      {/* Customer Rating Highlight */}
      <Card dark className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-[#FF6B00] text-white">
            <Star className="w-5 h-5 fill-[#FFD60A]" />
          </div>
          <div>
            <p className="text-xs text-neutral-400 uppercase font-bold">Verified Customer Rating</p>
            <p className="text-xl font-extrabold text-white">
              {company.averageRating !== null
                ? `${company.averageRating.toFixed(1)} ★ (${company.reviewCount} verified reviews)`
                : 'No Reviews Yet (New Company)'}
            </p>
          </div>
        </div>
        <Link to="/company/analytics">
          <Button variant="yellow" size="sm">
            Open Full Analytics & ML Feedback
          </Button>
        </Link>
      </Card>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-sm font-bold text-[#0A0A0A] mb-4">
            Monthly Quotation Activity & Acceptance Trends
          </h2>
          {stats.monthlyData.length === 0 ? (
            <p className="text-xs text-neutral-500 py-16 text-center">No quotation activity recorded yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="generated" name="Generated" fill="#0A0A0A" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="accepted" name="Accepted" fill="#FF6B00" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="rejected" name="Rejected" fill="#FFD60A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-sm font-bold text-[#0A0A0A] mb-4">
            Quotation Values by Month ({company.pricingRule.currency})
          </h2>
          {stats.monthlyData.length === 0 ? (
            <p className="text-xs text-neutral-500 py-16 text-center">No quotation value history yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="value" name="Total Quote Value" fill="#FF6B00" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-sm font-bold text-[#0A0A0A] mb-4">Most Quoted Features</h2>
          {stats.popularFeatures.length === 0 ? (
            <p className="text-xs text-neutral-500 py-12 text-center">No feature quotation data yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.popularFeatures} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" width={140} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0A0A0A" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-sm font-bold text-[#0A0A0A] mb-4">Customer Review Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.ratingDist.filter((d) => d.count > 0).length > 0 ? stats.ratingDist : [{ name: 'No Reviews', count: 1 }]}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {stats.ratingDist.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};
