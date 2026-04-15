import React, { useState, useEffect } from "react";
import axios from "axios";

/**
 * COMPONENT: UserDashboard
 * Purpose: The primary interface for field employees (Medical Reps).
 * Features: Doctor management, Daily reporting, and Paginated activity history.
 */

const UserDashboard = ({ username, onLogout }) => {
  const [view, setView] = useState("dashboard"); // Controls sub-views (Forms vs. Activity)
  const [doctors, setDoctors] = useState([]);
  const [docForm, setDocForm] = useState({
    name: "",
    contact: "",
    address: "",
  });

  const [remarkForm, setRemarkForm] = useState({
    doctorName: "",
    address: "",
    review: "",
    gifts: "",
  });
  const [alert, setAlert] = useState(null);
  const [remarkAlert, setRemarkAlert] = useState(null);

  // Pagination States
  // We don't load all remarks at once to save bandwidth/memory.

  const [remarks, setRemarks] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingRemarks, setLoadingRemarks] = useState(false);

  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const navigate = (newView) => {
    setAlert(null);
    setRemarkAlert(null);
    setView(newView);
    // Reset pagination when moving to activity view
    if (newView === "activity") {
      setRemarks([]);
      setPage(1);
      setHasMore(true);
    }
  };

  useEffect(() => {
    if (view === "dashboard") fetchDoctors();
    if (view === "activity") {
      // Reset state when switching to activity view to ensure fresh data
      setRemarks([]);
      setPage(1);
      fetchRemarks(1, true);
    }
  }, [view]);

  // load all the doctors listed under the employee
  const fetchDoctors = async () => {
    try {
      const res = await axios.get(`${API_BASE}/appointments`, {
        withCredentials: true,
      });
      setDoctors(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  /**
   * LOGIC: Automatic Field Population
   * When a user selects a Doctor from the dropdown, we find that doctor's
   * specific address in our local 'doctors' state and auto-fill the form.
   */
  const handleDoctorSelection = (docName) => {
    const selectedDoc = doctors.find((d) => d.name === docName);
    setRemarkForm({
      ...remarkForm,
      doctorName: docName,
      address: selectedDoc ? selectedDoc.address : "", // Auto-fill address
    });
  };

  // load a limited remarks listed under the employee
  const fetchRemarks = async (pageNum, isRefresh = false) => {
    if (loadingRemarks) return;
    setLoadingRemarks(true);
    try {
      // Fetching with limit and page for pagination
      const res = await axios.get(`${API_BASE}/remarks`, {
        params: { page: pageNum, limit: 5 },
        withCredentials: true,
      });

      if (isRefresh) {
        // If we are refreshing after a post, replace the entire list
        setRemarks(res.data.remarks);
        setPage(1); // Reset page counter to 1
      } else {
        // MERGE LOGIC: We append new remarks to the existing array rather than replacing it
        setRemarks((prev) => [...prev, ...res.data.remarks]);
      }

      setHasMore(res.data.remarks.length === 5);
    } catch (err) {
      console.error("Error fetching remarks", err);
    } finally {
      setLoadingRemarks(false);
    }
  };

  // Trigger fetch when page increments
  useEffect(() => {
    if (page > 1) fetchRemarks();
  }, [page]);

  //add a new doctor to the list
  const handleAddDoc = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE}/appointments`, docForm, {
        withCredentials: true,
      });
      setAlert({ type: "success", text: "Doctor added!" });
      setDocForm({ name: "", contact: "", address: "" });
      fetchDoctors(); //refresh the page
    } catch (err) {
      setAlert({ type: "danger", text: "Error adding doctor" });
    }
  };

  //add a new remark to the list
  const handleAddRemark = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_BASE}/remarks`, remarkForm, {
        withCredentials: true,
      });

      if (res.status === 200 || res.status === 201) {
        setRemarkAlert({ type: "success", text: "Activity logged!" });
        setRemarkForm({ doctorName: "", address: "", review: "", gifts: "" });
        // Force a refresh of the remarks list so the user sees it immediately
        // Reset page to 1 to show the most recent entry at the top
        if (view === "activity") {
          fetchRemarks(1, true);
        }
      }
    } catch (err) {
      if (err.status == 400) {
        setRemarkAlert({
          type: "danger",
          text: "You have already submitted a remark for this doctor today.",
        });
      } else {
        setRemarkAlert({ type: "danger", text: err.message });
      }
    }
  };

  // handle the active style for the buttons
  const getActiveStyle = (currentView) => ({
    backgroundColor: view === currentView ? "white" : "transparent",
    color: view === currentView ? "black" : "white",
    fontWeight: view === currentView ? "bold" : "normal",
    borderRight: view === currentView ? "4px solid #0d6efd" : "none",
    borderBottom: "1px solid rgba(255,255,255,0.1)",
  });

  return (
    <div style={{ background: "#f4f7f6", minHeight: "100vh" }}>
      <nav className="navbar navbar-dark bg-dark px-4 shadow">
        <span className="navbar-brand fw-bold">Mediflow | {username}</span>
        <button className="btn btn-outline-danger btn-sm" onClick={onLogout}>
          Logout
        </button>
      </nav>

      <div className="container-fluid py-4">
        <div className="row">
          <div className="col-md-3">
            <div className="list-group shadow-sm bg-dark rounded">
              <button
                className="list-group-item list-group-item-action py-3 border-0"
                style={getActiveStyle("dashboard")}
                onClick={() => navigate("dashboard")}
              >
                Doctors List
              </button>
              <button
                className="list-group-item list-group-item-action py-3 border-0"
                style={getActiveStyle("appointments")}
                onClick={() => navigate("appointments")}
              >
                Add Doctor
              </button>
              <button
                className="list-group-item list-group-item-action py-3 border-0"
                style={getActiveStyle("remarks")}
                onClick={() => navigate("remarks")}
              >
                Log Activity
              </button>
              <button
                className="list-group-item list-group-item-action py-3 border-0"
                style={getActiveStyle("activity")}
                onClick={() => navigate("activity")}
              >
                View My Activity
              </button>
            </div>
          </div>

          <div className="col-md-9">
            {/* DOCTORS LIST VIEW */}
            {view === "dashboard" && (
              <div className="card shadow-sm p-4">
                <h5>My Doctors</h5>
                <table className="table mt-3">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Contact</th>
                      <th>Address</th>
                    </tr>
                  </thead>
                  <tbody>
                    {doctors.map((d) => (
                      <tr key={d._id}>
                        <td>{d.name}</td>
                        <td>{d.contact}</td>
                        <td>{d.address}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* ACTIVITY LOG VIEW (PAGINATED) */}
            {view === "activity" && (
              <div className="card shadow-sm p-4">
                <h5>Recent Activity</h5>
                <div className="list-group list-group-flush mt-3">
                  {remarks.map((r, index) => (
                    <div key={index} className="list-group-item py-3">
                      <div className="d-flex justify-content-between">
                        <h6 className="mb-1 fw-bold">{r.doctorName}</h6>
                        <small className="text-muted">
                          {new Date(r.createdAt).toLocaleDateString()}
                        </small>
                      </div>
                      <p className="mb-1 text-secondary">{r.review}</p>
                      <small className="text-primary">
                        Gifts/Samples: {r.gifts || "None"}
                      </small>
                    </div>
                  ))}
                </div>
                {hasMore && (
                  <button
                    className="btn btn-outline-primary mt-4 w-100"
                    onClick={() => setPage((prev) => prev + 1)}
                    disabled={loadingRemarks}
                  >
                    {loadingRemarks ? "Loading..." : "Load More Activity"}
                  </button>
                )}
                {!hasMore && remarks.length > 0 && (
                  <p className="text-center mt-4 text-muted">
                    No more activity to show.
                  </p>
                )}
              </div>
            )}

            {/* ADD DOCTOR VIEW */}
            {view === "appointments" && (
              <div className="card shadow-sm p-4">
                <h5>Add Doctor</h5>
                {alert && (
                  <div className={`alert alert-${alert.type}`}>
                    {alert.text}
                  </div>
                )}
                <form onSubmit={handleAddDoc}>
                  <input
                    className="form-control mb-2"
                    placeholder="Doctor Name"
                    required
                    value={docForm.name}
                    onChange={(e) =>
                      setDocForm({ ...docForm, name: e.target.value })
                    }
                  />
                  <input
                    className="form-control mb-2"
                    placeholder="Contact"
                    required
                    value={docForm.contact}
                    onChange={(e) =>
                      setDocForm({ ...docForm, contact: e.target.value })
                    }
                  />
                  <input
                    className="form-control mb-3"
                    placeholder="Address"
                    required
                    value={docForm.address}
                    onChange={(e) =>
                      setDocForm({ ...docForm, address: e.target.value })
                    }
                  />
                  <button className="btn btn-primary w-100">Save</button>
                </form>
              </div>
            )}

            {/* LOG REMARK VIEW */}
            {view === "remarks" && (
              <div className="card shadow-sm p-4">
                <h5>Log Daily Remark</h5>
                {remarkAlert && (
                  <div className={`alert alert-${remarkAlert.type}`}>
                    {remarkAlert.text}
                  </div>
                )}
                <form onSubmit={handleAddRemark}>
                  <select
                    className="form-select mb-2"
                    required
                    value={remarkForm.doctorName}
                    onChange={(e) => {
                      handleDoctorSelection(e.target.value);
                    }}
                  >
                    <option value="">Select Doctor</option>
                    {doctors.map((d) => (
                      <option key={d._id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  <input
                    className="form-control mb-2"
                    value={remarkForm.address}
                    readOnly
                    style={{ background: "#e9ecef" }}
                  />
                  <textarea
                    className="form-control mb-2"
                    placeholder="Review"
                    required
                    value={remarkForm.review}
                    onChange={(e) =>
                      setRemarkForm({ ...remarkForm, review: e.target.value })
                    }
                  />
                  <input
                    className="form-control mb-3"
                    placeholder="Gifts"
                    value={remarkForm.gifts}
                    onChange={(e) =>
                      setRemarkForm({ ...remarkForm, gifts: e.target.value })
                    }
                  />
                  <button className="btn btn-success w-100">Submit</button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
