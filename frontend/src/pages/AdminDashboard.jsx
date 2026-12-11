
import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  PackageCheck,
  Factory,
  ShieldCheck,
  Users,
  BrainCircuit,
  Wallet,
  Search,
  Bell,
  ChevronDown,
  ArrowUpRight,
  Menu,
  X,
  Sparkles,
  TrendingUp,
  RefreshCw,
  CircleHelp,
  LogOut,
  Activity,
  Clock3,
  CheckCircle2,
  AlertTriangle,
  IndianRupee,
  Boxes,
  UserRound,
  Settings,
  Mail,
  Check,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { useAuth } from "../context/AuthContext";

import AdminOrders from "./AdminOrders";
import AdminInventory from "./AdminInventory";
import AdminProducts from "./AdminProducts";
import AdminProduction from "./AdminProduction";
import AdminQuality from "./AdminQuality";
import AdminArtisans from "./AdminArtisans";
import AdminPayments from "./AdminPayments";
import AdminInsights from "./AdminInsights";
import AdminAssistance from "./AdminAssistance";

import "./AdminDashboard.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const navigationGroups = [
  {
    heading: "WORKSPACE",
    items: [
      { label: "Overview", icon: LayoutDashboard },
      { label: "Orders", icon: ShoppingBag },
      { label: "Inventory", icon: Boxes },
      { label: "Products", icon: Package },
      { label: "Production", icon: Factory },
    ],
  },
  {
    heading: "MANAGEMENT",
    items: [
      { label: "Quality Control", icon: ShieldCheck },
      { label: "Artisans", icon: Users },
      { label: "Payments", icon: Wallet },
      { label: "Smart Insights", icon: BrainCircuit },
      { label: "Need Assistance", icon: CircleHelp },
    ],
  },
];

const demoOrders = [
  {
    _id: "DEMO-1001",
    orderNumber: "DEMO-1001",
    customerName: "Lakshmi",
    productName: "Handcrafted Wooden Chair",
    quantity: 2,
    amount: 2400,
    status: "Completed",
    isDemo: true,
  },
  {
    _id: "DEMO-1002",
    orderNumber: "DEMO-1002",
    customerName: "Arun",
    productName: "Traditional Bamboo Basket",
    quantity: 5,
    amount: 1500,
    status: "In Production",
    isDemo: true,
  },
  {
    _id: "DEMO-1003",
    orderNumber: "DEMO-1003",
    customerName: "Meena",
    productName: "Handwoven Cotton Bag",
    quantity: 3,
    amount: 1800,
    status: "Pending",
    isDemo: true,
  },
];

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const getStatusClass = (status = "") =>
  status.toLowerCase().replace(/\s+/g, "-");

function getArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
}

function AdminDashboard() {
  const { user, token, logout } = useAuth();

  const [active, setActive] = useState("Overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Dropdown controls
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const fetchDashboardData = async () => {
    if (!token) {
      setLoading(false);
      setError("Please log in again to load dashboard information.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const responses = await Promise.all([
        fetch(`${API_BASE}/orders`, { headers }),
        fetch(`${API_BASE}/products`, { headers }),
        fetch(`${API_BASE}/inventory`, { headers }),
      ]);

      const results = await Promise.all(
        responses.map(async (response) => {
          const data = await response.json();
          if (!response.ok) {
            throw new Error(data.message || "Unable to load dashboard data.");
          }
          return data;
        })
      );

      setOrders(getArray(results[0]));
      setProducts(getArray(results[1]));
      setInventory(getArray(results[2]));
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError(err.message || "Unable to load dashboard information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [token]);

  const genuineOrders = useMemo(
    () =>
      orders.filter(
        (order) =>
          !String(order.orderNumber || order._id || "").startsWith("DEMO") &&
          !order.isDemo
      ),
    [orders]
  );

  const allDisplayOrders = useMemo(
    () => [...genuineOrders, ...demoOrders],
    [genuineOrders]
  );

  const totalRevenue = genuineOrders.reduce(
    (sum, order) =>
      sum + Number(order.amount || order.totalAmount || 0),
    0
  );

  const pendingOrders = genuineOrders.filter(
    (order) => order.status === "Pending"
  ).length;

  const completedOrders = genuineOrders.filter(
    (order) => order.status === "Completed"
  ).length;

  const activeOrders = genuineOrders.filter((order) =>
    ["In Production", "In Progress"].includes(order.status)
  ).length;

  const lowStockItems = inventory.filter(
    (item) =>
      Number(item.quantity || 0) <= Number(item.reorderLevel || 0)
  );

  // Live notifications from dashboard data
  const notifications = useMemo(() => {
    const orderAlerts = genuineOrders
      .filter((order) => order.status === "Pending")
      .slice(0, 5)
      .map((order) => ({
        id: `order-${order._id}`,
        type: "order",
        title: "New pending order",
        message: `${order.orderNumber || "Order"} needs attention.`,
        icon: ShoppingBag,
        target: "Orders",
      }));

    const stockAlerts = lowStockItems.slice(0, 5).map((item) => ({
      id: `stock-${item._id}`,
      type: "stock",
      title: "Low stock alert",
      message: `${item.productName || item.name || "Inventory item"} is running low.`,
      icon: AlertTriangle,
      target: "Inventory",
    }));

    return [...orderAlerts, ...stockAlerts];
  }, [genuineOrders, lowStockItems]);

  const chartData = [
    { name: "Jan", customer: 12, demo: 8 },
    { name: "Feb", customer: 19, demo: 11 },
    { name: "Mar", customer: 15, demo: 9 },
    { name: "Apr", customer: 24, demo: 13 },
    { name: "May", customer: 18, demo: 10 },
    { name: "Jun", customer: 29, demo: 15 },
  ];

  const statusData = [
    { name: "Pending", value: pendingOrders, color: "#E5A64B" },
    { name: "In Production", value: activeOrders, color: "#2878B8" },
    { name: "Completed", value: completedOrders, color: "#20B99A" },
  ].filter((item) => item.value > 0);

  const filteredOrders = allDisplayOrders
    .filter((order) => {
      const search = searchTerm.toLowerCase();

      return (
        String(order.orderNumber || order._id || "")
          .toLowerCase()
          .includes(search) ||
        String(order.customerName || order.customer?.name || "")
          .toLowerCase()
          .includes(search) ||
        String(order.productName || "")
          .toLowerCase()
          .includes(search)
      );
    })
    .slice(0, 5);

  const displayName =
    user?.name?.split(" ")[0] ||
    user?.fullName?.split(" ")[0] ||
    "Admin";

  const handleNavigation = (label) => {
    setActive(label);
    setMobileOpen(false);
    setNotificationsOpen(false);
    setProfileOpen(false);
  };

  const handleLogout = () => {
    setProfileOpen(false);
    logout?.();
  };

  const renderModule = () => {
    switch (active) {
      case "Orders":
        return <AdminOrders />;
      case "Inventory":
        return <AdminInventory />;
      case "Products":
        return <AdminProducts />;
      case "Production":
        return <AdminProduction />;
      case "Quality Control":
        return <AdminQuality />;
      case "Artisans":
        return <AdminArtisans />;
      case "Payments":
        return <AdminPayments />;
      case "Smart Insights":
        return <AdminInsights />;
      case "Need Assistance":
        return <AdminAssistance />;
      case "Overview":
        return null;
      default:
        return (
          <div className="module-placeholder">
            <div className="module-placeholder-icon">
              <Sparkles size={30} />
            </div>
            <h2>{active}</h2>
            <p>
              This workspace is ready for the next RuralERP management
              module.
            </p>
            <span>MODULE WORKSPACE</span>
          </div>
        );
    }
  };

  return (
    <div className="app-shell">
      {mobileOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Factory size={23} />
          </div>

          <div>
            <h2>RuralERP</h2>
            <span>MANUFACTURING SUITE</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="workspace">
          <div className="workspace-avatar">
            <Factory size={21} />
          </div>
          <div className="workspace-info">
            <strong>Rural Manufacturing</strong>
            <span>Enterprise workspace</span>
          </div>
          <ChevronDown size={16} />
        </div>

        <nav className="navigation">
          {navigationGroups.map((group) => (
            <div className="nav-group" key={group.heading}>
              <p className="nav-heading">{group.heading}</p>

              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.label}
                    className={`nav-item ${
                      active === item.label ? "active" : ""
                    }`}
                    onClick={() => handleNavigation(item.label)}
                  >
                    <Icon size={19} />
                    <span>{item.label}</span>
                    {item.label === "Smart Insights" && (
                      <span className="new-tag">NEW</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div
            className="help-card"
            onClick={() => handleNavigation("Need Assistance")}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                handleNavigation("Need Assistance");
              }
            }}
          >
            <div className="help-icon">
              <CircleHelp size={21} />
            </div>
            <strong>Need assistance?</strong>
            <p>Get help with your workspace.</p>
          </div>

          <div className="profile">
            <div className="profile-avatar">
              {displayName.charAt(0).toUpperCase()}
            </div>

            <div className="profile-info">
              <strong>{user?.name || "Administrator"}</strong>
              <span>Administrator</span>
            </div>

            <button
              className="text-button"
              title="Logout"
              onClick={handleLogout}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-toggle"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div className="breadcrumb">
              <span>RuralERP</span>
              <span>/</span>
              <strong>{active}</strong>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="date-display">
              <Clock3 size={16} />
              <span>
                {new Date().toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>

            {/* REFRESH BUTTON */}
            <button
              className={`icon-button ${loading ? "refreshing" : ""}`}
              onClick={fetchDashboardData}
              title="Refresh dashboard"
              disabled={loading}
            >
              <RefreshCw size={18} />
            </button>

            {/* NOTIFICATION BUTTON */}
            <div className="topbar-dropdown">
              <button
                className={`icon-button notification ${
                  notificationsOpen ? "dropdown-active" : ""
                }`}
                title="Notifications"
                onClick={() => {
                  setNotificationsOpen(!notificationsOpen);
                  setProfileOpen(false);
                }}
              >
                <Bell size={18} />
                {notifications.length > 0 && (
                  <span className="notification-count">
                    {notifications.length > 9 ? "9+" : notifications.length}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="dropdown-panel notification-panel">
                  <div className="dropdown-heading">
                    <div>
                      <h3>Notifications</h3>
                      <p>
                        {notifications.length} items need attention
                      </p>
                    </div>
                    <button
                      className="dropdown-close"
                      onClick={() => setNotificationsOpen(false)}
                    >
                      <X size={17} />
                    </button>
                  </div>

                  {notifications.length > 0 ? (
                    <div className="notification-list">
                      {notifications.map((notification) => {
                        const Icon = notification.icon;

                        return (
                          <button
                            key={notification.id}
                            className="notification-item"
                            onClick={() =>
                              handleNavigation(notification.target)
                            }
                          >
                            <div
                              className={`notification-icon ${notification.type}`}
                            >
                              <Icon size={18} />
                            </div>
                            <div className="notification-content">
                              <strong>{notification.title}</strong>
                              <p>{notification.message}</p>
                              <span>View details</span>
                            </div>
                            <ArrowUpRight size={16} />
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="notification-empty">
                      <div>
                        <Check size={25} />
                      </div>
                      <strong>You're all caught up!</strong>
                      <p>No pending alerts at the moment.</p>
                    </div>
                  )}

                  <button
                    className="notification-footer"
                    onClick={() => {
                      setNotificationsOpen(false);
                      handleNavigation("Smart Insights");
                    }}
                  >
                    View Smart Insights <ArrowUpRight size={15} />
                  </button>
                </div>
              )}
            </div>

            {/* ADMIN PROFILE BUTTON */}
            <div className="topbar-dropdown">
              <button
                className="top-user profile-trigger"
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setNotificationsOpen(false);
                }}
              >
                <div className="profile-avatar">
                  {displayName.charAt(0).toUpperCase()}
                </div>
                <span>{displayName}</span>
                <ChevronDown
                  size={15}
                  className={profileOpen ? "chevron-rotated" : ""}
                />
              </button>

              {profileOpen && (
                <div className="dropdown-panel profile-dropdown">
                  <div className="profile-dropdown-header">
                    <div className="profile-avatar large">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <strong>{user?.name || "Administrator"}</strong>
                      <span>System Administrator</span>
                    </div>
                  </div>

                  <div className="profile-detail">
                    <Mail size={16} />
                    <span>{user?.email || "Admin account"}</span>
                  </div>

                  <div className="profile-detail">
                    <UserRound size={16} />
                    <span>{user?.role || "Administrator"}</span>
                  </div>

                  <div className="profile-menu-divider" />

                  <button
                    className="profile-menu-item"
                    onClick={() => {
                      setProfileOpen(false);
                      handleNavigation("Overview");
                    }}
                  >
                    <LayoutDashboard size={17} />
                    Dashboard
                  </button>

                  <button
                    className="profile-menu-item logout-item"
                    onClick={handleLogout}
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="page-content">
          {active !== "Overview" ? (
            renderModule()
          ) : (
            <section className="dashboard-overview">
              <div className="welcome-row">
                <div>
                  <p className="eyebrow">RURALERP / CONTROL CENTRE</p>
                  <h1>Welcome back, {displayName}!</h1>
                  <p className="welcome-subtitle">
                    Here's what's happening across your manufacturing
                    workspace.
                  </p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => handleNavigation("Orders")}
                >
                  <ShoppingBag size={17} />
                  View Orders
                  <ArrowUpRight size={16} />
                </button>
              </div>

              <section className="artisan-hero">
                <img
                  className="artisan-hero-image"
                  src="/rural-artisan-banner.png"
                  alt="Rural artisan manufacturing"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />

                <div className="artisan-hero-overlay" />

                <div className="artisan-hero-content">
                  <span className="artisan-hero-label">
                    <Sparkles size={15} />
                    EMPOWERING RURAL INDUSTRIES
                  </span>

                  <h2>Building better businesses, together.</h2>

                  <p>
                    Manage production, empower artisans and grow your
                    manufacturing business with one connected workspace.
                  </p>

                  <button
                    className="artisan-hero-button"
                    onClick={() => handleNavigation("Production")}
                  >
                    Explore Production
                    <ArrowUpRight size={16} />
                  </button>
                </div>

                <div className="artisan-hero-decoration">
                  <Factory size={100} />
                </div>
              </section>

              <section className="insight-banner">
                <div className="insight-symbol">
                  <BrainCircuit size={25} />
                </div>
                <div className="insight-copy">
                  <strong>
                    Your manufacturing workspace at a glance
                  </strong>
                  <p>
                    Track orders, monitor stock and manage production
                    progress from one place.
                  </p>
                </div>
                <div className="banner-decoration">
                  <TrendingUp size={48} />
                </div>
              </section>

              {error && (
                <div className="panel dashboard-error">
                  <AlertTriangle size={19} />
                  <span>{error}</span>
                  <button onClick={fetchDashboardData}>Retry</button>
                </div>
              )}

              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon green">
                      <IndianRupee size={22} />
                    </div>
                    <span className="trend">
                      <TrendingUp size={14} />
                      Revenue
                    </span>
                  </div>
                  <p>Total Revenue</p>
                  <h2>{loading ? "..." : currency(totalRevenue)}</h2>
                  <span className="stat-note">From customer orders</span>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon gold">
                      <ShoppingBag size={22} />
                    </div>
                    <span className="trend">Orders</span>
                  </div>
                  <p>Total Orders</p>
                  <h2>{loading ? "..." : genuineOrders.length}</h2>
                  <span className="stat-note">
                    Customer orders received
                  </span>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon blue">
                      <Activity size={22} />
                    </div>
                    <span className="trend">In progress</span>
                  </div>
                  <p>Active Orders</p>
                  <h2>{loading ? "..." : activeOrders}</h2>
                  <span className="stat-note">
                    Currently being processed
                  </span>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon purple">
                      <CheckCircle2 size={22} />
                    </div>
                    <span className="trend">Completed</span>
                  </div>
                  <p>Completed Orders</p>
                  <h2>{loading ? "..." : completedOrders}</h2>
                  <span className="stat-note">
                    Successfully delivered or completed
                  </span>
                </div>
              </div>

              <div className="charts-grid">
                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Order Performance</h3>
                      <p>Monthly order activity overview</p>
                    </div>
                    <div className="mini-icon">
                      <TrendingUp size={18} />
                    </div>
                  </div>

                  <div className="chart-container">
                    <ResponsiveContainer width="100%" height={270}>
                      <BarChart
                        data={chartData}
                        barGap={8}
                        margin={{
                          top: 12,
                          right: 10,
                          left: -18,
                          bottom: 0,
                        }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#dce9df"
                        />
                        <XAxis
                          dataKey="name"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#71847a", fontSize: 12 }}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#71847a", fontSize: 12 }}
                        />
                        <Tooltip
                          contentStyle={{
                            borderRadius: 12,
                            border: "1px solid #e0eae2",
                          }}
                        />
                        <Bar
                          dataKey="customer"
                          name="Customer orders"
                          fill="#2878B8"
                          radius={[8, 8, 0, 0]}
                          barSize={18}
                        />
                        <Bar
                          dataKey="demo"
                          name="Sample orders"
                          fill="#E5A64B"
                          radius={[8, 8, 0, 0]}
                          barSize={18}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="order-total">
                    <span>
                      <i style={{ background: "#2878B8" }} />
                      Customer orders
                    </span>
                    <span>
                      <i style={{ background: "#E5A64B" }} />
                      Sample data
                    </span>
                  </div>
                </section>

                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Order Status</h3>
                      <p>Current customer order distribution</p>
                    </div>
                    <div className="mini-icon">
                      <PackageCheck size={18} />
                    </div>
                  </div>

                  <div className="small-chart">
                    {statusData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={220}>
                        <PieChart>
                          <Pie
                            data={statusData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={62}
                            outerRadius={88}
                            paddingAngle={5}
                          >
                            {statusData.map((entry) => (
                              <Cell
                                key={entry.name}
                                fill={entry.color}
                              />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="empty-state">
                        No customer order data yet.
                      </div>
                    )}
                  </div>

                  <div className="status-legend">
                    {[
                      {
                        name: "Pending",
                        color: "#E5A64B",
                        value: pendingOrders,
                      },
                      {
                        name: "In Production",
                        color: "#2878B8",
                        value: activeOrders,
                      },
                      {
                        name: "Completed",
                        color: "#20B99A",
                        value: completedOrders,
                      },
                    ].map((item) => (
                      <div key={item.name}>
                        <span>
                          <i style={{ background: item.color }} />
                          {item.name}
                        </span>
                        <strong>{item.value}</strong>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <div className="bottom-grid">
                <section className="panel recent-orders">
                  <div className="panel-heading">
                    <div>
                      <h3>Recent Orders</h3>
                      <p>Latest customer and sample orders</p>
                    </div>

                    <button
                      className="text-button"
                      onClick={() => handleNavigation("Orders")}
                    >
                      View all <ArrowUpRight size={15} />
                    </button>
                  </div>

                  <div className="table-search">
                    <Search size={17} />
                    <input
                      type="text"
                      placeholder="Search orders..."
                      value={searchTerm}
                      onChange={(event) =>
                        setSearchTerm(event.target.value)
                      }
                    />
                  </div>

                  <div className="orders-table-wrap">
                    <table className="orders-table">
                      <thead>
                        <tr>
                          <th>Order</th>
                          <th>Customer</th>
                          <th>Product</th>
                          <th>Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrders.map((order) => (
                          <tr key={order._id}>
                            <td>
                              <strong className="order-id">
                                {order.orderNumber || order._id?.slice(-7)}
                              </strong>
                              {order.isDemo && (
                                <span className="demo-label">SAMPLE</span>
                              )}
                            </td>
                            <td>
                              {order.customerName ||
                                order.customer?.name ||
                                "Customer"}
                            </td>
                            <td>{order.productName || "Product"}</td>
                            <td className="amount">
                              {currency(order.amount)}
                            </td>
                            <td>
                              <span
                                className={`status ${getStatusClass(
                                  order.status
                                )}`}
                              >
                                {order.status || "Pending"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {!filteredOrders.length && (
                      <div className="empty-state">
                        No matching orders found.
                      </div>
                    )}
                  </div>
                </section>

                <section className="panel activity-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Business Activity</h3>
                      <p>Workspace status overview</p>
                    </div>
                    <div className="mini-icon">
                      <Activity size={18} />
                    </div>
                  </div>

                  <div className="activity-item">
                    <div className="activity-icon success">
                      <Package size={19} />
                    </div>
                    <div>
                      <strong>Product catalogue</strong>
                      <p>{products.length} products registered</p>
                    </div>
                    <span className="attention-count">
                      {products.length}
                    </span>
                  </div>

                  <div className="activity-item">
                    <div className="activity-icon info">
                      <Boxes size={19} />
                    </div>
                    <div>
                      <strong>Inventory items</strong>
                      <p>{inventory.length} materials tracked</p>
                    </div>
                    <span className="attention-count">
                      {inventory.length}
                    </span>
                  </div>

                  <div className="activity-item">
                    <div className="activity-icon warning">
                      <AlertTriangle size={19} />
                    </div>
                    <div>
                      <strong>Low stock alerts</strong>
                      <p>Items requiring attention</p>
                    </div>
                    <span className="attention-count">
                      {lowStockItems.length}
                    </span>
                  </div>

                  <div className="activity-item">
                    <div className="activity-icon success">
                      <CheckCircle2 size={19} />
                    </div>
                    <div>
                      <strong>Completed orders</strong>
                      <p>Orders marked as completed</p>
                    </div>
                    <span className="attention-count">
                      {completedOrders}
                    </span>
                  </div>

                  <button
                    className="activity-link"
                    onClick={() => handleNavigation("Inventory")}
                  >
                    Review inventory <ArrowUpRight size={15} />
                  </button>
                </section>
              </div>

              <footer className="dashboard-footer">
                <span>
                  <i className="online-dot" />
                  RuralERP system operational
                </span>
                <span>RuralERP Manufacturing Suite</span>
              </footer>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;

