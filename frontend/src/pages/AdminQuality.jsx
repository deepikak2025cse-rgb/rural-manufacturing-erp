
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  X,
  Pencil,
  TrendingUp,
  UserRound,
  XCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./AdminQuality.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const demoInspections = [
  {
    _id: "qc-demo-1",
    inspectionNumber: "QC-DEMO-001",
    productName: "Handcrafted Wooden Chair",
    productSku: "WOOD-CHAIR-01",
    artisanName: "Ramesh Kumar",
    inspectorName: "Quality Team",
    quantityInspected: 50,
    passedQuantity: 48,
    failedQuantity: 2,
    qualityScore: 96,
    status: "Rework",
    defectType: "Surface Finish",
    inspectionDate: "2026-12-11",
    isDemo: true,
  },
  {
    _id: "qc-demo-2",
    inspectionNumber: "QC-DEMO-002",
    productName: "Traditional Bamboo Basket",
    productSku: "BAM-BASKET-02",
    artisanName: "Lakshmi Devi",
    inspectorName: "Quality Team",
    quantityInspected: 40,
    passedQuantity: 40,
    failedQuantity: 0,
    qualityScore: 100,
    status: "Passed",
    defectType: "None",
    inspectionDate: "2026-12-10",
    isDemo: true,
  },
  {
    _id: "qc-demo-3",
    inspectionNumber: "QC-DEMO-003",
    productName: "Handwoven Cotton Bag",
    productSku: "COT-BAG-03",
    artisanName: "Meena",
    inspectorName: "Quality Team",
    quantityInspected: 30,
    passedQuantity: 25,
    failedQuantity: 5,
    qualityScore: 83,
    status: "Rework",
    defectType: "Stitching",
    inspectionDate: "2026-12-09",
    isDemo: true,
  },
  {
    _id: "qc-demo-4",
    inspectionNumber: "QC-DEMO-004",
    productName: "Decorative Clay Pot",
    productSku: "CLAY-POT-04",
    artisanName: "Murugan",
    inspectorName: "Quality Team",
    quantityInspected: 20,
    passedQuantity: 0,
    failedQuantity: 20,
    qualityScore: 0,
    status: "Failed",
    defectType: "Cracks",
    inspectionDate: "2026-12-08",
    isDemo: true,
  },
];

const initialForm = {
  productId: "",
  productionJobId: "",
  artisanName: "",
  inspectorName: "",
  quantityInspected: 1,
  passedQuantity: 1,
  failedQuantity: 0,
  defectType: "None",
  defectDescription: "",
  inspectionDate: new Date().toISOString().slice(0, 10),
  remarks: "",
};

const getStatusClass = (status = "") =>
  status.toLowerCase().replace(/\s+/g, "-");

function AdminQuality() {
  const { token } = useAuth();

  const [inspections, setInspections] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingInspection, setEditingInspection] = useState(null);
  const [form, setForm] = useState(initialForm);

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const fetchQualityData = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const [qualityResponse, productResponse] = await Promise.all([
        fetch(`${API_BASE}/quality`, { headers }),
        fetch(`${API_BASE}/products`, { headers }),
      ]);

      const [qualityJson, productJson] = await Promise.all([
        qualityResponse.json(),
        productResponse.json(),
      ]);

      if (!qualityResponse.ok) {
        throw new Error(
          qualityJson.message || "Unable to load quality inspections."
        );
      }

      if (!productResponse.ok) {
        throw new Error(productJson.message || "Unable to load products.");
      }

      setInspections(
        Array.isArray(qualityJson.data) ? qualityJson.data : []
      );

      setProducts(
        (Array.isArray(productJson.data) ? productJson.data : []).filter(
          (product) => product.isActive !== false
        )
      );
    } catch (err) {
      setError(err.message || "Unable to load Quality Control.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQualityData();
  }, [token]);

  const displayInspections = useMemo(
    () => [...inspections, ...demoInspections],
    [inspections]
  );

  const stats = useMemo(() => {
    const total = displayInspections.length;

    const inspected = displayInspections.reduce(
      (sum, item) => sum + Number(item.quantityInspected || 0),
      0
    );

    const passed = displayInspections.reduce(
      (sum, item) => sum + Number(item.passedQuantity || 0),
      0
    );

    const failed = displayInspections.reduce(
      (sum, item) => sum + Number(item.failedQuantity || 0),
      0
    );

    return {
      total,
      passed,
      failed,
      inspected,
      passedRecords: displayInspections.filter(
        (item) => item.status === "Passed"
      ).length,
      failedRecords: displayInspections.filter(
        (item) => item.status === "Failed"
      ).length,
      rework: displayInspections.filter(
        (item) => item.status === "Rework"
      ).length,
      score: inspected ? Math.round((passed / inspected) * 100) : 0,
    };
  }, [displayInspections]);

  const filteredInspections = useMemo(() => {
    const term = search.toLowerCase();

    return displayInspections.filter((item) => {
      const matchesSearch =
        String(item.inspectionNumber || "").toLowerCase().includes(term) ||
        String(item.productName || "").toLowerCase().includes(term) ||
        String(item.artisanName || "").toLowerCase().includes(term) ||
        String(item.defectType || "").toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [displayInspections, search, statusFilter]);

  const updateForm = (field, value) => {
    setForm((previous) => {
      const next = { ...previous, [field]: value };

      if (field === "quantityInspected") {
        const quantity = Math.max(1, Number(value) || 1);
        next.quantityInspected = quantity;
        next.passedQuantity = Math.min(
          Number(previous.passedQuantity) || 0,
          quantity
        );
        next.failedQuantity =
          quantity - next.passedQuantity;
      }

      if (field === "passedQuantity") {
        const passed = Math.max(0, Number(value) || 0);
        next.passedQuantity = Math.min(
          passed,
          Number(previous.quantityInspected)
        );
        next.failedQuantity =
          Number(previous.quantityInspected) - next.passedQuantity;
      }

      if (field === "failedQuantity") {
        const failed = Math.max(0, Number(value) || 0);
        next.failedQuantity = Math.min(
          failed,
          Number(previous.quantityInspected)
        );
        next.passedQuantity =
          Number(previous.quantityInspected) - next.failedQuantity;
      }

      return next;
    });
  };

  const openCreateForm = () => {
    setEditingInspection(null);
    setForm(initialForm);
    setShowForm(true);
    setError("");
    setMessage("");
  };

  const openEditForm = (inspection) => {
    setEditingInspection(inspection);

    setForm({
      productId: inspection.product?._id || "",
      productionJobId: inspection.productionJob?._id || "",
      artisanName: inspection.artisanName || "",
      inspectorName: inspection.inspectorName || "",
      quantityInspected: inspection.quantityInspected || 1,
      passedQuantity: inspection.passedQuantity || 0,
      failedQuantity: inspection.failedQuantity || 0,
      defectType: inspection.defectType || "None",
      defectDescription: inspection.defectDescription || "",
      inspectionDate: inspection.inspectionDate
        ? new Date(inspection.inspectionDate).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      remarks: inspection.remarks || "",
    });

    setShowForm(true);
    setError("");
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingInspection(null);
    setForm(initialForm);
  };

  const saveInspection = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (
      Number(form.passedQuantity) + Number(form.failedQuantity) !==
      Number(form.quantityInspected)
    ) {
      setError("Passed and failed quantities must equal inspected quantity.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...form,
        quantityInspected: Number(form.quantityInspected),
        passedQuantity: Number(form.passedQuantity),
        failedQuantity: Number(form.failedQuantity),
      };

      const isEditing = Boolean(editingInspection);

      const url = isEditing
        ? `${API_BASE}/quality/${editingInspection._id}`
        : `${API_BASE}/quality`;

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers,
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save inspection.");
      }

      setMessage(
        isEditing
          ? "Quality inspection updated successfully."
          : "Quality inspection created successfully."
      );

      closeForm();
      await fetchQualityData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteInspection = async (inspection) => {
    if (inspection.isDemo) return;

    if (
      !window.confirm(
        `Delete inspection ${inspection.inspectionNumber}? This cannot be undone.`
      )
    ) {
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE}/quality/${inspection._id}`,
        {
          method: "DELETE",
          headers,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete inspection.");
      }

      setMessage("Inspection deleted successfully.");
      await fetchQualityData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="admin-quality">
      <div className="quality-heading">
        <div>
          <span className="quality-eyebrow">MANUFACTURING / QUALITY ASSURANCE</span>
          <h2>Quality Control</h2>
          <p>
            Monitor product standards, inspect manufacturing output and track
            defects before delivery.
          </p>
        </div>

        <div className="quality-heading-actions">
          <button
            className="quality-refresh"
            onClick={fetchQualityData}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          <button className="quality-create" onClick={openCreateForm}>
            <Plus size={17} />
            New Inspection
          </button>
        </div>
      </div>

      {message && (
        <div className="quality-message">
          <CheckCircle2 size={17} />
          {message}
          <button onClick={() => setMessage("")}><X size={16} /></button>
        </div>
      )}

      {error && (
        <div className="quality-error">
          <AlertTriangle size={17} />
          {error}
          <button onClick={() => setError("")}><X size={16} /></button>
        </div>
      )}

      <div className="quality-demo-notice">
        <ShieldCheck size={20} />
        <div>
          <strong>Quality assurance workspace</strong>
          <span>
            Sample inspection records are included for demonstration.
            DEMO records are read-only and are not stored in MongoDB.
          </span>
        </div>
        <b>DEMO DATA</b>
      </div>

      <div className="quality-stats">
        <div className="quality-stat-card quality-stat-total">
          <div className="quality-stat-top">
            <span>Total Inspections</span>
            <div><ClipboardList size={21} /></div>
          </div>
          <strong>{stats.total}</strong>
          <small>Registered inspection records</small>
        </div>

        <div className="quality-stat-card quality-stat-score">
          <div className="quality-stat-top">
            <span>Overall Quality Score</span>
            <div><TrendingUp size={21} /></div>
          </div>
          <strong>{stats.score}%</strong>
          <small>Units passing inspection</small>
        </div>

        <div className="quality-stat-card quality-stat-passed">
          <div className="quality-stat-top">
            <span>Passed Units</span>
            <div><CheckCircle2 size={21} /></div>
          </div>
          <strong>{stats.passed.toLocaleString("en-IN")}</strong>
          <small>{stats.passedRecords} fully passed records</small>
        </div>

        <div className="quality-stat-card quality-stat-failed">
          <div className="quality-stat-top">
            <span>Failed Units</span>
            <div><XCircle size={21} /></div>
          </div>
          <strong>{stats.failed.toLocaleString("en-IN")}</strong>
          <small>{stats.failedRecords} failed records Â· {stats.rework} rework</small>
        </div>
      </div>

      <div className="quality-overview-grid">
        <section className="quality-performance-panel">
          <div className="quality-panel-heading">
            <div>
              <h3>Inspection Performance</h3>
              <p>Quality distribution across all displayed inspections</p>
            </div>
            <div className="quality-panel-icon"><Activity size={21} /></div>
          </div>

          <div className="quality-score-display">
            <div className="quality-score-ring">
              <strong>{stats.score}%</strong>
              <span>Pass rate</span>
            </div>
            <div className="quality-score-details">
              <div>
                <span className="quality-dot passed-dot" />
                <span>Passed units</span>
                <strong>{stats.passed}</strong>
              </div>
              <div>
                <span className="quality-dot failed-dot" />
                <span>Failed units</span>
                <strong>{stats.failed}</strong>
              </div>
              <div>
                <span className="quality-dot total-dot" />
                <span>Total inspected</span>
                <strong>{stats.inspected}</strong>
              </div>
            </div>
          </div>

          <div className="quality-distribution">
            <div
              className="quality-distribution-passed"
              style={{
                width: `${stats.inspected ? (stats.passed / stats.inspected) * 100 : 0}%`,
              }}
            />
            <div
              className="quality-distribution-failed"
              style={{
                width: `${stats.inspected ? (stats.failed / stats.inspected) * 100 : 0}%`,
              }}
            />
          </div>
          <div className="quality-performance-footer">
            <span>Quality distribution</span>
            <strong>{stats.inspected} units inspected</strong>
          </div>
        </section>

        <section className="quality-defect-panel">
          <div className="quality-panel-heading">
            <div>
              <h3>Quality Alerts</h3>
              <p>Records requiring attention</p>
            </div>
            <div className="quality-panel-icon alert-panel-icon">
              <AlertTriangle size={21} />
            </div>
          </div>

          <div className="quality-alert-number">
            <strong>{stats.failedRecords + stats.rework}</strong>
            <span>Inspections need review</span>
          </div>

          <div className="quality-alert-row">
            <div className="quality-alert-symbol"><XCircle size={17} /></div>
            <div><strong>Failed inspections</strong><span>Entire batch did not pass</span></div>
            <b>{stats.failedRecords}</b>
          </div>

          <div className="quality-alert-row">
            <div className="quality-alert-symbol rework-symbol"><RefreshCw size={17} /></div>
            <div><strong>Rework required</strong><span>Some units have defects</span></div>
            <b>{stats.rework}</b>
          </div>
        </section>
      </div>

      <section className="quality-records-panel">
        <div className="quality-toolbar">
          <div>
            <h3>Inspection Records</h3>
            <p>Review inspection outcomes, products and detected defects.</p>
          </div>

          <div className="quality-filters">
            <div className="quality-search">
              <Search size={16} />
              <input
                placeholder="Search product, inspector or defect..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All statuses</option>
              <option value="Passed">Passed</option>
              <option value="Failed">Failed</option>
              <option value="Rework">Rework</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="quality-empty">
            <RefreshCw size={25} />
            <h3>Loading inspection records</h3>
            <p>Fetching quality information from your workspace.</p>
          </div>
        ) : filteredInspections.length === 0 ? (
          <div className="quality-empty">
            <ClipboardCheck size={30} />
            <h3>No inspection records found</h3>
            <p>Try another search or create a new quality inspection.</p>
            <button onClick={openCreateForm}><Plus size={15} /> Add inspection</button>
          </div>
        ) : (
          <div className="quality-table-wrap">
            <table className="quality-table">
              <thead>
                <tr>
                  <th>INSPECTION</th>
                  <th>PRODUCT</th>
                  <th>ARTISAN / INSPECTOR</th>
                  <th>QUANTITY</th>
                  <th>QUALITY SCORE</th>
                  <th>DEFECT</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredInspections.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <strong>{item.inspectionNumber}</strong>
                      <small className="quality-date">
                        <CalendarDays size={13} />
                        {new Date(item.inspectionDate).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </small>
                      {item.isDemo && <small className="quality-demo-tag">DEMO</small>}
                    </td>
                    <td>
                      <strong>{item.productName}</strong>
                      <small className="quality-sku">{item.productSku || "No SKU"}</small>
                    </td>
                    <td>
                      <span className="quality-person"><UserRound size={14} />{item.artisanName || "Unassigned"}</span>
                      <small className="quality-inspector">By {item.inspectorName || "â€”"}</small>
                    </td>
                    <td>
                      <strong>{item.passedQuantity} / {item.quantityInspected}</strong>
                      <small className="quality-quantity-failed">{item.failedQuantity} failed</small>
                    </td>
                    <td>
                      <strong className="quality-score-value">{item.qualityScore ?? 0}%</strong>
                      <div className="quality-mini-track">
                        <div style={{ width: `${item.qualityScore ?? 0}%` }} />
                      </div>
                    </td>
                    <td>
                      <span className="quality-defect-name">{item.defectType || "None"}</span>
                    </td>
                    <td>
                      <span className={`quality-status quality-status-${getStatusClass(item.status)}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      {item.isDemo ? (
                        <span className="quality-no-action">Demo only</span>
                      ) : (
                        <div className="quality-row-actions">
                          <button title="Edit inspection" onClick={() => openEditForm(item)}>
                            <Pencil size={15} />
                          </button>
                          <button title="Delete inspection" onClick={() => deleteInspection(item)}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showForm && (
        <div className="quality-modal-overlay" onClick={closeForm}>
          <div className="quality-modal" onClick={(event) => event.stopPropagation()}>
            <div className="quality-modal-heading">
              <div>
                <span>QUALITY ASSURANCE</span>
                <h3>{editingInspection ? "Edit Inspection" : "New Quality Inspection"}</h3>
                <p>Enter the inspection details and product quality results.</p>
              </div>
              <button type="button" onClick={closeForm}><X size={19} /></button>
            </div>

            <form onSubmit={saveInspection}>
              <div className="quality-form-grid">
                <label>
                  Product
                  <select
                    required
                    value={form.productId}
                    onChange={(event) => updateForm("productId", event.target.value)}
                    disabled={Boolean(editingInspection)}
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
                  Artisan name
                  <input
                    value={form.artisanName}
                    onChange={(event) => updateForm("artisanName", event.target.value)}
                    placeholder="Enter artisan name"
                  />
                </label>

                <label>
                  Inspector name
                  <input
                    required
                    value={form.inspectorName}
                    onChange={(event) => updateForm("inspectorName", event.target.value)}
                    placeholder="Enter inspector name"
                  />
                </label>

                <label>
                  Inspection date
                  <input
                    type="date"
                    required
                    value={form.inspectionDate}
                    onChange={(event) => updateForm("inspectionDate", event.target.value)}
                  />
                </label>

                <label>
                  Quantity inspected
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.quantityInspected}
                    onChange={(event) => updateForm("quantityInspected", event.target.value)}
                  />
                </label>

                <label>
                  Passed quantity
                  <input
                    type="number"
                    min="0"
                    max={form.quantityInspected}
                    required
                    value={form.passedQuantity}
                    onChange={(event) => updateForm("passedQuantity", event.target.value)}
                  />
                </label>

                <label>
                  Failed quantity
                  <input
                    type="number"
                    min="0"
                    max={form.quantityInspected}
                    required
                    value={form.failedQuantity}
                    onChange={(event) => updateForm("failedQuantity", event.target.value)}
                  />
                </label>

                <label>
                  Defect category
                  <select
                    value={form.defectType}
                    onChange={(event) => updateForm("defectType", event.target.value)}
                  >
                    <option>None</option>
                    <option>Surface Finish</option>
                    <option>Cracks</option>
                    <option>Stitching</option>
                    <option>Size / Dimensions</option>
                    <option>Material Defect</option>
                    <option>Color Variation</option>
                    <option>Packaging</option>
                    <option>Other</option>
                  </select>
                </label>
              </div>

              <label className="quality-full-label">
                Defect description
                <textarea
                  rows="2"
                  maxLength="1000"
                  value={form.defectDescription}
                  onChange={(event) => updateForm("defectDescription", event.target.value)}
                  placeholder="Describe any defects found..."
                />
              </label>

              <label className="quality-full-label">
                Inspection remarks
                <textarea
                  rows="2"
                  maxLength="1000"
                  value={form.remarks}
                  onChange={(event) => updateForm("remarks", event.target.value)}
                  placeholder="Add additional inspection notes..."
                />
              </label>

              <div className="quality-form-summary">
                <div><span>Inspected</span><strong>{form.quantityInspected}</strong></div>
                <div><span>Passed</span><strong>{form.passedQuantity}</strong></div>
                <div><span>Failed</span><strong>{form.failedQuantity}</strong></div>
                <div><span>Quality score</span><strong>{form.quantityInspected ? Math.round((form.passedQuantity / form.quantityInspected) * 100) : 0}%</strong></div>
              </div>

              <div className="quality-form-actions">
                <button type="button" onClick={closeForm} disabled={saving}>Cancel</button>
                <button type="submit" disabled={saving}>
                  {saving ? "Saving..." : editingInspection ? "Save Changes" : "Create Inspection"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminQuality;

