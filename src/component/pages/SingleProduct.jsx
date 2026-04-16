import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Api from "../service/Api";

export default function SingleProduct() {
  const [render, setRender] = useState(null);
  const [activeImage, setActiveImage] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);

  const [toastMsg, setToastMsg] = useState("");
  const [showToast, setShowToast] = useState(false);

  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isInCart, setIsInCart] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();

  // =========================
  // ✅ AUTH HELPERS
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
    return String(u?.email || "").toLowerCase();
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

  const requireLogin = () => {
    if (!getAuthUser()) {
      setToastMsg("⚠ Please login first");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
      openLoginPopup();
      return false;
    }
    return true;
  };

  const needSize = () => {
    if (!selectedSize) {
      setToastMsg("⚠ Please select size");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
      return false;
    }
    return true;
  };

  // =========================
  // ✅ PER-USER STORAGE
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

  // =========================
  // ✅ LOAD PRODUCT
  // =========================
  useEffect(() => {
    showdata();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const showdata = async () => {
    const pro = await Api.get("/products");
    const filterdata = (pro.data || []).find((p) => String(p.id) === String(id));
    setRender(filterdata || null);
  };

  // =========================
  // ✅ THUMBNAILS (Option-1: NO JSON CHANGE)
  // =========================
  const thumbs = useMemo(() => {
    if (!render) return [];

    // ✅ If images array exists in JSON, use it
    if (Array.isArray(render.images) && render.images.length > 0) {
      return render.images.slice(0, 4);
    }

    // ✅ fallback (old) - only 1 image
    if (!render.image) return [];
    return [render.image];
  }, [render]);


  // =========================
  // ✅ SYNC FLAGS (id+size)
  // =========================
  const syncFlags = (product) => {
    const u = getAuthUser();

    if (!product || !u) {
      setIsWishlisted(false);
      setIsInCart(false);
      return;
    }

    const wishlist = getWishlist();
    const cart = getCart();

    if (selectedSize) {
      setIsWishlisted(
        wishlist.some(
          (item) =>
            String(item.id) === String(product.id) &&
            String(item.size) === String(selectedSize)
        )
      );

      setIsInCart(
        cart.some(
          (item) =>
            String(item.id) === String(product.id) &&
            String(item.size) === String(selectedSize)
        )
      );
    } else {
      setIsWishlisted(wishlist.some((item) => String(item.id) === String(product.id)));
      setIsInCart(cart.some((item) => String(item.id) === String(product.id)));
    }
  };

  useEffect(() => {
    if (render) {
      setActiveImage(
        (Array.isArray(render.images) && render.images.length > 0)
          ? render.images[0]
          : render.image
      );
      syncFlags(render);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [render]);


  useEffect(() => {
    if (render) syncFlags(render);
    // eslint-disable-next-line
  }, [selectedSize, render]);

  useEffect(() => {
    const onAny = () => syncFlags(render);

    window.addEventListener("authChanged", onAny);
    window.addEventListener("cartUpdated", onAny);
    window.addEventListener("wishlistUpdated", onAny);

    return () => {
      window.removeEventListener("authChanged", onAny);
      window.removeEventListener("cartUpdated", onAny);
      window.removeEventListener("wishlistUpdated", onAny);
    };
  }, [render]);

  if (!render) return <div>Loading...</div>;

  // =========================
  // ✅ WISHLIST (id+size)
  // =========================
  const addToWishlist = (product) => {
    if (!requireLogin()) return;
    if (!needSize()) return;

    const list = getWishlist();
    const exist = list.some(
      (item) =>
        String(item.id) === String(product.id) &&
        String(item.size) === String(selectedSize)
    );

    if (exist) {
      setIsWishlisted(true);
      setToastMsg("⚠ Already in Wishlist");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
      return;
    }

    const updated = [...list, { ...product, size: selectedSize }];
    setWishlist(updated);

    setIsWishlisted(true);
    setToastMsg("✅ Added to Wishlist");
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const removeFromWishlist = (pid) => {
    if (!requireLogin()) return;

    const list = getWishlist();

    const updated = selectedSize
      ? list.filter(
        (item) =>
          !(
            String(item.id) === String(pid) &&
            String(item.size) === String(selectedSize)
          )
      )
      : list.filter((item) => String(item.id) !== String(pid));

    setWishlist(updated);

    setIsWishlisted(false);
    setToastMsg("❌ Removed from Wishlist");
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  // =========================
  // ✅ CART (id+size, qty++)
  // =========================
  const addToCart = (product) => {
    if (!requireLogin()) return;
    if (!needSize()) return;

    const cart = getCart();

    const idx = cart.findIndex(
      (item) =>
        String(item.id) === String(product.id) &&
        String(item.size) === String(selectedSize)
    );

    let updated = [...cart];

    if (idx >= 0) {
      updated[idx] = { ...updated[idx], qty: (Number(updated[idx].qty) || 1) + 1 };
      setToastMsg("➕ Quantity increased");
    } else {
      updated.push({ ...product, qty: 1, size: selectedSize });
      setToastMsg("🛍 Added to Bag");
    }

    setCart(updated);
    setIsInCart(true);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const removeFromCart = (pid) => {
    if (!requireLogin()) return;

    const cart = getCart();

    const updated = selectedSize
      ? cart.filter(
        (item) =>
          !(
            String(item.id) === String(pid) &&
            String(item.size) === String(selectedSize)
          )
      )
      : cart.filter((item) => String(item.id) !== String(pid));

    setCart(updated);

    setIsInCart(false);
    setToastMsg("❌ Removed from Bag");
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  return (
    <div className="container py-5">
      {/* ✅ Royal Toast */}
      {showToast && (
        <div className="royal-toast">
          <div className="hearts-container">
            {[...Array(8)].map((_, i) => (
              <span key={i} className="floating-heart">❤</span>
            ))}
          </div>

          <div className="ring-wrapper">
            <div className="gold-ring"></div>
            <div className="icon-center">
              <i
                className={`bi ${toastMsg.includes("Wishlist")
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
.ring-wrapper { position: relative; width: clamp(35px, 8vw, 45px); height: clamp(35px, 8vw, 45px); flex-shrink: 0; }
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
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: clamp(14px, 3.5vw, 18px);
  color: #d4af37;
  animation: pulseIcon 1.3s ease-in-out infinite;
}
@keyframes pulseIcon { 50% { transform: scale(1.15); } }
.toast-text { font-weight: 600; font-size: clamp(12px, 3.5vw, 14px); color: #5a4300; word-break: break-word; z-index: 2; }
@keyframes smoothEntry {
  from { opacity: 0; transform: translateY(-15px) scale(.95); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
`}</style>

      <div className="row justify-content-center align-items-start">
        {/* LEFT */}
        <div className="col-lg-5 col-md-12 mb-4">
          <div className="d-flex">
            <div className="d-flex flex-column me-3 gap-3">
              {/* ✅ ONLY CHANGE: thumbs.map (click -> activeImage change) */}
              {thumbs.map((img, index) => (
                <img
                  key={index}
                  src={img}
                  alt=""
                  width="70"
                  className="img-fluid rounded shadow-sm"
                  style={{
                    cursor: "pointer",
                    border: activeImage === img ? "2px solid black" : "1px solid #ddd",
                    transition: "0.3s",
                  }}
                  onClick={() => setActiveImage(img)}
                />
              ))}
            </div>

            <div className="flex-grow-1 text-center">
              <img
                src={activeImage}
                alt=""
                className="img-fluid rounded shadow"
                style={{
                  maxHeight: "400px",
                  objectFit: "cover",
                  transition: "0.4s",
                }}
                onMouseOver={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
                onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
              />
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="col-lg-5 col-md-12">
          <h3 className="fw-bold mb-3">{render.name}</h3>
          <h4 className="text-success fw-bold mb-3">₹ {render.price}</h4>

          <p className="text-muted">
            <strong>Type:</strong> {render.type}
          </p>

          {/* SIZE */}
          <div className="mt-4">
            <div className="d-flex justify-content-between align-items-center">
              <h6 className="fw-bold mb-2">Select Size</h6>
              <small className="text-muted" style={{ cursor: "pointer" }}>
                Size Chart
              </small>
            </div>

            <div className="d-flex gap-3 flex-wrap">
              {["S", "M", "L", "XL"].map((size) => (
                <button
                  key={size}
                  className={`btn rounded-pill px-4 ${selectedSize === size ? "btn-dark text-white" : "btn-outline-dark"
                    }`}
                  style={{ transition: "0.3s" }}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* BUTTONS */}
          <div className="d-flex gap-3 mt-4 flex-wrap">
            {isWishlisted ? (
              <button className="btn btn-dark rounded-pill px-4" onClick={() => removeFromWishlist(render.id)}>
                ❌ Remove from Wishlist
              </button>
            ) : (
              <button className="btn btn-outline-dark rounded-pill px-4" onClick={() => addToWishlist(render)}>
                ❤️ Wishlist
              </button>
            )}

            {isInCart ? (
              <button className="btn btn-dark rounded-pill px-4" onClick={() => removeFromCart(render.id)}>
                ❌ Remove from Bag
              </button>
            ) : (
              <button className="btn btn-dark rounded-pill px-4" onClick={() => addToCart(render)}>
                🛍 Add To Bag
              </button>
            )}
          </div>

          {/* FEATURES */}
          <div className="row text-center mt-4">
            <div className="col-6 col-md-3 mb-3">
              🚚 <br />
              <small>Express</small>
            </div>
            <div className="col-6 col-md-3 mb-3">
              💵 <br />
              <small>COD</small>
            </div>
            <div className="col-6 col-md-3 mb-3">
              🔁 <br />
              <small>Return</small>
            </div>
            <div className="col-6 col-md-3 mb-3">
              💰 <br />
              <small>Refund</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
