import { useSelector } from "react-redux";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import LoginScreen from "./pages/auth/LoginScreen";

import DashboardLayout from "./layout/DashboardLayout";

import DashboardHome from "./pages/DashboardHome";

import OwnersScreen from "./pages/OwnersScreen";

import GetAllOrganizationsDetails from "./pages/GetAllOrganizationsDetails";

import TenantsList from "./pages/TenantsList";

import TenantDetailsScreen from "./pages/TenantDetailsScreen";

import TenantDuesScreen from "./pages/TenantDuesScreen";

import TenantReceiptsScreen from "./pages/TenantReceiptsScreen";

import OrganizationDetailsScreen from "./pages/OrganizationDetailsScreen";

import GetDetailsByOrgCode from "./pages/GetDetailsByOrgCode";

import RoomsScreen from "./pages/RoomsScreen";

import BedsScreen from "./pages/BedsScreen";

import Pipelines from "./pages/Pipelines";

import NotFoundScreen from "./components/NotFoundScreen";
import SubscriptionDetailsScreen from "./pages/SubscriptionDetailsScreen";
import BannersScreen from "./pages/BannersScreen";

function App() {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <BrowserRouter>
      <Routes>
        {/* LOGIN ROUTE */}
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" /> : <LoginScreen />}
        />

        {/* PROTECTED ROUTES */}
        <Route
          path="/"
          element={
            isAuthenticated ? <DashboardLayout /> : <Navigate to="/login" />
          }
        >
          <Route index element={<DashboardHome />} />

          <Route
            path="organizations"
            element={<GetAllOrganizationsDetails />}
          />
          

          <Route path="tenants" element={<TenantsList />} />

          <Route path="tenant-details" element={<TenantDetailsScreen />} />

          <Route path="tenant-dues" element={<TenantDuesScreen />} />

          <Route path="tenant-receipts" element={<TenantReceiptsScreen />} />

          <Route
            path="organization-details"
            element={<OrganizationDetailsScreen />}
          />

          <Route path="organization-code" element={<GetDetailsByOrgCode />} />

          <Route path="owners" element={<OwnersScreen />} />
          <Route
            path="/subscriptions/:orgId"
            element={<SubscriptionDetailsScreen />}
          />
          <Route path="organization/:orgId/rooms" element={<RoomsScreen />} />

          <Route path="room/:roomId/beds" element={<BedsScreen />} />

          <Route path="admin/pipelines" element={<Pipelines />} />
          <Route path="banners" element={<BannersScreen />} />
        </Route>

        {/* NOT FOUND */}
        <Route path="*" element={<NotFoundScreen />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
