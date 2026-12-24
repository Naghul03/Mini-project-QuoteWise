import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, RefreshCw, Shield, Building2, User as UserIcon, LogOut } from 'lucide-react';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { toast } from '@/components/ui/Toast';
import { cn } from '@/utils/cn';
import type { UserRole } from '@/types/domain';

const ROLE_LABELS: Record<UserRole, string> = {
  CUSTOMER: 'Customer',
  COMPANY_ADMIN: 'Company Admin',
  COMPANY_REPRESENTATIVE: 'Company Rep',
  PLATFORM_ADMIN: 'Platform Admin',
};

function getHomePath(role: UserRole): string {
  switch (role) {
    case 'CUSTOMER':
      return '/customer';
    case 'COMPANY_ADMIN':
    case 'COMPANY_REPRESENTATIVE':
      return '/company';
    case 'PLATFORM_ADMIN':
      return '/admin';
  }
}

export const DemoAccountSwitcher: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const {
    appMode,
    users,
    demoAccounts,
    companies,
    getCurrentUser,
    loginDemo,
    logout,
    resetDemoData,
  } = useQuoteWiseStore();

  const currentUser = getCurrentUser();
  const sourceUsers = appMode === 'connected' ? demoAccounts : users;

  if (appMode === 'connected' && sourceUsers.length === 0 && !currentUser) {
    return null;
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer',
          dark
            ? 'bg-white/10 text-white border-white/15 hover:bg-white/15'
            : 'bg-neutral-100 text-[#0A0A0A] border-neutral-200 hover:bg-neutral-200/70'
        )}
      >
        <span className="h-2 w-2 rounded-full bg-[#FF6B00]" />
        <span className="max-w-[150px] truncate">
          {currentUser ? `${currentUser.name} (${ROLE_LABELS[currentUser.role]})` : 'Demo Accounts'}
        </span>
        <ChevronDown className="w-3.5 h-3.5 opacity-70" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white border border-neutral-200 shadow-2xl z-50 overflow-hidden text-[#0A0A0A]">
            <div className="px-4 py-3 bg-[#0A0A0A] text-white flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#FFD60A]">
                  {appMode === 'connected' ? 'Demo Accounts (DB)' : 'Demo Account Switcher'}
                </p>
                <p className="text-[11px] text-neutral-300 mt-0.5">
                  {appMode === 'connected'
                    ? 'Authenticated via Spring Security JWT'
                    : 'Local mock mode'}
                </p>
              </div>
              {appMode === 'mock' && (
                <button
                  type="button"
                  onClick={() => {
                    resetDemoData();
                    setOpen(false);
                    toast.info('Demo data reset');
                    navigate('/');
                  }}
                  title="Reset Demo Data"
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-neutral-100">
              {sourceUsers.map((u) => {
                const comp = u.companyId
                  ? companies.find((c) => c.id === u.companyId)
                  : undefined;
                const active = u.id === currentUser?.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={async () => {
                      try {
                        await loginDemo(u.id);
                        setOpen(false);
                        toast.success(`Signed in as ${u.name}`, ROLE_LABELS[u.role]);
                        navigate(getHomePath(u.role));
                      } catch (err) {
                        toast.error('Switch failed', err instanceof Error ? err.message : 'Error');
                      }
                    }}
                    className={cn(
                      'w-full px-4 py-2.5 text-left flex items-center gap-3 hover:bg-neutral-50 transition-colors cursor-pointer',
                      active && 'bg-[#FFF3B0]/50'
                    )}
                  >
                    <div className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center shrink-0">
                      {u.role === 'CUSTOMER' && <UserIcon className="w-4 h-4 text-[#FF6B00]" />}
                      {(u.role === 'COMPANY_ADMIN' || u.role === 'COMPANY_REPRESENTATIVE') && (
                        <Building2 className="w-4 h-4 text-[#0A0A0A]" />
                      )}
                      {u.role === 'PLATFORM_ADMIN' && <Shield className="w-4 h-4 text-emerald-600" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#0A0A0A] truncate">{u.name}</p>
                      <p className="text-[11px] text-neutral-500 truncate">
                        {ROLE_LABELS[u.role]}
                        {comp ? ` · ${comp.name}` : ''}
                      </p>
                    </div>
                    {active && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFD60A] text-[#0A0A0A]">
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {currentUser && (
              <div className="p-2 bg-neutral-50 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    setOpen(false);
                    navigate('/login');
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
