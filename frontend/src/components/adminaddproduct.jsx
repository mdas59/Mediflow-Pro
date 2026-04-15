import React, { useState } from "react";
import axios from "axios";

const AdminAddProduct = ({ refreshProducts }) => {
  const iconMap = {
    Supplement: "bi-heart-pulse",
    Tablet: "bi-capsule-pill",
    Capsule: "bi-capsule",
    Syrup: "bi-cup-hot",
    Suspension: "bi-droplet",
    Drop: "bi-eyedropper",
    Gel: "bi-flask-florence",
    Cream: "bi-highlighter",
    Spray: "bi-magic",
  };

  const [form, setForm] = useState({
    name: "",
    type: "",
    composition: "",
    icon: "",
    features: ["", "", "", ""], // Minimum 4 empty strings
    uses: ["", ""], // Minimum 2 empty strings
  });
  const [file, setFile] = useState(null);

  const [loading,setLoading] = useState(false);
  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const handleTypeChange = (val) => {
    setForm({ ...form, type: val, icon: iconMap[val] || "" });
  };

  const updateArrayField = (index, value, field) => {
    const newArr = [...form[field]];
    newArr[index] = value;
    setForm({ ...form, [field]: newArr });
  };

  const addField = (field) => {
    if (form[field].length < 9) {
      setForm({ ...form, [field]: [...form[field], ""] });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validation: Check min counts and non-empty values
    const validFeatures = form.features.filter((f) => f.trim() !== "");
    const validUses = form.uses.filter((u) => u.trim() !== "");

    if (validFeatures.length < 4 || validUses.length < 2) {
      alert("Please provide at least 4 features and 2 uses.");
      return;
    }

    const data = new FormData();
    data.append("productImage", file);
    // Send form as a JSON string to be parsed by the server
    data.append(
      "details",
      JSON.stringify({
        ...form,
        features: validFeatures,
        uses: validUses,
      }),
    );
    try {
      const res = await axios.post(`${API_BASE}/admin/add-product`, data, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });
      alert(res.data.message);
      // trigger the merge refresh of productlist
      if (res.status == 201) {
        await refreshProducts();
        // Reset form
        setForm({
          name: "",
          type: "",
          composition: "",
          icon: "",
          features: ["", "", "", ""],
          uses: ["", ""],
        });
        setFile(null);
      }
    } catch (err) {
      alert(err.response?.data?.message || "Error uploading product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 bg-white rounded shadow-sm m-3">
      <h3 className="text-primary fw-bold mb-4">Add New Medical Product</h3>
      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label fw-bold">Product Name</label>
            <input
              type="text"
              className="form-control"
              required
              onChange={(e) =>
                setForm({ ...form, name: e.target.value.toUpperCase() })
              }
              placeholder="e.g. ETOFER-XT"
            />
          </div>

          <div className="col-md-6">
            <label className="form-label fw-bold">Type</label>
            <select
              className="form-select"
              required
              onChange={(e) => handleTypeChange(e.target.value)}
            >
              <option value="">Select Category...</option>
              {Object.keys(iconMap).map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label fw-bold">Icon (Auto-Selected)</label>
            <div className="input-group">
              <span className="input-group-text">
                <i className={`bi ${form.icon}`}></i>
              </span>
              <input
                type="text"
                className="form-control"
                value={form.icon}
                readOnly
              />
            </div>
          </div>

          <div className="col-md-6">
            <label className="form-label fw-bold">
              Product Image (JPG/PNG)
            </label>
            <input
              type="file"
              className="form-control"
              accept=".jpg,.jpeg,.png"
              required
              onChange={(e) => setFile(e.target.files[0])}
            />
          </div>

          <div className="col-12">
            <label className="form-label fw-bold">Composition</label>
            <textarea
              className="form-control"
              rows="2"
              required
              onChange={(e) =>
                setForm({ ...form, composition: e.target.value })
              }
            ></textarea>
          </div>

          <div className="col-md-6">
            <h6 className="fw-bold mt-3">Features (Min 4)</h6>
            {form.features.map((val, i) => (
              <input
                key={i}
                className="form-control mb-2"
                value={val}
                required
                onChange={(e) =>
                  updateArrayField(i, e.target.value, "features")
                }
              />
            ))}
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={() => addField("features")}
            >
              + Add Feature
            </button>
          </div>

          <div className="col-md-6">
            <h6 className="fw-bold mt-3">Uses (Min 2)</h6>
            {form.uses.map((val, i) => (
              <input
                key={i}
                className="form-control mb-2"
                value={val}
                required
                onChange={(e) => updateArrayField(i, e.target.value, "uses")}
              />
            ))}
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={() => addField("uses")}
            >
              + Add Use
            </button>
          </div>
        </div>
        <button
          type="submit"
          className="btn btn-primary w-100 mt-5 py-3 fw-bold"
        >
          UPLOAD TO DATABASE
        </button>
      </form>
    </div>
  );
};

export default AdminAddProduct;
