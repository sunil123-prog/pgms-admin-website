import React, { useEffect, useMemo, useState } from "react";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { fetchAllOrganizations, searchCode } from "../store/slices/orgsSlice";

function OrganizationsScreen({ orgs: orgsProp, loading: loadingProp }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isAttentionFilter = searchParams.get("attention") === "true";
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;
  const [statusFilter, setStatusFilter] = useState(
    searchParams.get("status") || "ALL",
  );
  const [sortOrder, setSortOrder] = useState("desc"); // "asc" or "desc"

  const {
    orgs: storeOrgs,
    loading: storeLoading,
    error,
  } = useSelector((state) => state.org);

  const orgs = orgsProp ?? storeOrgs;
  const loading = loadingProp ?? storeLoading;

  useEffect(() => {
    if (orgsProp === undefined && !storeOrgs?.length) {
      dispatch(fetchAllOrganizations());
    }
  }, [dispatch, orgsProp, storeOrgs?.length]);

  const filteredOrgs = useMemo(() => {
    const query = search.trim().toLowerCase();

    let filtered = orgs || [];

    if (isAttentionFilter && statusFilter === "ALL") {
      filtered = filtered.filter((org) =>
        ["PENDING", "REJECTED", "EXPIRED"].includes(org?.subscriptionStatus),
      );
    }

    if (query) {
      filtered = filtered.filter((org) =>
        `${org?.name || ""} ${org?.code || ""} ${org?.city || ""} ${
          org?.subscriptionStatus || ""
        }`
          .toLowerCase()
          .includes(query),
      );
    }

    if (statusFilter !== "ALL") {
      filtered = filtered.filter(
        (org) => org?.subscriptionStatus === statusFilter,
      );
    }
    // Sort by createdAt - create a copy first to avoid mutating readonly array
    return [...filtered].sort((a, b) => {
      const dateA = new Date(a?.createdAt || 0);
      const dateB = new Date(b?.createdAt || 0);

      if (sortOrder === "asc") {
        return dateA - dateB;
      } else {
        return dateB - dateA;
      }
    });
  }, [orgs, search, sortOrder, statusFilter, isAttentionFilter]);

  const headingTitle =
    isAttentionFilter && statusFilter === "ALL"
      ? "Admin Attention Organizations"
      : statusFilter !== "ALL"
        ? `${statusFilter} Organizations`
        : "All Organizations";

  const headingCount = filteredOrgs?.length || 0;

  const totalPages = Math.ceil(filteredOrgs.length / itemsPerPage);

  const paginatedOrgs = filteredOrgs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const handleViewDetails = (org) => {
    if (!org?.code) {
      return;
    }

    navigate("/organization-code");
    dispatch(searchCode(org.code));
  };

  const handleViewRooms = (org) => {
    if (!org?.id) {
      return;
    }

    navigate(`/organization/${org.id}/rooms`);
  };

  const formatDate = (date) => {
    if (!date) return "-";
    try {
      return new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "-";
    }
  };

  if (loading) {
    return (
      <div className="empty-state">
        <div className="spinner-border text-dark" />
        <p>Loading organizations...</p>
      </div>
    );
  }

  if (error && !filteredOrgs?.length) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">Organizations</span>
          <h1>{headingTitle}</h1>
          <p>Manage and review filtered organization records.</p>
        </div>

        <div className="count-badge">
          <span>{headingTitle}:</span>
          <strong>{headingCount}</strong>
        </div>
      </div>

      <div className="toolbar-row">
        <input
          type="search"
          className="form-control"
          placeholder="Search by name, code, city or status..."
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setCurrentPage(1);
          }}
        />

        <select
          className="form-select"
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setCurrentPage(1);
          }}
          style={{ maxWidth: "220px" }}
        >
          <option value="ALL">All Status</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="TRIAL_ACTIVE">TRIAL ACTIVE</option>
          <option value="PENDING">PENDING</option>
          <option value="REJECTED">REJECTED</option>
          <option value="EXPIRED">EXPIRED</option>
        </select>
        <button
          className="btn btn-primary"
          type="button"
          onClick={() => dispatch(fetchAllOrganizations())}
        >
          Refresh
        </button>
      </div>

      {loading && (
        <div className="empty-state">
          <div className="spinner-border text-primary" />
          <p>Loading organizations...</p>
        </div>
      )}

      {error && !filteredOrgs?.length && (
        <div className="alert alert-danger">{error}</div>
      )}

      {!loading && !filteredOrgs?.length && (
        <div className="empty-state">
          <p>No organizations found</p>
        </div>
      )}

      {!loading && filteredOrgs?.length > 0 && (
        <>
          <div className="d-flex justify-content-end align-items-center mb-3">
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <button
                className="btn btn-sm btn-outline-primary"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
              >
                Prev
              </button>
              <span className="fw-semibold">
                Page {currentPage} of {totalPages || 1}
              </span>
              <button
                className="btn btn-sm btn-outline-primary"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((prev) => prev + 1)}
              >
                Next
              </button>
            </div>
          </div>
          <div className="table-responsive data-surface">
            <table className="table table-hover align-middle data-table mb-0">
              <thead>
                <tr>
                  <th style={{ width: "5%" }}>#</th>
                  <th style={{ width: "18%" }}>Name</th>
                  <th style={{ width: "10%" }}>Code</th>
                  <th style={{ width: "12%" }}>City</th>
                  <th style={{ width: "12%" }}>Status</th>
                  <th style={{ width: "8%" }}>Beds</th>
                  <th style={{ width: "12%" }}>Phone</th>
                  <th
                    style={{
                      width: "10%",
                      cursor: "pointer",
                      userSelect: "none",
                    }}
                    onClick={() =>
                      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                    }
                    title="Click to sort by date"
                  >
                    Created {sortOrder === "asc" ? "↑" : "↓"}
                  </th>
                  <th style={{ width: "13%" }}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {paginatedOrgs.map((org, index) => (
                  <tr key={org?.id || org?.code || index}>
                    <td className="text-muted small">
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </td>
                    <td>
                      <span className="fw-600">{org?.name || "-"}</span>
                    </td>
                    <td>
                      <code className="text-primary">{org?.code || "-"}</code>
                    </td>
                    <td>{org?.city || "-"}</td>
                    <td>
                      <span
                        className={`badge bg-${
                          org?.subscriptionStatus === "ACTIVE"
                            ? "success"
                            : org?.subscriptionStatus === "TRIAL_ACTIVE"
                              ? "info"
                              : org?.subscriptionStatus === "PENDING"
                                ? "warning"
                                : org?.subscriptionStatus === "REJECTED"
                                  ? "danger"
                                  : "secondary"
                        }`}
                      >
                        {org?.subscriptionStatus || "-"}
                      </span>
                    </td>
                    <td className="text-center">
                      <strong>{org?.totalBeds || 0}</strong>
                    </td>
                    <td className="small">{org?.contactPhone || "-"}</td>
                    <td className="small text-muted">
                      {formatDate(org?.createdAt)}
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-2 flex-nowrap">
                        <button
                          className="btn btn-sm btn-primary"
                          type="button"
                          onClick={() => handleViewDetails(org)}
                          disabled={!org?.code}
                          title="View organization details"
                        >
                          Details
                        </button>

                        <button
                          className="btn btn-sm btn-info"
                          type="button"
                          onClick={() => handleViewRooms(org)}
                          disabled={!org?.id}
                          title="View rooms in this organization"
                        >
                          Rooms
                        </button>

                        <button
                          className="btn btn-sm btn-success"
                          type="button"
                          onClick={() => navigate(`/subscriptions/${org.id}`)}
                          disabled={!org?.id}
                          title="View subscription details"
                        >
                          Subscription
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default OrganizationsScreen;
