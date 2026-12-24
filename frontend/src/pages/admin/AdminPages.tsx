import React from 'react';
import { Building2, Users, Flag, CheckCircle2, XCircle, Activity } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { RatingStars } from '@/components/ui/RatingStars';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { toast } from '@/components/ui/Toast';
import { formatDate } from '@/utils/format';

export const AdminOverviewPage: React.FC = () => {
  const { companies, users, quotations, deals, reviews, reportedOrganizations } =
    useQuoteWiseStore();

  const pendingVerifications = companies.filter((c) => c.verificationStatus === 'PENDING').length;
  const flaggedReviews = reviews.filter((r) => r.reported).length;
  const openOrgReports = reportedOrganizations.filter((r) => r.status === 'OPEN').length;

  return (
    <div className="space-y-6">
      <div>
        <Badge tone="yellow">Platform Governance</Badge>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A] mt-2">
          Platform Administrator Console
        </h1>
        <p className="text-sm text-neutral-500">
          Verify organizations, moderate reported reviews, and manage demonstration accounts.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card padding="sm">
          <p className="text-xs text-neutral-500">Registered Companies</p>
          <p className="text-2xl font-extrabold mt-1">{companies.length}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-neutral-500">Pending Verifications</p>
          <p className="text-2xl font-extrabold text-[#FF6B00] mt-1">{pendingVerifications}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-neutral-500">Flagged Reviews & Reports</p>
          <p className="text-2xl font-extrabold mt-1">{flaggedReviews + openOrgReports}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-neutral-500">Total Users / Quotations</p>
          <p className="text-2xl font-extrabold mt-1">
            {users.length} / {quotations.length}
          </p>
        </Card>
      </div>

      <Card>
        <h2 className="text-sm font-bold text-[#0A0A0A] flex items-center gap-2 mb-3">
          <Activity className="w-4 h-4 text-[#FF6B00]" /> Recent Marketplace Activity
        </h2>
        <div className="space-y-2 text-xs">
          <p className="text-neutral-600">
            • Active deals recorded across platform: <strong>{deals.length}</strong>
          </p>
          <p className="text-neutral-600">
            • Verified customer reviews published:{' '}
            <strong>{reviews.filter((r) => r.moderationStatus === 'VISIBLE').length}</strong>
          </p>
          <p className="text-neutral-600">
            • New companies currently operating with “No Reviews Yet” fair-visibility status:{' '}
            <strong>{companies.filter((c) => c.isNewCompany).length}</strong>
          </p>
        </div>
      </Card>
    </div>
  );
};

export const AdminCompaniesPage: React.FC = () => {
  const { companies, adminVerifyCompany, adminToggleCompanySuspension } = useQuoteWiseStore();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A]">
          Companies & Verification Requests
        </h1>
        <p className="text-sm text-neutral-500">
          Approve or reject organization verification and manage suspension status.
        </p>
      </div>

      <div className="space-y-3">
        {companies.map((c) => (
          <Card
            key={c.id}
            padding="sm"
            className="flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0"
                style={{ backgroundColor: c.logoColor }}
              >
                {c.logoText}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sm text-[#0A0A0A]">{c.name}</span>
                  <Badge
                    tone={
                      c.verificationStatus === 'VERIFIED'
                        ? 'success'
                        : c.verificationStatus === 'PENDING'
                        ? 'warning'
                        : 'danger'
                    }
                  >
                    {c.verificationStatus}
                  </Badge>
                  {c.isNewCompany && <Badge tone="yellow">New Company</Badge>}
                  {c.suspended && <Badge tone="danger">Suspended</Badge>}
                </div>
                <p className="text-xs text-neutral-500 mt-0.5">
                  {c.location} · {c.businessEmail} · Joined {formatDate(c.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {c.verificationStatus !== 'VERIFIED' && (
                <Button
                  size="xs"
                  variant="primary"
                  icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                  onClick={async () => {
                    await adminVerifyCompany(c.id, 'VERIFIED');
                    toast.success(`${c.name} verified`);
                  }}
                >
                  Approve Verification
                </Button>
              )}
              {(c.verificationStatus === 'PENDING' ||
                c.verificationStatus === 'VERIFICATION_PENDING' ||
                c.verificationStatus === 'UNVERIFIED') && (
                <Button
                  size="xs"
                  variant="danger"
                  icon={<XCircle className="w-3.5 h-3.5" />}
                  onClick={async () => {
                    await adminVerifyCompany(c.id, 'VERIFICATION_REJECTED');
                    toast.info(`${c.name} verification rejected`);
                  }}
                >
                  Reject
                </Button>
              )}
              <Button
                size="xs"
                variant="outline"
                onClick={() => {
                  adminToggleCompanySuspension(c.id);
                  toast.info(c.suspended ? `${c.name} reinstated` : `${c.name} suspended`);
                }}
              >
                {c.suspended ? 'Reinstate' : 'Suspend'}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const AdminUsersPage: React.FC = () => {
  const { users, adminToggleUserStatus } = useQuoteWiseStore();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A]">User Accounts</h1>
        <p className="text-sm text-neutral-500">
          Review registered customers, company staff, and suspend demo accounts if needed.
        </p>
      </div>

      <Card padding="none" className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-neutral-50 text-neutral-500 uppercase border-b border-neutral-200">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-bold text-[#0A0A0A]">{u.name}</td>
                <td className="px-4 py-3 text-neutral-600">{u.email}</td>
                <td className="px-4 py-3">
                  <Badge tone="neutral">{u.role}</Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge tone={u.status === 'ACTIVE' ? 'success' : 'danger'}>{u.status}</Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  {u.role !== 'PLATFORM_ADMIN' && (
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => {
                        adminToggleUserStatus(u.id);
                        toast.info(`Updated status for ${u.name}`);
                      }}
                    >
                      {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

export const AdminModerationPage: React.FC = () => {
  const {
    reviews,
    companies,
    reportedOrganizations,
    adminModerateReview,
    adminResolveOrgReport,
  } = useQuoteWiseStore();

  const reportedReviews = reviews.filter((r) => r.reported || r.moderationStatus === 'HIDDEN');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A]">
          Review & Organization Moderation
        </h1>
        <p className="text-sm text-neutral-500">
          Inspect flagged reviews and reported organization compliance items.
        </p>
      </div>

      <Card className="space-y-4">
        <h2 className="text-sm font-bold text-[#0A0A0A] flex items-center gap-2">
          <Flag className="w-4 h-4 text-[#FF6B00]" /> Reported Reviews ({reportedReviews.length})
        </h2>
        {reportedReviews.length === 0 ? (
          <p className="text-xs text-neutral-500">No flagged reviews in queue.</p>
        ) : (
          <div className="space-y-3">
            {reportedReviews.map((r) => {
              const comp = companies.find((c) => c.id === r.companyId);
              return (
                <div
                  key={r.id}
                  className="p-4 rounded-xl border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#0A0A0A]">
                        {comp?.name} · by {r.customerName}
                      </span>
                      <RatingStars rating={r.overallRating} />
                      <Badge tone={r.moderationStatus === 'VISIBLE' ? 'warning' : 'danger'}>
                        {r.moderationStatus}
                      </Badge>
                    </div>
                    <p className="text-neutral-700">{r.comment}</p>
                    {r.reportReason && (
                      <p className="text-amber-700 font-medium">Reason: {r.reportReason}</p>
                    )}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => {
                        adminModerateReview(r.id, 'VISIBLE');
                        toast.success('Review kept visible and cleared');
                      }}
                    >
                      Keep Visible
                    </Button>
                    <Button
                      size="xs"
                      variant="danger"
                      onClick={() => {
                        adminModerateReview(r.id, 'HIDDEN');
                        toast.info('Review hidden from public profile');
                      }}
                    >
                      Hide Review
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card className="space-y-4">
        <h2 className="text-sm font-bold text-[#0A0A0A] flex items-center gap-2">
          <Building2 className="w-4 h-4 text-[#FF6B00]" /> Reported Organizations (
          {reportedOrganizations.length})
        </h2>
        <div className="space-y-3">
          {reportedOrganizations.map((rep) => (
            <div
              key={rep.id}
              className="p-4 rounded-xl border border-neutral-200 flex items-center justify-between gap-3 text-xs"
            >
              <div>
                <p className="font-bold text-[#0A0A0A]">
                  {rep.companyName}{' '}
                  <Badge tone={rep.status === 'OPEN' ? 'warning' : 'success'} className="ml-1">
                    {rep.status}
                  </Badge>
                </p>
                <p className="text-neutral-600 mt-0.5">{rep.reason}</p>
              </div>
              {rep.status === 'OPEN' && (
                <div className="flex gap-2">
                  <Button
                    size="xs"
                    variant="primary"
                    onClick={() => {
                      adminResolveOrgReport(rep.id, 'RESOLVED');
                      toast.success('Report resolved');
                    }}
                  >
                    Resolve
                  </Button>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => {
                      adminResolveOrgReport(rep.id, 'DISMISSED');
                      toast.info('Report dismissed');
                    }}
                  >
                    Dismiss
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
