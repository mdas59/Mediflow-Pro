import React, { useState, useEffect } from "react";
import axios from "axios";


/**
 * COMPONENT: AdminInquiries
 * Purpose: Read and manage messages from the public 'Contact' form.
 * Interaction: Fetches data from the 'messages' collection in MongoDB.
 */

const AdminInquiries = () => {
  const [msgs, setMsgs] = useState([]);

  // Loading State: Provides visual feedback during the API call
  const [loading, setLoading] = useState(false);

  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const loadInquiries = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/admin/inquiries`, {
        withCredentials: true,
      });
      setMsgs(res.data);
    } catch (err) {
      console.error("Error loading inquiries", err);
    } finally {
      setLoading(false);
    }
  };

   /**
   * EFFECT: loadInquiries
   * Triggers whenever the 'employee' prop changes.
   * Fetches all the "Inquiries" from the MONGODB.
   */
  useEffect(() => {
    loadInquiries();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this inquiry?")) {
      try {
        await axios.delete(`${API_BASE}/admin/inquiries/${id}`, {
          withCredentials: true,
        });
        loadInquiries(); // Refresh the list
      } catch (err) {
        alert("Failed to delete inquiry");
        console.error(err);
      }
    }
  };

  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="text-primary fw-bold">
          <i className="bi bi-envelope-paper me-2"></i>
          Customer Inquiries
        </h3>
        <span className="badge bg-secondary rounded-pill px-3 py-2">
          {msgs.length} Total Messages
        </span>
      </div>
     {/* list of total inquiries */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : (
        <div className="row">
          {msgs.length > 0 ? (
            msgs.map((m) => (
              <div className="col-12 mb-3" key={m._id}>
                <div className="card border-0 shadow-sm position-relative inquiry-card">
                  {/* Delete Button / Trash Icon */}
                  <button
                    className="btn btn-link text-danger position-absolute top-0 end-0 m-2 p-1"
                    onClick={() => handleDelete(m._id)}
                    title="Delete Inquiry"
                  >
                    <i className="bi bi-trash3-fill fs-5"></i>
                  </button>

                  <div className="card-body">
                    <div className="d-flex justify-content-between pe-5 mb-2">
                      <h5 className="text-primary fw-bold mb-0">
                        {m.subject || "No Subject"}
                      </h5>
                      <small className="text-muted">
                        <i className="bi bi-clock me-1"></i>
                        {new Date(m.createdAt).toLocaleString()}
                      </small>
                    </div>

                    <div className="mb-3">
                      <p className="mb-1 text-secondary small">
                        <strong>From:</strong> {m.name}
                        <span className="mx-2">|</span>
                        <strong>Email:</strong>{" "}
                        <a
                          href={`mailto:${m.email}`}
                          className="text-decoration-none"
                        >
                          {m.email}
                        </a>
                      </p>
                    </div>

                    <hr className="my-2 opacity-25" />

                    <div className="p-3 bg-light rounded mt-3">
                      <p
                        className="text-dark mb-0"
                        style={{
                          whiteSpace: "pre-wrap",
                          fontSize: "0.95rem",
                          lineHeight: "1.6",
                        }}
                      >
                        {m.message}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-5">
              <div className="mb-3">
                <i
                  className="bi bi-envelope-open text-muted"
                  style={{ fontSize: "4rem" }}
                ></i>
              </div>
              <h5 className="text-muted">Your inbox is empty.</h5>
              <p className="text-secondary small">
                When customers contact you, their messages will appear here.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminInquiries;
