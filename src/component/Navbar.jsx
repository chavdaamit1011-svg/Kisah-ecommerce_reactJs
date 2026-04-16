import React, { useEffect, useRef, useState } from "react";
import { Navbar, Nav, Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import Api from "./service/Api";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AddTocart from "./pages/AddTocart";

const MyNavbar = () => {
  const navigate = useNavigate();

  const [shopOpen, setShopOpen] = useState(false);
  const [hoverItem, setHoverItem] = useState(null);
  const [activeLeft, setActiveLeft] = useState("CATEGORY");
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth > 991);

  // ========= AUTH =========
  const [authUser, setAuthUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("authUser")) || null;
    } catch {
      return null;
    }
  });
  const isLoggedIn = !!authUser;

  // ✅ ONLY EMAIL LOWERCASE (same as all pages)
  const getEmailFrom = (u) => String(u?.email || "").toLowerCase();
  const cartKeyOf = (u) => {
    const email = getEmailFrom(u);
    return email ? `cart_${email}` : null;
  };
  const wishKeyOf = (u) => {
    const email = getEmailFrom(u);
    return email ? `whislist_${email}` : null;
  };

  // ========= Login/Signup Modal =========
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState("login");
  const [authMsg, setAuthMsg] = useState("");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);

  const openAuthModal = (tab = "login") => {
    setAuthTab(tab);
    setAuthModalOpen(true);
    setAuthMsg("");
    setLoginOpen(false);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
    setAuthMsg("");
    setAuthForm({ name: "", email: "", password: "" });
  };

  // ✅ Productpage se popup open karne wala event listen
  useEffect(() => {
    const handler = (e) => {
      const tab = e?.detail?.tab || "login";
      openAuthModal(tab);
    };
    window.addEventListener("openAuthModal", handler);
    return () => window.removeEventListener("openAuthModal", handler);
    // eslint-disable-next-line
  }, []);

  // ========= Users load =========
  useEffect(() => {
    let ignore = false;

    const loadUsers = async () => {
      try {
        setUsersLoading(true);

        try {
          const res = await Api.get("/users");
          if (!ignore) setUsers(res.data || []);
          return;
        } catch { }

        const res2 = await Api.get("/products");
        const data = res2.data;
        const maybeUsers = Array.isArray(data?.users) ? data.users : [];
        if (!ignore) setUsers(maybeUsers);
      } catch {
        if (!ignore) setUsers([]);
      } finally {
        if (!ignore) setUsersLoading(false);
      }
    };

    loadUsers();
    return () => {
      ignore = true;
    };
  }, []);

  const doLogin = (e) => {
    e.preventDefault();
    setAuthMsg("");

    const email = authForm.email.trim().toLowerCase();
    const pass = authForm.password;

    if (!email || !pass) {
      setAuthMsg("⚠ Email & Password fill kar");
      return;
    }

    const found = users.find(
      (u) => String(u.email || "").toLowerCase() === email && String(u.password || "") === pass
    );

    if (!found) {
      setAuthMsg("❌ Invalid email/password");
      return;
    }

    const payload = {
      id: found.id ?? found.email,
      name: found.name || "User",
      email: found.email,
      role: found.role || "user",
    };

    localStorage.setItem("authUser", JSON.stringify(payload));
    setAuthUser(payload);

    window.dispatchEvent(new Event("authChanged"));
    setAuthMsg("✅ Login successful");
    setTimeout(() => closeAuthModal(), 250);
  };

  const doSignup = async (e) => {
    e.preventDefault();
    setAuthMsg("");

    const name = authForm.name.trim();
    const email = authForm.email.trim().toLowerCase();
    const pass = authForm.password;

    if (!name || !email || !pass) {
      setAuthMsg("⚠ All fields fill kar");
      return;
    }

    const exist = users.some((u) => String(u.email || "").toLowerCase() === email);
    if (exist) {
      setAuthMsg("⚠ Email already exists");
      return;
    }

    try {
      const res = await Api.post("/users", { name, email, password: pass, role: "user" });
      const newUser = res.data;
      setUsers((prev) => [...prev, newUser]);
      setAuthMsg("✅ Signup done! Ab login karo.");
      setAuthTab("login");
      setAuthForm({ name: "", email: "", password: "" });
    } catch {
      setAuthMsg("❌ Signup API not working (json-server POST enable karo)");
    }
  };

  // ========= Offcanvas open/close (same as your code) =========
  const cartInstRef = useRef(null);

  const hardCloseOffcanvas = (el) => {
    if (!el) return;
    el.classList.remove("show");
    el.style.visibility = "hidden";
    el.setAttribute("aria-hidden", "true");

    document.querySelectorAll(".offcanvas-backdrop").forEach((b) => b.remove());
    document.body.classList.remove("offcanvas-backdrop", "modal-open");
    document.body.style.overflow = "";
    document.body.style.paddingRight = "";
  };

  // ========= Counts + Cart state =========
  const [cartCount, setCartCount] = useState(0);
  const [wishCount, setWishCount] = useState(0);
  const [cartItems, setCartItems] = useState([]);

  const loadCartItems = (u = authUser) => {
    const key = cartKeyOf(u);
    if (!key) {
      setCartItems([]);
      return;
    }
    const cart = JSON.parse(localStorage.getItem(key)) || [];
    setCartItems(cart);
  };

  const refreshCounts = (u = authUser) => {
    const cKey = cartKeyOf(u);
    const wKey = wishKeyOf(u);

    if (!cKey || !wKey) {
      setCartCount(0);
      setWishCount(0);
      return;
    }

    const cart = JSON.parse(localStorage.getItem(cKey)) || [];
    const wish = JSON.parse(localStorage.getItem(wKey)) || [];
    setCartCount(cart.reduce((s, i) => s + (Number(i.qty) || 1), 0));
    setWishCount(wish.length);
  };

  const openCartOffcanvas = () => {
    if (!isLoggedIn) {
      openAuthModal("login");
      return;
    }

    const el = document.getElementById("cartOffcanvas");
    if (!el) return;

    loadCartItems(authUser);

    const bs = window.bootstrap;
    if (bs?.Offcanvas) {
      cartInstRef.current = bs.Offcanvas.getOrCreateInstance(el, { backdrop: true, scroll: false });
      cartInstRef.current.show();
    } else {
      el.classList.add("show");
      el.style.visibility = "visible";
      el.setAttribute("aria-modal", "true");
      el.setAttribute("role", "dialog");
    }
  };

  const closeCartOffcanvas = () => {
    const el = document.getElementById("cartOffcanvas");
    if (!el) return;

    const bs = window.bootstrap;
    const inst =
      cartInstRef.current ||
      bs?.Offcanvas?.getInstance?.(el) ||
      bs?.Offcanvas?.getOrCreateInstance?.(el);

    if (inst?.hide) {
      inst.hide();
      setTimeout(() => {
        document.querySelectorAll(".offcanvas-backdrop").forEach((b) => b.remove());
        document.body.style.overflow = "";
        document.body.style.paddingRight = "";
      }, 50);
      return;
    }

    hardCloseOffcanvas(el);
  };

  const logout = () => {
    closeCartOffcanvas();
    localStorage.removeItem("authUser");
    setAuthUser(null);
    window.dispatchEvent(new Event("authChanged"));
    setCartCount(0);
    setWishCount(0);
    setCartItems([]);
  };

  // ✅ listeners ONLY ONCE
  useEffect(() => {
    refreshCounts(authUser);
    loadCartItems(authUser);

    const onAuth = () => {
      let u = null;
      try {
        u = JSON.parse(localStorage.getItem("authUser")) || null;
      } catch {
        u = null;
      }
      setAuthUser(u);
      refreshCounts(u);
      loadCartItems(u);
    };

    const onCart = () => {
      let u = null;
      try {
        u = JSON.parse(localStorage.getItem("authUser")) || null;
      } catch {
        u = null;
      }
      refreshCounts(u);
      loadCartItems(u);
    };

    const onWish = () => {
      let u = null;
      try {
        u = JSON.parse(localStorage.getItem("authUser")) || null;
      } catch {
        u = null;
      }
      refreshCounts(u);
    };

    window.addEventListener("authChanged", onAuth);
    window.addEventListener("cartUpdated", onCart);
    window.addEventListener("wishlistUpdated", onWish);

    return () => {
      window.removeEventListener("authChanged", onAuth);
      window.removeEventListener("cartUpdated", onCart);
      window.removeEventListener("wishlistUpdated", onWish);
    };
    // eslint-disable-next-line
  }, []);

  // ========= Cart actions =========
  const saveCart = (updated) => {
    const key = cartKeyOf(authUser);
    if (!key) return;

    localStorage.setItem(key, JSON.stringify(updated));
    setCartItems(updated);
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const sameKey = (aId, aSize, bId, bSize) =>
    String(aId) === String(bId) && String(aSize || "") === String(bSize || "");

  const incQty = (id, size) => {
    const updated = cartItems.map((i) =>
      sameKey(i.id, i.size, id, size)
        ? { ...i, qty: (Number(i.qty) || 1) + 1 }
        : i
    );
    saveCart(updated);
  };

  const decQty = (id, size) => {
    const updated = cartItems
      .map((i) =>
        sameKey(i.id, i.size, id, size)
          ? { ...i, qty: (Number(i.qty) || 1) - 1 }
          : i
      )
      .filter((i) => (Number(i.qty) || 1) > 0);
    saveCart(updated);
  };

  const removeItem = (id, size) => {
    const updated = cartItems.filter((i) => !sameKey(i.id, i.size, id, size));
    saveCart(updated);
  };


  const total = cartItems.reduce((sum, i) => {
    const price = Number(i.price) || 0;
    const qty = Number(i.qty) || 1;
    return sum + price * qty;
  }, 0);

  const goWishlist = () => {
    if (!isLoggedIn) {
      openAuthModal("login");
      return;
    }
    navigate("/whislist");
  };

  // ========= responsive =========
  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth > 991);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const underlineStyle = (active) => ({
    position: "absolute",
    bottom: "-6px",
    left: 0,
    height: "2px",
    width: active ? "100%" : "0%",
    background: "#f4a3a3",
    transition: "0.3s",
  });

  const handletype = (value) => navigate(`/filter/${value}`);

  // searchbar
  const inputref = useRef(null);
  const handleinput = () => {
    const value = inputref.current?.value || "";
    navigate(`/search/${value}`);
    setShowMobileSearch(false);
  };

  return (
    <>
      <Navbar bg="white" expand="lg" style={{ borderBottom: "1px solid #eee", position: "relative", zIndex: 1000 }}>
        <Container fluid>
          <Navbar.Brand onClick={() => navigate("/")}>
            <img
              src="https://kisah.in/cdn/shop/files/Group_63_1.png?v=1715841265&width=300"
              alt="logo"
              style={{ height: "40px", cursor: "pointer" }}
            />
          </Navbar.Brand>

          <Navbar.Toggle />
          <Navbar.Collapse>
            <Nav className="mx-auto" style={{ gap: "30px" }}>
              {/* SHOP */}
              <div
                onMouseEnter={() => isDesktop && setShopOpen(true)}
                onMouseLeave={() => isDesktop && setShopOpen(false)}
                onClick={() => !isDesktop && setShopOpen(!shopOpen)}
                style={{ position: "relative" }}
              >
                <span style={{ cursor: "pointer", fontWeight: 500 }}>SHOP</span>
                <div
                  style={{
                    position: "absolute",
                    bottom: "-6px",
                    left: 0,
                    height: "2px",
                    width: shopOpen ? "100%" : "0%",
                    background: "#f4a3a3",
                    transition: "0.3s",
                  }}
                />

                {shopOpen && (
                  <div
                    style={{
                      position: isDesktop ? "fixed" : "static",
                      top: isDesktop ? "42px" : "auto",
                      left: 0,
                      width: "100%",
                      background: "#fff",
                      padding: isDesktop ? "30px 80px" : "20px",
                      boxShadow: "0 15px 40px rgba(0,0,0,0.15)",
                      display: "flex",
                      flexDirection: isDesktop ? "row" : "column",
                      gap: "30px",
                      animation: "fadeDown 0.3s ease",
                    }}
                  >
                    <div
                      style={{
                        width: isDesktop ? "240px" : "100%",
                        background: "#fdeeee",
                        padding: "20px",
                        display: isDesktop ? "block" : "flex",
                        gap: "20px",
                        justifyContent: "space-around",
                      }}
                    >
                      <p onMouseEnter={() => setActiveLeft("CATEGORY")} style={{ cursor: "pointer", fontWeight: activeLeft === "CATEGORY" ? 600 : 400 }}>
                        SHOP BY CATEGORY
                      </p>
                      <p onMouseEnter={() => setActiveLeft("OCCASION")} style={{ cursor: "pointer", fontWeight: activeLeft === "OCCASION" ? 600 : 400 }}>
                        SHOP BY OCCASION
                      </p>
                      <p onMouseEnter={() => setActiveLeft("COLLECTION")} style={{ cursor: "pointer", fontWeight: activeLeft === "COLLECTION" ? 600 : 400 }}>
                        SHOP BY COLLECTION
                      </p>
                    </div>

                    <div
                      style={{
                        flex: 1,
                        display: "flex",
                        justifyContent: isDesktop ? "space-between" : "flex-start",
                        gap: "20px",
                        overflowX: isDesktop ? "visible" : "auto",
                      }}
                    >
                      {activeLeft === "CATEGORY" && (
                        <>
                          <div style={{ cursor: "pointer" }} onClick={() => handletype("mehendi")}>
                            <img src="https://kisah.in/cdn/shop/files/Mehendi.jpg" width="120" height="170" alt="" />
                            <p>Mehendi</p>
                          </div>
                          <div style={{ cursor: "pointer" }} onClick={() => handletype("haldi")}>
                            <img src="https://kisah.in/cdn/shop/files/Haldi.jpg" width="120" height="170" alt="" />
                            <p>Haldi</p>
                          </div>
                          <div style={{ cursor: "pointer" }} onClick={() => handletype("reception")}>
                            <img src="https://kisah.in/cdn/shop/files/KA-0005-5438-T303-01.jpg?v=1757061421&width=5000" width="120" height="170" alt="" />
                            <p>Reception</p>
                          </div>
                        </>
                      )}

                      {activeLeft === "OCCASION" && (
                        <>
                          <div style={{ cursor: "pointer" }} onClick={() => handletype("wedding")}>
                            <img src="https://kisah.in/cdn/shop/files/Wedding.jpg" width="120" height="170" alt="" />
                            <p>Wedding</p>
                          </div>
                          <div style={{ cursor: "pointer" }} onClick={() => handletype("sangeet")}>
                            <img src="https://kisah.in/cdn/shop/files/Sangeet.jpg" width="120" height="170" alt="" />
                            <p>Sangeet</p>
                          </div>
                        </>
                      )}

                      {activeLeft === "COLLECTION" && (
                        <div style={{ cursor: "pointer" }} onClick={() => handletype("festive")}>
                          <img src="https://kisah.in/cdn/shop/files/KA-0837-D117.jpg" width="120" height="170" alt="" />
                          <p>Festive</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div
                onMouseEnter={() => setHoverItem("NEW")}
                onMouseLeave={() => setHoverItem(null)}
                style={{ position: "relative", cursor: "pointer", fontWeight: 500 }}
                onClick={() => handletype("new_arrivals")}
              >
                NEW ARRIVALS
                <div style={underlineStyle(hoverItem === "NEW")} />
              </div>

              <div
                onMouseEnter={() => setHoverItem("KIDS")}
                onMouseLeave={() => setHoverItem(null)}
                onClick={() => handletype("kids")}
                style={{ position: "relative", cursor: "pointer", fontWeight: 500 }}
              >
                KIDS
                <div style={underlineStyle(hoverItem === "KIDS")} />
              </div>

              <div
                onMouseEnter={() => setHoverItem("TRENDING")}
                onMouseLeave={() => setHoverItem(null)}
                onClick={() => handletype("new_arrivals")}
                style={{ position: "relative", cursor: "pointer", fontWeight: 500 }}
              >
                TRENDING NOW
                <div style={underlineStyle(hoverItem === "TRENDING")} />
              </div>
            </Nav>

            {/* RIGHT ICONS */}
            <div style={{ display: "flex", gap: "22px", justifyContent: "flex-end", alignItems: "center" }}>
              <button className="btn nav-link" onClick={() => setShowMobileSearch(!showMobileSearch)}>
                <i className="bi bi-search fs-5"></i>
              </button>

              <button className="btn nav-link position-relative" onClick={goWishlist}>
                <i className="bi bi-heart" />
                {isLoggedIn && wishCount > 0 && (
                  <span style={{ position: "absolute", top: 2, right: 2, background: "#d9534f", color: "#fff", fontSize: 10, padding: "2px 6px", borderRadius: 999, lineHeight: 1 }}>
                    {wishCount}
                  </span>
                )}
              </button>

              <button className="btn nav-link position-relative" onClick={openCartOffcanvas} type="button">
                <i className="bi bi-bag" />
                {isLoggedIn && cartCount > 0 && (
                  <span style={{ position: "absolute", top: 2, right: 2, background: "#000", color: "#fff", fontSize: 10, padding: "2px 6px", borderRadius: 999, lineHeight: 1 }}>
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Login dropdown */}
              <div
                onMouseEnter={() => isDesktop && setLoginOpen(true)}
                onMouseLeave={() => isDesktop && setLoginOpen(false)}
                style={{ position: "relative" }}
              >
                <div onClick={() => !isDesktop && setLoginOpen(!loginOpen)} style={{ padding: "7px 18px", cursor: "pointer" }}>
                  <i className="bi bi-person fs-5" />
                </div>

                <div
                  style={{
                    position: "absolute",
                    top: "115%",
                    right: 0,
                    width: "200px",
                    background: "#fff",
                    boxShadow: "0 18px 40px rgba(0,0,0,0.18)",
                    opacity: loginOpen ? 1 : 0,
                    visibility: loginOpen ? "visible" : "hidden",
                    transform: loginOpen ? "translateY(0)" : "translateY(10px)",
                    transition: "0.3s",
                    borderRadius: 12,
                    overflow: "hidden",
                  }}
                >
                  {!isLoggedIn ? (
                    <>
                      <div onClick={() => openAuthModal("login")} style={{ padding: "14px", cursor: "pointer" }}>
                        Login
                      </div>
                      <div onClick={() => openAuthModal("signup")} style={{ padding: "14px", cursor: "pointer" }}>
                        Sign Up
                      </div>
                    </>
                  ) : (
                    <>
                      <div style={{ padding: "12px 14px", borderBottom: "1px solid #eee" }}>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{authUser.name}</div>
                        <div style={{ fontSize: 12, color: "#666" }}>{authUser.email}</div>
                      </div>

                      {authUser?.role === "admin" && (
                        <div
                          onClick={() => {
                            setLoginOpen(false);
                            navigate("/admin");
                          }}
                          style={{ padding: "14px", cursor: "pointer", fontWeight: 700 }}
                        >
                          Admin Panel
                        </div>
                      )}

                      <div onClick={logout} style={{ padding: "14px", cursor: "pointer", color: "#d9534f", fontWeight: 700 }}>
                        Logout
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </Navbar.Collapse>
        </Container>

        <style>{`
          @keyframes fadeDown {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }

          @keyframes goldPulse {
            0% { box-shadow: 0 0 0 rgba(212,175,55,0.0); }
            50% { box-shadow: 0 0 35px rgba(212,175,55,0.25); }
            100% { box-shadow: 0 0 0 rgba(212,175,55,0.0); }
          }
        `}</style>
      </Navbar>

      {/* MOBILE SEARCH */}
      {showMobileSearch && (
        <div className="bg-white shadow-sm px-3 py-2 w-100" style={{ zIndex: 1040 }}>
          <input ref={inputref} type="search" className="form-control rounded-pill" placeholder="Search products..." autoFocus />
          <button className="btn btn-dark mt-2 w-100 rounded-pill" onClick={handleinput}>
            Search
          </button>
        </div>
      )}

      {/* AUTH MODAL */}
      {authModalOpen && (
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 2000 }} onClick={closeAuthModal} />
          <div className="modal d-block" tabIndex="-1" style={{ zIndex: 2001 }}>
            <div className="modal-dialog modal-dialog-centered">
              <div
                className="modal-content"
                style={{
                  borderRadius: 16,
                  background: "linear-gradient(135deg,#fff 0%, #fff8dc 55%, #fff 100%)",
                  animation: "goldPulse 2.2s ease-in-out infinite",
                }}
              >
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">{authTab === "login" ? "Login" : "Sign Up"}</h5>
                  <button className="btn-close" onClick={closeAuthModal}></button>
                </div>

                <div className="modal-body">
                  <div className="d-flex gap-2 mb-3">
                    <button
                      className={`btn w-50 ${authTab === "login" ? "btn-dark" : "btn-outline-dark"}`}
                      onClick={() => setAuthTab("login")}
                      type="button"
                    >
                      Login
                    </button>
                    <button
                      className={`btn w-50 ${authTab === "signup" ? "btn-dark" : "btn-outline-dark"}`}
                      onClick={() => setAuthTab("signup")}
                      type="button"
                    >
                      Sign Up
                    </button>
                  </div>

                  {usersLoading && (
                    <div className="text-center py-2">
                      <div className="spinner-border" role="status" />
                    </div>
                  )}

                  {authMsg && (
                    <div className="alert alert-warning py-2" style={{ borderRadius: 12 }}>
                      {authMsg}
                    </div>
                  )}

                  {authTab === "login" ? (
                    <Login authForm={authForm} setAuthForm={setAuthForm} doLogin={doLogin} setAuthTab={setAuthTab} />
                  ) : (
                    <Signup authForm={authForm} setAuthForm={setAuthForm} doSignup={doSignup} setAuthTab={setAuthTab} />
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ✅ AddToCart component (UI same, just moved out) */}
      <AddTocart
        isLoggedIn={isLoggedIn}
        cartItems={cartItems}
        total={total}
        openAuthModal={openAuthModal}
        closeCartOffcanvas={closeCartOffcanvas}
        incQty={incQty}
        decQty={decQty}
        removeItem={removeItem}
        onContinueShopping={() => {
          closeCartOffcanvas();
          navigate("/filter/shop");
          
        }}
      />
    </>
  );
};

export default MyNavbar;
