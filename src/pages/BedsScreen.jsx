import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import { fetchBedsByRoomId } from "../store/slices/roomsSlice";

function BedsScreen() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { roomId } = useParams();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("index"); // "index", "code", "status"
  const [sortOrder, setSortOrder] = useState("asc"); // "asc" or "desc"

  const { beds, bedsLoading, bedsError, rooms } = useSelector((state) => state.room);

  // Get room and organization details from the first room in state
  const roomDetails = rooms?.find((r) => r?.id === roomId);
  const organizationName = roomDetails?.organization?.name || "Unknown Organization";
  const roomNumber = roomDetails?.number || "Unknown Room";

  useEffect(() => {
    if (roomId) {
      dispatch(fetchBedsByRoomId(roomId));
    }
  }, [dispatch, roomId]);

  const filteredAndSortedBeds = useMemo(() => {
    const query = search.trim().toLowerCase();

    let filtered = beds || [];

    if (query) {
      filtered = filtered.filter((bed) =>
        `${bed?.code || ""} ${bed?.status || ""}`
          .toLowerCase()
          .includes(query),
      );
    }

    // Create a copy and sort
    return [...filtered].sort((a, b) => {
      let compareA, compareB;

      switch (sortBy) {
        case "index":
          compareA = a?.index || 0;
          compareB = b?.index || 0;
          break;
        case "code":
          compareA = a?.code || "";
          compareB = b?.code || "";
          break;
        case "status":
          compareA = a?.status || "";
          compareB = b?.status || "";
          break;
        default:
          compareA = a?.index || 0;
          compareB = b?.index || 0;
      }

      if (typeof compareA === "string") {
        compareA = compareA.toLowerCase();
        compareB = compareB.toLowerCase();
        return sortOrder === "asc"
          ? compareA.localeCompare(compareB)
          : compareB.localeCompare(compareA);
      }

      if (sortOrder === "asc") {
        return compareA - compareB;
      } else {
        return compareB - compareA;
      }
    });
  }, [beds, search, sortBy, sortOrder]);

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "AVAILABLE":
        return "badge bg-success";
      case "OCCUPIED":
        return "badge bg-primary";
      case "MAINTENANCE":
        return "badge bg-danger";
      case "RESERVED":
        return "badge bg-warning";
      default:
        return "badge bg-secondary";
    }
  };

  const getBedStats = () => {
    return {
      total: beds?.length || 0,
      available: beds?.filter((b) => b?.status === "AVAILABLE").length || 0,
      occupied: beds?.filter((b) => b?.status === "OCCUPIED").length || 0,
      maintenance: beds?.filter((b) => b?.status === "MAINTENANCE").length || 0,
      reserved: beds?.filter((b) => b?.status === "RESERVED").length || 0,
    };
  };

  const stats = getBedStats();

  if (bedsLoading) {
    return (
      <div className="empty-state">
        <div className="spinner-border text-dark" />
        <p>Loading beds...</p>
      </div>
    );
  }

  if (bedsError && !filteredAndSortedBeds?.length) {
    return <div className="alert alert-danger">{bedsError}</div>;
  }

  return (
    <div>
      {/* Header */}
      <div className="page-heading">
        <div>
          <span className="eyebrow">{organizationName}</span>
          <h1>Room {roomNumber} - Beds</h1>
          <p>View and manage all beds assigned to this room.</p>
        </div>

        <div className="count-badge">
          <span>Total Beds:</span>
          <strong>{beds?.length || 0}</strong>
        </div>
      </div>

      {/* Back Button */}
      <div className="mb-3">
        <button
          className="btn btn-outline-secondary btn-sm"
          type="button"
          onClick={() => navigate(-1)}
        >
          ← Back to Rooms
        </button>
      </div>

      {/* Beds Statistics */}
      <div className="row mb-4" style={{ marginBottom: "24px" }}>
        <div className="col-md-5 mb-3">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="card-subtitle text-muted mb-2">Total Beds</p>
              <h3 className="card-title text-dark">{stats.total}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-5 mb-3">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="card-subtitle text-muted mb-2">Available</p>
              <h3 className="card-title text-success">{stats.available}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="row mb-4" style={{ marginBottom: "24px" }}>
        <div className="col-md-3 mb-3">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="card-subtitle text-muted mb-2">Occupied</p>
              <h3 className="card-title text-primary">{stats.occupied}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="card-subtitle text-muted mb-2">Maintenance</p>
              <h3 className="card-title text-danger">{stats.maintenance}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="card-subtitle text-muted mb-2">Reserved</p>
              <h3 className="card-title text-warning">{stats.reserved}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="toolbar-row">
        <input
          type="search"
          className="form-control"
          placeholder="Search beds by code or status..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          className="form-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={{ maxWidth: "150px" }}
        >
          <option value="index">By Index</option>
          <option value="code">By Code</option>
          <option value="status">By Status</option>
        </select>

        <button
          className="btn btn-outline-primary"
          type="button"
          onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
          title="Toggle sort order"
        >
          {sortOrder === "asc" ? "↑" : "↓"}
        </button>

        <button
          className="btn btn-primary"
          type="button"
          onClick={() => dispatch(fetchBedsByRoomId(roomId))}
        >
          Refresh
        </button>
      </div>

      {/* Beds Table */}
      {bedsLoading && (
        <div className="empty-state">
          <div className="spinner-border text-primary" />
          <p>Loading beds...</p>
        </div>
      )}

      {bedsError && !filteredAndSortedBeds?.length && (
        <div className="alert alert-danger">{bedsError}</div>
      )}

      {!bedsLoading && !filteredAndSortedBeds?.length && (
        <div className="empty-state">
          <p>No beds found</p>
        </div>
      )}

      {!bedsLoading && filteredAndSortedBeds?.length > 0 && (
        <div className="table-responsive data-surface">
          <table className="table table-hover align-middle data-table mb-0">
            <thead>
              <tr>
                <th style={{ width: "8%" }}>#</th>
                <th style={{ width: "25%" }}>Bed Code</th>
                <th style={{ width: "15%" }}>Index</th>
                <th style={{ width: "52%" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedBeds.map((bed, index) => (
                <tr key={bed?.id || index}>
                  <td className="text-muted small">{index + 1}</td>
                  <td className="fw-600">{bed?.code || "-"}</td>
                  <td className="text-center">{bed?.index || "-"}</td>
                  <td>
                    <span className={getStatusBadgeClass(bed?.status)}>
                      {bed?.status || "-"}
                    </span>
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

export default BedsScreen;
