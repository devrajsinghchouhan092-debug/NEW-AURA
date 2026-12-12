import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import BrandLogo from '../../components/BrandLogo';

export default function AdminLoginPage() {
  const { login, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      if (user.role !== 'admin') {
        logout();
        showToast('Access denied. Administrator privileges required.', 'error');
        return;
      }
      showToast('Signed in to NEW AURA Admin Console.');
      navigate('/admin');
    } catch (err) {
      showToast(err.response?.data?.message || 'Authentication failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0c0e12] text-white flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-[#14171f] border border-neutral-800 p-8 sm:p-10 space-y-7 shadow-2xl">
        <div className="flex items-center justify-between">
          <BrandLogo light size="sm" />
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-2.5 py-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Admin Auth
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Console Sign In</h1>
          <p className="text-xs text-neutral-400 mt-1">
            Authorized NEW AURA administrators only.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-300 mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@newaura.in"
              className="w-full bg-[#0c0e12] border border-neutral-700 px-3.5 py-3 text-sm text-white focus:border-white outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full bg-[#0c0e12] border border-neutral-700 px-3.5 py-3 pr-10 text-sm text-white focus:border-white outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-white text-neutral-950 hover:bg-neutral-200 text-xs font-extrabold uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-colors"
          >
            {submitting ? 'Verifying...' : 'Access Dashboard'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-neutral-800 text-center">
          <Link to="/" className="text-xs text-neutral-400 hover:text-white underline underline-offset-4">
            Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
