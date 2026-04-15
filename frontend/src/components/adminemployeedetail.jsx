import React, { useState, useEffect } from "react";
import axios from "axios";


/**
 * COMPONENT: AdminEmployeeDetail
 * Purpose: Deep-dive view for a single employee's performance/data.
 * Prop: employee - The full user object passed down from AdminDashboard.
 */

const AdminEmployeeDetail = ({ employee, onBack }) => {
  const [doctors, setDoctors] = useState([]);
  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";


  const loadDoctors = async () => {
    try {
      const res = await axios.get(
        `${API_BASE}/admin/employee-doctors/${employee._id}`,
        { withCredentials: true },
      );
      setDoctors(res.data);
    } catch (err) {
      console.error("Error loading doctors:", err);
    }
  };

  /**
   * EFFECT: loadDoctors
   * Triggers whenever the 'employee' prop changes.
   * Fetches the specific "Doctor List" filtered by the employee's MongoDB _id.
   */

  useEffect(() => {
    if (employee?._id) {
      loadDoctors();
    }
  }, [employee]);

  const handleDeleteDoctor = async (id) => {
    if (
      window.confirm(
        `Are you sure you want to remove this doctor from ${employee.username}'s list?`,
      )
    ) {
      try {
        await axios.delete(`${API_BASE}/admin/delete-doctor/${id}`, {
          withCredentials: true,
        });
        loadDoctors(); // Refresh the list
      } catch (err) {
        console.error("Error deleting doctor:", err);
        alert("Failed to delete doctor record.");
      }
    }
  };

  return (
    <div className="p-4">
      <button
        className="btn btn-sm btn-outline-secondary mb-3 shadow-sm"
        onClick={onBack}
      >
        <i className="bi bi-arrow-left me-2"></i>Back to Employees
      </button>
     {/* render a list of registered doctors under the employee name*/}
      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 border-bottom d-flex align-items-center justify-content-between">
          <h4 className="mb-0 fw-bold" style={{ color: "#d94f2e" }}>
            <i className="bi bi-clipboard2-pulse me-2"></i>
            Doctor List: {employee.username}
          </h4>
          <span className="badge bg-primary rounded-pill">
            {doctors.length} Records
          </span>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th className="ps-4">Doctor Name</th>
                  <th>Contact</th>
                  <th>Address</th>
                  <th className="text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {doctors.length > 0 ? (
                  doctors.map((doc) => (
                    <tr key={doc._id}>
                      <td className="ps-4">
                        <div className="fw-bold text-dark">{doc.name}</div>
                      </td>
                      <td>
                        <i className="bi bi-telephone text-muted me-2"></i>
                        {doc.contact}
                      </td>
                      <td>
                        <i className="bi bi-geo-alt text-muted me-2"></i>
                        {doc.address}
                      </td>
                      <td className="text-center">
                        <button
                          className="btn btn-link text-danger p-0"
                          onClick={() => handleDeleteDoctor(doc._id)}
                          title="Delete Record"
                        >
                          <i className="bi bi-trash fs-5"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="text-center text-muted py-5">
                      <i className="bi bi-folder2-open d-block fs-1 mb-2"></i>
                      No doctors registered by this employee.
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

export default AdminEmployeeDetail;
