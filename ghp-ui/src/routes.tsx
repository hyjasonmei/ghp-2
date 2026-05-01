import { createBrowserRouter, Navigate } from 'react-router-dom'

const Placeholder = ({ name }: { name: string }) => (
  <div className="p-8">
    <h1 className="text-xl font-semibold">{name}</h1>
    <p className="text-[var(--ghp-text-muted)] mt-2">即將推出 / Coming soon</p>
  </div>
)

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/shipments" replace /> },
  { path: '/login', element: <Placeholder name="Login" /> },
  { path: '/register', element: <Placeholder name="Register" /> },
  { path: '/dashboard', element: <Placeholder name="Dashboard" /> },
  { path: '/shipments', element: <Placeholder name="Shipments" /> },
  { path: '/shipments/:id', element: <Placeholder name="Shipment" /> },
  { path: '/shipments/:id/print', element: <Placeholder name="Print" /> },
  { path: '/profile', element: <Placeholder name="Profile" /> },
  { path: '/admin/suppliers', element: <Placeholder name="Admin Suppliers" /> },
  { path: '/admin/users', element: <Placeholder name="Admin Users" /> },
  { path: '*', element: <Placeholder name="Not Found" /> },
])
