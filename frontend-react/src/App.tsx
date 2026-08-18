import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { type ReactNode } from "react";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import { CompanyProvider } from "./auth/CompanyContext";
import { ToastProvider } from "./components/toast";
import { AppLayout } from "./components/AppLayout";
import { Landing } from "./pages/Landing";
import { Login } from "./pages/Login";
import { ChangePassword } from "./pages/ChangePassword";
import { Dashboard } from "./pages/Dashboard";
import { Ledgers } from "./pages/Ledgers";
import { LedgerGroups } from "./pages/LedgerGroups";
import { Products } from "./pages/Products";
import { Parties } from "./pages/Parties";
import { Lov } from "./pages/Lov";
import { SystemSettings } from "./pages/SystemSettings";
import { Roles } from "./pages/Roles";
import { Users } from "./pages/Users";
import { Journal } from "./pages/Journal";
import { CashVoucher } from "./pages/CashVoucher";
import { TradeVoucher } from "./pages/TradeVoucher";
import { Contra } from "./pages/Contra";
import { Reports } from "./pages/Reports";
import { Companies } from "./pages/Companies";
import { Banks } from "./pages/Banks";
import { GstSetup } from "./pages/GstSetup";
import { CostCenters } from "./pages/CostCenters";
import { Units } from "./pages/Units";
import { CustomFields } from "./pages/CustomFields";
import { VoucherTypes } from "./pages/VoucherTypes";
import { AccountingVouchers } from "./pages/AccountingVouchers";

function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, mustChangePassword } = useAuth();
  const loc = useLocation();
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: loc }} />;
  if (mustChangePassword) return <Navigate to="/change-password" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const { isAuthenticated, mustChangePassword } = useAuth();
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route
        path="/login"
        element={
          isAuthenticated && !mustChangePassword ? <Navigate to="/app/dashboard" replace /> : <Login />
        }
      />
      <Route
        path="/change-password"
        element={isAuthenticated ? <ChangePassword /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/app"
        element={
          <RequireAuth>
            <CompanyProvider>
              <AppLayout />
            </CompanyProvider>
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="companies" element={<Companies />} />
        <Route path="ledgers" element={<Ledgers />} />
        <Route path="ledger-groups" element={<LedgerGroups />} />
        <Route path="banks" element={<Banks />} />
        <Route path="customers" element={<Parties kind="C" />} />
        <Route path="vendors" element={<Parties kind="V" />} />
        <Route path="products" element={<Products />} />
        <Route path="units" element={<Units />} />
        <Route path="gst" element={<GstSetup />} />
        <Route path="cost-centers" element={<CostCenters />} />
        <Route path="voucher-types" element={<VoucherTypes />} />
        <Route path="accounting-vouchers" element={<AccountingVouchers />} />
        <Route path="journal" element={<Journal />} />
        <Route path="payment" element={<CashVoucher mode="PAYMENT" />} />
        <Route path="receipt" element={<CashVoucher mode="RECEIPT" />} />
        <Route path="sales" element={<TradeVoucher kind="SALES" />} />
        <Route path="purchase" element={<TradeVoucher kind="PURCHASE" />} />
        <Route path="contra" element={<Contra />} />
        <Route path="reports" element={<Reports />} />
        <Route path="users" element={<Users />} />
        <Route path="roles" element={<Roles />} />
        <Route path="settings" element={<SystemSettings />} />
        <Route path="lov" element={<Lov />} />
        <Route path="custom-fields" element={<CustomFields />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
