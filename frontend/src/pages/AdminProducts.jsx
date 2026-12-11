
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  Package,
  Pencil,
  Trash2,
  X,
  Boxes,
  IndianRupee,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./AdminProducts.css";

const API_URL = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_URL || "http://localhost:5000/api") + "/products";

const initialForm = {
  productName: "",
  description: "",
  category: "",
  sku: "",
  price: "",
  stock: "",
  unit: "Pieces",
  image: "",
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value || 0);

function AdminProducts() {
  const { token } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const requestHeaders = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: requestHeaders,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load products.");
      }

      setProducts(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingId(product._id);

    setForm({
      productName: product.productName || "",
      description: product.description || "",
      category: product.category || "",
      sku: product.sku || "",
      price: String(product.price ?? ""),
      stock: String(product.stock ?? ""),
      unit: product.unit || "Pieces",
      image: product.image || "",
    });

    setError("");
    setMessage("");
    setShowForm(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (
      !form.productName.trim() ||
      !form.category.trim() ||
      !form.sku.trim() ||
      form.price === "" ||
      form.stock === ""
    ) {
      setError("Please complete all required fields.");
      return;
    }

    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!Number.isFinite(price) || price < 0) {
      setError("Enter a valid product price.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError("Stock must be a whole number greater than or equal to zero.");
      return;
    }

    try {
      setSaving(true);

      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: requestHeaders,
        body: JSON.stringify({
          ...form,
          productName: form.productName.trim(),
          category: form.category.trim(),
          sku: form.sku.trim().toUpperCase(),
          price,
          stock,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save product.");
      }

      setMessage(
        editingId
          ? "Product updated successfully!"
          : "Product added successfully!"
      );

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);

      await fetchProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleProductStatus = async (product) => {
    try {
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/${product._id}`, {
        method: "PUT",
        headers: requestHeaders,
        body: JSON.stringify({
          isActive: !product.isActive,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update product.");
      }

      setMessage(
        product.isActive
          ? "Product deactivated."
          : "Product activated."
      );

      await fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Delete ${product.productName}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/${product._id}`, {
        method: "DELETE",
        headers: requestHeaders,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete product.");
      }

      setMessage("Product deleted successfully.");
      await fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredProducts = products.filter((product) => {
    const searchText = search.toLowerCase();

    return (
      product.productName?.toLowerCase().includes(searchText) ||
      product.category?.toLowerCase().includes(searchText) ||
      product.sku?.toLowerCase().includes(searchText)
    );
  });

  const totalStock = products.reduce(
    (sum, product) => sum + (Number(product.stock) || 0),
    0
  );

  const activeProducts = products.filter(
    (product) => product.isActive
  ).length;

  const totalStockValue = products.reduce(
    (sum, product) =>
      sum + (Number(product.stock) || 0) *
      (Number(product.price) || 0),
    0
  );

  const lowStockProducts = products.filter(
    (product) => product.stock <= 5
  ).length;

  return (
    <div className="admin-products">
      <div className="products-heading">
        <div>
          <span className="products-eyebrow">CATALOGUE MANAGEMENT</span>
          <h2>Finished Products</h2>
          <p>Manage products available for customer orders.</p>
        </div>

        <div className="products-heading-actions">
          <button
            className="products-refresh"
            onClick={fetchProducts}
            type="button"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="products-add-button"
            onClick={openAddForm}
            type="button"
          >
            <Plus size={17} />
            Add Product
          </button>
        </div>
      </div>

      {message && (
        <div className="products-message">{message}</div>
      )}

      {error && (
        <div className="products-error">
          <AlertTriangle size={17} />
          {error}
        </div>
      )}

      <div className="products-summary">
        <div className="products-summary-card">
          <span>Total Products</span>
          <div>
            <Package size={20} />
            <strong>{products.length}</strong>
          </div>
        </div>

        <div className="products-summary-card">
          <span>Active Products</span>
          <div>
            <Boxes size={20} />
            <strong>{activeProducts}</strong>
          </div>
        </div>

        <div className="products-summary-card">
          <span>Total Finished Stock</span>
          <div>
            <Package size={20} />
            <strong>{totalStock.toLocaleString("en-IN")}</strong>
          </div>
        </div>

        <div className="products-summary-card">
          <span>Stock Value</span>
          <div>
            <IndianRupee size={20} />
            <strong>{formatCurrency(totalStockValue)}</strong>
          </div>
        </div>
      </div>

      {lowStockProducts > 0 && (
        <div className="products-low-stock">
          <AlertTriangle size={17} />
          {lowStockProducts} product(s) have 5 or fewer units in stock.
        </div>
      )}

      <div className="products-panel">
        <div className="products-toolbar">
          <div>
            <h3>Product Catalogue</h3>
            <p>{filteredProducts.length} products found</p>
          </div>

          <div className="products-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search name, category or SKU..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="products-empty">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="products-empty">
            <Package size={35} />
            <h3>No products found</h3>
            <p>
              Add finished products to make them available to customers.
            </p>
          </div>
        ) : (
          <div className="products-table-wrapper">
            <table className="products-table">
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>SKU</th>
                  <th>CATEGORY</th>
                  <th>PRICE</th>
                  <th>STOCK</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <strong>{product.productName}</strong>
                      <small>{product.description || "No description"}</small>
                    </td>

                    <td>{product.sku}</td>
                    <td>{product.category}</td>
                    <td>{formatCurrency(product.price)}</td>

                    <td>
                      <span
                        className={
                          product.stock <= 5
                            ? "product-stock-low"
                            : "product-stock-normal"
                        }
                      >
                        {product.stock} {product.unit}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          product.isActive
                            ? "product-active"
                            : "product-inactive"
                        }
                      >
                        {product.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="product-actions">
                        <button
                          type="button"
                          title="Edit product"
                          onClick={() => openEditForm(product)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title={
                            product.isActive
                              ? "Deactivate product"
                              : "Activate product"
                          }
                          onClick={() => toggleProductStatus(product)}
                        >
                          {product.isActive ? "Off" : "On"}
                        </button>

                        <button
                          type="button"
                          title="Delete product"
                          onClick={() => deleteProduct(product)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="products-modal-overlay">
          <div className="products-modal">
            <div className="products-modal-heading">
              <div>
                <span className="products-eyebrow">
                  PRODUCT CATALOGUE
                </span>
                <h3>{editingId ? "Edit Product" : "Add New Product"}</h3>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Product Name *
                <input
                  name="productName"
                  value={form.productName}
                  onChange={handleChange}
                  placeholder="e.g. Handwoven Cotton Fabric"
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the finished product"
                  rows="3"
                />
              </label>

              <div className="products-form-grid">
                <label>
                  Category *
                  <input
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    placeholder="e.g. Textiles"
                    required
                  />
                </label>

                <label>
                  SKU *
                  <input
                    name="sku"
                    value={form.sku}
                    onChange={handleChange}
                    placeholder="e.g. TXT-001"
                    required
                  />
                </label>

                <label>
                  Selling Price (â‚¹) *
                  <input
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Available Stock *
                  <input
                    name="stock"
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Unit
                  <select
                    name="unit"
                    value={form.unit}
                    onChange={handleChange}
                  >
                    <option>Pieces</option>
                    <option>Metres</option>
                    <option>Kilograms</option>
                    <option>Packets</option>
                    <option>Sets</option>
                    <option>Litres</option>
                  </select>
                </label>

                <label>
                  Image URL
                  <input
                    name="image"
                    value={form.image}
                    onChange={handleChange}
                    placeholder="Optional image URL"
                  />
                </label>
              </div>

              <div className="products-modal-actions">
                <button
                  type="button"
                  className="products-cancel"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="products-save"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;

