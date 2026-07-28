import React, { useEffect, useState, useCallback } from 'react';
import GlassCard from '../components/GlassCard.jsx';
import Modal from '../components/Modal.jsx';
import { Api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';

const emptyForm = { name: '', icon: '📦', description: '' };

export default function Categories() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [cats, prods] = await Promise.all([Api.get('/categories'), Api.get('/products')]);
      setCategories(cats);
      setProducts(prods);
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

  function openEdit(c) {
    setEditingId(c._id);
    setForm({ name: c.name, icon: c.icon, description: c.description || '' });
    setModalOpen(true);
  }

  async function handleDelete(id) {
    if (!confirm('Delete this category?')) return;
    try {
      await Api.delete(`/categories/${id}`);
      toast('Category deleted');
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editingId) {
        await Api.put(`/categories/${editingId}`, form);
        toast('Category updated');
      } else {
        await Api.post('/categories', form);
        toast('Category added');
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
          <div className="text-[26px] font-display font-bold">Categories</div>
          <div className="text-ink-2 text-sm mt-1">Organize your product catalog</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Category</button>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-4.5">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-[160px]" />)
        ) : categories.length === 0 ? (
          <div className="text-center py-14 text-ink-2 col-span-full"><div className="text-3xl mb-2">🏷️</div>No categories yet</div>
        ) : (
          categories.map((c, i) => {
            const count = products.filter((p) => p.category && p.category._id === c._id).length;
            return (
              <GlassCard key={c._id} delay={i * 40} className="glass-panel">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl grid place-items-center text-2xl bg-white/[0.09]">{c.icon}</div>
                  <div className="flex items-center gap-2.5">
                    <button className="btn btn-ghost btn-icon" title="Edit" onClick={() => openEdit(c)}>✎</button>
                    <button className="btn btn-danger btn-icon" title="Delete" onClick={() => handleDelete(c._id)}>🗑</button>
                  </div>
                </div>
                <div className="font-display text-lg font-bold mt-3.5">{c.name}</div>
                <div className="text-ink-2 text-[12.5px] my-1.5">{c.description || 'No description'}</div>
                <span className="pill pill-green"><span className="pill-dot" />{count} products</span>
              </GlassCard>
            );
          })
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={handleSubmit}>
          <div className="field"><label>Name</label><input value={form.name} onChange={set('name')} required /></div>
          <div className="field"><label>Icon (emoji)</label><input value={form.icon} onChange={set('icon')} maxLength={4} /></div>
          <div className="field"><label>Description</label><textarea rows={2} value={form.description} onChange={set('description')} /></div>
          <button type="submit" className="btn btn-primary w-full justify-center">Save Category</button>
        </form>
      </Modal>
    </div>
  );
}
