import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import { fetchRoomsByOrgId } from "../store/slices/roomsSlice";

function RoomsScreen() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { orgId } = useParams();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("floor"); // "floor", "number", "capacity", "rent"
  const [sortOrder, setSortOrder] = useState("asc"); // "asc" or "desc"
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;
  const { rooms, loading, error } = useSelector((state) => state.room);

  // Get organization name from the first room's organization object
  const organizationName =
    rooms?.[0]?.organization?.name || "Unknown Organization";

  useEffect(() => {
    if (orgId) {
      dispatch(fetchRoomsByOrgId(orgId));
    }
  }, [dispatch, orgId]);

  const filteredAndSortedRooms = useMemo(() => {
    const query = search.trim().toLowerCase();

    let filtered = rooms || [];

    if (query) {
      filtered = filtered.filter((room) =>
        `${room?.number || ""} ${room?.status || ""}`
          .toLowerCase()
          .includes(query),
      );
    }

    // Create a copy and sort
    return [...filtered].sort((a, b) => {
      let compareA, compareB;

      switch (sortBy) {
        case "floor":
          compareA = a?.floorNumber || 0;
          compareB = b?.floorNumber || 0;
          break;
        case "number":
          compareA = a?.number || "";
          compareB = b?.number || "";
          break;
        case "capacity":
          compareA = a?.capacity || 0;
          compareB = b?.capacity || 0;
          break;
        case "rent":
          compareA = a?.baseRent || 0;
          compareB = b?.baseRent || 0;
          break;
        default:
          compareA = a?.floorNumber || 0;
          compareB = b?.floorNumber || 0;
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
  }, [rooms, search, sortBy, sortOrder]);

  const totalPages = Math.ceil(filteredAndSortedRooms.length / itemsPerPage);

  const paginatedRooms = filteredAndSortedRooms.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "AVAILABLE":
        return "badge bg-success";
      case "FULL":
        return "badge bg-warning";
      case "MAINTENANCE":
        return "badge bg-danger";
      default:
        return "badge bg-secondary";
    }
  };

  const getTotalStats = () => {
    return {
      total: rooms?.length || 0,
      available: rooms?.filter((r) => r?.status === "AVAILABLE").length || 0,
      full: rooms?.filter((r) => r?.status === "FULL").length || 0,
      maintenance:
        rooms?.filter((r) => r?.status === "MAINTENANCE").length || 0,
    };
  };

  const handleViewBeds = (room) => {
    if (!room?.id) {
      return;
    }

    navigate(`/room/${room.id}/beds`);
  };

  const stats = getTotalStats();

  if (loading) {
    return (
      <div className="empty-state">
        <div className="spinner-border text-dark" />
        <p>Loading rooms...</p>
      </div>
    );
  }

  if (error && !filteredAndSortedRooms?.length) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">Rooms</span>
          <h1>{organizationName}</h1>
          <p>View and manage all rooms for this organization.</p>
        </div>

        <div className="count-badge">
          <span>Total Rooms:</span>
          <strong>{rooms?.length || 0}</strong>
        </div>
      </div>

      {/* Room Statistics */}
      <div className="row mb-4" style={{ marginBottom: "24px" }}>
        <div className="col-md-3 mb-3">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="card-subtitle text-muted mb-2">Total Rooms</p>
              <h3 className="card-title text-dark">{stats.total}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="card-subtitle text-muted mb-2">Available</p>
              <h3 className="card-title text-success">{stats.available}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="card-subtitle text-muted mb-2">Full</p>
              <h3 className="card-title text-warning">{stats.full}</h3>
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
      </div>

      {/* Search and Filter Section */}
      <div className="toolbar-row">
        <input
          type="search"
          className="form-control"
          placeholder="Search rooms by number or status..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          className="form-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={{ maxWidth: "150px" }}
        >
          <option value="floor">By Floor</option>
          <option value="number">By Number</option>
          <option value="capacity">By Capacity</option>
          <option value="rent">By Rent</option>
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
          onClick={() => dispatch(fetchRoomsByOrgId(orgId))}
        >
          Refresh
        </button>
      </div>

      {/* Rooms Table */}
      {loading && (
        <div className="empty-state">
          <div className="spinner-border text-primary" />
          <p>Loading rooms...</p>
        </div>
      )}

      {error && !filteredAndSortedRooms?.length && (
        <div className="alert alert-danger">{error}</div>
      )}

      {!loading && !filteredAndSortedRooms?.length && (
        <div className="empty-state">
          <p>No rooms found</p>
        </div>
      )}

      {!loading && filteredAndSortedRooms?.length > 0 && (
        <>
          <div className="d-flex justify-content-end align-items-center mb-3">
            <div className="d-flex align-items-center gap-2">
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
                disabled={currentPage === totalPages || totalPages === 0}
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
                  <th style={{ width: "6%" }}>#</th>
                  <th style={{ width: "12%" }}>Room No.</th>
                  <th style={{ width: "8%" }}>Floor</th>
                  <th style={{ width: "10%" }}>Capacity</th>
                  <th style={{ width: "12%" }}>Available</th>
                  <th style={{ width: "12%" }}>Base Rent</th>
                  <th style={{ width: "10%" }}>Status</th>
                  <th style={{ width: "14%" }}>Created</th>
                  <th style={{ width: "16%" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRooms.map((room, index) => (
                  <tr key={room?.id || index}>
                    <td className="text-muted small">
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </td>
                    <td className="fw-600">{room?.number || "-"}</td>
                    <td className="text-center">{room?.floorNumber || "-"}</td>
                    <td className="text-center">{room?.capacity || 0}</td>
                    <td>
                      <span
                        className={`badge ${
                          room?.availableCapacity === 0
                            ? "bg-danger"
                            : room?.availableCapacity < room?.capacity
                              ? "bg-warning"
                              : "bg-success"
                        }`}
                      >
                        {room?.availableCapacity || 0}/{room?.capacity || 0}
                      </span>
                    </td>
                    <td className="fw-600">₹ {room?.baseRent || 0}</td>
                    <td>
                      <span className={getStatusBadgeClass(room?.status)}>
                        {room?.status || "-"}
                      </span>
                    </td>
                    <td className="small text-muted">
                      {room?.createdAt
                        ? new Date(room.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "-"}
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-primary"
                        type="button"
                        onClick={() => handleViewBeds(room)}
                        disabled={!room?.id}
                      >
                        View Beds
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
  );
}

export default RoomsScreen;
