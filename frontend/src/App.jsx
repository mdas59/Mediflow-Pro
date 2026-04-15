import React, { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "./components/navbar";
import Hero from "./components/hero";
import About from "./components/about";
import Contact from "./components/contact";
import Career from "./components/career";
import Footer from "./components/footer";
import ProductDetail from "./components/productdetail";
import Products from "./components/products";
import StaticProductList from "./assets/productlist";
import UserDashboard from "./components/userdashboard";
import AdminDashboard from "./components/admindashboard";
import "./style.css";

function App() {
  const [page, setPage] = useState({ main: "home", detailId: null });
  const [user, setUser] = useState(null);
  const [allProducts, setAllProducts] = useState(StaticProductList);
  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // Function to fetch and merge products
  const refreshProducts = async () => {
    try {
      const res = await axios.get(`${API_BASE}/products`);
      // Merge: Static items first, then DB items
      // Map to ensure no duplicate IDs if someone adds a static product name to DB
      const merged = [...StaticProductList, ...res.data];

      // Remove duplicates based on 'id' just in case
      const uniqueProducts = Array.from(
        new Map(merged.map((item) => [item.id, item])).values(),
      );

      setAllProducts(uniqueProducts);
    } catch (err) {
      console.error("Error fetching dynamic products:", err);
    }
  };

  useEffect(() => {
    refreshProducts();
  }, []);

  // Check if user is already logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await axios.get(`${API_BASE}/check-auth`, {
          withCredentials: true,
        });
        if (res.data.authenticated) {
          setUser(res.data.user);
        }
      } catch (err) {
        setUser(null);
      }
    };
    checkAuth();
  }, []);

  const handleLogout = async () => {
    try {
      await axios.post(`${API_BASE}/logout`, {}, { withCredentials: true });
      setUser(null);
      setPage({ main: "home" });
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  const renderContent = () => {
    if (user) {
      return user.role === "admin" ? (
        <AdminDashboard
          username={user.username}
          onLogout={handleLogout}
          refreshProducts={refreshProducts}
        />
      ) : (
        <UserDashboard username={user.username} onLogout={handleLogout} />
      );
    }

    switch (page.main) {
      case "contact":
        return <Contact />;
      case "career":
        return <Career onLoginSuccess={(data) => setUser(data)} />;
      case "products":
        return <Products setPage={setPage} productList={allProducts} />;
      case "product_detail":
        return (
          <ProductDetail
            detailId={page.detailId}
            setPage={setPage}
            productList={allProducts}
          />
        );
      default:
        return (
          <>
            <Hero setPage={setPage} currentPage={page} />
            <About />
          </>
        );
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* 2. Hide Navbar and Footer if user is logged in */}
      {!user && (
        <Navbar
          setPage={setPage}
          currentPage={page}
          user={user}
          productList={allProducts}
        />
      )}

      <main className="flex-grow-1">{renderContent()}</main>

      {!user && <Footer setPage={setPage} currentPage={page} />}
    </div>
  );
}

export default App;
