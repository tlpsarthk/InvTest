import React, { useEffect, useState, useCallback } from 'react';
import GlassCard from '../components/GlassCard.jsx';
import Modal from '../components/Modal.jsx';
import { Api, money } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';

export default function Purchases() {
  const toast = useToast();
  const [purchases, setPurchases] = useState([]);
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [supplierId, setSupplierId] = useState('');
  const [items, setItems] = useState([]);

  const loadLookups = useCallback(async () => {
    const [prods, sups] = await Promise.all([Api.get('/products'), Api.get('/suppliers')]);
    setProducts(prods);
    setSuppliers(sups);
  }, []);

  const loadPurchases = useCallback(async () => {
    setLoading(true);
    try {
      setPurchases(await Api.get('/purchases'));
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLookups();
    loadPurchases();
  }, [loadLookups, loadPurchases]);

  function openModal() {
    setSupplierId(suppliers[0]?._id || '');
    const first = products[0];
    setItems(first ? [{ product: first._id, quantity: 1, unitCost: first.costPrice }] : []);
    setModalOpen(true);
  }

  function addRow() {
    const p = products[0];
    if (!p) return;
    setItems((it) => [...it, { product: p._id, quantity: 1, unitCost: p.costPrice }]);
  }

  function updateRow(idx, key, value) {
    setItems((it) =>
      it.map((row, i) => {
        if (i !== idx) return row;
        const next = { ...row, [key]: value };
        if (key === 'product') {
          const p = products.find((x) => x._id === value);
          if (p) next.unitCost = p.costPrice;
        }
        return next;
      })
    );
  }

  function removeRow(idx) {
    setItems((it) => it.filter((_, i) => i !== idx));
  }

  const total = items.reduce((sum, r) => sum + Number(r.quantity || 0) * Number(r.unitCost || 0), 0);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!items.length) return toast('Add at least one item', 'error');
    try {
      await Api.post('/purchases', {
        supplier: supplierId,
        items: items.map((r) => ({ product: r.product, quantity: Number(r.quantity), unitCost: Number(r.unitCost) })),
      });
      toast('Purchase recorded — stock updated');
      setModalOpen(false);
      loadPurchases();
      loadLookups();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-5 flex-wrap mb-7">
        <div>
          <div className="text-[26px] font-display font-bold">Purchases</div>
          <div className="text-ink-2 text-sm mt-1">Stock-in records from suppliers</div>
        </div>
        <button className="btn btn-primary" onClick={openModal}>+ New Purchase</button>
      </div>

      <GlassCard tilt={false} className="glass-panel">
        <div className="overflow-x-auto">
          <table>
            <thead><tr><th>PO Number</th><th>Supplier</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center text-ink-2 py-8">Loading…</td></tr>
              ) : purchases.length === 0 ? (
                <tr><td colSpan={6}><div className="text-center py-14 text-ink-2"><div className="text-3xl mb-2">📥</div>No purchases recorded yet</div></td></tr>
              ) : (
                purchases.map((p) => (
                  <tr key={p._id}>
                    <td className="font-mono text-ink-0">{p.purchaseNumber}</td>
                    <td>{p.supplier ? p.supplier.name : '—'}</td>
                    <td>{p.items.length} item(s)</td>
                    <td>{money(p.totalAmount)}</td>
                    <td><span className="pill pill-green"><span className="pill-dot" />{p.status}</span></td>
                    <td className="text-ink-2">{new Date(p.purchaseDate).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New Purchase (Stock-In)" maxWidth="max-w-[560px]">
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Supplier</label>
            <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} required>
              {suppliers.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </div>

          {items.map((row, idx) => (
            <div key={idx} className="field-row items-end">
              <div className="field">
                <label>Product</label>
                <select value={row.product} onChange={(e) => updateRow(idx, 'product', e.target.value)}>
                  {products.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.sku})</option>)}
                </select>
              </div>
              <div className="field max-w-[90px]">
                <label>Qty</label>
                <input type="number" min="1" value={row.quantity} onChange={(e) => updateRow(idx, 'quantity', e.target.value)} />
              </div>
              <div className="field max-w-[110px]">
                <label>Unit Cost</label>
                <input type="number" min="0" value={row.unitCost} onChange={(e) => updateRow(idx, 'unitCost', e.target.value)} />
              </div>
              <button type="button" className="btn btn-danger btn-icon mb-4" onClick={() => removeRow(idx)}>✕</button>
            </div>
          ))}
          <button type="button" className="btn btn-ghost mb-4" onClick={addRow}>+ Add Item</button>

          <div className="flex items-center justify-between py-3 border-t border-white/10 mb-4">
            <span className="text-ink-2">Total Amount</span>
            <span className="font-display font-bold text-lg">{money(total)}</span>
          </div>

          <button type="submit" className="btn btn-primary w-full justify-center">Record Purchase</button>
        </form>
      </Modal>
    </div>
  );
}
