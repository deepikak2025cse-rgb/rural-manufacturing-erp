
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const DEMO_EMAIL = "judge@ruralerp.demo";
const DEMO_PASSWORD = "RuralERP@Demo2026";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const email = form.email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!form.password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const loggedInUser = await login(email, form.password);

      if (loggedInUser.role === "admin") {
        navigate("/admin", { replace: true });
      } else if (loggedInUser.role === "customer") {
        navigate("/customer", { replace: true });
      } else {
        setError("Your account role is not recognized.");
      }
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError("");
    setDemoLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/demo-login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: DEMO_EMAIL,
          password: DEMO_PASSWORD,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success || !result.token) {
        throw new Error(result.message || "Judge login failed.");
      }

      sessionStorage.setItem("ruralERPToken", result.token);
      sessionStorage.setItem(
        "ruralERPUser",
        JSON.stringify(result.user)
      );

      // Reload so AuthContext reads the newly saved session.
      window.location.assign("/admin");
    } catch (err) {
      setError(err.message || "Unable to access demo admin account.");
      setDemoLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="auth-brand-icon">R</div>
        <div>
          <h2>Rural<span>ERP</span></h2>
          <p>CRAFTING PROGRESS</p>
        </div>
      </div>

      <div className="auth-card">
        <div className="auth-heading">
          <span className="auth-eyebrow">WELCOME BACK</span>
          <h1>Sign in to your workspace</h1>
          <p>Access your RuralERP account and continue your work.</p>
        </div>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />

          <label htmlFor="password">Password</label>
          <div className="login-password-wrapper">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={loading || demoLoading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        <div className="judge-demo-card">
          <div className="judge-demo-heading">
            <span className="judge-demo-tag">JUDGE ACCESS</span>
            <h3>Explore RuralERP</h3>
            <p>
              Evaluating our project? Use the demo administrator
              account to explore the dashboard.
            </p>
          </div>

          <div className="judge-credential">
            <span>DEMO EMAIL</span>
            <strong>{DEMO_EMAIL}</strong>
          </div>

          <div className="judge-credential">
            <span>DEMO PASSWORD</span>
            <strong>{DEMO_PASSWORD}</strong>
          </div>

          <button
            type="button"
            className="auth-submit judge-demo-button"
            onClick={handleDemoLogin}
            disabled={demoLoading || loading}
          >
            {demoLoading ? "Opening Demo Dashboard..." : "Login as Judge"}
          </button>

          <small>
            Demo account for project evaluation.
          </small>
        </div>

        <div className="auth-divider">
          <span>NEW TO RURALERP?</span>
        </div>

        <p className="auth-switch">
          Don't have a customer account?
          <Link to="/register"> Create account</Link>
        </p>

        <p className="auth-footer">
          Secure access for RuralERP administrators and customers.
        </p>
      </div>
    </div>
  );
}

