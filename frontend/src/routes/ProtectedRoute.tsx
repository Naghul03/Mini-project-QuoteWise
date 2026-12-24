import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import type { UserRole } from '@/types/domain';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const currentUser = useQuoteWiseStore((s) => s.getCurrentUser());

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (currentUser.status === 'SUSPENDED') {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(currentUser.role)) {
    if (currentUser.role === 'CUSTOMER') return <Navigate to="/customer" replace />;
    if (currentUser.role === 'PLATFORM_ADMIN') return <Navigate to="/admin" replace />;
    return <Navigate to="/company" replace />;
  }

  return <Outlet />;
};
