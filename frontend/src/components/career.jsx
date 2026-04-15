import React, { useState } from "react";
import axios from "axios";

/**
 * COMPONENT: Career
 * Purpose: Unified entry point for employees. Handles Login and Registration.
 * Flow: 
 * 1. User submits credentials.
 * 2. Server validates 'accesstoken' (for registration).
 * 3. Server sends back 'HttpOnly' cookie + user metadata (username/role).
 */
const Career = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    accesstoken: "", // Required only for registration to prevent public signups
  });
  const [alert, setAlert] = useState(null);
  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // register/login form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = isLogin ? `${API_BASE}/login` : `${API_BASE}/register`;

      // LOGIC: withCredentials is mandatory for cross-origin cookie storage
      const res = await axios.post(url, formData, {
        withCredentials: true,
      });
      setAlert({ type: "success", text: res.data.message });

      if (isLogin) {
        // PASS THE ENTIRE res.data (which includes the role)
        // SUCCESS: res.data contains { username, role, message }
        // We lift this state up to App.jsx to unlock the Dashboard views

        setTimeout(() => onLoginSuccess(res.data), 1000);
      } else {
        setIsLogin(true); // Flip to login UI after successful registration
      }
    } catch (err) {
      // Error handling
      setAlert({
        type: "danger",
        text: err.response?.data?.message || "Error occurred",
      });
    }
  };
  return (
    <div className="container py-5">
      <div className="card shadow mx-auto" style={{ maxWidth: "450px" }}>
        <div className="card-header bg-primary text-white text-center">
          <h4>{isLogin ? "User Login" : "Register Account"}</h4>
        </div>
        <div className="card-body">
          {alert && (
            <div className={`alert alert-${alert.type}`}>{alert.text}</div>
          )}
          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div>
                <div className="mb-3">
                  <label>Username</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                  />
                </div>
                <div className="mb-3">
                  <label>Access Token</label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    onChange={(e) =>
                      setFormData({ ...formData, accesstoken: e.target.value })
                    }
                  />
                </div>
              </div>
            )}
            <div className="mb-3">
              <label>Email</label>
              <input
                type="email"
                className="form-control"
                required
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
            </div>
            <div className="mb-3">
              <label>Password</label>
              <input
                type="password"
                className="form-control"
                required
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
              />
            </div>

            <button className="btn btn-primary w-100 mb-3">
              {isLogin ? "Login" : "Register"}
            </button>
          </form>
          <div className="text-center">
            <button
              className="btn btn-link"
              onClick={() => setIsLogin(!isLogin)}
            >
              {isLogin ? "Need an account? Register" : "Have an account? Login"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Career;
