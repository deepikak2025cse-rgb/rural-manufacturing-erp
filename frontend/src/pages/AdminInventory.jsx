
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  RefreshCw,
  Package,
  AlertTriangle,
  IndianRupee,
  Boxes,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./AdminInventory.css";

const API_URL = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_URL || "http://localhost:5000/api") + "/inventory";

const EMPTY_FORM = {
  productName: "",
  category: "",
  sku: "",
  quantity: "",
  unit: "Pieces",
  reorderLevel: "10",
  unitPrice: "",
  supplier: "",
  location: "",
};

export default function AdminInventory() {
  const { token } = useAuth();

  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({
    totalItems: 0,
    totalUnits: 0,
    totalStockValue: 0,
    lowStockCount: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchInventory = useCallback(async () => {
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
        throw new Error(result.message || "Unable to load inventory.");
      }

      setItems(result.items || []);
      setSummary(
        result.summary || {
          totalItems: 0,
          totalUnits: 0,
          totalStockValue: 0,
          lowStockCount: 0,
        }
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchInventory();
  }, [token, fetchInventory]);

  const filteredItems = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return items;

    return items.filter((item) =>
      [
        item.productName,
        item.category,
        item.sku,
        item.supplier,
        item.location,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [items, search]);

  const updateForm = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(item._id);

    setForm({
      productName: item.productName || "",
      category: item.category || "",
      sku: item.sku || "",
      quantity: String(item.quantity ?? 0),
      unit: item.unit || "Pieces",
      reorderLevel: String(item.reorderLevel ?? 10),
      unitPrice: String(item.unitPrice ?? 0),
      supplier: item.supplier || "",
      location: item.location || "",
    });

    setShowForm(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !form.productName.trim() ||
      !form.category.trim() ||
      !form.sku.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    const quantity = Number(form.quantity);
    const reorderLevel = Number(form.reorderLevel);
    const unitPrice = Number(form.unitPrice);

    if (
      !Number.isFinite(quantity) ||
      !Number.isFinite(reorderLevel) ||
      !Number.isFinite(unitPrice) ||
      quantity < 0 ||
      reorderLevel < 0 ||
      unitPrice < 0 ||
      form.quantity.trim() === "" ||
      form.reorderLevel.trim() === "" ||
      form.unitPrice.trim() === ""
    ) {
      setError("Enter valid non-negative numbers for stock and price.");
      return;
    }

    const payload = {
      ...form,
      quantity,
      reorderLevel,
      unitPrice,
    };

    try {
      setSaving(true);
      setError("");

      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save inventory item.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);

      await fetchInventory();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this inventory item?"
    );

    if (!confirmed) return;

    try {
      setError("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete item.");
      }

      await fetchInventory();
    } catch (err) {
      setError(err.message);
    }
  };

  const money = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(value || 0);

  return (
    <div className="inventory-page">
      <div className="inventory-heading">
        <div>
          <p className="eyebrow">STOCK CONTROL</p>
          <h1>Inventory Management</h1>
          <p className="welcome-subtitle">
            Monitor stock levels, manage materials and track inventory value.
          </p>
        </div>

        <div className="inventory-heading-actions">
          <button
            className="inventory-refresh"
            onClick={fetchInventory}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button className="inventory-add-button" onClick={openAddForm}>
            <Plus size={17} />
            Add Item
          </button>
        </div>
      </div>

      {error && (
        <div className="inventory-error">
          <AlertTriangle size={17} />
          {error}
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="inventory-summary">
        <div className="inventory-stat-card">
          <div className="inventory-stat-icon">
            <Package />
          </div>
          <div>
            <p>Total Products</p>
            <h2>{summary.totalItems}</h2>
          </div>
        </div>

        <div className="inventory-stat-card">
          <div className="inventory-stat-icon">
            <Boxes />
          </div>
          <div>
            <p>Total Stock Units</p>
            <h2>{summary.totalUnits.toLocaleString("en-IN")}</h2>
          </div>
        </div>

        <div className="inventory-stat-card">
          <div className="inventory-stat-icon">
            <IndianRupee />
          </div>
          <div>
            <p>Total Stock Value</p>
            <h2>{money(summary.totalStockValue)}</h2>
          </div>
        </div>

        <div className="inventory-stat-card">
          <div className="inventory-stat-icon low-stock-icon">
            <AlertTriangle />
          </div>
          <div>
            <p>Low Stock Items</p>
            <h2>{summary.lowStockCount}</h2>
          </div>
        </div>
      </div>

      <section className="inventory-panel">
        <div className="inventory-toolbar">
          <div>
            <h2>Stock Overview</h2>
            <p>Inventory records stored in your database</p>
          </div>

          <div className="inventory-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search products, SKU, supplier..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="inventory-empty">Loading inventory...</div>
        ) : filteredItems.length === 0 ? (
          <div className="inventory-empty">
            <Package size={35} />
            <h3>{search ? "No matching products" : "No inventory items yet"}</h3>
            <p>
              {search
                ? "Try another search term."
                : "Add your first inventory item to start tracking real stock."}
            </p>
            {!search && (
              <button
                className="inventory-add-button"
                onClick={openAddForm}
              >
                <Plus size={16} />
                Add First Item
              </button>
            )}
          </div>
        ) : (
          <div className="inventory-table-wrapper">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Stock Value</th>
                  <th>Stock Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredItems.map((item) => {
                  const isLow = item.quantity <= item.reorderLevel;

                  return (
                    <tr key={item._id}>
                      <td>
                        <strong>{item.productName}</strong>
                        <small>{item.supplier || "No supplier"}</small>
                      </td>

                      <td>{item.sku}</td>
                      <td>{item.category}</td>

                      <td>
                        <strong>{item.quantity}</strong>{" "}
                        <small>{item.unit}</small>
                      </td>

                      <td>{money(item.unitPrice)}</td>

                      <td>
                        {money(item.quantity * item.unitPrice)}
                      </td>

                      <td>
                        <span
                          className={`inventory-status ${
                            isLow ? "inventory-low" : "inventory-good"
                          }`}
                        >
                          {isLow ? "Low Stock" : "In Stock"}
                        </span>
                      </td>

                      <td>
                        <div className="inventory-actions">
                          <button
                            title="Edit item"
                            onClick={() => openEditForm(item)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            title="Delete item"
                            className="inventory-delete"
                            onClick={() => deleteItem(item._id)}
                          >
                            <Trash2 size={16} />
                          </button>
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

      {showForm && (
        <div
          className="inventory-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setShowForm(false);
            }
          }}
        >
          <div className="inventory-modal">
            <div className="inventory-modal-heading">
              <div>
                <p className="eyebrow">INVENTORY CONTROL</p>
                <h2>{editingId ? "Edit Inventory Item" : "Add Inventory Item"}</h2>
              </div>

              <button
                className="inventory-modal-close"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="inventory-form-grid">
                <label>
                  Product Name *
                  <input
                    name="productName"
                    value={form.productName}
                    onChange={updateForm}
                    required
                    placeholder="e.g. Cotton Yarn"
                  />
                </label>

                <label>
                  Category *
                  <input
                    name="category"
                    value={form.category}
                    onChange={updateForm}
                    required
                    placeholder="e.g. Raw Materials"
                  />
                </label>

                <label>
                  SKU *
                  <input
                    name="sku"
                    value={form.sku}
                    onChange={updateForm}
                    required
                    placeholder="e.g. MAT-001"
                  />
                </label>

                <label>
                  Quantity *
                  <input
                    type="number"
                    name="quantity"
                    min="0"
                    value={form.quantity}
                    onChange={updateForm}
                    required
                  />
                </label>

                <label>
                  Unit
                  <select
                    name="unit"
                    value={form.unit}
                    onChange={updateForm}
                  >
                    <option>Pieces</option>
                    <option>Kg</option>
                    <option>Grams</option>
                    <option>Metres</option>
                    <option>Litres</option>
                    <option>Boxes</option>
                    <option>Rolls</option>
                  </select>
                </label>

                <label>
                  Reorder Level *
                  <input
                    type="number"
                    name="reorderLevel"
                    min="0"
                    value={form.reorderLevel}
                    onChange={updateForm}
                    required
                  />
                </label>

                <label>
                  Unit Price (â‚¹) *
                  <input
                    type="number"
                    name="unitPrice"
                    min="0"
                    step="0.01"
                    value={form.unitPrice}
                    onChange={updateForm}
                    required
                  />
                </label>

                <label>
                  Supplier
                  <input
                    name="supplier"
                    value={form.supplier}
                    onChange={updateForm}
                    placeholder="Supplier name"
                  />
                </label>

                <label className="inventory-full-field">
                  Storage Location
                  <input
                    name="location"
                    value={form.location}
                    onChange={updateForm}
                    placeholder="e.g. Warehouse A"
                  />
                </label>
              </div>

              <div className="inventory-form-actions">
                <button
                  type="button"
                  className="inventory-cancel-button"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inventory-add-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Add Inventory"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

