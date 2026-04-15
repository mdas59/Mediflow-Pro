import React, { useState, useEffect } from "react";
import axios from "axios";

/**
 * COMPONENT: AdminRemarks
 * Purpose: Displays "Sticky Note" style daily logs from all employees.
 * Functionality: Supports text-based search by area.
 */

const AdminRemarks = () => {
  const [remarks, setRemarks] = useState([]);

  // UI State: Stores a single remark object when the admin clicks "Show More"
  const [loading, setLoading] = useState(false);
  const [selectedRemark, setSelectedRemark] = useState(null);

  // Filter States
  const [filters, setFilters] = useState({
    area: "",
    doctorName: "",
    employeeName: "",
    date: "",
  });

  // Metadata for dropdowns
  const [metadata, setMetadata] = useState({
    areas: [],
    doctorNames: [],
    employeeNames: [],
  });

  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const today = new Date().toISOString().split("T")[0];

  /**
   * EFFECT: fetchMetadata
   * Runs on mount and tab change. Populates dropdowns so admin can filter
   * specifically by existing data points.
   */

  useEffect(() => {
    const fetchMetadata = async () => {
      // Metadata State: Stores unique names/areas from the DB to populate filter dropdowns
      try {
        const res = await axios.get(`${API_BASE}/admin/filters-metadata`, {
          withCredentials: true,
        });
        setMetadata(res.data);
      } catch (err) {
        console.error("Error fetching metadata:", err);
      }
    };
    fetchMetadata();
    fetchRemarks(); // Initial load
  }, []);

  /**
   * EFFECT: fetchRemarks
   * Triggers whenever the 'employee' prop changes.
   * Fetches all the "Remarks" from the MONGODB.
   */
  const fetchRemarks = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/admin/remarks`, {
        params: filters, // Sends all filters to the backend
        withCredentials: true,
      });
      setRemarks(res.data);
    } catch (err) {
      console.error("Error fetching remarks:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  /**
   * UI LOGIC: Overlays
   * When 'selectedRemark' is NOT null, a full-screen overlay (Portal-style)
   * renders to show the complete review text.
   */

  return (
    <div
      className="p-4"
      style={{ backgroundColor: "#f8f9fa", minHeight: "100vh" }}
    >
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold" style={{ color: "#d94f2e" }}>
          <i className="bi bi-journal-text me-2"></i>Field Activity Logs
        </h3>
      </div>

      {/* Advanced Filter Bar */}
      <div
        className="card border-0 shadow-sm p-3 mb-4"
        style={{ backgroundColor: "#fff5f2" }}
      >
        <div className="row g-2 align-items-end">
          <div className="col-md-2">
            <label className="small fw-bold text-muted">Area</label>
            <select
              name="area"
              className="form-select shadow-sm"
              value={filters.area}
              onChange={handleFilterChange}
            >
              <option value="">All Areas</option>
              {metadata.areas.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <label className="small fw-bold text-muted">Doctor</label>
            <select
              name="doctorName"
              className="form-select shadow-sm"
              value={filters.doctorName}
              onChange={handleFilterChange}
            >
              <option value="">All Doctors</option>
              {metadata.doctorNames.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <label className="small fw-bold text-muted">Employee</label>
            <select
              name="employeeName"
              className="form-select shadow-sm"
              value={filters.employeeName}
              onChange={handleFilterChange}
            >
              <option value="">All Employees</option>
              {metadata.employeeNames.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <label className="small fw-bold text-muted">Date</label>
            <input
              type="date"
              name="date"
              className="form-control shadow-sm"
              max={today}
              value={filters.date}
              onChange={handleFilterChange}
            />
          </div>
          <div className="col-md-2">
            <button
              className="btn btn-primary w-100 shadow-sm"
              onClick={fetchRemarks}
            >
              <i className="bi bi-funnel me-1"></i> Filter
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Sticky Notes */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : (
        <div className="row g-4">
          {remarks.length > 0 ? (
            remarks.map((r) => (
              <div key={r._id} className="col-md-4 col-lg-3">
                <div
                  className="card h-100 border-0 shadow-sm note-card"
                  style={{ borderLeft: "5px solid #d94f2e", cursor: "pointer" }}
                  onClick={() => setSelectedRemark(r)}
                >
                  <div className="card-body">
                    <div className="d-flex justify-content-between mb-2">
                      <span className="badge bg-light text-dark border">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </span>
                      <small className="text-muted">{r.address}</small>
                    </div>
                    <h6 className="fw-bold mb-1 text-truncate">
                      {r.doctorName}
                    </h6>
                    <p className="small text-secondary mb-3">
                      By: {r.userId?.username}
                    </p>
                    <p
                      className="card-text text-muted small mb-0"
                      style={{
                        display: "-webkit-box",
                        WebkitLineClamp: "3",
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {r.review}
                    </p>
                  </div>
                  <div className="card-footer bg-transparent border-0 text-end">
                    <span className="text-primary small fw-bold">
                      Read More →
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-12 text-center py-5">
              <i className="bi bi-inbox display-1 text-muted"></i>
              <p className="mt-3 text-muted">
                No activities found matching these filters.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Detailed View Overlay (The Expansion Logic) */}
      {selectedRemark && (
        <div
          className="note-overlay d-flex align-items-center justify-content-center p-3"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.7)",
            zIndex: 2000,
          }}
        >
          <div
            className="card shadow-lg border-0 w-100"
            style={{ maxWidth: "600px" }}
          >
            <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
              <h5 className="mb-0 fw-bold">Full Activity Report</h5>
              <button
                className="btn-close"
                onClick={() => setSelectedRemark(null)}
              ></button>
            </div>
            <div className="card-body p-4">
              <div className="row mb-4">
                <div className="col-6">
                  <label className="small text-muted d-block">Doctor</label>
                  <span className="fw-bold">{selectedRemark.doctorName}</span>
                </div>
                <div className="col-6 text-end">
                  <label className="small text-muted d-block">Area</label>
                  <span>{selectedRemark.address}</span>
                </div>
              </div>
              <div className="bg-light p-3 rounded border mb-4">
                <label className="small text-muted d-block mb-1">
                  Observation/Review
                </label>
                <p className="mb-0">{selectedRemark.review}</p>
              </div>
              {selectedRemark.gifts && (
                <div className="mb-4">
                  <label className="small text-muted d-block mb-1">
                    Promotional Items/Gifts
                  </label>
                  <span className="badge bg-success-subtle text-success p-2">
                    {selectedRemark.gifts}
                  </span>
                </div>
              )}
              <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                <small className="text-muted">
                  Reported by:{" "}
                  <strong>{selectedRemark.userId?.username}</strong>
                </small>
                <small className="text-muted">
                  {new Date(selectedRemark.createdAt).toLocaleString()}
                </small>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRemarks;
