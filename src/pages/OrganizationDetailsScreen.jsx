import React, { useState } from "react";

import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";import {
  updateOrganization,
  fetchAllOrganizations,
} from "../store/slices/orgsSlice";

import { formatDate } from "../helpers/formatters";

function OrganizationDetailsScreen({ orgs: orgsProp, loading: loadingProp }) {
  const [editId, setEditId] = useState(null);
  const dispatch = useDispatch();
  

  const {
    orgDetails,
    updateLoading,
    loading: storeLoading,
    error,
  } = useSelector((state) => state.org);

  const [formData, setFormData] = useState({});

  const selectedOrgs = orgsProp ?? orgDetails;
  const orgs = Array.isArray(selectedOrgs)
    ? selectedOrgs
    : selectedOrgs
      ? [selectedOrgs]
      : [];
  const loading = loadingProp ?? storeLoading;

  function handleEdit(org) {
    setEditId(org.id);

    setFormData({
      name: org?.name || "",

      code: org?.code || "",

      referralCode: org?.referralCode || "",

      city: org?.city || "",

      state: org?.state || "",

      email: org?.email || "",

      contactPhone: org?.contactPhone || "",

      whatsappNumber: org?.whatsappNumber || "",

      totalBeds: org?.totalBeds || "",

      addressLine1: org?.addressLine1 || "",

      addressLine2: org?.addressLine2 || "",

      pincode: org?.pincode || "",

      subscriptionStatus: org?.subscriptionStatus || "",

      trialStartDate: org?.trialStartDate || "",

      trialEndDate: org?.trialEndDate || "",

      ownerName: org?.ownerPaymentInfo?.name || "",

      ownerPhone: org?.ownerPaymentInfo?.phoneNumber || "",

      accountNumber: org?.ownerPaymentInfo?.accountNumber || "",

      ifscCode: org?.ownerPaymentInfo?.ifscCode || "",

      branchName: org?.ownerPaymentInfo?.branchName || "",

      upiName: org?.ownerPaymentInfo?.upiName || "",
    });
  }

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleUpdate(org) {
    try {
      await dispatch(
        updateOrganization({
          data: {
            id: org.id,
            ...formData,
            ownerPaymentInfo: {
              ...(org?.ownerPaymentInfo || {}),
              name: formData.ownerName,
              phoneNumber: formData.ownerPhone,
              accountNumber: formData.accountNumber,
              ifscCode: formData.ifscCode,
              branchName: formData.branchName,
              upiName: formData.upiName,
            },
          },
        }),
      ).unwrap();

      // REFRESH DATA
      dispatch(fetchAllOrganizations());

      // CLOSE EDIT MODE
      setEditId(null);

toast.success("Organization Updated Successfully");
    } catch (error) {
      alert(error || "Failed to update organization");
    }
  }

  // LOADING
  if (loading) {
    return (
      <div className="text-center py-5">
        <div
          className="spinner-border text-primary"
          style={{
            width: 60,
            height: 60,
          }}
        />

        <p className="mt-3 text-muted fw-semibold">
          Loading organization details...
        </p>
      </div>
    );
  }

  // EMPTY STATE
  if (!orgs || orgs.length === 0) {
    return (
      <div className="alert alert-secondary rounded-4 shadow-sm mt-4 p-4">
        <h5 className="mb-1 fw-bold">No Organization Found</h5>

        <p className="mb-0 text-muted">
          {error ||
            "Try searching with another email, phone number or organization code."}
        </p>
      </div>
    );
  }

  return (
    <div className="mt-5">
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
        <div>
          <h2 className="fw-bold text-dark mb-1">Organization Management</h2>

          <p className="text-muted mb-0">
            Complete organization information and payment details
          </p>
        </div>

        <span className="badge bg-primary rounded-pill fs-6 px-4 py-3 shadow-sm">
          Total Organizations : {orgs.length}
        </span>
      </div>

      {/* CARDS */}
      <div className="row g-4">
        {orgs.map((org) => (
          <div className="col-12" key={org?.id}>
  <div
    className="card border-0 shadow-lg rounded-5 overflow-hidden w-100 h-100"
    style={{
      minHeight: "850px",
    }}
  >
              {/* TOP HEADER */}
              <div
                className="p-4 text-white"
                style={{
                  background: "linear-gradient(135deg, #2563eb, #1e40af)",
                }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    {editId === org.id ? (
                      <input
                        type="text"
                        name="name"
                        className="form-control rounded-4 shadow-sm border-2"
                        value={formData.name}
                        onChange={handleChange}
                      />
                    ) : (
                      <h6 className="fw-bold">{org?.name || "-"}</h6>
                    )}
                    <p className="mb-0 opacity-75">
                      {org?.city || "-"}, {org?.state || "-"}
                    </p>
                  </div>

                  <div className="d-flex align-items-center gap-2">
                    {editId === org.id ? (
                      <select
                        name="subscriptionStatus"
                        className="form-select rounded-4 shadow-sm border-2 fw-semibold"
                        value={formData.subscriptionStatus}
                        onChange={handleChange}
                      >
                        <option value="TRIAL_ACTIVE">TRIAL_ACTIVE</option>

                        <option value="ACTIVE">ACTIVE</option>

                        <option value="PENDING">PENDING</option>

                        <option value="REJECTED">REJECTED</option>

                        <option value="EXPIRED">EXPIRED</option>
                      </select>
                    ) : (
                      <span
                        className={`badge rounded-pill px-3 py-2 fw-semibold ${
                          org?.subscriptionStatus === "ACTIVE"
                            ? "bg-success"
                            : org?.subscriptionStatus === "TRIAL_ACTIVE"
                              ? "bg-warning text-dark"
                              : org?.subscriptionStatus === "PENDING"
                                ? "bg-info text-dark"
                                : org?.subscriptionStatus === "REJECTED"
                                  ? "bg-danger"
                                  : org?.subscriptionStatus === "EXPIRED"
                                    ? "bg-dark"
                                    : "bg-secondary"
                        }`}
                      >
                        {org?.subscriptionStatus || "-"}
                      </span>
                    )}

                    <button
                      className="btn btn-light btn-sm rounded-pill fw-semibold px-4 shadow-sm"
                      onClick={() => handleEdit(org)}
                    >
                      ✏️ Edit
                    </button>
                  </div>
                </div>
              </div>

              {/* BODY */}
              <div className="card-body p-4">
                {/* BASIC DETAILS */}
                <div className="mb-4">
                  <h5 className="fw-bold text-primary mb-3">
                    Basic Information
                  </h5>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <small className="text-muted">Organization Code</small>
                      {editId === org.id ? (
                        <input
                          type="text"
                          name="code"
                          disabled
                          className="form-control rounded-4 shadow-sm border-2"
                          value={formData.code}
                          onChange={handleChange}
                        />
                      ) : (
                        <h6 className="fw-bold">{org?.code || "-"}</h6>
                      )}
                    </div>

                    <div className="col-md-6">
                      <small className="text-muted">Referral Code</small>
                      {editId === org.id ? (
                        <input
                          type="text"
                          name="referralCode"
                          disabled
                          className="form-control rounded-4 shadow-sm border-2"
                          value={formData.referralCode}
                          onChange={handleChange}
                        />
                      ) : (
                        <h6 className="fw-bold">{org?.referralCode || "-"}</h6>
                      )}
                    </div>

                    <div className="col-md-6">
                      <small className="text-muted">Total Beds</small>
                      {editId === org.id ? (
                        <input
                          type="number"
                          disabled
                          name="totalBeds"
                          className="form-control rounded-4 shadow-sm border-2"
                          value={formData.totalBeds}
                          onChange={handleChange}
                        />
                      ) : (
                        <h6 className="fw-bold">{org?.totalBeds || 0}</h6>
                      )}
                    </div>

                    <div className="col-md-6">
                      <small className="text-muted">Pincode</small>
                      {editId === org.id ? (
                        <input
                          type="text"
                          name="pincode"
                          className="form-control rounded-4 shadow-sm border-2"
                          value={formData.pincode}
                          onChange={handleChange}
                        />
                      ) : (
                        <h6 className="fw-bold">{org?.pincode || "-"}</h6>
                      )}
                    </div>
                  </div>
                </div>

                {/* CONTACT DETAILS */}
                <div className="mb-4 border-top pt-4">
                  <h5 className="fw-bold text-success mb-3">
                    Contact Information
                  </h5>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <small className="text-muted">Contact Phone</small>
                      {editId === org.id ? (
                        <input
                          type="text"
                          name="contactPhone"
                          disabled
                          className="form-control rounded-4 shadow-sm border-2"
                          value={formData.contactPhone}
                          onChange={handleChange}
                        />
                      ) : (
                        <h6 className="fw-bold">{org?.contactPhone || "-"}</h6>
                      )}
                    </div>

                    <div className="col-md-6">
                      <small className="text-muted">WhatsApp Number</small>
                      {editId === org.id ? (
                        <input
                          type="text"
                          name="whatsappNumber"
                          className="form-control rounded-4 shadow-sm border-2"
                          value={formData.whatsappNumber}
                          onChange={handleChange}
                        />
                      ) : (
                        <h6 className="fw-bold">
                          {org?.whatsappNumber || "-"}
                        </h6>
                      )}
                    </div>

                    <div className="col-12">
                      <small className="text-muted">Email Address</small>

                      {editId === org.id ? (
                        <input
                          type="email"
                          disabled
                          name="email"
                          className="form-control rounded-4 shadow-sm border-2"
                          value={formData.email}
                          onChange={handleChange}
                        />
                      ) : (
                        <h6 className="fw-bold text-break">
                          {org?.email || "-"}
                        </h6>
                      )}
                    </div>
                  </div>
                </div>

                {/* ADDRESS DETAILS */}
                <div className="mb-4 border-top pt-4">
                  <h5 className="fw-bold text-warning mb-3">Address Details</h5>

                  <div className="row g-3">
                    <div className="col-12">
                      <small className="text-muted">Address Line 1</small>
                      {editId === org.id ? (
                        <textarea
                          name="addressLine1"
                          className="form-control rounded-4 shadow-sm border-2"
                          rows={2}
                          value={formData.addressLine1}
                          onChange={handleChange}
                        />
                      ) : (
                        <h6 className="fw-bold">{org?.addressLine1 || "-"}</h6>
                      )}
                    </div>

                    <div className="col-12">
                      <small className="text-muted">Address Line 2</small>
                      {editId === org.id ? (
                        <textarea
                          name="addressLine2"
                          className="form-control rounded-4 shadow-sm border-2"
                          rows={2}
                          value={formData.addressLine2}
                          onChange={handleChange}
                        />
                      ) : (
                        <h6 className="fw-bold">{org?.addressLine2 || "-"}</h6>
                      )}
                    </div>

                    <div className="col-md-6">
                      <small className="text-muted">City</small>
                      {editId === org.id ? (
                        <input
                          type="text"
                          name="city"
                          className="form-control rounded-4 shadow-sm border-2"
                          value={formData.city}
                          onChange={handleChange}
                        />
                      ) : (
                        <h6 className="fw-bold">{org?.city || "-"}</h6>
                      )}
                    </div>

                    <div className="col-md-6">
                      <small className="text-muted">State</small>
                      {editId === org.id ? (
                        <input
                          type="text"
                          name="state"
                          className="form-control rounded-4 shadow-sm border-2"
                          value={formData.state}
                          onChange={handleChange}
                        />
                      ) : (
                        <h6 className="fw-bold">{org?.state || "-"}</h6>
                      )}
                    </div>
                  </div>
                </div>

                {/* SUBSCRIPTION DETAILS */}
                <div className="mb-4 border-top pt-4">
                  <h5 className="fw-bold text-danger mb-3">
                    Subscription Details
                  </h5>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <small className="text-muted">Trial Start Date</small>
                      {editId === org.id ? (
                        <input
                          type="date"
                          name="trialStartDate"
                          className="form-control rounded-4 shadow-sm border-2"
                          value={formData.trialStartDate}
                          onChange={handleChange}
                        />
                      ) : (
                        <h6 className="fw-bold">
                          {org?.trialStartDate || "-"}
                        </h6>
                      )}
                    </div>

                    <div className="col-md-6">
                      <small className="text-muted">Trial End Date</small>
                      {editId === org.id ? (
                        <input
                          type="date"
                          name="trialEndDate"
                          className="form-control rounded-4 shadow-sm border-2"
                          value={formData.trialEndDate}
                          onChange={handleChange}
                        />
                      ) : (
                        <h6 className="fw-bold">{org?.trialEndDate || "-"}</h6>
                      )}
                    </div>

                    <div className="col-md-6">
                      <small className="text-muted">Created At</small>

                      <h6 className="fw-bold"> {formatDate(org?.createdAt)}</h6>
                    </div>

                    <div className="col-md-6">
                      <small className="text-muted">Updated At</small>

                      <h6 className="fw-bold">{formatDate(org?.updatedAt)}</h6>
                    </div>
                  </div>
                </div>

                {/* PAYMENT INFO */}
                {org?.ownerPaymentInfo && (
                  <div className="border-top pt-4">
                    <h5 className="fw-bold text-info mb-3">
                      Owner Payment Information
                    </h5>

                    <div className="row g-3">
                      <div className="col-md-6">
                        <small className="text-muted">Owner Name</small>

                        {editId === org.id ? (
                          <input
                            type="text"
                            name="ownerName"
                            disabled
                            className="form-control rounded-4 shadow-sm border-2"
                            value={formData.ownerName}
                            onChange={handleChange}
                          />
                        ) : (
                          <h6 className="fw-bold">
                            {org?.ownerPaymentInfo?.name || "-"}
                          </h6>
                        )}
                      </div>

                      <div className="col-md-6">
                        <small className="text-muted">Phone Number</small>

                        {editId === org.id ? (
                          <input
                            type="text"
                            name="ownerPhone"
                            disabled
                            className="form-control rounded-4 shadow-sm border-2"
                            value={formData.ownerPhone}
                            onChange={handleChange}
                          />
                        ) : (
                          <h6 className="fw-bold">
                            {org?.ownerPaymentInfo?.phoneNumber || "-"}
                          </h6>
                        )}
                      </div>

                      <div className="col-md-6">
                        <small className="text-muted">Account Number</small>

                        {editId === org.id ? (
                          <input
                            type="text"
                            name="accountNumber"
                            disabled
                            className="form-control rounded-4 shadow-sm border-2"
                            value={formData.accountNumber}
                            onChange={handleChange}
                          />
                        ) : (
                          <h6 className="fw-bold">
                            {org?.ownerPaymentInfo?.accountNumber || "-"}
                          </h6>
                        )}
                      </div>

                      <div className="col-md-6">
                        <small className="text-muted">IFSC Code</small>

                        {editId === org.id ? (
                          <input
                            type="text"
                            name="ifscCode"
                            className="form-control rounded-4 shadow-sm border-2"
                            value={formData.ifscCode}
                            disabled
                            onChange={handleChange}
                          />
                        ) : (
                          <h6 className="fw-bold">
                            {org?.ownerPaymentInfo?.ifscCode || "-"}
                          </h6>
                        )}
                      </div>

                      <div className="col-md-6">
                        <small className="text-muted">Branch Name</small>

                        {editId === org.id ? (
                          <input
                            type="text"
                            name="branchName"
                            disabled
                            className="form-control rounded-4 shadow-sm border-2"
                            value={formData.branchName}
                            onChange={handleChange}
                          />
                        ) : (
                          <h6 className="fw-bold">
                            {org?.ownerPaymentInfo?.branchName || "-"}
                          </h6>
                        )}
                      </div>

                      <div className="col-md-6">
                        <small className="text-muted">UPI Name</small>

                        {editId === org.id ? (
                          <input
                            type="text"
                            name="upiName"
                            className="form-control rounded-4 shadow-sm border-2"
                            value={formData.upiName}
                            disabled
                            onChange={handleChange}
                          />
                        ) : (
                          <h6 className="fw-bold">
                            {org?.ownerPaymentInfo?.upiName || "-"}
                          </h6>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {editId === org.id && (
                <div className="border-top p-4 mt-4">
                  <div className="d-flex justify-content-end gap-3">
                    <button
                      className="btn btn-outline-secondary rounded-4 px-4 fw-semibold"
                      onClick={() => setEditId(null)}
                    >
                      Cancel
                    </button>

                    <button
                      className="btn btn-primary rounded-4 px-5 fw-semibold shadow-sm"
                      onClick={() => handleUpdate(org)}
                      disabled={updateLoading}
                    >
                      {updateLoading ? "Updating..." : "Update Organization"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default OrganizationDetailsScreen;
