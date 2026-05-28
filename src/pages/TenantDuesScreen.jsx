import React from "react";

import { useSelector } from "react-redux";

function TenantDuesScreen({
  dues: duesProp,

  loading: loadingProp,
}) {
  const {
    dues: storeDues,
    loading: storeLoading,
    error,
  } = useSelector((state) => state.dues);

  const dues = duesProp ?? storeDues ?? [];
  const loading = loadingProp ?? storeLoading;

  // ======================================================
  // LOADING
  // ======================================================

  if (loading) {
    return (
      <div className="text-center py-5">
        <div
          className="spinner-border text-danger"
          style={{
            width: "60px",
            height: "60px",
          }}
        />

        <p className="mt-3 fw-semibold text-muted">Loading dues history...</p>
      </div>
    );
  }

  // ======================================================
  // EMPTY
  // ======================================================

  if (!dues?.length) {
    return (
      <div className="container mt-5">
        <div className="alert alert-warning rounded-4 shadow-sm">
          {error || "No Dues History Found"}
        </div>
      </div>
    );
  }

  // ======================================================
  // CALCULATIONS
  // ======================================================

  const totalAmount = dues.reduce(
    (sum, item) => sum + (item?.amount || 0),

    0,
  );

  const totalPaid = dues.reduce(
    (sum, item) => sum + (item?.paidAmount || 0),

    0,
  );

  const totalPending = dues.reduce(
    (sum, item) => sum + (item?.pendingAmount || 0),

    0,
  );

  // ======================================================
  // STATUS BADGE
  // ======================================================

  const getStatusBadge = (status) => {
    switch (status) {
      case "CLEARED":
        return "bg-success";

      case "PARTIAL":
        return "bg-warning text-dark";

      case "PENDING":
        return "bg-danger";

      default:
        return "bg-secondary";
    }
  };

  return (
    <div>
      {/* HEADER */}
      <div className="page-heading">
        <div>
          <span className="eyebrow">Financial</span>
          <h1>Tenant Dues History</h1>
          <p>Track all pending, paid and cleared tenant dues records.</p>
        </div>

        <div className="count-badge">
          <span>Total Records:</span>
          <strong>{dues?.length || 0}</strong>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="row mb-28" style={{ marginBottom: "28px" }}>
        <div className="col-md-4 mb-3">
          <div className="card border-0 shadow-md">
            <div className="card-body">
              <p className="card-subtitle text-muted mb-2">Total Due Amount</p>
              <h3 className="card-title text-primary">₹ {totalAmount.toFixed(2)}</h3>
              <small className="text-muted">All records combined</small>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card border-0 shadow-md">
            <div className="card-body">
              <p className="card-subtitle text-muted mb-2">Total Paid Amount</p>
              <h3 className="card-title text-success">₹ {totalPaid.toFixed(2)}</h3>
              <small className="text-muted">Successfully collected</small>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card border-0 shadow-md">
            <div className="card-body">
              <p className="card-subtitle text-muted mb-2">Total Pending</p>
              <h3 className="card-title text-danger">₹ {totalPending.toFixed(2)}</h3>
              <small className="text-muted">Awaiting payment</small>
            </div>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="table-responsive data-surface">
        <table className="table table-hover align-middle data-table mb-0">
          <thead>
            <tr>
              <th style={{ width: "5%" }}>#</th>
              <th style={{ width: "18%" }}>Tenant</th>
              <th style={{ width: "12%" }}>Phone</th>
              <th style={{ width: "12%" }}>Total</th>
              <th style={{ width: "10%" }}>Paid</th>
              <th style={{ width: "10%" }}>Pending</th>
              <th style={{ width: "10%" }}>From</th>
              <th style={{ width: "10%" }}>To</th>
              <th style={{ width: "10%" }}>Status</th>
              <th style={{ width: "13%" }}>Cleared At</th>
            </tr>
          </thead>

          <tbody>
            {dues.map((item, index) => (
              <tr key={item?.id || index}>
                <td className="text-muted small">{index + 1}</td>

                <td>
                  <div className="fw-600">{item?.tenantName || "-"}</div>
                  <small className="text-muted">{item?.orgName || "-"}</small>
                </td>

                <td>
                  <a href={`tel:${item?.tenantPhone}`} className="text-primary">
                    {item?.tenantPhone || "-"}
                  </a>
                </td>

                <td className="fw-600 text-primary">₹ {item?.amount || 0}</td>

                <td className="fw-600 text-success">₹ {item?.paidAmount || 0}</td>

                <td className="fw-600 text-danger">₹ {item?.pendingAmount || 0}</td>

                <td className="small text-muted">{item?.fromDate || "-"}</td>

                <td className="small text-muted">{item?.toDate || "-"}</td>

                <td>
                  <span className={`badge ${getStatusBadge(item?.status)}`}>
                    {item?.status || "-"}
                  </span>
                </td>

                <td className="small text-muted">
                  {item?.clearedAt
                    ? new Date(item.clearedAt).toLocaleDateString()
                    : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TenantDuesScreen;
