import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import PublicOnly from "./components/PublicOnly";
import AdminOnly from "./components/AdminOnly";
import GuestGuard from "./components/GuestGuard";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminSetup from "./pages/admin/AdminSetup";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ScanPage from "./pages/ScanPage";
import VerifyOtpPage from "./pages/VerifyOtpPage";
import FollowPagesPage from "./pages/FollowPagesPage";
import BillNumberPage from "./pages/BillNumberPage";
import SuccessPage from "./pages/SuccessPage";
import AlreadyUsedPage from "./pages/AlreadyUsedPage";
import CustomerPortalLoginPage from "./pages/CustomerPortalLoginPage";
import CustomerDashboardPage from "./pages/CustomerDashboardPage";
import QrPage from "./pages/QrPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import TermsPage from "./pages/TermsPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<ScanPage />} />
          <Route
            path="verify"
            element={
              <GuestGuard>
                <VerifyOtpPage />
              </GuestGuard>
            }
          />
          <Route path="portal" element={<CustomerPortalLoginPage />} />
          <Route path="customer" element={<CustomerDashboardPage />} />
          <Route
            path="follow"
            element={
              <GuestGuard>
                <FollowPagesPage />
              </GuestGuard>
            }
          />
          <Route
            path="bill"
            element={
              <GuestGuard>
                <BillNumberPage />
              </GuestGuard>
            }
          />
          <Route path="success" element={<SuccessPage />} />
          <Route path="already-used" element={<AlreadyUsedPage />} />
          <Route path="qr" element={<QrPage />} />
          <Route path="privacy" element={<PrivacyPolicyPage />} />
          <Route path="terms" element={<TermsPage />} />
        </Route>
        <Route
          path="/admin/login"
          element={
            <PublicOnly>
              <AdminLogin />
            </PublicOnly>
          }
        />
        <Route path="/admin/setup" element={<AdminSetup />} />
        <Route
          path="/admin"
          element={
            <AdminOnly>
              <AdminDashboard />
            </AdminOnly>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
