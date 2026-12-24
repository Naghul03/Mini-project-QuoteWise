import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <div className="min-h-[calc(100vh-4rem)] py-12 px-4 flex items-center justify-center bg-[#F7F7F7]">
      <Card padding="lg" className="max-w-md w-full">
        <Badge tone="neutral">Account Recovery (Simulated)</Badge>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A] mt-3">Reset Password</h1>
        {sent ? (
          <div className="mt-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <CheckCircle2 className="w-4 h-4" /> Reset instructions simulated
            </div>
            <p className="text-xs text-emerald-800">
              In production, a time-limited token email would be dispatched to <strong>{email}</strong>. You can return to login and use any demo account immediately.
            </p>
            <Link to="/login" className="inline-block text-xs font-bold text-[#FF6B00] pt-2">
              ← Return to Login
            </Link>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
            className="mt-5 space-y-4"
          >
            <Input
              label="Registered Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.demo"
              required
            />
            <Button type="submit" className="w-full">
              Send Reset Link
            </Button>
            <div className="text-center">
              <Link to="/login" className="text-xs text-neutral-500 hover:text-[#0A0A0A]">
                Back to sign in
              </Link>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
};
