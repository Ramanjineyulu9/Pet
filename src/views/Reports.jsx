import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const API = 'http://localhost:5000/api';

export default function Reports() {
  const [salesData, setSalesData] = useState([]);
  const [itemData, setItemData] = useState([]);
  const [paymentData, setPaymentData] = useState([]);
  const [activeTab, setActiveTab] = useState('sales');
  const [from, setFrom] = useState(new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10));
  const [to, setTo] = useState(new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    const params = `?from=${from}&to=${to}`;
    const [s, i, p] = await Promise.all([
      axios.get(`${API}/reports/sales${params}`),
      axios.get(`${API}/reports/items${params}`),
      axios.get(`${API}/reports/payments${params}`),
    ]);
    setSalesData(s.data);
    setItemData(i.data);
    setPaymentData(p.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [from, to]);

  const totalRevenue = salesData.reduce((s, r) => s + parseFloat(r.revenue || 0), 0);
  const totalOrders = salesData.reduce((s, r) => s + parseInt(r.orders || 0), 0);
  const totalTax = salesData.reduce((s, r) => s + parseFloat(r.cgst || 0) + parseFloat(r.sgst || 0), 0);

  const COLORS = ['#F97316', '#22C55E', '#3B82F6', '#A855F7', '#EF4444', '#F59E0B'];

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  return (
    <div className="main-content">
      <Header title="📊 Reports" subtitle="Sales analytics and business insights" />
      <div className="page-body">

        {/* Date Range */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 20, background: '#fff', padding: '14px 16px', borderRadius: 12, border: '1px solid #E5E7EB' }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: '#374151' }}>📅 Date Range:</span>
          <input type="date" className="form-control" style={{ width: 160 }} value={from} onChange={e => setFrom(e.target.value)} />
          <span style={{ color: '#9CA3AF' }}>to</span>
          <input type="date" className="form-control" style={{ width: 160 }} value={to} onChange={e => setTo(e.target.value)} />
          <button className="btn btn-primary btn-sm" onClick={load}>🔍 Apply</button>
          <button className="btn btn-secondary btn-sm" onClick={() => {
            setFrom(new Date().toISOString().slice(0, 10));
            setTo(new Date().toISOString().slice(0, 10));
          }}>Today</button>
          <button className="btn btn-secondary btn-sm" onClick={() => {
            setFrom(new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10));
            setTo(new Date().toISOString().slice(0, 10));
          }}>Last 7 Days</button>
        </div>

        {/* Summary Stats */}
        <div className="stats-grid" style={{ marginBottom: 24 }}>
          <div className="stat-card">
            <div className="stat-info"><h3>₹{totalRevenue.toLocaleString('en-IN')}</h3><p>Total Revenue</p></div>
            <div className="stat-icon orange">💰</div>
          </div>
          <div className="stat-card">
            <div className="stat-info"><h3>{totalOrders}</h3><p>Total Orders</p></div>
            <div className="stat-icon green">🧾</div>
          </div>
          <div className="stat-card">
            <div className="stat-info">
              <h3>₹{totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(0) : 0}</h3>
              <p>Avg Order Value</p>
            </div>
            <div className="stat-icon blue">📊</div>
          </div>
          <div className="stat-card">
            <div className="stat-info"><h3>₹{totalTax.toFixed(0)}</h3><p>Total GST Collected</p></div>
            <div className="stat-icon purple">🏛️</div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {['sales', 'items', 'payments'].map(tab => (
            <button key={tab} className={`category-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}>
              {tab === 'sales' ? '📈 Sales' : tab === 'items' ? '🍕 Item Wise' : '💳 Payments'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-spinner"><div className="spinner" /> Loading...</div>
        ) : (
          <>
            {/* Sales Tab */}
            {activeTab === 'sales' && (
              <div className="card">
                <div className="card-header"><span className="card-title">📈 Daily Sales Revenue</span></div>
                <div className="card-body" style={{ height: 300 }}>
                  {salesData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={salesData.map(r => ({ ...r, date: formatDate(r.date), revenue: parseFloat(r.revenue) }))}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                        <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} />
                        <Tooltip formatter={(v) => [`₹${parseFloat(v).toLocaleString('en-IN')}`, 'Revenue']}
                          contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB' }} />
                        <Bar dataKey="revenue" fill="#F97316" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="empty-state" style={{ height: '100%' }}><p>No sales data in this range</p></div>
                  )}
                </div>

                {salesData.length > 0 && (
                  <table className="data-table">
                    <thead>
                      <tr><th>Date</th><th>Orders</th><th>Subtotal</th><th>CGST</th><th>SGST</th><th>Revenue</th></tr>
                    </thead>
                    <tbody>
                      {salesData.map((r, i) => (
                        <tr key={i}>
                          <td>{formatDate(r.date)}</td>
                          <td>{r.orders}</td>
                          <td>₹{parseFloat(r.subtotal).toFixed(2)}</td>
                          <td>₹{parseFloat(r.cgst).toFixed(2)}</td>
                          <td>₹{parseFloat(r.sgst).toFixed(2)}</td>
                          <td><strong style={{ color: '#F97316' }}>₹{parseFloat(r.revenue).toFixed(2)}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {/* Items Tab */}
            {activeTab === 'items' && (
              <div className="card">
                <div className="card-header"><span className="card-title">🍕 Item-wise Sales</span></div>
                {itemData.length > 0 ? (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
                    <div style={{ height: 300, padding: '16px 0' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={itemData.slice(0, 10).map(r => ({ ...r, revenue: parseFloat(r.revenue) }))} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" horizontal={false} />
                          <XAxis type="number" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} />
                          <YAxis dataKey="item_name" type="category" tick={{ fontSize: 11, fill: '#374151' }} width={120} axisLine={false} tickLine={false} />
                          <Tooltip formatter={(v) => [`₹${parseFloat(v).toLocaleString('en-IN')}`, 'Revenue']} />
                          <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
                            {itemData.slice(0, 10).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <table className="data-table" style={{ alignSelf: 'start' }}>
                      <thead><tr><th>#</th><th>Item</th><th>Qty</th><th>Revenue</th></tr></thead>
                      <tbody>
                        {itemData.slice(0, 10).map((r, i) => (
                          <tr key={i}>
                            <td style={{ color: '#F97316', fontWeight: 700 }}>#{i + 1}</td>
                            <td>{r.item_name}</td>
                            <td>{r.qty}</td>
                            <td><strong style={{ color: '#F97316' }}>₹{parseFloat(r.revenue).toFixed(2)}</strong></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="empty-state" style={{ padding: 60 }}><p>No item sales data</p></div>
                )}
              </div>
            )}

            {/* Payments Tab */}
            {activeTab === 'payments' && (
              <div className="card">
                <div className="card-header"><span className="card-title">💳 Payment Mode Report</span></div>
                <div className="card-body">
                  {paymentData.length > 0 ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                      {paymentData.map((p, i) => (
                        <div key={i} style={{
                          background: ['#FFF7ED', '#DCFCE7', '#DBEAFE'][i % 3],
                          border: `2px solid ${['#F97316', '#22C55E', '#3B82F6'][i % 3]}30`,
                          borderRadius: 12, padding: '24px 20px', textAlign: 'center'
                        }}>
                          <div style={{ fontSize: 36 }}>{p.payment_mode === 'cash' ? '💵' : p.payment_mode === 'card' ? '💳' : '📱'}</div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: '#6B7280', textTransform: 'capitalize', marginTop: 8 }}>{p.payment_mode}</div>
                          <div style={{ fontSize: 28, fontWeight: 800, color: ['#F97316', '#22C55E', '#3B82F6'][i % 3], marginTop: 4 }}>
                            ₹{parseFloat(p.revenue).toLocaleString('en-IN')}
                          </div>
                          <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 4 }}>{p.orders} orders</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="empty-state"><p>No payment data</p></div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
