import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

const GetAllOrgs = () => {
  const [orgs, setOrgs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchOrgs();
  }, []);

  const fetchOrgs = async () => {
    try {
      setLoading(true);

      const response = await axios.get("/api/v1/orgs");

      console.log("API RESPONSE => ", response.data);

      // SAFE DYNAMIC RESPONSE HANDLING
      const orgData =
        response?.data?.content ||
        response?.data?.data?.content ||
        response?.data?.data ||
        response?.data ||
        [];

      setOrgs(Array.isArray(orgData) ? orgData : []);
    } catch (error) {
      console.log("ORG FETCH ERROR => ", error);
      setOrgs([]);
    } finally {
      setLoading(false);
    }
  };

  // STATUS COUNTS
  const stats = useMemo(() => {
    return {
      total: orgs.length,

      active: orgs.filter(
        (item) => item?.subscriptionStatus === "ACTIVE"
      ).length,

      trial: orgs.filter(
        (item) => item?.subscriptionStatus === "TRIAL_ACTIVE"
      ).length,

      expired: orgs.filter(
        (item) => item?.subscriptionStatus === "EXPIRED"
      ).length,

      pending: orgs.filter(
        (item) => item?.subscriptionStatus === "PENDING"
      ).length,
    };
  }, [orgs]);

  const getBadgeClass = (status) => {
    switch (status) {
      case "ACTIVE":
        return "bg-success";

      case "TRIAL_ACTIVE":
        return "bg-primary";

      case "PENDING":
        return "bg-warning text-dark";

      case "EXPIRED":
        return "bg-danger";

      default:
        return "bg-secondary";
    }
  };

  // SEARCH FILTER
  const filteredOrgs = orgs.filter((org) =>
    `${org?.name || ""} ${org?.city || ""} ${org?.code || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="container-fluid py-4">
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Organizations</h2>

          <p className="text-muted mb-0">
            Manage all PG organizations
          </p>
        </div>

        <button className="btn btn-dark rounded-pill px-4">
          + Add Org
        </button>
      </div>

      {/* DASHBOARD CARDS */}
      <div className="row mb-4">
        <div className="col-md-3 mb-3">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body">
              <h6 className="text-muted">Total Organizations</h6>

              <h2 className="fw-bold">
                {stats.total}
              </h2>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body">
              <h6 className="text-muted">Active</h6>

              <h2 className="fw-bold text-success">
                {stats.active}
              </h2>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body">
              <h6 className="text-muted">Trial Active</h6>

              <h2 className="fw-bold text-primary">
                {stats.trial}
              </h2>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body">
              <h6 className="text-muted">Expired</h6>

              <h2 className="fw-bold text-danger">
                {stats.expired}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* TABLE CARD */}
      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-body">

          {/* SEARCH */}
          <div className="row mb-3">
            <div className="col-md-4">
              <input
                type="text"
                className="form-control rounded-pill"
                placeholder="Search organizations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="text-center py-5">
              <div
                className="spinner-border text-dark"
                role="status"
              />
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle table-hover">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Organization</th>
                    <th>Org Code</th>
                    <th>Location</th>
                    <th>Total Beds</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Created Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrgs.length > 0 ? (
                    filteredOrgs.map((org, index) => (
                      <tr key={org?.id || index}>
                        <td>{index + 1}</td>

                        {/* ORGANIZATION */}
                        <td>
                          <div className="d-flex align-items-center">
                            <div
                              className="bg-dark text-white rounded-circle d-flex justify-content-center align-items-center me-2"
                              style={{
                                width: "42px",
                                height: "42px",
                                fontWeight: "bold",
                                fontSize: "18px",
                              }}
                            >
                              {org?.name?.charAt(0) || "O"}
                            </div>

                            <div>
                              <div className="fw-semibold">
                                {org?.name || "-"}
                              </div>

                              <small className="text-muted">
                                {org?.slug || "-"}
                              </small>
                            </div>
                          </div>
                        </td>

                        {/* CODE */}
                        <td>
                          <span className="badge bg-dark px-3 py-2">
                            {org?.code || "-"}
                          </span>
                        </td>

                        {/* LOCATION */}
                        <td>
                          {org?.city || "-"},
                          {org?.state || "-"}
                        </td>

                        {/* BEDS */}
                        <td>
                          <span className="fw-bold">
                            {org?.totalBeds || 0}
                          </span>
                        </td>

                        {/* PHONE */}
                        <td>
                          {org?.contactPhone || "-"}
                        </td>

                        {/* STATUS */}
                        <td>
                          <span
                            className={`badge px-3 py-2 ${getBadgeClass(
                              org?.subscriptionStatus
                            )}`}
                          >
                            {org?.subscriptionStatus
                              ?.replace("_", " ") || "N/A"}
                          </span>
                        </td>

                        {/* DATE */}
                        <td>
                          {org?.createdAt
                            ? new Date(
                                org.createdAt
                              ).toLocaleDateString()
                            : "-"}
                        </td>

                        {/* ACTIONS */}
                        <td>
                          <div className="d-flex gap-2">
                            <button className="btn btn-sm btn-outline-primary">
                              View
                            </button>

                            <button className="btn btn-sm btn-outline-warning">
                              Edit
                            </button>

                            <button className="btn btn-sm btn-outline-danger">
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="9"
                        className="text-center py-5 text-muted"
                      >
                        No organizations found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GetAllOrgs;