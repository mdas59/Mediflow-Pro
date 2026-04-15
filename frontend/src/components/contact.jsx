import React, { useState } from "react";
import axios from "axios";
import emailjs from "@emailjs/browser";

/**
 * COMPONENT: Contact
 * Purpose: Lead generation form.
 * Complex Logic: Double-Dispatch (Saves to DB AND sends Email notification).
 */


const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState(null);

  //  Define the missing variable
  const [isSubmitting, setIsSubmitting] = useState(false);  

  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevents duplicate submissions by disabling the button
    setIsSubmitting(true); // Start loading

    try {
      // 1. Save to Backend
      // Internal Record Keeping
      // We post to our own MongoDB so the Admin can see inquiries in the dashboard.
      await axios.post(`${import.meta.env.VITE_API_URL}/contact`, formData);

      // 2. Send via EmailJS
      // Real-time Notification
      // We use EmailJS to notify the business owner immediately without 
      // needing a complex backend mail server (SMTP).

      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        { ...formData, to_email: "mdas.official59@gmail.com" },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
      );

      setStatus({ type: "success", msg: "Inquiry sent successfully!" });
      setFormData({ name: "", email: "", subject: "", message: "" }); // Clear form
    } catch (err) {
      setStatus({ type: "danger", msg: "Error processing request." });
    } finally {
      setIsSubmitting(false); // Stop loading regardless of success or error
    }
  };

  return (
    <section className="py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          {status && (
            <div
              className={`alert alert-${status.type} alert-dismissible fade show`}
              role="alert"
            >
              {status.msg}
              <button
                type="button"
                className="btn-close"
                onClick={() => setStatus(null)}
              ></button>
            </div>
          )}
          <div className="card shadow-sm border-0">
            <div className="card-body p-5">
              <h2
                className="text-center fw-bold mb-4"
                style={{ color: "var(--primary-blue)" }}
              >
                Get in Touch
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Name</label>

                    <input
                      type="text"
                      className="form-control"
                      placeholder="Your Full Name"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">Email</label>

                    <input
                      type="email"
                      className="form-control"
                      placeholder="name@example.com"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Subject</label>

                  <input
                    type="text"
                    className="form-control"
                    placeholder="Inquiry subject"
                    value={formData.subject}
                    onChange={(e) =>
                      setFormData({ ...formData, subject: e.target.value })
                    }
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Message</label>

                  <textarea
                    className="form-control"
                    rows="5"
                    placeholder="How can we help you?"
                    required
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                  ></textarea>
                </div>
                <div className="d-grid">
                  <button
                    type="submit"
                    className="btn btn-primary-custom btn-lg"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        Sending...
                      </>
                    ) : (
                      "Send Message"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
