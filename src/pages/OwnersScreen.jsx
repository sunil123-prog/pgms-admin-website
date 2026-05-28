import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  fetchOrganizationsWithBankDetails,
  updateBankDetails,
} from "../store/slices/orgsSlice";
import { toast } from "react-toastify";

const OwnersScreen = () => {
  const dispatch = useDispatch();

  const { orgs, loading } = useSelector((state) => state.org || {});

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;

  const rows = Array.isArray(orgs) ? orgs : orgs?.content || [];

  const filteredRows = rows.filter((owner) => {
    const orgName = owner?.org?.name?.toLowerCase() || "";
    const ownerName = owner?.name?.toLowerCase() || "";
    const phone = owner?.phoneNumber?.toLowerCase() || "";

    return (
      orgName.includes(searchTerm.toLowerCase()) ||
      ownerName.includes(searchTerm.toLowerCase()) ||
      phone.includes(searchTerm.toLowerCase())
    );
  });

  const totalPages = Math.ceil(filteredRows.length / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;

  const paginatedRows = filteredRows.slice(startIndex, endIndex);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    phoneNumber: "",
    accountNumber: "",
    ifscCode: "",
    branchName: "",
    accountName: "",
    role: "ADMIN",
  });

  useEffect(() => {
    if (!rows?.length) {
      dispatch(fetchOrganizationsWithBankDetails());
    }
  }, [dispatch]);

  const handleEdit = (owner) => {
    setEditId(owner?.id);

    setFormData({
      name: owner?.name || "",
      phoneNumber: owner?.phoneNumber || "",
      accountNumber: owner?.accountNumber || "",
      ifscCode: owner?.ifscCode || "",
      branchName: owner?.branchName || "",
      accountName: owner?.accountName || "",
      role: "ADMIN",
    });
  };

  const handleCancel = () => {
    setEditId(null);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdate = async () => {
    try {
      await dispatch(
        updateBankDetails({
          id: editId,
          data: formData,
        }),
      );

      dispatch(fetchOrganizationsWithBankDetails());

      setEditId(null);

      toast.success("Owner details updated successfully");
    } catch (error) {
      toast.error("Failed to update bank details");
      console.log(error);
    }
  };

  return (
    <div className="page-content">
      <div className="page-heading mb-4">
        <div>
          <span className="eyebrow">Owners</span>

          <h1>Manage PG Owners Account Info</h1>

          <p>View and manage payment owner details for organizations.</p>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-body">
          <div className="table-responsive">
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-3">
              {/* Left Side */}
              <div>
                <h5 className="mb-0">Owners List</h5>
              </div>

              {/* Center Search */}
              <div style={{ minWidth: "320px", flex: 1, maxWidth: "450px" }}>
                <input
                  type="text"
                  placeholder="Search organization, owner, phone..."
                  className="form-control"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>

              {/* Right Pagination */}
              <div className="d-flex align-items-center gap-2">
                <button
                  className="btn btn-outline-primary btn-sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((prev) => prev - 1)}
                >
                  Prev
                </button>

                <span className="fw-semibold">
                  {currentPage} / {totalPages || 1}
                </span>

                <button
                  className="btn btn-outline-primary btn-sm"
                  disabled={currentPage === totalPages || totalPages === 0}
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                >
                  Next
                </button>
              </div>
            </div>
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>Organization</th>
                  <th>Owner</th>
                  <th>Phone</th>
                  <th>Account No</th>
                  <th>IFSC</th>
                  <th>Branch</th>
                  <th>Account Name</th>
                  <th width="180">Actions</th>
                </tr>
              </thead>

              <tbody>
                {paginatedRows.length ? (
                  paginatedRows.map((owner) => {
                    const organization = owner?.org || {};

                    console.log("organation name : ", owner);
                    

                    const isEditing = editId === owner?.id;

                    return (
                      <tr key={owner?.id}>
                        <td className="fw-semibold">
                          {organization?.name || "-"}
                        </td>

                        <td>
                          {isEditing ? (
                            <input
                              type="text"
                              name="name"
                              value={formData.name}
                              onChange={handleChange}
                              className="form-control"
                            />
                          ) : (
                            owner?.name || "-"
                          )}
                        </td>

                        <td>
                          {isEditing ? (
                            <input
                              type="text"
                              name="phoneNumber"
                              value={formData.phoneNumber}
                              onChange={handleChange}
                              className="form-control"
                            />
                          ) : (
                            owner?.phoneNumber || "-"
                          )}
                        </td>

                        <td>
                          {isEditing ? (
                            <input
                              type="text"
                              name="accountNumber"
                              value={formData.accountNumber}
                              onChange={handleChange}
                              className="form-control"
                            />
                          ) : (
                            owner?.accountNumber || "-"
                          )}
                        </td>

                        <td>
                          {isEditing ? (
                            <input
                              type="text"
                              name="ifscCode"
                              value={formData.ifscCode}
                              onChange={handleChange}
                              className="form-control"
                            />
                          ) : (
                            owner?.ifscCode || "-"
                          )}
                        </td>

                        <td>
                          {isEditing ? (
                            <input
                              type="text"
                              name="branchName"
                              value={formData.branchName}
                              onChange={handleChange}
                              className="form-control"
                            />
                          ) : (
                            owner?.branchName || "-"
                          )}
                        </td>

                        <td>
                          {isEditing ? (
                            <input
                              type="text"
                              name="accountName"
                              value={formData.accountName}
                              onChange={handleChange}
                              className="form-control"
                            />
                          ) : (
                            owner?.accountName || "-"
                          )}
                        </td>

                        <td>
                          {isEditing ? (
                            <div className="d-flex gap-2">
                              <button
                                className="btn btn-success btn-sm"
                                onClick={handleUpdate}
                              >
                                Update
                              </button>

                              <button
                                className="btn btn-secondary btn-sm"
                                onClick={handleCancel}
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => handleEdit(owner)}
                            >
                              Edit
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} className="text-center py-4">
                      {loading
                        ? "Loading owners..."
                        : "No owner data available"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnersScreen;
