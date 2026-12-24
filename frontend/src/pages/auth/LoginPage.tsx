import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Shield, User as UserIcon, ArrowRight, Info } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { toast } from '@/components/ui/Toast';
import type { UserRole } from '@/types/domain';

function roleRedirect(role: UserRole): string {
  if (role === 'CUSTOMER') return '/customer';
  if (role === 'PLATFORM_ADMIN') return '/admin';
  return '/company';
}

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('ananya@kaveriwear.demo');
  const [password, setPassword] = useState('Demo@1234');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { appMode, users, demoAccounts, companies, loginWithPassword, loginDemo } =
    useQuoteWiseStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await loginWithPassword(email, password);
      if (!res.ok || !res.user) {
        setError(res.error || 'Unable to sign in.');
        return;
      }
      toast.success(`Welcome back, ${res.user.name}`);
      navigate(roleRedirect(res.user.role));
    } finally {
      setSubmitting(false);
    }
  };

  const quickUsers = appMode === 'connected' ? demoAccounts : users;

  return (
    <div className="min-h-[calc(100vh-4rem)] py-12 px-4 flex items-center justify-center bg-[#F7F7F7]">
      <div className="max-w-4xl w-full grid md:grid-cols-2 gap-6 items-start">
        <Card padding="lg">
          <Badge tone="orange">Secure Sign In</Badge>
          <h1 className="text-2xl font-extrabold text-[#0A0A0A] mt-3">
            Sign in to QuoteWise AI
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Access your Customer, Company, or Platform Administrator workspace.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              label="Registered Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {error && (
              <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-xl">
                {error}
              </p>
            )}
            <div className="flex items-center justify-between text-xs">
              <Link to="/forgot-password" className="text-[#FF6B00] font-semibold hover:underline">
                Forgot password?
              </Link>
              <Link to="/register" className="text-neutral-600 hover:text-[#0A0A0A]">
                Create an account →
              </Link>
            </div>
            <Button
              type="submit"
              className="w-full"
              size="md"
              loading={submitting}
              icon={<ArrowRight className="w-4 h-4" />}
            >
              Sign In
            </Button>
          </form>

          <div className="mt-5 p-3 rounded-xl bg-neutral-100 text-[11px] text-neutral-600 flex items-start gap-2">
            <Info className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
            <span>
              {appMode === 'connected'
                ? 'Authenticated via Spring Security (BCrypt password hashing + HttpOnly JWT session).'
                : 'Running in offline mock mode.'}
            </span>
          </div>
        </Card>

        {quickUsers.length > 0 && (
          <Card dark padding="lg" className="space-y-4">
            <div>
              <Badge tone="yellow">Development Demo Access</Badge>
              <h2 className="text-xl font-extrabold text-white mt-2">
                Indian Marketplace Demo Accounts
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                Seeded demo password: <code className="text-[#FFD60A]">Demo@1234</code>
              </p>
            </div>

            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {quickUsers.map((u) => {
                const comp = u.companyId
                  ? companies.find((c) => c.id === u.companyId)
                  : undefined;
                const Icon =
                  u.role === 'CUSTOMER'
                    ? UserIcon
                    : u.role === 'PLATFORM_ADMIN'
                    ? Shield
                    : Building2;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={async () => {
                      try {
                        await loginDemo(u.id);
                        toast.success(`Signed in as ${u.name}`);
                        navigate(roleRedirect(u.role));
                      } catch (err) {
                        toast.error('Login failed', err instanceof Error ? err.message : 'Error');
                      }
                    }}
                    className="w-full text-left p-3 rounded-xl bg-[#0A0A0A] border border-white/10 hover:border-[#FF6B00] transition-colors flex items-start gap-3 cursor-pointer"
                  >
                    <div className="p-2 rounded-lg bg-white/10 text-[#FFD60A] shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-white">{u.name}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FF6B00] text-white">
                          {u.role.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-0.5">{u.email}</p>
                      {comp && <p className="text-[11px] text-[#FFD60A] mt-0.5">{comp.name}</p>}
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};
