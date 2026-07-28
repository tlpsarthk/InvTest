import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { to: '/', label: 'Dashboard', icon: '▦', end: true },
  { to: '/products', label: 'Products', icon: '📦' },
  { to: '/categories', label: 'Categories', icon: '🏷️' },
  { to: '/suppliers', label: 'Suppliers', icon: '🚚' },
  { to: '/purchases', label: 'Purchases', icon: '📥' },
  { to: '/sales', label: 'Sales', icon: '💳' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="glass rounded-none border-r border-white/10 border-y-0 border-l-0 flex flex-col gap-1.5 px-5 py-7">
      <div className="flex items-center gap-3 px-3 pb-7">
        <div className="w-[38px] h-[38px] rounded-xl grid place-items-center text-lg bg-gradient-to-br from-accent-cyan to-accent-violet shadow-[0_0_24px_rgba(79,216,255,0.45)]">
          ⚡
        </div>
        <div className="hidden lg:block">
          <div className="font-display font-extrabold text-[17px] tracking-tight">ElectroStock</div>
          <div className="text-[11px] text-ink-2 font-mono tracking-wider">INVENTORY OS</div>
        </div>
      </div>

      {links.map((l) => (
        <NavLink
          key={l.to}
          to={l.to}
          end={l.end}
          className={({ isActive }) => `nav-link justify-center lg:justify-start ${isActive ? 'active' : ''}`}
        >
          <span className="text-base w-5 text-center">{l.icon}</span>
          <span className="hidden lg:inline">{l.label}</span>
        </NavLink>
      ))}

      <div className="mt-auto pt-3.5 px-1">
        <div className="hidden lg:block text-ink-2 text-xs mb-2.5 truncate">
          {user ? `${user.name} · ${user.role}` : ''}
        </div>
        <button
          onClick={logout}
          className="w-full cursor-pointer text-[13px] text-ink-2 bg-transparent border border-white/10 rounded-sm py-2.5 transition hover:text-accent-red hover:border-accent-red"
        >
          <span className="lg:hidden">⎋</span>
          <span className="hidden lg:inline">Log out</span>
        </button>
      </div>
    </aside>
  );
}
