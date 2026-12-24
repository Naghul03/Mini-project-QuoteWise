import React from 'react';
import { Link } from 'react-router-dom';
import { UserSearch, Building2, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export const RegisterChoicePage: React.FC = () => {
  return (
    <div className="min-h-[calc(100vh-4rem)] py-14 px-4 flex items-center justify-center bg-[#F7F7F7]">
      <div className="max-w-3xl w-full space-y-6">
        <div className="text-center">
          <Badge tone="orange">Role Selection</Badge>
          <h1 className="text-3xl font-extrabold text-[#0A0A0A] mt-2">
            How will you use QuoteWise AI?
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Choose your workspace role to begin onboarding.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Link to="/register/customer" className="block">
            <Card hoverable className="h-full flex flex-col justify-between p-7">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#FFF3B0] text-[#0A0A0A] flex items-center justify-center mb-4">
                  <UserSearch className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-extrabold text-[#0A0A0A]">
                  I am looking for a service
                </h2>
                <p className="text-sm text-neutral-600 mt-2 leading-relaxed">
                  Create reusable project briefs, chat with service teams + QuoteWise AI, compare approved quotes, and track delivery.
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#FF6B00]">
                Register as Customer <ArrowRight className="w-4 h-4" />
              </div>
            </Card>
          </Link>

          <Link to="/register/company" className="block">
            <Card hoverable dark className="h-full flex flex-col justify-between p-7">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#FF6B00] text-white flex items-center justify-center mb-4">
                  <Building2 className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-extrabold text-white">
                  I represent a company
                </h2>
                <p className="text-sm text-neutral-300 mt-2 leading-relaxed">
                  Launch your verified organization profile, upload CSV/Excel pricing datasets, and approve rule-calculated customer quotations.
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#FFD60A]">
                Start Company Onboarding <ArrowRight className="w-4 h-4" />
              </div>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
};
