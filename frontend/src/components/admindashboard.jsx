import React, { useState, useEffect } from "react";
import AdminEmployees from "./adminemployees";
import AdminInquiries from "./admininquiries";
import AdminEmployeeDetail from "./adminemployeedetail";
import AdminAddProduct from "./adminaddproduct";
import AdminRemarks from "./adminremarks";
/**
 * COMPONENT: AdminDashboard
 * Purpose: Acts as the main layout wrapper and state controller for all admin functionalities.
 * Architecture: Uses a "Tab" system to conditionally render sub-components.
 */

const AdminDashboard = ({ username, onLogout, refreshProducts }) => {
  // Tab State: Determines which view is currently visible
  const [activeTab, setActiveTab] = useState("employees");

  // Drill-down State: Stores the specific employee object when viewing "Employee Details"
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="d-flex min-vh-100 bg-light">
      {/* Sidebar */}
      <div
        className={`bg-dark text-white p-3 admin-sidebar shadow ${isCollapsed ? "collapsed" : ""}`}
      >
        <button
          className="btn btn-sm btn-outline-light border-0 mb-3 toggle-btn"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <i className={`bi ${isCollapsed ? "bi-list" : "bi-x-lg"}`}></i>
        </button>

        <div className="text-center py-4 border-bottom border-secondary mb-4">
          {!isCollapsed && (
            <>
              <h5 className="mb-0 fw-bold">ADMIN PANEL</h5>
              <small className="text-muted">Welcome, {username}</small>
            </>
          )}
          {isCollapsed && <i className="bi bi-shield-lock-fill fs-4"></i>}
        </div>

        <div className="nav nav-pills flex-column mb-auto">
          <button
            className={`nav-link text-white text-start mb-2 border-0 ${activeTab === "employees" ? "active" : "bg-transparent"}`}
            onClick={() => {
              setActiveTab("employees");
              setSelectedEmployee(null);
            }}
          >
            <i className="bi bi-people me-2"></i>
            {!isCollapsed && <span>Employees</span>}
          </button>
          <button
            className={`nav-link text-white text-start mb-2 ${activeTab === "remarks" ? "active" : "bg-transparent"}`}
            onClick={() => {
              setActiveTab("remarks");
              setSelectedEmployee(null);
            }}
          >
            <i className="bi bi-chat-left-text me-2"></i>
            {!isCollapsed && <span>Remarks</span>}
          </button>
          <button
            className={`nav-link text-white text-start mb-2 ${activeTab === "inquiries" ? "active" : "bg-transparent"}`}
            onClick={() => {
              setActiveTab("inquiries");
              setSelectedEmployee(null);
            }}
          >
            <i className="bi bi-envelope me-2"></i>
            {!isCollapsed && <span>Inquiries</span>}
          </button>
          <button
            className={`nav-link text-white text-start mb-2 ${activeTab === "add_product" ? "active" : "bg-transparent"}`}
            onClick={() => {
              setActiveTab("add_product");
              setSelectedEmployee(null);
            }}
          >
            <i className="bi bi-plus-square me-2"></i>
            {!isCollapsed && <span>Add Product</span>}
          </button>
        </div>

        <hr className="bg-secondary" />
        <button className="btn btn-outline-danger w-100" onClick={onLogout}>
          <i className="bi bi-box-arrow-right"></i> {!isCollapsed && "Logout"}
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-grow-1 overflow-auto" style={{ width: '90%' }}>
        {activeTab === "remarks" ? (
          <AdminRemarks />
        ) : activeTab === "employees" ? (
          selectedEmployee ? (
            <AdminEmployeeDetail
              employee={selectedEmployee}
              onBack={() => setSelectedEmployee(null)}
            />
          ) : (
            <AdminEmployees
              onSelectEmployee={(emp) => setSelectedEmployee(emp)}
            />
          )
        ) : activeTab === "add_product" ? (
          <AdminAddProduct refreshProducts={refreshProducts} />
        ) : (
          <AdminInquiries />
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
