import React, { useState } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import Barcode from 'react-barcode';
import { useReactToPrint } from 'react-to-print';
import { useRef } from 'react';

const API = 'http://localhost:5000/api';

const emptyItem = { category_id: '', name: '', description: '', price: '', is_veg: true, shortcode: '' };
const emptyCat = { name: '', description: '' };

export default function MenuManagement() {
  const { categories, items, fetchData } = useApp();
  const { businessType } = useAuth();
  const [activeTab, setActiveTab] = useState('items');
  const [filterCat, setFilterCat] = useState('all');
  const [search, setSearch] = useState('');
  const [showItemModal, setShowItemModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [editCat, setEditCat] = useState(null);
  const [itemForm, setItemForm] = useState(emptyItem);
  const [catForm, setCatForm] = useState(emptyCat);
  const [printItem, setPrintItem] = useState(null);
  const barcodePrintRef = useRef();

  const handlePrint = useReactToPrint({
    content: () => barcodePrintRef.current,
  });

  const filteredItems = items.filter(item => {
    const matchCat = filterCat === 'all' || item.category_id === parseInt(filterCat);
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  // Items CRUD
  const openAddItem = () => { setEditItem(null); setItemForm(emptyItem); setShowItemModal(true); };
  const openEditItem = (item) => {
    setEditItem(item);
    setItemForm({ category_id: item.category_id, name: item.name, description: item.description || '', price: item.price, is_veg: item.is_veg, shortcode: item.shortcode || '' });
    setShowItemModal(true);
  };
  const saveItem = async () => {
    if (!itemForm.name || !itemForm.price || !itemForm.category_id) return;
    if (editItem) {
      await axios.put(`${API}/items/${editItem.id}`, { ...itemForm, is_available: editItem.is_available });
    } else {
      await axios.post(`${API}/items`, itemForm);
    }
    fetchData();
    setShowItemModal(false);
  };
  const deleteItem = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    await axios.delete(`${API}/items/${id}`);
    fetchData();
  };
  const toggleItem = async (id) => {
    await axios.patch(`${API}/items/${id}/toggle`);
    fetchData();
  };

  // Category CRUD
  const openAddCat = () => { setEditCat(null); setCatForm(emptyCat); setShowCatModal(true); };
  const openEditCat = (cat) => { setEditCat(cat); setCatForm({ name: cat.name, description: cat.description || '' }); setShowCatModal(true); };
  const saveCat = async () => {
    if (!catForm.name) return;
    if (editCat) {
      await axios.put(`${API}/categories/${editCat.id}`, { ...catForm, is_active: editCat.is_active });
    } else {
      await axios.post(`${API}/categories`, { ...catForm, business_type: businessType || 'restaurant' });
    }
    fetchData();
    setShowCatModal(false);
  };
  const deleteCat = async (id) => {
    if (!window.confirm('Delete this category and all its items?')) return;
    await axios.delete(`${API}/categories/${id}`);
    fetchData();
  };

  return (
    <div className="main-content">
      <Header title="🍕 Menu Manager" subtitle="Manage your restaurant menu" />
      <div className="page-body">

        {/* Tab Toggle */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          <button className={`category-tab ${activeTab === 'items' ? 'active' : ''}`} onClick={() => setActiveTab('items')}>🍕 Menu Items ({items.length})</button>
          <button className={`category-tab ${activeTab === 'categories' ? 'active' : ''}`} onClick={() => setActiveTab('categories')}>📁 Categories ({categories.length})</button>
        </div>

        {/* ITEMS TAB */}
        {activeTab === 'items' && (
          <>
            <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center' }}>
              <div className="item-search" style={{ maxWidth: 300, flex: 1 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                <input placeholder="Search items..." value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <select className="form-control" style={{ maxWidth: 180 }} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
                <option value="all">All Categories</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <button className="btn btn-primary" style={{ marginLeft: 'auto', flexShrink: 0 }} onClick={openAddItem}>➕ Add Item</button>
            </div>

            <div className="card">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map(item => (
                    <tr key={item.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className={`veg-badge ${item.is_veg ? 'veg' : 'non-veg'}`} />
                          <div>
                            <div style={{ fontWeight: 600 }}>{item.name}</div>
                            {item.shortcode && <div style={{ fontSize: 11, color: '#9CA3AF' }}>{item.shortcode}</div>}
                          </div>
                        </div>
                      </td>
                      <td><span className="tag tag-info">{item.category_name}</span></td>
                      <td><strong style={{ color: '#F97316' }}>₹{parseFloat(item.price).toFixed(2)}</strong></td>
                      <td>
                        <span className={`tag ${item.is_veg ? 'tag-success' : 'tag-danger'}`}>
                          {item.is_veg ? '🟢 Veg' : '🔴 Non-Veg'}
                        </span>
                      </td>
                      <td>
                        <label className="switch" title={item.is_available ? 'Available' : 'Unavailable'}>
                          <input type="checkbox" checked={!!item.is_available} onChange={() => toggleItem(item.id)} />
                          <span className="switch-slider" />
                        </label>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEditItem(item)}>✏️</button>
                          <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setPrintItem(item)} title="Print Barcode Label">🖨️</button>
                          <button className="btn btn-danger btn-sm btn-icon" onClick={() => deleteItem(item.id)}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredItems.length === 0 && (
                    <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: '#9CA3AF' }}>No items found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === 'categories' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
              <button className="btn btn-primary" onClick={openAddCat}>➕ Add Category</button>
            </div>
            <div className="card">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Items</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map(cat => (
                    <tr key={cat.id}>
                      <td><strong>{cat.name}</strong></td>
                      <td style={{ color: '#6B7280' }}>{cat.description || '—'}</td>
                      <td>
                        <span className="tag tag-info">{items.filter(i => i.category_id === cat.id).length} items</span>
                      </td>
                      <td>
                        <span className={`tag ${cat.is_active ? 'tag-success' : 'tag-danger'}`}>
                          {cat.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEditCat(cat)}>✏️</button>
                          <button className="btn btn-danger btn-sm btn-icon" onClick={() => deleteCat(cat.id)}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Item Modal */}
      {showItemModal && (
        <div className="modal-overlay" onClick={() => setShowItemModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editItem ? '✏️ Edit Item' : '➕ Add Menu Item'}</span>
              <button className="modal-close" onClick={() => setShowItemModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select className="form-control" value={itemForm.category_id} onChange={e => setItemForm({ ...itemForm, category_id: e.target.value })}>
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Item Name *</label>
                  <input className="form-control" value={itemForm.name} onChange={e => setItemForm({ ...itemForm, name: e.target.value })} placeholder="e.g. Paneer Butter Masala" />
                </div>
                <div className="form-group">
                  <label className="form-label">Shortcode</label>
                  <input className="form-control" value={itemForm.shortcode} onChange={e => setItemForm({ ...itemForm, shortcode: e.target.value.toUpperCase() })} placeholder="e.g. PBM" />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Price (₹) *</label>
                  <input type="number" className="form-control" value={itemForm.price} onChange={e => setItemForm({ ...itemForm, price: e.target.value })} placeholder="0.00" />
                </div>
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select className="form-control" value={itemForm.is_veg} onChange={e => setItemForm({ ...itemForm, is_veg: e.target.value === 'true' })}>
                    <option value="true">🟢 Vegetarian</option>
                    <option value="false">🔴 Non-Vegetarian</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={2} value={itemForm.description} onChange={e => setItemForm({ ...itemForm, description: e.target.value })} placeholder="Brief description..." />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowItemModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveItem}>{editItem ? 'Update' : 'Add Item'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {showCatModal && (
        <div className="modal-overlay" onClick={() => setShowCatModal(false)}>
          <div className="modal" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editCat ? '✏️ Edit Category' : '➕ Add Category'}</span>
              <button className="modal-close" onClick={() => setShowCatModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Category Name *</label>
                <input className="form-control" value={catForm.name} onChange={e => setCatForm({ ...catForm, name: e.target.value })} placeholder="e.g. Starters" />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input className="form-control" value={catForm.description} onChange={e => setCatForm({ ...catForm, description: e.target.value })} placeholder="Optional" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowCatModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveCat}>{editCat ? 'Update' : 'Add'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Barcode Print Modal */}
      {printItem && (
        <div className="modal-overlay" onClick={() => setPrintItem(null)}>
          <div className="modal" style={{ maxWidth: 350, textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">🖨️ Print Barcode Label</span>
              <button className="modal-close" onClick={() => setPrintItem(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <p style={{ marginBottom: 20, color: '#4B5563', fontSize: 14 }}>
                Ensure your thermal printer is loaded with 2" x 1" labels.
              </p>
              
              {/* Hidden printable area specifically formatted for 2x1 thermal label */}
              <div style={{ display: 'none' }}>
                <div ref={barcodePrintRef} style={{ width: '2in', height: '1in', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0.05in', overflow: 'hidden' }}>
                  <div style={{ fontSize: '10pt', fontWeight: 'bold', textAlign: 'center', lineHeight: '1.1', marginBottom: '2px', maxWidth: '100%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {printItem.name.substring(0, 20)}
                  </div>
                  <Barcode value={printItem.shortcode || printItem.id.toString()} width={1.5} height={35} fontSize={12} margin={0} displayValue={true} />
                  <div style={{ fontSize: '9pt', fontWeight: 'bold', marginTop: '2px' }}>₹{parseFloat(printItem.price).toFixed(2)}</div>
                </div>
              </div>

              {/* Preview */}
              <div style={{ width: '2in', height: '1in', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0.05in', overflow: 'hidden', border: '1px dashed #D1D5DB', margin: '0 auto', background: '#FFF' }}>
                  <div style={{ fontSize: '10pt', fontWeight: 'bold', textAlign: 'center', lineHeight: '1.1', marginBottom: '2px', maxWidth: '100%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {printItem.name.substring(0, 20)}
                  </div>
                  <Barcode value={printItem.shortcode || printItem.id.toString()} width={1.5} height={35} fontSize={12} margin={0} displayValue={true} />
                  <div style={{ fontSize: '9pt', fontWeight: 'bold', marginTop: '2px' }}>₹{parseFloat(printItem.price).toFixed(2)}</div>
              </div>
            </div>
            <div className="modal-footer" style={{ justifyContent: 'center' }}>
              <button className="btn btn-primary" onClick={handlePrint} style={{ padding: '10px 40px', fontSize: 16 }}>Print Now</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
