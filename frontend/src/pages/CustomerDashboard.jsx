
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  Package,
  Clock,
  CheckCircle,
  LogOut,
  Plus,
  RefreshCw,
  CalendarDays,
  IndianRupee,
} from "lucide-react";
import "./CustomerDashboard.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function formatDate(value) {
  if (!value) return "â€”";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function CustomerDashboard() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    productName: "",
    quantity: "1",
    deliveryDate: "",
    amount: "",
  });

  const fetchOrders = async () => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load your orders.");
      }

      setOrders(result.data);
    } catch (err) {
      setError(err.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchOrders();
  }, [token]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      setSubmitting(true);

      const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productName: form.productName,
          quantity: Number(form.quantity),
          deliveryDate: form.deliveryDate,
          amount: Number(form.amount),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not place your order.");
      }

      setMessage("Your order has been successfully registered!");
      setForm({
        productName: "",
        quantity: "1",
        deliveryDate: "",
        amount: "",
      });
      setShowForm(false);

      await fetchOrders();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const pending = orders.filter((o) => o.status === "Pending").length;
  const production = orders.filter((o) => o.status === "In Production").length;
  const completed = orders.filter((o) => o.status === "Completed").length;

  return (
    <div className="customer-shell">
      <header className="customer-header">
        <div className="customer-brand">
          <div className="customer-brand-icon">
            <Package size={23} />
          </div>
          <div>
            <h2>Rural<span>ERP</span></h2>
            <p>CUSTOMER PORTAL</p>
          </div>
        </div>

        <div className="customer-header-right">
          <div className="customer-welcome">
            <span>Welcome back,</span>
            <strong>{user?.name || "Customer"}</strong>
          </div>
          <button className="customer-logout" onClick={handleLogout}>
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      <main className="customer-content">
        <section className="customer-hero">
          <div>
            <span className="customer-eyebrow">YOUR ORDER WORKSPACE</span>
            <h1>Manage your orders.</h1>
            <p>
              Place orders, follow production progress and stay updated
              on your deliveries.
            </p>
          </div>

          <button
            className="customer-primary-button"
            onClick={() => {
              setShowForm(!showForm);
              setMessage("");
              setError("");
            }}
          >
            <Plus size={18} />
            Place New Order
          </button>
        </section>

        {message && <div className="customer-success">{message}</div>}
        {error && <div className="customer-error">{error}</div>}

        {showForm && (
          <section className="customer-panel order-form-panel">
            <div className="customer-panel-heading">
              <div>
                <h2>Register a new order</h2>
                <p>Enter your product and delivery requirements.</p>
              </div>
            </div>

            <form className="customer-order-form" onSubmit={handleSubmit}>
              <label>
                Product name
                <input
                  name="productName"
                  value={form.productName}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  required
                />
              </label>

              <label>
                Quantity
                <input
                  name="quantity"
                  type="number"
                  min="1"
                  step="1"
                  value={form.quantity}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Expected delivery date
                <input
                  name="deliveryDate"
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={form.deliveryDate}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Order amount (â‚¹)
                <input
                  name="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.amount}
                  onChange={handleChange}
                  placeholder="Enter amount"
                  required
                />
              </label>

              <div className="customer-form-actions">
                <button
                  type="button"
                  className="customer-cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="customer-primary-button"
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit Order"}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="customer-stats">
          <article className="customer-stat-card">
            <div className="customer-stat-icon">
              <ShoppingBag />
            </div>
            <span>Total Orders</span>
            <strong>{loading ? "..." : orders.length}</strong>
          </article>

          <article className="customer-stat-card">
            <div className="customer-stat-icon pending-icon">
              <Clock />
            </div>
            <span>Pending</span>
            <strong>{loading ? "..." : pending}</strong>
          </article>

          <article className="customer-stat-card">
            <div className="customer-stat-icon production-icon">
              <Package />
            </div>
            <span>In Production</span>
            <strong>{loading ? "..." : production}</strong>
          </article>

          <article className="customer-stat-card">
            <div className="customer-stat-icon completed-icon">
              <CheckCircle />
            </div>
            <span>Completed</span>
            <strong>{loading ? "..." : completed}</strong>
          </article>
        </section>

        <section className="customer-panel">
          <div className="customer-panel-heading">
            <div>
              <h2>Your orders</h2>
              <p>Order information retrieved directly from your account.</p>
            </div>

            <button
              className="customer-refresh-button"
              onClick={fetchOrders}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="customer-empty">Loading your orders...</div>
          ) : orders.length === 0 ? (
            <div className="customer-empty">
              <ShoppingBag size={35} />
              <h3>No orders yet</h3>
              <p>Your registered orders will appear here.</p>
              <button
                className="customer-primary-button"
                onClick={() => setShowForm(true)}
              >
                <Plus size={17} /> Place Your First Order
              </button>
            </div>
          ) : (
            <div className="customer-table-wrap">
              <table className="customer-table">
                <thead>
                  <tr>
                    <th>ORDER ID</th>
                    <th>PRODUCT</th>
                    <th>QUANTITY</th>
                    <th>DELIVERY DATE</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td className="customer-order-id">
                        {order.orderNumber}
                      </td>
                      <td>{order.productName}</td>
                      <td>{order.quantity}</td>
                      <td>
                        <CalendarDays size={14} />
                        {formatDate(order.deliveryDate)}
                      </td>
                      <td>{formatCurrency(order.amount)}</td>
                      <td>
                        <span
                          className={`customer-status ${order.status
                            .toLowerCase()
                            .replaceAll(" ", "-")}`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="customer-footer">
          RuralERP Â· Customer Portal Â· Your orders, transparently managed.
        </footer>
      </main>
    </div>
  );
}

export default CustomerDashboard;

