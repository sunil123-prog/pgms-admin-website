import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchTenantsByOrgCode,
  fetchTenantsByEmailOrPhone,
} from "../store/slices/tenantsSlice";
import logoImage from "../assets/images/icon.png";
import {
  fetchAllOrganizations,
  searchOrgDetailsByEmailorPhone,
  searchCode,
} from "../store/slices/orgsSlice";

import SearchSection from "../components/SearchSection";
import OrganizationsScreen from "./GetAllOrganizationsDetails";
import OrganizationDetailsScreen from "./OrganizationDetailsScreen";
import GetDetailsByOrgCode from "./GetDetailsByOrgCode";
import TenantsList from "./TenantsList";
import { logoutUser } from "../store/slices/authSlice";
import TenantDetailsScreen from "./TenantDetailsScreen";
import TenantDuesScreen from "./TenantDuesScreen";
import TenantReceiptsScreen from "./TenantReceiptsScreen";
import { toast } from "react-toastify";

function HomeScreen() {
  const dispatch = useDispatch();

  const [orgCode, setOrgCode] = useState("");
  const [code, setCode] = useState("");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [orgEmailOrPhone, setOrgEmailOrPhone] = useState("");
  const [activeScreen, setActiveScreen] = useState("");

  const { tenants, existingTenant, loading } = useSelector(
    (state) => state.tenant,
  );

  const { user } = useSelector((state) => state.auth);
  const {
    orgs,
    orgDetails,
    orgDetailsCode,
    loading: orgLoading,
  } = useSelector((state) => state.org);

  const { dues, loading: duesLoading } = useSelector((state) => state.dues);

  const getallorgs = () => {
    setActiveScreen("orgs");
    dispatch(fetchAllOrganizations());
  };

  const searchByOrgCode = () => {
    if (!orgCode) {
      alert("Please enter a valid Organization Code.");
      return;
    }
    setActiveScreen("tenantList");
    dispatch(fetchTenantsByOrgCode(orgCode));
  };

  const searchByEmailorPhone = () => {
    if (!emailOrPhone) {
      alert("Please enter the Tenant's Email or Phone Number.");
      return;
    }
    setActiveScreen("tenantDetails");
    dispatch(fetchTenantsByEmailOrPhone(emailOrPhone));
  };

  const handleSearchOrgDetails = () => {
    if (!orgEmailOrPhone) {
      alert("Please enter the Organization's Email or Phone Number.");
      return;
    }
    setActiveScreen("orgDetails");
    dispatch(searchOrgDetailsByEmailorPhone(orgEmailOrPhone));
  };

  const searchByCode = () => {
    if (!code) {
      alert("Please enter a valid Organization Code.");
      return;
    }
    setActiveScreen("orgDetailsCode");
    dispatch(searchCode(code));
  };

  

  const handleLogout = () => {
    dispatch(logoutUser());
    toast.success("Logout Successful")
  };

  return (
    <div
      className="min-vh-100"
      style={{
        background: "linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)",
      }}
    >
      {/* ================= HEADER ================= */}
      <div
        className="bg-white border-bottom shadow-sm sticky-top"
        style={{ zIndex: 1000 }}
      >
        <div className="container-fluid px-4 py-3">
          <div className="d-flex justify-content-between align-items-center flex-wrap">
            {/* LEFT SECTION */}
            <div className="d-flex align-items-center">
              <div
                className="bg-white rounded-circle shadow-sm d-flex align-items-center justify-content-center me-3"
                style={{
                  width: 70,
                  height: 70,
                  overflow: "hidden",
                  border: "3px solid #eff6ff",
                }}
              >
                <img
                  src={logoImage}
                  alt="logo"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              </div>

              <div>
                <h2 className="fw-bold mb-1 text-dark">PG Admin Dashboard</h2>

                <p className="text-muted mb-0">
                  Manage organizations, tenants, rooms, subscriptions and
                  analytics efficiently
                </p>
              </div>
            </div>

            {/* RIGHT SECTION */}
            <div className="d-flex align-items-center mt-3 mt-md-0">
              <div className="text-end me-4">
                <p className="fw-bold text-dark mb-0">
                  {user?.email || "Administrator"}
                </p>

                <small className="text-muted">System Administrator</small>
              </div>

              <button
                className="btn btn-danger px-4 py-2 rounded-4 fw-semibold shadow-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <div className="container-fluid px-4 py-5">
        {/* ================= PAGE TITLE ================= */}
        <div className="mb-5">
          <h1 className="fw-bold text-dark mb-2">Dashboard Overview</h1>

          <p className="text-muted fs-5 mb-0">
            Access tenant records, organization details, and administrative
            tools from one centralized panel.
          </p>
        </div>

        {/* ================= ANALYTICS CARDS ================= */}
        <div className="row g-4 mb-5">
          {/* TOTAL ORGS */}
          <div className="col-lg-4 col-md-6">
            <div className="card border-0 shadow-lg rounded-5 h-100">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p className="text-muted fw-semibold mb-2">
                      Total Organizations
                    </p>

                    <h1 className="fw-bold text-primary mb-0">
                      {orgs?.length || 0}
                    </h1>

                    <small className="text-muted">
                      Registered PG organizations
                    </small>
                  </div>

                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center"
                    style={{
                      width: 80,
                      height: 80,
                      background: "#dbeafe",
                      fontSize: 36,
                    }}
                  >
                    🏢
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* TOTAL TENANTS */}
          <div className="col-lg-4 col-md-6">
            <div className="card border-0 shadow-lg rounded-5 h-100">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p className="text-muted fw-semibold mb-2">Total Tenants</p>

                    <h1 className="fw-bold text-success mb-0">
                      {tenants?.length || 0}
                    </h1>

                    <small className="text-muted">Active tenant records</small>
                  </div>

                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center"
                    style={{
                      width: 80,
                      height: 80,
                      background: "#dcfce7",
                      fontSize: 36,
                    }}
                  >
                    👥
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ACTIVE MODULE */}
          <div className="col-lg-4 col-md-12">
            <div className="card border-0 shadow-lg rounded-5 h-100">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p className="text-muted fw-semibold mb-2">
                      Active Workspace
                    </p>

                    <h3 className="fw-bold text-dark mb-1">
                      {activeScreen || "Dashboard"}
                    </h3>

                    <small className="text-muted">
                      Current active management section
                    </small>
                  </div>

                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center"
                    style={{
                      width: 80,
                      height: 80,
                      background: "#fef3c7",
                      fontSize: 36,
                    }}
                  >
                    📊
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= SEARCH PANEL ================= */}
        <div className="card border-0 shadow-lg rounded-5 mb-5">
          <div className="card-body p-5">
            <div className="mb-4">
              <h2 className="fw-bold text-dark mb-2">
                Search & Management Center
              </h2>

              <p className="text-muted fs-6 mb-0">
                Search organizations and tenant information using organization
                codes, email addresses, or mobile phone numbers.
              </p>
            </div>

            <SearchSection
              orgCode={orgCode}
              setOrgCode={setOrgCode}
              code={code}
              setCode={setCode}
              emailOrPhone={emailOrPhone}
              setEmailOrPhone={setEmailOrPhone}
              searchByOrgCode={searchByOrgCode}
              searchByCode={searchByCode}
              searchByEmailorPhone={searchByEmailorPhone}
              getallorgs={getallorgs}
              orgEmailOrPhone={orgEmailOrPhone}
              setOrgEmailOrPhone={setOrgEmailOrPhone}
              searchOrgByEmailOrPhone={handleSearchOrgDetails}
            />
          </div>
        </div>

        {/* ================= DYNAMIC CONTENT ================= */}
        <div className="pb-5">
          {activeScreen === "orgs" && (
            <OrganizationsScreen orgs={orgs} loading={orgLoading} />
          )}

          {activeScreen === "tenantList" && (
            <TenantsList
              tenants={tenants?.content || tenants || []}
              loading={loading}
            />
          )}

          {activeScreen === "tenantDetails" && (
            <TenantDetailsScreen
              tenant={existingTenant}
              loading={loading}
              setActiveScreen={setActiveScreen}
            />
          )}

          {activeScreen === "orgDetails" && (
            <OrganizationDetailsScreen orgs={orgDetails} loading={orgLoading} />
          )}

          {activeScreen === "orgDetailsCode" && (
            <GetDetailsByOrgCode orgs={orgDetailsCode} loading={orgLoading} />
          )}

          {activeScreen === "tenantDues" && (
            <TenantDuesScreen dues={dues} loading={duesLoading} />
          )}

          {activeScreen === "tenantReceipts" && (
  <TenantReceiptsScreen />
)}
        </div>
      </div>
    </div>
  );
}

export default HomeScreen;
