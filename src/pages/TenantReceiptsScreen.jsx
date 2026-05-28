import React from "react";
import { useSelector } from "react-redux";

function TenantReceiptsScreen() {

  const {
    pendingDues,
    loading,
    error,
  } = useSelector(
    (state) => state.pendingDues
  );

  // DYNAMIC RESPONSE
  const receipts =
    pendingDues?.receipts ||
    pendingDues?.[0]?.receipts ||
    [];

  const dues =
    pendingDues?.dues ||
    pendingDues?.[0]?.dues ||
    [];

  if (loading) {
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-success" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger rounded-4 shadow-sm">
        {error}
      </div>
    );
  }

  return (
    <div>
      {/* RECEIPTS SECTION */}
      <div className="page-heading">
        <div>
          <span className="eyebrow">Payments</span>
          <h1>Payment Receipts & Dues</h1>
          <p>Review all payment receipts and associated tenant dues records.</p>
        </div>

        <div className="count-badge">
          <span>Receipts:</span>
          <strong>{receipts.length}</strong>
        </div>
      </div>

      {/* RECEIPTS TABLE */}
      <div style={{ marginBottom: "32px" }}>
        <h5 className="mb-3" style={{ fontWeight: "600", color: "var(--ink)" }}>
          Payment Receipts ({receipts.length} records)
        </h5>
        <div className="table-responsive data-surface">
          <table className="table table-hover align-middle data-table mb-0">
            <thead>
              <tr>
                <th style={{ width: "8%" }}>#</th>
                <th style={{ width: "18%" }}>Receipt ID</th>
                <th style={{ width: "15%" }}>Amount Paid</th>
                <th style={{ width: "15%" }}>Payment Mode</th>
                <th style={{ width: "20%" }}>Transaction Ref</th>
                <th style={{ width: "24%" }}>Paid Date</th>
              </tr>
            </thead>

            <tbody>
              {receipts.length > 0 ? (
                receipts.map((item, index) => (
                  <tr key={item.id}>
                    <td className="text-muted small">{index + 1}</td>
                    <td>
                      <code className="text-primary">{item.id}</code>
                    </td>
                    <td className="fw-600 text-success">₹ {item.amountPaid}</td>
                    <td>
                      <span className="badge bg-info">{item.mode}</span>
                    </td>
                    <td className="small text-muted">{item.txnRef}</td>
                    <td className="small text-muted">
                      {new Date(item.paidAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-muted">
                    No receipts found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DUES TABLE */}
      <div>
        <h5 className="mb-3" style={{ fontWeight: "600", color: "var(--ink)" }}>
          Associated Tenant Dues ({dues.length} records)
        </h5>
        <div className="table-responsive data-surface">
          <table className="table table-hover align-middle data-table mb-0">
            <thead>
              <tr>
                <th style={{ width: "6%" }}>#</th>
                <th style={{ width: "16%" }}>Tenant Name</th>
                <th style={{ width: "13%" }}>Total Amount</th>
                <th style={{ width: "11%" }}>Paid</th>
                <th style={{ width: "11%" }}>Pending</th>
                <th style={{ width: "10%" }}>Status</th>
                <th style={{ width: "11%" }}>From</th>
                <th style={{ width: "11%" }}>To</th>
                <th style={{ width: "11%" }}></th>
              </tr>
            </thead>

            <tbody>
              {dues.length > 0 ? (
                dues.map((item, index) => (
                  <tr key={item.id}>
                    <td className="text-muted small">{index + 1}</td>
                    <td className="fw-600">{item.tenantName}</td>
                    <td className="fw-600 text-primary">₹ {item.amount}</td>
                    <td className="text-success fw-600">₹ {item.paidAmount}</td>
                    <td className="text-danger fw-600">₹ {item.pendingAmount}</td>
                    <td>
                      <span
                        className={`badge ${
                          item.status === "CLEARED"
                            ? "bg-success"
                            : item.status === "PARTIAL"
                            ? "bg-warning"
                            : "bg-danger"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="small text-muted">{item.fromDate}</td>
                    <td className="small text-muted">{item.toDate}</td>
                    <td></td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="text-center py-4 text-muted">
                    No dues found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default TenantReceiptsScreen;