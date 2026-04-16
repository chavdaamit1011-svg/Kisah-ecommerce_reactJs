import React from "react";

export default function Signup({ authForm, setAuthForm, doSignup, setAuthTab }) {
  return (
    <form onSubmit={doSignup}>
      <input
        className="form-control mb-2"
        placeholder="Name"
        value={authForm.name}
        onChange={(e) => setAuthForm((p) => ({ ...p, name: e.target.value }))}
      />

      <input
        className="form-control mb-2"
        placeholder="Email"
        value={authForm.email}
        onChange={(e) => setAuthForm((p) => ({ ...p, email: e.target.value }))}
      />

      <input
        className="form-control mb-2"
        placeholder="Password"
        type="password"
        value={authForm.password}
        onChange={(e) => setAuthForm((p) => ({ ...p, password: e.target.value }))}
      />

      <button className="btn btn-dark w-100 mt-2" type="submit">
        Create Account
      </button>

      <div className="text-center mt-3" style={{ fontSize: 14 }}>
        Already have account?{" "}
        <span
          role="button"
          style={{ color: "#0d6efd", fontWeight: 800 }}
          onClick={() => setAuthTab("login")}
        >
          Login
        </span>
      </div>
    </form>
  );
}
