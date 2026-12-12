import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  User,
  Package,
  Heart,
  ShoppingBag,
  MapPin,
  KeyRound,
  LogOut,
  Shield,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function AccountLayout() {
  const { user, logout, isAdmin } = useAuth();
  const { cartCount, wishlistIds } = useCart();
  const navigate = useNavigate();

  const navItems = [
    { to: '/account', label: 'My Profile', icon: User, end: true },
    { to: '/account/orders', label: 'My Orders', icon: Package },
    { to: '/account/wishlist', label: `My Wishlist (${wishlistIds.length})`, icon: Heart },
    { to: '/cart', label: `My Cart (${cartCount})`, icon: ShoppingBag },
    { to: '/account/addresses', label: 'Saved Addresses', icon: MapPin },
    { to: '/account/password', label: 'Change Password', icon: KeyRound },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="mb-8 border-b border-neutral-200 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-400">
            CUSTOMER PORTAL
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5">
            Welcome, {user?.fullName}
          </h1>
        </div>
        {isAdmin && (
          <NavLink
            to="/admin"
            className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider"
          >
            <Shield className="w-3.5 h-3.5" /> Open Admin Console
          </NavLink>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="border border-neutral-200 divide-y divide-neutral-100 bg-white">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                      isActive
                        ? 'bg-neutral-950 text-white'
                        : 'text-neutral-700 hover:bg-neutral-50 hover:text-neutral-950'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-red-700 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Content */}
        <div className="lg:col-span-9 min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
