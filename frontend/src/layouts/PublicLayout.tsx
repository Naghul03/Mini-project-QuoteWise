import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, Globe } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import { DemoAccountSwitcher } from '@/components/common/DemoAccountSwitcher';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import type { AppLocale } from '@/i18n/translations';

export const PublicLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { getCurrentUser, locale, setLocale } = useQuoteWiseStore();
  const currentUser = getCurrentUser();
  const isHome = location.pathname === '/';

  const portalLink =
    currentUser?.role === 'CUSTOMER'
      ? '/customer'
      : currentUser?.role === 'PLATFORM_ADMIN'
      ? '/admin'
      : currentUser
      ? '/company'
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F7]">
      <header
        className={
          isHome
            ? 'sticky top-0 z-40 bg-[#0A0A0A]/95 backdrop-blur border-b border-white/10 text-white'
            : 'sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-neutral-200 text-[#0A0A0A]'
        }
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <Logo variant={isHome ? 'light' : 'dark'} showBadge />
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
            <Link to="/" className="hover:text-[#FF6B00] transition-colors">
              Home
            </Link>
            <Link to="/explore" className="hover:text-[#FF6B00] transition-colors">
              Explore Companies
            </Link>
            <a href="/#how-it-works" className="hover:text-[#FF6B00] transition-colors">
              How It Works
            </a>
            <a href="/#features" className="hover:text-[#FF6B00] transition-colors">
              Features
            </a>
            <a href="/#for-companies" className="hover:text-[#FF6B00] transition-colors">
              For Companies
            </a>
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <div className="inline-flex items-center gap-1 text-xs">
              <Globe className="w-3.5 h-3.5 opacity-60" />
              <select
                aria-label="Language"
                value={locale}
                onChange={(e) => setLocale(e.target.value as AppLocale)}
                className={
                  isHome
                    ? 'bg-[#151515] text-white border border-white/15 rounded-lg px-2 py-1 text-xs'
                    : 'bg-neutral-100 text-[#0A0A0A] border border-neutral-200 rounded-lg px-2 py-1 text-xs'
                }
              >
                <option value="en">EN</option>
                <option value="ta">தமிழ்</option>
                <option value="hi">हिन्दी</option>
              </select>
            </div>
            <DemoAccountSwitcher dark={isHome} />
            {portalLink ? (
              <Link to={portalLink}>
                <Button size="sm" variant="primary">
                  Open Workspace
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button
                    size="sm"
                    variant={isHome ? 'ghost' : 'outline'}
                    className={isHome ? 'text-white hover:bg-white/10 hover:text-white' : ''}
                  >
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" variant="primary">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-lg hover:bg-black/10"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-neutral-800/20 px-4 py-4 space-y-3 bg-[#0A0A0A] text-white">
            <div className="flex flex-col gap-2 text-sm font-medium">
              <Link to="/" onClick={() => setMobileOpen(false)} className="py-1.5">
                Home
              </Link>
              <Link to="/explore" onClick={() => setMobileOpen(false)} className="py-1.5">
                Explore Companies
              </Link>
              <a href="/#how-it-works" onClick={() => setMobileOpen(false)} className="py-1.5">
                How It Works
              </a>
              <a href="/#features" onClick={() => setMobileOpen(false)} className="py-1.5">
                Features
              </a>
              <a href="/#for-companies" onClick={() => setMobileOpen(false)} className="py-1.5">
                For Companies
              </a>
            </div>
            <div className="pt-3 border-t border-white/10 flex flex-wrap gap-2">
              <DemoAccountSwitcher dark />
              <Link to="/login" onClick={() => setMobileOpen(false)}>
                <Button size="sm" variant="outline">
                  Login
                </Button>
              </Link>
              <Link to="/register" onClick={() => setMobileOpen(false)}>
                <Button size="sm" variant="primary">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-[#0A0A0A] text-neutral-400 border-t border-white/10 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <Logo variant="light" />
            <p className="text-xs leading-relaxed text-neutral-400">
              AI understands requirements. Company rules calculate prices. Administrators approve quotations. Customers make the final decision.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Marketplace
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/explore" className="hover:text-[#FF6B00]">Explore Companies</Link></li>
              <li><Link to="/register/customer" className="hover:text-[#FF6B00]">Customer Registration</Link></li>
              <li><Link to="/register/company" className="hover:text-[#FF6B00]">Company Onboarding</Link></li>
              <li><Link to="/login" className="hover:text-[#FF6B00]">Demo Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Platform Architecture
            </h4>
            <ul className="space-y-2 text-xs">
              <li>Simulated AI Requirement Intelligence</li>
              <li>Rule-Based Quotation Engine</li>
              <li>Human-in-the-Loop Approvals</li>
              <li>Multi-Tenant Pricing Isolation</li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Demonstration Notice
            </h4>
            <p className="text-xs leading-relaxed">
              QuoteWise AI prototype running in standalone mock mode (`AI_MODE=mock`). Fictional demo organizations and sample datasets are preloaded for evaluation.
            </p>
            <p className="text-xs text-neutral-500 mt-3">support@quotewise-ai.demo</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
