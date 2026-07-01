import React, { useState } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';

const API = 'http://localhost:5000/api';

export default function Settings() {
  const { settings, fetchData } = useApp();
  const [form, setForm] = useState({
    restaurant_name: settings?.restaurant_name || '',
    address: settings?.address || '',
    phone: settings?.phone || '',
    email: settings?.email || '',
    gst_number: settings?.gst_number || '',
    cgst: settings?.cgst || 2.5,
    sgst: settings?.sgst || 2.5,
    igst: settings?.igst || 5.0,
    currency: settings?.currency || '₹',
  });
  const [saved, setSaved] = useState(false);

  React.useEffect(() => {
    if (settings?.restaurant_name) {
      setForm({
        restaurant_name: settings.restaurant_name || '',
        address: settings.address || '',
        phone: settings.phone || '',
        email: settings.email || '',
        gst_number: settings.gst_number || '',
        cgst: settings.cgst || 2.5,
        sgst: settings.sgst || 2.5,
        igst: settings.igst || 5.0,
        currency: settings.currency || '₹',
      });
    }
  }, [settings]);

  const handleSave = async () => {
    await axios.put(`${API}/settings`, form);
    fetchData();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const Section = ({ title, icon, children }) => (
    <div className="card" style={{ marginBottom: 20 }}>
      <div className="card-header">
        <span className="card-title">{icon} {title}</span>
      </div>
      <div className="card-body">
        {children}
      </div>
    </div>
  );

  return (
    <div className="main-content">
      <Header title="⚙️ Settings" subtitle="Configure your restaurant profile and tax settings" />
      <div className="page-body" style={{ maxWidth: 760 }}>

        {saved && (
          <div style={{
            background: '#DCFCE7', border: '1px solid #22C55E', borderRadius: 10,
            padding: '12px 16px', marginBottom: 20, color: '#16A34A', fontWeight: 600, fontSize: 14,
            display: 'flex', alignItems: 'center', gap: 8
          }}>
            ✅ Settings saved successfully!
          </div>
        )}

        <Section title="Restaurant Profile" icon="🏪">
          <div className="form-group">
            <label className="form-label">Restaurant Name</label>
            <input className="form-control" value={form.restaurant_name}
              onChange={e => setForm({ ...form, restaurant_name: e.target.value })}
              placeholder="e.g. Spice Garden Restaurant" />
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <textarea className="form-control" rows={2} value={form.address}
              onChange={e => setForm({ ...form, address: e.target.value })}
              placeholder="Full restaurant address" />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-control" value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210" />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="restaurant@email.com" />
            </div>
          </div>
        </Section>

        <Section title="GST & Tax Configuration" icon="🏛️">
          <div className="form-group">
            <label className="form-label">GST Number</label>
            <input className="form-control" value={form.gst_number}
              onChange={e => setForm({ ...form, gst_number: e.target.value.toUpperCase() })}
              placeholder="e.g. 29AABCT1332L1ZC" />
          </div>
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">CGST (%)</label>
              <input type="number" step="0.5" className="form-control" value={form.cgst}
                onChange={e => setForm({ ...form, cgst: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">SGST (%)</label>
              <input type="number" step="0.5" className="form-control" value={form.sgst}
                onChange={e => setForm({ ...form, sgst: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">IGST (%)</label>
              <input type="number" step="0.5" className="form-control" value={form.igst}
                onChange={e => setForm({ ...form, igst: e.target.value })} />
            </div>
          </div>
          <div style={{ background: '#FFF7ED', borderRadius: 8, padding: '12px 14px', fontSize: 13, color: '#92400E' }}>
            💡 <strong>Note:</strong> CGST + SGST = Total GST for intra-state. Use IGST for inter-state transactions.
          </div>
        </Section>

        <Section title="Display Settings" icon="🎨">
          <div className="form-group">
            <label className="form-label">Currency Symbol</label>
            <select className="form-control" style={{ maxWidth: 200 }} value={form.currency}
              onChange={e => setForm({ ...form, currency: e.target.value })}>
              <option value="₹">₹ — Indian Rupee</option>
              <option value="$">$ — US Dollar</option>
              <option value="€">€ — Euro</option>
              <option value="£">£ — British Pound</option>
            </select>
          </div>
        </Section>

        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-primary btn-lg" onClick={handleSave}>
            💾 Save Settings
          </button>
          <button className="btn btn-secondary btn-lg" onClick={() => fetchData()}>
            🔄 Reset
          </button>
        </div>
      </div>
    </div>
  );
}
