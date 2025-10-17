import React, { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';

const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const VerifyEmail = lazy(() => import('./pages/auth/VerifyEmail'));
const ResetPasswordToken = lazy(() => import('./pages/auth/ResetPasswordToken'));
const AcceptInvitation = lazy(() => import('./pages/auth/AcceptInvitation'));
const ComingSoon = lazy(() => import('./pages/ComingSoon'));
const Home = lazy(() => import('./pages/Home'));
const Users = lazy(() => import('./pages/admin/Users'));
const InviteUser = lazy(() => import('./pages/admin/InviteUser'));
const Roles = lazy(() => import('./pages/admin/Roles'));
const AuditDashboard = lazy(() => import('./pages/admin/AuditDashboard'));
const Profile = lazy(() => import('./pages/Profile'));
const UserManagement = lazy(() => import('./pages/UserManagement'));
const UserAuditLogs = lazy(() => import('./pages/UserAuditLogs'));

const PrivateRoute: React.FC<{ children: React.ReactElement; adminOnly?: boolean }> = ({ children, adminOnly }) => {
  const { isAuthenticated, user, hydrated } = useAuthStore();
  if (!hydrated) return <div className="p-6 text-neutral-400">Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (adminOnly && user?.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

export const router = createBrowserRouter([
  { path: '/', element: <PrivateRoute><Home /></PrivateRoute> },
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },
  { path: '/forgot-password', element: <ForgotPassword /> },
  { path: '/verify-email', element: <VerifyEmail /> },
  { path: '/reset-password', element: <ResetPasswordToken /> },
  { path: '/accept-invitation', element: <AcceptInvitation /> },
  { path: '/user-management', element: <PrivateRoute><UserManagement /></PrivateRoute> },
  { path: '/profile', element: <PrivateRoute><Profile /></PrivateRoute> },
  { path: '/admin/users', element: <PrivateRoute adminOnly><Users /></PrivateRoute> },
  { path: '/admin/roles', element: <PrivateRoute adminOnly><Roles /></PrivateRoute> },
  { path: '/admin/invite', element: <PrivateRoute adminOnly><InviteUser /></PrivateRoute> },
  { path: '/admin/audit', element: <PrivateRoute adminOnly><AuditDashboard /></PrivateRoute> },
  // Authenticated user personal activity log
  { path: '/activity', element: <PrivateRoute><UserAuditLogs /></PrivateRoute> },
  { path: '/coming-soon', element: <PrivateRoute><ComingSoon /></PrivateRoute> },
  { path: '*', element: <Navigate to="/" replace /> },
]);
