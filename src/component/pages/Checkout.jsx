// ✅ Checkout.jsx (SINGLE PAGE) — FIXED: total 0 issue + View Order details in same popup (no extra component)
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Checkout() {
  const navigate = useNavigate();

  // =========================
  // ✅ AUTH
  // =========================
  const [authUser, setAuthUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("authUser")) || null;
    } catch {
      return null;
    }
  });

  const EMAIL = useMemo(() => String(authUser?.email || "").toLowerCase(), [authUser]);
  const CART_KEY = useMemo(() => (EMAIL ? `cart_${EMAIL}` : null), [EMAIL]);
  const ORDERS_KEY = useMemo(() => (EMAIL ? `orders_${EMAIL}` : null), [EMAIL]);

  const openLoginPopup = () => {
    window.dispatchEvent(new CustomEvent("openAuthModal", { detail: { tab: "login" } }));
  };

  // =========================
  // ✅ CART LOAD
  // =========================
  const [cartItems, setCartItems] = useState([]);

  const loadCart = () => {
    if (!CART_KEY) {
      setCartItems([]);
      return;
    }
    const saved = JSON.parse(localStorage.getItem(CART_KEY)) || [];
    setCartItems(saved);
  };

  useEffect(() => {
    loadCart();

    const onAuth = () => {
      try {
        const u = JSON.parse(localStorage.getItem("authUser")) || null;
        setAuthUser(u);
      } catch {
        setAuthUser(null);
      }
    };

    const onCart = () => loadCart();

    window.addEventListener("authChanged", onAuth);
    window.addEventListener("cartUpdated", onCart);

    return () => {
      window.removeEventListener("authChanged", onAuth);
      window.removeEventListener("cartUpdated", onCart);
    };
    // eslint-disable-next-line
  }, [CART_KEY]);

  const liveTotal = cartItems.reduce((sum, i) => {
    const price = Number(i.price) || 0;
    const qty = Number(i.qty) || 1;
    return sum + price * qty;
  }, 0);

  // =========================
  // ✅ FORM (REQUIRED)
  // =========================
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  // Payment methods: cod | upi | card
  const [payMethod, setPayMethod] = useState("cod");
  const [upiId, setUpiId] = useState("");
  const [card, setCard] = useState({ number: "", name: "", exp: "", cvv: "" });

  // Errors + processing + success
  const [err, setErr] = useState("");
  const [isPaying, setIsPaying] = useState(false);

  // ✅ success popup states (IMPORTANT snapshots)
  const [successOpen, setSuccessOpen] = useState(false);
  const [lastOrderId, setLastOrderId] = useState(null);
  const [lastOrder, setLastOrder] = useState(null); // ✅ full order details snapshot
  const [showOrderDetails, setShowOrderDetails] = useState(false);

  // =========================
  // ✅ VALIDATION
  // =========================
  const isValidPhone = (p) => String(p || "").replace(/\D/g, "").length === 10;
  const isValidAddress = (a) => String(a || "").trim().length >= 10;
  const isValidName = (n) => String(n || "").trim().length >= 2;

  const isValidUpi = (u) => {
    const s = String(u || "").trim();
    return s.includes("@") && s.length >= 6;
  };

  const isValidCard = (c) => {
    const digits = String(c?.number || "").replace(/\s/g, "");
    const nameOk = String(c?.name || "").trim().length >= 2;
    const expOk = /^\d{2}\/\d{2}$/.test(String(c?.exp || "").trim());
    const cvvOk = /^\d{3,4}$/.test(String(c?.cvv || "").trim());
    return digits.length >= 12 && nameOk && expOk && cvvOk;
  };

  const validate = () => {
    setErr("");

    if (!authUser) {
      setErr("⚠ Please login first");
      openLoginPopup();
      return false;
    }

    if (cartItems.length === 0) {
      setErr("⚠ Your cart is empty");
      return false;
    }

    if (!isValidName(name)) return setErr("⚠ Name required (min 2 letters)"), false;
    if (!isValidPhone(phone)) return setErr("⚠ Valid 10-digit phone required"), false;
    if (!isValidAddress(address)) return setErr("⚠ Full address required (min 10 characters)"), false;

    if (payMethod === "upi" && !isValidUpi(upiId)) {
      setErr("⚠ Valid UPI ID required (example: meet@okicici)");
      return false;
    }

    if (payMethod === "card" && !isValidCard(card)) {
      setErr("⚠ Card details required (number/name/exp/cvv)");
      return false;
    }

    return true;
  };

  const canPlaceOrder =
    isValidName(name) &&
    isValidPhone(phone) &&
    isValidAddress(address) &&
    cartItems.length > 0 &&
    (payMethod === "cod" ||
      (payMethod === "upi" ? isValidUpi(upiId) : isValidCard(card)));

  // =========================
  // ✅ ORDER SAVE + CLEAR CART
  // =========================
  const saveOrderToStorage = (order) => {
    if (!ORDERS_KEY) return;
    const old = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
    localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...old]));
  };

  const clearCart = () => {
    if (!CART_KEY) return;
    localStorage.setItem(CART_KEY, JSON.stringify([]));
    window.dispatchEvent(new Event("cartUpdated"));
  };

  // =========================
  // ✅ PLACE ORDER (2 sec processing)
  // =========================
  const placeOrder = () => {
    if (isPaying) return;
    if (!validate()) return;

    setIsPaying(true);
    setErr("");

    // ✅ SNAPSHOT (IMPORTANT)
    const finalItems = cartItems.map((i) => ({
      id: i.id,
      name: i.name,
      price: i.price,
      image: i.image,
      qty: i.qty || 1,
      size: i.size || null,
    }));

    const finalTotal = finalItems.reduce((sum, i) => {
      const price = Number(i.price) || 0;
      const qty = Number(i.qty) || 1;
      return sum + price * qty;
    }, 0);

    const orderId = `ORD-${Date.now().toString().slice(-7)}-${Math.floor(Math.random() * 900 + 100)}`;

    // ✅ fake processing
    setTimeout(() => {
      const order = {
        id: orderId,
        createdAt: new Date().toISOString(),
        customer: {
          name: name.trim(),
          phone: String(phone).trim(),
          address: address.trim(),
          email: EMAIL,
        },
        payment: {
          method: payMethod,
          upiId: payMethod === "upi" ? upiId.trim() : null,
          cardLast4:
            payMethod === "card"
              ? String(card.number || "").replace(/\s/g, "").slice(-4)
              : null,
          status: "success",
        },
        items: finalItems,
        total: finalTotal,
      };

      // ✅ store + snapshot state
      saveOrderToStorage(order);
      setLastOrder(order);
      setLastOrderId(orderId);
      setShowOrderDetails(false);
      setSuccessOpen(true);

      // ✅ now clear cart (after snapshot)
      clearCart();

      setIsPaying(false);
    }, 2000);
  };

  // =========================
  // ✅ GUARD
  // =========================
  if (!authUser) {
    return (
      <div className="container py-5 text-center">
        <h5 className="text-muted">Login required to checkout 🙂</h5>
        <button className="btn btn-dark mt-3" onClick={openLoginPopup}>
          Login
        </button>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <style>{`
        .goldCard{
          border-radius: 18px;
          border: 1px solid rgba(212,175,55,.35);
          background: linear-gradient(135deg,#fff 0%, #fff8dc 55%, #fff 100%);
          box-shadow: 0 10px 30px rgba(212,175,55,.15);
        }

        .reqStar{ color:#d9534f; font-weight:900; margin-left:4px; }
        .tinyErr{ font-size: 12px; margin-top: -6px; margin-bottom: 8px; }

        .payPill{
          border-radius: 999px;
          padding: 10px 14px;
          border: 1px solid #eee;
          cursor:pointer;
          transition: .25s;
          user-select:none;
          display:flex; align-items:center; gap:10px;
          background: #fff;
        }
        .payPill.active{
          border-color: rgba(212,175,55,.85);
          box-shadow: 0 10px 22px rgba(212,175,55,.18);
          background: #fffdf1;
          transform: translateY(-1px);
        }

        /* Success overlay */
        .successOverlay{
          position: fixed; inset: 0;
          background: rgba(0,0,0,.45);
          z-index: 9999;
          display:flex; align-items:center; justify-content:center;
          padding: 16px;
          animation: fadeIn .25s ease;
        }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }

        .successBox{
          width: min(620px, 96vw);
          border-radius: 22px;
          overflow:hidden;
          background: linear-gradient(135deg,#fff8dc,#d4af37);
          box-shadow: 0 18px 55px rgba(0,0,0,.25);
          position: relative;
          animation: pop .35s ease;
        }
        @keyframes pop{
          from{ transform: translateY(18px) scale(.96); opacity:.2; }
          to{ transform: translateY(0) scale(1); opacity:1; }
        }

        .sparkles{ position:absolute; inset:0; overflow:hidden; pointer-events:none; }
        .spark{
          position:absolute; bottom:-20px;
          color: rgba(255,255,255,.8);
          font-size: 14px;
          animation: floatUp 2.1s linear infinite;
        }
        @keyframes floatUp{
          0% { transform: translate3d(0,0,0) rotate(0deg); opacity:.95; }
          100%{ transform: translate3d(18px,-190px,0) rotate(50deg); opacity:0; }
        }
        .spark:nth-child(1){ left: 10%; animation-delay:0s }
        .spark:nth-child(2){ left: 22%; animation-delay:.2s }
        .spark:nth-child(3){ left: 35%; animation-delay:.4s }
        .spark:nth-child(4){ left: 50%; animation-delay:.1s }
        .spark:nth-child(5){ left: 66%; animation-delay:.35s }
        .spark:nth-child(6){ left: 80%; animation-delay:.55s }
        .spark:nth-child(7){ left: 92%; animation-delay:.25s }

        .ringWrap{ width: 64px; height: 64px; position: relative; flex-shrink: 0; }
        .ring{
          width:100%; height:100%;
          border-radius:50%;
          border: 3px solid rgba(255,255,255,.9);
          border-top: 3px solid rgba(255,255,255,.2);
          animation: spin 1.1s linear infinite;
        }
        @keyframes spin{ to{ transform: rotate(360deg) } }
        .tick{
          position:absolute; inset:0;
          display:flex; align-items:center; justify-content:center;
          font-size: 28px; font-weight: 900;
          color: #fff;
          text-shadow: 0 6px 18px rgba(0,0,0,.25);
          animation: tickPop 1.2s ease-in-out infinite;
        }
        @keyframes tickPop{ 50%{ transform: scale(1.12) } }

        .orderDetailBox{
          background: rgba(255,255,255,.9);
          border-radius: 16px;
          padding: 12px;
          color: #5a4300;
        }
      `}</style>

      <div className="row g-4">
        {/* LEFT */}
        <div className="col-lg-7">
          <div className="p-4 goldCard">
            <h4 className="fw-bold mb-3">Checkout</h4>

            {err && (
              <div className="alert alert-warning" style={{ borderRadius: 14 }}>
                {err}
              </div>
            )}

            <div className="mb-3">
              <label className="form-label fw-semibold">
                Full Name<span className="reqStar">*</span>
              </label>
              <input
                className="form-control"
                placeholder="Enter full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {name && !isValidName(name) && (
                <div className="text-danger tinyErr">Name required (min 2 letters)</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">
                Phone<span className="reqStar">*</span>
              </label>
              <input
                className="form-control"
                placeholder="10 digit phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              {phone && !isValidPhone(phone) && (
                <div className="text-danger tinyErr">Valid 10-digit phone required</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">
                Full Address<span className="reqStar">*</span>
              </label>
              <textarea
                className="form-control"
                rows={4}
                placeholder="House/Street/Area/City/Pincode"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              {address && !isValidAddress(address) && (
                <div className="text-danger tinyErr">Full address required (min 10 characters)</div>
              )}
            </div>

            <hr className="my-4" />

            <h5 className="fw-bold mb-3">Payment Method</h5>

            <div className="d-flex flex-wrap gap-2 mb-3">
              <div className={`payPill ${payMethod === "cod" ? "active" : ""}`} onClick={() => setPayMethod("cod")}>
                <span className="badge bg-dark">COD</span>
                <span className="fw-semibold">Cash on Delivery</span>
              </div>

              <div className={`payPill ${payMethod === "upi" ? "active" : ""}`} onClick={() => setPayMethod("upi")}>
                <span className="badge bg-dark">UPI</span>
                <span className="fw-semibold">UPI Payment</span>
              </div>

              <div className={`payPill ${payMethod === "card" ? "active" : ""}`} onClick={() => setPayMethod("card")}>
                <span className="badge bg-dark">CARD</span>
                <span className="fw-semibold">Debit/Credit Card</span>
              </div>
            </div>

            {payMethod === "upi" && (
              <div className="mb-3">
                <label className="form-label fw-semibold">
                  UPI ID<span className="reqStar">*</span>
                </label>
                <input
                  className="form-control"
                  placeholder="example: meet@okicici"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                />
                {upiId && !isValidUpi(upiId) && (
                  <div className="text-danger tinyErr">Valid UPI required</div>
                )}
              </div>
            )}

            {payMethod === "card" && (
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label fw-semibold">
                    Card Number<span className="reqStar">*</span>
                  </label>
                  <input
                    className="form-control"
                    placeholder="1234 5678 9012 3456"
                    value={card.number}
                    onChange={(e) => setCard((p) => ({ ...p, number: e.target.value }))}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label fw-semibold">
                    Name on Card<span className="reqStar">*</span>
                  </label>
                  <input
                    className="form-control"
                    placeholder="Card holder name"
                    value={card.name}
                    onChange={(e) => setCard((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>

                <div className="col-6">
                  <label className="form-label fw-semibold">
                    Expiry (MM/YY)<span className="reqStar">*</span>
                  </label>
                  <input
                    className="form-control"
                    placeholder="MM/YY"
                    value={card.exp}
                    onChange={(e) => setCard((p) => ({ ...p, exp: e.target.value }))}
                  />
                </div>

                <div className="col-6">
                  <label className="form-label fw-semibold">
                    CVV<span className="reqStar">*</span>
                  </label>
                  <input
                    className="form-control"
                    placeholder="123"
                    value={card.cvv}
                    onChange={(e) => setCard((p) => ({ ...p, cvv: e.target.value }))}
                  />
                </div>

                {Object.values(card).some(Boolean) && !isValidCard(card) && (
                  <div className="col-12 text-danger" style={{ fontSize: 12 }}>
                    Card details invalid (number/name/expiry MM/YY/cvv)
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT */}
        <div className="col-lg-5">
          <div className="p-4 goldCard">
            <h5 className="fw-bold mb-3">Order Summary</h5>

            {cartItems.length === 0 ? (
              <div className="text-center py-4">
                <h6 className="text-muted">Cart empty 🧺</h6>
                <button className="btn btn-dark mt-2" onClick={() => navigate("/filter/shop")}>
                  Continue Shopping
                </button>
              </div>
            ) : (
              <>
                <div className="d-flex flex-column gap-3" style={{ maxHeight: 360, overflow: "auto" }}>
                  {cartItems.map((i, idx) => (
                    <div key={`${i.id}-${i.size || "nosize"}-${idx}`} className="d-flex gap-3 align-items-center">
                      <img
                        src={i.image}
                        alt={i.name}
                        style={{ width: 64, height: 72, objectFit: "cover", borderRadius: 12 }}
                      />
                      <div className="flex-grow-1">
                        <div className="fw-semibold" style={{ fontSize: 14 }}>
                          {i.name}
                        </div>
                        <div className="text-muted" style={{ fontSize: 12 }}>
                          Size: <b>{i.size || "-"}</b> • Qty: <b>{i.qty || 1}</b>
                        </div>
                        <div className="fw-bold">₹{i.price}</div>
                      </div>
                      <div className="fw-bold">
                        ₹{(Number(i.price) || 0) * (Number(i.qty) || 1)}
                      </div>
                    </div>
                  ))}
                </div>

                <hr className="my-3" />

                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Items</span>
                  <span className="fw-semibold">{cartItems.length}</span>
                </div>

                <div className="d-flex justify-content-between mb-3">
                  <span className="text-muted">Total</span>
                  <span className="fw-bold">₹{liveTotal}</span>
                </div>

                <button
                  className="btn btn-dark w-100"
                  onClick={placeOrder}
                  disabled={isPaying || !canPlaceOrder}
                >
                  {isPaying ? (
                    <span className="d-flex justify-content-center align-items-center gap-2">
                      <span className="spinner-border spinner-border-sm" role="status" />
                      Processing Payment...
                    </span>
                  ) : (
                    "Place Order"
                  )}
                </button>

                {!canPlaceOrder && (
                  <div className="text-muted mt-2" style={{ fontSize: 12 }}>
                    ⚠ Fill all required details to place order
                  </div>
                )}

                <button
                  className="btn btn-outline-dark w-100 mt-2"
                  onClick={() => navigate("/filter/shop")}
                  disabled={isPaying}
                >
                  Continue Shopping
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ✅ SUCCESS POPUP */}
      {successOpen && lastOrder && (
        <div className="successOverlay" onClick={() => setSuccessOpen(false)}>
          <div className="successBox" onClick={(e) => e.stopPropagation()}>
            <div className="sparkles">
              {Array.from({ length: 7 }).map((_, i) => (
                <span key={i} className="spark">✦</span>
              ))}
            </div>

            <div className="p-4">
              <div className="d-flex align-items-center gap-3">
                <div className="ringWrap">
                  <div className="ring" />
                  <div className="tick">✓</div>
                </div>

                <div>
                  <div className="fw-bold" style={{ fontSize: 20, color: "#fff" }}>
                    Order Placed Successfully!
                  </div>
                  <div style={{ color: "rgba(255,255,255,.92)", fontSize: 13 }}>
                    Order ID: <b>{lastOrderId}</b>
                  </div>
                </div>
              </div>

              <div className="mt-3 orderDetailBox">
                Payment:{" "}
                <span className="text-dark">
                  {lastOrder.payment.method === "cod"
                    ? "Cash on Delivery"
                    : lastOrder.payment.method === "upi"
                    ? `UPI (${lastOrder.payment.upiId})`
                    : `Card (**** ${lastOrder.payment.cardLast4})`}
                </span>
                <br />
                Total: <span className="text-dark">₹{lastOrder.total}</span>
              </div>

              {/* ✅ View Order details IN SAME POPUP */}
              {showOrderDetails && (
                <div className="orderDetailBox mt-3">
                  <div className="fw-bold mb-2">Customer</div>
                  <div style={{ fontSize: 13 }}>
                    <div><b>Name:</b> {lastOrder.customer.name}</div>
                    <div><b>Phone:</b> {lastOrder.customer.phone}</div>
                    <div><b>Address:</b> {lastOrder.customer.address}</div>
                  </div>

                  <hr />

                  <div className="fw-bold mb-2">Items</div>
                  <div className="d-flex flex-column gap-2" style={{ maxHeight: 220, overflow: "auto" }}>
                    {lastOrder.items.map((it, idx) => (
                      <div key={`${it.id}-${it.size || "nosize"}-${idx}`} className="d-flex gap-2 align-items-center">
                        <img
                          src={it.image}
                          alt={it.name}
                          style={{ width: 46, height: 54, borderRadius: 10, objectFit: "cover" }}
                        />
                        <div className="flex-grow-1" style={{ fontSize: 13 }}>
                          <div className="fw-semibold">{it.name}</div>
                          <div className="text-muted">
                            Size: <b>{it.size || "-"}</b> • Qty: <b>{it.qty || 1}</b>
                          </div>
                        </div>
                        <div className="fw-bold" style={{ fontSize: 13 }}>
                          ₹{(Number(it.price) || 0) * (Number(it.qty) || 1)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <hr />
                  <div className="d-flex justify-content-between">
                    <span className="fw-semibold">Grand Total</span>
                    <span className="fw-bold">₹{lastOrder.total}</span>
                  </div>
                </div>
              )}

              <div className="d-flex flex-wrap gap-2 mt-3">
                <button className="btn btn-dark flex-grow-1" onClick={() => navigate("/")}>
                  Go Home
                </button>

                <button
                  className="btn btn-outline-dark flex-grow-1"
                  onClick={() => setShowOrderDetails((s) => !s)}
                >
                  {showOrderDetails ? "Hide Details" : "View Order"}
                </button>
              </div>

              <button
                className="btn btn-link w-100 mt-2"
                style={{ color: "rgba(255,255,255,.96)", fontWeight: 800, textDecoration: "none" }}
                onClick={() => setSuccessOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
