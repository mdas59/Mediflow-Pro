/**
 * COMPONENT: Products
 * Purpose: Provides a grid view of all available pharmaceutical products.
 * Data Source: 'productList' (Static array of objects).
 */

const Products = ({ setPage, productList }) => {
  return (
    <div className="container py-5 mt-4">
      <div className="text-center mb-5">
        <h2
          className="display-4 fw-bold"
          style={{ color: "var(--brand-orange)" }}
        >
          Our Portfolio
        </h2>
        <p className="text-muted">
          High-quality pharmaceutical solutions for a healthier world.
        </p>
        <hr
          className="mx-auto"
          style={{
            width: "60px",
            borderTop: "3px solid var(--brand-orange)",
          }}
        />
      </div>

      <div className="row g-4">
        {productList.map((product) => (
          <div key={product.id} className="col-md-4">
            <div className="card product-card h-100 shadow-sm border-0">
              {/* UI LOGIC: Icon Placeholder 
                  Instead of heavy image files, we use Bootstrap Icons 
                  to represent product types (capsules, droplets, etc.) */}
              <div
                className="card-img-top d-flex align-items-center justify-content-center bg-light"
                style={{ height: "180px" }}
              >
                <i
                  className={`bi ${product.icon}`}
                  style={{
                    fontSize: "4rem",
                    color: "var(--brand-orange)",
                  }}
                ></i>
              </div>
              <div className="card-body text-center">
                <span className="badge bg-secondary mb-2">{product.type}</span>
                <h5 className="card-title fw-bold">{product.name}</h5>
                <p className="card-text text-muted small">
                  {product.composition}
                </p>

                {/* NAVIGATION LOGIC: 
                    When clicked, we pass the unique 'id' to the setPage function. 
                    This tells App.jsx exactly which product to load next. */}
                <button
                  className="btn btn-outline-primary w-100 mt-2"
                  onClick={() => {
                    setPage({
                      main: "product_detail",
                      detailId: product.id,
                    });
                    window.scrollTo(0, 0); // Forces the page to the top immediately
                  }}
                >
                  View Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Products;
