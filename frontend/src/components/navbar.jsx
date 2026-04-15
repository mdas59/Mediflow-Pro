import React, { useState, useEffect } from "react";

/**
 * COMPONENT: Navbar
 * Purpose: Handles site-wide navigation and mobile menu toggling.
 * Logic: Uses 'productList' array to dynamically generate the Products dropdown.
 */

const Navbar = ({ setPage, currentPage, productList }) => {
  const sortedProducts = [...productList].sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const [activeSection, setActiveSection] = useState("hero");
  const currentView = currentPage?.main || "home";

  // Mobile Menu State: Controls the Bootstrap collapse functionality
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (currentView !== "home") return;

    const observerOptions = {
      root: null,
      threshold: 0.2, // Trigger when 20% of the section is visible
    };

    const observerCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(
      observerCallback,
      observerOptions,
    );

    ["hero", "about"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [currentView]);

  // HELPER FUNCTION: Handles both internal and external navigation

  /**
   * NAVIGATION LOGIC: setPage
   * Instead of traditional <a> tags, we use a custom 'setPage' function
   * passed from App.jsx to handle "Single Page Application" (SPA) routing.
   */

  const handleNavClick = (pageName, id = null) => {
    setPage({ main: pageName, detailId: id });
    setIsOpen(false); // Auto-close mobile menu on selection
  };

  const handleAboutClick = (e) => {
    e.preventDefault();
    setActiveSection("about"); // <--- FORCE THE STATE IMMEDIATELY

    if (currentView === "home") {
      const element = document.getElementById("about");
      element?.scrollIntoView({ behavior: "smooth" });
    } else {
      handleNavClick("home");
      const checkAndScroll = setInterval(() => {
        const element = document.getElementById("about");
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
          clearInterval(checkAndScroll);
        }
      }, 50);
      setTimeout(() => clearInterval(checkAndScroll), 2000);
    }
  };

  return (
    <nav className="navbar navbar-expand-lg sticky-top bg-white shadow-sm">
      <div className="container">
        {/* LOGO: Always takes you back to top of home */}
        <a
          className="navbar-brand d-flex align-items-center"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick("home");
            window.scrollTo(0, 0);
          }}
        >
          <img src="/src/assets/logo.png" alt="Logo" />
          <span
            className="ms-2"
            style={{ color: "#0d6efd", fontWeight: "bold" }}
          >
            Mediflow Pro
          </span>
        </a>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-center">
            <li className="nav-item">
              <a
                className={`nav-link ${currentView === "home" && activeSection === "hero" ? "active" : ""}`}
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveSection("hero"); // <--- FORCE THE STATE IMMEDIATELY
                  handleNavClick("home");
                  window.scrollTo(0, 0);
                }}
              >
                Home
              </a>
            </li>

            <li className="nav-item">
              <a
                href="#about"
                onClick={handleAboutClick}
                className={`nav-link ${currentView === "home" && activeSection === "about" ? "active" : ""}`}
              >
                About Us
              </a>
            </li>
            <li className="nav-item dropdown">
              <a
                // FIXED: Using optional chaining here to prevent "undefined" crash

                className={`nav-link dropdown-toggle ${currentView === "products" || currentPage?.main === "product_detail" ? "active" : ""}`}
                href="#"
                id="navbarDropdown"
                role="button"
                data-bs-toggle="dropdown"
              >
                Products
              </a>

              <ul className="dropdown-menu shadow border-0 mt-2">
                <li>
                  <a
                    className="dropdown-item fw-bold text-primary"
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick("products");
                    }}
                  >
                    View All Products
                  </a>
                </li>

                <li>
                  <hr className="dropdown-divider" />
                </li>

                {sortedProducts.map((product) => (
                  <li key={product.id}>
                    <a
                      className="dropdown-item d-flex align-items-center py-2"
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick("product_detail", product.id);
                      }}
                    >
                      <i className={`bi ${product.icon} me-2 text-primary`}></i>

                      <span>{product.name}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </li>

            <li className="nav-item">
              <a
                className={`nav-link ${currentView === "contact" ? "active" : ""}`}
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick("contact");
                }}
              >
                Contact Us
              </a>
            </li>

            <li className="nav-item">
              <button
                className="btn btn-primary ms-lg-3"
                onClick={() => handleNavClick("career")}
              >
                Career / Login
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
