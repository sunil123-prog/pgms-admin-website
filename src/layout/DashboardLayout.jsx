import React, { useState } from "react";

import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { useDispatch, useSelector } from "react-redux";

import SearchSection from "../components/SearchSection";
import logoImage from "../assets/images/icon.png";
import { logoutUser } from "../store/slices/authSlice";
import {
  fetchTenantsByEmailOrPhone,
  fetchTenantsByOrgCode,
} from "../store/slices/tenantsSlice";
import {
  fetchAllOrganizations,
  searchCode,
  searchOrgDetailsByEmailorPhone,
} from "../store/slices/orgsSlice";
import { toast } from "react-toastify";

const menuItems = [
  {
    title: "Dashboard",
    icon: "DB",
    path: "/",
  },
  {
    title: "Organizations",
    icon: "OR",
    path: "/organizations",
  },
  {
    title: "Tenants",
    icon: "TN",
    path: "/tenants",
  },
  {
    title: "Tenant Dues",
    icon: "DU",
    path: "/tenant-dues",
  },
  {
    title: "Receipts",
    icon: "RC",
    path: "/tenant-receipts",
  },
  //  {
  //   title: "Subscriptions",
  //   icon: "SU",
  //   path: "/subscriptions",
  // },
  {
    title: "Banners",
    icon: "BR",
    path: "/banners"
  },
  {
    title: "Pipelines",
    icon: "PL",
    path: "/admin/pipelines",
  },
];

function DashboardLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [orgCode, setOrgCode] = useState("");
  const [code, setCode] = useState("");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [orgEmailOrPhone, setOrgEmailOrPhone] = useState("");
  const [searchError, setSearchError] = useState("");

  const { user } = useSelector((state) => state.auth);
  const { loading: tenantLoading } = useSelector((state) => state.tenant);
  const { loading: orgLoading } = useSelector((state) => state.org);

  const runSearch = async (value, emptyMessage, action, route) => {
    const query = value.trim();

    if (!query) {
      setSearchError(emptyMessage);
      return;
    }

    setSearchError("");
    navigate(route);
    dispatch(action(query));
  };

  const getallorgs = () => {
    setSearchError("");
    navigate("/organizations");
    dispatch(fetchAllOrganizations());
  };

  const searchByOrgCode = () => {
    runSearch(
      orgCode,
      "Please enter a valid Organization Code.",
      fetchTenantsByOrgCode,
      "/tenants",
    );
  };

  const searchByEmailorPhone = () => {
    runSearch(
      emailOrPhone,
      "Please enter the Tenant's Email or Phone Number.",
      fetchTenantsByEmailOrPhone,
      "/tenant-details",
    );
  };

  const searchByCode = () => {
    runSearch(
      code,
      "Please enter a valid Organization Code.",
      searchCode,
      "/organization-code",
    );
  };

  const searchOrgByEmailOrPhone = () => {
    runSearch(
      orgEmailOrPhone,
      "Please enter the Organization's Email or Phone Number.",
      searchOrgDetailsByEmailorPhone,
      "/organization-details",
    );
  };

 const handleLogout = () => {
  dispatch(logoutUser());

  localStorage.clear();

  toast.success("Logout successful")

  navigate("/login", { replace: true });
};
  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="brand-panel">
          <img src={logoImage} alt="PG Admin" className="brand-logo" />

          <div>
            <h1>PG Admin</h1>
            <p>Management System</p>
          </div>
        </div>

        <div className="user-panel">
          <span className="user-label">Signed in as</span>
          <strong>{user?.email || "Administrator"}</strong>
          <small>Administrator</small>
        </div>

        <nav className="sidebar-nav" aria-label="Dashboard navigation">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.title}</span>
            </NavLink>
          ))}
        </nav>

        <button className="btn btn-danger w-100 mt-auto" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <main className="app-main">
        <section className="top-panel">
          <div>
            <span className="eyebrow">Admin Panel</span>
            <h2>PG Admin Dashboard</h2>
            <p>Manage tenants, organizations, dues and receipts</p>
          </div>

          <div className="top-status">
            <span>Live Backend</span>
            <strong>{orgLoading || tenantLoading ? "Syncing" : "Ready"}</strong>
          </div>
        </section>

        <section className="search-panel">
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
            searchOrgByEmailOrPhone={searchOrgByEmailOrPhone}
            tenantLoading={tenantLoading}
            orgLoading={orgLoading}
          />

          {searchError && (
            <div className="alert alert-warning mb-0 mt-3 py-2">
              {searchError}
            </div>
          )}
        </section>

        <section className="page-panel">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default DashboardLayout;
