import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

const HomePage = lazy(() => import('../pages/home/page'));
const ProductsPage = lazy(() => import('../pages/products/page'));
const ProductPage = lazy(() => import('../pages/product/page'));
const StatusPage = lazy(() => import('../pages/status/page'));
const SupportPage = lazy(() => import('../pages/support/page'));
const CustomerPanelPage = lazy(() => import('../pages/customer-panel/page'));
const CheckoutPage = lazy(() => import('../pages/checkout/page'));
const AdminPage = lazy(() => import('../pages/admin/page'));
const NotFoundPage = lazy(() => import('../pages/NotFound'));

const routes: RouteObject[] = [
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/products',
    element: <ProductsPage />,
  },
  {
    path: '/product/:id',
    element: <ProductPage />,
  },
  {
    path: '/status',
    element: <StatusPage />,
  },
  {
    path: '/support',
    element: <SupportPage />,
  },
  {
    path: '/customer-panel',
    element: <CustomerPanelPage />,
  },
  {
    path: '/checkout',
    element: <CheckoutPage />,
  },
  {
    path: '/admin',
    element: <AdminPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
];

export default routes;
