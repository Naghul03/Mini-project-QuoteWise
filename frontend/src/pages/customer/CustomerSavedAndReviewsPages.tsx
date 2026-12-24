import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Star, Bell, CheckCircle2, Settings as SettingsIcon, Edit3 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { RatingStars } from '@/components/ui/RatingStars';
import { EmptyState } from '@/components/ui/EmptyState';
import { Textarea } from '@/components/ui/Input';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { toast } from '@/components/ui/Toast';
import { formatDate, formatDateTime } from '@/utils/format';
import type { ReviewCategoryRatings } from '@/types/domain';

export const CustomerSavedCompaniesPage: React.FC = () => {
  const { getCurrentUser, companies, savedCompanyIdsByUser, toggleSaveCompany } =
    useQuoteWiseStore();
  const user = getCurrentUser();
  if (!user) return null;

  const savedIds = savedCompanyIdsByUser[user.id] || [];
  const saved = companies.filter((c) => savedIds.includes(c.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Saved Companies</h1>
        <p className="text-sm text-neutral-500">Shortlisted organizations for your upcoming projects.</p>
      </div>
      {saved.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="w-6 h-6" />}
          title="No saved companies"
          description="Bookmark organizations while exploring so you can send them project inquiries later."
          action={
            <Link to="/customer/explore">
              <Button>Explore Companies</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {saved.map((c) => (
            <Card key={c.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-base text-[#0A0A0A]">{c.name}</span>
                {c.isNewCompany && <Badge tone="yellow">New Company</Badge>}
              </div>
              <p className="text-xs text-neutral-600 line-clamp-2">{c.description}</p>
              <RatingStars rating={c.averageRating} reviewCount={c.reviewCount} />
              <div className="flex items-center gap-2 pt-2">
                <Link to={`/companies/${c.id}`} className="flex-1">
                  <Button size="xs" variant="primary" className="w-full">
                    View Profile
                  </Button>
                </Link>
                <Button size="xs" variant="outline" onClick={() => toggleSaveCompany(c.id)}>
                  Remove
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export const CustomerReviewsPage: React.FC = () => {
  const { getCurrentUser, deals, reviews, companies, submitReview, editReview } =
    useQuoteWiseStore();
  const user = getCurrentUser();
  const [activeDealId, setActiveDealId] = useState<string | null>(null);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [comment, setComment] = useState('');
  const [categories, setCategories] = useState<ReviewCategoryRatings>({
    qualityOfWork: 5,
    communication: 5,
    pricingTransparency: 5,
    timelyDelivery: 5,
    customerSupport: 5,
  });

  if (!user) return null;

  const completedDeals = deals.filter(
    (d) => d.customerId === user.id && d.lifecycleStatus === 'COMPLETED'
  );
  const reviewedDealIds = new Set(reviews.map((r) => r.dealId));
  const eligibleDeals = completedDeals.filter((d) => !reviewedDealIds.has(d.id));
  const myReviews = reviews.filter((r) => r.customerId === user.id);

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error('Please write a brief review comment');
      return;
    }
    try {
      if (editingReviewId) {
        await editReview(editingReviewId, categories, comment);
        setEditingReviewId(null);
        toast.success('Verified review updated');
      } else if (activeDealId) {
        await submitReview({ dealId: activeDealId, categories, comment });
        setActiveDealId(null);
        toast.success('Verified review submitted', 'Company rating updated dynamically.');
      }
      setComment('');
    } catch (err) {
      toast.error('Review error', err instanceof Error ? err.message : 'Error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Verified Ratings & Reviews</h1>
        <p className="text-sm text-neutral-500">
          Only customers with confirmed service completion can review an organization (one review per deal).
        </p>
      </div>

      {/* Eligible Completed Deals */}
      {eligibleDeals.length > 0 && (
        <Card className="border-[#FFD60A] bg-[#FFF3B0]/30 space-y-3">
          <h2 className="text-sm font-extrabold text-[#0A0A0A]">
            Completed Deals Eligible for Verified Review ({eligibleDeals.length})
          </h2>
          {eligibleDeals.map((d) => {
            const comp = companies.find((c) => c.id === d.companyId);
            return (
              <div
                key={d.id}
                className="p-3.5 rounded-xl bg-white border border-neutral-200 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#0A0A0A]">{d.projectTitle}</p>
                  <p className="text-xs text-neutral-500">
                    {comp?.name} · Completed {formatDate(d.completedAt)}
                  </p>
                </div>
                <Button
                  size="xs"
                  variant="primary"
                  icon={<Star className="w-3.5 h-3.5" />}
                  onClick={() => {
                    setActiveDealId(d.id);
                    setEditingReviewId(null);
                    setComment('');
                  }}
                >
                  Write Verified Review
                </Button>
              </div>
            );
          })}
        </Card>
      )}

      {(activeDealId || editingReviewId) && (
        <Card>
          <h2 className="text-base font-bold text-[#0A0A0A] mb-4">
            {editingReviewId ? 'Edit Your Verified Review' : 'Submit Verified Review'}
          </h2>
          <form onSubmit={handleSaveReview} className="space-y-4">
            <div className="grid sm:grid-cols-5 gap-3">
              {(
                [
                  ['qualityOfWork', 'Quality of Work'],
                  ['communication', 'Communication'],
                  ['pricingTransparency', 'Pricing Transparency'],
                  ['timelyDelivery', 'Timely Delivery'],
                  ['customerSupport', 'Customer Support'],
                ] as const
              ).map(([key, label]) => (
                <div key={key} className="space-y-1">
                  <label className="block text-xs font-semibold text-neutral-700">{label}</label>
                  <select
                    value={categories[key]}
                    onChange={(e) =>
                      setCategories((c) => ({ ...c, [key]: Number(e.target.value) }))
                    }
                    className="w-full rounded-xl border border-neutral-300 px-2.5 py-2 text-xs font-bold"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} ★
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <Textarea
              label="Written Feedback *"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share specifics about requirement clarity, quotation accuracy, and delivery..."
              required
            />
            <div className="flex gap-2">
              <Button type="submit" variant="primary" size="sm">
                {editingReviewId ? 'Update Review' : 'Publish Verified Review'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setActiveDealId(null);
                  setEditingReviewId(null);
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="space-y-3">
        <h2 className="text-lg font-extrabold text-[#0A0A0A]">My Submitted Reviews</h2>
        {myReviews.length === 0 ? (
          <EmptyState
            icon={<Star className="w-6 h-6" />}
            title="No reviews submitted yet"
            description="Complete a deal with a service provider to unlock verified review submission."
          />
        ) : (
          myReviews.map((rev) => {
            const comp = companies.find((c) => c.id === rev.companyId);
            return (
              <Card key={rev.id} className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-sm text-[#0A0A0A]">
                      {comp?.name} — {rev.projectTitle}
                    </p>
                    <p className="text-xs text-neutral-500">{formatDate(rev.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <RatingStars rating={rev.overallRating} />
                    <Button
                      size="xs"
                      variant="outline"
                      icon={<Edit3 className="w-3 h-3" />}
                      onClick={() => {
                        setEditingReviewId(rev.id);
                        setActiveDealId(null);
                        setCategories(rev.categories);
                        setComment(rev.comment);
                      }}
                    >
                      Edit
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-neutral-700">{rev.comment}</p>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};

export const NotificationsPage: React.FC<{ portal: 'customer' | 'company' }> = ({ portal }) => {
  const { getCurrentUser, notifications, markNotificationRead, markAllNotificationsRead } =
    useQuoteWiseStore();
  const user = getCurrentUser();
  if (!user) return null;

  const list = notifications
    .filter((n) =>
      portal === 'customer'
        ? n.userId === user.id
        : n.userId === user.id || n.companyId === user.companyId
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Notifications</h1>
          <p className="text-sm text-neutral-500">Live updates across inquiries, quotations, and deals.</p>
        </div>
        {list.some((n) => !n.read) && (
          <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
            Mark All Read
          </Button>
        )}
      </div>
      {list.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-6 h-6" />}
          title="All caught up"
          description="You have no notifications right now."
        />
      ) : (
        <div className="space-y-2.5">
          {list.map((n) => (
            <Card
              key={n.id}
              padding="sm"
              className={`flex items-center justify-between gap-4 ${
                !n.read ? 'border-[#FF6B00]/50 bg-[#FFF3B0]/20' : ''
              }`}
            >
              <Link
                to={n.linkPath}
                onClick={() => markNotificationRead(n.id)}
                className="flex-1 min-w-0"
              >
                <div className="flex items-center gap-2">
                  {!n.read && <span className="w-2 h-2 rounded-full bg-[#FF6B00]" />}
                  <p className="text-sm font-bold text-[#0A0A0A]">{n.title}</p>
                </div>
                <p className="text-xs text-neutral-600 mt-0.5">{n.message}</p>
                <p className="text-[11px] text-neutral-400 mt-1">{formatDateTime(n.createdAt)}</p>
              </Link>
              {!n.read && (
                <Button
                  size="xs"
                  variant="ghost"
                  icon={<CheckCircle2 className="w-4 h-4" />}
                  onClick={() => markNotificationRead(n.id)}
                >
                  Mark Read
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export const CustomerSettingsPage: React.FC = () => {
  const { getCurrentUser, resetDemoData } = useQuoteWiseStore();
  const user = getCurrentUser();
  if (!user) return null;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Account Settings</h1>
        <p className="text-sm text-neutral-500">Manage your QuoteWise AI workspace preferences.</p>
      </div>
      <Card className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-neutral-100">
            <SettingsIcon className="w-5 h-5 text-[#FF6B00]" />
          </div>
          <div>
            <p className="font-bold text-sm text-[#0A0A0A]">{user.name}</p>
            <p className="text-xs text-neutral-500">{user.email} · {user.role}</p>
          </div>
        </div>
        <div className="pt-4 border-t border-neutral-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#0A0A0A]">Reset Demonstration State</p>
            <p className="text-xs text-neutral-500">
              Restore original seeded companies, chats, quotations, and deals in localStorage.
            </p>
          </div>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              resetDemoData();
              toast.info('Demo state reset');
            }}
          >
            Reset Demo Data
          </Button>
        </div>
      </Card>
    </div>
  );
};
