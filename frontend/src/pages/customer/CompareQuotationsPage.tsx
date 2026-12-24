import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Scale, Sparkles, CheckCircle2, MinusCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { RatingStars } from '@/components/ui/RatingStars';
import { EmptyState } from '@/components/ui/EmptyState';
import { mockAIProvider } from '@/services/ai/MockAIProvider';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { formatCurrency } from '@/utils/format';

export const CompareQuotationsPage: React.FC = () => {
  const { getCurrentUser, projects, quotations, companies } = useQuoteWiseStore();
  const user = getCurrentUser();
  if (!user) return null;

  const myProjects = projects.filter((p) => p.customerId === user.id);
  const [selectedProjectId, setSelectedProjectId] = useState(myProjects[0]?.id || '');

  const eligibleQuotations = useMemo(() => {
    return quotations
      .filter(
        (q) =>
          q.customerId === user.id &&
          (!selectedProjectId || q.projectId === selectedProjectId) &&
          ['SENT_TO_CUSTOMER', 'UNDER_NEGOTIATION', 'ACCEPTED_BY_CUSTOMER'].includes(q.status)
      )
      .map((q) => ({
        quotation: q,
        company: companies.find((c) => c.id === q.companyId)!,
        version:
          q.versions.find((v) => v.id === q.currentVersionId) ||
          q.versions[q.versions.length - 1],
      }))
      .filter((item) => Boolean(item.company));
  }, [quotations, companies, user.id, selectedProjectId]);

  const project = myProjects.find((p) => p.id === selectedProjectId);
  const aiCompare = mockAIProvider.compareQuotations({
    projectTitle: project?.title || 'Selected Project',
    quotations: eligibleQuotations.map((e) => ({
      company: e.company,
      quotation: e.quotation,
    })),
  });

  // Collect union of all feature names across compared quotes
  const allFeatureNames = Array.from(
    new Set(eligibleQuotations.flatMap((e) => e.version.items.map((i) => i.featureName)))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0A0A0A]">
            Compare Quotations Side-by-Side
          </h1>
          <p className="text-sm text-neutral-500">
            Evaluate independent company proposals across scope, exclusions, timeline, warranty, and price.
          </p>
        </div>

        {myProjects.length > 0 && (
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm font-semibold"
          >
            {myProjects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        )}
      </div>

      {eligibleQuotations.length === 0 ? (
        <EmptyState
          icon={<Scale className="w-6 h-6" />}
          title="No approved quotations to compare for this project"
          description="Send your project brief to two or more companies and wait for their administrators to approve quotations."
        />
      ) : (
        <>
          {/* Simulated AI Comparison Summary */}
          <Card dark className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <Badge tone="yellow">
                <Sparkles className="w-3 h-3" /> Simulated AI Comparison Summary
              </Badge>
              <span className="text-[11px] text-neutral-400">
                Lowest price is not assumed best — compare full scope & support
              </span>
            </div>
            <h2 className="text-base font-bold text-white">{aiCompare.headline}</h2>
            <div className="space-y-1.5 text-xs text-neutral-300">
              {aiCompare.summaryPoints.map((pt, i) => (
                <p key={i}>• {pt}</p>
              ))}
            </div>
            <div className="pt-2 border-t border-white/10 space-y-1 text-xs text-[#FFD60A]">
              {aiCompare.tradeoffs.map((t, i) => (
                <p key={i}>→ {t}</p>
              ))}
            </div>
          </Card>

          {/* Side-by-Side Matrix */}
          <Card padding="none" className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[680px]">
              <thead className="bg-neutral-50 border-b border-neutral-200">
                <tr>
                  <th className="px-4 py-4 font-bold text-neutral-500 uppercase w-48">
                    Comparison Criterion
                  </th>
                  {eligibleQuotations.map(({ company, quotation, version }) => (
                    <th key={quotation.id} className="px-4 py-4 align-top">
                      <div className="space-y-1">
                        <p className="text-sm font-extrabold text-[#0A0A0A]">{company.name}</p>
                        <RatingStars rating={company.averageRating} reviewCount={company.reviewCount} />
                        <p className="text-lg font-extrabold text-[#FF6B00] pt-1">
                          {formatCurrency(version.finalAmount, version.pricingRuleSnapshot.currency)}
                        </p>
                        <Link to={`/customer/quotations/${quotation.id}`}>
                          <Button size="xs" variant="outline" className="mt-1">
                            Inspect {quotation.quotationNumber}
                          </Button>
                        </Link>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                <tr>
                  <td className="px-4 py-3 font-bold text-neutral-700">Estimated Hours</td>
                  {eligibleQuotations.map(({ quotation, version }) => (
                    <td key={quotation.id} className="px-4 py-3 font-semibold">
                      {version.totalHours} hrs
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-neutral-700">Delivery Timeline</td>
                  {eligibleQuotations.map(({ quotation, version }) => (
                    <td key={quotation.id} className="px-4 py-3">
                      {version.estimatedDeliveryTimeline}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-neutral-700">Maintenance & Support</td>
                  {eligibleQuotations.map(({ quotation, version }) => (
                    <td key={quotation.id} className="px-4 py-3 space-y-1">
                      <p>{version.maintenanceTerms}</p>
                      <p className="text-neutral-500">{version.supportTerms}</p>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-neutral-700">Payment Terms</td>
                  {eligibleQuotations.map(({ quotation, version }) => (
                    <td key={quotation.id} className="px-4 py-3">
                      {version.paymentTerms}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-neutral-700">Assumptions</td>
                  {eligibleQuotations.map(({ quotation, version }) => (
                    <td key={quotation.id} className="px-4 py-3 text-neutral-600">
                      {version.assumptions.join('; ') || '—'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-neutral-700">Exclusions</td>
                  {eligibleQuotations.map(({ quotation, version }) => (
                    <td key={quotation.id} className="px-4 py-3 text-neutral-600">
                      {version.exclusions.join('; ') || '—'}
                    </td>
                  ))}
                </tr>
                <tr className="bg-neutral-50">
                  <td
                    colSpan={eligibleQuotations.length + 1}
                    className="px-4 py-2 font-bold uppercase text-[11px] text-neutral-500"
                  >
                    Feature Coverage Breakdown
                  </td>
                </tr>
                {allFeatureNames.map((fname) => (
                  <tr key={fname}>
                    <td className="px-4 py-2.5 font-medium text-[#0A0A0A]">{fname}</td>
                    {eligibleQuotations.map(({ quotation, version }) => {
                      const item = version.items.find((i) => i.featureName === fname);
                      return (
                        <td key={quotation.id} className="px-4 py-2.5">
                          {item && item.included ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {formatCurrency(item.lineTotal, version.pricingRuleSnapshot.currency)}
                              {item.optional ? ' (Opt)' : ''}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-neutral-400">
                              <MinusCircle className="w-3.5 h-3.5" /> Not included
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </div>
  );
};
