import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/AppLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import LoginPage from '@/features/auth/LoginPage';
import SignupPage from '@/features/auth/SignupPage';
import DashboardPage from '@/features/dashboard/DashboardPage';
import TransactionsPage from '@/features/transactions/TransactionsPage';
import AccountsPage from '@/features/accounts/AccountsPage';
import CategoriesPage from '@/features/categories/CategoriesPage';
import BudgetsPage from '@/features/budgets/BudgetsPage';
import LiabilitiesPage from '@/features/liabilities/LiabilitiesPage';
import SavingsPage from '@/features/savings/SavingsPage';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/signup', element: <SignupPage /> },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'transactions', element: <TransactionsPage /> },
      { path: 'accounts', element: <AccountsPage /> },
      { path: 'categories', element: <CategoriesPage /> },
      { path: 'budgets', element: <BudgetsPage /> },
      { path: 'liabilities', element: <LiabilitiesPage /> },
      { path: 'savings', element: <SavingsPage /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
