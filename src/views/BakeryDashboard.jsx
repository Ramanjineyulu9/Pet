import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../components/Header';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const API = 'http://localhost:5000/api';

const COLORS = ['#F97316', '#22C55E', '#3B82F6', '#A855F7'];

export default function BakeryDashboard() {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = () => {
      Promise.all([
        axios.get(`${API}/dashboard/stats`),
        axios.get(`${API}/orders?limit=5`) // Assuming orders endpoint returns latest
      ]).then(([statsRes, ordersRes]) => {
        setStats(statsRes.data);
        setRecentOrders(ordersRes.data.slice(0, 5));
        setLoading(false);
      }).catch(() => setLoading(false));
    };

    fetchDashboard();
    const interval = setInterval(fetchDashboard, 15000); // Polling for "realtime" feel
    return () => clearInterval(interval);
  }, []);

  const weekData = stats?.weeklyRevenue?.map(r => ({
    date: new Date(r.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }),
    revenue: parseFloat(r.revenue)
  })) || [];

  const pieData = stats?.orderTypes?.map(t => ({
    name: t.order_type.charAt(0).toUpperCase() + t.order_type.slice(1),
    value: t.count
  })) || [];

  if (loading) {
    return (
      <div className="layout">
        <div className="main-content">
          <Header title="Bakery Dashboard" subtitle="Bakery & QSR overview" />
          <div className="loading-spinner"><div className="spinner" />Loading data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <Header title="Bakery Dashboard" subtitle="Welcome back! Here's today's summary." />
      <div className="page-body">

        {/* Stat Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-info">
              <h3>₹{parseFloat(stats?.revenue || 0).toLocaleString('en-IN')}</h3>
              <p>Today's Revenue</p>
            </div>
            <div className="stat-icon orange">💰</div>
          </div>
          <div className="stat-card">
            <div className="stat-info">
              <h3>{stats?.orders || 0}</h3>
              <p>Total Orders</p>
            </div>
            <div className="stat-icon green">🧾</div>
          </div>
          <div className="stat-card">
            <div className="stat-info">
              <h3>₹{parseFloat(stats?.avgOrder || 0).toFixed(0)}</h3>
              <p>Avg Order Value</p>
            </div>
            <div className="stat-icon blue">📊</div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid-2" style={{ marginBottom: 24, alignItems: 'start' }}>
          {/* Weekly Revenue Chart */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">📈 Weekly Revenue</span>
            </div>
            <div className="card-body" style={{ height: 240, padding: '16px 4px 4px 0' }}>
              {weekData.length > 0 ? (
                <ResponsiveContainer width="99%" height="100%" minHeight={240}>
                  <LineChart data={weekData} margin={{ left: 0, right: 10, top: 4, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                    <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} />
                    <Tooltip
                      formatter={(v) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']}
                      contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 13 }}
                    />
                    <Line type="monotone" dataKey="revenue" stroke="#F97316" strokeWidth={2.5}
                      dot={{ fill: '#F97316', r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state" style={{ height: '100%' }}>
                  <p>No revenue data for this week yet.</p>
                  <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => navigate('/bakery-billing')}>
                    ➕ New Order
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Top Items + Quick Actions */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">🔥 Top Selling Bakery Items</span>
            </div>
            <div>
              {stats?.topItems?.length > 0 ? stats.topItems.slice(0, 4).map((item, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '14px 20px', borderBottom: i < stats.topItems.length - 1 ? '1px solid #F3F4F6' : 'none'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: 8, background: '#FFF7ED',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 800, color: '#F97316', fontSize: 13
                    }}>#{i + 1}</div>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{item.item_name}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#F97316' }}>₹{parseFloat(item.revenue).toLocaleString('en-IN')}</div>
                    <div style={{ fontSize: 12, color: '#9CA3AF' }}>{item.qty} sold</div>
                  </div>
                </div>
              )) : (
                <div className="empty-state" style={{ padding: 40 }}>
                  <p>No sales data yet</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Second Row: Quick Actions + Live Orders */}
        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Quick Actions (Bakery only) */}
          <div className="card">
              <div className="card-header">
                <span className="card-title">⚡ Quick Actions</span>
              </div>
              <div className="card-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[
                  { icon: '🏪', label: 'Bakery POS', sub: 'Quick Checkout (F1, F2)', to: '/bakery-billing', color: '#F97316' },
                  { icon: '🍕', label: 'Menu Manager', sub: 'Manage Bakery Items', to: '/menu', color: '#A855F7' },
                  { icon: '📈', label: 'Reports', sub: 'Sales & Tax Reports', to: '/reports', color: '#22C55E' },
                  { icon: '⚙️', label: 'Settings', sub: 'Printer & Taxes', to: '/settings', color: '#3B82F6' },
                ].map(action => (
                  <button key={action.to} onClick={() => navigate(action.to)} style={{
                    display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px',
                    borderRadius: 10, background: '#FAFAFA', border: '1.5px solid #E5E7EB',
                    cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left',
                    width: '100%'
                  }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = action.color; e.currentTarget.style.background = '#FFF7ED'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = '#E5E7EB'; e.currentTarget.style.background = '#FAFAFA'; }}
                  >
                    <div style={{
                      width: 40, height: 40, borderRadius: 10, background: action.color + '18',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20
                    }}>{action.icon}</div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>{action.label}</div>
                      <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 1 }}>{action.sub}</div>
                    </div>
                  </button>
                ))}
              </div>
          </div>

          {/* Live Recent Orders Feed */}
          <div className="card">
            <div className="card-header" style={{ background: '#111827', color: '#FFF' }}>
              <span className="card-title" style={{ color: '#FFF', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 8, height: 8, background: '#22C55E', borderRadius: '50%', boxShadow: '0 0 8px #22C55E' }}></span>
                Live Order Feed
              </span>
            </div>
            <div style={{ padding: '8px 0' }}>
              {recentOrders.length > 0 ? recentOrders.map(order => (
                <div key={order.id} style={{
                  padding: '12px 20px', borderBottom: '1px solid #F3F4F6', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>Order #{order.id} <span style={{ color: '#9CA3AF', fontSize: 12, fontWeight: 500, marginLeft: 8 }}>{new Date(order.created_at).toLocaleTimeString()}</span></div>
                    <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>{order.customer_name || 'Walk-in'} • {order.order_type || 'takeaway'}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#22C55E' }}>₹{parseFloat(order.total || 0).toFixed(2)}</div>
                    <div style={{ fontSize: 11, color: '#F97316', fontWeight: 600, marginTop: 2 }}>{String(order.status || '').toUpperCase()}</div>
                  </div>
                </div>
              )) : (
                <div style={{ padding: 40, textAlign: 'center', color: '#9CA3AF' }}>Waiting for orders...</div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
