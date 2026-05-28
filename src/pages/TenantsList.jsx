import React, { useMemo, useState } from "react";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  fetchTenantsByEmailOrPhone,
  setSelectedTenant,
} from "../store/slices/tenantsSlice";

function TenantsList({ tenants: tenantsProp, loading: loadingProp }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const {
    tenants: storeTenants,
    loading: storeLoading,
    error,
  } = useSelector((state) => state.tenant);

  const loading = loadingProp ?? storeLoading;

  const tenantRows = useMemo(() => {
    const tenants = tenantsProp ?? storeTenants;

    return Array.isArray(tenants) ? tenants : tenants?.content || [];
  }, [storeTenants, tenantsProp]);

  const filteredTenants = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return tenantRows;
    }

    return tenantRows.filter((tenant) =>
      `${tenant?.fullName || ""} ${tenant?.phone || ""} ${tenant?.email || ""} ${
        tenant?.status || ""
      }`
        .toLowerCase()
        .includes(query),
    );
  }, [search, tenantRows]);

  const handleViewTenant = (tenant) => {
    dispatch(setSelectedTenant(tenant));

    const identifier = tenant?.email || tenant?.phone;

    if (identifier) {
      dispatch(fetchTenantsByEmailOrPhone(identifier));
    }

    navigate("/tenant-details");
  };

  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">Tenants</span>
          <h1>Organization Tenants</h1>
          <p>View and manage all tenant records loaded from search results.</p>
        </div>

        <div className="count-badge">
          <span>Total Tenants:</span>
          <strong>{tenantRows.length}</strong>
        </div>
      </div>

      <div className="toolbar-row">
        <input
          type="search"
          className="form-control"
          placeholder="Search by name, phone, email or status..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {loading && (
        <div className="empty-state">
          <div className="spinner-border text-primary" />
          <p>Loading tenants...</p>
        </div>
      )}

      {!loading && error && !filteredTenants.length && (
        <div className="alert alert-danger">{error}</div>
      )}

      {!loading && !filteredTenants.length && !error && (
        <div className="empty-state">
          <p>No tenants found</p>
        </div>
      )}

      {!loading && filteredTenants.length > 0 && (
        <div className="table-responsive data-surface">
          <table className="table table-hover align-middle data-table mb-0">
            <thead>
              <tr>
                <th style={{ width: "5%" }}>#</th>
                <th style={{ width: "14%" }}>Name</th>
                <th style={{ width: "12%" }}>Phone</th>
                <th style={{ width: "16%" }}>Email</th>
                <th style={{ width: "8%" }}>Room</th>
                <th style={{ width: "8%" }}>Bed</th>
                <th style={{ width: "10%" }}>Rent/Month</th>
                <th style={{ width: "10%" }}>Status</th>
                <th style={{ width: "12%" }}>Join Date</th>
                <th style={{ width: "10%" }}>Type</th>
                <th style={{ width: "15%" }}>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredTenants.map((tenant, index) => (
                <tr key={tenant?.id || tenant?.phone || index}>
                  <td className="text-muted small">{index + 1}</td>
                  <td>
                    <span className="fw-600">{tenant?.fullName || "-"}</span>
                  </td>
                  <td>
                    <a href={`tel:${tenant?.phone}`} className="text-primary">
                      {tenant?.phone || "-"}
                    </a>
                  </td>
                  <td className="small">{tenant?.email || "-"}</td>
                  <td>
                    <span className="badge bg-info">
                      {tenant?.room?.number || "-"}
                    </span>
                  </td>
                  <td>
                    <code>{tenant?.bed?.code || "-"}</code>
                  </td>
                  <td className="fw-600">₹ {tenant?.rentAmount || 0}</td>
                  <td>
                    <span className={`badge bg-${
                      tenant?.status === 'ACTIVE' ? 'success' : 'warning'
                    }`}>
                      {tenant?.status || "-"}
                    </span>
                  </td>
                  <td className="small text-muted">{tenant?.dateOfJoin || "-"}</td>
                  <td className="small">{tenant?.tenureType || "-"}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-primary"
                      type="button"
                      onClick={() => handleViewTenant(tenant)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default TenantsList;
