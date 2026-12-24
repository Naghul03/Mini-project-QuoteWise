import React from 'react';
import { Badge } from './Badge';
import type { QuotationStatus, RequirementStatus, DealLifecycleStatus } from '@/types/domain';

export const QuotationStatusBadge: React.FC<{ status: QuotationStatus }> = ({ status }) => {
  const map: Record<QuotationStatus, { label: string; tone: React.ComponentProps<typeof Badge>['tone'] }> = {
    DRAFT: { label: 'Draft', tone: 'neutral' },
    PENDING_REVIEW: { label: 'Pending Review', tone: 'warning' },
    APPROVED: { label: 'Approved (Internal)', tone: 'info' },
    REJECTED_BY_COMPANY: { label: 'Rejected by Company', tone: 'danger' },
    SENT_TO_CUSTOMER: { label: 'Sent to Customer', tone: 'orange' },
    UNDER_NEGOTIATION: { label: 'Under Negotiation', tone: 'yellow' },
    REVISION_REQUESTED: { label: 'Revision Requested', tone: 'warning' },
    ACCEPTED_BY_CUSTOMER: { label: 'Accepted by Customer', tone: 'success' },
    REJECTED_BY_CUSTOMER: { label: 'Rejected by Customer', tone: 'danger' },
    EXPIRED: { label: 'Expired', tone: 'neutral' },
    SUPERSEDED: { label: 'Superseded', tone: 'neutral' },
  };
  const cfg = map[status] || { label: status, tone: 'neutral' };
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
};

export const RequirementStatusBadge: React.FC<{ status: RequirementStatus }> = ({ status }) => {
  const map: Record<RequirementStatus, { label: string; tone: React.ComponentProps<typeof Badge>['tone'] }> = {
    REQUESTED: { label: 'Requested', tone: 'info' },
    SUGGESTED: { label: 'AI Suggested', tone: 'yellow' },
    CONFIRMED: { label: 'Confirmed', tone: 'success' },
    DECLINED: { label: 'Declined', tone: 'neutral' },
    NEEDS_CLARIFICATION: { label: 'Needs Clarification', tone: 'warning' },
    OUT_OF_SCOPE: { label: 'Out of Scope', tone: 'danger' },
  };
  const cfg = map[status];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
};

export const DealStatusBadge: React.FC<{ status: DealLifecycleStatus }> = ({ status }) => {
  const map: Record<DealLifecycleStatus, { label: string; tone: React.ComponentProps<typeof Badge>['tone'] }> = {
    DEAL_CONFIRMED: { label: 'Deal Confirmed', tone: 'orange' },
    WORK_IN_PROGRESS: { label: 'Work In Progress', tone: 'info' },
    COMPLETION_REQUESTED: { label: 'Completion Requested', tone: 'yellow' },
    COMPLETED: { label: 'Completed', tone: 'success' },
  };
  const cfg = map[status];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
};
