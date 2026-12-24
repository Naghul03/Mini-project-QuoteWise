import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { QuotationStatusBadge, DealStatusBadge } from '@/components/ui/StatusBadge';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { formatCurrency, formatDate } from '@/utils/format';

export const CustomerQuotationsPage: React.FC = () => {
  const { getCurrentUser, quotations, companies, deals } = useQuoteWiseStore();
  const user = getCurrentUser();
  if (!user) return null;

  // Customer only sees quotations once approved & sent (never internal DRAFT/PENDING_REVIEW)
  const visibleQuotations = quotations.filter(
    (q) =>
      q.customerId === user.id &&
      [
        'SENT_TO_CUSTOMER',
        'UNDER_NEGOTIATION',
        'REVISION_REQUESTED',
        'ACCEPTED_BY_CUSTOMER',
        'REJECTED_BY_CUSTOMER',
        'EXPIRED',
      ].includes(q.status)
  );

  const myDeals = deals.filter((d) => d.customerId === user.id);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0A0A0A]">My Quotations</h1>
          <p className="text-sm text-neutral-500">
            Review approved quotations, inspect version history, negotiate scope, or accept deals.
          </p>
        </div>
        <Link to="/customer/compare">
          <Button variant="outline" size="sm">
            Compare Side-by-Side
          </Button>
        </Link>
      </div>

      {visibleQuotations.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-6 h-6" />}
          title="No approved quotations yet"
          description="Once a company administrator reviews and approves a quotation for your project, it will appear here."
        />
      ) : (
        <div className="grid gap-4">
          {visibleQuotations.map((q) => {
            const comp = companies.find((c) => c.id === q.companyId);
            const ver = q.versions.find((v) => v.id === q.currentVersionId) || q.versions[0];
            return (
              <Card key={q.id} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-neutral-500">
                      {q.quotationNumber}
                    </span>
                    <span className="text-base font-extrabold text-[#0A0A0A]">
                      {q.projectTitle}
                    </span>
                    <QuotationStatusBadge status={q.status} />
                  </div>
                  <p className="text-xs text-neutral-600">
                    From <strong>{comp?.name}</strong> · Version {ver.versionNumber} · Delivery:{' '}
                    {ver.estimatedDeliveryTimeline} · Valid until {ver.validityDate}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xl font-extrabold text-[#0A0A0A]">
                      {formatCurrency(ver.finalAmount, ver.pricingRuleSnapshot.currency)}
                    </p>
                    <p className="text-[11px] text-neutral-500">
                      {ver.totalHours} est. hrs · {ver.items.filter((i) => i.included).length} items
                    </p>
                  </div>
                  <Link to={`/customer/quotations/${q.id}`}>
                    <Button size="sm" variant="primary" icon={<ArrowRight className="w-4 h-4" />}>
                      Open Quote
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Active & Completed Deals */}
      {myDeals.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-extrabold text-[#0A0A0A] flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" /> Confirmed & Completed Deals
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {myDeals.map((d) => {
              const comp = companies.find((c) => c.id === d.companyId);
              return (
                <Card key={d.id} className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#0A0A0A]">{d.projectTitle}</span>
                    <DealStatusBadge status={d.lifecycleStatus} />
                  </div>
                  <p className="text-xs text-neutral-600">
                    {comp?.name} · Agreed: <strong>{formatCurrency(d.agreedAmount, d.currency)}</strong>{' '}
                    (v{d.acceptedVersionNumber}) · Confirmed {formatDate(d.confirmedAt)}
                  </p>
                  {d.lifecycleStatus === 'COMPLETED' && (
                    <Link
                      to="/customer/reviews"
                      className="inline-block text-xs font-bold text-[#FF6B00] hover:underline pt-1"
                    >
                      Submit / View Verified Review →
                    </Link>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
