import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchSubscriptionDetails } from "../store/slices/orgsSlice";
import { useParams } from "react-router-dom";
import {formatDate} from "../helpers/formatters"
import { toast } from "react-toastify";

// const formatDate = (value) => {
//   if (!value) return "N/A";

//   const date = new Date(value);
//   return Number.isNaN(date.getTime()) ? "N/A" : date.toLocaleDateString();
// };

const getOrganizationIds = (org) => [
  org?.organizationId,
  org?.orgId,
  org?.org?.id,
  org?.id,
];

const getStatusBadgeClass = (status) => {
  if (status === "ACTIVE") return "bg-success";
  if (status === "PENDING") return "bg-warning text-dark";
  return "bg-secondary";
};

const SubscriptionDetailsScreen = () => {
  const dispatch = useDispatch();

  const [showModal, setShowModal] = useState(false);

  const [selectedSubscription, setSelectedSubscription] = useState(null);

  const [formData, setFormData] = useState({
    planType: "",
    originalAmount: "",
    discountAmount: "",
    totalAmount: "",
    startDate: "",
    endDate: "",
  });

  const { orgId } = useParams();

  const {
    orgs = [],
    subscriptionDetails,
    loading,
    error,
  } = useSelector((state) => state.org || {});

  useEffect(() => {
    if (orgId) {
      dispatch(fetchSubscriptionDetails(orgId));
    }
  }, [dispatch, orgId]);

  const currentOrg = orgs.find((org) =>
    getOrganizationIds(org).some(
      (id) => id !== undefined && id !== null && String(id) === String(orgId),
    ),
  );

  const directSubscriptionData =
    subscriptionDetails?.organizationId !== undefined &&
    String(subscriptionDetails.organizationId) === String(orgId)
      ? subscriptionDetails
      : null;
  const subscriptionData = directSubscriptionData || currentOrg || {};
  const subscriptions = Array.isArray(subscriptionData?.subscriptions)
    ? subscriptionData.subscriptions
    : [];
  const status =
    subscriptionData?.subscriptionStatus || subscriptionData?.status || "N/A";
  const statusBadgeClass = getStatusBadgeClass(status);

  const handleEdit = (item) => {
    setSelectedSubscription(item);

    setFormData({
      planType: item?.planType || "",
      originalAmount: item?.originalAmount || "",
      discountAmount: item?.discountAmount || "",
      totalAmount: item?.totalAmount || "",
      startDate: item?.startDate || "",
      endDate: item?.endDate || "",
    });

    setShowModal(true);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdateSubscription = () => {
    console.log("UPDATED DATA :", formData);

    toast.success("Updated Successfully!")

    // DISPATCH UPDATE API HERE

    setShowModal(false);
  };
  return (
    <div className="container py-4">
      <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
        {/* HEADER */}
        <div className="card-header bg-dark text-white py-3">
          <h3 className="text-white mb-0 fw-bold">Subscription Details</h3>
        </div>

        <div className="card-body">
          {/* LOADING */}
          {loading && (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" />
            </div>
          )}

          {/* ERROR */}
          {error && <div className="alert alert-danger">{error}</div>}

          {/* NO DATA */}
          {!loading && subscriptions.length === 0 && (
            <div className="alert alert-secondary text-center">
              No subscriptions found
            </div>
          )}

          {/* DETAILS */}
          {!loading && subscriptions.length > 0 && (
            <>
              {/* TOP INFO CARDS */}
              <div className="row mb-4">
                <div className="col-md-4 mb-3">
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-body">
                      <h6 className="text-muted">Trial End Date</h6>

                      <h5 className="fw-bold">
                        {formatDate(subscriptionData?.trialEndDate)}
                      </h5>
                    </div>
                  </div>
                </div>

                <div className="col-md-4 mb-3">
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-body">
                      <h6 className="text-muted">Total Beds</h6>

                      <h5 className="fw-bold">
                        {subscriptionData?.totalBeds || 0}
                      </h5>
                    </div>
                  </div>
                </div>

                <div className="col-md-4 mb-3">
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-body">
                      <h6 className="text-muted">Organization Status</h6>

                      <span
                        className={`badge px-3 py-2 fs-6 ${statusBadgeClass}`}
                      >
                        {status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* TABLE */}
              <div className="table-responsive">
                <table className="table table-hover table-bordered align-middle">
                  <thead className="table-dark">
                    <tr>
                      <th>#</th>
                      <th>Subscription ID</th>
                      <th>Plan Type</th>
                      <th>Original Amount</th>
                      <th>Discount</th>
                      <th>Total Amount</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {subscriptions.map((item, index) => (
                      <tr key={item.id || index}>
                        <td>{index + 1}</td>

                        <td
                          style={{
                            maxWidth: "250px",
                            wordBreak: "break-word",
                          }}
                        >
                          {item.id || "N/A"}
                        </td>

                        <td>
                          <span className="badge bg-primary">
                            {item.planType || "N/A"}
                          </span>
                        </td>

                        <td>₹ {item.originalAmount || 0}</td>

                        <td>₹ {item.discountAmount || 0}</td>

                        <td className="fw-bold text-success">
                          ₹ {item.totalAmount || 0}
                        </td>

                        <td>
                          {item.startDate ? formatDate(item.startDate) : "N/A"}
                        </td>

                        <td>
                          {item.endDate ? formatDate(item.endDate) : "N/A"}
                        </td>

                        <td>
                          <span className={`badge ${statusBadgeClass}`}>
                            {status}
                          </span>
                        </td>

                        <td>
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => handleEdit(item)}
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>

      {showModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{
            background: "rgba(0,0,0,0.5)",
          }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 rounded-4">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title">Edit Subscription</h5>

                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowModal(false)}
                />
              </div>

              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Plan Type</label>

                    <input
                      type="text"
                      name="planType"
                      className="form-control"
                      value={formData.planType}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">Original Amount</label>

                    <input
                      type="number"
                      name="originalAmount"
                      className="form-control"
                      value={formData.originalAmount}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">Discount Amount</label>

                    <input
                      type="number"
                      name="discountAmount"
                      className="form-control"
                      value={formData.discountAmount}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">Total Amount</label>

                    <input
                      type="number"
                      name="totalAmount"
                      className="form-control"
                      value={formData.totalAmount}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">Start Date</label>

                    <input
                      type="date"
                      name="startDate"
                      className="form-control"
                      value={formData.startDate}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">End Date</label>

                    <input
                      type="date"
                      name="endDate"
                      className="form-control"
                      value={formData.endDate}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  className="btn btn-success"
                  onClick={handleUpdateSubscription}
                >
                  Update Subscription
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionDetailsScreen;
