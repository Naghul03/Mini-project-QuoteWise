import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Printer,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Handshake,
  History,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { QuotationStatusBadge, DealStatusBadge } from '@/components/ui/StatusBadge';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { mockAIProvider } from '@/services/ai/MockAIProvider';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { toast } from '@/components/ui/Toast';

export const QuotationDocumentPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    getCurrentUser,
    quotations,
    companies,
    users,
    negotiations,
    deals,
    customerRespondQuotation,
    submitCounterOffer,
    updateDealLifecycle,
  } = useQuoteWiseStore();

  const currentUser = getCurrentUser();
  const quotation = quotations.find((q) => q.id === id);

  const [acceptOpen, setAcceptOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [negotiateOpen, setNegotiateOpen] = useState(false);
  const [proposedBudget, setProposedBudget] = useState('');
  const [requestedDiscount, setRequestedDiscount] = useState('');
  const [requestedTimeline, setRequestedTimeline] = useState('');
  const [negMessage, setNegMessage] = useState('');
  const [removedOptionalIds, setRemovedOptionalIds] = useState<string[]>([]);

  if (!quotation || !currentUser) {
    return (
      <Card>
        <p className="text-sm font-bold">Quotation not found.</p>
        <Link to="/customer/quotations" className="text-xs text-[#FF6B00] mt-2 inline-block">
          ← Back to Quotations
        </Link>
      </Card>
    );
  }

  const company = companies.find((c) => c.id === quotation.companyId);
  const customer = users.find((u) => u.id === quotation.customerId);
  const currentVersion =
    quotation.versions.find((v) => v.id === quotation.currentVersionId) ||
    quotation.versions[quotation.versions.length - 1];
  const negotiation = negotiations.find((n) => n.quotationId === quotation.id);
  const deal = deals.find((d) => d.quotationId === quotation.id);

  const canRespond =
    quotation.status === 'SENT_TO_CUSTOMER' || quotation.status === 'UNDER_NEGOTIATION';

  const aiAdvice = mockAIProvider.assistNegotiation({
    quotation,
    targetBudget: proposedBudget ? Number(proposedBudget) : undefined,
    customerMessage: negMessage,
  });

  const handleSubmitNegotiation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!negMessage.trim()) {
      toast.error('Enter a negotiation message');
      return;
    }
    try {
      await submitCounterOffer({
        quotationId: quotation.id,
        proposedBudget: proposedBudget ? Number(proposedBudget) : undefined,
        requestedDiscountPercent: requestedDiscount ? Number(requestedDiscount) : undefined,
        requestedTimeline: requestedTimeline || undefined,
        removedOptionalItemIds: removedOptionalIds,
        message: negMessage.trim(),
      });
      setNegotiateOpen(false);
      toast.success(
        'Counteroffer submitted',
        `${company?.name} Administrator has been notified to review and revise.`
      );
    } catch (err) {
      toast.error('Counteroffer failed', err instanceof Error ? err.message : 'Error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Toolbar (Hidden in Print) */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-2">
          <Link to="/customer/quotations">
            <Button variant="outline" size="sm">
              ← All Quotations
            </Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            icon={<MessageSquare className="w-4 h-4" />}
            onClick={() => navigate(`/customer/conversations?id=${quotation.conversationId}`)}
          >
            Return to Conversation
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={<Printer className="w-4 h-4" />}
            onClick={() => window.print()}
          >
            Download / Print PDF
          </Button>
          {canRespond && (
            <>
              <Button
                variant="yellow"
                size="sm"
                icon={<Handshake className="w-4 h-4" />}
                onClick={() => setNegotiateOpen(true)}
              >
                Negotiate / Request Changes
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon={<XCircle className="w-4 h-4" />}
                onClick={() => setRejectOpen(true)}
              >
                Reject
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={<CheckCircle2 className="w-4 h-4" />}
                onClick={() => setAcceptOpen(true)}
              >
                Accept Quotation
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Deal Confirmation Banner */}
      {deal && (
        <Card dark className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge tone="yellow">Deal Confirmed</Badge>
              <DealStatusBadge status={deal.lifecycleStatus} />
            </div>
            <p className="text-sm font-bold text-white">
              Accepted Quotation v{deal.acceptedVersionNumber} ·{' '}
              {formatCurrency(deal.agreedAmount, deal.currency)}
            </p>
            <p className="text-xs text-neutral-400">
              Timeline: {deal.agreedTimeline} · Confirmed {formatDateTime(deal.confirmedAt)}
            </p>
          </div>
          {deal.lifecycleStatus !== 'COMPLETED' ? (
            <Button
              variant="primary"
              size="sm"
              onClick={async () => {
                await updateDealLifecycle(deal.id, 'COMPLETED');
                toast.success('Service marked Completed!', 'You can now submit a verified review.');
              }}
            >
              Confirm Service Completion
            </Button>
          ) : (
            <Link to="/customer/reviews">
              <Button variant="yellow" size="sm">
                Leave Verified Review
              </Button>
            </Link>
          )}
        </Card>
      )}

      {/* Printable Quotation Document */}
      <Card padding="lg" className="print-container space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-neutral-200">
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-extrabold"
              style={{ backgroundColor: company?.logoColor || '#0A0A0A' }}
            >
              {company?.logoText}
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#0A0A0A]">{company?.name}</h1>
              <p className="text-xs text-neutral-500">
                {company?.location} · {company?.businessEmail}
              </p>
            </div>
          </div>
          <div className="sm:text-right space-y-1">
            <div className="flex sm:justify-end items-center gap-2">
              <span className="font-mono text-sm font-extrabold text-[#0A0A0A]">
                {quotation.quotationNumber}
              </span>
              <QuotationStatusBadge status={quotation.status} />
            </div>
            <p className="text-xs text-neutral-500">
              Version {currentVersion.versionNumber} · Valid until {currentVersion.validityDate}
            </p>
            <p className="text-xs text-neutral-500">
              Prepared for: <strong>{customer?.name}</strong>
            </p>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-extrabold text-[#0A0A0A]">{quotation.projectTitle}</h2>
          <p className="text-sm text-neutral-600 mt-1 leading-relaxed">{quotation.projectScope}</p>
        </div>

        {/* Feature-by-Feature Breakdown */}
        <div className="overflow-x-auto border border-neutral-200 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 text-neutral-600 uppercase border-b border-neutral-200">
              <tr>
                <th className="px-4 py-3 font-bold">Feature</th>
                <th className="px-4 py-3 font-bold">Method</th>
                <th className="px-4 py-3 font-bold">Complexity / Risk</th>
                <th className="px-4 py-3 font-bold text-right">Est. Hours</th>
                <th className="px-4 py-3 font-bold text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {currentVersion.items.map((item) => (
                <tr key={item.id} className={!item.included ? 'opacity-45 bg-neutral-50' : ''}>
                  <td className="px-4 py-3">
                    <span className="font-bold text-[#0A0A0A]">{item.featureName}</span>
                    {item.optional && (
                      <Badge tone="yellow" className="ml-2">
                        {item.included ? 'Optional (Included)' : 'Excluded'}
                      </Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-neutral-600">{item.pricingMethod}</td>
                  <td className="px-4 py-3">
                    {item.complexity} / {item.risk}
                  </td>
                  <td className="px-4 py-3 text-right">{item.estimatedHours}h</td>
                  <td className="px-4 py-3 text-right font-bold text-[#0A0A0A]">
                    {formatCurrency(item.lineTotal, currentVersion.pricingRuleSnapshot.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals Summary */}
        <div className="flex flex-col sm:flex-row justify-between gap-6 pt-2">
          <div className="space-y-3 text-xs flex-1">
            <div>
              <p className="font-bold text-[#0A0A0A] uppercase tracking-wider">Assumptions</p>
              <ul className="list-disc pl-4 text-neutral-600 mt-1 space-y-0.5">
                {currentVersion.assumptions.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-bold text-[#0A0A0A] uppercase tracking-wider">Exclusions</p>
              <ul className="list-disc pl-4 text-neutral-600 mt-1 space-y-0.5">
                {currentVersion.exclusions.map((ex, i) => (
                  <li key={i}>{ex}</li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-neutral-50">
                <span className="text-neutral-500">Delivery Estimate</span>
                <p className="font-bold text-[#0A0A0A] mt-0.5">
                  {currentVersion.estimatedDeliveryTimeline}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-neutral-50">
                <span className="text-neutral-500">Payment Terms</span>
                <p className="font-bold text-[#0A0A0A] mt-0.5">{currentVersion.paymentTerms}</p>
              </div>
            </div>
          </div>

          <div className="sm:w-72 p-4 rounded-2xl bg-[#0A0A0A] text-white space-y-2 text-xs self-start">
            <div className="flex justify-between text-neutral-300">
              <span>Estimated Effort</span>
              <span>{currentVersion.totalHours} hrs</span>
            </div>
            <div className="flex justify-between text-neutral-300">
              <span>Subtotal</span>
              <span>
                {formatCurrency(currentVersion.subtotal, currentVersion.pricingRuleSnapshot.currency)}
              </span>
            </div>
            <div className="flex justify-between text-emerald-400">
              <span>Discount ({currentVersion.discountPercent}%)</span>
              <span>
                -{formatCurrency(currentVersion.discountAmount, currentVersion.pricingRuleSnapshot.currency)}
              </span>
            </div>
            <div className="flex justify-between text-neutral-300">
              <span>Tax ({currentVersion.taxPercent}%)</span>
              <span>
                {formatCurrency(currentVersion.taxAmount, currentVersion.pricingRuleSnapshot.currency)}
              </span>
            </div>
            <div className="pt-2.5 border-t border-white/15 flex justify-between items-center text-base font-extrabold">
              <span className="text-[#FFD60A]">Final Total</span>
              <span>
                {formatCurrency(currentVersion.finalAmount, currentVersion.pricingRuleSnapshot.currency)}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Negotiation History & Revision History */}
      <div className="grid md:grid-cols-2 gap-6 no-print">
        <Card>
          <h3 className="text-sm font-bold text-[#0A0A0A] flex items-center gap-2 mb-3">
            <Handshake className="w-4 h-4 text-[#FF6B00]" /> Negotiation History
          </h3>
          {!negotiation || negotiation.offers.length === 0 ? (
            <p className="text-xs text-neutral-500">No counteroffers submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {negotiation.offers.map((offer) => (
                <div key={offer.id} className="p-3 rounded-xl border border-neutral-200 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0A0A0A]">
                      {offer.senderName} ({offer.senderRole})
                    </span>
                    <Badge tone={offer.status === 'ACCEPTED' ? 'success' : 'yellow'}>
                      {offer.status}
                    </Badge>
                  </div>
                  <p className="text-neutral-700">{offer.message}</p>
                  {offer.proposedBudget && (
                    <p className="text-[11px] font-semibold text-[#FF6B00]">
                      Proposed Budget: {formatCurrency(offer.proposedBudget)}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h3 className="text-sm font-bold text-[#0A0A0A] flex items-center gap-2 mb-3">
            <History className="w-4 h-4 text-[#FF6B00]" /> Quotation Revision History
          </h3>
          <div className="space-y-2.5">
            {quotation.versions
              .slice()
              .reverse()
              .map((v) => (
                <div
                  key={v.id}
                  className="p-3 rounded-xl border border-neutral-200 text-xs flex items-center justify-between"
                >
                  <div>
                    <p className="font-bold text-[#0A0A0A]">
                      Version {v.versionNumber} · {formatCurrency(v.finalAmount, v.pricingRuleSnapshot.currency)}
                    </p>
                    <p className="text-neutral-500">{v.changeSummary}</p>
                    <p className="text-[11px] text-neutral-400">
                      {formatDateTime(v.createdAt)} by {v.createdBy}
                    </p>
                  </div>
                  <QuotationStatusBadge status={v.status} />
                </div>
              ))}
          </div>
        </Card>
      </div>

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        open={acceptOpen}
        onClose={() => setAcceptOpen(false)}
        onConfirm={async () => {
          try {
            await customerRespondQuotation(quotation.id, 'ACCEPT');
            toast.success(
              `Quotation ${quotation.quotationNumber} Accepted!`,
              'Deal recorded and company administrator notified.'
            );
          } catch (err) {
            toast.error('Could not accept quotation', err instanceof Error ? err.message : 'Error');
          }
        }}
        title="Accept Approved Quotation?"
        description={`Confirming accepts ${quotation.quotationNumber} v${currentVersion.versionNumber} for ${formatCurrency(
          currentVersion.finalAmount,
          currentVersion.pricingRuleSnapshot.currency
        )} and locks the agreed scope.`}
        confirmLabel="Confirm & Accept Deal"
      />

      <ConfirmDialog
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        onConfirm={async () => {
          await customerRespondQuotation(quotation.id, 'REJECT', rejectReason);
          toast.info('Quotation declined');
        }}
        title="Decline Quotation?"
        description="Optionally provide a reason so the company understands your decision."
        confirmLabel="Decline Quotation"
        variant="danger"
      >
        <Input
          placeholder="Optional reason (e.g. budget or timeline mismatch)"
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
        />
      </ConfirmDialog>

      {/* Negotiate Modal */}
      <Modal
        open={negotiateOpen}
        onClose={() => setNegotiateOpen(false)}
        title="Negotiate Price or Scope"
        description="Propose a target budget, timeline, or optional-feature changes. QuoteWise AI cannot approve discounts—your proposal is sent to the Company Administrator."
        size="lg"
      >
        <form onSubmit={handleSubmitNegotiation} className="space-y-4">
          <div className="p-3 rounded-xl bg-[#0A0A0A] text-white text-xs space-y-1.5">
            <p className="font-bold text-[#FFD60A] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Simulated AI Negotiation Advisor
            </p>
            {aiAdvice.suggestions.map((s, i) => (
              <p key={i} className="text-neutral-300 leading-relaxed">
                • {s}
              </p>
            ))}
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <Input
              label="Target Maximum Budget (₹)"
              type="number"
              placeholder="e.g. 195000"
              value={proposedBudget}
              onChange={(e) => setProposedBudget(e.target.value)}
            />
            <Input
              label="Requested Discount (%)"
              type="number"
              placeholder="e.g. 8"
              value={requestedDiscount}
              onChange={(e) => setRequestedDiscount(e.target.value)}
            />
            <Input
              label="Preferred Timeline"
              placeholder="e.g. 8 weeks"
              value={requestedTimeline}
              onChange={(e) => setRequestedTimeline(e.target.value)}
            />
          </div>

          {currentVersion.items.some((i) => i.optional) && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-neutral-700">
                Optional Features You Can Defer to Phase 2:
              </p>
              {currentVersion.items
                .filter((i) => i.optional)
                .map((opt) => {
                  const removed = removedOptionalIds.includes(opt.id);
                  return (
                    <label
                      key={opt.id}
                      className="flex items-center justify-between p-2.5 rounded-xl border border-neutral-200 text-xs cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={removed}
                          onChange={() =>
                            setRemovedOptionalIds((prev) =>
                              prev.includes(opt.id)
                                ? prev.filter((x) => x !== opt.id)
                                : [...prev, opt.id]
                            )
                          }
                        />
                        Defer: <strong>{opt.featureName}</strong>
                      </span>
                      <span className="font-bold text-emerald-700">
                        -{formatCurrency(opt.lineTotal)}
                      </span>
                    </label>
                  );
                })}
            </div>
          )}

          <Textarea
            label="Message to Company Administrator *"
            rows={3}
            placeholder="Explain your target budget, preferred feature trade-offs, or timeline request..."
            value={negMessage}
            onChange={(e) => setNegMessage(e.target.value)}
            required
          />

          <div className="flex items-center gap-2 text-[11px] text-neutral-500">
            <AlertCircle className="w-3.5 h-3.5 text-[#FF6B00]" />
            <span>
              Submitting creates a formal counteroffer record requiring Company Administrator approval.
            </span>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setNegotiateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Submit Counteroffer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
