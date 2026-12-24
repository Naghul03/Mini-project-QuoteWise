import React from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { ShieldCheck, Building2, Users, Flag, Activity } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { DemoAccountSwitcher } from '@/components/common/DemoAccountSwitcher';
import { cn } from '@/utils/cn';

const ADMIN_NAV = [
  { to: '/admin', label: 'Platform Overview', icon: Activity, end: true },
  { to: '/admin/companies', label: 'Companies & Verification', icon: Building2 },
  { to: '/admin/users', label: 'User Accounts', icon: Users },
  { to: '/admin/moderation', label: 'Review & Org Moderation', icon: Flag },
];

export const AdminLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex bg-[#F7F7F7]">
      <aside className="hidden md:flex sticky top-0 h-screen w-64 bg-[#0A0A0A] text-white border-r border-white/10 flex-col">
        <div className="h-16 px-5 flex items-center border-b border-white/10">
          <Link to="/">
            <Logo variant="light" size="sm" />
          </Link>
        </div>
        <div className="px-4 pt-4 pb-2">
          <div className="px-3 py-2 rounded-xl bg-[#151515] border border-white/10 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#FFD60A]" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#FFD60A]">
                Platform Admin
              </p>
              <p className="text-xs text-neutral-300">Governance & Moderation</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 px-3 py-3 space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[#FF6B00] text-white'
                      : 'text-neutral-300 hover:bg-[#151515] hover:text-white'
                  )
                }
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-neutral-200 px-6 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            QuoteWise AI Internal Moderation Console
          </span>
          <DemoAccountSwitcher />
        </header>
        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
