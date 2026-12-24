import React, { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Search,
  FolderKanban,
  MessageSquare,
  FileText,
  Scale,
  Bookmark,
  Star,
  Bell,
  Settings,
  Menu,
  X,
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { DemoAccountSwitcher } from '@/components/common/DemoAccountSwitcher';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { cn } from '@/utils/cn';

const NAV_ITEMS = [
  { to: '/customer', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/customer/explore', label: 'Explore Companies', icon: Search },
  { to: '/customer/projects', label: 'My Projects', icon: FolderKanban },
  { to: '/customer/conversations', label: 'Conversations', icon: MessageSquare },
  { to: '/customer/quotations', label: 'My Quotations', icon: FileText },
  { to: '/customer/compare', label: 'Compare Quotations', icon: Scale },
  { to: '/customer/saved', label: 'Saved Companies', icon: Bookmark },
  { to: '/customer/reviews', label: 'Reviews', icon: Star },
  { to: '/customer/notifications', label: 'Notifications', icon: Bell },
  { to: '/customer/settings', label: 'Settings', icon: Settings },
];

export const CustomerLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const currentUser = useQuoteWiseStore((s) => s.getCurrentUser());
  const notifications = useQuoteWiseStore((s) => s.notifications);
  const conversations = useQuoteWiseStore((s) => s.conversations);

  const unreadNotifs = notifications.filter(
    (n) => n.userId === currentUser?.id && !n.read
  ).length;
  const unreadChats = conversations
    .filter((c) => c.customerId === currentUser?.id)
    .reduce((acc, c) => acc + c.unreadByCustomer, 0);

  return (
    <div className="min-h-screen flex bg-[#F7F7F7]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Light Customer Sidebar */}
      <aside
        className={cn(
          'fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-white border-r border-neutral-200 flex flex-col transition-transform duration-200 no-print',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-neutral-100">
          <Link to="/">
            <Logo size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-neutral-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 pt-4 pb-2">
          <div className="px-3 py-2 rounded-xl bg-[#FFF3B0]/50 border border-[#FFD60A]/50">
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">
              Customer Portal
            </p>
            <p className="text-xs font-bold text-[#0A0A0A] truncate mt-0.5">
              {currentUser?.name}
            </p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const badgeCount =
              item.label === 'Notifications'
                ? unreadNotifs
                : item.label === 'Conversations'
                ? unreadChats
                : 0;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[#0A0A0A] text-white'
                      : 'text-neutral-600 hover:bg-neutral-100 hover:text-[#0A0A0A]'
                  )
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </span>
                {badgeCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#FF6B00] text-white">
                    {badgeCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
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
            <span className="text-xs font-medium text-neutral-500 hidden sm:inline">
              AI-assisted discovery & transparent quotation workspace
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/customer/notifications"
              className="relative p-2 rounded-xl hover:bg-neutral-100 text-neutral-600"
              aria-label="Notifications"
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
