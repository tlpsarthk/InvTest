import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import GlassCard from '../components/GlassCard.jsx';
import { Api, money } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';

export default function Dashboard() {
  const toast = useToast();
  const [summary, setSummary] = useState(null);
  const [topSelling, setTopSelling] = useState([]);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const [s, t, c, p] = await Promise.all([
          Api.get('/dashboard/summary'),
          Api.get('/dashboard/top-selling'),
          Api.get('/dashboard/category-breakdown'),
          Api.get('/products'),
        ]);
        setSummary(s);
        setTopSelling(t);
        setCategoryBreakdown(c);
        setProducts(p);
      } catch (err) {
        toast(err.message, 'error');
      }
    })();
  }, []);

  const lowStock = products.filter((p) => p.stockQuantity <= p.reorderLevel);

  const cards = summary
    ? [
        { label: 'Total Products', value: summary.productCount, icon: '📦' },
        { label: 'Inventory Value', value: money(summary.inventoryValue), icon: '💰' },
        { label: 'Total Revenue', value: money(summary.totalRevenue), icon: '📈' },
        { label: 'Low Stock Items', value: summary.lowStockCount, icon: '⚠️' },
        { label: 'Out of Stock', value: summary.outOfStockCount, icon: '🚫' },
        { label: 'Suppliers', value: summary.supplierCount, icon: '🚚' },
      ]
    : [];

  return (
    <div>
      <div className="flex items-center justify-between gap-5 flex-wrap mb-7">
        <div>
          <div className="text-[26px] font-display font-bold">Dashboard</div>
          <div className="text-ink-2 text-sm mt-1">Live overview of your electronics store inventory</div>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-4.5 mb-7">
        {cards.length
          ? cards.map((c, i) => (
              <GlassCard key={c.label} tilt reveal delay={i * 40} className="glass-panel">
                <div className="w-10 h-10 rounded-xl grid place-items-center text-lg bg-white/[0.09]">{c.icon}</div>
                <div className="font-display text-[28px] font-extrabold mt-2.5 mb-1">{c.value}</div>
                <div className="text-[12.5px] text-ink-2 uppercase tracking-wider">{c.label}</div>
              </GlassCard>
            ))
          : Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-[130px]" />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-5 mb-6">
        <GlassCard className="glass-panel">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base">Top Selling Products</h3>
            <span className="text-ink-2 text-xs">by units sold</span>
          </div>
          {topSelling.length === 0 ? (
            <div className="text-center py-14 text-ink-2">
              <div className="text-3xl mb-2">📊</div>No sales recorded yet
            </div>
          ) : (
            topSelling.map((p, i) => (
              <div key={p.sku} className="flex items-center justify-between py-2.5 border-b border-white/5 last:border-b-0">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-ink-2 w-[18px]">#{i + 1}</span>
                  <div>
                    <div className="text-[13.5px] text-ink-0">{p.name}</div>
                    <div className="font-mono text-ink-2 text-[11px]">{p.sku}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[13.5px]">{p.totalQty} sold</div>
                  <div className="text-ink-2 font-mono text-[11px]">{money(p.totalRevenue)}</div>
                </div>
              </div>
            ))
          )}
        </GlassCard>

        <GlassCard className="glass-panel">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base">Category Breakdown</h3>
            <span className="text-ink-2 text-xs">by product count</span>
          </div>
          {categoryBreakdown.length === 0 ? (
            <div className="text-center py-14 text-ink-2">
              <div className="text-3xl mb-2">🏷️</div>No categories yet
            </div>
          ) : (
            categoryBreakdown.map((c) => {
              const max = Math.max(...categoryBreakdown.map((x) => x.count));
              return (
                <div key={c.name} className="mb-3.5">
                  <div className="flex items-center justify-between text-[13px] mb-1.5">
                    <span>
                      {c.icon} {c.name}
                    </span>
                    <span className="text-ink-2 font-mono">{c.count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-accent-cyan to-accent-violet"
                      style={{ width: `${(c.count / max) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </GlassCard>
      </div>

      <GlassCard className="glass-panel">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base">⚠️ Low Stock &amp; Out of Stock Alerts</h3>
          <Link to="/products?stock=low" className="btn btn-ghost text-xs py-1.5 px-3.5">
            View all →
          </Link>
        </div>
        {lowStock.length === 0 ? (
          <div className="text-center py-14 text-ink-2">
            <div className="text-3xl mb-2">✅</div>All stock levels look healthy
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((p) => (
                  <tr key={p._id}>
                    <td className="text-ink-0">{p.name}</td>
                    <td className="font-mono">{p.sku}</td>
                    <td>{p.category ? `${p.category.icon} ${p.category.name}` : '—'}</td>
                    <td>
                      {p.stockQuantity} {p.unit}
                    </td>
                    <td>
                      {p.stockQuantity === 0 ? (
                        <span className="pill pill-red">
                          <span className="pill-dot" />
                          Out of Stock
                        </span>
                      ) : (
                        <span className="pill pill-amber">
                          <span className="pill-dot" />
                          Low Stock
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
