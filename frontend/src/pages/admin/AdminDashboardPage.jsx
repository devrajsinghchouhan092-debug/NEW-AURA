import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingCart,
  Users,
  Package,
  Clock,
  AlertTriangle,
  TrendingUp,
} from 'lucide-react';
import api from '../../services/api';
import SafeImage from '../../components/SafeImage';
import { formatCurrency, formatDate, ORDER_STATUS_COLORS } from '../../utils/format';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-sm text-neutral-500 p-8">Loading dashboard analytics...</div>;
  }

  const stats = data?.stats || {};
  const salesChart = data?.salesChart || [];
  const maxRev = Math.max(1, ...salesChart.map((d) => d.revenue));

  const kpis = [
    {
      label: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue || 0),
      icon: IndianRupee,
      accent: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders || 0,
      icon: ShoppingCart,
      accent: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Total Customers',
      value: stats.totalCustomers || 0,
      icon: Users,
      accent: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Total Products',
      value: stats.totalProducts || 0,
      icon: Package,
      accent: 'bg-neutral-100 text-neutral-800',
    },
    {
      label: 'Pending Orders',
      value: stats.pendingOrders || 0,
      icon: Clock,
      accent: 'bg-amber-50 text-amber-700',
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Executive Overview</h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Live store metrics directly from NEW AURA MongoDB database
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/admin/products"
            className="px-4 py-2 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider rounded-lg"
          >
            + Manage Products
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-white border border-neutral-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  {kpi.label}
                </span>
                <span className={`p-2 rounded-lg ${kpi.accent}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <p className="text-2xl font-extrabold text-neutral-950">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      {/* Sales Chart & Best Sellers */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 bg-white border border-neutral-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold uppercase tracking-wider flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                Sales Overview (Last 14 Days)
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">Daily non-cancelled revenue in INR</p>
            </div>
          </div>

          <div className="h-56 flex items-end gap-2 pt-6 border-b border-neutral-100 pb-2">
            {salesChart.map((day) => {
              const pct = Math.max(4, Math.round((day.revenue / maxRev) * 100));
              return (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5 group h-full justify-end">
                  <div className="relative w-full flex flex-col items-center justify-end h-full">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-7 bg-neutral-950 text-white text-[10px] font-bold px-2 py-0.5 rounded whitespace-nowrap pointer-events-none z-10">
                      {formatCurrency(day.revenue)} ({day.orders})
                    </div>
                    <div
                      style={{ height: `${day.revenue > 0 ? pct : 3}%` }}
                      className={`w-full max-w-[28px] rounded-t transition-all ${
                        day.revenue > 0
                          ? 'bg-neutral-950 group-hover:bg-red-700'
                          : 'bg-neutral-200'
                      }`}
                    />
                  </div>
                  <span className="text-[10px] text-neutral-400 truncate max-w-full">
                    {day.label.split(' ')[0]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Best Selling Products */}
        <div className="xl:col-span-4 bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider">Best-Selling Products</h2>
          <div className="space-y-3">
            {(data?.bestSellingProducts || []).map((prod) => (
              <div key={prod._id} className="flex items-center gap-3 text-xs">
                <SafeImage
                  src={prod.images?.[0]}
                  alt={prod.name}
                  className="w-11 h-14 object-cover rounded bg-neutral-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-neutral-900 truncate">{prod.name}</p>
                  <p className="text-neutral-500">{prod.salesCount} units sold</p>
                </div>
                <span className="font-extrabold">{formatCurrency(prod.sellingPrice)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders & Stock Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold uppercase tracking-wider">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-bold text-red-700 hover:underline">
              View All Orders
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-neutral-200 text-neutral-400 uppercase text-[10px] tracking-wider">
                  <th className="py-2.5 pr-3">Order #</th>
                  <th className="py-2.5 pr-3">Customer</th>
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {(data?.recentOrders || []).map((ord) => (
                  <tr key={ord._id}>
                    <td className="py-3 pr-3 font-bold">{ord.orderNumber}</td>
                    <td className="py-3 pr-3">{ord.user?.fullName || ord.shippingAddress?.fullName}</td>
                    <td className="py-3 pr-3 text-neutral-500">{formatDate(ord.createdAt)}</td>
                    <td className="py-3 pr-3">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold uppercase border ${
                          ORDER_STATUS_COLORS[ord.orderStatus]
                        }`}
                      >
                        {ord.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 text-right font-extrabold">{formatCurrency(ord.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-4 bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600" /> Stock Alerts
            </h2>
            <Link to="/admin/inventory" className="text-xs font-bold text-red-700 hover:underline">
              Inventory
            </Link>
          </div>
          <div className="space-y-2.5 text-xs">
            {(data?.outOfStockProducts || []).map((p) => (
              <div key={p._id} className="flex items-center justify-between p-2.5 bg-red-50 border border-red-200 rounded-lg">
                <span className="font-bold text-red-900 truncate pr-2">{p.name}</span>
                <span className="text-[10px] font-extrabold uppercase text-red-700 shrink-0">OUT OF STOCK</span>
              </div>
            ))}
            {(data?.lowStockProducts || []).slice(0, 5).map((p) => (
              <div key={p._id} className="flex items-center justify-between p-2.5 bg-amber-50 border border-amber-200 rounded-lg">
                <span className="font-semibold text-amber-950 truncate pr-2">{p.name}</span>
                <span className="text-[10px] font-bold text-amber-800 shrink-0">{p.totalStock} left</span>
              </div>
            ))}
            {(data?.outOfStockProducts?.length || 0) === 0 && (data?.lowStockProducts?.length || 0) === 0 && (
              <p className="text-neutral-500">All products are healthily stocked.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
