import React, { useEffect, useState, useCallback } from 'react';
import GlassCard from '../components/GlassCard.jsx';
import Modal from '../components/Modal.jsx';
import { Api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';

const emptyForm = { name: '', contactPerson: '', phone: '', email: '', address: '', gstNumber: '' };

export default function Suppliers() {
  const toast = useToast();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setSuppliers(await Api.get('/suppliers'));
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(s) {
    setEditingId(s._id);
    setForm({
      name: s.name, contactPerson: s.contactPerson || '', phone: s.phone || '',
      email: s.email || '', address: s.address || '', gstNumber: s.gstNumber || '',
    });
    setModalOpen(true);
  }

  async function handleDelete(id) {
    if (!confirm('Delete this supplier?')) return;
    try {
      await Api.delete(`/suppliers/${id}`);
      toast('Supplier deleted');
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editingId) {
        await Api.put(`/suppliers/${editingId}`, form);
        toast('Supplier updated');
      } else {
        await Api.post('/suppliers', form);
        toast('Supplier added');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div>
      <div className="flex items-center justify-between gap-5 flex-wrap mb-7">
        <div>
          <div className="text-[26px] font-display font-bold">Suppliers</div>
          <div className="text-ink-2 text-sm mt-1">Vendors supplying your store</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Supplier</button>
      </div>

      <GlassCard tilt={false} className="glass-panel">
        <div className="overflow-x-auto">
          <table>
            <thead><tr><th>Supplier</th><th>Contact</th><th>Phone</th><th>GST</th><th></th></tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="text-center text-ink-2 py-8">Loading…</td></tr>
              ) : suppliers.length === 0 ? (
                <tr><td colSpan={5}><div className="text-center py-14 text-ink-2"><div className="text-3xl mb-2">🚚</div>No suppliers yet</div></td></tr>
              ) : (
                suppliers.map((s) => (
                  <tr key={s._id}>
                    <td className="text-ink-0 font-medium">{s.name}</td>
                    <td>{s.contactPerson || '—'}<div className="text-ink-2 text-[11px]">{s.email}</div></td>
                    <td className="font-mono">{s.phone || '—'}</td>
                    <td className="font-mono">{s.gstNumber || '—'}</td>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <button className="btn btn-ghost btn-icon" title="Edit" onClick={() => openEdit(s)}>✎</button>
                        <button className="btn btn-danger btn-icon" title="Delete" onClick={() => handleDelete(s._id)}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Supplier' : 'Add Supplier'}>
        <form onSubmit={handleSubmit}>
          <div className="field"><label>Supplier Name</label><input value={form.name} onChange={set('name')} required /></div>
          <div className="field-row">
            <div className="field"><label>Contact Person</label><input value={form.contactPerson} onChange={set('contactPerson')} /></div>
            <div className="field"><label>Phone</label><input value={form.phone} onChange={set('phone')} /></div>
          </div>
          <div className="field"><label>Email</label><input type="email" value={form.email} onChange={set('email')} /></div>
          <div className="field"><label>Address</label><input value={form.address} onChange={set('address')} /></div>
          <div className="field"><label>GST Number</label><input value={form.gstNumber} onChange={set('gstNumber')} /></div>
          <button type="submit" className="btn btn-primary w-full justify-center">Save Supplier</button>
        </form>
      </Modal>
    </div>
  );
}
