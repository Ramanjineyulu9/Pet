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

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${API}/dashboard/stats`)
      .then(r => { setStats(r.data); setLoading(false); })
      .catch(() => { setLoading(false); });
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
          <Header title="Dashboard" subtitle="Restaurant overview" />
          <div className="loading-spinner"><div className="spinner" />Loading data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <Header title="Dashboard" subtitle="Welcome back! Here's today's summary." />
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
              <p>Orders Completed</p>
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
          <div className="stat-card">
            <div className="stat-info">
              <h3>{stats?.activeOrders || 0}</h3>
              <p>Active Orders</p>
            </div>
            <div className="stat-icon purple">🔥</div>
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
                <ResponsiveContainer width="99%" height="100%" minHeight={250}>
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
                  <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => navigate('/billing')}>
                    ➕ New Order
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Order Types Pie */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">🍽️ Order Types</span>
            </div>
            <div className="card-body" style={{ height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                      paddingAngle={4} dataKey="value">
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Legend />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state">
                  <p>No order data yet</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Top Items + Quick Actions */}
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <span className="card-title">🔥 Top Selling Items</span>
            </div>
            <div>
              {stats?.topItems?.length > 0 ? stats.topItems.map((item, i) => (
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

          {/* Quick Actions */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">⚡ Quick Actions</span>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { icon: '🧾', label: 'New Order', sub: 'Start billing a customer', to: '/billing', color: '#F97316' },
                { icon: '🍽️', label: 'Table View', sub: 'Manage dine-in tables', to: '/tables', color: '#22C55E' },
                { icon: '📋', label: 'Kitchen View', sub: 'See pending KOTs', to: '/kot', color: '#3B82F6' },
                { icon: '🍕', label: 'Menu Manager', sub: 'Add / edit menu items', to: '/menu', color: '#A855F7' },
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
        </div>

      </div>
    </div>
  );
}
