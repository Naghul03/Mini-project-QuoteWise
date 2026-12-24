import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Send,
  History,
  Save,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { QuotationStatusBadge } from '@/components/ui/StatusBadge';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { recalculateTotals } from '@/services/estimation/quotationEngine';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { toast } from '@/components/ui/Toast';
import type { ComplexityLevel, QuotationItem, RiskLevel } from '@/types/domain';

export const CompanyQuotationsListPage: React.FC = () => {
  const { getCurrentUser, quotations, users } = useQuoteWiseStore();
  const user = getCurrentUser();
  if (!user?.companyId) return null;

  const list = quotations.filter((q) => q.companyId === user.companyId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Company Quotations</h1>
        <p className="text-sm text-neutral-500">
          Manage internal drafts, pending approvals, and approved customer quotes.
        </p>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="w-6 h-6" />}
          title="No quotations generated yet"
          description="Open a customer conversation and click 'Generate Draft Quotation' to run the pricing engine."
        />
      ) : (
        <div className="space-y-3">
          {list.map((q) => {
            const cust = users.find((u) => u.id === q.customerId);
            const ver = q.versions.find((v) => v.id === q.currentVersionId) || q.versions[0];
            return (
              <Card
                key={q.id}
                padding="sm"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-neutral-500">
                      {q.quotationNumber}
                    </span>
                    <span className="font-bold text-sm text-[#0A0A0A]">{q.projectTitle}</span>
                    <QuotationStatusBadge status={q.status} />
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Customer: {cust?.name} · v{ver.versionNumber} · {ver.totalHours} hrs
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-extrabold text-base text-[#0A0A0A]">
                    {formatCurrency(ver.finalAmount, ver.pricingRuleSnapshot.currency)}
                  </span>
                  <Link to={`/company/quotations/${q.id}`}>
                    <Button size="xs" variant="primary" icon={<ArrowRight className="w-3.5 h-3.5" />}>
                      Review / Edit
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const CompanyApprovalsPage: React.FC = () => {
  const { getCurrentUser, quotations, users } = useQuoteWiseStore();
  const user = getCurrentUser();
  if (!user?.companyId) return null;

  const pending = quotations.filter(
    (q) =>
      q.companyId === user.companyId &&
      (q.status === 'PENDING_REVIEW' || q.status === 'DRAFT' || q.status === 'REVISION_REQUESTED')
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Pending Approvals</h1>
        <p className="text-sm text-neutral-500">
          Human-in-the-loop gate: unapproved quotations can never be sent to customers.
        </p>
      </div>

      {pending.length === 0 ? (
        <EmptyState
          icon={<Clock className="w-6 h-6" />}
          title="No quotations waiting for approval"
          description="All generated quotations have been reviewed."
        />
      ) : (
        <div className="space-y-3">
          {pending.map((q) => {
            const cust = users.find((u) => u.id === q.customerId);
            const ver = q.versions.find((v) => v.id === q.currentVersionId) || q.versions[0];
            return (
              <Card
                key={q.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-amber-200"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-neutral-500">
                      {q.quotationNumber}
                    </span>
                    <span className="font-bold text-base text-[#0A0A0A]">{q.projectTitle}</span>
                    <QuotationStatusBadge status={q.status} />
                  </div>
                  <p className="text-xs text-neutral-600 mt-1">
                    For {cust?.name} · Created by {ver.createdBy} ·{' '}
                    {formatCurrency(ver.finalAmount, ver.pricingRuleSnapshot.currency)}
                  </p>
                </div>
                <Link to={`/company/quotations/${q.id}`}>
                  <Button size="sm" variant="primary">
                    Inspect & Approve
                  </Button>
                </Link>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const CompanyQuotationEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    getCurrentUser,
    quotations,
    users,
    requirements,
    auditLogs,
    editDraftQuotation,
    submitQuotationForReview,
    reviewQuotation,
    sendApprovedQuotationToCustomer,
  } = useQuoteWiseStore();

  const user = getCurrentUser();
  const quotation = quotations.find((q) => q.id === id);

  const ver =
    quotation?.versions.find((v) => v.id === quotation.currentVersionId) ||
    quotation?.versions[0];

  const [items, setItems] = useState<QuotationItem[]>(ver?.items || []);
  const [discountPercent, setDiscountPercent] = useState<number>(ver?.discountPercent || 0);
  const [timeline, setTimeline] = useState(ver?.estimatedDeliveryTimeline || '8 weeks');
  const [paymentTerms, setPaymentTerms] = useState(ver?.paymentTerms || '');
  const [assumptionsText, setAssumptionsText] = useState((ver?.assumptions || []).join('\n'));
  const [exclusionsText, setExclusionsText] = useState((ver?.exclusions || []).join('\n'));
  const [editReason, setEditReason] = useState('');
  const [decisionReason, setDecisionReason] = useState('');

  useEffect(() => {
    if (!ver) return;
    setItems(ver.items || []);
    setDiscountPercent(ver.discountPercent || 0);
    setTimeline(ver.estimatedDeliveryTimeline || '8 weeks');
    setPaymentTerms(ver.paymentTerms || '');
    setAssumptionsText((ver.assumptions || []).join('\n'));
    setExclusionsText((ver.exclusions || []).join('\n'));
  }, [ver?.id]);

  if (!quotation || !ver || !user) {
    return <Card>Quotation not found.</Card>;
  }

  if (user.companyId && user.companyId !== quotation.companyId) {
    return (
      <Card className="border-red-300 bg-red-50 text-red-800">
        Access denied: Tenant isolation prevents viewing another organization’s quotation.
      </Card>
    );
  }

  const customer = users.find((u) => u.id === quotation.customerId);
  const convReqs = requirements.filter((r) => r.conversationId === quotation.conversationId);
  const unresolvedReqs = convReqs.filter((r) => r.status === 'NEEDS_CLARIFICATION');
  const quoteLogs = auditLogs.filter((a) => a.entityId === quotation.id);

  let previewTotals = {
    subtotal: ver.subtotal,
    discountAmount: ver.discountAmount,
    taxAmount: ver.taxAmount,
    finalAmount: ver.finalAmount,
    totalHours: ver.totalHours,
  };
  let calcError = '';
  try {
    previewTotals = recalculateTotals(items, ver.pricingRuleSnapshot, discountPercent);
  } catch (err) {
    calcError = err instanceof Error ? err.message : 'Invalid pricing calculation';
  }

  const handleSaveEdits = async () => {
    try {
      await editDraftQuotation(quotation.id, {
        items,
        discountPercent,
        estimatedDeliveryTimeline: timeline,
        paymentTerms,
        assumptions: assumptionsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        exclusions: exclusionsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        reason: editReason || 'Administrator edited scope & effort',
      });
      toast.success('Quotation recalculated & saved', 'Audit trail entry recorded.');
    } catch (err) {
      toast.error('Validation Error', err instanceof Error ? err.message : 'Unable to save');
    }
  };

  const handleApproveAndSend = async (sendNow: boolean) => {
    try {
      await handleSaveEdits();
      await reviewQuotation(
        quotation.id,
        'APPROVED',
        decisionReason || 'Approved by Company Administrator',
        sendNow
      );
      toast.success(
        sendNow ? 'Quotation Approved & Sent to Customer!' : 'Quotation Approved Internally'
      );
    } catch (err) {
      toast.error('Approval Blocked', err instanceof Error ? err.message : 'Check requirements');
    }
  };

  const handleReject = async () => {
    if (!decisionReason.trim()) {
      toast.error('Rejection reason is required');
      return;
    }
    try {
      await reviewQuotation(quotation.id, 'REJECTED', decisionReason.trim(), false);
      toast.info('Quotation rejected internally');
    } catch (err) {
      toast.error('Error', err instanceof Error ? err.message : 'Failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs font-bold text-neutral-500">
              {quotation.quotationNumber} · v{ver.versionNumber}
            </span>
            <QuotationStatusBadge status={quotation.status} />
          </div>
          <h1 className="text-2xl font-extrabold text-[#0A0A0A] mt-1">
            {quotation.projectTitle}
          </h1>
          <p className="text-xs text-neutral-500">Customer: {customer?.name}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" icon={<Save className="w-4 h-4" />} onClick={handleSaveEdits}>
            Save & Recalculate
          </Button>
          {quotation.status === 'DRAFT' && user.role === 'COMPANY_REPRESENTATIVE' && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                submitQuotationForReview(quotation.id);
                toast.success('Submitted to Company Administrator for approval');
              }}
            >
              Submit for Admin Approval
            </Button>
          )}
          {user.role === 'COMPANY_ADMIN' &&
            ['DRAFT', 'PENDING_REVIEW', 'REVISION_REQUESTED'].includes(quotation.status) && (
              <>
                <Button
                  variant="danger"
                  size="sm"
                  icon={<XCircle className="w-4 h-4" />}
                  onClick={handleReject}
                >
                  Reject
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  icon={<Send className="w-4 h-4" />}
                  onClick={() => handleApproveAndSend(true)}
                >
                  Approve & Send to Customer
                </Button>
              </>
            )}
          {quotation.status === 'APPROVED' && (
            <Button
              variant="primary"
              size="sm"
              icon={<Send className="w-4 h-4" />}
              onClick={() => {
                sendApprovedQuotationToCustomer(quotation.id);
                toast.success('Sent approved quotation to customer');
              }}
            >
              Send Approved Quote
            </Button>
          )}
        </div>
      </div>

      {unresolvedReqs.length > 0 && (
        <Card className="border-amber-300 bg-amber-50/70 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900">
            <p className="font-bold">
              {unresolvedReqs.length} requirement(s) still marked “Needs Clarification”:
            </p>
            <p className="mt-0.5">
              {unresolvedReqs.map((r) => r.featureName).join(', ')}. Resolve them or document explicit assumptions below before approval.
            </p>
          </div>
        </Card>
      )}

      {calcError && (
        <Card className="border-red-300 bg-red-50 text-xs font-bold text-red-700">
          {calcError}
        </Card>
      )}

      {/* Editable Feature Line Items */}
      <Card padding="none" className="overflow-x-auto">
        <div className="px-6 py-4 border-b border-neutral-100">
          <h2 className="text-base font-bold text-[#0A0A0A]">
            Feature Breakdown & Effort Adjustments
          </h2>
          <p className="text-xs text-neutral-500">
            Hourly Rate: {formatCurrency(ver.pricingRuleSnapshot.defaultHourlyRate, ver.pricingRuleSnapshot.currency)}/hr · Max Discount: {ver.pricingRuleSnapshot.maxDiscountPercent}% · Tax: {ver.pricingRuleSnapshot.taxPercent}%
          </p>
        </div>

        <table className="w-full text-left text-xs">
          <thead className="bg-neutral-50 text-neutral-500 uppercase border-b border-neutral-200">
            <tr>
              <th className="px-4 py-3">Include</th>
              <th className="px-4 py-3">Feature</th>
              <th className="px-4 py-3">Complexity</th>
              <th className="px-4 py-3">Risk</th>
              <th className="px-4 py-3">Base Hrs / Fixed</th>
              <th className="px-4 py-3 text-right">Line Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {items.map((item, idx) => (
              <tr key={item.id}>
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={item.included}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, included: e.target.checked } : x))
                      )
                    }
                  />
                </td>
                <td className="px-4 py-3">
                  <p className="font-bold text-[#0A0A0A]">{item.featureName}</p>
                  {item.isUnknownFeature && (
                    <Badge tone="warning" className="mt-1">
                      Unknown Feature — Set Manual Price/Hours
                    </Badge>
                  )}
                </td>
                <td className="px-4 py-3">
                  <select
                    value={item.complexity}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, complexity: e.target.value as ComplexityLevel } : x
                        )
                      )
                    }
                    className="rounded-lg border border-neutral-300 px-2 py-1"
                  >
                    <option value="SMALL">SMALL</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="LARGE">LARGE</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={item.risk}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, risk: e.target.value as RiskLevel } : x
                        )
                      )
                    }
                    className="rounded-lg border border-neutral-300 px-2 py-1"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  {item.pricingMethod === 'FIXED' || item.pricingMethod === 'MANUAL' ? (
                    <input
                      type="number"
                      min={0}
                      value={item.unitPrice}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((x, i) =>
                            i === idx
                              ? { ...x, unitPrice: Number(e.target.value) || 0 }
                              : x
                          )
                        )
                      }
                      className="w-24 rounded-lg border border-neutral-300 px-2 py-1"
                    />
                  ) : (
                    <input
                      type="number"
                      min={0}
                      value={item.baseHours}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((x, i) =>
                            i === idx
                              ? { ...x, baseHours: Number(e.target.value) || 0 }
                              : x
                          )
                        )
                      }
                      className="w-20 rounded-lg border border-neutral-300 px-2 py-1"
                    />
                  )}
                </td>
                <td className="px-4 py-3 text-right font-bold text-[#0A0A0A]">
                  {formatCurrency(
                    previewTotals && items[idx].included
                      ? (recalculateTotals([item], ver.pricingRuleSnapshot, 0).items[0]?.lineTotal ?? item.lineTotal)
                      : 0,
                    ver.pricingRuleSnapshot.currency
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Terms, Discount & Totals */}
      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <Input
              label={`Discount % (Max ${ver.pricingRuleSnapshot.maxDiscountPercent}%)`}
              type="number"
              min={0}
              max={ver.pricingRuleSnapshot.maxDiscountPercent}
              value={discountPercent}
              onChange={(e) => setDiscountPercent(Number(e.target.value) || 0)}
            />
            <Input
              label="Delivery Timeline"
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
            />
            <Input
              label="Payment Terms"
              value={paymentTerms}
              onChange={(e) => setPaymentTerms(e.target.value)}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Assumptions (one per line)
              </label>
              <textarea
                rows={3}
                value={assumptionsText}
                onChange={(e) => setAssumptionsText(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Exclusions (one per line)
              </label>
              <textarea
                rows={3}
                value={exclusionsText}
                onChange={(e) => setExclusionsText(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <Input
              label="Edit Audit Reason"
              placeholder="Reason for adjusting effort or discount"
              value={editReason}
              onChange={(e) => setEditReason(e.target.value)}
            />
            <Input
              label="Approval / Rejection Decision Note"
              placeholder="Required if rejecting; optional for approval"
              value={decisionReason}
              onChange={(e) => setDecisionReason(e.target.value)}
            />
          </div>
        </Card>

        <Card dark className="space-y-2.5 text-xs">
          <p className="font-bold uppercase tracking-wider text-[#FFD60A]">Live Rule Totals</p>
          <div className="flex justify-between text-neutral-300">
            <span>Total Hours</span>
            <span>{previewTotals.totalHours} hrs</span>
          </div>
          <div className="flex justify-between text-neutral-300">
            <span>Subtotal</span>
            <span>{formatCurrency(previewTotals.subtotal, ver.pricingRuleSnapshot.currency)}</span>
          </div>
          <div className="flex justify-between text-emerald-400">
            <span>Discount ({discountPercent}%)</span>
            <span>-{formatCurrency(previewTotals.discountAmount, ver.pricingRuleSnapshot.currency)}</span>
          </div>
          <div className="flex justify-between text-neutral-300">
            <span>Tax ({ver.pricingRuleSnapshot.taxPercent}%)</span>
            <span>{formatCurrency(previewTotals.taxAmount, ver.pricingRuleSnapshot.currency)}</span>
          </div>
          <div className="pt-3 border-t border-white/15 flex justify-between text-lg font-extrabold">
            <span>Final Quote</span>
            <span className="text-[#FFD60A]">
              {formatCurrency(previewTotals.finalAmount, ver.pricingRuleSnapshot.currency)}
            </span>
          </div>
        </Card>
      </div>

      {/* Audit Trail */}
      <Card>
        <h3 className="text-sm font-bold text-[#0A0A0A] flex items-center gap-2 mb-3">
          <History className="w-4 h-4 text-[#FF6B00]" /> Quotation Audit Trail
        </h3>
        {quoteLogs.length === 0 ? (
          <p className="text-xs text-neutral-500">No field modifications recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {quoteLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-xs flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <span className="font-bold text-[#0A0A0A]">{log.field}</span>:{' '}
                  <span className="text-neutral-500">{log.previousValue}</span> →{' '}
                  <span className="font-bold text-[#FF6B00]">{log.newValue}</span> ·{' '}
                  <span className="text-neutral-600">{log.reason}</span>
                </div>
                <span className="text-[11px] text-neutral-400">
                  {log.modifiedBy} · {formatDateTime(log.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
