import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { lazy, Suspense, type ComponentType } from 'react';
import { Loader2 } from 'lucide-react';

// El panel de admin (con gráficas) se descarga solo cuando entra un admin
function Diferida({ C }: { C: ComponentType }) {
  return (
    <Suspense fallback={<div className="flex justify-center py-24"><Loader2 size={24} className="animate-spin text-secondary" /></div>}>
      <C />
    </Suspense>
  );
}

// Guards
import { PublicRoute, ProtectedRoute, AdminRoute, CofradeRoute, SuperadminRoute } from './router/guards';

// Layouts
import GlobalLayout from './layouts/GlobalLayout';
import LandingLayout from './layouts/LandingLayout';
import NavbarPageLayout from './layouts/NavbarPageLayout';
import AdminLayout from './layouts/AdminLayout';

// Páginas públicas
import LandingPage from './pages/LandingPage';
import NoticiasPage from './pages/public/NoticiasPage';
import ContactoPage from './pages/public/ContactoPage';
import RedesSocialesPage from './pages/public/RedesSocialesPage';
import AvisoLegalPage from './pages/public/AvisoLegalPage';
import PrivacidadPage from './pages/public/PrivacidadPage';
import CookiesPage from './pages/public/CookiesPage';
import PalabraPage from './pages/public/PalabraPage';
import HazteHermanoPage from './pages/public/HazteHermanoPage';

// Auth
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import RecuperarPasswordPage from './pages/auth/RecuperarPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

// Hermano (área privada)
import DashboardPage from './pages/hermano/DashboardPage';
import PuestoPage from './pages/hermano/PuestoPage';
import CuotasPage from './pages/hermano/CuotasPage';

// Admin
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminHermanosPage = lazy(() => import('./pages/admin/AdminHermanosPage'));
const AdminNoticiasPage = lazy(() => import('./pages/admin/AdminNoticiasPage'));
const AdminGPSPage = lazy(() => import('./pages/admin/AdminGPSPage'));
const AdminCuentasPage = lazy(() => import('./pages/admin/AdminCuentasPage'));
const AdminProcesionPage = lazy(() => import('./pages/admin/AdminProcesionPage'));
const AdminTiendaPage = lazy(() => import('./pages/admin/AdminTiendaPage'));
const AdminPalabraPage = lazy(() => import('./pages/admin/AdminPalabraPage'));
const AdminSuperadminPage = lazy(() => import('./pages/admin/AdminSuperadminPage'));

// Hermano — tienda
import TiendaPage from './pages/hermano/TiendaPage';
import PedidosPage from './pages/hermano/PedidosPage';

const router = createBrowserRouter([
  {
    element: <GlobalLayout />,
    children: [
      // ── Públicas ──────────────────────────────────────────────
      {
        element: <LandingLayout />,
        children: [{ path: '/', element: <LandingPage /> }],
      },
      {
        element: <NavbarPageLayout />,
        children: [
          { path: '/noticias', element: <NoticiasPage /> },
          { path: '/palabra', element: <PalabraPage /> },
          { path: '/hazte-hermano', element: <HazteHermanoPage /> },
          { path: '/contacto', element: <ContactoPage /> },
          { path: '/redes-sociales', element: <RedesSocialesPage /> },
          { path: '/aviso-legal', element: <AvisoLegalPage /> },
          { path: '/privacidad', element: <PrivacidadPage /> },
          { path: '/cookies', element: <CookiesPage /> },
          { path: '/reset-password', element: <ResetPasswordPage /> },
        ],
      },

      // ── Auth (solo no autenticados) ──────────────────────────
      {
        element: <PublicRoute />,
        children: [
          {
            element: <NavbarPageLayout />,
            children: [
              { path: '/login', element: <LoginPage /> },
              { path: '/registro', element: <RegisterPage /> },
              { path: '/recuperar-password', element: <RecuperarPasswordPage /> },
            ],
          },
        ],
      },

      // ── Área privada (cualquier hermano registrado) ──────────
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <NavbarPageLayout />,
            children: [
              { path: '/dashboard', element: <DashboardPage /> },
              { path: '/mi/cuotas', element: <CuotasPage /> },
              { path: '/mi/tienda', element: <TiendaPage /> },
              { path: '/mi/pedidos', element: <PedidosPage /> },
            ],
          },
          // Solo cofrades activos
          {
            element: <CofradeRoute />,
            children: [
              {
                element: <NavbarPageLayout />,
                children: [
                  { path: '/mi/puesto', element: <PuestoPage /> },
                ],
              },
            ],
          },
        ],
      },

      // ── Panel admin ──────────────────────────────────────────
      {
        element: <AdminRoute />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              { path: '/admin/dashboard', element: <Diferida C={AdminDashboardPage} /> },
              { path: '/admin/hermanos', element: <Diferida C={AdminHermanosPage} /> },
              { path: '/admin/noticias', element: <Diferida C={AdminNoticiasPage} /> },
              { path: '/admin/gps', element: <Diferida C={AdminGPSPage} /> },
              { path: '/admin/cuentas', element: <Diferida C={AdminCuentasPage} /> },
              { path: '/admin/procesion', element: <Diferida C={AdminProcesionPage} /> },
              { path: '/admin/tienda', element: <Diferida C={AdminTiendaPage} /> },
              { path: '/admin/palabra', element: <Diferida C={AdminPalabraPage} /> },
            ],
          },
          // Rutas exclusivas de superadmin
          {
            element: <SuperadminRoute />,
            children: [
              {
                element: <AdminLayout />,
                children: [
                  { path: '/admin/superadmin', element: <Diferida C={AdminSuperadminPage} /> },
                ],
              },
            ],
          },
        ],
      },

      // ── Fallback ─────────────────────────────────────────────
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);

export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'font-body text-sm rounded-none border border-secondary/20 shadow-sm',
          duration: 4000,
        }}
      />
      <RouterProvider router={router} />
    </>
  );
}
