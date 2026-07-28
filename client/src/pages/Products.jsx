import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import GlassCard from '../components/GlassCard.jsx';
import Modal from '../components/Modal.jsx';
import { Api, money } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';

const emptyForm = {
  name: '', sku: '', brand: '', category: '', supplier: '',
  costPrice: '', sellingPrice: '', stockQuantity: '', reorderLevel: 5, description: '',
};

export default function Products() {
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState(searchParams.get('stock') || '');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadLookups = useCallback(async () => {
    const [cats, sups] = await Promise.all([Api.get('/categories'), Api.get('/suppliers')]);
    setCategories(cats);
    setSuppliers(sups);
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (stockFilter) params.set('stock', stockFilter);
      const data = await Api.get(`/products?${params.toString()}`);
      setProducts(data);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [search, stockFilter]);

  useEffect(() => {
    loadLookups();
  }, [loadLookups]);

  useEffect(() => {
    const t = setTimeout(loadProducts, 300);
    return () => clearTimeout(t);
  }, [loadProducts]);

  function statusPill(p) {
    if (p.stockQuantity === 0)
      return (
        <span className="pill pill-red">
          <span className="pill-dot" />
          Out of Stock
        </span>
      );
    if (p.stockQuantity <= p.reorderLevel)
      return (
        <span className="pill pill-amber">
          <span className="pill-dot" />
          Low Stock
        </span>
      );
    return (
      <span className="pill pill-green">
        <span className="pill-dot" />
        In Stock
      </span>
    );
  }

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(p) {
    setEditingId(p._id);
    setForm({
      name: p.name,
      sku: p.sku,
      brand: p.brand || '',
      category: p.category?._id || '',
      supplier: p.supplier?._id || '',
      costPrice: p.costPrice,
      sellingPrice: p.sellingPrice,
      stockQuantity: p.stockQuantity,
      reorderLevel: p.reorderLevel,
      description: p.description || '',
    });
    setModalOpen(true);
  }

  async function handleDelete(id) {
    if (!confirm('Delete this product? This cannot be undone.')) return;
    try {
      await Api.delete(`/products/${id}`);
      toast('Product deleted');
      loadProducts();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const payload = {
      ...form,
      supplier: form.supplier || undefined,
      costPrice: Number(form.costPrice),
      sellingPrice: Number(form.sellingPrice),
      stockQuantity: Number(form.stockQuantity),
      reorderLevel: Number(form.reorderLevel),
    };
    try {
      if (editingId) {
        await Api.put(`/products/${editingId}`, payload);
        toast('Product updated');
      } else {
        await Api.post('/products', payload);
        toast('Product added');
      }
      setModalOpen(false);
      loadProducts();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div>
      <div className="flex items-center justify-between gap-5 flex-wrap mb-7">
        <div>
          <div className="text-[26px] font-display font-bold">Products</div>
          <div className="text-ink-2 text-sm mt-1">Manage your electronics catalog</div>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="glass flex items-center gap-2 px-4 py-2.5 min-w-[240px]">
            <span>🔍</span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, SKU, brand…"
              className="bg-transparent border-none outline-none text-ink-0 text-[13.5px] w-full placeholder:text-ink-2"
            />
          </div>
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-[10px] bg-white/[0.04] text-ink-0 border border-white/10 text-[13px]"
          >
            <option value="">All Stock</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
          </select>
          <button className="btn btn-primary" onClick={openAdd}>
            + Add Product
          </button>
        </div>
      </div>

      <GlassCard tilt={false} className="glass-panel">
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Product</th><th>SKU</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center text-ink-2 py-8">Loading…</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={7}><div className="text-center py-14 text-ink-2"><div className="text-3xl mb-2">📦</div>No products found</div></td></tr>
              ) : (
                products.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <div className="text-ink-0 font-medium">{p.name}</div>
                      <div className="text-ink-2 text-[11.5px]">{p.brand}</div>
                    </td>
                    <td className="font-mono">{p.sku}</td>
                    <td>{p.category ? `${p.category.icon} ${p.category.name}` : '—'}</td>
                    <td>{money(p.sellingPrice)}</td>
                    <td>{p.stockQuantity} {p.unit}</td>
                    <td>{statusPill(p)}</td>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <button className="btn btn-ghost btn-icon" title="Edit" onClick={() => openEdit(p)}>✎</button>
                        <button className="btn btn-danger btn-icon" title="Delete" onClick={() => handleDelete(p._id)}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Product' : 'Add Product'}>
        <form onSubmit={handleSubmit}>
          <div className="field"><label>Product Name</label><input value={form.name} onChange={set('name')} required /></div>
          <div className="field-row">
            <div className="field"><label>SKU</label><input value={form.sku} onChange={set('sku')} required /></div>
            <div className="field"><label>Brand</label><input value={form.brand} onChange={set('brand')} /></div>
          </div>
          <div className="field-row">
            <div className="field">
              <label>Category</label>
              <select value={form.category} onChange={set('category')} required>
                <option value="" disabled>Select…</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Supplier</label>
              <select value={form.supplier} onChange={set('supplier')}>
                <option value="">— None —</option>
                {suppliers.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div className="field-row">
            <div className="field"><label>Cost Price (₹)</label><input type="number" min="0" value={form.costPrice} onChange={set('costPrice')} required /></div>
            <div className="field"><label>Selling Price (₹)</label><input type="number" min="0" value={form.sellingPrice} onChange={set('sellingPrice')} required /></div>
          </div>
          <div className="field-row">
            <div className="field"><label>Stock Quantity</label><input type="number" min="0" value={form.stockQuantity} onChange={set('stockQuantity')} required /></div>
            <div className="field"><label>Reorder Level</label><input type="number" min="0" value={form.reorderLevel} onChange={set('reorderLevel')} /></div>
          </div>
          <div className="field"><label>Description</label><textarea rows={2} value={form.description} onChange={set('description')} /></div>
          <button type="submit" className="btn btn-primary w-full justify-center">Save Product</button>
        </form>
      </Modal>
    </div>
  );
}
