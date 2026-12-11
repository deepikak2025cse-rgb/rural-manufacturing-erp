
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  LifeBuoy,
  Clock3,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  X,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./AdminAssistance.css";

const API_URL = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_URL || "http://localhost:5000/api") + "/assistance";

const initialRequests = [
  {
    id: "REQ-1001",
    name: "Lakshmi Devi",
    category: "Payment Issue",
    subject: "Payment status not updated",
    description: "My recent artisan payment is still showing as pending.",
    priority: "High",
    status: "Pending",
    date: "11 Dec 2026",
    demo: true,
  },
  {
    id: "REQ-1002",
    name: "Murugan",
    category: "Production",
    subject: "Unable to update production progress",
    description: "The production completion value is not updating correctly.",
    priority: "Medium",
    status: "In Progress",
    date: "10 Dec 2026",
    demo: true,
  },
  {
    id: "REQ-1003",
    name: "Kavitha",
    category: "Inventory",
    subject: "Material quantity mismatch",
    description: "The displayed material quantity differs from the physical stock.",
    priority: "High",
    status: "Pending",
    date: "10 Dec 2026",
    demo: true,
  },
  {
    id: "REQ-1004",
    name: "Ramesh Kumar",
    category: "Account",
    subject: "Need help updating profile",
    description: "I need assistance correcting my profile details.",
    priority: "Low",
    status: "Resolved",
    date: "09 Dec 2026",
    demo: true,
  },
  {
    id: "REQ-1005",
    name: "Selvi",
    category: "Orders",
    subject: "Order details clarification",
    description: "Please clarify the current status of my order.",
    priority: "Medium",
    status: "In Progress",
    date: "08 Dec 2026",
    demo: true,
  },
];

const statusOptions = ["Pending", "In Progress", "Resolved"];

const categories = [
  "General",
  "Orders",
  "Inventory",
  "Production",
  "Payment Issue",
  "Account",
  "Technical",
];

const emptyForm = {
  category: "General",
  subject: "",
  description: "",
  priority: "Medium",
};

function getArray(result) {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.requests)) return result.requests;
  return [];
}

function formatDate(value) {
  if (!value) return "â€”";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function mapRequest(item) {
  return {
    id: item._id || item.id,
    requestId: item.requestId || item._id,
    name: item.requesterName || item.requester?.name || "Unknown",
    category: item.category || "General",
    subject: item.subject || "No subject",
    description: item.description || "",
    priority: item.priority || "Medium",
    status: item.status || "Pending",
    date: formatDate(item.createdAt || item.date),
    adminResponse: item.adminResponse || "",
    demo: false,
  };
}

export default function AdminAssistance() {
  const { token } = useAuth();

  const [requests, setRequests] = useState(initialRequests);
  const [demoMode, setDemoMode] = useState(true);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [adminResponse, setAdminResponse] = useState("");

  const getHeaders = useCallback(() => {
    const currentToken =
      token || sessionStorage.getItem("ruralERPToken") || "";

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${currentToken}`,
    };
  }, [token]);

  const loadRequests = useCallback(async () => {
    const currentToken =
      token || sessionStorage.getItem("ruralERPToken");

    if (!currentToken) {
      setRequests(initialRequests);
      setDemoMode(true);
      setError("Login is required to load live assistance requests.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        headers: getHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load requests.");
      }

      setRequests(getArray(result).map(mapRequest));
      setDemoMode(false);
    } catch (err) {
      setRequests(initialRequests);
      setDemoMode(true);
      setError(`${err.message} Showing sample records.`);
    } finally {
      setLoading(false);
    }
  }, [token, getHeaders]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const stats = useMemo(
    () => ({
      total: requests.length,
      pending: requests.filter((r) => r.status === "Pending").length,
      progress: requests.filter((r) => r.status === "In Progress").length,
      resolved: requests.filter((r) => r.status === "Resolved").length,
    }),
    [requests]
  );

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();

    return requests.filter((r) => {
      const matchesSearch =
        !term ||
        [r.id, r.requestId, r.name, r.subject, r.category].some((value) =>
          String(value).toLowerCase().includes(term)
        );

      const matchesStatus =
        statusFilter === "All" || r.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [requests, search, statusFilter]);

  async function updateStatus() {
    if (!selected || demoMode || selected.demo) {
      setError("Sample requests cannot be updated.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/${selected.id}`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({
          status: selected.status,
          adminResponse,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update request.");
      }

      const updated = mapRequest(result.data);

      setRequests((current) =>
        current.map((request) =>
          request.id === updated.id ? updated : request
        )
      );

      setSelected(updated);
      setAdminResponse(updated.adminResponse);
    } catch (err) {
      setError(err.message || "Update failed.");
    } finally {
      setSaving(false);
    }
  }

  async function addRequest(event) {
    event.preventDefault();

    if (demoMode) {
      setError("Login and connect to the live database to create requests.");
      return;
    }

    if (!form.subject.trim() || !form.description.trim()) return;

    setSaving(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          category: form.category,
          subject: form.subject.trim(),
          description: form.description.trim(),
          priority: form.priority,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to create request.");
      }

      setRequests((current) => [mapRequest(result.data), ...current]);
      setForm(emptyForm);
      setShowForm(false);
    } catch (err) {
      setError(err.message || "Unable to create request.");
    } finally {
      setSaving(false);
    }
  }

  function openDetails(request) {
    setSelected(request);
    setAdminResponse(request.adminResponse || "");
  }

  return (
    <div className="admin-assistance">
      <div className="assistance-header">
        <div>
          <div className="assistance-eyebrow">
            <LifeBuoy size={14} /> SUPPORT MANAGEMENT
          </div>
          <h1>Need Assistance</h1>
          <p>
            Manage support requests and help keep your operations running smoothly.
          </p>
        </div>

        <button
          className="assistance-primary-btn"
          onClick={() => setShowForm(true)}
        >
          <Plus size={16} /> Add request
        </button>
      </div>

      <div className="assistance-demo-notice">
        <AlertCircle size={16} />
        <span>
          {demoMode ? (
            <>
              <strong>DEMO MODE</strong> â€” Sample requests are displayed.
              Changes to sample records are not saved.
            </>
          ) : (
            <>
              <strong>LIVE DATA</strong> â€” Connected to the assistance database.
            </>
          )}
        </span>
      </div>

      {error && (
        <div className="assistance-demo-notice">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="assistance-stats">
        <div className="assistance-stat">
          <div className="assistance-stat-icon total">
            <MessageSquare size={19} />
          </div>
          <span>Total requests</span>
          <strong>{stats.total}</strong>
          <small>All support requests</small>
        </div>

        <div className="assistance-stat">
          <div className="assistance-stat-icon pending">
            <Clock3 size={19} />
          </div>
          <span>Pending</span>
          <strong>{stats.pending}</strong>
          <small>Awaiting attention</small>
        </div>

        <div className="assistance-stat">
          <div className="assistance-stat-icon progress">
            <RefreshCw size={19} />
          </div>
          <span>In progress</span>
          <strong>{stats.progress}</strong>
          <small>Currently being handled</small>
        </div>

        <div className="assistance-stat">
          <div className="assistance-stat-icon resolved">
            <CheckCircle2 size={19} />
          </div>
          <span>Resolved</span>
          <strong>{stats.resolved}</strong>
          <small>Successfully completed</small>
        </div>
      </div>

      <section className="assistance-panel">
        <div className="assistance-panel-heading">
          <div>
            <h2>Support requests</h2>
            <p>Review requests and update their progress.</p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span className="assistance-result-count">
              {filtered.length} records
            </span>

            <button
              className="assistance-view-btn"
              type="button"
              onClick={loadRequests}
              disabled={loading}
            >
              <RefreshCw size={14} />
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>
        </div>

        <div className="assistance-toolbar">
          <div className="assistance-search">
            <Search size={16} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search requests, names or categories..."
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All statuses</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="assistance-table-wrap">
          <table className="assistance-table">
            <thead>
              <tr>
                <th>REQUEST</th>
                <th>REQUESTED BY</th>
                <th>CATEGORY</th>
                <th>PRIORITY</th>
                <th>STATUS</th>
                <th>DATE</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((request) => (
                <tr key={request.id}>
                  <td>
                    <strong>{request.requestId || request.id}</strong>
                    <span className="assistance-subject">
                      {request.subject}
                    </span>
                  </td>

                  <td>{request.name}</td>
                  <td>{request.category}</td>

                  <td>
                    <span
                      className={`assistance-priority ${request.priority.toLowerCase()}`}
                    >
                      {request.priority}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`assistance-status ${request.status.toLowerCase().replace(" ", "-")}`}
                    >
                      {request.status}
                    </span>
                  </td>

                  <td>{request.date}</td>

                  <td>
                    <button
                      className="assistance-view-btn"
                      onClick={() => openDetails(request)}
                    >
                      View <ArrowUpRight size={13} />
                    </button>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan="7" className="assistance-empty">
                    <LifeBuoy size={25} />
                    <strong>No requests found</strong>
                    <span>
                      {loading
                        ? "Loading requests..."
                        : "Try changing your search or filter."}
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selected && (
        <div
          className="assistance-overlay"
          onClick={() => setSelected(null)}
        >
          <div
            className="assistance-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="assistance-modal-heading">
              <div>
                <span>REQUEST DETAILS</span>
                <h2>{selected.requestId || selected.id}</h2>
              </div>

              <button
                className="assistance-close"
                onClick={() => setSelected(null)}
              >
                <X size={19} />
              </button>
            </div>

            <div className="assistance-detail">
              <small>SUBJECT</small>
              <strong>{selected.subject}</strong>
            </div>

            <div className="assistance-detail-grid">
              <div className="assistance-detail">
                <small>REQUESTED BY</small>
                <strong>{selected.name}</strong>
              </div>

              <div className="assistance-detail">
                <small>CATEGORY</small>
                <strong>{selected.category}</strong>
              </div>

              <div className="assistance-detail">
                <small>PRIORITY</small>
                <strong>{selected.priority}</strong>
              </div>

              <div className="assistance-detail">
                <small>DATE</small>
                <strong>{selected.date}</strong>
              </div>
            </div>

            <div className="assistance-detail">
              <small>DESCRIPTION</small>
              <p>{selected.description}</p>
            </div>

            <div className="assistance-detail">
              <small>UPDATE REQUEST STATUS</small>
              <select
                value={selected.status}
                disabled={saving || demoMode}
                onChange={(e) =>
                  setSelected({ ...selected, status: e.target.value })
                }
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="assistance-detail">
              <small>ADMIN RESPONSE</small>
              <textarea
                rows="3"
                value={adminResponse}
                disabled={saving || demoMode}
                onChange={(e) => setAdminResponse(e.target.value)}
                placeholder="Enter response..."
              />
            </div>

            <button
              className="assistance-primary-btn assistance-done-btn"
              onClick={updateStatus}
              disabled={saving || demoMode}
            >
              {saving ? "Saving..." : "Save changes"}
            </button>

            <button
              className="assistance-view-btn"
              type="button"
              onClick={() => setSelected(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {showForm && (
        <div
          className="assistance-overlay"
          onClick={() => setShowForm(false)}
        >
          <form
            className="assistance-modal"
            onSubmit={addRequest}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="assistance-modal-heading">
              <div>
                <span>SUPPORT MANAGEMENT</span>
                <h2>Add assistance request</h2>
              </div>

              <button
                type="button"
                className="assistance-close"
                onClick={() => setShowForm(false)}
              >
                <X size={19} />
              </button>
            </div>

            <label>Category</label>
            <select
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <label>Subject</label>
            <input
              required
              value={form.subject}
              onChange={(e) =>
                setForm({ ...form, subject: e.target.value })
              }
              placeholder="Enter request subject"
            />

            <label>Description</label>
            <textarea
              required
              rows="4"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Describe the assistance needed"
            />

            <label>Priority</label>
            <select
              value={form.priority}
              onChange={(e) =>
                setForm({ ...form, priority: e.target.value })
              }
            >
              {["Low", "Medium", "High"].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <button
              className="assistance-primary-btn assistance-done-btn"
              type="submit"
              disabled={saving || demoMode}
            >
              <Plus size={15} />
              {saving ? "Creating..." : "Create request"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

