import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import { useNavigate } from 'react-router-dom';

const API = 'http://localhost:5000/api';

export default function BakeryCalendar() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${API}/orders/calendar`)
      .then(res => {
        setOrders(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  // Group by date
  const groupedOrders = Array.isArray(orders) ? orders.reduce((acc, order) => {
    const d = new Date(order.delivery_date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    if (!acc[d]) acc[d] = [];
    acc[d].push(order);
    return acc;
  }, {}) : {};

  return (
    <div className="main-content">
      <Header title="Advance Order Calendar" subtitle="Upcoming custom cakes & bakery deliveries" />
      
      <div className="page-body">
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 20 }}>
          <button className="btn btn-primary" onClick={() => navigate('/bakery-billing')}>
            + New Advance Order
          </button>
        </div>

        {loading ? (
          <div className="loading-spinner"><div className="spinner" />Loading orders...</div>
        ) : Object.keys(groupedOrders).length === 0 ? (
          <div className="empty-state" style={{ padding: 60, textAlign: 'center', background: '#FFF', borderRadius: 8 }}>
            <span style={{ fontSize: 48 }}>📅</span>
            <h3>No upcoming advance orders.</h3>
            <p>Any custom order with a delivery date will appear here.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
            {Object.entries(groupedOrders).map(([date, dateOrders]) => (
              <div key={date}>
                <h3 style={{ fontSize: 18, color: '#1F2937', marginBottom: 12, borderBottom: '2px solid #E5E7EB', paddingBottom: 8 }}>
                  📅 {date}
                </h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
                  {dateOrders.map(order => (
                    <div key={order.id} style={{
                      background: '#FFF', border: '1px solid #D1D5DB', borderRadius: 8, padding: 16,
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                        <strong style={{ fontSize: 16, color: '#F97316' }}>#{order.order_number}</strong>
                        <span style={{ fontSize: 13, color: '#6B7280', fontWeight: 600 }}>{order.customer_name || 'Walk-in'} • {order.customer_phone || ''}</span>
                      </div>
                      
                      <div style={{ background: '#F9FAFB', padding: 12, borderRadius: 6, marginBottom: 10 }}>
                        {order.items && order.items.map((item, idx) => (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                            <span>{item.qty}x {item.name}</span>
                          </div>
                        ))}
                      </div>

                      {order.notes && (
                        <div style={{ fontSize: 12, color: '#4B5563', padding: '8px 0', borderTop: '1px dashed #D1D5DB' }}>
                          <strong>Notes:</strong> {order.notes.replace(/Advance Order \| Delivery: .*$/, '')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
