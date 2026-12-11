
import { useEffect, useMemo, useState } from "react";
import {
  Users, UserPlus, Search, RefreshCw, Pencil, Trash2, X,
  MapPin, Phone, BriefcaseBusiness, CheckCircle2, Clock3,
  Award, Filter
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./AdminArtisans.css";

const API_URL = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_URL || "http://localhost:5000/api") + "/artisans";

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  village: "",
  gender: "Other",
  specialization: "",
  skills: "",
  experienceYears: 0,
  status: "Active",
  assignedWork: 0,
  completedWork: 0,
  dailyWage: 0,
  joinedDate: new Date().toISOString().slice(0, 10),
  notes: "",
};

const demoArtisans = [
  {
    _id: "demo-1",
    artisanId: "ART-DEMO01",
    name: "Lakshmi Devi",
    phone: "9876543210",
    email: "lakshmi@example.com",
    village: "Pollachi",
    gender: "Female",
    specialization: "Handloom Weaving",
    skills: ["Cotton weaving", "Dyeing"],
    experienceYears: 8,
    status: "Active",
    assignedWork: 12,
    completedWork: 9,
    dailyWage: 650,
    joinedDate: "2025-06-12",
  },
  {
    _id: "demo-2",
    artisanId: "ART-DEMO02",
    name: "Murugan R",
    phone: "9876501234",
    email: "murugan@example.com",
    village: "Udumalpet",
    gender: "Male",
    specialization: "Wood Craft",
    skills: ["Carving", "Polishing"],
    experienceYears: 12,
    status: "Active",
    assignedWork: 8,
    completedWork: 7,
    dailyWage: 800,
    joinedDate: "2024-11-20",
  },
  {
    _id: "demo-3",
    artisanId: "ART-DEMO03",
    name: "Meena S",
    phone: "9876512345",
    email: "meena@example.com",
    village: "Kinathukadavu",
    gender: "Female",
    specialization: "Pottery",
    skills: ["Clay shaping", "Glazing"],
    experienceYears: 5,
    status: "Inactive",
    assignedWork: 5,
    completedWork: 5,
    dailyWage: 550,
    joinedDate: "2025-02-10",
  },
  {
    _id: "demo-4",
    artisanId: "ART-DEMO04",
    name: "Ravi Kumar",
    phone: "9876523456",
    email: "ravi@example.com",
    village: "Anaimalai",
    gender: "Male",
    specialization: "Metal Craft",
    skills: ["Metal shaping", "Finishing"],
    experienceYears: 10,
    status: "Active",
    assignedWork: 15,
    completedWork: 11,
    dailyWage: 750,
    joinedDate: "2024-08-15",
  },
];

const formatDate = (value) => {
  if (!value) return "â€”";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function AdminArtisans() {
  const { token } = useAuth();

  const [artisans, setArtisans] = useState([]);
  const [demoRecords, setDemoRecords] = useState(demoArtisans);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [villageFilter, setVillageFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const headers = useMemo(() => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  }), [token]);

  const loadArtisans = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, { headers });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load artisans.");
      }

      setArtisans(
        Array.isArray(result) ? result :
        result.data || result.artisans || []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadArtisans();
    else {
      setLoading(false);
      setError("Please log in as an administrator.");
    }
  }, [token]);

  const allArtisans = useMemo(
    () => [...demoRecords, ...artisans],
    [demoRecords, artisans]
  );

  const villages = useMemo(
    () => [...new Set(allArtisans.map(a => a.village).filter(Boolean))],
    [allArtisans]
  );

  const filteredArtisans = useMemo(() => {
    return allArtisans.filter(a => {
      const query = search.toLowerCase();

      const matchesSearch = [
        a.name, a.artisanId, a.village, a.specialization, a.phone,
      ].some(value => String(value || "").toLowerCase().includes(query));

      return matchesSearch &&
        (statusFilter === "All" || a.status === statusFilter) &&
        (villageFilter === "All" || a.village === villageFilter);
    });
  }, [allArtisans, search, statusFilter, villageFilter]);

  const stats = useMemo(() => {
    const assigned = allArtisans.reduce((s, a) => s + Number(a.assignedWork || 0), 0);
    const completed = allArtisans.reduce((s, a) => s + Number(a.completedWork || 0), 0);

    return {
      total: allArtisans.length,
      active: allArtisans.filter(a => a.status === "Active").length,
      assigned,
      completed,
      completion: assigned ? Math.round(completed / assigned * 100) : 0,
    };
  }, [allArtisans]);

  const updateField = (field, value) => {
    setForm(previous => ({ ...previous, [field]: value }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (artisan) => {
    setEditingId(artisan._id);

    setForm({
      ...emptyForm,
      ...artisan,
      skills: Array.isArray(artisan.skills)
        ? artisan.skills.join(", ")
        : artisan.skills || "",
      joinedDate: artisan.joinedDate
        ? new Date(artisan.joinedDate).toISOString().slice(0, 10)
        : emptyForm.joinedDate,
    });

    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.phone.trim() ||
        !form.village.trim() || !form.specialization.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    if (!/^[0-9+\-\s]{7,15}$/.test(form.phone.trim())) {
      setError("Enter a valid phone number.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      village: form.village.trim(),
      gender: form.gender,
      specialization: form.specialization.trim(),
      skills: form.skills.split(",").map(s => s.trim()).filter(Boolean),
      experienceYears: Number(form.experienceYears),
      status: form.status,
      assignedWork: Number(form.assignedWork),
      completedWork: Number(form.completedWork),
      dailyWage: Number(form.dailyWage),
      joinedDate: form.joinedDate,
      notes: form.notes,
    };

    setSaving(true);

    try {
      // Demo records are converted into real MongoDB records on first save.
      const isDemo = String(editingId).startsWith("demo-");
      const url = isDemo ? API_URL : editingId ? `${API_URL}/${editingId}` : API_URL;
      const method = isDemo ? "POST" : editingId ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save artisan.");
      }

      if (isDemo) {
        setDemoRecords(previous => previous.filter(a => a._id !== editingId));
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      setNotice(isDemo
        ? "Demo artisan has been saved as a permanent database record."
        : editingId ? "Artisan updated successfully." : "Artisan registered successfully."
      );

      await loadArtisans();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteArtisan = async (artisan) => {
    if (!window.confirm(`Delete ${artisan.name}?`)) return;

    if (String(artisan._id).startsWith("demo-")) {
      setDemoRecords(previous => previous.filter(a => a._id !== artisan._id));
      setNotice("Demo artisan removed from the sample directory.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${artisan._id}`, {
        method: "DELETE",
        headers,
      });

      const result = await response.json();

      if (!response.ok) throw new Error(result.message || "Delete failed.");

      setNotice("Artisan deleted successfully.");
      await loadArtisans();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="artisans-page">
      <div className="artisans-heading">
        <div>
          <span className="artisans-eyebrow">PEOPLE & WORKFORCE</span>
          <h1>Artisan Management</h1>
          <p>Manage rural talent, skills and workforce productivity.</p>
        </div>

        <div className="artisan-heading-actions">
          <button className="artisan-btn secondary" onClick={loadArtisans}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button className="artisan-btn primary" onClick={openAddForm}>
            <UserPlus size={17} /> Register Artisan
          </button>
        </div>
      </div>

      {notice && (
        <div className="artisan-notice">
          <CheckCircle2 size={17} /> {notice}
          <button onClick={() => setNotice("")}><X size={15} /></button>
        </div>
      )}

      {error && !showForm && <div className="artisan-error">{error}</div>}

      <div className="artisan-stat-grid">
        {[
          [Users, "Total Artisans", stats.total, "Registered workforce"],
          [CheckCircle2, "Active Artisans", stats.active, "Currently available"],
          [BriefcaseBusiness, "Assigned Work", stats.assigned, "Total work units"],
          [Award, "Work Completed", stats.completed, `${stats.completion}% completion rate`],
        ].map(([Icon, label, value, description]) => (
          <div className="artisan-stat-card" key={label}>
            <div className="artisan-stat-icon"><Icon /></div>
            <span>{label}</span>
            <strong>{value}</strong>
            <small>{description}</small>
          </div>
        ))}
      </div>

      <div className="artisan-work-panel">
        <div>
          <div className="artisan-panel-title"><Award size={19} /> Workforce performance</div>
          <p>Overall completed work against assigned work</p>
        </div>
        <div className="artisan-progress-area">
          <div className="artisan-progress-label">
            <strong>{stats.completion}%</strong>
            <span>{stats.completed} of {stats.assigned} units completed</span>
          </div>
          <div className="artisan-progress-track">
            <div className="artisan-progress-fill" style={{ width: `${stats.completion}%` }} />
          </div>
        </div>
      </div>

      <div className="artisan-directory">
        <div className="artisan-directory-heading">
          <div>
            <h2>Artisan Directory</h2>
            <p>Explore and manage your registered workforce.</p>
          </div>
          <span className="artisan-count">{filteredArtisans.length} records</span>
        </div>

        <div className="artisan-toolbar">
          <div className="artisan-search">
            <Search size={18} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search name, ID, village or skill..."
            />
          </div>

          <div className="artisan-filter">
            <Filter size={16} />
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="artisan-filter">
            <MapPin size={16} />
            <select value={villageFilter} onChange={e => setVillageFilter(e.target.value)}>
              <option value="All">All Villages</option>
              {villages.map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="artisan-empty"><RefreshCw className="artisan-spin" /><p>Loading artisans...</p></div>
        ) : filteredArtisans.length === 0 ? (
          <div className="artisan-empty">
            <Users size={35} />
            <h3>No artisans found</h3>
            <p>Register a new artisan to get started.</p>
          </div>
        ) : (
          <div className="artisan-table-wrap">
            <table className="artisan-table">
              <thead>
                <tr>
                  <th>ARTISAN</th>
                  <th>VILLAGE</th>
                  <th>SPECIALIZATION</th>
                  <th>EXPERIENCE</th>
                  <th>WORK PROGRESS</th>
                  <th>DAILY WAGE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredArtisans.map(a => {
                  const assigned = Number(a.assignedWork || 0);
                  const completed = Number(a.completedWork || 0);
                  const progress = assigned ? Math.min(100, Math.round(completed / assigned * 100)) : 0;

                  return (
                    <tr key={a._id}>
                      <td>
                        <div className="artisan-person">
                          <div className="artisan-avatar">{a.name?.charAt(0)?.toUpperCase()}</div>
                          <div>
                            <strong>{a.name}</strong>
                            <small>{a.artisanId || "Artisan"}</small>
                            {String(a._id).startsWith("demo-") && <small className="artisan-demo-label">SAMPLE RECORD</small>}
                          </div>
                        </div>
                        <div className="artisan-phone"><Phone size={12} /> {a.phone}</div>
                      </td>
                      <td><span className="artisan-village"><MapPin size={13} /> {a.village}</span></td>
                      <td>
                        <strong className="artisan-speciality">{a.specialization}</strong>
                        <small className="artisan-skills">
                          {Array.isArray(a.skills) ? a.skills.join(", ") : a.skills}
                        </small>
                      </td>
                      <td>{a.experienceYears || 0} years</td>
                      <td>
                        <div className="artisan-row-progress">
                          <div><strong>{completed}/{assigned}</strong><span>{progress}%</span></div>
                          <div className="artisan-mini-track">
                            <div style={{ width: `${progress}%` }} />
                          </div>
                        </div>
                      </td>
                      <td>â‚¹{Number(a.dailyWage || 0).toLocaleString("en-IN")}</td>
                      <td>
                        <span className={`artisan-status ${a.status === "Active" ? "active" : "inactive"}`}>
                          {a.status}
                        </span>
                      </td>
                      <td>
                        <div className="artisan-actions">
                          <button title="Edit artisan" onClick={() => openEditForm(a)}><Pencil size={15} /></button>
                          <button title="Delete artisan" className="delete" onClick={() => deleteArtisan(a)}><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="artisan-footer">
        <span><Clock3 size={15} /> Workforce overview</span>
        <span>RuralERP Â· Artisan Management</span>
      </div>

      {showForm && (
        <div className="artisan-modal-backdrop" onMouseDown={e => {
          if (e.target === e.currentTarget) setShowForm(false);
        }}>
          <div className="artisan-modal">
            <div className="artisan-modal-header">
              <div>
                <span className="artisans-eyebrow">WORKFORCE RECORD</span>
                <h2>{editingId ? "Update Artisan" : "Register New Artisan"}</h2>
                <p>Enter artisan details and work information.</p>
              </div>
              <button className="artisan-close" onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="artisan-form-section">
                <h3>Personal information</h3>
                <div className="artisan-form-grid">
                  <label>Full name *
                    <input required value={form.name} onChange={e => updateField("name", e.target.value)} />
                  </label>
                  <label>Phone number *
                    <input required value={form.phone} onChange={e => updateField("phone", e.target.value)} />
                  </label>
                  <label>Email address
                    <input type="email" value={form.email} onChange={e => updateField("email", e.target.value)} />
                  </label>
                  <label>Village *
                    <input required value={form.village} onChange={e => updateField("village", e.target.value)} />
                  </label>
                  <label>Gender
                    <select value={form.gender} onChange={e => updateField("gender", e.target.value)}>
                      <option>Other</option><option>Female</option><option>Male</option>
                    </select>
                  </label>
                  <label>Joining date
                    <input type="date" value={form.joinedDate} onChange={e => updateField("joinedDate", e.target.value)} />
                  </label>
                </div>
              </div>

              <div className="artisan-form-section">
                <h3>Skills & specialization</h3>
                <div className="artisan-form-grid">
                  <label>Specialization *
                    <input required value={form.specialization} onChange={e => updateField("specialization", e.target.value)} />
                  </label>
                  <label>Experience (years)
                    <input type="number" min="0" value={form.experienceYears} onChange={e => updateField("experienceYears", e.target.value)} />
                  </label>
                  <label className="full">Skills (comma separated)
                    <input value={form.skills} onChange={e => updateField("skills", e.target.value)} placeholder="Weaving, Dyeing, Stitching" />
                  </label>
                </div>
              </div>

              <div className="artisan-form-section">
                <h3>Work & compensation</h3>
                <div className="artisan-form-grid">
                  <label>Assigned work
                    <input type="number" min="0" value={form.assignedWork} onChange={e => updateField("assignedWork", e.target.value)} />
                  </label>
                  <label>Completed work
                    <input type="number" min="0" value={form.completedWork} onChange={e => updateField("completedWork", e.target.value)} />
                  </label>
                  <label>Daily wage (â‚¹)
                    <input type="number" min="0" value={form.dailyWage} onChange={e => updateField("dailyWage", e.target.value)} />
                  </label>
                  <label>Status
                    <select value={form.status} onChange={e => updateField("status", e.target.value)}>
                      <option>Active</option><option>Inactive</option>
                    </select>
                  </label>
                  <label className="full">Notes
                    <textarea rows="3" value={form.notes} onChange={e => updateField("notes", e.target.value)} />
                  </label>
                </div>
              </div>

              {error && <div className="artisan-error">{error}</div>}

              <div className="artisan-modal-actions">
                <button type="button" className="artisan-btn secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="artisan-btn primary" disabled={saving}>
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Register Artisan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

