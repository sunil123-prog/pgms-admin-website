import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../../store/slices/authSlice";
import { toast } from "react-toastify";

function LoginScreen() {
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");

  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  const handleLogin = async (event) => {
    event.preventDefault();

    if (!emailOrPhone || !password) {
      toast.error("Please enter email and password");
      return;
    }

    try {
      await dispatch(
        loginUser({
          emailOrPhone,
          password,
          role: "ADMIN",
        }),
      ).unwrap();

      toast.success("Login Successful!");
    } catch (error) {
      toast.error(error || "Login Failed");
    }
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center"
      style={{
        background: "linear-gradient(135deg, #0f172a, #1e293b, #334155)",
      }}
    >
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-10">
            <div className="card border-0 shadow-lg overflow-hidden rounded-5">
              <div className="row g-0">
                {/* LEFT SIDE */}
                <div
                  className="col-md-6 d-none d-md-flex flex-column justify-content-center text-white p-5"
                  style={{
                    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
                  }}
                >
                  <h1 className="fw-bold display-5 mb-3">PG Admin Portal</h1>

                  <p className="fs-5 text-light">
                    Manage organizations, tenants, rooms, payments and
                    subscriptions in one powerful dashboard.
                  </p>

                  <div className="mt-4">
                    <div className="d-flex align-items-center mb-3">
                      <div
                        className="bg-white rounded-circle me-3"
                        style={{
                          width: 12,
                          height: 12,
                        }}
                      />

                      <span>Tenant Management</span>
                    </div>

                    <div className="d-flex align-items-center mb-3">
                      <div
                        className="bg-white rounded-circle me-3"
                        style={{
                          width: 12,
                          height: 12,
                        }}
                      />

                      <span>Organization Analytics</span>
                    </div>

                    <div className="d-flex align-items-center">
                      <div
                        className="bg-white rounded-circle me-3"
                        style={{
                          width: 12,
                          height: 12,
                        }}
                      />

                      <span>Secure Admin Access</span>
                    </div>
                  </div>
                </div>

                {/* RIGHT SIDE */}
                <div className="col-md-6 bg-white p-5">
                  <div className="text-center mb-4">
                    <h2 className="fw-bold text-dark">Welcome Back</h2>

                    <p className="text-muted">Login to continue</p>
                  </div>

                  <form onSubmit={handleLogin}>
                    {error && (
                      <div className="alert alert-danger py-2">{error}</div>
                    )}

                    {/* EMAIL */}
                    <div className="mb-4">
                      <label className="form-label fw-semibold">
                        Email or Phone Number
                      </label>

                      <input
                        type="text"
                        placeholder="Enter email or phone"
                        className="form-control form-control-lg rounded-4"
                        value={emailOrPhone}
                        onChange={(e) => setEmailOrPhone(e.target.value)}
                      />
                    </div>

                    {/* PASSWORD */}
                    <div className="mb-4">
                      <label className="form-label fw-semibold">Password</label>

                      <input
                        type="password"
                        placeholder="Enter your password"
                        className="form-control form-control-lg rounded-4"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>

                    {/* REMEMBER */}
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="remember"
                        />

                        <label className="form-check-label" htmlFor="remember">
                          Remember me
                        </label>
                      </div>

                      <button
                        className="btn btn-link text-decoration-none p-0"
                        type="button"
                        disabled
                      >
                        Forgot Password?
                      </button>
                    </div>

                    {/* BUTTON */}
                    <button
                      className="btn btn-primary btn-lg w-100 rounded-4 fw-semibold"
                      type="submit"
                      disabled={loading}
                    >
                      {loading ? "Logging in..." : "Login"}
                    </button>
                  </form>

                  {/* FOOTER */}
                  <div className="text-center mt-4">
                    <p className="text-muted mb-0">© 2026 PG Admin Portal</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginScreen;
