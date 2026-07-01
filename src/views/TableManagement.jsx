import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';

const API = 'http://localhost:5000/api';

export default function TableManagement() {
  const { tables, fetchData } = useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTable, setNewTable] = useState({ table_number: '', capacity: 4, area: 'Main Hall' });

  const areas = [...new Set(tables.map(t => t.area))];
  const filtered = filter === 'all' ? tables : tables.filter(t =>
    filter === 'free' || filter === 'occupied' || filter === 'reserved' ? t.status === filter : t.area === filter
  );

  const handleTableClick = (table) => {
    if (table.status === 'occupied') {
      navigate(`/billing?table=${table.id}&order=${table.current_order_id}`);
    } else if (table.status === 'free') {
      navigate(`/billing?table=${table.id}`);
    }
  };

  const handleAdd = async () => {
    if (!newTable.table_number) return;
    await axios.post(`${API}/tables`, newTable);
    fetchData();
    setShowAddModal(false);
    setNewTable({ table_number: '', capacity: 4, area: 'Main Hall' });
  };

  const freeCount = tables.filter(t => t.status === 'free').length;
  const occupiedCount = tables.filter(t => t.status === 'occupied').length;
  const reservedCount = tables.filter(t => t.status === 'reserved').length;

  return (
    <div className="main-content">
      <Header title="Table Management" subtitle="Click a table to view or start an order" />
      <div className="page-body">

        {/* Summary Cards */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
          {[
            { label: 'Free Tables', count: freeCount, color: '#22C55E', bg: '#DCFCE7', icon: '🟢' },
            { label: 'Occupied', count: occupiedCount, color: '#F97316', bg: '#FFF7ED', icon: '🟠' },
            { label: 'Reserved', count: reservedCount, color: '#F59E0B', bg: '#FEF3C7', icon: '🟡' },
            { label: 'Total Tables', count: tables.length, color: '#6B7280', bg: '#F3F4F6', icon: '🍽️' },
          ].map(s => (
            <div key={s.label} style={{
              flex: 1, background: s.bg, border: `1.5px solid ${s.color}30`,
              borderRadius: 12, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12
            }}>
              <span style={{ fontSize: 24 }}>{s.icon}</span>
              <div>
                <div style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.count}</div>
                <div style={{ fontSize: 12, color: s.color, fontWeight: 600 }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
          {['all', 'free', 'occupied', 'reserved', ...areas].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`category-tab ${filter === f ? 'active' : ''}`}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
          <button className="btn btn-primary btn-sm" style={{ marginLeft: 'auto' }} onClick={() => setShowAddModal(true)}>
            ➕ Add Table
          </button>
        </div>

        {/* Floor Plan */}
        <div className="floor-plan">
          {filtered.map(table => (
            <div key={table.id} className={`table-card ${table.status}`} onClick={() => handleTableClick(table)}>
              <div className="table-card-icon">
                {table.status === 'free' ? '🍽️' : table.status === 'occupied' ? '🔴' : '🟡'}
              </div>
              <div className="table-number">{table.table_number}</div>
              <div className="table-capacity">👥 {table.capacity} seats</div>
              <div style={{ fontSize: 11, color: '#9CA3AF' }}>{table.area}</div>
              <div className={`table-status-dot ${table.status}`} />
              <div style={{ fontSize: 11, fontWeight: 600, marginTop: 2, textTransform: 'capitalize',
                color: table.status === 'free' ? '#22C55E' : table.status === 'occupied' ? '#F97316' : '#F59E0B'
              }}>
                {table.status}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: 20, marginTop: 20, padding: '12px 16px', background: '#fff', borderRadius: 10, border: '1px solid #E5E7EB' }}>
          {[
            { color: '#22C55E', label: 'Free — Click to start new order' },
            { color: '#F97316', label: 'Occupied — Click to view/add to order' },
            { color: '#F59E0B', label: 'Reserved' },
          ].map(l => (
            <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: l.color }} />
              <span style={{ fontSize: 12, color: '#6B7280' }}>{l.label}</span>
            </div>
          ))}
        </div>

      </div>

      {/* Add Table Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">➕ Add New Table</span>
              <button className="modal-close" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Table Number / Name</label>
                <input className="form-control" placeholder="e.g. T13"
                  value={newTable.table_number}
                  onChange={e => setNewTable({ ...newTable, table_number: e.target.value })} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Capacity</label>
                  <input type="number" className="form-control" value={newTable.capacity}
                    onChange={e => setNewTable({ ...newTable, capacity: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Area</label>
                  <input className="form-control" placeholder="Main Hall / Terrace"
                    value={newTable.area}
                    onChange={e => setNewTable({ ...newTable, area: e.target.value })} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAdd}>Add Table</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
