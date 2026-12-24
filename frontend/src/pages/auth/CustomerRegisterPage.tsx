import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { toast } from '@/components/ui/Toast';
import {
  INDIAN_STATES,
  INDIAN_STATES_CITIES,
  isValidIndianPhone,
  isValidIndianPin,
} from '@/utils/indianLocations';

const schema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Minimum 6 characters required'),
  phoneNumber: z
    .string()
    .optional()
    .refine((v) => !v || isValidIndianPhone(v), 'Enter a valid 10-digit Indian mobile number'),
  businessName: z.string().optional(),
  state: z.string().min(2, 'Select state'),
  city: z.string().min(2, 'Select city'),
  pinCode: z
    .string()
    .optional()
    .refine((v) => !v || isValidIndianPin(v), 'Enter a valid 6-digit Indian PIN code'),
});

type FormValues = z.infer<typeof schema>;

export const CustomerRegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const registerCustomer = useQuoteWiseStore((s) => s.registerCustomer);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      state: 'Tamil Nadu',
      city: 'Chennai',
    },
  });

  const selectedState = watch('state');
  const cities = INDIAN_STATES_CITIES[selectedState] || [];

  const onSubmit = async (data: FormValues) => {
    setSubmitting(true);
    try {
      const user = await registerCustomer(data.name, data.email, data.businessName, {
        password: data.password,
        phoneNumber: data.phoneNumber,
        businessName: data.businessName,
        city: data.city,
        state: data.state,
        pinCode: data.pinCode,
      });
      toast.success('Customer account created!', `Welcome to QuoteWise AI, ${user.name}`);
      navigate('/customer');
    } catch (err) {
      toast.error('Registration failed', err instanceof Error ? err.message : 'Unable to register');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] py-12 px-4 flex items-center justify-center bg-[#F7F7F7]">
      <Card padding="lg" className="max-w-lg w-full">
        <Badge tone="orange">Customer Registration (India)</Badge>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A] mt-3">
          Create your Customer Account
        </h1>
        <p className="text-sm text-neutral-500 mt-1">
          Create your independent project workspace and receive INR quotations.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <Input
              label="Full Name *"
              placeholder="e.g. Kavya Krishnan"
              error={errors.name?.message}
              {...register('name')}
            />
            <Input
              label="Email Address *"
              type="email"
              placeholder="kavya@brand.in"
              error={errors.email?.message}
              {...register('email')}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <Input
              label="Password *"
              type="password"
              placeholder="Min 6 characters"
              error={errors.password?.message}
              {...register('password')}
            />
            <Input
              label="Indian Mobile (+91)"
              placeholder="+91 98405 66778"
              error={errors.phoneNumber?.message}
              {...register('phoneNumber')}
            />
          </div>

          <Input
            label="Business / Organization Name (Optional)"
            placeholder="e.g. SilkLoom Apparel"
            error={errors.businessName?.message}
            {...register('businessName')}
          />

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">State *</label>
              <select
                {...register('state')}
                onChange={(e) => {
                  setValue('state', e.target.value);
                  setValue('city', INDIAN_STATES_CITIES[e.target.value]?.[0] || '');
                }}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">City *</label>
              <select
                {...register('city')}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm"
              >
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="PIN Code"
              placeholder="600018"
              error={errors.pinCode?.message}
              {...register('pinCode')}
            />
          </div>

          <Button type="submit" className="w-full" size="md" loading={submitting}>
            Create Customer Account
          </Button>
        </form>

        <p className="text-xs text-neutral-500 mt-5 text-center">
          Representing a service company?{' '}
          <Link to="/register/company" className="text-[#FF6B00] font-semibold hover:underline">
            Register your company
          </Link>
        </p>
      </Card>
    </div>
  );
};
