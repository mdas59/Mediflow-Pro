import React, { useEffect } from "react";

/**
 * COMPONENT: ProductDetail
 * Purpose: Displays comprehensive medical information for a specific product.
 * Prop: detailId - The unique string ID used to filter the productList.
 */

const ProductDetail = ({ detailId, setPage, productList }) => {
  // FIND LOGIC: Locates the specific product object from the master list
  const product = productList.find((p) => String(p.id) === String(detailId));

  useEffect(() => {
    // Safety check for Bootstrap Global
    const bootstrapObj = window.bootstrap;
    if (product && bootstrapObj) {
      const carouselEl = document.querySelector("#productInfoCarousel");
      if (carouselEl) {
        try {
          new bootstrapObj.Carousel(carouselEl, {
            interval: 3000,
            ride: "carousel",
          });
        } catch (err) {
          console.error("Bootstrap Carousel Init Failed:", err);
        }
      }
    }
  }, [product]);

  // ERROR HANDLING:
  // If a user refreshes the page or navigates to an invalid ID,
  // we return a fallback UI to prevent the app from crashing.

  if (!product) {
    return (
      <div className="container py-5 mt-5 text-center">
        <div className="alert alert-warning shadow-sm">
          <i className="bi bi-exclamation-triangle-fill display-4 d-block mb-3"></i>
          <h3>Product Not Found</h3>
          <p>
            The requested product ID <strong>"{detailId}"</strong> is missing
            from our catalog.
          </p>
          {/*  Inside ProductDetail.js */}
          <button
            className="btn btn-outline-primary mb-4"
            onClick={() => {
              setPage({ main: "products" });
              window.scrollTo(0, 0); // Forces the page to the top immediately
            }}
          >
            <i className="bi bi-arrow-left me-2"></i>
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5 mt-5">
      <button
        className="btn btn-outline-primary mb-4 border-2 fw-bold"
        onClick={() => setPage({ main: "products" })}
      >
        <i className="bi bi-arrow-left me-2"></i>Back to Products
      </button>

      <div className="card shadow-lg border-0 overflow-hidden rounded-4">
        <div className="row g-0">
          <div className="col-md-5 bg-light d-flex align-items-center justify-content-center p-4">
            <img
              src={product.imgUrl}
              className="img-fluid rounded shadow-sm"
              alt={product.name}
              style={{ maxHeight: "400px", objectFit: "contain" }}
              onError={(e) => {
                e.target.src =
                  "https://via.placeholder.com/400?text=Product+Image";
              }}
            />
          </div>

          <div className="col-md-7 p-4 p-lg-5">
            <div className="badge bg-primary-subtle text-primary border border-primary-subtle mb-2 px-3">
              Pharmaceutical Grade
            </div>
            <h2 className="display-6 fw-bold text-primary mb-2">
              {product.name}
            </h2>
            <p className="lead text-muted mb-4">
              <strong>Composition:</strong> {product.composition}
            </p>

            {/* DATA MAPPING:
              We map over the 'features' and 'uses' arrays from the data object. 
              This makes adding a new bullet point as easy as adding a string to the array. */}

            <div
              id="productInfoCarousel"
              className="carousel slide bg-white border p-4 rounded-4 shadow-sm"
            >
              <div className="carousel-inner">
                <div className="carousel-item active">
                  <h5 className="fw-bold text-primary mb-3">
                    <i className="bi bi-star-fill me-2"></i>Key Features
                  </h5>
                  <ul className="list-unstyled">
                    {product.features.map((f, i) => (
                      <li key={i} className="mb-2">
                        <i className="bi bi-check-circle-fill text-success me-2"></i>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="carousel-item">
                  <h5 className="fw-bold text-primary mb-3">
                    <i className="bi bi-shield-plus me-2"></i>Recommended Uses
                  </h5>
                  <ul className="list-unstyled">
                    {product.uses.map((u, i) => (
                      <li key={i} className="mb-2">
                        <i className="bi bi-info-circle-fill text-info me-2"></i>
                        {u}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="d-flex justify-content-end mt-3">
                <button
                  className="btn btn-sm btn-outline-secondary me-2"
                  type="button"
                  data-bs-target="#productInfoCarousel"
                  data-bs-slide="prev"
                >
                  <i className="bi bi-chevron-left"></i>
                </button>
                <button
                  className="btn btn-sm btn-outline-secondary"
                  type="button"
                  data-bs-target="#productInfoCarousel"
                  data-bs-slide="next"
                >
                  <i className="bi bi-chevron-right"></i>
                </button>
              </div>
            </div>

            <button
              className="btn btn-primary btn-lg w-100 mt-4 shadow-sm fw-bold"
              onClick={() => {
                setPage({ main: "contact" });
                window.scrollTo(0, 0); // Forces the page to the top immediately
              }}
            >
              Enquire for Wholesale
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
