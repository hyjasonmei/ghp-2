import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/AppShell'
import { ShipmentList } from '@/features/shipment/ShipmentList'
import { ShipmentForm } from '@/features/shipment/ShipmentForm'
import { PrintView } from '@/features/shipment/print/PrintView'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage'
import { ResetPasswordPage } from '@/pages/ResetPasswordPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { AdminSuppliersPage } from '@/pages/AdminSuppliersPage'
import { AdminUsersPage } from '@/pages/AdminUsersPage'

const NotFound = () => (
  <div className="p-8">
    <h1 className="text-xl font-semibold">404</h1>
    <p className="text-[var(--ghp-text-muted)] mt-2">頁面不存在 / Page not found</p>
  </div>
)

export const router = createBrowserRouter([
  { path: '/login',           element: <LoginPage /> },
  { path: '/register',        element: <RegisterPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password',  element: <ResetPasswordPage /> },
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to="/shipments" replace /> },
      { path: 'dashboard',       element: <DashboardPage /> },
      { path: 'shipments',       element: <ShipmentList /> },
      { path: 'shipments/:id',   element: <ShipmentForm /> },
      { path: 'profile',         element: <ProfilePage /> },
      { path: 'admin/suppliers', element: <AdminSuppliersPage /> },
      { path: 'admin/users',     element: <AdminUsersPage /> },
    ],
  },
  // Print is intentionally outside AppShell (no chrome)
  { path: '/shipments/:id/print', element: <PrintView /> },
  { path: '*', element: <NotFound /> },
])
