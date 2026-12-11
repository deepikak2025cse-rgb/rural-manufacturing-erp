
import { useEffect, useMemo, useState } from "react";
import { Search, RefreshCw, ShoppingBag } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import "./AdminOrders.css";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api") + "/orders";

const STATUSES = [
  "Pending",
  "In Production",
  "Completed",
  "Cancelled",
];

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

export default function AdminOrders() {
  const { token } = useAuth();

  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load orders.");
      }

      setOrders(result.data || []);
    } catch (err) {
      setError(err.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchOrders();
  }, [token]);

  const updateStatus = async (orderId, status) => {
    try {
      setUpdatingId(orderId);
      setError("");

      const response = await fetch(`${API_URL}/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update order.");
      }

      setOrders((previous) =>
        previous.map((order) =>
          order._id === orderId ? result.data : order
        )
      );
    } catch (err) {
      setError(err.message || "Status update failed.");
      await fetchOrders();
    } finally {
      setUpdatingId("");
    }
  };

  const filteredOrders = useMemo(() => {
    const term = search.toLowerCase();

    return orders.filter((order) =>
      `${order.orderNumber} ${order.customerName} ${order.productName}`
        .toLowerCase()
        .includes(term)
    );
  }, [orders, search]);

  const totalValue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce((sum, order) => sum + Number(order.amount || 0), 0);

  const pendingCount = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const productionCount = orders.filter(
    (order) => order.status === "In Production"
  ).length;

  const completedCount = orders.filter(
    (order) => order.status === "Completed"
  ).length;

  return (
    <div className="admin-orders">
      <div className="orders-page-heading">
        <div>
          <p className="eyebrow">ORDER MANAGEMENT</p>
          <h1>Customer Orders</h1>
          <p className="welcome-subtitle">
            View customer orders and manage their production status.
          </p>
        </div>

        <button className="primary-button" onClick={fetchOrders}>
          <RefreshCw size={16} />
          Refresh Orders
        </button>
      </div>

      {error && (
        <div className="orders-error">
          {error}
        </div>
      )}

      <div className="orders-summary-grid">
        <article className="orders-summary-card">
          <span>Total Orders</span>
          <strong>{loading ? "..." : orders.length}</strong>
        </article>

        <article className="orders-summary-card">
          <span>Pending</span>
          <strong>{loading ? "..." : pendingCount}</strong>
        </article>

        <article className="orders-summary-card">
          <span>In Production</span>
          <strong>{loading ? "..." : productionCount}</strong>
        </article>

        <article className="orders-summary-card">
          <span>Completed</span>
          <strong>{loading ? "..." : completedCount}</strong>
        </article>

        <article className="orders-summary-card">
          <span>Total Order Value</span>
          <strong>{loading ? "..." : formatCurrency(totalValue)}</strong>
        </article>
      </div>

      <section className="panel admin-orders-panel">
        <div className="panel-heading">
          <div>
            <h3>All Orders</h3>
            <p>Live records retrieved from MongoDB</p>
          </div>
          <ShoppingBag size={21} color="#16866B" />
        </div>

        <div className="orders-toolbar">
          <div className="table-search">
            <Search size={16} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search order, customer or product..."
            />
          </div>

          <span className="orders-result-count">
            {filteredOrders.length} records
          </span>
        </div>

        <div className="orders-table-wrap">
          <table className="orders-table admin-full-orders-table">
            <thead>
              <tr>
                <th>ORDER ID</th>
                <th>CUSTOMER</th>
                <th>PRODUCT</th>
                <th>QUANTITY</th>
                <th>DELIVERY DATE</th>
                <th>AMOUNT</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="empty-state">
                    Loading orders from database...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="empty-state">
                    {orders.length === 0
                      ? "No customer orders have been registered yet."
                      : "No matching orders found."}
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order._id}>
                    <td className="order-id">{order.orderNumber}</td>
                    <td>
                      <strong>{order.customerName}</strong>
                    </td>
                    <td>{order.productName}</td>
                    <td>{order.quantity}</td>
                    <td>{formatDate(order.deliveryDate)}</td>
                    <td className="amount">
                      {formatCurrency(order.amount)}
                    </td>
                    <td>
                      <select
                        className={`admin-status-select status ${order.status.toLowerCase().replaceAll(" ", "-")}`}
                        value={order.status}
                        disabled={updatingId === order._id}
                        onChange={(event) =>
                          updateStatus(order._id, event.target.value)
                        }
                      >
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                      {updatingId === order._id && (
                        <span className="status-saving">Saving...</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

