
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Factory,
  Plus,
  RefreshCw,
  Search,
  X,
  Boxes,
  UserRound,
  Play,
  Check,
  Ban,
  ClipboardList,
  TrendingUp,
  PackageCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./AdminProduction.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Presentation-only records. These are never sent to MongoDB.
const demoJobs = [
  {
    _id: "demo-001",
    jobNumber: "JOB-DEMO-001",
    productName: "Handcrafted Wooden Chair",
    productSku: "WOOD-CHAIR-01",
    plannedQuantity: 50,
    completedQuantity: 35,
    artisanName: "Ramesh Kumar",
    status: "In Progress",
    expectedCompletionDate: "2026-12-15",
    materials: [
      { materialName: "Teak Wood", requiredQuantity: 25, unit: "kg" },
      { materialName: "Wood Polish", requiredQuantity: 5, unit: "litres" },
    ],
    isDemo: true,
  },
  {
    _id: "demo-002",
    jobNumber: "JOB-DEMO-002",
    productName: "Traditional Bamboo Basket",
    productSku: "BAM-BASKET-02",
    plannedQuantity: 100,
    completedQuantity: 100,
    artisanName: "Lakshmi Devi",
    status: "Completed",
    expectedCompletionDate: "2026-12-10",
    materials: [
      { materialName: "Bamboo Strips", requiredQuantity: 40, unit: "kg" },
    ],
    isDemo: true,
  },
  {
    _id: "demo-003",
    jobNumber: "JOB-DEMO-003",
    productName: "Handwoven Cotton Bag",
    productSku: "COT-BAG-03",
    plannedQuantity: 80,
    completedQuantity: 0,
    artisanName: "Meena",
    status: "Pending",
    expectedCompletionDate: "2026-12-18",
    materials: [
      { materialName: "Cotton Yarn", requiredQuantity: 20, unit: "kg" },
      { materialName: "Fabric Dye", requiredQuantity: 3, unit: "litres" },
    ],
    isDemo: true,
  },
  {
    _id: "demo-004",
    jobNumber: "JOB-DEMO-004",
    productName: "Decorative Clay Pot",
    productSku: "CLAY-POT-04",
    plannedQuantity: 60,
    completedQuantity: 24,
    artisanName: "Murugan",
    status: "In Progress",
    expectedCompletionDate: "2026-12-16",
    materials: [
      { materialName: "Natural Clay", requiredQuantity: 35, unit: "kg" },
    ],
    isDemo: true,
  },
  {
    _id: "demo-005",
    jobNumber: "JOB-DEMO-005",
    productName: "Palm Leaf Storage Box",
    productSku: "PALM-BOX-05",
    plannedQuantity: 40,
    completedQuantity: 40,
    artisanName: "Selvi",
    status: "Completed",
    expectedCompletionDate: "2026-12-09",
    materials: [
      { materialName: "Palm Leaves", requiredQuantity: 15, unit: "kg" },
    ],
    isDemo: true,
  },
];

const initialForm = {
  productId: "",
  plannedQuantity: 1,
  artisanName: "",
  expectedCompletionDate: "",
  notes: "",
  materials: [],
};

const getProgress = (job) => {
  const planned = Number(job.plannedQuantity || 0);
  const completed = Number(job.completedQuantity || 0);

  return planned > 0
    ? Math.min(100, Math.round((completed / planned) * 100))
    : 0;
};

const getStatusClass = (status = "") =>
  status.toLowerCase().replace(/\s+/g, "-");

function AdminProduction() {
  const { token } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const fetchProductionData = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const [jobResponse, productResponse, inventoryResponse] =
        await Promise.all([
          fetch(`${API_BASE}/production`, { headers }),
          fetch(`${API_BASE}/products`, { headers }),
          fetch(`${API_BASE}/inventory`, { headers }),
        ]);

      const [jobJson, productJson, inventoryJson] = await Promise.all([
        jobResponse.json(),
        productResponse.json(),
        inventoryResponse.json(),
      ]);

      if (!jobResponse.ok) {
        throw new Error(jobJson.message || "Unable to load production jobs.");
      }

      if (!productResponse.ok) {
        throw new Error(productJson.message || "Unable to load products.");
      }

      if (!inventoryResponse.ok) {
        throw new Error(inventoryJson.message || "Unable to load inventory.");
      }

      setJobs(Array.isArray(jobJson.data) ? jobJson.data : []);
      setProducts(
        (Array.isArray(productJson.data) ? productJson.data : []).filter(
          (product) => product.isActive !== false
        )
      );
      setInventory(
        Array.isArray(inventoryJson.data) ? inventoryJson.data : []
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductionData();
  }, [token]);

  // Actual database jobs + sample jobs for presentation.
  const displayJobs = useMemo(
    () => [...jobs, ...demoJobs],
    [jobs]
  );

  const filteredJobs = useMemo(() => {
    const term = search.toLowerCase();

    return displayJobs.filter((job) => {
      const matchesSearch =
        String(job.jobNumber || "").toLowerCase().includes(term) ||
        String(job.productName || "").toLowerCase().includes(term) ||
        String(job.artisanName || "").toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "All" || job.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [displayJobs, search, statusFilter]);

  const stats = useMemo(() => {
    const planned = displayJobs.reduce(
      (sum, job) => sum + Number(job.plannedQuantity || 0),
      0
    );

    const completedUnits = displayJobs.reduce(
      (sum, job) => sum + Number(job.completedQuantity || 0),
      0
    );

    return {
      total: displayJobs.length,
      pending: displayJobs.filter((job) => job.status === "Pending").length,
      progress: displayJobs.filter(
        (job) => job.status === "In Progress"
      ).length,
      completed: displayJobs.filter(
        (job) => job.status === "Completed"
      ).length,
      planned,
      completedUnits,
      efficiency: planned
        ? Math.round((completedUnits / planned) * 100)
        : 0,
    };
  }, [displayJobs]);

  const lowStockItems = inventory.filter(
    (item) =>
      Number(item.quantity || 0) <= Number(item.reorderLevel || 0)
  );

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const addMaterial = () => {
    setForm((previous) => ({
      ...previous,
      materials: [
        ...previous.materials,
        { inventoryItem: "", requiredQuantity: 1 },
      ],
    }));
  };

  const updateMaterial = (index, field, value) => {
    setForm((previous) => ({
      ...previous,
      materials: previous.materials.map((material, i) =>
        i === index ? { ...material, [field]: value } : material
      ),
    }));
  };

  const removeMaterial = (index) => {
    setForm((previous) => ({
      ...previous,
      materials: previous.materials.filter((_, i) => i !== index),
    }));
  };

  const createJob = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_BASE}/production`, {
        method: "POST",
        headers,
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to create production job.");
      }

      setMessage("Production job created successfully!");
      setShowForm(false);
      setForm(initialForm);
      await fetchProductionData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateJobProgress = async (job) => {
    if (job.isDemo) return;

    const entered = window.prompt(
      `Enter total completed quantity (maximum ${job.plannedQuantity}):`,
      String(job.completedQuantity || 0)
    );

    if (entered === null) return;

    const quantity = Number(entered);

    if (
      !Number.isFinite(quantity) ||
      quantity < 0 ||
      quantity > Number(job.plannedQuantity)
    ) {
      setError("Please enter a valid completed quantity.");
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE}/production/${job._id}/progress`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify({ completedQuantity: quantity }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update progress.");
      }

      setMessage("Production progress updated successfully.");
      await fetchProductionData();
    } catch (err) {
      setError(err.message);
    }
  };

  const updateJobStatus = async (job, status) => {
    if (job.isDemo) return;

    if (
      status === "Cancelled" &&
      !window.confirm(`Are you sure you want to cancel ${job.jobNumber}?`)
    ) {
      return;
    }

    const body = { status };

    if (status === "Completed") {
      const entered = window.prompt(
        `Enter final completed quantity (${job.plannedQuantity} required):`,
        String(job.plannedQuantity)
      );

      if (entered === null) return;

      if (Number(entered) !== Number(job.plannedQuantity)) {
        setError("Completed quantity must equal the planned quantity.");
        return;
      }

      body.completedQuantity = Number(entered);
    }

    try {
      const response = await fetch(
        `${API_BASE}/production/${job._id}/status`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify(body),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update job status.");
      }

      setMessage(`Production job ${status.toLowerCase()} successfully.`);
      await fetchProductionData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="admin-production">
      {/* PAGE HEADING */}
      <div className="production-heading">
        <div>
          <span className="production-eyebrow">
            MANUFACTURING / OPERATIONS
          </span>
          <h2>Production Management</h2>
          <p>
            Manage manufacturing schedules, production batches and workflow
            progress.
          </p>
        </div>

        <div className="production-heading-actions">
          <button
            className="production-refresh"
            onClick={fetchProductionData}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="production-create"
            onClick={() => setShowForm(true)}
          >
            <Plus size={17} />
            New Production Job
          </button>
        </div>
      </div>

      {/* MESSAGES */}
      {message && (
        <div className="production-message">
          <CheckCircle2 size={17} />
          {message}
          <button
            type="button"
            onClick={() => setMessage("")}
            style={{
              marginLeft: "auto",
              border: 0,
              background: "transparent",
              color: "inherit",
              cursor: "pointer",
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div className="production-error">
          <AlertTriangle size={17} />
          {error}
          <button
            type="button"
            onClick={() => setError("")}
            style={{
              marginLeft: "auto",
              border: 0,
              background: "transparent",
              color: "inherit",
              cursor: "pointer",
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* DEMO DATA NOTICE */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 11,
          padding: "12px 16px",
          marginBottom: 18,
          background: "#eaf4ec",
          border: "1px solid #c8dfcf",
          borderRadius: 11,
          color: "#285944",
          fontSize: 11,
        }}
      >
        <Activity size={19} />
        <div style={{ flex: 1 }}>
          <strong>Presentation mode</strong>
          <div style={{ marginTop: 3, color: "#648775" }}>
            Sample production records are included. DEMO records are
            read-only and do not modify your database.
          </div>
        </div>
        <strong
          style={{
            padding: "5px 9px",
            background: "#d8eadc",
            borderRadius: 20,
            fontSize: 9,
          }}
        >
          DEMO DATA
        </strong>
      </div>

      {/* SUMMARY CARDS */}
      <div className="production-stats">
        <div className="production-stat-card stat-total">
          <div className="production-stat-top">
            <span>Total Production Jobs</span>
            <div className="production-stat-icon">
              <ClipboardList size={20} />
            </div>
          </div>
          <strong>{stats.total}</strong>
          <small>All registered production batches</small>
        </div>

        <div className="production-stat-card stat-pending">
          <div className="production-stat-top">
            <span>Pending Jobs</span>
            <div className="production-stat-icon">
              <Clock3 size={20} />
            </div>
          </div>
          <strong>{stats.pending}</strong>
          <small>Waiting to begin production</small>
        </div>

        <div className="production-stat-card stat-progress">
          <div className="production-stat-top">
            <span>In Progress</span>
            <div className="production-stat-icon">
              <Activity size={20} />
            </div>
          </div>
          <strong>{stats.progress}</strong>
          <small>Currently being manufactured</small>
        </div>

        <div className="production-stat-card stat-completed">
          <div className="production-stat-top">
            <span>Completed Jobs</span>
            <div className="production-stat-icon">
              <CheckCircle2 size={20} />
            </div>
          </div>
          <strong>{stats.completed}</strong>
          <small>Successfully finished batches</small>
        </div>
      </div>

      {/* PRODUCTION OVERVIEW */}
      <div className="production-overview-grid">
        <section className="production-progress-panel">
          <div className="production-panel-heading">
            <div>
              <h3>Manufacturing Performance</h3>
              <p
                style={{
                  margin: "5px 0 0",
                  color: "#718879",
                  fontSize: 11,
                }}
              >
                Overall production output across displayed jobs
              </p>
            </div>
            <div className="production-panel-icon">
              <TrendingUp size={21} />
            </div>
          </div>

          <div className="production-output-numbers">
            <div>
              <strong>{stats.completedUnits.toLocaleString("en-IN")}</strong>
              <span>Units completed</span>
            </div>
            <div>
              <strong>{stats.planned.toLocaleString("en-IN")}</strong>
              <span>Total units planned</span>
            </div>
          </div>

          <div className="production-progress-track">
            <div
              className="production-progress-fill"
              style={{ width: `${stats.efficiency}%` }}
            />
          </div>

          <div className="production-progress-footer">
            <strong>{stats.efficiency}% completed</strong>
            <span>Production achievement</span>
          </div>
        </section>

        <section className="production-material-panel">
          <div className="production-panel-heading">
            <div>
              <h3>Materials Overview</h3>
              <p
                style={{
                  margin: "5px 0 0",
                  color: "#718879",
                  fontSize: 11,
                }}
              >
                Inventory connected to production
              </p>
            </div>
            <div className="production-panel-icon material-icon">
              <Boxes size={21} />
            </div>
          </div>

          <div className="production-material-number">
            <strong>{inventory.length}</strong>
            <span>Inventory materials tracked</span>
          </div>

          <div
            className={`production-material-alert ${
              lowStockItems.length ? "has-low-stock" : ""
            }`}
          >
            {lowStockItems.length ? (
              <>
                <AlertTriangle size={17} />
                {lowStockItems.length} items need stock attention
              </>
            ) : (
              <>
                <PackageCheck size={17} />
                Inventory monitoring is active
              </>
            )}
          </div>
        </section>
      </div>

      {/* PRODUCTION JOBS */}
      <section className="production-jobs-panel">
        <div className="production-toolbar">
          <div>
            <h3>Production Jobs</h3>
            <p>
              Track artisan assignments, manufacturing output and delivery
              schedules.
            </p>
          </div>

          <div className="production-filters">
            <div className="production-search">
              <Search size={16} />
              <input
                type="text"
                placeholder="Search job, product or artisan..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="production-empty">
            <RefreshCw size={25} />
            <h3>Loading production workspace</h3>
            <p>Fetching production jobs and inventory information.</p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="production-empty">
            <Factory size={30} />
            <h3>No production jobs found</h3>
            <p>Try another search or create a new production job.</p>
            <button onClick={() => setShowForm(true)}>
              <Plus size={15} />
              Create production job
            </button>
          </div>
        ) : (
          <div className="production-table-wrap">
            <table className="production-table">
              <thead>
                <tr>
                  <th>JOB DETAILS</th>
                  <th>ARTISAN</th>
                  <th>PRODUCTION OUTPUT</th>
                  <th>DELIVERY DATE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredJobs.map((job) => {
                  const progress = getProgress(job);

                  return (
                    <tr key={job._id}>
                      <td>
                        <strong>{job.productName}</strong>
                        <small className="production-job-number">
                          {job.jobNumber || "Production job"}
                        </small>
                        {job.isDemo && (
                          <small
                            style={{
                              display: "inline-block",
                              marginTop: 5,
                              padding: "3px 7px",
                              color: "#286347",
                              background: "#d8ebdd",
                              borderRadius: 10,
                              fontWeight: 800,
                            }}
                          >
                            DEMO RECORD
                          </small>
                        )}
                      </td>

                      <td>
                        <span className="production-artisan">
                          <UserRound size={15} />
                          {job.artisanName || "Unassigned"}
                        </span>
                      </td>

                      <td>
                        <strong>
                          {Number(job.completedQuantity || 0).toLocaleString(
                            "en-IN"
                          )}
                          <span className="production-quantity-total">
                            / {Number(job.plannedQuantity || 0).toLocaleString(
                              "en-IN"
                            )}
                          </span>
                        </strong>
                        <small>{progress}% completed</small>
                        <div
                          style={{
                            width: 105,
                            height: 5,
                            marginTop: 6,
                            overflow: "hidden",
                            background: "#cbded0",
                            borderRadius: 10,
                          }}
                        >
                          <div
                            style={{
                              width: `${progress}%`,
                              height: "100%",
                              background: "#287a52",
                              borderRadius: 10,
                            }}
                          />
                        </div>
                      </td>

                      <td>
                        <span className="production-date">
                          <CalendarDays size={15} />
                          {job.expectedCompletionDate
                            ? new Date(
                                job.expectedCompletionDate
                              ).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })
                            : "Not scheduled"}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`production-status production-status-${getStatusClass(
                            job.status
                          )}`}
                        >
                          {job.status}
                        </span>
                      </td>

                      <td>
                        <div className="production-row-actions">
                          {job.isDemo ? (
                            <span className="production-no-action">
                              Demo only
                            </span>
                          ) : (
                            <>
                              {job.status === "Pending" && (
                                <button
                                  className="action-start"
                                  title="Start production"
                                  onClick={() =>
                                    updateJobStatus(job, "In Progress")
                                  }
                                >
                                  <Play size={13} />
                                  Start
                                </button>
                              )}

                              {job.status === "In Progress" && (
                                <>
                                  <button
                                    className="action-start"
                                    title="Update production quantity"
                                    onClick={() => updateJobProgress(job)}
                                  >
                                    <Activity size={13} />
                                    Update
                                  </button>
                                  <button
                                    className="action-complete"
                                    title="Complete production"
                                    onClick={() =>
                                      updateJobStatus(job, "Completed")
                                    }
                                  >
                                    <Check size={13} />
                                    Complete
                                  </button>
                                </>
                              )}

                              {["Pending", "In Progress"].includes(
                                job.status
                              ) && (
                                <button
                                  className="action-cancel"
                                  title="Cancel production job"
                                  onClick={() =>
                                    updateJobStatus(job, "Cancelled")
                                  }
                                >
                                  <Ban size={14} />
                                </button>
                              )}

                              {["Completed", "Cancelled"].includes(
                                job.status
                              ) && (
                                <span className="production-no-action">
                                  No actions
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* CREATE PRODUCTION JOB MODAL */}
      {showForm && (
        <div
          className="production-modal-overlay"
          onClick={() => setShowForm(false)}
        >
          <div
            className="production-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="production-modal-heading">
              <div>
                <h3>Create Production Job</h3>
                <p>Set up a new manufacturing batch and assign an artisan.</p>
              </div>

              <button
                type="button"
                className="production-modal-close"
                onClick={() => setShowForm(false)}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={createJob}>
              <div className="production-form-grid">
                <label>
                  Product
                  <select
                    required
                    value={form.productId}
                    onChange={(event) =>
                      updateForm("productId", event.target.value)
                    }
                  >
                    <option value="">Select product</option>
                    {products.map((product) => (
                      <option key={product._id} value={product._id}>
                        {product.productName}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Planned quantity
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.plannedQuantity}
                    onChange={(event) =>
                      updateForm(
                        "plannedQuantity",
                        Number(event.target.value)
                      )
                    }
                  />
                </label>

                <label>
                  Artisan name
                  <input
                    type="text"
                    placeholder="Enter artisan name"
                    value={form.artisanName}
                    onChange={(event) =>
                      updateForm("artisanName", event.target.value)
                    }
                  />
                </label>

                <label>
                  Expected completion date
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split("T")[0]}
                    value={form.expectedCompletionDate}
                    onChange={(event) =>
                      updateForm(
                        "expectedCompletionDate",
                        event.target.value
                      )
                    }
                  />
                </label>
              </div>

              <div className="production-material-form">
                <div className="production-material-form-heading">
                  <div>
                    <h4>Required materials</h4>
                    <p>Choose raw materials from your inventory.</p>
                  </div>

                  <button
                    type="button"
                    className="production-add-material"
                    onClick={addMaterial}
                  >
                    <Plus size={14} />
                    Add material
                  </button>
                </div>

                {form.materials.length === 0 && (
                  <div className="production-no-materials">
                    No materials added yet. Add materials if this production
                    job requires inventory items.
                  </div>
                )}

                {form.materials.map((material, index) => (
                  <div className="production-material-row" key={index}>
                    <select
                      required
                      value={material.inventoryItem}
                      onChange={(event) =>
                        updateMaterial(
                          index,
                          "inventoryItem",
                          event.target.value
                        )
                      }
                    >
                      <option value="">Select material</option>
                      {inventory.map((item) => (
                        <option key={item._id} value={item._id}>
                          {item.productName} ({item.sku})
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      required
                      value={material.requiredQuantity}
                      onChange={(event) =>
                        updateMaterial(
                          index,
                          "requiredQuantity",
                          Number(event.target.value)
                        )
                      }
                      placeholder="Quantity"
                    />

                    <button
                      type="button"
                      className="production-remove-material"
                      onClick={() => removeMaterial(index)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <label className="production-notes-label">
                Production notes
                <textarea
                  rows="3"
                  maxLength="1000"
                  placeholder="Add special instructions..."
                  value={form.notes}
                  onChange={(event) =>
                    updateForm("notes", event.target.value)
                  }
                />
              </label>

              <div className="production-form-actions">
                <button
                  type="button"
                  className="production-cancel-button"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="production-submit-button"
                  disabled={saving}
                >
                  {saving ? "Creating..." : "Create Production Job"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProduction;

