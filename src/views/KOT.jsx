import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Header from '../components/Header';

const API = 'http://localhost:5000/api';

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: '#F59E0B', bg: '#FEF3C7', next: 'in-progress', nextLabel: '👨‍🍳 Start Cooking' },
  'in-progress': { label: 'Cooking', color: '#3B82F6', bg: '#DBEAFE', next: 'ready', nextLabel: '✅ Mark Ready' },
  ready: { label: 'Ready!', color: '#22C55E', bg: '#DCFCE7', next: null, nextLabel: null },
};

export default function KOT() {
  const [kots, setKots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const load = () => {
    const params = filter !== 'all' ? `?status=${filter}` : '';
    axios.get(`${API}/kots${params}`)
      .then(r => { setKots(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { load(); const interval = setInterval(load, 10000); return () => clearInterval(interval); }, [filter]);

  const updateStatus = async (id, status) => {
    await axios.patch(`${API}/kots/${id}/status`, { status });
    load();
  };

  const filtered = filter === 'all' ? kots : kots.filter(k => k.status === filter);

  const getElapsed = (created) => {
    const diff = Math.floor((Date.now() - new Date(created)) / 60000);
    if (diff < 1) return 'Just now';
    return `${diff} min ago`;
  };

  return (
    <div className="main-content">
      <Header title="🍳 Kitchen Display" subtitle="Live KOT Board — auto-refreshes every 10 seconds" />
      <div className="page-body">

        {/* Header Stats */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
          {[
            { label: 'Pending', status: 'pending', color: '#F59E0B', bg: '#FEF3C7', icon: '⏳' },
            { label: 'Cooking', status: 'in-progress', color: '#3B82F6', bg: '#DBEAFE', icon: '👨‍🍳' },
            { label: 'Ready', status: 'ready', color: '#22C55E', bg: '#DCFCE7', icon: '✅' },
          ].map(s => (
            <div key={s.status} style={{
              flex: 1, background: s.bg, borderRadius: 12, padding: '14px 16px',
              border: `1.5px solid ${s.color}30`, display: 'flex', alignItems: 'center', gap: 10,
              cursor: 'pointer', outline: filter === s.status ? `2px solid ${s.color}` : 'none'
            }} onClick={() => setFilter(filter === s.status ? 'all' : s.status)}>
              <span style={{ fontSize: 24 }}>{s.icon}</span>
              <div>
                <div style={{ fontSize: 26, fontWeight: 800, color: s.color }}>
                  {kots.filter(k => k.status === s.status).length}
                </div>
                <div style={{ fontSize: 12, color: s.color, fontWeight: 600 }}>{s.label}</div>
              </div>
            </div>
          ))}
          <button className="btn btn-secondary btn-sm" style={{ alignSelf: 'center' }} onClick={load}>🔄 Refresh</button>
        </div>

        {/* Filter Tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {['all', 'pending', 'in-progress', 'ready'].map(f => (
            <button key={f} className={`category-tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}>
              {f === 'all' ? '🍽️ All' : f === 'in-progress' ? '👨‍🍳 Cooking' : f === 'ready' ? '✅ Ready' : '⏳ Pending'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-spinner"><div className="spinner" />Loading KOTs...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: 64, marginBottom: 8 }}>🍳</div>
            <p style={{ fontSize: 16, fontWeight: 600, color: '#374151' }}>No active KOTs</p>
            <p>Kitchen is clear! Start taking orders.</p>
          </div>
        ) : (
          <div className="kot-grid">
            {filtered.map(kot => {
              const cfg = STATUS_CONFIG[kot.status];
              return (
                <div key={kot.id} className={`kot-card ${kot.status}`}>
                  <div className="kot-card-header">
                    <div>
                      <div className="kot-number">{kot.kot_number}</div>
                      <div className="kot-time">📋 {kot.order_number} {kot.table_number ? `· Table ${kot.table_number}` : `· ${kot.order_type}`}</div>
                      <div className="kot-time" style={{ marginTop: 2 }}>🕐 {getElapsed(kot.created_at)}</div>
                    </div>
                    <div className="tag" style={{ background: cfg.bg, color: cfg.color }}>{cfg.label}</div>
                  </div>

                  <div className="kot-card-body">
                    <div className="kot-items-list">
                      {kot.items_summary?.split(', ').map((item, i) => (
                        <div key={i} style={{ padding: '3px 0', borderBottom: '1px dashed #F3F4F6' }}>
                          🔸 {item}
                        </div>
                      ))}
                    </div>
                  </div>

                  {cfg.next && (
                    <div className="kot-card-footer">
                      <button className="btn btn-primary btn-full"
                        onClick={() => updateStatus(kot.id, cfg.next)}>
                        {cfg.nextLabel}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
