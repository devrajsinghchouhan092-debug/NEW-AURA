import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SafeImage from '../components/SafeImage';

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }
    if (form.password.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await register(form);
      showToast('Welcome to NEW AURA! Your account is ready.');
      navigate('/account');
    } catch (err) {
      showToast(err.response?.data?.message || 'Registration failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 border border-neutral-200 bg-white overflow-hidden">
        <div className="hidden lg:block lg:col-span-6 relative bg-neutral-950">
          <SafeImage
            src="/uploads/seed/street-model-1.jpg"
            alt="NEW AURA Streetwear"
            className="w-full h-full object-cover object-top opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent p-10 flex flex-col justify-end text-white">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-neutral-300">
              JOIN NEW AURA
            </p>
            <h2 className="font-editorial text-4xl font-semibold mt-2">
              Define your own aura with elevated everyday staples.
            </h2>
          </div>
        </div>

        <div className="lg:col-span-6 p-7 sm:p-12 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto space-y-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-400">
                CREATE PROFILE
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">REGISTER</h1>
              <p className="text-xs text-neutral-500 mt-1">
                Enjoy faster checkout, order tracking, and exclusive drop invites.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Arjun Mehta"
                  className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-950 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="arjun@example.com"
                  className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-950 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  placeholder="9876543210"
                  className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-950 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Minimum 6 characters"
                    className="w-full border border-neutral-300 px-3.5 py-2.5 pr-10 text-sm focus:border-neutral-950 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="Re-enter password"
                  className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-950 outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-extrabold uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-colors mt-2"
              >
                {submitting ? 'Creating Account...' : 'Create Account'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="text-xs text-center text-neutral-600 border-t border-neutral-200 pt-5">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-neutral-950 underline underline-offset-4">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
