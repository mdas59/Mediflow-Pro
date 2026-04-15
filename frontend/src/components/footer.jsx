/**
 * COMPONENT: Footer
 * Purpose: Provides SEO-friendly links and contact info.
 * Note: Shares the same 'setPage' prop as the Navbar to maintain routing consistency.
 */

const Footer = ({ setPage }) => (
  <footer className="footer">
    <div className="container">
      <div className="row">
        {/* BRANDING SECTION: Uses the company tagline from the Hero section */}
        <div className="col-md-4 mb-4">
          <h5>Eternia Healthcare</h5>
          <p className="small">
            "A step towards eternal health."
            <br />
            In Mediflow you can trust.
          </p>
        </div>
        <div className="col-md-4 mb-4">
          <h5>Quick Links</h5>
          <ul className="list-unstyled">
            <li>
              <a
                href="#"
                className="text-decoration-none text-white-50"
                onClick={() => setPage({ main: "about" })}
              >
                About Us
              </a>
            </li>
            <li>
              <a
                href="#"
                className="text-decoration-none text-white-50"
                onClick={() => setPage({ main: "products" })}
              >
                Products
              </a>
            </li>
            <li>
              <a
                href="#"
                className="text-decoration-none text-white-50"
                onClick={() => setPage({ main: "career" })}
              >
                Careers
              </a>
            </li>
          </ul>
        </div>
        <div className="col-md-4 mb-4">
          <h5>Contact</h5>
          <ul className="list-unstyled text-white-50 small">
            <li>
              <i className="bi bi-geo-alt me-2"></i> 51/a, X.Y. Lane, Howrah-
              7111XX
            </li>
            <li>
              <i className="bi bi-envelope me-2"></i> mediflow@gmail.com
            </li>
            <li>
              <i className="bi bi-telephone me-2"></i> +91 987xx 784xx
            </li>
          </ul>
        </div>
      </div>
      <div className="border-top border-secondary pt-3 mt-3 text-center small">
        © 2026 Mediflow Pro. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
