import React, { useState } from 'react';
import { Handshake, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { recalculateTotals, validateFeatureDependencies } from '@/services/estimation/quotationEngine';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { toast } from '@/components/ui/Toast';
import type { QuotationItem } from '@/types/domain';

export const CompanyNegotiationsPage: React.FC = () => {
  const {
    getCurrentUser,
    negotiations,
    quotations,
    users,
    companyRespondNegotiation,
  } = useQuoteWiseStore();

  const user = getCurrentUser();
  if (!user?.companyId) return null;

  const companyNegs = negotiations.filter((n) => n.companyId === user.companyId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A]">
          Customer Negotiations & Counteroffers
        </h1>
        <p className="text-sm text-neutral-500">
          Toggle optional features interactively, validate dependencies, and issue approved revised quotation versions.
        </p>
      </div>

      {companyNegs.length === 0 ? (
        <EmptyState
          icon={<Handshake className="w-6 h-6" />}
          title="No active negotiations"
          description="When a customer submits a counteroffer or requests scope adjustments, you can respond here."
        />
      ) : (
        <div className="space-y-6">
          {companyNegs.map((neg) => {
            const quotation = quotations.find((q) => q.id === neg.quotationId);
            const customer = users.find((u) => u.id === neg.customerId);
            if (!quotation) return null;
            return (
              <NegotiationEditorCard
                key={neg.id}
                negotiation={neg}
                quotation={quotation}
                customerName={customer?.name || 'Customer'}
                onRespond={companyRespondNegotiation}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

interface NegotiationEditorCardProps {
  negotiation: ReturnType<typeof useQuoteWiseStore.getState>['negotiations'][number];
  quotation: ReturnType<typeof useQuoteWiseStore.getState>['quotations'][number];
  customerName: string;
  onRespond: ReturnType<typeof useQuoteWiseStore.getState>['companyRespondNegotiation'];
}

const NegotiationEditorCard: React.FC<NegotiationEditorCardProps> = ({
  negotiation,
  quotation,
  customerName,
  onRespond,
}) => {
  const currentVer =
    quotation.versions.find((v) => v.id === quotation.currentVersionId) ||
    quotation.versions[quotation.versions.length - 1];

  const [items, setItems] = useState<QuotationItem[]>(currentVer.items);
  const [discountPercent, setDiscountPercent] = useState<number>(currentVer.discountPercent);
  const [timeline, setTimeline] = useState(currentVer.estimatedDeliveryTimeline);
  const [responseMsg, setResponseMsg] = useState(
    'We adjusted optional scope and applied a partner discount while keeping core deliverables intact.'
  );

  const latestCustomerOffer = [...negotiation.offers]
    .reverse()
    .find((o) => o.senderRole === 'CUSTOMER');

  const depViolations = validateFeatureDependencies(items);
  let liveTotals = {
    subtotal: currentVer.subtotal,
    discountAmount: currentVer.discountAmount,
    taxAmount: currentVer.taxAmount,
    finalAmount: currentVer.finalAmount,
  };
  let calcError = '';
  try {
    liveTotals = recalculateTotals(items, currentVer.pricingRuleSnapshot, discountPercent);
  } catch (err) {
    calcError = err instanceof Error ? err.message : 'Invalid discount or pricing input';
  }

  const handleAction = async (action: 'ACCEPT' | 'REJECT' | 'REVISE') => {
    if (!latestCustomerOffer) return;
    try {
      await onRespond({
        quotationId: quotation.id,
        offerId: latestCustomerOffer.id,
        action,
        revisedItems: items,
        revisedDiscountPercent: discountPercent,
        revisedTimeline: timeline,
        message: responseMsg,
        autoApproveAndSend: true,
      });
      toast.success(
        action === 'REJECT'
          ? 'Counteroffer rejected'
          : `Revised Quotation v${quotation.versions.length + 1} Approved & Sent!`
      );
    } catch (err) {
      toast.error('Cannot issue revision', err instanceof Error ? err.message : 'Error');
    }
  };

  return (
    <Card className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-neutral-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-neutral-500">
              {quotation.quotationNumber}
            </span>
            <h2 className="text-lg font-extrabold text-[#0A0A0A]">{quotation.projectTitle}</h2>
            <Badge tone={negotiation.status === 'OPEN' ? 'yellow' : 'success'}>
              {negotiation.status}
            </Badge>
          </div>
          <p className="text-xs text-neutral-500">
            Customer: {customerName} · Current v{currentVer.versionNumber} Total:{' '}
            <strong>
              {formatCurrency(currentVer.finalAmount, currentVer.pricingRuleSnapshot.currency)}
            </strong>
          </p>
        </div>
      </div>

      {/* Offer History */}
      <div className="space-y-2">
        {negotiation.offers.map((offer) => (
          <div
            key={offer.id}
            className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-xs space-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#0A0A0A]">
                {offer.senderName} ({offer.senderRole})
              </span>
              <span className="text-[11px] text-neutral-400">{formatDateTime(offer.createdAt)}</span>
            </div>
            <p className="text-neutral-700">{offer.message}</p>
            <div className="flex flex-wrap gap-3 text-[11px] font-semibold text-[#FF6B00]">
              {offer.proposedBudget && (
                <span>Target Budget: {formatCurrency(offer.proposedBudget)}</span>
              )}
              {offer.requestedDiscountPercent !== undefined && (
                <span>Requested Discount: {offer.requestedDiscountPercent}%</span>
              )}
              {offer.requestedTimeline && <span>Requested Timeline: {offer.requestedTimeline}</span>}
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Scope & Pricing Editor */}
      {negotiation.status === 'OPEN' && latestCustomerOffer && (
        <div className="p-4 rounded-2xl border border-neutral-200 bg-white space-y-4">
          <h3 className="text-sm font-bold text-[#0A0A0A]">
            Interactive Revision Builder (Creates v{quotation.versions.length + 1})
          </h3>
          <div className="space-y-2">
            {items.map((item, idx) => (
              <label
                key={item.id}
                className="flex items-center justify-between p-2.5 rounded-xl border border-neutral-200 text-xs cursor-pointer hover:bg-neutral-50"
              >
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={item.included}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, included: e.target.checked } : x))
                      )
                    }
                  />
                  <span className="font-semibold text-[#0A0A0A]">{item.featureName}</span>
                  {item.optional && <Badge tone="yellow">Optional</Badge>}
                </span>
                <span className="font-bold">
                  {formatCurrency(item.lineTotal, currentVer.pricingRuleSnapshot.currency)}
                </span>
              </label>
            ))}
          </div>

          {depViolations.length > 0 && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{depViolations[0]}</span>
            </div>
          )}
          {calcError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
              {calcError}
            </div>
          )}

          <div className="grid sm:grid-cols-3 gap-3">
            <Input
              label={`Partner Discount % (Max ${currentVer.pricingRuleSnapshot.maxDiscountPercent}%)`}
              type="number"
              min={0}
              max={currentVer.pricingRuleSnapshot.maxDiscountPercent}
              value={discountPercent}
              onChange={(e) => setDiscountPercent(Number(e.target.value) || 0)}
            />
            <Input
              label="Revised Delivery Timeline"
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
            />
            <div className="p-3 rounded-xl bg-[#0A0A0A] text-white flex flex-col justify-center">
              <span className="text-[11px] text-neutral-400">Revised Final Total</span>
              <span className="text-lg font-extrabold text-[#FFD60A]">
                {formatCurrency(liveTotals.finalAmount, currentVer.pricingRuleSnapshot.currency)}
              </span>
            </div>
          </div>

          <Input
            label="Response Message to Customer"
            value={responseMsg}
            onChange={(e) => setResponseMsg(e.target.value)}
          />

          <div className="flex flex-wrap justify-end gap-2">
            <Button
              variant="danger"
              size="sm"
              icon={<XCircle className="w-4 h-4" />}
              onClick={() => handleAction('REJECT')}
            >
              Reject Counteroffer
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={depViolations.length > 0 || Boolean(calcError)}
              icon={<CheckCircle2 className="w-4 h-4" />}
              onClick={() => handleAction('REVISE')}
            >
              Approve & Send Revised Quotation v{quotation.versions.length + 1}
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
};
