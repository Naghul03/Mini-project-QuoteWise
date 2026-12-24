import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Send,
  Sparkles,
  Paperclip,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Calculator,
  PanelLeft,
  PanelRight,
  Plus,
  Search,
  Bot,
  Building2,
  User as UserIcon,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { RequirementStatusBadge, QuotationStatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';
import { toast } from '@/components/ui/Toast';
import type { ComplexityLevel, Requirement, RiskLevel } from '@/types/domain';

interface ThreeWayConversationWorkspaceProps {
  portal: 'customer' | 'company';
}

export const ThreeWayConversationWorkspace: React.FC<ThreeWayConversationWorkspaceProps> = ({
  portal,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    appMode,
    getCurrentUser,
    conversations,
    companies,
    projects,
    messages,
    requirements,
    suggestions,
    aiAnalyses,
    quotations,
    pricingCatalogs,
    loadConversationRoom,
    markConversationRead,
    sendMessage,
    runAIAnalysis,
    respondToSuggestion,
    updateRequirement,
    addManualRequirement,
    overrideRequirementCatalogMatch,
    confirmConversationScope,
    generateDraftQuotation,
  } = useQuoteWiseStore();

  const currentUser = getCurrentUser();
  const [convSearch, setConvSearch] = useState('');
  const [composer, setComposer] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [mobileLeftOpen, setMobileLeftOpen] = useState(false);
  const [mobileRightOpen, setMobileRightOpen] = useState(false);

  // Modals for Company overrides / Manual req / Unknown feature resolution
  const [editingReq, setEditingReq] = useState<Requirement | null>(null);
  const [editComplexity, setEditComplexity] = useState<ComplexityLevel>('MEDIUM');
  const [editRisk, setEditRisk] = useState<RiskLevel>('LOW');
  const [editReason, setEditReason] = useState('');
  const [manualCatalogFeatureId, setManualCatalogFeatureId] = useState('');
  const [manualHours, setManualHours] = useState('');
  const [addReqOpen, setAddReqOpen] = useState(false);
  const [newFeatName, setNewFeatName] = useState('');
  const [newFeatDesc, setNewFeatDesc] = useState('');

  const myConversations = useMemo(() => {
    if (!currentUser) return [];
    return conversations
      .filter((c) => {
        if (portal === 'customer') return c.customerId === currentUser.id;
        return c.companyId === currentUser.companyId;
      })
      .filter((c) => c.title.toLowerCase().includes(convSearch.toLowerCase()))
      .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
  }, [conversations, currentUser, portal, convSearch]);

  const requestedId = searchParams.get('id');
  const activeConv =
    myConversations.find((c) => c.id === requestedId) || myConversations[0] || null;

  useEffect(() => {
    if (activeConv) {
      if (appMode === 'connected') {
        void loadConversationRoom(activeConv.id);
      } else {
        void markConversationRead(activeConv.id);
      }
    }
  }, [activeConv?.id, appMode]);

  if (!activeConv) {
    return (
      <EmptyState
        icon={<Bot className="w-6 h-6" />}
        title="No active conversations yet"
        description={
          portal === 'customer'
            ? 'Explore companies or create a project brief to open a shared Customer + Company + QuoteWise AI conversation room.'
            : 'Customer inquiries will appear here as shared 3-way conversation rooms.'
        }
        action={
          portal === 'customer' ? (
            <Button onClick={() => navigate('/customer/explore')}>Explore Companies</Button>
          ) : undefined
        }
      />
    );
  }

  const company = companies.find((c) => c.id === activeConv.companyId);
  const project = projects.find((p) => p.id === activeConv.projectId);
  const convMessages = messages.filter((m) => m.conversationId === activeConv.id);
  const convReqs = requirements.filter((r) => r.conversationId === activeConv.id);
  const convSugs = suggestions.filter(
    (s) => s.conversationId === activeConv.id && s.status === 'PENDING'
  );
  const analysis = aiAnalyses.find((a) => a.conversationId === activeConv.id);
  const convQuotations = quotations.filter((q) => q.conversationId === activeConv.id);
  const latestQuotation = convQuotations[0];

  const catalog = pricingCatalogs.find((c) => c.companyId === activeConv.companyId);
  const activeCatalogFeatures =
    catalog?.versions.find((v) => v.id === catalog.activeVersionId)?.features || [];

  const handleSend = async (askAI = false) => {
    if (!composer.trim() && !askAI) return;
    if (composer.trim()) {
      const text = composer;
      setComposer('');
      setAttachmentName('');
      await sendMessage(activeConv.id, text, {
        askAI,
        attachments: attachmentName ? [attachmentName] : undefined,
      });
    } else if (askAI) {
      await runAIAnalysis(activeConv.id);
      toast.info('Simulated AI analyzed the conversation');
    }
  };

  const handleGenerateDraftQuote = async () => {
    try {
      const q = await generateDraftQuotation(activeConv.id);
      toast.success(
        `Draft Quotation ${q.quotationNumber} Created`,
        'Review, adjust, and approve it before sending to the customer.'
      );
      navigate(`/company/quotations/${q.id}`);
    } catch (err) {
      toast.error('Cannot generate quotation', err instanceof Error ? err.message : 'Check requirements');
    }
  };

  const openEditReq = (req: Requirement) => {
    setEditingReq(req);
    setEditComplexity(req.complexity);
    setEditRisk(req.risk);
    setEditReason(req.humanCorrectionNote || '');
    setManualCatalogFeatureId(req.catalogMatch?.catalogFeatureId || '');
    setManualHours(
      req.catalogMatch?.manualHoursOverride ? String(req.catalogMatch.manualHoursOverride) : ''
    );
  };

  const saveEditReq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReq) return;
    try {
      await updateRequirement(
        editingReq.id,
        { complexity: editComplexity, risk: editRisk },
        editReason || 'Adjusted in 3-way requirement review'
      );
      if (manualCatalogFeatureId || manualHours) {
        await overrideRequirementCatalogMatch(editingReq.id, {
          catalogFeatureId: manualCatalogFeatureId || undefined,
          manualHoursOverride: manualHours ? Number(manualHours) : undefined,
        });
      }
      setEditingReq(null);
      toast.success('Requirement & AI classification feedback saved');
    } catch (err) {
      toast.error('Failed to update requirement', err instanceof Error ? err.message : 'Error');
    }
  };

  return (
    <div className="space-y-3">
      {/* Mobile Panel Toggles */}
      <div className="flex lg:hidden items-center justify-between gap-2">
        <Button
          size="xs"
          variant="outline"
          icon={<PanelLeft className="w-3.5 h-3.5" />}
          onClick={() => setMobileLeftOpen((v) => !v)}
        >
          Rooms ({myConversations.length})
        </Button>
        <Button
          size="xs"
          variant="outline"
          icon={<PanelRight className="w-3.5 h-3.5" />}
          onClick={() => setMobileRightOpen((v) => !v)}
        >
          Requirements & AI ({analysis?.completenessScore ?? 0}%)
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[calc(100vh-11rem)] min-h-[580px]">
        {/* LEFT PANEL: Conversation List */}
        <Card
          padding="none"
          className={cn(
            'lg:col-span-3 flex flex-col overflow-hidden',
            mobileLeftOpen ? 'block' : 'hidden lg:flex'
          )}
        >
          <div className="p-3.5 border-b border-neutral-100 space-y-2.5">
            <h2 className="text-sm font-extrabold text-[#0A0A0A]">Conversations</h2>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search rooms..."
                value={convSearch}
                onChange={(e) => setConvSearch(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-neutral-100">
            {myConversations.map((conv) => {
              const comp = companies.find((c) => c.id === conv.companyId);
              const lastMsg = messages
                .filter((m) => m.conversationId === conv.id)
                .slice(-1)[0];
              const unread =
                portal === 'customer' ? conv.unreadByCustomer : conv.unreadByCompany;
              const isSelected = conv.id === activeConv.id;

              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => {
                    setSearchParams({ id: conv.id });
                    setMobileLeftOpen(false);
                  }}
                  className={cn(
                    'w-full p-3.5 text-left flex items-start gap-3 transition-colors cursor-pointer',
                    isSelected ? 'bg-[#FFF3B0]/60' : 'hover:bg-neutral-50'
                  )}
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-extrabold shrink-0"
                    style={{ backgroundColor: comp?.logoColor || '#0A0A0A' }}
                  >
                    {comp?.logoText || 'QW'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-bold text-[#0A0A0A] truncate">
                        {conv.title}
                      </p>
                      {unread > 0 && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#FF6B00] text-white">
                          {unread}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-neutral-500 truncate mt-0.5">
                      {lastMsg?.content || 'Conversation opened'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* CENTER PANEL: 3-Way Conversation History & Composer */}
        <Card padding="none" className="lg:col-span-5 flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-neutral-100 bg-white flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold text-[#0A0A0A] truncate">
                {activeConv.title}
              </h2>
              <p className="text-[11px] text-neutral-500 truncate">
                Participants: Customer · {company?.name} · QuoteWise AI
              </p>
            </div>
            <Badge tone="yellow" className="shrink-0">
              <Sparkles className="w-3 h-3 text-[#FF6B00]" /> AI Demo Mode
            </Badge>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#F7F7F7]">
            {convMessages.map((msg) => {
              const isAI = msg.senderType === 'AI_ASSISTANT';
              const isCustomer = msg.senderType === 'CUSTOMER';
              const isOwn =
                (portal === 'customer' && isCustomer) ||
                (portal === 'company' && msg.senderType === 'COMPANY');

              return (
                <div
                  key={msg.id}
                  className={cn(
                    'flex flex-col',
                    isAI ? 'items-center' : isOwn ? 'items-end' : 'items-start'
                  )}
                >
                  <div
                    className={cn(
                      'rounded-2xl px-4 py-3 text-xs leading-relaxed max-w-[90%] shadow-sm',
                      isAI
                        ? 'w-full bg-[#0A0A0A] text-neutral-100 border border-[#FFD60A]/50'
                        : isOwn
                        ? 'bg-[#FF6B00] text-white rounded-br-sm'
                        : 'bg-white text-[#0A0A0A] border border-neutral-200 rounded-bl-sm'
                    )}
                  >
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 font-bold text-[11px]',
                          isAI
                            ? 'text-[#FFD60A]'
                            : isOwn
                            ? 'text-white/90'
                            : 'text-[#FF6B00]'
                        )}
                      >
                        {isAI && <Bot className="w-3.5 h-3.5" />}
                        {isCustomer && <UserIcon className="w-3 h-3" />}
                        {msg.senderType === 'COMPANY' && <Building2 className="w-3 h-3" />}
                        {msg.senderName}
                      </span>
                      <span
                        className={cn(
                          'text-[10px]',
                          isAI ? 'text-neutral-400' : isOwn ? 'text-white/75' : 'text-neutral-400'
                        )}
                      >
                        {formatDateTime(msg.createdAt)}
                      </span>
                    </div>
                    <p className="whitespace-pre-line">{msg.content}</p>
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {msg.attachments.map((att) => (
                          <span
                            key={att}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/15 text-[10px]"
                          >
                            <Paperclip className="w-3 h-3" /> {att}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 bg-white border-t border-neutral-200 space-y-2">
            {attachmentName && (
              <div className="flex items-center justify-between px-3 py-1 rounded-lg bg-neutral-100 text-xs">
                <span className="inline-flex items-center gap-1.5">
                  <Paperclip className="w-3.5 h-3.5 text-[#FF6B00]" /> {attachmentName}
                </span>
                <button
                  type="button"
                  onClick={() => setAttachmentName('')}
                  className="text-neutral-500 hover:text-red-600 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}
            <textarea
              rows={2}
              value={composer}
              onChange={(e) => setComposer(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(false);
                }
              }}
              placeholder="Write a message about project requirements, integrations, timeline, or clarifications..."
              className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/30 focus:border-[#FF6B00]"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-neutral-200 text-xs font-medium text-neutral-600 hover:bg-neutral-50 cursor-pointer">
                  <Paperclip className="w-3.5 h-3.5" />
                  Attach
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) setAttachmentName(f.name);
                    }}
                  />
                </label>
                <Button
                  size="xs"
                  variant="yellow"
                  icon={<Sparkles className="w-3.5 h-3.5" />}
                  onClick={() => handleSend(true)}
                >
                  Ask AI
                </Button>
              </div>
              <Button
                size="xs"
                variant="primary"
                icon={<Send className="w-3.5 h-3.5" />}
                onClick={() => handleSend(false)}
              >
                Send
              </Button>
            </div>
          </div>
        </Card>

        {/* RIGHT PANEL: AI Requirement Intelligence & Completeness */}
        <Card
          padding="none"
          className={cn(
            'lg:col-span-4 flex flex-col overflow-hidden',
            mobileRightOpen ? 'block' : 'hidden lg:flex'
          )}
        >
          <div className="px-4 py-3 border-b border-neutral-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-[#0A0A0A]">
                Requirement Intelligence
              </h2>
              <p className="text-[11px] text-neutral-500">
                {project?.title} · {activeConv.scopeConfirmedByCustomer ? 'Scope Confirmed' : 'Scope Pending'}
              </p>
            </div>
            {latestQuotation && (
              <QuotationStatusBadge status={latestQuotation.status} />
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {/* Completeness Score */}
            <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#0A0A0A]">
                  Requirement Completeness Checklist
                </span>
                <span className="font-extrabold text-[#FF6B00]">
                  {analysis?.completenessScore ?? 40}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-neutral-200 overflow-hidden">
                <div
                  className="h-full bg-[#FF6B00] transition-all duration-300"
                  style={{ width: `${analysis?.completenessScore ?? 40}%` }}
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {analysis?.checklist.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center gap-1.5 text-[11px]"
                    title={item.detail}
                  >
                    {item.completed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    )}
                    <span className={item.completed ? 'text-neutral-700' : 'text-neutral-400'}>
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
              {analysis && analysis.missingInformation.length > 0 && (
                <p className="text-[11px] text-amber-800 bg-amber-50 px-2.5 py-1.5 rounded-lg border border-amber-200">
                  Missing: {analysis.missingInformation.slice(0, 3).join(', ')}
                </p>
              )}
            </div>

            {/* AI Suggested Optional Features (Customer must explicitly confirm) */}
            {convSugs.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-neutral-500">
                  AI Optional Suggestions (Confirm to Include)
                </p>
                {convSugs.map((sug) => (
                  <div
                    key={sug.id}
                    className="p-3 rounded-xl bg-[#FFF3B0]/50 border border-[#FFD60A] space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-[#0A0A0A]">{sug.featureName}</span>
                      <Badge tone="yellow">{sug.recommendedComplexity}</Badge>
                    </div>
                    <p className="text-[11px] text-neutral-700">{sug.rationale}</p>
                    <div className="flex items-center gap-2 pt-1">
                      <Button
                        size="xs"
                        variant="primary"
                        icon={<CheckCircle2 className="w-3 h-3" />}
                        onClick={async () => {
                          try {
                            await respondToSuggestion(sug.id, true);
                            toast.success(`Added "${sug.featureName}" as confirmed optional feature`);
                          } catch (err) {
                            toast.error('Action failed', err instanceof Error ? err.message : 'Error');
                          }
                        }}
                      >
                        Confirm
                      </Button>
                      <Button
                        size="xs"
                        variant="outline"
                        icon={<XCircle className="w-3 h-3" />}
                        onClick={async () => {
                          try {
                            await respondToSuggestion(sug.id, false);
                            toast.info(`Declined "${sug.featureName}"`);
                          } catch (err) {
                            toast.error('Action failed', err instanceof Error ? err.message : 'Error');
                          }
                        }}
                      >
                        Decline
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Extracted Requirements & Catalog Matches */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold uppercase tracking-wider text-neutral-500">
                  Extracted Requirements ({convReqs.length})
                </p>
                <button
                  type="button"
                  onClick={() => setAddReqOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#FF6B00] hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>

              {convReqs.map((req) => (
                <div
                  key={req.id}
                  className="p-3 rounded-xl border border-neutral-200 bg-white space-y-1.5 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-[#0A0A0A]">{req.featureName}</span>
                    <RequirementStatusBadge status={req.status} />
                  </div>
                  <p className="text-[11px] text-neutral-600">{req.description}</p>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <Badge tone="neutral">Complexity: {req.complexity}</Badge>
                    <Badge tone={req.risk === 'HIGH' ? 'danger' : 'neutral'}>
                      Risk: {req.risk}
                    </Badge>
                    {req.catalogMatch?.matchMethod === 'UNMATCHED' ? (
                      <Badge tone="warning">Unmatched Feature</Badge>
                    ) : (
                      <Badge tone="info">
                        Catalog: {Math.round((req.catalogMatch?.confidence || 0) * 100)}%
                      </Badge>
                    )}
                  </div>

                  {/* Role-specific quick actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-1.5">
                    {portal === 'customer' && req.status !== 'CONFIRMED' && (
                      <button
                        type="button"
                        onClick={() =>
                          updateRequirement(req.id, { status: 'CONFIRMED' })
                        }
                        className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        Confirm Feature
                      </button>
                    )}
                    {portal === 'company' && (
                      <button
                        type="button"
                        onClick={() => openEditReq(req)}
                        className="text-[11px] font-bold text-[#FF6B00] hover:underline cursor-pointer"
                      >
                        Override Classification / Match Catalog
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Action Bar */}
          <div className="p-3.5 border-t border-neutral-200 bg-neutral-50 space-y-2">
            {portal === 'customer' ? (
              <div className="flex flex-wrap gap-2">
                {!activeConv.scopeConfirmedByCustomer ? (
                  <Button
                    className="w-full"
                    size="sm"
                    variant="primary"
                    icon={<CheckCircle2 className="w-4 h-4" />}
                    onClick={async () => {
                      try {
                        await confirmConversationScope(activeConv.id);
                        toast.success(
                          'Project scope confirmed!',
                          `${company?.name} can now calculate and prepare your quotation.`
                        );
                      } catch (err) {
                        toast.error('Confirmation failed', err instanceof Error ? err.message : 'Error');
                      }
                    }}
                  >
                    Confirm Project Scope
                  </Button>
                ) : (
                  <div className="w-full flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Scope Confirmed
                    </span>
                    {latestQuotation &&
                      ['SENT_TO_CUSTOMER', 'UNDER_NEGOTIATION', 'ACCEPTED_BY_CUSTOMER'].includes(
                        latestQuotation.status
                      ) && (
                        <Button
                          size="xs"
                          variant="primary"
                          onClick={() => navigate(`/customer/quotations/${latestQuotation.id}`)}
                        >
                          View Quotation
                        </Button>
                      )}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex gap-2">
                <Button
                  className="w-full"
                  size="sm"
                  variant="primary"
                  icon={<Calculator className="w-4 h-4" />}
                  onClick={handleGenerateDraftQuote}
                >
                  Generate Draft Quotation
                </Button>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Override AI Classification & Manual Catalog Mapping Modal (Company) */}
      <Modal
        open={Boolean(editingReq)}
        onClose={() => setEditingReq(null)}
        title="Review & Override AI Requirement"
        description="Corrections are logged as AIClassificationFeedback for future ML training."
      >
        {editingReq && (
          <form onSubmit={saveEditReq} className="space-y-4">
            <div className="p-3 rounded-xl bg-neutral-50 text-xs">
              <p className="font-bold text-[#0A0A0A]">{editingReq.featureName}</p>
              <p className="text-neutral-600 mt-0.5">{editingReq.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Complexity
                </label>
                <select
                  value={editComplexity}
                  onChange={(e) => setEditComplexity(e.target.value as ComplexityLevel)}
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                >
                  <option value="SMALL">SMALL</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="LARGE">LARGE</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Risk
                </label>
                <select
                  value={editRisk}
                  onChange={(e) => setEditRisk(e.target.value as RiskLevel)}
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Match to Active Pricing Catalog Feature
              </label>
              <select
                value={manualCatalogFeatureId}
                onChange={(e) => setManualCatalogFeatureId(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              >
                <option value="">— Unmatched / Use Manual Hours —</option>
                {activeCatalogFeatures.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.pricingMethod})
                  </option>
                ))}
              </select>
            </div>

            {!manualCatalogFeatureId && (
              <Input
                label="Manual Base Hours Override (for unknown features)"
                type="number"
                min={0}
                value={manualHours}
                onChange={(e) => setManualHours(e.target.value)}
                placeholder="e.g. 24"
              />
            )}

            <Input
              label="Correction / Estimation Reason"
              value={editReason}
              onChange={(e) => setEditReason(e.target.value)}
              placeholder="Explain why complexity, risk, or catalog mapping changed"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditingReq(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Save Override
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Add Manual Requirement Modal */}
      <Modal
        open={addReqOpen}
        onClose={() => setAddReqOpen(false)}
        title="Add Requirement"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newFeatName.trim()) return;
            try {
              await addManualRequirement(
                activeConv.id,
                newFeatName.trim(),
                newFeatDesc.trim() || newFeatName.trim(),
                'MEDIUM',
                'LOW'
              );
              setAddReqOpen(false);
              setNewFeatName('');
              setNewFeatDesc('');
              toast.success('Requirement added and matched against catalog');
            } catch (err) {
              toast.error('Could not add requirement', err instanceof Error ? err.message : 'Error');
            }
          }}
          className="space-y-4"
        >
          <Input
            label="Feature Name"
            value={newFeatName}
            onChange={(e) => setNewFeatName(e.target.value)}
            placeholder="e.g. Coupon & Loyalty Discount Engine"
            required
          />
          <Input
            label="Description"
            value={newFeatDesc}
            onChange={(e) => setNewFeatDesc(e.target.value)}
            placeholder="Describe expected behavior"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAddReqOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Feature</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
