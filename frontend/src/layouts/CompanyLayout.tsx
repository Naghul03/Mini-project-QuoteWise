import React, { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Layers,
  Database,
  Inbox,
  MessageSquare,
  Cpu,
  FileText,
  CheckCircle2,
  Handshake,
  Users,
  Star,
  BarChart3,
  UserCheck,
  Settings,
  Menu,
  X,
  Bell,
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { DemoAccountSwitcher } from '@/components/common/DemoAccountSwitcher';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { cn } from '@/utils/cn';

const COMPANY_NAV = [
  { to: '/company', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/company/profile', label: 'Company Profile', icon: Building2 },
  { to: '/company/services', label: 'Service Catalog', icon: Layers },
  { to: '/company/pricing', label: 'Pricing Datasets', icon: Database },
  { to: '/company/inquiries', label: 'Customer Inquiries', icon: Inbox },
  { to: '/company/conversations', label: 'Conversations', icon: MessageSquare },
  { to: '/company/requirements', label: 'Requirement Analysis', icon: Cpu },
  { to: '/company/quotations', label: 'Quotations', icon: FileText },
  { to: '/company/approvals', label: 'Pending Approvals', icon: CheckCircle2 },
  { to: '/company/negotiations', label: 'Negotiations', icon: Handshake },
  { to: '/company/deals', label: 'Customers & Deals', icon: Users },
  { to: '/company/reviews', label: 'Reviews', icon: Star },
  { to: '/company/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/company/team', label: 'Team Management', icon: UserCheck },
  { to: '/company/settings', label: 'Settings', icon: Settings },
];

export const CompanyLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const currentUser = useQuoteWiseStore((s) => s.getCurrentUser());
  const companies = useQuoteWiseStore((s) => s.companies);
  const quotations = useQuoteWiseStore((s) => s.quotations);
  const notifications = useQuoteWiseStore((s) => s.notifications);

  const company = companies.find((c) => c.id === currentUser?.companyId);
  const pendingApprovalsCount = quotations.filter(
    (q) =>
      q.companyId === currentUser?.companyId &&
      (q.status === 'PENDING_REVIEW' || q.status === 'DRAFT')
  ).length;
  const unreadNotifs = notifications.filter(
    (n) => (n.userId === currentUser?.id || n.companyId === currentUser?.companyId) && !n.read
  ).length;

  return (
    <div className="min-h-screen flex bg-[#F7F7F7]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Dark Company Sidebar (#0A0A0A / #151515) */}
      <aside
        className={cn(
          'fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#0A0A0A] text-white border-r border-white/10 flex flex-col transition-transform duration-200 no-print',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <Link to="/">
            <Logo variant="light" size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 pt-4 pb-2">
          <div className="px-3 py-2.5 rounded-xl bg-[#151515] border border-white/10">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#FFD60A]">
              {currentUser?.role === 'COMPANY_ADMIN' ? 'Company Admin' : 'Company Rep'}
            </p>
            <p className="text-xs font-bold text-white truncate mt-0.5">
              {company?.name || 'Organization'}
            </p>
            <p className="text-[11px] text-neutral-400 truncate">
              Tenant isolated · {company?.pricingRule.currency === 'USD' || !company?.pricingRule.currency ? 'INR' : company.pricingRule.currency}
            </p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
          {COMPANY_NAV.map((item) => {
            const Icon = item.icon;
            const badgeCount =
              item.label === 'Pending Approvals' ? pendingApprovalsCount : 0;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-colors',
                    isActive
                      ? 'bg-[#FF6B00] text-white font-semibold'
                      : 'text-neutral-300 hover:bg-[#151515] hover:text-white'
                  )
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </span>
                {badgeCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#FFD60A] text-[#0A0A0A]">
                    {badgeCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-neutral-200 px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg hover:bg-neutral-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs font-semibold text-[#0A0A0A] hidden sm:inline">
              {company?.name} Workspace
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/company/notifications"
              className="relative p-2 rounded-xl hover:bg-neutral-100 text-neutral-600"
              aria-label="Company notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifs > 0 && (
                <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-[#FF6B00]" />
              )}
            </Link>
            <DemoAccountSwitcher />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
