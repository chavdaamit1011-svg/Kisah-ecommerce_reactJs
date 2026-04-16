import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Api from "./service/Api";

export default function Adminpanal() {
  const navigate = useNavigate();

  // =========================
  // ✅ ADMIN GUARD
  // =========================
  const [authUser, setAuthUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("authUser")) || null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    // if logout/login changes
    const onAuth = () => {
      try {
        setAuthUser(JSON.parse(localStorage.getItem("authUser")) || null);
      } catch {
        setAuthUser(null);
      }
    };
    window.addEventListener("authChanged", onAuth);
    return () => window.removeEventListener("authChanged", onAuth);
  }, []);

  // not logged in -> home
  useEffect(() => {
    if (!authUser) {
      navigate("/", { replace: true });
      return;
    }
    // not admin -> home
    if (authUser?.role !== "admin") {
      navigate("/", { replace: true });
    }
  }, [authUser, navigate]);

  const logout = () => {
    localStorage.removeItem("authUser");
    window.dispatchEvent(new Event("authChanged"));
    navigate("/", { replace: true });
  };

  // =========================
  // ✅ TABS
  // =========================
  const [tab, setTab] = useState("products"); // products | users

  // =========================
  // ✅ PRODUCTS CRUD
  // =========================
  const [products, setProducts] = useState([]);
  const [pLoading, setPLoading] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [pForm, setPForm] = useState({
    name: "",
    price: "",
    image: "",
    section: "",
    type: "",
  });

  const loadProducts = async () => {
    setPLoading(true);
    try {
      const res = await Api.get("/products");
      setProducts(res.data || []);
    } catch {
      setProducts([]);
    } finally {
      setPLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const resetProductForm = () => {
    setEditingId(null);
    setPForm({ name: "", price: "", image: "", section: "", type: "" });
  };

  const submitProduct = async (e) => {
    e.preventDefault();

    const payload = {
      ...pForm,
      price: Number(pForm.price) || 0,
    };

    try {
      if (editingId) {
        await Api.put(`/products/${editingId}`, { ...payload, id: editingId });
      } else {
        // id auto for json-server (or use Date.now)
        await Api.post("/products", { ...payload, id: Date.now().toString() });
      }

      resetProductForm();
      loadProducts();
    } catch {
      alert("API Error: json-server me /products POST/PUT enable karo");
    }
  };

  const editProduct = (p) => {
    setEditingId(p.id);
    setPForm({
      name: p.name || "",
      price: p.price || "",
      image: p.image || "",
      section: p.section || "",
      type: p.type || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await Api.delete(`/products/${id}`);
      loadProducts();
    } catch {
      alert("API Error: json-server me /products DELETE enable karo");
    }
  };

  // =========================
  // ✅ USERS LIST
  // =========================
  const [users, setUsers] = useState([]);
  const [uLoading, setULoading] = useState(false);

  const loadUsers = async () => {
    setULoading(true);
    try {
      const res = await Api.get("/users");
      setUsers(res.data || []);
    } catch {
      setUsers([]);
    } finally {
      setULoading(false);
    }
  };

  useEffect(() => {
    if (tab === "users") loadUsers();
    // eslint-disable-next-line
  }, [tab]);

  // =========================
  // ✅ UI
  // =========================
  return (
    <div className="container-fluid py-3">
      <div className="row g-3">
        {/* LEFT MENU */}
        <div className="col-12 col-lg-3">
          <div className="border rounded-4 p-3 bg-white">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold m-0">Admin Panel</h5>
              <button className="btn btn-sm btn-outline-dark" onClick={() => navigate("/")}>
                Home
              </button>
            </div>

            <div className="p-2 rounded-3 mb-3" style={{ background: "#f8f9fa" }}>
              <div className="fw-bold" style={{ fontSize: 14 }}>
                {authUser?.name || "Admin"}
              </div>
              <div className="text-muted" style={{ fontSize: 12 }}>
                {authUser?.email}
              </div>
            </div>

            <div className="d-flex flex-column gap-2">
              <button
                className={`btn text-start ${tab === "products" ? "btn-dark" : "btn-outline-dark"}`}
                onClick={() => setTab("products")}
              >
                Products
              </button>

              <button
                className={`btn text-start ${tab === "users" ? "btn-dark" : "btn-outline-dark"}`}
                onClick={() => setTab("users")}
              >
                Users
              </button>

              <button className="btn btn-outline-danger mt-2" onClick={logout}>
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT CONTENT */}
        <div className="col-12 col-lg-9">
          <div className="border rounded-4 p-3 bg-white">
            {/* PRODUCTS TAB */}
            {tab === "products" && (
              <>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-bold m-0">Products</h5>
                  <span className="text-muted fw-semibold">Total: {products.length}</span>
                </div>

                {/* FORM */}
                <form onSubmit={submitProduct} className="border rounded-4 p-3 mb-4">
                  <div className="row g-2">
                    <div className="col-12 col-md-6">
                      <input
                        className="form-control"
                        placeholder="Product Name"
                        value={pForm.name}
                        onChange={(e) => setPForm((p) => ({ ...p, name: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-3">
                      <input
                        className="form-control"
                        placeholder="Price"
                        value={pForm.price}
                        onChange={(e) => setPForm((p) => ({ ...p, price: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-3">
                      <input
                        className="form-control"
                        placeholder="Section (shop/kids...)"
                        value={pForm.section}
                        onChange={(e) => setPForm((p) => ({ ...p, section: e.target.value }))}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <input
                        className="form-control"
                        placeholder="Image URL"
                        value={pForm.image}
                        onChange={(e) => setPForm((p) => ({ ...p, image: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <input
                        className="form-control"
                        placeholder="Type (mehendi/haldi...)"
                        value={pForm.type}
                        onChange={(e) => setPForm((p) => ({ ...p, type: e.target.value }))}
                      />
                    </div>

                    <div className="col-12 d-flex gap-2 mt-2">
                      <button className="btn btn-dark" type="submit">
                        {editingId ? "Update Product" : "Add Product"}
                      </button>
                      <button className="btn btn-outline-dark" type="button" onClick={resetProductForm}>
                        Clear
                      </button>
                    </div>
                  </div>
                </form>

                {/* LIST */}
                {pLoading ? (
                  <div className="text-center py-3">
                    <div className="spinner-border" />
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table align-middle">
                      <thead>
                        <tr>
                          <th>Image</th>
                          <th>Name</th>
                          <th>Price</th>
                          <th>Section</th>
                          <th>Type</th>
                          <th className="text-end">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.map((p) => (
                          <tr key={p.id}>
                            <td>
                              <img
                                src={p.image}
                                alt=""
                                style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 10 }}
                              />
                            </td>
                            <td className="fw-semibold">{p.name}</td>
                            <td>₹{p.price}</td>
                            <td>{p.section}</td>
                            <td>{p.type}</td>
                            <td className="text-end">
                              <button className="btn btn-sm btn-outline-dark me-2" onClick={() => editProduct(p)}>
                                Edit
                              </button>
                              <button className="btn btn-sm btn-outline-danger" onClick={() => deleteProduct(p.id)}>
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                        {products.length === 0 && (
                          <tr>
                            <td colSpan="6" className="text-center py-4 text-muted">
                              No products found
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}

            {/* USERS TAB */}
            {tab === "users" && (
              <>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-bold m-0">Users</h5>
                  <span className="text-muted fw-semibold">Total: {users.length}</span>
                </div>

                {uLoading ? (
                  <div className="text-center py-3">
                    <div className="spinner-border" />
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table align-middle">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Role</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr key={u.id || u.email}>
                            <td className="fw-semibold">{u.name || "User"}</td>
                            <td>{u.email}</td>
                            <td>{u.role || "user"}</td>
                          </tr>
                        ))}
                        {users.length === 0 && (
                          <tr>
                            <td colSpan="3" className="text-center py-4 text-muted">
                              No users found
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="alert alert-info mt-3 mb-0" style={{ borderRadius: 14 }}>
                  Admin banavva mate <b>/users</b> ma ek user ni <b>role: "admin"</b> rakh.
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
