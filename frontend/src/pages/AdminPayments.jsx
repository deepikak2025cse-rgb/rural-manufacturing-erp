
import { useEffect, useMemo, useState } from "react";
import {
  Wallet, IndianRupee, Clock, CheckCircle2, Search,
  Plus, RefreshCw, Pencil, Trash2, X, Users,
  CalendarDays, ArrowUpRight, CreditCard,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./AdminPayments.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const currentPeriod = new Date().toISOString().slice(0, 7);

const demoPayments = [
  {
    _id: "demo-pay-1", paymentId: "PAY-24010001",
    artisanName: "Lakshmi Devi", payrollPeriod: currentPeriod,
    amount: 15000, amountPaid: 15000, status: "Paid",
    paymentMethod: "UPI", referenceNumber: "UPI-839201",
    paymentDate: new Date().toISOString(),
  },
  {
    _id: "demo-pay-2", paymentId: "PAY-24010002",
    artisanName: "Murugan", payrollPeriod: currentPeriod,
    amount: 12500, amountPaid: 7500, status: "Partially Paid",
    paymentMethod: "Bank Transfer", referenceNumber: "BNK-293810",
    paymentDate: new Date().toISOString(),
  },
  {
    _id: "demo-pay-3", paymentId: "PAY-24010003",
    artisanName: "Kavitha", payrollPeriod: currentPeriod,
    amount: 11000, amountPaid: 0, status: "Pending",
    paymentMethod: "Cash", referenceNumber: "",
    paymentDate: new Date().toISOString(),
  },
  {
    _id: "demo-pay-4", paymentId: "PAY-24010004",
    artisanName: "Ramesh Kumar", payrollPeriod: currentPeriod,
    amount: 18000, amountPaid: 18000, status: "Paid",
    paymentMethod: "Bank Transfer", referenceNumber: "BNK-918273",
    paymentDate: new Date().toISOString(),
  },
  {
    _id: "demo-pay-5", paymentId: "PAY-24010005",
    artisanName: "Selvi", payrollPeriod: currentPeriod,
    amount: 9500, amountPaid: 4000, status: "Partially Paid",
    paymentMethod: "UPI", referenceNumber: "UPI-192837",
    paymentDate: new Date().toISOString(),
  },
  {
    _id: "demo-pay-6", paymentId: "PAY-24010006",
    artisanName: "Arun", payrollPeriod: currentPeriod,
    amount: 13500, amountPaid: 0, status: "Pending",
    paymentMethod: "Cash", referenceNumber: "",
    paymentDate: new Date().toISOString(),
  },
];

const demoArtisans = [
  { _id: "demo-art-1", name: "Lakshmi Devi", village: "Pollachi" },
  { _id: "demo-art-2", name: "Murugan", village: "Anaimalai" },
  { _id: "demo-art-3", name: "Kavitha", village: "Kinathukadavu" },
  { _id: "demo-art-4", name: "Ramesh Kumar", village: "Udumalpet" },
  { _id: "demo-art-5", name: "Selvi", village: "Pollachi" },
  { _id: "demo-art-6", name: "Arun", village: "Negamam" },
];

const emptyForm = {
  artisanId: "",
  payrollPeriod: currentPeriod,
  amount: "",
  amountPaid: "0",
  paymentMethod: "Cash",
  paymentDate: new Date().toISOString().slice(0, 10),
  referenceNumber: "",
  notes: "",
};

export default function AdminPayments() {
  const { token } = useAuth();
  const [payments, setPayments] = useState([]);
  const [artisans, setArtisans] = useState([]);
  const [demoMode, setDemoMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [paymentRes, artisanRes] = await Promise.all([
        fetch(`${API}/payments`, { headers }),
        fetch(`${API}/artisans`, { headers }),
      ]);

      const paymentData = await paymentRes.json();
      const artisanData = await artisanRes.json();

      if (!paymentRes.ok) {
        throw new Error(paymentData.message || "Could not load payments.");
      }

      if (!artisanRes.ok) {
        throw new Error(artisanData.message || "Could not load artisans.");
      }

      const realPayments = paymentData.data || [];
      const realArtisans = artisanData.data || [];

      setArtisans(realArtisans);
      setDemoMode(realPayments.length === 0);

      if (realPayments.length === 0) {
        setPayments(demoPayments);
      } else {
        setPayments(realPayments);
      }
    } catch (err) {
      setError(err.message || "Unable to connect to server.");
      setPayments(demoPayments);
      setArtisans(demoArtisans);
      setDemoMode(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadData();
  }, [token]);

  const stats = useMemo(() => {
    const total = payments.reduce((s, p) => s + Number(p.amount || 0), 0);
    const paid = payments.reduce((s, p) => s + Number(p.amountPaid || 0), 0);
    const pending = payments.reduce(
      (s, p) => s + Math.max(0, Number(p.amount || 0) - Number(p.amountPaid || 0)), 0
    );
    const monthly = payments
      .filter((p) => p.payrollPeriod === currentPeriod)
      .reduce((s, p) => s + Number(p.amountPaid || 0), 0);

    return { total, paid, pending, monthly, count: payments.length };
  }, [payments]);

  const filteredPayments = useMemo(() => payments.filter((item) => {
    const term = search.toLowerCase();
    return (
      ((item.artisanName || "").toLowerCase().includes(term) ||
       (item.paymentId || "").toLowerCase().includes(term) ||
       (item.payrollPeriod || "").includes(term)) &&
      (filter === "All" || item.status === filter)
    );
  }), [payments, search, filter]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  };

  const openEdit = (item) => {
    if (item._id.startsWith("demo-")) {
      setError("Demo records are for display only. Add a real payment record to edit.");
      return;
    }

    setEditing(item);
    setForm({
      artisanId: item.artisan?._id || item.artisan || "",
      payrollPeriod: item.payrollPeriod || currentPeriod,
      amount: String(item.amount || ""),
      amountPaid: String(item.amountPaid || 0),
      paymentMethod: item.paymentMethod || "Cash",
      paymentDate: item.paymentDate
        ? new Date(item.paymentDate).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      referenceNumber: item.referenceNumber || "",
      notes: item.notes || "",
    });
    setError("");
    setShowModal(true);
  };

  const handleChange = (e) => {
    setForm((old) => ({ ...old, [e.target.name]: e.target.value }));
  };

  const savePayment = async (e) => {
    e.preventDefault();
    setError("");

    if (demoMode) {
      setError("Demo mode is active. Add records after the backend is connected and real artisans are available.");
      return;
    }

    if (!form.artisanId) {
      setError("Please select an artisan.");
      return;
    }

    const amount = Number(form.amount);
    const amountPaid = Number(form.amountPaid);

    if (!Number.isFinite(amount) || !Number.isFinite(amountPaid) ||
        amount <= 0 || amountPaid < 0 || amountPaid > amount) {
      setError("Enter a valid wage and payment amount.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        editing ? `${API}/payments/${editing._id}` : `${API}/payments`,
        {
          method: editing ? "PATCH" : "POST",
          headers,
          body: JSON.stringify({ ...form, amount, amountPaid }),
        }
      );

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || result.error || "Could not save payment.");

      setShowModal(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deletePayment = async (item) => {
    if (item._id.startsWith("demo-")) {
      setError("Demo records cannot be deleted. They are sample display data.");
      return;
    }

    if (!window.confirm(`Delete payment ${item.paymentId || ""}?`)) return;

    try {
      const response = await fetch(`${API}/payments/${item._id}`, {
        method: "DELETE",
        headers,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not delete payment.");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const statusClass = (status) =>
    status === "Paid" ? "paid" : status === "Partially Paid" ? "partial" : "pending";

  return (
    <div className="payments-page">
      <div className="payments-heading">
        <div>
          <span className="payments-eyebrow">FINANCIAL MANAGEMENT</span>
          <h1>Payments & Wages</h1>
          <p>Manage artisan wages, payment records and outstanding balances.</p>
        </div>
        <div className="payments-heading-actions">
          <button className="payments-refresh" onClick={loadData}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button className="payments-add" onClick={openAdd}>
            <Plus size={17} /> Record Payment
          </button>
        </div>
      </div>

      {demoMode && (
        <div className="payments-demo-banner">
          <span>DEMO DATA</span>
          Sample payment records are displayed. They are not actual transactions.
        </div>
      )}

      {error && !showModal && <div className="payments-alert">{error}</div>}

      <div className="payments-stats">
        {[
          { title: "Total Wages", value: stats.total, note: "All wage obligations", icon: Wallet, color: "green" },
          { title: "Total Paid", value: stats.paid, note: "Recorded payments", icon: CheckCircle2, color: "teal" },
          { title: "Pending Balance", value: stats.pending, note: "Outstanding wages", icon: Clock, color: "orange" },
          { title: "Paid This Month", value: stats.monthly, note: `${currentPeriod} payroll`, icon: IndianRupee, color: "purple" },
        ].map((item) => (
          <div className="payment-stat-card" key={item.title}>
            <div className="payment-stat-top">
              <span>{item.title}</span>
              <div className={`payment-stat-icon ${item.color}`}>
                <item.icon size={19} />
              </div>
            </div>
            <h2>{money(item.value)}</h2>
            <small>{item.note}</small>
          </div>
        ))}
      </div>

      <div className="payments-overview">
        <div className="payments-overview-main">
          <div className="payments-section-title">
            <div>
              <span className="payments-eyebrow">PAYROLL OVERVIEW</span>
              <h3>Wage settlement progress</h3>
            </div>
            <span className="payments-period"><CalendarDays size={15} /> All periods</span>
          </div>
          <div className="payments-progress-numbers">
            <div><strong>{money(stats.paid)}</strong><span>Amount paid</span></div>
            <div><strong>{money(stats.pending)}</strong><span>Balance remaining</span></div>
          </div>
          <div className="payments-progress-track">
            <div className="payments-progress-fill" style={{
              width: `${stats.total ? Math.min(100, stats.paid / stats.total * 100) : 0}%`
            }} />
          </div>
          <div className="payments-progress-footer">
            <span>{stats.total ? `${(stats.paid / stats.total * 100).toFixed(1)}% settled` : "No records"}</span>
            <span>{stats.count} payment records</span>
          </div>
        </div>

        <div className="payments-overview-side">
          <div className="payment-side-icon"><Users size={21} /></div>
          <h3>{artisans.length}</h3>
          <p>Registered artisans</p>
          <span>Wage management workforce</span>
        </div>
      </div>

      <div className="payments-table-card">
        <div className="payments-table-heading">
          <div>
            <span className="payments-eyebrow">TRANSACTION RECORDS</span>
            <h3>Artisan payment history</h3>
            <p>Review and manage all wage records.</p>
          </div>
          <div className="payments-table-tools">
            <div className="payments-search">
              <Search size={16} />
              <input placeholder="Search artisan or payment ID..." value={search}
                onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select className="payments-filter" value={filter}
              onChange={(e) => setFilter(e.target.value)}>
              <option value="All">All statuses</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Partially Paid">Partially Paid</option>
            </select>
          </div>
        </div>

        <div className="payments-table-wrap">
          <table className="payments-table">
            <thead>
              <tr>
                <th>PAYMENT / ARTISAN</th><th>PAYROLL PERIOD</th>
                <th>TOTAL WAGE</th><th>PAID</th><th>BALANCE</th>
                <th>METHOD</th><th>STATUS</th><th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="8" className="payments-empty">Loading records...</td></tr>
              ) : filteredPayments.length === 0 ? (
                <tr><td colSpan="8" className="payments-empty">
                  <Wallet size={28} /><strong>No payment records found</strong>
                  <span>Try another search or add a payment.</span>
                </td></tr>
              ) : filteredPayments.map((item) => (
                <tr key={item._id}>
                  <td>
                    <div className="payment-artisan-cell">
                      <div className="payment-avatar">{(item.artisanName || "A")[0].toUpperCase()}</div>
                      <div><strong>{item.artisanName}</strong><span>{item.paymentId}</span></div>
                    </div>
                  </td>
                  <td>{item.payrollPeriod}</td>
                  <td className="payment-amount">{money(item.amount)}</td>
                  <td className="payment-paid">{money(item.amountPaid)}</td>
                  <td className="payment-balance">{money(Math.max(0, item.amount - item.amountPaid))}</td>
                  <td><span className="payment-method"><CreditCard size={14} />{item.paymentMethod}</span></td>
                  <td><span className={`payment-status ${statusClass(item.status)}`}>{item.status}</span></td>
                  <td><div className="payment-actions">
                    <button title="Edit" onClick={() => openEdit(item)}><Pencil size={15} /></button>
                    <button title="Delete" className="payment-delete" onClick={() => deletePayment(item)}><Trash2 size={15} /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="payments-table-footer">
          Showing {filteredPayments.length} of {payments.length} records
          <span>{demoMode ? "Sample data only" : "Stored in MongoDB"}</span>
        </div>
      </div>

      {showModal && (
        <div className="payment-modal-overlay" onMouseDown={(e) => {
          if (e.target === e.currentTarget) setShowModal(false);
        }}>
          <div className="payment-modal">
            <div className="payment-modal-heading">
              <div>
                <span className="payments-eyebrow">WAGE MANAGEMENT</span>
                <h2>{editing ? "Edit Payment" : "Record New Payment"}</h2>
                <p>Enter artisan wage and payment details.</p>
              </div>
              <button className="payment-modal-close" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>

            <form onSubmit={savePayment}>
              <div className="payment-form-grid">
                <label className="payment-form-full">Artisan
                  <select name="artisanId" value={form.artisanId} onChange={handleChange}
                    required disabled={!!editing}>
                    <option value="">Select artisan</option>
                    {artisans.map((a) => <option key={a._id} value={a._id}>{a.name} â€” {a.village}</option>)}
                  </select>
                </label>
                <label>Payroll Period
                  <input type="month" name="payrollPeriod" value={form.payrollPeriod} onChange={handleChange} required />
                </label>
                <label>Total Wage (â‚¹)
                  <input type="number" name="amount" min="0.01" step="0.01" value={form.amount} onChange={handleChange} required />
                </label>
                <label>Amount Paid (â‚¹)
                  <input type="number" name="amountPaid" min="0" step="0.01" value={form.amountPaid} onChange={handleChange} required />
                </label>
                <label>Payment Method
                  <select name="paymentMethod" value={form.paymentMethod} onChange={handleChange}>
                    <option>Cash</option><option>UPI</option><option>Bank Transfer</option>
                  </select>
                </label>
                <label>Payment Date
                  <input type="date" name="paymentDate" value={form.paymentDate} onChange={handleChange} />
                </label>
                <label className="payment-form-full">Reference Number
                  <input name="referenceNumber" value={form.referenceNumber} onChange={handleChange} placeholder="Transaction reference (optional)" />
                </label>
                <label className="payment-form-full">Notes
                  <textarea name="notes" rows="3" value={form.notes} onChange={handleChange} placeholder="Additional details..." />
                </label>
              </div>
              {form.amount !== "" && (
                <div className="payment-live-balance">
                  <span>Remaining balance</span>
                  <strong>{money(Math.max(0, Number(form.amount || 0) - Number(form.amountPaid || 0)))}</strong>
                </div>
              )}
              {error && <div className="payments-alert">{error}</div>}
              <div className="payment-modal-actions">
                <button type="button" className="payment-cancel" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="payments-add" disabled={saving || demoMode}>
                  {saving ? "Saving..." : editing ? "Save Changes" : "Save Payment"}
                  <ArrowUpRight size={16} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

