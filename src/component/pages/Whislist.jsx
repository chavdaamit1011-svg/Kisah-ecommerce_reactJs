import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Whislist() {
  const navigate = useNavigate();

  // ✅ auth user
  const [authUser, setAuthUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("authUser")) || null;
    } catch {
      return null;
    }
  });

  // ✅ per-user wishlist key
  const WISH_KEY = useMemo(() => {
    const email = (authUser?.email || "").toLowerCase();
    return email ? `whislist_${email}` : null;
  }, [authUser]);

  // ✅ per-user cart key
  const CART_KEY = useMemo(() => {
    const email = (authUser?.email || "").toLowerCase();
    return email ? `cart_${email}` : null;
  }, [authUser]);

  const [whishlist, setwhishlist] = useState([]);

  // ✅ Toast
  const [toastMsg, setToastMsg] = useState("");
  const [showToast, setShowToast] = useState(false);

  // ✅ button animations
  const [btnPulseKey, setBtnPulseKey] = useState(""); // `${id}_${size}`
  const [btnAddedKey, setBtnAddedKey] = useState(""); // temporary "Added ✅"
  const [btnRemovedKey, setBtnRemovedKey] = useState(""); // temporary "Removed ❌"

  // ✅ re-render tick (when cart changes, button text updates)
  const [cartTick, setCartTick] = useState(0);

  const showTempToast = (msg) => {
    setToastMsg(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const loadWish = () => {
    if (!WISH_KEY) {
      setwhishlist([]);
      return;
    }
    const saved = JSON.parse(localStorage.getItem(WISH_KEY)) || [];
    setwhishlist(saved);
  };

  // ✅ listen auth + wishlist + cart updates
  useEffect(() => {
    const onAuthChanged = () => {
      try {
        const u = JSON.parse(localStorage.getItem("authUser")) || null;
        setAuthUser(u);
      } catch {
        setAuthUser(null);
      }
    };

    const onWishUpdated = () => loadWish();

    const onCartUpdated = () => setCartTick((t) => t + 1);

    const onStorage = (e) => {
      if (e.key === "authUser") onAuthChanged();
      if (WISH_KEY && e.key === WISH_KEY) loadWish();
      if (CART_KEY && e.key === CART_KEY) setCartTick((t) => t + 1);
    };

    window.addEventListener("authChanged", onAuthChanged);
    window.addEventListener("wishlistUpdated", onWishUpdated);
    window.addEventListener("cartUpdated", onCartUpdated);
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("authChanged", onAuthChanged);
      window.removeEventListener("wishlistUpdated", onWishUpdated);
      window.removeEventListener("cartUpdated", onCartUpdated);
      window.removeEventListener("storage", onStorage);
    };
  }, [WISH_KEY, CART_KEY]);

  // ✅ initial load
  useEffect(() => {
    loadWish();
    // eslint-disable-next-line
  }, [WISH_KEY]);

  const saveWish = (updated) => {
    if (!WISH_KEY) return;
    setwhishlist(updated);
    localStorage.setItem(WISH_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("wishlistUpdated"));
  };

  const removeitem = (id, size) => {
    const updated = whishlist.filter(
      (item) => !(String(item.id) === String(id) && String(item.size) === String(size))
    );
    saveWish(updated);
    showTempToast("🗑 Removed from Wishlist");
  };

  // =========================
  // ✅ CART HELPERS (ID+SIZE UNIQUE)
  // =========================
  const getCart = () => {
    if (!CART_KEY) return [];
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  };

  const setCart = (updated) => {
    if (!CART_KEY) return;
    localStorage.setItem(CART_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("cartUpdated"));
    setCartTick((t) => t + 1);
  };

  const isInCart = (item) => {
    cartTick; // force re-render when cart changes
    const cart = getCart();
    return cart.some(
      (c) => String(c.id) === String(item.id) && String(c.size) === String(item.size)
    );
  };

  const removeFromCart = (item) => {
    const cart = getCart();
    const updated = cart.filter(
      (c) => !(String(c.id) === String(item.id) && String(c.size) === String(item.size))
    );
    setCart(updated);
  };

  // ✅ TOGGLE: Add once, next click remove (NO qty increase)
  const toggleCartFromWish = (item) => {
    if (!authUser || !CART_KEY) {
      showTempToast("⚠ Please login first");
      window.dispatchEvent(new CustomEvent("openAuthModal", { detail: { tab: "login" } }));
      return;
    }

    const key = `${item.id}_${item.size || "NA"}`;

    // button pop
    setBtnPulseKey(key);
    setTimeout(() => setBtnPulseKey(""), 380);

    const cart = getCart();
    const exists = cart.some(
      (c) => String(c.id) === String(item.id) && String(c.size) === String(item.size)
    );

    if (exists) {
      // ✅ remove
      removeFromCart(item);
      setBtnRemovedKey(key);
      setTimeout(() => setBtnRemovedKey(""), 1100);
      setBtnAddedKey("");
      showTempToast(`❌ Removed from Cart (${item.size || "-"})`);
      return;
    }

    // ✅ add once
    const updated = [...cart, { ...item, qty: 1 }];
    setCart(updated);

    setBtnAddedKey(key);
    setTimeout(() => setBtnAddedKey(""), 1200);
    setBtnRemovedKey("");
    showTempToast(`✅ Added to Cart (${item.size || "-"})`);
  };

  const addAllToCart = () => {
    if (!authUser || !CART_KEY) {
      showTempToast("⚠ Please login first");
      window.dispatchEvent(new CustomEvent("openAuthModal", { detail: { tab: "login" } }));
      return;
    }

    // ⚠ As per your new rule: add/remove toggle (no qty increase)
    // So "Add All" should only add missing items once.
    const cart = getCart();
    const merged = [...cart];

    whishlist.forEach((w) => {
      const exists = merged.some(
        (c) => String(c.id) === String(w.id) && String(c.size) === String(w.size)
      );
      if (!exists) merged.push({ ...w, qty: 1 });
    });

    setCart(merged);
    showTempToast("🛍 Added all missing items to Cart");
  };

  const removeAll = () => {
    saveWish([]);
    showTempToast("🧹 Wishlist cleared");
  };

  // ✅ login guard
  if (!authUser) {
    return (
      <div className="container py-5 text-center">
        <h5 className="text-muted">Login required to view wishlist 🙂</h5>
        <button
          className="btn btn-dark mt-3"
          onClick={() =>
            window.dispatchEvent(new CustomEvent("openAuthModal", { detail: { tab: "login" } }))
          }
        >
          Login
        </button>
      </div>
    );
  }

  return (
    <div className="container py-5">
      {/* ✅ Toast */}
      {showToast && (
        <div className="royal-toast">
          <div className="hearts-container">
            {[...Array(10)].map((_, i) => (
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
                  toastMsg.toLowerCase().includes("wishlist")
                    ? "bi-heart-fill"
                    : toastMsg.toLowerCase().includes("cart") ||
                      toastMsg.toLowerCase().includes("bag")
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
        /* ====== TOP TOAST ====== */
        .royal-toast{
          position: fixed;
          top: 15px;
          right: 15px;
          max-width: 92%;
          min-width: 240px;
          padding: 14px 16px;
          border-radius: 16px;
          background: linear-gradient(135deg,#fff8dc,#d4af37);
          box-shadow: 0 10px 30px rgba(212,175,55,0.30);
          display: flex;
          align-items: center;
          gap: 12px;
          overflow: hidden;
          z-index: 9999;
          animation: smoothEntry 0.32s ease;
          will-change: transform, opacity;
        }
        @media (max-width: 576px){
          .royal-toast{ left: 50%; right:auto; transform: translateX(-50%); width: 90%; }
        }
        .hearts-container{ position:absolute; inset:0; overflow:hidden; pointer-events:none; }
        .floating-heart{
          position:absolute; bottom:-18px;
          color: rgba(212,175,55,0.65);
          text-shadow: 0 0 10px rgba(212,175,55,0.18);
          font-size: clamp(9px, 2vw, 12px);
          animation: floatSmooth 2.8s linear infinite;
          will-change: transform, opacity;
        }
        .floating-heart:nth-child(1){ left: 8%; animation-delay: 0s; }
        .floating-heart:nth-child(2){ left: 18%; animation-delay: .25s; }
        .floating-heart:nth-child(3){ left: 30%; animation-delay: .55s; }
        .floating-heart:nth-child(4){ left: 42%; animation-delay: .85s; }
        .floating-heart:nth-child(5){ left: 54%; animation-delay: 1.15s; }
        .floating-heart:nth-child(6){ left: 66%; animation-delay: .45s; }
        .floating-heart:nth-child(7){ left: 78%; animation-delay: .95s; }
        .floating-heart:nth-child(8){ left: 90%; animation-delay: 1.35s; }
        .floating-heart:nth-child(9){ left: 60%; animation-delay: 1.55s; }
        .floating-heart:nth-child(10){ left: 36%; animation-delay: 1.75s; }

        @keyframes floatSmooth{
          0% { transform: translate3d(0,0,0) scale(1); opacity: 0.85; }
          100%{ transform: translate3d(12px,-130px,0) scale(1.35); opacity: 0; }
        }

        .ring-wrapper{ position:relative; width:45px; height:45px; flex-shrink:0; }
        .gold-ring{
          width:100%; height:100%;
          border-radius:50%;
          border:2px solid #d4af37;
          border-top:2px solid #fff;
          animation: rotateRing 1.8s linear infinite;
        }
        @keyframes rotateRing{ to{ transform: rotate(360deg); } }
        .icon-center{
          position:absolute; inset:0;
          display:flex; align-items:center; justify-content:center;
          font-size:18px; color:#d4af37;
          animation: pulseIcon 1.1s ease-in-out infinite;
        }
        @keyframes pulseIcon{ 50%{ transform: scale(1.18); } }
        .toast-text{ font-weight:800; font-size:14px; color:#5a4300; z-index:2; }
        @keyframes smoothEntry{
          from{ opacity:0; transform: translateY(-14px) scale(0.98); }
          to{ opacity:1; transform: translateY(0) scale(1); }
        }

        /* ====== CARDS / PAGE ====== */
        .wish-card{
          border-radius: 14px;
          overflow: hidden;
          transition: 0.25s;
          box-shadow: 0 4px 15px rgba(0,0,0,0.08);
          transform: translateY(0);
          position: relative;
          background: #fff;
        }
        .wish-card::before{
          content:"";
          position:absolute;
          inset:0;
          pointer-events:none;
          background: radial-gradient(120px 120px at 20% 10%, rgba(212,175,55,0.12), transparent 60%),
                      radial-gradient(140px 140px at 90% 0%, rgba(255,0,0,0.06), transparent 62%),
                      radial-gradient(160px 160px at 60% 110%, rgba(212,175,55,0.10), transparent 62%);
          opacity: 0.9;
        }
        .wish-card:hover{
          transform: translateY(-6px);
          box-shadow: 0 14px 40px rgba(0,0,0,0.12);
        }

        /* ====== BUTTONS (GOLD + RED) ====== */
        .goldBtn{
          position: relative;
          border: none;
          color: #fff;
          font-weight: 800;
          border-radius: 999px;
          padding: 8px 18px;
          background: linear-gradient(45deg,#c9a227,#e6c65c);
          transition: 0.22s;
          overflow: hidden;
          transform: translateY(0);
          box-shadow: 0 10px 18px rgba(201,162,39,0.18);
        }
        .goldBtn:hover{
          filter: brightness(1.04);
          transform: translateY(-1px);
          box-shadow: 0 14px 22px rgba(201,162,39,0.22);
        }
        .goldBtn:active{ transform: translateY(0px) scale(0.98); }

        .goldBtn::after{
          content:"";
          position:absolute;
          top:-45%;
          left:-35%;
          width:40%;
          height:200%;
          background: rgba(255,255,255,0.38);
          transform: rotate(20deg);
          animation: shine 2.2s ease-in-out infinite;
        }
        @keyframes shine{
          0%{ left:-35%; opacity: 0; }
          18%{ opacity: 0.9; }
          45%{ left:115%; opacity: 0; }
          100%{ left:115%; opacity: 0; }
        }

        /* Remove state button (red-gold) */
        .dangerBtn{
          background: linear-gradient(45deg, rgba(205,55,55,0.95), rgba(212,175,55,0.9));
          box-shadow: 0 10px 18px rgba(205,55,55,0.16);
        }
        .dangerBtn:hover{
          filter: brightness(1.03);
          box-shadow: 0 14px 22px rgba(205,55,55,0.20);
        }
        .dangerBtn::after{
          background: rgba(255,255,255,0.30);
          animation: shine 2.0s ease-in-out infinite;
        }

        .btnPulse{
          animation: btnPop 0.38s ease;
        }
        @keyframes btnPop{
          0%{ transform: scale(1); }
          55%{ transform: scale(1.07); }
          100%{ transform: scale(1); }
        }

        /* little badge animation for Added/Removed */
        .miniBadge{
          display:inline-block;
          margin-left: 8px;
          font-size: 12px;
          font-weight: 900;
          padding: 2px 8px;
          border-radius: 999px;
          background: rgba(212,175,55,0.15);
          color: #6a4a00;
          border: 1px solid rgba(212,175,55,0.35);
          animation: badgePop 0.45s ease;
        }
        .miniBadge.red{
          background: rgba(205,55,55,0.10);
          color: #7a1f1f;
          border: 1px solid rgba(205,55,55,0.30);
        }
        @keyframes badgePop{
          0%{ transform: translateY(4px) scale(0.96); opacity: 0; }
          100%{ transform: translateY(0px) scale(1); opacity: 1; }
        }
      `}</style>

      {/* Header */}
      <div className="mb-5">
        <h2 className="fw-bold d-flex align-items-center gap-3" style={{ color: "goldenrod" }}>
          <span style={{ color: "#c9a227", fontSize: "55px" }}>♥</span>
          My Wishlist
        </h2>
        <hr className="mt-4" />
      </div>

      {whishlist.length === 0 ? (
        <div className="text-center py-5">
          <h5 className="text-muted">Your wishlist is empty 💔</h5>
        </div>
      ) : (
        <div className="row">
          {whishlist.map((item) => {
            const key = `${item.id}_${item.size || "NA"}`;
            const isPulsing = btnPulseKey === key;
            const isAdded = btnAddedKey === key;
            const isRemoved = btnRemovedKey === key;
            const inCart = isInCart(item);

            return (
              <div key={key} className="col-lg-4 col-md-6 col-sm-12 mb-4">
                <div className="card border-0 h-100 wish-card">
                  <div className="overflow-hidden position-relative">
                    <img
                      src={item.image}
                      className="img-fluid w-100"
                      alt=""
                      style={{ height: "260px", objectFit: "cover" }}
                    />
                    <span
                      className="position-absolute top-0 end-0 m-3"
                      style={{ color: "#c9a227", fontSize: "22px" }}
                    >
                      ♥
                    </span>
                  </div>

                  <div className="card-body d-flex flex-column p-4" style={{ position: "relative", zIndex: 2 }}>
                    <h6 className="fw-semibold mb-2" style={{ fontSize: "15px", lineHeight: "1.4" }}>
                      {item.name}
                    </h6>

                    <div style={{ fontSize: 12, color: "#666", marginBottom: 8 }}>
                      Size: <b>{item.size || "-"}</b>
                    </div>

                    <h5 className="fw-bold mb-3" style={{ color: "#0d6efd" }}>
                      ₹{item.price}
                    </h5>

                    <div className="mt-auto d-flex justify-content-between align-items-center">
                      <button
                        className={`${inCart ? "goldBtn dangerBtn" : "goldBtn"} ${isPulsing ? "btnPulse" : ""}`}
                        onClick={() => toggleCartFromWish(item)}
                      >
                        {inCart ? "❌ Remove" : "🛍 Add to Cart"}
                        {isAdded && <span className="miniBadge">Added</span>}
                        {isRemoved && <span className="miniBadge red">Removed</span>}
                      </button>

                      <button
                        className="btn d-flex justify-content-center align-items-center"
                        style={{
                          width: "38px",
                          height: "38px",
                          borderRadius: "50%",
                          backgroundColor: "#c9a227",
                          color: "#fff",
                          border: "none",
                        }}
                        onClick={() => removeitem(item.id, item.size)}
                        aria-label="remove"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Actions */}
      {whishlist.length > 0 && (
        <div className="d-flex flex-wrap gap-5 mt-5 fw-semibold" style={{ color: "#b8860b" }}>
          <span style={{ cursor: "pointer" }} onClick={addAllToCart}>
            ADD ALL TO CART
          </span>

          <span style={{ cursor: "pointer" }} onClick={removeAll}>
            REMOVE ALL FROM WISHLIST
          </span>

          <span style={{ cursor: "pointer" }} onClick={() => navigate("/filter/shop")}>
            CONTINUE SHOPPING
          </span>
        </div>
      )}
    </div>
  );
}
