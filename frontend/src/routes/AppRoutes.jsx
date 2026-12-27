import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import PageTransition from '../components/common/PageTransition';
import CustomerLayout from '../layouts/CustomerLayout';
import HomePage from '../pages/customer/HomePage';
import ProtectedRoute from './ProtectedRoute';

const AdminLayout = lazy(() => import('../layouts/AdminLayout'));
const BranchesPage = lazy(() => import('../pages/admin/BranchesPage'));
const CategoriesPage = lazy(() => import('../pages/admin/CategoriesPage'));
const CustomersPage = lazy(() => import('../pages/admin/CustomersPage'));
const DashboardPage = lazy(() => import('../pages/admin/DashboardPage'));
const InventoryPage = lazy(() => import('../pages/admin/InventoryPage'));
const OrdersPage = lazy(() => import('../pages/admin/OrdersPage'));
const ProductsPage = lazy(() => import('../pages/admin/ProductsPage'));
const ReportsPage = lazy(() => import('../pages/admin/ReportsPage'));
const SettingsPage = lazy(() => import('../pages/admin/SettingsPage'));
const TablesPage = lazy(() => import('../pages/admin/TablesPage'));
const UsersPage = lazy(() => import('../pages/admin/UsersPage'));

const LoginPage = lazy(() => import('../pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage'));
const AccountPage = lazy(() => import('../pages/customer/AccountPage'));
const CartPage = lazy(() => import('../pages/customer/CartPage'));
const CustomerOrdersPage = lazy(() => import('../pages/customer/OrdersPage'));
const MenuPage = lazy(() => import('../pages/customer/MenuPage'));
const ProductDetailPage = lazy(() => import('../pages/customer/ProductDetailPage'));
const ReservationPage = lazy(() => import('../pages/customer/ReservationPage'));
const StoresPage = lazy(() => import('../pages/customer/StoresPage'));
const StoryPage = lazy(() => import('../pages/customer/StoryPage'));

const BaristaPage = lazy(() => import('../pages/staff/BaristaPage'));
const POSPage = lazy(() => import('../pages/staff/POSPage'));
const ForbiddenPage = lazy(() => import('../pages/common/ForbiddenPage'));
const NotFoundPage = lazy(() => import('../pages/common/NotFoundPage'));

function RouteFallback() {
  return (
    <div className="pd-state" aria-label="Đang tải trang">
      <div className="mn-spinner" />
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/menu/:id" element={<ProductDetailPage />} />
          <Route path="/story" element={<StoryPage />} />
          <Route path="/stores" element={<StoresPage />} />
          <Route path="/reservation" element={<ReservationPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route element={<ProtectedRoute roles={['CUSTOMER']} />}>
            <Route path="/orders" element={<CustomerOrdersPage />} />
          </Route>
        </Route>
        <Route
          path="/login"
          element={
            <PageTransition>
              <LoginPage />
            </PageTransition>
          }
        />
        <Route
          path="/register"
          element={
            <PageTransition>
              <RegisterPage />
            </PageTransition>
          }
        />
        <Route element={<ProtectedRoute roles={['CUSTOMER']} />}>
          <Route
            path="/account"
            element={
              <PageTransition>
                <AccountPage />
              </PageTransition>
            }
          />
        </Route>
        <Route
          path="/403"
          element={
            <PageTransition>
              <ForbiddenPage />
            </PageTransition>
          }
        />
        <Route element={<ProtectedRoute roles={['ADMIN', 'MANAGER']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route element={<ProtectedRoute roles={['ADMIN']} />}>
              <Route path="products" element={<ProductsPage />} />
              <Route path="categories" element={<CategoriesPage />} />
            </Route>
            <Route path="orders" element={<OrdersPage />} />
            <Route path="tables" element={<TablesPage />} />
            <Route path="branches" element={<BranchesPage />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route element={<ProtectedRoute roles={['ADMIN']} />}>
              <Route path="users" element={<UsersPage />} />
            </Route>
          </Route>
        </Route>
        <Route element={<ProtectedRoute roles={['CASHIER', 'ADMIN', 'MANAGER']} />}>
          <Route
            path="/pos"
            element={
              <PageTransition>
                <POSPage />
              </PageTransition>
            }
          />
        </Route>
        <Route element={<ProtectedRoute roles={['BARISTA', 'ADMIN', 'MANAGER']} />}>
          <Route
            path="/barista"
            element={
              <PageTransition>
                <BaristaPage />
              </PageTransition>
            }
          />
        </Route>
        <Route
          path="*"
          element={
            <PageTransition>
              <NotFoundPage />
            </PageTransition>
          }
        />
      </Routes>
    </Suspense>
  );
}
