import React, { useEffect, useState, useCallback } from 'react';
import GlassCard from '../components/GlassCard.jsx';
import Modal from '../components/Modal.jsx';
import { Api, money } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';

export default function Sales() {
  const toast = useToast();
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [items, setItems] = useState([]);

  const loadProducts = useCallback(async () => {
    setProducts(await Api.get('/products'));
  }, []);

  const loadSales = useCallback(async () => {
    setLoading(true);
    try {
      setSales(await Api.get('/sales'));
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
    loadSales();
  }, [loadProducts, loadSales]);

  async function openModal() {
    await loadProducts();
    setCustomerName('');
    setCustomerPhone('');
    setPaymentMethod('cash');
    const first = products[0];
    setItems(first ? [{ product: first._id, quantity: 1, unitPrice: first.sellingPrice }] : []);
    setModalOpen(true);
  }

  function addRow() {
    const p = products[0];
    if (!p) return;
    setItems((it) => [...it, { product: p._id, quantity: 1, unitPrice: p.sellingPrice }]);
  }

  function updateRow(idx, key, value) {
    setItems((it) =>
      it.map((row, i) => {
        if (i !== idx) return row;
        const next = { ...row, [key]: value };
        if (key === 'product') {
          const p = products.find((x) => x._id === value);
          if (p) next.unitPrice = p.sellingPrice;
        }
        return next;
      })
    );
  }

  function removeRow(idx) {
    setItems((it) => it.filter((_, i) => i !== idx));
  }

  function stockFor(productId) {
    return products.find((p) => p._id === productId)?.stockQuantity ?? 0;
  }

  const total = items.reduce((sum, r) => sum + Number(r.quantity || 0) * Number(r.unitPrice || 0), 0);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!items.length) return toast('Add at least one item', 'error');
    try {
      await Api.post('/sales', {
        customerName: customerName || 'Walk-in Customer',
        customerPhone,
        paymentMethod,
        items: items.map((r) => ({ product: r.product, quantity: Number(r.quantity), unitPrice: Number(r.unitPrice) })),
      });
      toast('Sale completed — stock updated');
      setModalOpen(false);
      loadSales();
      loadProducts();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-5 flex-wrap mb-7">
        <div>
          <div className="text-[26px] font-display font-bold">Sales</div>
          <div className="text-ink-2 text-sm mt-1">Stock-out records &amp; customer invoices</div>
        </div>
        <button className="btn btn-primary" onClick={openModal}>+ New Sale</button>
      </div>

      <GlassCard tilt={false} className="glass-panel">
        <div className="overflow-x-auto">
          <table>
            <thead><tr><th>Invoice</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Date</th></tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center text-ink-2 py-8">Loading…</td></tr>
              ) : sales.length === 0 ? (
                <tr><td colSpan={6}><div className="text-center py-14 text-ink-2"><div className="text-3xl mb-2">💳</div>No sales recorded yet</div></td></tr>
              ) : (
                sales.map((s) => (
                  <tr key={s._id}>
                    <td className="font-mono text-ink-0">{s.invoiceNumber}</td>
                    <td>{s.customerName || 'Walk-in Customer'}</td>
                    <td>{s.items.length} item(s)</td>
                    <td>{money(s.totalAmount)}</td>
                    <td><span className="pill pill-green"><span className="pill-dot" />{s.paymentMethod}</span></td>
                    <td className="text-ink-2">{new Date(s.saleDate).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New Sale (Stock-Out)" maxWidth="max-w-[560px]">
        <form onSubmit={handleSubmit}>
          <div className="field-row">
            <div className="field"><label>Customer Name</label><input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Walk-in Customer" /></div>
            <div className="field"><label>Phone</label><input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} /></div>
          </div>
          <div className="field">
            <label>Payment Method</label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="card">Card</option>
              <option value="other">Other</option>
            </select>
          </div>

          {items.map((row, idx) => (
            <div key={idx} className="field-row items-end">
              <div className="field">
                <label>Product</label>
                <select value={row.product} onChange={(e) => updateRow(idx, 'product', e.target.value)}>
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>{p.name} ({p.sku}) — {p.stockQuantity} in stock</option>
                  ))}
                </select>
              </div>
              <div className="field max-w-[90px]">
                <label>Qty</label>
                <input type="number" min="1" max={stockFor(row.product)} value={row.quantity} onChange={(e) => updateRow(idx, 'quantity', e.target.value)} />
              </div>
              <div className="field max-w-[110px]">
                <label>Unit Price</label>
                <input type="number" min="0" value={row.unitPrice} onChange={(e) => updateRow(idx, 'unitPrice', e.target.value)} />
              </div>
              <button type="button" className="btn btn-danger btn-icon mb-4" onClick={() => removeRow(idx)}>✕</button>
            </div>
          ))}
          <button type="button" className="btn btn-ghost mb-4" onClick={addRow}>+ Add Item</button>

          <div className="flex items-center justify-between py-3 border-t border-white/10 mb-4">
            <span className="text-ink-2">Total Amount</span>
            <span className="font-display font-bold text-lg">{money(total)}</span>
          </div>

          <button type="submit" className="btn btn-primary w-full justify-center">Complete Sale</button>
        </form>
      </Modal>
    </div>
  );
}
