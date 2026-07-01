import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import Receipt from '../components/Receipt';

const API = 'http://localhost:5000/api';

export default function Billing() {
  const { categories, items, tables, cart, dispatch, cartTotal, cgst, sgst, grandTotal, fetchData, settings } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [orderType, setOrderType] = useState('dine-in');
  const [selectedTable, setSelectedTable] = useState(searchParams.get('table') ? parseInt(searchParams.get('table')) : null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [discount, setDiscount] = useState(0);
  const [showPayment, setShowPayment] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [paymentMode, setPaymentMode] = useState('cash');
  const [placing, setPlacing] = useState(false);
  const [paymentSession, setPaymentSession] = useState(null);
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  // Settlement Mode State
  const orderIdParam = searchParams.get('order');
  const isSettleMode = !!orderIdParam;
  const [settleOrderDetails, setSettleOrderDetails] = useState(null);

  useEffect(() => {
    const tableId = searchParams.get('table');
    if (tableId) {
      setSelectedTable(parseInt(tableId));
      setOrderType('dine-in');
    }

    if (orderIdParam) {
      axios.get(`${API}/orders/${orderIdParam}`)
        .then(res => setSettleOrderDetails(res.data))
        .catch(err => alert('Failed to load order context: ' + err.message));
    } else {
      // If we're not settling an existing bill, make sure the cart is fresh
      dispatch({ type: 'CLEAR_CART' });
    }
  }, [searchParams, orderIdParam, dispatch]);

  const filteredItems = items.filter(item => {
    const matchCat = activeCategory === 'all' || item.category_id === parseInt(activeCategory);
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
      (item.shortcode && item.shortcode.toLowerCase().includes(search.toLowerCase()));
    return matchCat && matchSearch;
  });

  const addToCart = (item) => {
    if (!item.is_available || isSettleMode) return;
    dispatch({ type: 'ADD_TO_CART', item: { id: item.id, name: item.name, price: parseFloat(item.price), is_veg: item.is_veg } });
  };

  const updateQty = (id, qty) => {
    if (isSettleMode) return;
    dispatch({ type: 'UPDATE_QTY', id, qty });
  };

  const discountedTotal = grandTotal - (grandTotal * discount / 100);

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    setPlacing(true);
    try {
      const res = await axios.post(`${API}/orders`, {
        table_id: selectedTable,
        order_type: orderType,
        customer_name: customerName,
        customer_phone: customerPhone,
        items: cart.map(i => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity })),
        notes: ''
      });

      dispatch({ type: 'CLEAR_CART' });
      fetchData(); // Refresh tables universally
      setPlacing(false);
      alert(`✅ Order ${res.data.order_number} sent to Kitchen!`);
      navigate('/tables'); // Always redirect to tables instead of fast payment
    } catch (err) {
      alert('Error placing order: ' + err.message);
      setPlacing(false);
    }
  };

  const handlePayment = async () => {
    if (!orderIdParam || !settleOrderDetails) return;
    try {
      if (paymentMode === 'cash') {
        await axios.post(`${API}/orders/${orderIdParam}/payment`, {
          payments: [{ mode: paymentMode, amount: settleOrderDetails.total }]
        });
        fetchData();
        setShowPayment(false);
        setShowReceipt(true);
      } else {
        const res = await axios.post(`${API}/payments/create-session`, {
          order_id: orderIdParam,
          amount: settleOrderDetails.total,
          customer_phone: settleOrderDetails.customer_phone,
          customer_name: settleOrderDetails.customer_name
        });
        setPaymentSession(res.data);
      }
    } catch (err) {
      alert('Payment error: ' + (err.response?.data?.error || err.message));
    }
  };

  const verifyPayment = async () => {
    if (!paymentSession) return;
    setVerifyingPayment(true);
    try {
      await axios.post(`${API}/payments/verify/${orderIdParam}`, {
        cf_order_id: paymentSession.order_id,
        amount: settleOrderDetails.total,
        payment_mode: paymentMode
      });
      fetchData();
      setShowPayment(false);
      setShowReceipt(true);
      setPaymentSession(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Payment not completed yet.');
    } finally {
      setVerifyingPayment(false);
    }
  };

  const selectedTableObj = tables.find(t => t.id === selectedTable);
  const activeOrderList = isSettleMode ? (settleOrderDetails?.items || []) : cart;

  return (
    <div className="main-content" style={{ height: '100vh' }}>
      <Header 
        title={isSettleMode ? "💳 Settle Bill" : "🧾 New Order"} 
        subtitle={selectedTableObj ? `Table: ${selectedTableObj.table_number}` : 'Quick Service / Takeaway'} 
      />

      <div className="billing-layout">
        {/* COLUMN 1: Categories Sidebar */}
        <div className="billing-sidebar" style={{ opacity: isSettleMode ? 0.5 : 1, pointerEvents: isSettleMode ? 'none' : 'auto' }}>
          <button className={`billing-sidebar-tab ${activeCategory === 'all' ? 'active' : ''}`}
            onClick={() => setActiveCategory('all')}>
            <span style={{fontSize: 20}}>🍽️</span>
            <span>All</span>
          </button>
          {categories.filter(c => c.is_active).map(cat => (
            <button key={cat.id}
              className={`billing-sidebar-tab ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        {/* COLUMN 2: Main Menu Panel */}
        <div className="billing-main" style={{ opacity: isSettleMode ? 0.5 : 1, pointerEvents: isSettleMode ? 'none' : 'auto' }}>
          {/* Search */}
          <div className="item-search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input placeholder="Search items or shortcode..." value={search} onChange={e => setSearch(e.target.value)} disabled={isSettleMode} />
            {search && !isSettleMode && <button onClick={() => setSearch('')} style={{ background:'none', color:'#9CA3AF', fontSize:18 }}>×</button>}
          </div>

          {/* Items Grid */}
          <div className="items-grid">
            {filteredItems.length === 0 ? (
              <div className="empty-state" style={{ gridColumn: '1/-1' }}>
                <p>No items found</p>
              </div>
            ) : filteredItems.map(item => (
              <div key={item.id} className={`item-card ${!item.is_available ? 'unavailable' : ''}`}
                onClick={() => addToCart(item)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                  <div className={`veg-badge ${item.is_veg ? 'veg' : 'non-veg'}`} />
                  {item.shortcode && <span style={{ fontSize: 10, color: '#9CA3AF', fontWeight: 600 }}>{item.shortcode}</span>}
                </div>
                <div className="item-card-name">{item.name}</div>
                <div className="item-card-price">₹{parseFloat(item.price).toFixed(0)}</div>
                {!item.is_available && <span className="tag tag-danger" style={{ fontSize: 10 }}>Unavailable</span>}
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: Cart Panel */}
        <div className="cart-panel">
          <div className="cart-header">
            <div className="cart-title">
               {isSettleMode ? `🛒 Order ${settleOrderDetails?.order_number || ''}` : `🛒 Order (${cart.length} items)`}
            </div>

            {/* Order Type */}
            <div className="order-type-tabs">
              {['dine-in', 'takeaway', 'delivery'].map(t => (
                <button key={t} className={`order-type-btn ${(isSettleMode ? settleOrderDetails?.order_type : orderType) === t ? 'active' : ''}`}
                  onClick={() => !isSettleMode && setOrderType(t)} disabled={isSettleMode}>
                  {t === 'dine-in' ? '🍽️' : t === 'takeaway' ? '🛍️' : '🛵'} {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>

            {/* Table Selection (if dine-in) */}
            {(isSettleMode ? settleOrderDetails?.order_type : orderType) === 'dine-in' && (
              <select className="form-control" style={{ marginTop: 10, fontSize: 13 }}
                value={selectedTable || ''} onChange={e => setSelectedTable(parseInt(e.target.value) || null)} disabled={isSettleMode}>
                <option value="">— Select Table —</option>
                {tables.filter(t => t.status === 'free' || t.id === selectedTable).map(t => (
                  <option key={t.id} value={t.id}>{t.table_number} ({t.area}) · {t.capacity} seats</option>
                ))}
              </select>
            )}

            {/* Customer Info */}
            <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
              <input className="form-control" style={{ fontSize: 12 }} placeholder="Customer name"
                value={isSettleMode ? (settleOrderDetails?.customer_name || '') : customerName} 
                onChange={e => !isSettleMode && setCustomerName(e.target.value)} disabled={isSettleMode} />
              <input className="form-control" style={{ fontSize: 12 }} placeholder="Phone"
                value={isSettleMode ? (settleOrderDetails?.customer_phone || '') : customerPhone} 
                onChange={e => !isSettleMode && setCustomerPhone(e.target.value)} disabled={isSettleMode} />
            </div>
          </div>

          {/* Cart Items */}
          <div className="cart-body">
            {activeOrderList.length === 0 ? (
              <div className="cart-empty">
                <div style={{ fontSize: 48 }}>🛒</div>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#374151' }}>{isSettleMode ? 'Loading order details...' : 'Cart is empty'}</p>
                <p style={{ fontSize: 13 }}>{isSettleMode ? '' : 'Tap items to add to order'}</p>
              </div>
            ) : activeOrderList.map(item => (
              <div key={item.id} className="cart-item">
                <div className="cart-item-info">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div className="cart-item-name">{isSettleMode ? item.item_name : item.name}</div>
                  </div>
                  <div className="cart-item-price">₹{parseFloat(isSettleMode ? item.item_price : item.price).toFixed(2)}</div>
                </div>
                <div className="qty-control">
                  {!isSettleMode && <button className="qty-btn" onClick={() => updateQty(item.id, item.quantity - 1)}>−</button>}
                  <span className="qty-value">{item.quantity}</span>
                  {!isSettleMode && <button className="qty-btn" onClick={() => updateQty(item.id, item.quantity + 1)}>+</button>}
                </div>
                <div className="cart-item-total">₹{((isSettleMode ? parseFloat(item.item_price) : item.price) * item.quantity).toFixed(0)}</div>
              </div>
            ))}
          </div>

          {/* Cart Footer */}
          <div className="cart-footer">
            <div className="cart-totals">
              <div className="cart-total-row">
                <span>Subtotal</span>
                <span>₹{isSettleMode ? parseFloat(settleOrderDetails?.subtotal || 0).toFixed(2) : cartTotal.toFixed(2)}</span>
              </div>
              <div className="cart-total-row">
                <span>CGST (2.5%)</span>
                <span>₹{isSettleMode ? parseFloat(settleOrderDetails?.cgst || 0).toFixed(2) : cgst.toFixed(2)}</span>
              </div>
              <div className="cart-total-row">
                <span>SGST (2.5%)</span>
                <span>₹{isSettleMode ? parseFloat(settleOrderDetails?.sgst || 0).toFixed(2) : sgst.toFixed(2)}</span>
              </div>
              {!isSettleMode && discount > 0 && (
                <div className="cart-total-row" style={{ color: '#22C55E' }}>
                  <span>Discount ({discount}%)</span>
                  <span>−₹{(grandTotal * discount / 100).toFixed(2)}</span>
                </div>
              )}
              <div className="cart-total-row grand">
                <span>Total</span>
                <span style={{ color: '#F97316' }}>₹{isSettleMode ? parseFloat(settleOrderDetails?.total || 0).toFixed(2) : discountedTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Actions */}
            {!isSettleMode ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <span style={{ fontSize: 13, color: '#6B7280', whiteSpace: 'nowrap' }}>Discount %</span>
                  <input type="number" className="form-control" style={{ fontSize: 13 }} placeholder="0"
                    value={discount} onChange={e => setDiscount(Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)))} />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-secondary" style={{ flex: 1 }}
                    onClick={() => dispatch({ type: 'CLEAR_CART' })}>🗑️ Clear</button>
                  <button className="btn btn-primary" style={{ flex: 2 }}
                    onClick={handlePlaceOrder} disabled={cart.length === 0 || placing}>
                    {placing ? '⏳ Placing...' : '👨‍🍳 Send to Kitchen'}
                  </button>
                </div>
              </>
            ) : (
              <button className="btn btn-success" style={{ width: '100%', padding: '16px', fontSize: 18 }}
                onClick={() => setShowPayment(true)}>
                💳 Collect Payment
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPayment && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">💳 Process Payment</span>
            </div>
            <div className="modal-body">
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <div style={{ fontSize: 36, fontWeight: 800, color: '#F97316' }}>₹{parseFloat(settleOrderDetails?.total || 0).toFixed(2)}</div>
                <div style={{ fontSize: 13, color: '#9CA3AF' }}>Total Amount Due</div>
              </div>

              {paymentSession ? (
                <div style={{ textAlign: 'center' }}>
                   <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Scan to Pay</div>
                   <div style={{ padding: 16, border: '2px dashed #CBD5E1', borderRadius: 8, marginBottom: 16, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                     <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(paymentSession.payment_link)}`} alt="QR Code" style={{ marginBottom: '10px', width: '150px', height: '150px' }} />
                     <a href={paymentSession.payment_link} target="_blank" rel="noreferrer" style={{ color: '#2563EB', fontWeight: 600, textDecoration: 'underline' }}>
                       Open Payment Link
                     </a>
                     <p style={{ fontSize: 12, color: '#6B7280', marginTop: 8 }}>Order ID: {paymentSession.order_id}</p>
                   </div>
                </div>
              ) : (
                <div className="payment-modes">
                  {[
                    { mode: 'cash', icon: '💵', label: 'Cash' },
                    { mode: 'card', icon: '💳', label: 'Card' },
                    { mode: 'upi', icon: '📱', label: 'UPI' },
                  ].map(p => (
                    <div key={p.mode} className={`payment-mode-btn ${paymentMode === p.mode ? 'active' : ''}`}
                      onClick={() => setPaymentMode(p.mode)}>
                      <span className="payment-mode-icon">{p.icon}</span>
                      <span>{p.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {paymentSession ? (
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setPaymentSession(null)}>Cancel</button>
                <button className="btn btn-success btn-lg" onClick={verifyPayment} disabled={verifyingPayment}>
                  {verifyingPayment ? 'Verifying...' : '✅ Verify Payment Status'}
                </button>
              </div>
            ) : (
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowPayment(false)}>Cancel</button>
                <button className="btn btn-success btn-lg" onClick={handlePayment}>
                  ✅ {paymentMode === 'cash' ? 'Print & Complete' : 'Generate Payment Link'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Printable Area */}
      {showReceipt && settleOrderDetails && (
        <Receipt 
          order={settleOrderDetails} 
          settings={settings} 
          onClose={() => navigate('/tables')} 
        />
      )}
    </div>
  );
}
