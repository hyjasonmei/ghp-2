import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/AppShell'
import { ShipmentList } from '@/features/shipment/ShipmentList'
import { ShipmentForm } from '@/features/shipment/ShipmentForm'
import { PrintView } from '@/features/shipment/print/PrintView'

const Placeholder = ({ name }: { name: string }) => (
  <div className="p-8">
    <h1 className="text-xl font-semibold">{name}</h1>
    <p className="text-[var(--ghp-text-muted)] mt-2">即將推出 / Coming soon</p>
  </div>
)

export const router = createBrowserRouter([
  { path: '/login', element: <Placeholder name="Login" /> },
  { path: '/register', element: <Placeholder name="Register" /> },
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to="/shipments" replace /> },
      { path: 'dashboard', element: <Placeholder name="Dashboard" /> },
      { path: 'shipments', element: <ShipmentList /> },
      { path: 'shipments/:id', element: <ShipmentForm /> },
      { path: 'profile', element: <Placeholder name="Profile" /> },
      { path: 'admin/suppliers', element: <Placeholder name="Admin Suppliers" /> },
      { path: 'admin/users', element: <Placeholder name="Admin Users" /> },
    ],
  },
  // Print is intentionally outside AppShell (no chrome)
  { path: '/shipments/:id/print', element: <PrintView /> },
  { path: '*', element: <Placeholder name="Not Found" /> },
])
