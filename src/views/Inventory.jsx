import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';

const API = 'http://localhost:5000/api';

export default function Inventory() {
  const { items: menuItems } = useApp();
  const [activeTab, setActiveTab] = useState('stock');
  const [inventory, setInventory] = useState([]);
  const [recipes, setRecipes] = useState([]);
  
  // Forms
  const [showItemModal, setShowItemModal] = useState(false);
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  
  const [itemForm, setItemForm] = useState({ name: '', unit: 'kg', current_stock: 0, min_stock: 0 });
  const [recipeForm, setRecipeForm] = useState({ menu_item_id: '', inventory_item_id: '', quantity_used: 0 });

  const fetchInventory = () => {
    axios.get(`${API}/inventory`).then(res => setInventory(res.data));
    axios.get(`${API}/inventory/recipes`).then(res => setRecipes(res.data));
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const saveItem = async () => {
    await axios.post(`${API}/inventory`, itemForm);
    setShowItemModal(false);
    fetchInventory();
  };

  const saveRecipe = async () => {
    await axios.post(`${API}/inventory/recipes`, recipeForm);
    setShowRecipeModal(false);
    fetchInventory();
  };

  const deleteRecipe = async (id) => {
    if (!window.confirm('Remove this ingredient mapping?')) return;
    await axios.delete(`${API}/inventory/recipes/${id}`);
    fetchInventory();
  };

  return (
    <div className="main-content">
      <Header title="📦 Inventory Management" subtitle="Track raw materials and recipe ingredients" />
      
      <div className="page-body">
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          <button className={`category-tab ${activeTab === 'stock' ? 'active' : ''}`} onClick={() => setActiveTab('stock')}>Raw Materials</button>
          <button className={`category-tab ${activeTab === 'recipes' ? 'active' : ''}`} onClick={() => setActiveTab('recipes')}>Recipe Mapping</button>
        </div>

        {activeTab === 'stock' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
              <button className="btn btn-primary" onClick={() => setShowItemModal(true)}>➕ Add Raw Material</button>
            </div>
            <div className="card">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Item Name</th>
                    <th>Current Stock</th>
                    <th>Min Stock</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map(item => (
                    <tr key={item.id}>
                      <td><strong>{item.name}</strong></td>
                      <td style={{ fontSize: 18, fontWeight: 'bold' }}>{parseFloat(item.current_stock).toFixed(2)} {item.unit}</td>
                      <td style={{ color: '#6B7280' }}>{parseFloat(item.min_stock).toFixed(2)} {item.unit}</td>
                      <td>
                        {parseFloat(item.current_stock) <= parseFloat(item.min_stock) ? (
                          <span className="tag tag-danger">⚠️ Low Stock</span>
                        ) : (
                          <span className="tag tag-success">✅ Healthy</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {inventory.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', padding: 20 }}>No raw materials added yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === 'recipes' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
              <button className="btn btn-primary" onClick={() => setShowRecipeModal(true)}>➕ Map Ingredient to Menu Item</button>
            </div>
            <div className="card">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Menu Item (Product)</th>
                    <th>Raw Material (Ingredient)</th>
                    <th>Consumption per sale</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recipes.map(r => (
                    <tr key={r.id}>
                      <td><strong>{r.menu_name}</strong></td>
                      <td>{r.item_name}</td>
                      <td style={{ fontWeight: 600, color: '#D97706' }}>- {parseFloat(r.quantity_used).toFixed(3)} {r.unit}</td>
                      <td>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteRecipe(r.id)}>Remove</button>
                      </td>
                    </tr>
                  ))}
                  {recipes.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', padding: 20 }}>No recipes mapped yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </>
        )}

      </div>

      {showItemModal && (
        <div className="modal-overlay" onClick={() => setShowItemModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <span className="modal-title">Add Raw Material</span>
              <button className="modal-close" onClick={() => setShowItemModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Name (e.g. Flour, Sugar)</label>
                <input className="form-control" value={itemForm.name} onChange={e => setItemForm({...itemForm, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Unit of Measurement</label>
                <select className="form-control" value={itemForm.unit} onChange={e => setItemForm({...itemForm, unit: e.target.value})}>
                  <option value="kg">kg</option>
                  <option value="g">grams (g)</option>
                  <option value="ltr">Liters (ltr)</option>
                  <option value="pcs">Pieces (pcs)</option>
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Current Stock</label>
                  <input type="number" className="form-control" value={itemForm.current_stock} onChange={e => setItemForm({...itemForm, current_stock: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Min Alert Stock</label>
                  <input type="number" className="form-control" value={itemForm.min_stock} onChange={e => setItemForm({...itemForm, min_stock: e.target.value})} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={saveItem}>Save Material</button>
            </div>
          </div>
        </div>
      )}

      {showRecipeModal && (
        <div className="modal-overlay" onClick={() => setShowRecipeModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <span className="modal-title">Map Recipe Ingredient</span>
              <button className="modal-close" onClick={() => setShowRecipeModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Select Menu Item</label>
                <select className="form-control" value={recipeForm.menu_item_id} onChange={e => setRecipeForm({...recipeForm, menu_item_id: e.target.value})}>
                  <option value="">-- Choose Item --</option>
                  {menuItems.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Select Raw Material</label>
                <select className="form-control" value={recipeForm.inventory_item_id} onChange={e => setRecipeForm({...recipeForm, inventory_item_id: e.target.value})}>
                  <option value="">-- Choose Material --</option>
                  {inventory.map(i => <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Quantity Consumed per Sale</label>
                <input type="number" step="0.001" className="form-control" value={recipeForm.quantity_used} onChange={e => setRecipeForm({...recipeForm, quantity_used: e.target.value})} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={saveRecipe}>Save Mapping</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
