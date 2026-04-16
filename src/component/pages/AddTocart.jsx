import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";

export default function AddTocart({
  isLoggedIn,
  cartItems,
  total,
  openAuthModal,
  closeCartOffcanvas,
  incQty,
  decQty,
  removeItem,
  onContinueShopping,
}) {
  const navigate = useNavigate();

  const totalQty = useMemo(() => {
    return (cartItems || []).reduce((s, i) => s + (Number(i.qty) || 1), 0);
  }, [cartItems]);

  return (
    <div
      className="offcanvas offcanvas-end"
      tabIndex="-1"
      id="cartOffcanvas"
      aria-labelledby="cartOffcanvasLabel"
      style={{ width: 420, maxWidth: "92vw" }}
    >
      <div className="offcanvas-header">
        <h5 className="offcanvas-title fw-bold" id="cartOffcanvasLabel">
          My Cart
          {isLoggedIn && totalQty > 0 && (
            <span
              style={{
                marginLeft: 10,
                padding: "4px 10px",
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 800,
                color: "#5a4300",
                background: "linear-gradient(135deg,#fff8dc,#d4af37)",
                boxShadow: "0 6px 18px rgba(212,175,55,0.22)",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
              title="Total items"
            >
              🛒 {totalQty}
            </span>
          )}
        </h5>

        <button
          type="button"
          className="btn-close"
          data-bs-dismiss="offcanvas"
          aria-label="Close"
          onClick={closeCartOffcanvas}
        />
      </div>

      <div className="offcanvas-body d-flex flex-column gap-3" style={{ position: "relative" }}>
        <style>{`


  .qtyBadge{
            position: relative;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-width: 34px;
            height: 28px;
            padding: 0 10px;
            border-radius: 999px;
            font-weight: 900;
            font-size: 12px;
            color: #5a4300;
            background: linear-gradient(135deg,#fff8dc,#d4af37);
            box-shadow: 0 8px 20px rgba(212,175,55,0.25);
            overflow: hidden;
          }
  /* ===== GOLD + RED FLOW (DEFAULT ALWAYS ON) ===== */
  .goldFlow {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
    z-index: 1;
  }

  /* ✅ bottom golden light */
  .goldFlow::before{
    content:"";
    position:absolute;
    left:-20%;
    right:-20%;
    bottom:-25%;
    height:55%;
    background:
      radial-gradient(ellipse at center,
        rgba(212,175,55,0.42) 0%,
        rgba(212,175,55,0.18) 35%,
        rgba(255,255,255,0.06) 55%,
        rgba(212,175,55,0) 80%
      );
    filter: blur(6px);
    animation: glowBreath 3.8s ease-in-out infinite;
    transform-origin: bottom center;
  }

  /* ✅ thin shine beams */
  .goldFlow::after{
    content:"";
    position:absolute;
    inset:0;
    background:
      linear-gradient(90deg,
        rgba(212,175,55,0) 0%,
        rgba(212,175,55,0.06) 18%,
        rgba(255,255,255,0.08) 32%,
        rgba(212,175,55,0.04) 48%,
        rgba(255,59,59,0.03) 62%,
        rgba(212,175,55,0.06) 78%,
        rgba(212,175,55,0) 100%
      );
    mix-blend-mode: screen;
    opacity: .75;
    animation: beamSweep 6.5s ease-in-out infinite;
  }

  @keyframes glowBreath{
    0%{ opacity:.55; transform: scale(0.98); }
    50%{ opacity:1; transform: scale(1.04); }
    100%{ opacity:.6; transform: scale(0.99); }
  }

  @keyframes beamSweep{
    0%{ transform: translateX(-10%); opacity:.55; }
    50%{ transform: translateX(10%); opacity:.9; }
    100%{ transform: translateX(-6%); opacity:.6; }
  }

  /* base particle */
  .goldFlow .spark {
    position: absolute;
    bottom: -30px;
    opacity: 0;
    will-change: transform, opacity;
    filter: drop-shadow(0 10px 18px rgba(212,175,55,0.25));
  }

  /* ✅ golden dot */
  .goldFlow .spark.dot{
    width: 10px;
    height: 10px;
    border-radius: 999px;
    background: radial-gradient(circle, #fff8dc 0%, #d4af37 55%, rgba(212,175,55,0) 100%);
  }

  /* ✅ red dot */
  .goldFlow .spark.redDot{
    width: 8px;
    height: 8px;
    border-radius: 999px;
    background: radial-gradient(circle, #ffe5e5 0%, #ff3b3b 55%, rgba(255,59,59,0) 100%);
    filter: drop-shadow(0 10px 18px rgba(255,59,59,0.18));
  }

  /* ✅ golden star */
  .goldFlow .spark.star{
    font-size: 15px;
    color: rgba(212,175,55,0.95);
    text-shadow: 0 10px 25px rgba(212,175,55,0.35);
  }

  /* ✅ red sparkle */
  .goldFlow .spark.redStar{
    font-size: 13px;
    color: rgba(255,59,59,0.9);
    text-shadow: 0 10px 22px rgba(255,59,59,0.28);
  }

  /* ✅ UP + wave right-left + slow */
  @keyframes flyUpWave {
    0%   { transform: translate3d(0, 0, 0) scale(0.9) rotate(0deg); opacity: 0; }
    12%  { opacity: 0.95; }
    35%  { transform: translate3d(18px, -120px, 0) scale(1.06) rotate(10deg); }
    60%  { transform: translate3d(-16px, -240px, 0) scale(1.14) rotate(-12deg); }
    85%  { transform: translate3d(10px, -340px, 0) scale(1.2) rotate(8deg); opacity: 0.55; }
    100% { transform: translate3d(-6px, -430px, 0) scale(1.24) rotate(-8deg); opacity: 0; }
  }

  /* speeds */
  .spd1{ animation: flyUpWave 3.9s ease-in-out infinite; }
  .spd2{ animation: flyUpWave 4.8s ease-in-out infinite; }
  .spd3{ animation: flyUpWave 5.6s ease-in-out infinite; }

  /* content above */
  .cartContent { position: relative; z-index: 2; }
`}</style>


        <div className="goldFlow">

          {/* ✅ soft mist blobs */}
          <span className="spark dot spd3" style={{ left: "6%", width: 16, height: 16, opacity: 0.6, animationDelay: "0.2s" }} />
          <span className="spark dot spd2" style={{ left: "48%", width: 18, height: 18, opacity: 0.55, animationDelay: "1.0s" }} />
          <span className="spark dot spd3" style={{ left: "92%", width: 14, height: 14, opacity: 0.5, animationDelay: "0.7s" }} />

          {/* GOLD DOTS */}

          <span className="spark dot spd1" style={{ left: "10%", animationDelay: "0.0s" }} />
          <span className="spark dot spd2" style={{ left: "18%", animationDelay: "0.6s" }} />
          <span className="spark dot spd3" style={{ left: "28%", animationDelay: "1.1s" }} />
          <span className="spark dot spd1" style={{ left: "40%", animationDelay: "0.9s" }} />
          <span className="spark dot spd2" style={{ left: "52%", animationDelay: "0.3s" }} />
          <span className="spark dot spd3" style={{ left: "64%", animationDelay: "1.4s" }} />
          <span className="spark dot spd1" style={{ left: "76%", animationDelay: "0.5s" }} />
          <span className="spark dot spd2" style={{ left: "88%", animationDelay: "1.0s" }} />

          {/* GOLD STARS */}
          <span className="spark star spd2" style={{ left: "14%", animationDelay: "0.2s" }}>✦</span>
          <span className="spark star spd3" style={{ left: "34%", animationDelay: "0.8s" }}>✧</span>
          <span className="spark star spd1" style={{ left: "58%", animationDelay: "0.4s" }}>✦</span>
          <span className="spark star spd3" style={{ left: "82%", animationDelay: "1.2s" }}>✧</span>

          {/* RED TOUCH (FEW ONLY) */}
          <span className="spark redDot spd2" style={{ left: "22%", animationDelay: "0.9s" }} />
          <span className="spark redDot spd3" style={{ left: "70%", animationDelay: "0.7s" }} />
          <span className="spark redStar spd3" style={{ left: "46%", animationDelay: "1.3s" }}>✦</span>
        </div>


        {/* ✅ CONTENT */}
        <div className="cartContent d-flex flex-column gap-3" style={{ minHeight: "100%" }}>
          {!isLoggedIn ? (
            <div className="text-center py-4">
              <h6 className="text-muted">Login required to open cart</h6>
              <button className="btn btn-dark mt-2" onClick={() => openAuthModal("login")}>
                Login
              </button>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="text-center py-4">
              <h6 className="text-muted">Your cart is empty 🧺</h6>
              <button className="btn btn-dark mt-2" onClick={onContinueShopping}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <>
              {cartItems.map((item) => (
                <div
                  key={`${item.id}_${item.size || "NA"}`}
                  className="d-flex gap-3 align-items-center border rounded-3 p-2"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: 78, height: 86, objectFit: "cover", borderRadius: 10 }}
                  />

                  <div className="flex-grow-1">
                    <div className="fw-semibold" style={{ fontSize: 14 }}>
                      {item.name}
                    </div>

                    <div style={{ fontSize: 12, color: "#666" }}>
                      Size: <b>{item.size || "-"}</b>
                    </div>

                    <div className="fw-bold">₹{item.price}</div>

                    <div className="qtyWrap">
                      <button
                        className="btn btn-sm btn-outline-dark"
                        onClick={() => decQty(item.id, item.size)}
                      >
                        −
                      </button>

                      <span className="qtyBadge" title="Quantity">
                        {Number(item.qty) || 1}
                      </span>

                      <button
                        className="btn btn-sm btn-outline-dark"
                        onClick={() => incQty(item.id, item.size)}
                      >
                        +
                      </button>

                      <button
                        className="btn btn-sm btn-outline-danger ms-2"
                        onClick={() => removeItem(item.id, item.size)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="fw-bold">
                    ₹{(Number(item.price) || 0) * (Number(item.qty) || 1)}
                  </div>
                </div>
              ))}

              {/* ✅ Bottom stays bottom */}
              <div className="mt-auto pt-3" style={{ borderTop: "1px solid #eee" }}>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Items</span>
                  <span className="fw-semibold">{totalQty}</span>
                </div>

                <div className="d-flex justify-content-between mb-3">
                  <span className="text-muted">Total</span>
                  <span className="fw-bold">₹{total}</span>
                </div>

                <button
                  className="btn btn-dark w-100"
                  onClick={() => {
                    closeCartOffcanvas();
                    navigate("/checkout");
                  }}
                >
                  Checkout
                </button>

                <button className="btn btn-outline-dark w-100 mt-2" onClick={onContinueShopping}>
                  Continue Shopping
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
