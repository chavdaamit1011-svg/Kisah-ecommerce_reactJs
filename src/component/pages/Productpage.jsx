import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import Api from "../service/Api";

export default function Productpage() {
  const navigate = useNavigate();
  const { value = "shop" } = useParams();

  const [products, setProducts] = useState([]);
  const [errorProducts, setErrorProducts] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Toast
  const [toastMsg, setToastMsg] = useState("");
  const [showToast, setShowToast] = useState(false);

  // ✅ rerender ticks
  const [wishTick, setWishTick] = useState(0);
  const [cartTick, setCartTick] = useState(0);

  const filterItems = useMemo(
    () => ["Size", "Price", "Product type", "Colour", "Pattern", "Occasion", "Fabric"],
    []
  );

  // =========================
  // ✅ AUTH + USER KEY HELPERS
  // =========================
  const getAuthUser = () => {
    try {
      return JSON.parse(localStorage.getItem("authUser")) || null;
    } catch {
      return null;
    }
  };

  const getUserEmail = () => {
    const u = getAuthUser();
    return (u?.email || "").toLowerCase();
  };

  const getWishKey = () => {
    const email = getUserEmail();
    return email ? `whislist_${email}` : null;
  };

  const getCartKey = () => {
    const email = getUserEmail();
    return email ? `cart_${email}` : null;
  };

  const openLoginPopup = () => {
    window.dispatchEvent(new CustomEvent("openAuthModal", { detail: { tab: "login" } }));
  };

  const showTempToast = (msg) => {
    setToastMsg(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const requireLogin = () => {
    const u = getAuthUser();
    if (!u) {
      showTempToast("⚠ Please login first");
      openLoginPopup();
      return false;
    }
    return true;
  };

  // =========================
  // ✅ LOAD PRODUCTS
  // =========================
  useEffect(() => {
    let ignore = false;

    const showdata = async () => {
      try {
        setLoading(true);
        setErrorProducts("");

        const res = await Api.get("/products");
        const all = res.data || [];

        let filtered = all;

        if (value.toLowerCase() !== "shop") {
          filtered = all.filter((p) => (p.section || "").toLowerCase() === value.toLowerCase());

          if (filtered.length === 0) {
            filtered = all.filter((p) => (p.type || "").toLowerCase() === value.toLowerCase());
          }
        }

        if (!ignore) {
          if (filtered.length === 0) {
            setProducts([]);
            setErrorProducts("No products available 😥");
          } else {
            setProducts(filtered);
          }
        }
      } catch (err) {
        if (!ignore) {
          setProducts([]);
          setErrorProducts("Something went wrong 😥");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    showdata();
    return () => {
      ignore = true;
    };
  }, [value]);

  const singleproduct = (id) => navigate(`/page/${id}`);

  // ✅ when auth changes, refresh icons
  useEffect(() => {
    const onAuth = () => {
      setWishTick((t) => t + 1);
      setCartTick((t) => t + 1);
    };
    window.addEventListener("authChanged", onAuth);
    return () => window.removeEventListener("authChanged", onAuth);
  }, []);

  // =========================
  // ✅ WISHLIST (PER USER)  (listing -> redirect for size)
  // =========================
  const getWishlist = () => {
    const key = getWishKey();
    if (!key) return [];
    return JSON.parse(localStorage.getItem(key)) || [];
  };

  const setWishlist = (updated) => {
    const key = getWishKey();
    if (!key) return;
    localStorage.setItem(key, JSON.stringify(updated));
    window.dispatchEvent(new Event("wishlistUpdated"));
  };

  const isWishlisted = (id) => {
    wishTick;
    const list = getWishlist();
    return list.some((item) => String(item.id) === String(id));
  };

  const addToWishlist = (product) => {
    if (!requireLogin()) return;

    showTempToast("⚠ Select size on product page");
    navigate(`/page/${product.id}`);
  };

  const removeFromWishlist = (id) => {
    if (!requireLogin()) return;

    const list = getWishlist();
    const updated = list.filter((item) => String(item.id) !== String(id)); // remove all sizes for that id from listing
    setWishlist(updated);

    showTempToast("❌ Removed from Wishlist");
    setWishTick((t) => t + 1);
  };

  const toggleWishlist = (product) => {
    if (!requireLogin()) return;
    if (isWishlisted(product.id)) removeFromWishlist(product.id);
    else addToWishlist(product);
  };

  // =========================
  // ✅ CART (PER USER) (listing -> redirect for size)
  // =========================
  const getCart = () => {
    const key = getCartKey();
    if (!key) return [];
    return JSON.parse(localStorage.getItem(key)) || [];
  };

  const setCart = (updated) => {
    const key = getCartKey();
    if (!key) return;
    localStorage.setItem(key, JSON.stringify(updated));
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const isInCart = (id) => {
    cartTick;
    const cart = getCart();
    return cart.some((item) => String(item.id) === String(id));
  };

  const addToCart = (product) => {
    if (!requireLogin()) return;

    showTempToast("⚠ Select size on product page");
    navigate(`/page/${product.id}`);
  };

  const removeFromCart = (id) => {
    if (!requireLogin()) return;

    const cart = getCart();
    const updated = cart.filter((item) => String(item.id) !== String(id)); // remove all sizes for that id from listing
    setCart(updated);

    showTempToast("❌ Removed from Bag");
    setCartTick((t) => t + 1);
  };

  const toggleCart = (product) => {
    if (!requireLogin()) return;
    if (isInCart(product.id)) removeFromCart(product.id);
    else addToCart(product);
  };

  function FilterDropdown({ title }) {
    const [open, setOpen] = useState(false);

    return (
      <div className="mb-2">
        <button
          type="button"
          className="btn w-100 d-flex justify-content-between align-items-center px-0"
          style={{ fontWeight: 500 }}
          onClick={() => setOpen((s) => !s)}
        >
          <span>
            <i className="bi bi-chevron-down me-2"></i>
            {title}
          </span>
          <span style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "0.3s" }}>
            ▼
          </span>
        </button>

        <div style={{ maxHeight: open ? 140 : 0, overflow: "hidden", transition: "0.35s ease" }}>
          <p className="mb-1" style={{ fontSize: 14, padding: "5px 0" }}>
            Option 1
          </p>
          <p className="mb-1" style={{ fontSize: 14, padding: "5px 0" }}>
            Option 2
          </p>
        </div>

        <hr className="my-2" style={{ border: "0.5px solid #eee" }} />
      </div>
    );
  }

  return (
    <>
      {/* ✅ Toast */}
      {showToast && (
        <div className="royal-toast">
          <div className="hearts-container">
            {[...Array(8)].map((_, i) => (
              <span key={i} className="floating-heart">
                ❤
              </span>
            ))}
          </div>

          <div className="ring-wrapper">
            <div className="gold-ring"></div>
            <div className="icon-center">
              <i
                className={`bi ${
                  toastMsg.includes("Wishlist")
                    ? "bi-heart-fill"
                    : toastMsg.includes("Bag") || toastMsg.includes("Cart")
                    ? "bi-bag-fill"
                    : "bi-exclamation-circle-fill"
                }`}
              ></i>
            </div>
          </div>

          <div className="toast-text">{toastMsg}</div>
        </div>
      )}

      <style>{`
        .royal-toast {
          position: fixed;
          top: 15px;
          right: 15px;
          max-width: 92%;
          min-width: 240px;
          padding: 14px 16px;
          border-radius: 16px;
          background: linear-gradient(135deg,#fff8dc,#d4af37);
          box-shadow: 0 8px 25px rgba(212,175,55,0.25);
          display: flex;
          align-items: center;
          gap: 12px;
          overflow: hidden;
          z-index: 9999;
          animation: smoothEntry 0.3s ease;
          will-change: transform, opacity;
        }
        @media (max-width: 576px) {
          .royal-toast {
            left: 50%;
            right: auto;
            transform: translateX(-50%);
            width: 90%;
            padding: 12px;
          }
        }
        .hearts-container { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
        .floating-heart {
          position: absolute;
          bottom: -15px;
          color: rgba(212,175,55,0.6);
          font-size: clamp(9px, 2vw, 12px);
          animation: floatSmooth 2.5s linear infinite;
          will-change: transform, opacity;
        }
        .floating-heart:nth-child(1) { left: 10%; animation-delay: 0s; }
        .floating-heart:nth-child(2) { left: 25%; animation-delay: .3s; }
        .floating-heart:nth-child(3) { left: 40%; animation-delay: .6s; }
        .floating-heart:nth-child(4) { left: 55%; animation-delay: .9s; }
        .floating-heart:nth-child(5) { left: 70%; animation-delay: 1.2s; }
        .floating-heart:nth-child(6) { left: 85%; animation-delay: .5s; }
        .floating-heart:nth-child(7) { left: 60%; animation-delay: 1s; }
        .floating-heart:nth-child(8) { left: 35%; animation-delay: 1.4s; }
        @keyframes floatSmooth {
          0% { transform: translate3d(0,0,0) scale(1); opacity: 0.8; }
          100% { transform: translate3d(10px,-110px,0) scale(1.3); opacity: 0; }
        }
        .ring-wrapper { position: relative; width: 45px; height: 45px; flex-shrink: 0; }
        .gold-ring {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          border: 2px solid #d4af37;
          border-top: 2px solid #fff;
          animation: rotateRing 1.8s linear infinite;
        }
        @keyframes rotateRing { to { transform: rotate(360deg); } }
        .icon-center {
          position: absolute; inset: 0;
          display: flex; align-items: center; justify-content: center;
          font-size: 18px; color: #d4af37;
          animation: pulseIcon 1.3s ease-in-out infinite;
        }
        @keyframes pulseIcon { 50% { transform: scale(1.15); } }
        .toast-text { font-weight: 600; font-size: 14px; color: #5a4300; z-index: 2; }

        .pageWrap{ padding: 40px 60px; }
        @media (max-width: 991.98px){ .pageWrap{ padding: 18px 14px; } }
        .topBar{ display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:18px; }
        .productCard{
          border: 1px solid #eee;
          border-radius: 14px;
          background: #fff;
          transition: 0.25s;
          cursor: pointer;
          position: relative;
          overflow: hidden;
        }
        .productCard:hover{
          box-shadow: 0 12px 30px rgba(0,0,0,0.1);
          transform: translateY(-5px);
        }
        .wishBtn{
          position: absolute;
          top: 12px;
          right: 12px;
          background: #fff;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          justify-content: center;
          align-items: center;
          box-shadow: 0 3px 8px rgba(0,0,0,0.1);
          transition: 0.25s;
          z-index: 2;
        }
        .wishBtn:hover{ color: #c9a227; }
        .pImg{ width: 100%; height: 300px; object-fit: cover; border-radius: 10px; }
        @media (max-width: 575.98px){ .pImg{ height: 240px; } }
        .goldBtn{
          width: 100%;
          padding: 10px;
          background: #c9a227;
          border: none;
          color: #fff;
          font-weight: 600;
          border-radius: 8px;
          transition: 0.25s;
        }
        .goldBtn:hover{ background: #b38e1d; }
        .filtersCanvas{ width: 420px; max-width: 92vw; }
        @media (max-width: 991.98px){ .filtersCanvas{ width: 320px; max-width: 88vw; } }
      `}</style>

      <div className="pageWrap">
        <div className="topBar">
          <h2 className="m-0" style={{ fontWeight: 600 }}>
            Products
          </h2>

          <button
            className="btn btn-outline-dark"
            type="button"
            data-bs-toggle="offcanvas"
            data-bs-target="#filtersOffcanvas"
            aria-controls="filtersOffcanvas"
          >
            <i className="bi bi-funnel me-2"></i>Filters
          </button>
        </div>

        {loading && (
          <div className="py-4 text-center">
            <div className="spinner-border" role="status" />
          </div>
        )}

        {!!errorProducts && !loading && <h4 style={{ color: "red", marginBottom: 20 }}>{errorProducts}</h4>}

        <div className="row g-4">
          {products.map((p) => (
            <div key={p.id} className="col-12 col-sm-6 col-lg-4 col-xl-3">
              <div className="productCard p-3">
                {/* ✅ Wishlist */}
                <div
                  className="wishBtn"
                  role="button"
                  aria-label="wishlist"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleWishlist(p);
                  }}
                >
                  <i className={isWishlisted(p.id) ? "bi bi-heart-fill" : "bi bi-heart"} />
                </div>

                <img src={p.image} alt={p.name} className="pImg mb-3" onClick={() => singleproduct(p.id)} />

                <h4 style={{ fontSize: 16, fontWeight: 500, marginBottom: 8 }}>{p.name}</h4>

                <p style={{ fontWeight: 600, marginBottom: 12 }}>₹ {p.price}</p>

                {/* ✅ Cart Button */}
                <button
                  className="goldBtn"
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleCart(p);
                  }}
                >
                  {isInCart(p.id) ? "❌ Remove from Bag" : "🛍 Add To Bag"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {!loading && !errorProducts && products.length === 0 && (
          <div className="py-5 text-center">
            <p className="m-0">No products available 😥</p>
          </div>
        )}
      </div>

      {/* Filters Offcanvas */}
      <div className="offcanvas offcanvas-end filtersCanvas" tabIndex="-1" id="filtersOffcanvas" aria-labelledby="filtersOffcanvasLabel">
        <div className="offcanvas-header">
          <h5 className="offcanvas-title" id="filtersOffcanvasLabel" style={{ fontWeight: 600 }}>
            Filters
          </h5>

          <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
        </div>

        <div className="offcanvas-body">
          {filterItems.map((item, index) => (
            <FilterDropdown key={index} title={item} />
          ))}
        </div>
      </div>
    </>
  );
}
