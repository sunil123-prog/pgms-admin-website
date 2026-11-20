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

  const [showRemarksModal, setShowRemarksModal] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [remarks, setRemarks] = useState("");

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

  const handleWhatsApp = (org) => {
    const number = org?.contactPhone;

    if (!number) {
      alert("Phone number not available");
      return;
    }

    let cleanedNumber = number.replace(/\D/g, "");

    if (cleanedNumber.length === 10) {
      cleanedNumber = `91${cleanedNumber}`;
    }

    const supportNumber = "+91 9052355142";

    const message = `Hello ${org?.ownerName || org?.name || "PG Owner"} 👋

🏢 PG Name: ${org?.name || "Your PG"}

📋 Subscription Status: ${org?.subscriptionStatus || "N/A"}

Thank you for being part of PG Owner App.

${
  org?.subscriptionStatus === "EXPIRED"
    ? "⚠️ Your subscription has expired. Renew today and continue enjoying all premium features."
    : org?.subscriptionStatus === "TRIAL_ACTIVE"
      ? "🎉 Your free trial is active. Upgrade anytime to unlock uninterrupted access."
      : org?.subscriptionStatus === "ACTIVE"
        ? "✅ Your subscription is active and running smoothly."
        : ""
}

📲 Download App:
https://play.google.com/store/apps/details?id=com.v2colive.owner&pcampaignid=web_share

Need help?
📞 Support: ${supportNumber}

Regards,
PG Owner Team`;

    window.open(
      `https://wa.me/${cleanedNumber}?text=${encodeURIComponent(message)}`,
      "_blank",
    );
  };

  const handleCall = (phone) => {
    if (!phone) {
      alert("Phone number not available");
      return;
    }

    window.location.href = `tel:${phone}`;
  };

  const handleRemarks = (org) => {
    setSelectedOrg(org);
    setRemarks(org?.remarks || "");
    setShowRemarksModal(true);
  };

  const saveRemarks = () => {
    console.log("Organization:", selectedOrg?.id);
    console.log("Remarks:", remarks);

    // Call API here

    alert("Remarks saved successfully");
    setShowRemarksModal(false);
  };

  const handleSubscription = (org) => {
    if (!org?.id) {
      return;
    }

    navigate(`/subscriptions/${org.id}`);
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
                  <th>#</th>
                  <th>Organization</th>
                  <th>Code</th>
                  <th>City</th>
                  <th>Status</th>
                  <th className="text-center">Beds</th>
                  <th>Contact</th>
                  <th
                    style={{
                      cursor: "pointer",
                      userSelect: "none",
                    }}
                    onClick={() =>
                      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))
                    }
                  >
                    Created Date {sortOrder === "asc" ? "↑" : "↓"}
                  </th>
                  <th className="text-center">Details</th>
                  <th className="text-center">Rooms</th>
                  <th className="text-center">Subscription</th>
                  <th className="text-center">What's App</th>
                  <th className="text-center">Remarks</th>
                  {/* <th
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
                  <th style={{ width: "13%" }}>Actions</th> */}
                </tr>
              </thead>

              <tbody>
                {paginatedOrgs.map((org, index) => (
                  <tr key={org?.id || org?.code || index}>
                    <td>{(currentPage - 1) * itemsPerPage + index + 1}</td>

                    <td>
                      <span className="fw-semibold">{org?.name || "-"}</span>
                    </td>

                    <td>
                      <code>{org?.code || "-"}</code>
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

                    <td className="text-center">{org?.totalBeds || 0}</td>

                    <td>{org?.contactPhone || "-"}</td>

                    <td>{formatDate(org?.createdAt)}</td>

                    {/* Details */}
                    <td className="text-center">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleViewDetails(org)}
                      >
                        Details
                      </button>
                    </td>

                    {/* Rooms */}
                    <td className="text-center">
                      <button
                        className="btn btn-sm btn-outline-info"
                        onClick={() => handleViewRooms(org)}
                      >
                        Rooms
                      </button>
                    </td>

                    {/* Subscription */}
                    <td className="text-center px-1">
                      <button
                        className="btn btn-sm btn-outline-success"
                        onClick={() => handleSubscription(org)}
                      >
                        Subscription
                      </button>
                    </td>

                    {/* Communication */}
                    <td className="text-center px-1">
                      <button
                        className="btn btn-sm btn-success"
                        onClick={() => handleWhatsApp(org)}
                        title="WhatsApp"
                      >
                        <i className="fab fa-whatsapp"></i>
                      </button>
                    </td>

                    {/* Remarks */}
                    <td className="text-center px-1">
                      <button
                        className="btn btn-sm btn-warning"
                        onClick={() => handleRemarks(org)}
                        title="Remarks"
                      >
                        <i className="fas fa-comment-dots"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {showRemarksModal && (
        <>
          <div className="modal fade show d-block">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Add Remarks</h5>

                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowRemarksModal(false)}
                  />
                </div>

                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Organization Name
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={selectedOrg?.name || ""}
                      disabled
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Organization Code
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={selectedOrg?.code || ""}
                      disabled
                    />
                  </div>

                  {/* <div className="mb-3">
                    <label className="form-label fw-semibold">Owner Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={selectedOrg?.ownerName || ""}
                      readOnly
                    />
                  </div> */}

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Remarks</label>
                    <textarea
                      className="form-control"
                      rows="5"
                      placeholder="Enter remarks here..."
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    className="btn btn-secondary"
                    onClick={() => setShowRemarksModal(false)}
                  >
                    Cancel
                  </button>

                  <button className="btn btn-primary" onClick={saveRemarks}>
                    Save Remarks
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-backdrop fade show"></div>
        </>
      )}
    </div>
  );
}

export default OrganizationsScreen;
