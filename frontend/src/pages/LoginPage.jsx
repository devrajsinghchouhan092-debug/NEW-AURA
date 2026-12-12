import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SafeImage from '../components/SafeImage';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from || '/account';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      showToast(`Welcome back, ${user.fullName}!`);
      if (user.role === 'admin' && !location.state?.from) {
        navigate('/admin');
      } else {
        navigate(from);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Invalid credentials.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 border border-neutral-200 bg-white overflow-hidden">
        <div className="hidden lg:block lg:col-span-6 relative bg-neutral-950">
          <SafeImage
            src="/uploads/seed/hero-1.jpg"
            alt="NEW AURA Fashion"
            className="w-full h-full object-cover object-top opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent p-10 flex flex-col justify-end text-white">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-neutral-300">
              NEW AURA STUDIO
            </p>
            <h2 className="font-editorial text-4xl font-semibold mt-2">
              Curated menswear for the modern silhouette.
            </h2>
          </div>
        </div>

        <div className="lg:col-span-6 p-7 sm:p-12 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto space-y-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-400">
                MEMBER ACCESS
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">SIGN IN</h1>
              <p className="text-xs text-neutral-500 mt-1">
                Access your orders, saved addresses, and personal wishlist.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full border border-neutral-300 px-3.5 py-3 text-sm focus:border-neutral-950 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full border border-neutral-300 px-3.5 py-3 pr-10 text-sm focus:border-neutral-950 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-900"
                    aria-label="Toggle password visibility"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-extrabold uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-colors"
              >
                {submitting ? 'Signing In...' : 'Sign In'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="border-t border-neutral-200 pt-5 text-center space-y-2">
              <p className="text-xs text-neutral-600">
                New to NEW AURA?{' '}
                <Link to="/register" className="font-bold text-neutral-950 underline underline-offset-4">
                  Create an Account
                </Link>
              </p>
              <p className="text-[11px] text-neutral-400">
                Store Administrator?{' '}
                <Link to="/admin/login" className="underline hover:text-neutral-700">
                  Go to Admin Portal
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
