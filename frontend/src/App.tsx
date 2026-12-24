import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { ToastContainer } from '@/components/ui/Toast';
import { Button } from '@/components/ui/Button';
import { PublicLayout } from '@/layouts/PublicLayout';
import { CustomerLayout } from '@/layouts/CustomerLayout';
import { CompanyLayout } from '@/layouts/CompanyLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';

import { LandingPage } from '@/pages/public/LandingPage';
import { CompanyProfilePage } from '@/pages/public/CompanyProfilePage';
import { ExploreCompaniesView } from '@/features/company-discovery/ExploreCompaniesView';

import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterChoicePage } from '@/pages/auth/RegisterChoicePage';
import { CustomerRegisterPage } from '@/pages/auth/CustomerRegisterPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { CompanyOnboardingPage } from '@/pages/auth/CompanyOnboardingPage';

import { CustomerOverviewPage } from '@/pages/customer/CustomerOverviewPage';
import { CustomerProjectsPage } from '@/pages/customer/CustomerProjectsPage';
import { CustomerQuotationsPage } from '@/pages/customer/CustomerQuotationsPage';
import { QuotationDocumentPage } from '@/pages/customer/QuotationDocumentPage';
import { CompareQuotationsPage } from '@/pages/customer/CompareQuotationsPage';
import {
  CustomerSavedCompaniesPage,
  CustomerReviewsPage,
  NotificationsPage,
  CustomerSettingsPage,
} from '@/pages/customer/CustomerSavedAndReviewsPages';
import { ThreeWayConversationWorkspace } from '@/features/conversations/ThreeWayConversationWorkspace';

import { CompanyOverviewPage } from '@/pages/company/CompanyOverviewPage';
import { CompanyPricingPage } from '@/pages/company/CompanyPricingPage';
import {
  CompanyQuotationsListPage,
  CompanyApprovalsPage,
  CompanyQuotationEditorPage,
} from '@/pages/company/CompanyQuotationsAndApprovalPage';
import { CompanyNegotiationsPage } from '@/pages/company/CompanyNegotiationsPage';
import {
  CompanyProfileEditPage,
  CompanyServicesPage,
  CompanyInquiriesPage,
  CompanyRequirementsPage,
  CompanyDealsPage,
  CompanyReviewsPage,
  CompanyAnalyticsPage,
  CompanyTeamPage,
  CompanySettingsPage,
} from '@/pages/company/CompanyOperationsPages';

import {
  AdminOverviewPage,
  AdminCompaniesPage,
  AdminUsersPage,
  AdminModerationPage,
} from '@/pages/admin/AdminPages';

export const App: React.FC = () => {
  const { appMode, backendError, hydrateFromBackend } = useQuoteWiseStore();

  useEffect(() => {
    if (appMode === 'connected') {
      void hydrateFromBackend();
    }
  }, [appMode]);

  return (
    <BrowserRouter>
      <ToastContainer />
      {appMode === 'connected' && backendError && (
        <div className="bg-red-600 text-white px-4 py-2.5 text-xs flex flex-wrap items-center justify-center gap-3 z-50 no-print">
          <span className="inline-flex items-center gap-2 font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {backendError}
          </span>
          <Button
            size="xs"
            variant="yellow"
            icon={<RefreshCw className="w-3 h-3" />}
            onClick={() => void hydrateFromBackend()}
          >
            Retry Connection
          </Button>
        </div>
      )}
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/explore"
            element={
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <ExploreCompaniesView />
              </div>
            }
          />
          <Route path="/companies/:id" element={<CompanyProfilePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterChoicePage />} />
          <Route path="/register/customer" element={<CustomerRegisterPage />} />
          <Route path="/register/company" element={<CompanyOnboardingPage />} />
          <Route path="/onboarding/company" element={<CompanyOnboardingPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        {/* Customer Portal */}
        <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
          <Route path="/customer" element={<CustomerLayout />}>
            <Route index element={<CustomerOverviewPage />} />
            <Route path="explore" element={<ExploreCompaniesView />} />
            <Route path="projects" element={<CustomerProjectsPage />} />
            <Route
              path="conversations"
              element={<ThreeWayConversationWorkspace portal="customer" />}
            />
            <Route path="quotations" element={<CustomerQuotationsPage />} />
            <Route path="quotations/:id" element={<QuotationDocumentPage />} />
            <Route path="compare" element={<CompareQuotationsPage />} />
            <Route path="saved" element={<CustomerSavedCompaniesPage />} />
            <Route path="reviews" element={<CustomerReviewsPage />} />
            <Route path="notifications" element={<NotificationsPage portal="customer" />} />
            <Route path="settings" element={<CustomerSettingsPage />} />
          </Route>
        </Route>

        {/* Company Portal */}
        <Route
          element={
            <ProtectedRoute allowedRoles={['COMPANY_ADMIN', 'COMPANY_REPRESENTATIVE']} />
          }
        >
          <Route path="/company" element={<CompanyLayout />}>
            <Route index element={<CompanyOverviewPage />} />
            <Route path="profile" element={<CompanyProfileEditPage />} />
            <Route path="services" element={<CompanyServicesPage />} />
            <Route path="pricing" element={<CompanyPricingPage />} />
            <Route path="inquiries" element={<CompanyInquiriesPage />} />
            <Route
              path="conversations"
              element={<ThreeWayConversationWorkspace portal="company" />}
            />
            <Route path="requirements" element={<CompanyRequirementsPage />} />
            <Route path="quotations" element={<CompanyQuotationsListPage />} />
            <Route path="quotations/:id" element={<CompanyQuotationEditorPage />} />
            <Route path="approvals" element={<CompanyApprovalsPage />} />
            <Route path="negotiations" element={<CompanyNegotiationsPage />} />
            <Route path="deals" element={<CompanyDealsPage />} />
            <Route path="reviews" element={<CompanyReviewsPage />} />
            <Route path="analytics" element={<CompanyAnalyticsPage />} />
            <Route path="team" element={<CompanyTeamPage />} />
            <Route path="notifications" element={<NotificationsPage portal="company" />} />
            <Route path="settings" element={<CompanySettingsPage />} />
          </Route>
        </Route>

        {/* Platform Administrator Console */}
        <Route element={<ProtectedRoute allowedRoles={['PLATFORM_ADMIN']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="companies" element={<AdminCompaniesPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="moderation" element={<AdminModerationPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
