import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Send, FolderKanban, CheckCircle2, MessageSquare } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { RatingStars } from '@/components/ui/RatingStars';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { formatCurrency } from '@/utils/format';
import { toast } from '@/components/ui/Toast';
import type { CustomerProject } from '@/types/domain';

export const CustomerProjectsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    getCurrentUser,
    projects,
    companies,
    inquiries,
    createProject,
    sendProjectInquiries,
  } = useQuoteWiseStore();

  const user = getCurrentUser();
  const [createOpen, setCreateOpen] = useState(searchParams.get('new') === '1');
  const [dispatchProject, setDispatchProject] = useState<CustomerProject | null>(null);
  const [selectedCompanyIds, setSelectedCompanyIds] = useState<string[]>(() => {
    const cid = searchParams.get('companyId');
    return cid ? [cid] : [];
  });

  // Form state
  const [title, setTitle] = useState('');
  const [serviceCategory, setServiceCategory] = useState('E-Commerce Development');
  const [description, setDescription] = useState('');
  const [targetUsers, setTargetUsers] = useState('');
  const [budgetMin, setBudgetMin] = useState('80000');
  const [budgetMax, setBudgetMax] = useState('250000');
  const [timeline, setTimeline] = useState('8 weeks');
  const [platformType, setPlatformType] = useState('Responsive Web Application');
  const [coreReqsText, setCoreReqsText] = useState(
    'User Authentication & Customer Accounts, Product Catalog & Variant Filtering, Shopping Cart & Checkout Flow, Payment Gateway Integration'
  );
  const [integrationsText, setIntegrationsText] = useState('Razorpay UPI, Shiprocket');

  if (!user) return null;
  const myProjects = projects.filter((p) => p.customerId === user.id);
  const verifiedCompanies = companies.filter(
    (c) => (!c.profileStatus || c.profileStatus === 'PUBLISHED') && !c.suspended
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast.error('Title and description are required');
      return;
    }
    try {
      const proj = await createProject({
        title: title.trim(),
        description: description.trim(),
        serviceCategory,
        objectives: [title.trim()],
        targetUsers: targetUsers.trim() || 'Indian retail customers and store managers',
        budgetMin: Number(budgetMin) || 50000,
        budgetMax: Number(budgetMax) || 200000,
        expectedTimeline: timeline.trim() || '8 weeks',
        platformType,
        integrations: integrationsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        hostingPreference: 'AWS Mumbai',
        maintenanceNeeded: true,
        securityRequirements: 'HTTPS & Role-Based Access Control',
        coreRequirements: coreReqsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        optionalRequirements: [],
        attachments: [],
      });
      setCreateOpen(false);
      setTitle('');
      setDescription('');
      setDispatchProject(proj);
      toast.success('Project requirement profile created', 'Now select companies to receive independent quotations.');
    } catch (err) {
      toast.error('Could not create project', err instanceof Error ? err.message : 'Error');
    }
  };

  const handleSendInquiries = async () => {
    if (!dispatchProject || selectedCompanyIds.length === 0) {
      toast.error('Select at least one company');
      return;
    }
    try {
      const convs = await sendProjectInquiries(dispatchProject.id, selectedCompanyIds);
      toast.success(
        `Sent independent inquiries to ${selectedCompanyIds.length} organization(s)`,
        'Private 3-way AI conversation rooms are ready.'
      );
      setDispatchProject(null);
      setSelectedCompanyIds([]);
      if (convs[0]) {
        navigate(`/customer/conversations?id=${convs[0].id}`);
      }
    } catch (err) {
      toast.error('Failed to send inquiries', err instanceof Error ? err.message : 'Error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0A0A0A]">
            My Project Requirement Profiles
          </h1>
          <p className="text-sm text-neutral-500">
            Create reusable project briefs and send them independently to selected companies.
          </p>
        </div>
        <Button
          variant="primary"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => setCreateOpen(true)}
        >
          New Project Profile
        </Button>
      </div>

      {myProjects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="w-6 h-6" />}
          title="No projects yet"
          description="Define your requirements once and share them selectively with trusted service companies."
          action={<Button onClick={() => setCreateOpen(true)}>Create First Project</Button>}
        />
      ) : (
        <div className="grid gap-5">
          {myProjects.map((proj) => {
            const projInqs = inquiries.filter((i) => i.projectId === proj.id);
            return (
              <Card key={proj.id} className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg font-bold text-[#0A0A0A]">{proj.title}</h2>
                      <Badge tone="orange">{proj.serviceCategory}</Badge>
                      <Badge tone="neutral">{proj.status}</Badge>
                    </div>
                    <p className="text-sm text-neutral-600 mt-1.5">{proj.description}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="primary"
                    icon={<Send className="w-4 h-4" />}
                    onClick={() => setDispatchProject(proj)}
                  >
                    Send to Companies
                  </Button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-neutral-50 text-xs">
                  <div>
                    <span className="text-neutral-500">Budget Range</span>
                    <p className="font-bold text-[#0A0A0A]">
                      {formatCurrency(proj.budgetMin)} – {formatCurrency(proj.budgetMax)}
                    </p>
                  </div>
                  <div>
                    <span className="text-neutral-500">Timeline</span>
                    <p className="font-bold text-[#0A0A0A]">{proj.expectedTimeline}</p>
                  </div>
                  <div>
                    <span className="text-neutral-500">Platform</span>
                    <p className="font-bold text-[#0A0A0A]">{proj.platformType}</p>
                  </div>
                  <div>
                    <span className="text-neutral-500">Target Users</span>
                    <p className="font-bold text-[#0A0A0A] truncate">{proj.targetUsers}</p>
                  </div>
                </div>

                {projInqs.length > 0 && (
                  <div className="pt-2 border-t border-neutral-100">
                    <p className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-2">
                      Independent Company Inquiries ({projInqs.length})
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {projInqs.map((inq) => {
                        const comp = companies.find((c) => c.id === inq.companyId);
                        return (
                          <button
                            key={inq.id}
                            type="button"
                            onClick={() =>
                              navigate(`/customer/conversations?id=${inq.conversationId}`)
                            }
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-neutral-200 bg-white hover:border-[#FF6B00] text-xs font-semibold cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-[#FF6B00]" />
                            {comp?.name} · <span className="text-neutral-500">{inq.status}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Project Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Project Requirement Profile"
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <Input
              label="Project Title *"
              placeholder="e.g. Modern Clothing E-Commerce Store"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Service Category
              </label>
              <select
                value={serviceCategory}
                onChange={(e) => setServiceCategory(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 text-sm bg-white"
              >
                <option>E-Commerce Development</option>
                <option>Web Development</option>
                <option>Mobile Application Development</option>
                <option>Enterprise Software</option>
                <option>Business Automation</option>
                <option>UI/UX Design</option>
              </select>
            </div>
          </div>

          <Textarea
            label="Project Description & Objectives *"
            rows={3}
            placeholder="Describe your product goals, key user flows, and business needs..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <div className="grid sm:grid-cols-3 gap-3">
            <Input
              label="Min Budget (₹ INR)"
              type="number"
              value={budgetMin}
              onChange={(e) => setBudgetMin(e.target.value)}
            />
            <Input
              label="Max Budget (₹ INR)"
              type="number"
              value={budgetMax}
              onChange={(e) => setBudgetMax(e.target.value)}
            />
            <Input
              label="Expected Timeline"
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <Input
              label="Platform Type"
              value={platformType}
              onChange={(e) => setPlatformType(e.target.value)}
            />
            <Input
              label="Target Users"
              placeholder="e.g. Retail shoppers and store admins"
              value={targetUsers}
              onChange={(e) => setTargetUsers(e.target.value)}
            />
          </div>

          <Input
            label="Core Requirements (comma separated)"
            value={coreReqsText}
            onChange={(e) => setCoreReqsText(e.target.value)}
          />
          <Input
            label="Integrations (comma separated)"
            value={integrationsText}
            onChange={(e) => setIntegrationsText(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create & Select Companies
            </Button>
          </div>
        </form>
      </Modal>

      {/* Multi-Company Inquiry Dispatch Modal */}
      <Modal
        open={Boolean(dispatchProject)}
        onClose={() => setDispatchProject(null)}
        title="Send Project to Selected Organizations"
        description="Each company receives an independent inquiry and private 3-way conversation room."
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setDispatchProject(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              icon={<Send className="w-4 h-4" />}
              onClick={handleSendInquiries}
            >
              Send to {selectedCompanyIds.length} Selected Company(ies)
            </Button>
          </>
        }
      >
        <div className="space-y-2.5 max-h-80 overflow-y-auto">
          {verifiedCompanies.map((c) => {
            const checked = selectedCompanyIds.includes(c.id);
            return (
              <label
                key={c.id}
                className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-colors ${
                  checked ? 'border-[#FF6B00] bg-[#FFF3B0]/30' : 'border-neutral-200 hover:bg-neutral-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setSelectedCompanyIds((prev) =>
                        prev.includes(c.id) ? prev.filter((id) => id !== c.id) : [...prev, c.id]
                      )
                    }
                    className="rounded border-neutral-300 text-[#FF6B00]"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#0A0A0A]">{c.name}</span>
                      {c.isNewCompany && <Badge tone="yellow">New Company</Badge>}
                    </div>
                    <p className="text-xs text-neutral-500">{c.tagline}</p>
                  </div>
                </div>
                <div className="text-right">
                  <RatingStars rating={c.averageRating} reviewCount={c.reviewCount} />
                  {checked && <CheckCircle2 className="w-4 h-4 text-[#FF6B00] ml-auto mt-1" />}
                </div>
              </label>
            );
          })}
        </div>
      </Modal>
    </div>
  );
};
