
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BrainCircuit,
  CheckCircle2,
  Clock3,
  Factory,
  Lightbulb,
  Package,
  PackageX,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
  Wallet,
  TrendingUp,
  Zap,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./AdminInsights.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const demoData = {
  orders: [
    { _id: "o1", orderNumber: "ORD-1042", status: "Completed", amount: 18500 },
    { _id: "o2", orderNumber: "ORD-1043", status: "Pending", amount: 12500 },
    { _id: "o3", orderNumber: "ORD-1044", status: "In Production", amount: 22000 },
    { _id: "o4", orderNumber: "ORD-1045", status: "Completed", amount: 9800 },
    { _id: "o5", orderNumber: "ORD-1046", status: "Pending", amount: 14500 },
  ],
  inventory: [
    { _id: "i1", productName: "Cotton Fabric", quantity: 12, reorderLevel: 25, unit: "m" },
    { _id: "i2", productName: "Wooden Blocks", quantity: 80, reorderLevel: 20, unit: "pcs" },
    { _id: "i3", productName: "Natural Dyes", quantity: 8, reorderLevel: 15, unit: "kg" },
    { _id: "i4", productName: "Clay Material", quantity: 45, reorderLevel: 20, unit: "kg" },
    { _id: "i5", productName: "Silk Thread", quantity: 6, reorderLevel: 12, unit: "rolls" },
  ],
  production: [
    { _id: "p1", productName: "Handwoven Sarees", plannedQuantity: 100, completedQuantity: 72, status: "In Progress" },
    { _id: "p2", productName: "Wooden Crafts", plannedQuantity: 80, completedQuantity: 80, status: "Completed" },
    { _id: "p3", productName: "Clay Pottery", plannedQuantity: 60, completedQuantity: 24, status: "In Progress" },
  ],
  quality: [
    { _id: "q1", status: "Passed", score: 96 },
    { _id: "q2", status: "Failed", score: 62 },
    { _id: "q3", status: "Passed", score: 92 },
    { _id: "q4", status: "Rework", score: 71 },
  ],
  artisans: [
    { _id: "a1", name: "Lakshmi Devi", status: "Active", assignedWork: 12, completedWork: 10 },
    { _id: "a2", name: "Murugan", status: "Active", assignedWork: 10, completedWork: 8 },
    { _id: "a3", name: "Kavitha", status: "Active", assignedWork: 9, completedWork: 9 },
    { _id: "a4", name: "Ramesh Kumar", status: "Inactive", assignedWork: 6, completedWork: 3 },
  ],
  payments: [
    { _id: "pay1", amount: 15000, amountPaid: 15000, status: "Paid" },
    { _id: "pay2", amount: 12500, amountPaid: 7500, status: "Partially Paid" },
    { _id: "pay3", amount: 11000, amountPaid: 0, status: "Pending" },
  ],
};

function getArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.results)) return payload.results;
  return [];
}

function money(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function number(value) {
  return Number(value) || 0;
}

function isCompleted(status = "") {
  return String(status).toLowerCase().includes("complet");
}

function isPending(status = "") {
  return String(status).toLowerCase().includes("pending");
}

function isFailed(status = "") {
  const value = String(status).toLowerCase();
  return value.includes("fail") || value.includes("reject") || value.includes("rework");
}

function StatCard({ icon: Icon, label, value, detail, tone, trend }) {
  return (
    <div className={`insight-stat-card ${tone || ""}`}>
      <div className="insight-stat-top">
        <div className="insight-stat-icon"><Icon size={19} /></div>
        {trend && <span className="insight-stat-trend">{trend}</span>}
      </div>
      <div className="insight-stat-label">{label}</div>
      <div className="insight-stat-value">{value}</div>
      <div className="insight-stat-detail">{detail}</div>
    </div>
  );
}

function InsightCard({ icon: Icon, title, description, priority, action }) {
  return (
    <div className={`insight-recommendation ${priority || "normal"}`}>
      <div className="insight-recommendation-icon"><Icon size={19} /></div>
      <div className="insight-recommendation-content">
        <div className="insight-recommendation-heading">
          <h4>{title}</h4>
          <span>{priority === "high" ? "HIGH PRIORITY" : priority === "medium" ? "ATTENTION" : "SUGGESTION"}</span>
        </div>
        <p>{description}</p>
        {action && <small>{action}</small>}
      </div>
    </div>
  );
}

function BarRow({ label, value, max, color, suffix = "" }) {
  const width = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="insight-bar-row">
      <div className="insight-bar-label">
        <span>{label}</span>
        <strong>{value}{suffix}</strong>
      </div>
      <div className="insight-bar-track">
        <div className={`insight-bar-fill ${color || ""}`} style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

export default function AdminInsights() {
  const { token } = useAuth();
  const [data, setData] = useState({
    orders: [],
    inventory: [],
    production: [],
    quality: [],
    artisans: [],
    payments: [],
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [error, setError] = useState("");

  const loadInsights = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    else setLoading(true);

    const modules = [
      ["orders", "orders"],
      ["inventory", "inventory"],
      ["production", "production"],
      ["quality", "quality"],
      ["artisans", "artisans"],
      ["payments", "payments"],
    ];

    try {
      const results = await Promise.allSettled(
        modules.map(async ([key, endpoint]) => {
          const response = await fetch(`${API}/${endpoint}`, {
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
          });

          if (!response.ok) {
            throw new Error(`${key} API returned ${response.status}`);
          }

          return [key, getArray(await response.json())];
        })
      );

      const nextData = { ...data };
      let successfulModules = 0;

      results.forEach((result) => {
        if (result.status === "fulfilled") {
          const [key, records] = result.value;
          nextData[key] = records;
          successfulModules += 1;
        }
      });

      if (successfulModules === 0) {
        setData(demoData);
        setDemoMode(true);
        setError("Live data could not be loaded. Showing sample insights.");
      } else {
        setData(nextData);
        setDemoMode(false);
        setError(
          successfulModules < modules.length
            ? "Some modules could not be reached. Insights are based on the available live data."
            : ""
        );
      }

      setLastUpdated(new Date());
    } catch (err) {
      setData(demoData);
      setDemoMode(true);
      setError(err.message || "Unable to load insights.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    loadInsights();
  }, [loadInsights]);

  const stats = useMemo(() => {
    const orders = data.orders;
    const inventory = data.inventory;
    const production = data.production;
    const quality = data.quality;
    const artisans = data.artisans;
    const payments = data.payments;

    const orderRevenue = orders.reduce(
      (sum, item) => sum + number(item.amount ?? item.totalAmount ?? item.total),
      0
    );
    const completedOrders = orders.filter((item) => isCompleted(item.status)).length;
    const pendingOrders = orders.filter((item) => isPending(item.status)).length;

    const lowStock = inventory.filter(
      (item) => number(item.quantity ?? item.stock) <= number(item.reorderLevel)
    );

    const plannedUnits = production.reduce(
      (sum, item) => sum + number(item.plannedQuantity),
      0
    );
    const completedUnits = production.reduce(
      (sum, item) => sum + number(item.completedQuantity),
      0
    );
    const productionRate = plannedUnits
      ? Math.round((completedUnits / plannedUnits) * 100)
      : 0;

    const failedQuality = quality.filter((item) =>
      isFailed(item.status ?? item.result)
    ).length;
    const passedQuality = quality.filter((item) => {
      const status = String(item.status ?? item.result ?? "").toLowerCase();
      return status.includes("pass") || status.includes("approved");
    }).length;
    const qualityRate = quality.length
      ? Math.round((passedQuality / quality.length) * 100)
      : 0;

    const activeArtisans = artisans.filter(
      (item) => String(item.status || "").toLowerCase() === "active"
    ).length;

    const totalWages = payments.reduce((sum, item) => sum + number(item.amount), 0);
    const paidWages = payments.reduce(
      (sum, item) => sum + number(item.amountPaid),
      0
    );
    const unpaidWages = Math.max(0, totalWages - paidWages);

    return {
      orderRevenue,
      completedOrders,
      pendingOrders,
      lowStock,
      productionRate,
      plannedUnits,
      completedUnits,
      failedQuality,
      qualityRate,
      activeArtisans,
      totalWages,
      paidWages,
      unpaidWages,
      totalOrders: orders.length,
      totalInventory: inventory.length,
      totalProduction: production.length,
      totalQuality: quality.length,
      totalArtisans: artisans.length,
    };
  }, [data]);

  const recommendations = useMemo(() => {
    const items = [];

    if (stats.lowStock.length > 0) {
      const names = stats.lowStock.slice(0, 3).map((item) => item.productName || item.name || "Unnamed item").join(", ");
      items.push({
        icon: PackageX,
        title: `${stats.lowStock.length} inventory item${stats.lowStock.length > 1 ? "s need" : " needs"} replenishment`,
        description: `${names}${stats.lowStock.length > 3 ? " and more" : ""} ${stats.lowStock.length > 1 ? "are" : "is"} at or below the reorder level.`,
        priority: "high",
        action: "Review Inventory and plan restocking.",
      });
    }

    if (stats.pendingOrders > 0) {
      items.push({
        icon: ShoppingBag,
        title: `${stats.pendingOrders} order${stats.pendingOrders > 1 ? "s are" : " is"} awaiting action`,
        description: "Pending orders may delay customer fulfilment if they are not reviewed promptly.",
        priority: "medium",
        action: "Review the Orders module and update order progress.",
      });
    }

    if (stats.failedQuality > 0) {
      items.push({
        icon: ShieldCheck,
        title: "Quality checks need attention",
        description: `${stats.failedQuality} quality record${stats.failedQuality > 1 ? "s indicate" : " indicates"} a failed or rework status.`,
        priority: "high",
        action: "Inspect affected batches before dispatch.",
      });
    }

    if (stats.productionRate > 0 && stats.productionRate < 70) {
      items.push({
        icon: Factory,
        title: "Production completion is below 70%",
        description: `Current recorded production completion is ${stats.productionRate}%. Check delayed jobs and material availability.`,
        priority: "medium",
        action: "Review production schedules and assigned work.",
      });
    }

    if (stats.unpaidWages > 0) {
      items.push({
        icon: Wallet,
        title: "Artisan payments are outstanding",
        description: `${money(stats.unpaidWages)} remains unpaid across the recorded payment entries.`,
        priority: "medium",
        action: "Review the Payments module and update payment records.",
      });
    }

    if (items.length === 0) {
      items.push({
        icon: CheckCircle2,
        title: "Operations are looking healthy",
        description: "No major inventory, order, quality or payment alerts were detected in the available records.",
        priority: "normal",
        action: "Continue monitoring the dashboard as new records are added.",
      });
    }

    return items;
  }, [stats]);

  const productionItems = data.production.slice(0, 5);
  const artisanItems = [...data.artisans]
    .sort((a, b) => number(b.completedWork) - number(a.completedWork))
    .slice(0, 5);

  if (loading) {
    return (
      <div className="insights-loading">
        <div className="insights-loader"><BrainCircuit size={30} /></div>
        <h3>Analysing your business data</h3>
        <p>Gathering insights from your RuralERP modules...</p>
      </div>
    );
  }

  return (
    <div className="admin-insights">
      <div className="insights-page-header">
        <div>
          <div className="insights-eyebrow"><Sparkles size={14} /> BUSINESS INTELLIGENCE</div>
          <h1>Smart Insights</h1>
          <p>Understand performance, spot risks and make better operational decisions.</p>
        </div>
        <button
          className="insights-refresh-btn"
          onClick={() => loadInsights(true)}
          disabled={refreshing}
        >
          <RefreshCw size={15} className={refreshing ? "insights-spinning" : ""} />
          {refreshing ? "Refreshing..." : "Refresh data"}
        </button>
      </div>

      {demoMode && (
        <div className="insights-demo-banner">
          <span>DEMO DATA</span>
          Sample business records are displayed because live data is unavailable.
        </div>
      )}

      {error && !demoMode && (
        <div className="insights-info-banner">
          <AlertTriangle size={16} />
          {error}
        </div>
      )}

      <div className="insights-overview-strip">
        <div className="insights-overview-icon"><BrainCircuit size={21} /></div>
        <div>
          <strong>Your business at a glance</strong>
          <p>
            {stats.totalOrders} orders Â· {stats.totalInventory} inventory items Â·{" "}
            {stats.totalProduction} production jobs Â· {stats.totalArtisans} artisans
          </p>
        </div>
        <div className="insights-updated">
          <span className="insights-live-dot" />
          {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : "Awaiting data"}
        </div>
      </div>

      <div className="insights-stat-grid">
        <StatCard
          icon={TrendingUp}
          label="Recorded Order Value"
          value={money(stats.orderRevenue)}
          detail={`${stats.totalOrders} total orders`}
          tone="green"
        />
        <StatCard
          icon={PackageX}
          label="Low Stock Alerts"
          value={stats.lowStock.length}
          detail={`${stats.totalInventory} inventory items tracked`}
          tone="orange"
        />
        <StatCard
          icon={Factory}
          label="Production Progress"
          value={`${stats.productionRate}%`}
          detail={`${stats.completedUnits} of ${stats.plannedUnits} units completed`}
          tone="blue"
        />
        <StatCard
          icon={ShieldCheck}
          label="Quality Pass Rate"
          value={`${stats.qualityRate}%`}
          detail={`${stats.totalQuality} quality checks recorded`}
          tone="purple"
        />
      </div>

      <div className="insights-main-grid">
        <section className="insights-panel recommendations-panel">
          <div className="insights-panel-heading">
            <div>
              <div className="insights-section-kicker">DECISION SUPPORT</div>
              <h2><Lightbulb size={19} /> Recommended actions</h2>
              <p>Priorities identified from your current business records.</p>
            </div>
            <span className="insights-count">{recommendations.length} insights</span>
          </div>
          <div className="insights-recommendation-list">
            {recommendations.map((item, index) => (
              <InsightCard key={`${item.title}-${index}`} {...item} />
            ))}
          </div>
        </section>

        <section className="insights-panel performance-panel">
          <div className="insights-panel-heading">
            <div>
              <div className="insights-section-kicker">OPERATIONS</div>
              <h2><Activity size={19} /> Operational health</h2>
              <p>Key indicators across your workflow.</p>
            </div>
          </div>

          <div className="insights-health-list">
            <BarRow
              label="Order completion"
              value={stats.completedOrders}
              max={Math.max(stats.totalOrders, 1)}
              suffix={` / ${stats.totalOrders}`}
              color="bar-green"
            />
            <BarRow
              label="Production completion"
              value={stats.productionRate}
              max={100}
              suffix="%"
              color="bar-blue"
            />
            <BarRow
              label="Quality pass rate"
              value={stats.qualityRate}
              max={100}
              suffix="%"
              color="bar-purple"
            />
            <BarRow
              label="Active artisans"
              value={stats.activeArtisans}
              max={Math.max(stats.totalArtisans, 1)}
              suffix={` / ${stats.totalArtisans}`}
              color="bar-gold"
            />
          </div>

          <div className="insights-health-footer">
            <div><span className="health-dot healthy" /> Recorded metrics</div>
            <span>Based on available entries</span>
          </div>
        </section>
      </div>

      <div className="insights-detail-grid">
        <section className="insights-panel">
          <div className="insights-panel-heading">
            <div>
              <div className="insights-section-kicker">MANUFACTURING</div>
              <h2><Factory size={19} /> Production overview</h2>
              <p>Progress of your latest production jobs.</p>
            </div>
          </div>

          {productionItems.length ? (
            <div className="insights-job-list">
              {productionItems.map((job, index) => {
                const planned = number(job.plannedQuantity);
                const completed = number(job.completedQuantity);
                const percent = planned ? Math.min(100, Math.round((completed / planned) * 100)) : 0;
                return (
                  <div className="insights-job" key={job._id || index}>
                    <div className="insights-job-top">
                      <div>
                        <strong>{job.productName || job.jobNumber || `Production job ${index + 1}`}</strong>
                        <span>{job.status || "Status unavailable"}</span>
                      </div>
                      <b>{percent}%</b>
                    </div>
                    <div className="insight-bar-track">
                      <div className="insight-bar-fill bar-blue" style={{ width: `${percent}%` }} />
                    </div>
                    <small>{completed} completed of {planned} planned units</small>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="insights-empty"><Factory size={25} /><span>No production records available yet.</span></div>
          )}
        </section>

        <section className="insights-panel">
          <div className="insights-panel-heading">
            <div>
              <div className="insights-section-kicker">PEOPLE</div>
              <h2><Users size={19} /> Artisan performance</h2>
              <p>Work completion from artisan records.</p>
            </div>
          </div>

          {artisanItems.length ? (
            <div className="insights-artisan-list">
              {artisanItems.map((artisan, index) => {
                const assigned = number(artisan.assignedWork);
                const completed = number(artisan.completedWork);
                const percent = assigned ? Math.min(100, Math.round((completed / assigned) * 100)) : 0;
                return (
                  <div className="insights-artisan" key={artisan._id || index}>
                    <div className="insights-artisan-avatar">
                      {(artisan.name || "A").trim().charAt(0).toUpperCase()}
                    </div>
                    <div className="insights-artisan-info">
                      <strong>{artisan.name || "Artisan"}</strong>
                      <span>{completed} / {assigned} work completed</span>
                      <div className="insights-mini-track">
                        <div style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                    <b>{percent}%</b>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="insights-empty"><Users size={25} /><span>No artisan records available yet.</span></div>
          )}
        </section>
      </div>

      <div className="insights-bottom-grid">
        <section className="insights-panel">
          <div className="insights-panel-heading">
            <div>
              <div className="insights-section-kicker">FINANCE</div>
              <h2><Wallet size={19} /> Artisan payment summary</h2>
              <p>Payment totals from recorded payroll entries.</p>
            </div>
          </div>
          <div className="insights-finance-total">{money(stats.totalWages)}<span>Total recorded wages</span></div>
          <div className="insights-finance-track">
            <div style={{ width: `${stats.totalWages ? (stats.paidWages / stats.totalWages) * 100 : 0}%` }} />
          </div>
          <div className="insights-finance-legend">
            <div><span className="finance-dot paid" /> Paid <strong>{money(stats.paidWages)}</strong></div>
            <div><span className="finance-dot unpaid" /> Balance <strong>{money(stats.unpaidWages)}</strong></div>
          </div>
        </section>

        <section className="insights-panel">
          <div className="insights-panel-heading">
            <div>
              <div className="insights-section-kicker">ORDER PIPELINE</div>
              <h2><ShoppingBag size={19} /> Order status snapshot</h2>
              <p>Current distribution of recorded orders.</p>
            </div>
          </div>
          <div className="insights-order-summary">
            <div><span className="order-status-dot completed" /><span>Completed</span><strong>{stats.completedOrders}</strong></div>
            <div><span className="order-status-dot pending" /><span>Pending</span><strong>{stats.pendingOrders}</strong></div>
            <div><span className="order-status-dot other" /><span>Other statuses</span><strong>{Math.max(0, stats.totalOrders - stats.completedOrders - stats.pendingOrders)}</strong></div>
          </div>
        </section>
      </div>

      <div className="insights-footer-note">
        <Zap size={15} />
        <span>Smart Insights uses recorded RuralERP data and rule-based analysis. Recommendations are operational suggestions, not guaranteed predictions.</span>
      </div>
    </div>
  );
}

