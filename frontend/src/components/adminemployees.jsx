import React, { useState, useEffect } from "react";
import axios from "axios";


/**
 * COMPONENT: AdminEmployees
 * Purpose: Lists all registered employees and provides hooks for deletion or detailed viewing.
 * Prop: onSelectEmployee - Callback function to set the 'selectedEmployee' in the parent dashboard.
 */

const AdminEmployees = ({ onSelectEmployee }) => {
  const [employees, setEmployees] = useState([]);

  
  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const fetchEmployees = async () => {
    try {
      const res = await axios.get(`${API_BASE}/admin/employees`, {
        withCredentials: true,
      });
      setEmployees(res.data);
    } catch (err) {
      console.error("Error fetching employees:", err);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleDeleteEmployee = async (e, userId, username) => {

    /**
     * LOGIC: e.stopPropagation()
     * Why: The delete button is INSIDE a clickable card. 
     * Without this, clicking "Delete" would also trigger "onSelectEmployee", 
     * causing the app to navigate to the detail page while trying to delete.
     */
    e.stopPropagation(); // Prevents the card click (onSelectEmployee) from firing
    if (
      window.confirm(
        `PERMANENT ACTION: Delete ${username}? This will remove all their doctors and remarks.`,
      )
    ) {
      try {
        await axios.delete(`${API_BASE}/admin/delete-employee/${userId}`, {
          withCredentials: true,
        });
        fetchEmployees(); // Refresh list after deletion
      } catch (err) {
        console.error("Delete error:", err);
        alert("Error deleting employee. Please check your admin permissions.");
      }
    }
  };

  return (
    <div className="p-4">
      <h4
        className="mb-4 fw-bold"
        style={{ color: "#d94f2e" }} 
      >
        Registered Employees
      </h4>
      {/* show a list of registered employees */}
      <div className="list-group shadow-sm">
        {employees.length > 0 ? (
          employees.map((emp) => (

            // lead to a list of regisyered doctors under the employee name
            <div
              key={emp._id}
              className="list-group-item list-group-item-action d-flex justify-content-between align-items-center py-3 border-start-0 border-end-0 border-top-0"
              style={{ cursor: "pointer" }}
              onClick={() => onSelectEmployee(emp)}
            >
              <div className="d-flex align-items-center">
                <div
                  className="bg-light rounded-circle p-2 me-3 d-flex align-items-center justify-content-center"
                  style={{ width: "45px", height: "45px" }}
                >
                  <i className="bi bi-person-circle text-primary fs-4"></i>
                </div>
                <div>
                  <h6 className="mb-0 fw-bold">{emp.username}</h6>
                  <small className="text-muted">{emp.email}</small>
                </div>
              </div>
              <div className="d-flex gap-3 align-items-center">
                <span className="btn btn-sm btn-outline-primary rounded-pill px-3">
                  View Doctors
                </span>
                {/* delete an employee */}
                <button
                  className="btn btn-sm btn-outline-danger rounded-circle p-2 d-flex align-items-center justify-content-center"
                  style={{ width: "32px", height: "32px" }}
                  onClick={(e) =>
                    handleDeleteEmployee(e, emp._id, emp.username)
                  }
                  title="Delete Employee"
                >
                  <i className="bi bi-trash"></i>
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="p-5 text-center bg-white rounded">
            <i className="bi bi-people text-muted fs-1 mb-2"></i>
            <p className="text-muted mb-0">
              No employees registered in the system.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminEmployees;
