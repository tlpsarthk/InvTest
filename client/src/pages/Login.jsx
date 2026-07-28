import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import GlassCard from '../components/GlassCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (isAuthenticated) return <Navigate to="/" replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return (
    <div className="min-h-screen grid place-items-center relative">
      <GlassCard className="w-full max-w-[400px] px-9 py-10 text-center" reveal={false}>
        <div className="w-[52px] h-[52px] mx-auto mb-4 rounded-xl grid place-items-center text-2xl bg-gradient-to-br from-accent-cyan to-accent-violet shadow-[0_0_24px_rgba(79,216,255,0.45)]">
          ⚡
        </div>
        <h1 className="text-xl">ElectroStock</h1>
        <p className="text-ink-2 mt-2 mb-6 text-sm">Inventory Management — sign in to continue</p>

        <form onSubmit={handleSubmit} className="text-left">
          <div className="field">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@electrostore.com"
              required
            />
          </div>
          <div className="field">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary w-full justify-center mt-2">
            Sign In
          </button>
        </form>

        <p className="text-ink-2 font-mono text-[11.5px] mt-5">
          Demo: admin@electrostore.com / admin123
        </p>
      </GlassCard>
    </div>
  );
}
