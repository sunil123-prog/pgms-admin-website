import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchPendingDues } from "../store/slices/pendingDuesSlice";
import { fetchTenantDuesHistory } from "../store/slices/tenantDuesSlice";
import { updateTenant } from "../store/slices/tenantsSlice";
import { toast } from "react-toastify";

function TenantDetailsScreen({
  tenant: tenantProp,
  setActiveScreen,
  loading: loadingProp,
}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    existingTenant,
    loading: storeLoading,
    updateLoading,
    error,
  } = useSelector((state) => state.tenant);

  const tenant = tenantProp ?? existingTenant;
  const loading = loadingProp ?? storeLoading;
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (tenant) {
      setFormData({
        // BASIC
        fullName: tenant?.fullName || "",
        phone: tenant?.phone || "",
        email: tenant?.email || "",
        age: tenant?.age || "",
        bloodGroup: tenant?.bloodGroup || "",
        dateOfBirth: tenant?.dateOfBirth || "",

        fatherName: tenant?.fatherName || "",
        fatherPhone: tenant?.fatherPhone || "",

        educationQualification: tenant?.educationQualification || "",

        employmentIn: tenant?.employmentIn || "",

        officeAddress: tenant?.officeAddress || "",

        permanentAddress: tenant?.permanentAddress || "",

        aadhaarNumber: tenant?.aadhaarNumber || "",

        // RENT
        rentAmount: tenant?.rentAmount || "",

        dateOfJoin: tenant?.dateOfJoin || "",

        tenureType: tenant?.tenureType || "",

        agreementStartDate: tenant?.agreementStartDate || "",

        agreementEndDate: tenant?.agreementEndDate || "",

        leavingDate: tenant?.leavingDate || "",

        status: tenant?.status || "",

        // ROOM
        roomNumber: tenant?.room?.number || "",

        floorNumber: tenant?.room?.floorNumber || "",

        capacity: tenant?.room?.capacity || "",

        availableCapacity: tenant?.room?.availableCapacity || "",

        baseRent: tenant?.room?.baseRent || "",

        roomStatus: tenant?.room?.status || "",

        // BED
        bedCode: tenant?.bed?.code || "",

        bedIndex: tenant?.bed?.index || "",

        bedStatus: tenant?.bed?.status || "",

        // ORG
        orgName: tenant?.org?.name || "",

        orgCode: tenant?.org?.code || "",

        orgEmail: tenant?.org?.email || "",

        orgPhone: tenant?.org?.contactPhone || "",

        whatsappNumber: tenant?.org?.whatsappNumber || "",

        city: tenant?.org?.city || "",

        state: tenant?.org?.state || "",

        pincode: tenant?.org?.pincode || "",

        addressLine1: tenant?.org?.addressLine1 || "",

        addressLine2: tenant?.org?.addressLine2 || "",

        totalBeds: tenant?.org?.totalBeds || "",

        subscriptionStatus: tenant?.org?.subscriptionStatus || "",

        referralCode: tenant?.org?.referralCode || "",

        onboardingCode: tenant?.org?.onboardingCode || "",

        // PAYMENT INFO
        accountName: tenant?.org?.ownerPaymentInfo?.accountName || "",

        accountNumber: tenant?.org?.ownerPaymentInfo?.accountNumber || "",

        ifscCode: tenant?.org?.ownerPaymentInfo?.ifscCode || "",

        branchName: tenant?.org?.ownerPaymentInfo?.branchName || "",

        upiName: tenant?.org?.ownerPaymentInfo?.upiName || "",

        paymentPhone: tenant?.org?.ownerPaymentInfo?.phoneNumber || "",
      });
    }
  }, [tenant]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdate = async () => {
    if (!tenant?.id) {
      return;
    }

    const payload = {
      ...tenant,
      ...formData,
      id: tenant.id,
      room: tenant?.room
        ? {
            ...tenant.room,
            number: formData.roomNumber,
            floorNumber: formData.floorNumber,
            capacity: formData.capacity,
            availableCapacity: formData.availableCapacity,
            baseRent: formData.baseRent,
            status: formData.roomStatus,
          }
        : tenant?.room,
      bed: tenant?.bed
        ? {
            ...tenant.bed,
            code: formData.bedCode,
            index: formData.bedIndex,
            status: formData.bedStatus,
          }
        : tenant?.bed,
      org: tenant?.org
        ? {
            ...tenant.org,
            name: formData.orgName,
            code: formData.orgCode,
            email: formData.orgEmail,
            contactPhone: formData.orgPhone,
            whatsappNumber: formData.whatsappNumber,
            city: formData.city,
            state: formData.state,
            pincode: formData.pincode,
            addressLine1: formData.addressLine1,
            addressLine2: formData.addressLine2,
            totalBeds: formData.totalBeds,
            subscriptionStatus: formData.subscriptionStatus,
            referralCode: formData.referralCode,
            onboardingCode: formData.onboardingCode,
            ownerPaymentInfo: {
              ...(tenant?.org?.ownerPaymentInfo || {}),
              accountName: formData.accountName,
              accountNumber: formData.accountNumber,
              ifscCode: formData.ifscCode,
              branchName: formData.branchName,
              upiName: formData.upiName,
              phoneNumber: formData.paymentPhone,
            },
          }
        : tenant?.org,
    };

    try {
      await dispatch(
        updateTenant({
          tenantId: tenant.id,
          data: payload,
        }),
      ).unwrap();
      setIsEditing(false);
      toast.success("Tenant updated successfully");
    } catch (updateError) {
      toast.error(updateError || "Failed to update tenant");
    }
  };

  const handleViewDues = () => {
    if (!tenant?.id) {
      return;
    }

    dispatch(fetchTenantDuesHistory(tenant.id));

    if (setActiveScreen) {
      setActiveScreen("tenantDues");
    }

    navigate("/tenant-dues");
  };

  const handleReceipts = () => {
    if (!tenant?.id) {
      return;
    }

    dispatch(fetchPendingDues(tenant.id));

    if (setActiveScreen) {
      setActiveScreen("tenantReceipts");
    }

    navigate("/tenant-receipts");
  };

  const handleViewBills = () => {
    if (!tenant?.id) {
      return;
    }

    dispatch(fetchTenantDuesHistory(tenant.id));

    if (setActiveScreen) {
      setActiveScreen("tenantDues");
    }

    navigate("/tenant-dues");
  };

  const renderField = (label, name, type = "text", disabled = false) => (
    <div className="col-md-4 mb-4">
      <label className="form-label fw-semibold text-muted">{label}</label>

      {isEditing ? (
        name === "status" ? (
          <select
            name={name}
            disabled={disabled}
            className="form-select rounded-4 shadow-sm"
            value={formData?.[name] || ""}
            onChange={handleChange}
          >
            <option value="">Select Status</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="LEFT">LEFT</option>
            <option value="PENDING">PENDING</option>
          </select>
        ) : (
          <input
            type={type}
            name={name}
            disabled={disabled}
            className="form-control rounded-4 shadow-sm"
            value={formData?.[name] || ""}
            onChange={handleChange}
          />
        )
      ) : (
        <div className="border rounded-4 p-3 bg-light shadow-sm">
          {formData?.[name] || "-"}
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  if (!tenant) {
    return (
      <div className="container mt-5">
        <div className="alert alert-warning rounded-4 shadow-sm">
          {error || "No Tenant Details Found"}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* PAGE HEADER */}
      <div className="page-heading">
        <div>
          <span className="eyebrow">Profile</span>
          <h1>Tenant Details</h1>
          <p>
            View and manage complete tenant information, documents and
            assignments.
          </p>
        </div>

        <div
          className="count-badge"
          style={{ display: "flex", alignItems: "center", gap: "8px" }}
        >
          <span
            className={`badge px-4 py-2 ${
              formData?.status === "ACTIVE" ? "bg-success" : "bg-warning"
            }`}
          >
            {formData?.status || "-"}
          </span>
          {!isEditing ? (
            <button
              className="btn btn-primary"
              onClick={() => setIsEditing(true)}
            >
              Edit Details
            </button>
          ) : (
            <button
              className="btn btn-success"
              onClick={handleUpdate}
              disabled={updateLoading}
            >
              {updateLoading ? "Updating..." : "Save Changes"}
            </button>
          )}
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div className="toolbar-row mb-4">
        <button
          className="btn btn-outline-danger"
          onClick={handleViewDues}
          type="button"
        >
          View Dues
        </button>
        <button
          className="btn btn-outline-success"
          onClick={handleReceipts}
          type="button"
        >
          View Receipts
        </button>
      </div>

      {/* MAIN CONTENT */}
      <div
        className="card border-0 shadow-md p-3"
        style={{ borderRadius: "var(--radius-lg)" }}
      >
        {/* BASIC */}
        <div className="mb-5">
          <h4 className="fw-bold text-primary mb-4">Personal Information</h4>

          <div className="row">
            {renderField("Full Name", "fullName")}
            {renderField("Phone", "phone", "text", true)}
            {renderField("Email", "email", "text", true)}
            {renderField("Age", "age")}
            {renderField("Blood Group", "bloodGroup")}
            {renderField("Date Of Birth", "dateOfBirth", "date")}
            {renderField("Father Name", "fatherName")}
            {renderField("Father Phone", "fatherPhone")}
            {renderField("Aadhaar Number", "aadhaarNumber")}
          </div>
        </div>

        {/* EDUCATION */}
        <div className="mb-5">
          <h4 className="fw-bold text-success mb-4">Education & Employment</h4>

          <div className="row">
            {renderField("Education Qualification", "educationQualification")}

            {renderField("Employment In", "employmentIn")}

            {renderField("Office Address", "officeAddress")}

            {renderField("Permanent Address", "permanentAddress")}
          </div>
        </div>

        {/* RENT */}
        <div className="mb-5">
          <h4 className="fw-bold text-danger mb-4">Rent & Agreement</h4>

          <div className="row">
            {renderField("Rent Amount", "rentAmount", "number")}

            {renderField("Date Of Join", "dateOfJoin", "date")}

            {renderField("Tenure Type", "tenureType")}

            {renderField(
              "Agreement Start",
              "agreementStartDate",
              "date",
              "text",
              true,
            )}

            {renderField(
              "Agreement End",
              "agreementEndDate",
              "date",
              "text",
              true,
            )}

            {renderField("Leaving Date", "leavingDate", "date")}
            {renderField("Status", "status")}
          </div>
        </div>

        {/* ROOM */}
        <div className="mb-5">
          <h4 className="fw-bold text-warning mb-4">Room Details</h4>

          <div className="row">
            {renderField("Room Number", "roomNumber")}
            {renderField("Floor Number", "floorNumber")}
            {renderField("Capacity", "capacity")}
            {renderField("Available Capacity", "availableCapacity")}
            {renderField("Base Rent", "baseRent")}
            {renderField("Room Status", "roomStatus")}
          </div>
        </div>

        {/* BED */}
        <div className="mb-5">
          <h4 className="fw-bold text-info mb-4">Bed Details</h4>

          <div className="row">
            {renderField("Bed Code", "bedCode")}
            {renderField("Bed Index", "bedIndex")}
            {renderField("Bed Status", "bedStatus")}
          </div>
        </div>

        {/* ORGANIZATION */}
        <div className="mb-5">
          <h4 className="fw-bold text-dark mb-4">Organization Details</h4>

          <div className="row">
            {renderField("Organization Name", "orgName", "text", true)}
            {renderField("Organization Code", "orgCode", "text", true)}
            {renderField("Organization Email", "orgEmail", "text", true)}
            {renderField("Organization Phone", "orgPhone", "text", true)}
            {renderField("WhatsApp Number", "whatsappNumber", "text", true)}
            {renderField("City", "city", "text", true)}
            {renderField("State", "state", "text", true)}
            {renderField("Pincode", "pincode", "text", true)}
            {renderField("Address Line 1", "addressLine1", "text", true)}
            {renderField("Address Line 2", "addressLine2", "text", true)}
            {renderField("Total Beds", "totalBeds", "text", true)}
            {renderField(
              "Subscription Status",
              "subscriptionStatus",
              "text",
              true,
            )}
            {renderField("Referral Code", "referralCode", "text", true)}
            {renderField("Onboarding Code", "onboardingCode", "text", true)}
          </div>
        </div>

        {/* PAYMENT */}
        <div>
          <h4 className="fw-bold text-secondary mb-4">
            Owner Payment Information
          </h4>

          <div className="row">
            {renderField("Account Name", "accountName", "text", true)}
            {renderField("Account Number", "accountNumber", "text", true)}
            {renderField("IFSC Code", "ifscCode", "text", true)}
            {renderField("Branch Name", "branchName", "text", true)}
            {renderField("UPI Name", "upiName", "text", true)}
            {renderField("Payment Phone", "paymentPhone", "text", true)}
          </div>
        </div>
        <div className="mt-5">
          <h4 className="fw-bold text-primary mb-4">Financial Actions</h4>

          <div className="table-responsive">
            <table className="table table-bordered align-middle shadow-sm rounded-4 overflow-hidden">
              <thead className="table-dark">
                <tr>
                  <th style={{ width: "10%" }}>#</th>

                  <th>Action Name</th>

                  <th>Description</th>

                  <th style={{ width: "20%" }}>Action</th>
                </tr>
              </thead>

              <tbody>
                {/* DUES */}
                <tr>
                  <td className="fw-bold">1</td>

                  <td className="fw-semibold text-danger">Dues</td>

                  <td>View pending rent dues and unpaid balances.</td>

                  <td>
                    <button
                      className="btn btn-danger rounded-4 px-4 fw-semibold"
                      onClick={handleViewDues}
                    >
                      View Dues
                    </button>
                  </td>
                </tr>

                {/* RECEIPTS */}
                <tr>
                  <td className="fw-bold">2</td>

                  <td className="fw-semibold text-success">Receipts</td>

                  <td>Check all payment receipts and transaction history.</td>

                  <td>
                    <button
                      className="btn btn-success rounded-4 px-4 fw-semibold"
                      onClick={handleReceipts}
                    >
                      View Receipts
                    </button>
                  </td>
                </tr>

                {/* BILLS */}
                <tr>
                  <td className="fw-bold">3</td>

                  <td className="fw-semibold text-primary">Bills</td>

                  <td>Manage tenant bills, invoices, and utility charges.</td>

                  <td>
                    <button
                      className="btn btn-primary rounded-4 px-4 fw-semibold"
                      onClick={handleViewBills}
                    >
                      View Bills
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TenantDetailsScreen;
