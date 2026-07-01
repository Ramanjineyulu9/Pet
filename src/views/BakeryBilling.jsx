import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import Receipt from '../components/Receipt';

const API = 'http://localhost:5000/api';

export default function BakeryBilling() {
  const { categories, items, cart, dispatch, cartTotal, cgst, sgst, grandTotal, settings } = useApp();
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [discount, setDiscount] = useState(0);
  const [loyaltyPoints, setLoyaltyPoints] = useState(0);
  const [useLoyalty, setUseLoyalty] = useState(false);
  
  const [showPayment, setShowPayment] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [paymentMode, setPaymentMode] = useState('cash');
  const [placing, setPlacing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);

  // New Features
  const [heldBills, setHeldBills] = useState([]);
  const [showHeldBills, setShowHeldBills] = useState(false);
  const [isAdvanceOrder, setIsAdvanceOrder] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState('');

  const barcodeRef = useRef(null);

  // CRM Lookup
  useEffect(() => {
    if (customerPhone.length >= 10) {
      axios.get(`${API}/customers/phone/${customerPhone}`)
        .then(res => {
          if (res.data) {
            if (!customerName) setCustomerName(res.data.name || '');
            setLoyaltyPoints(parseFloat(res.data.loyalty_points) || 0);
          }
        })
        .catch(() => setLoyaltyPoints(0));
    } else {
      setLoyaltyPoints(0);
      setUseLoyalty(false);
    }
  }, [customerPhone]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger if user is typing in a text input (except for specific overrides)
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName) && e.key !== 'F1' && e.key !== 'F2' && e.key !== 'F4' && e.key !== 'F6' && e.key !== 'Escape') {
        return;
      }

      switch(e.key) {
        case 'F1':
          e.preventDefault();
          if (cart.length > 0) {
            setPaymentMode('cash');
            setShowPayment(true);
          }
          break;
        case 'F2':
          e.preventDefault();
          if (cart.length > 0) {
            setPaymentMode('card');
            setShowPayment(true);
          }
          break;
        case 'F4':
          e.preventDefault();
          dispatch({ type: 'CLEAR_CART' });
          break;
        case 'F6':
          e.preventDefault();
          holdBill();
          break;
        case ' ': // Spacebar
          if (e.target.tagName !== 'INPUT' && barcodeRef.current) {
            e.preventDefault();
            barcodeRef.current.focus();
          }
          break;
        case 'Escape':
          if (showPayment) setShowPayment(false);
          if (showHeldBills) setShowHeldBills(false);
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart, showPayment, showHeldBills]);

  useEffect(() => {
    dispatch({ type: 'CLEAR_CART' });
    if (barcodeRef.current) barcodeRef.current.focus();
  }, [dispatch]);

  const filteredItems = items.filter(item => {
    const matchCat = activeCategory === 'all' || item.category_id === parseInt(activeCategory);
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
      (item.shortcode && item.shortcode.toLowerCase().includes(search.toLowerCase()));
    return matchCat && matchSearch;
  });

  const addToCart = (item) => {
    if (!item.is_available) return;
    dispatch({ type: 'ADD_TO_CART', item: { id: item.id, name: item.name, price: parseFloat(item.price), is_veg: item.is_veg } });
    if (barcodeRef.current) barcodeRef.current.focus();
  };

  const handleBarcodeSubmit = (e) => {
    e.preventDefault();
    if (!barcodeInput) return;
    const item = items.find(i => i.shortcode && i.shortcode.toLowerCase() === barcodeInput.toLowerCase());
    if (item) {
      addToCart(item);
    } else {
      // Small visual feedback instead of blocking alert for speed
      console.warn('Item not found for barcode: ' + barcodeInput);
    }
    setBarcodeInput('');
    if (barcodeRef.current) barcodeRef.current.focus();
  };

  const updateQty = (id, qtyStr) => {
    if (qtyStr === '') return;
    const qty = parseFloat(qtyStr);
    if (!isNaN(qty)) {
      dispatch({ type: 'UPDATE_QTY', id, qty });
    }
  };

  // Hold Bill Logic
  const holdBill = () => {
    if (cart.length === 0) return;
    const newBill = {
      id: Date.now(),
      time: new Date().toLocaleTimeString(),
      cart: [...cart],
      customerName,
      customerPhone,
      discount,
      total: discountedTotal
    };
    setHeldBills([...heldBills, newBill]);
    dispatch({ type: 'CLEAR_CART' });
    setCustomerName('');
    setCustomerPhone('');
    setDiscount(0);
    setLoyaltyPoints(0);
    setUseLoyalty(false);
    setIsAdvanceOrder(false);
    if (barcodeRef.current) barcodeRef.current.focus();
  };

  const recallBill = (billId) => {
    const bill = heldBills.find(b => b.id === billId);
    if (!bill) return;
    
    // Restore cart
    dispatch({ type: 'CLEAR_CART' });
    bill.cart.forEach(item => {
       dispatch({ type: 'SET', key: 'cart', value: [...bill.cart] }); // simplified for speed, normally iterate or set directly
    });
    // Properly set cart via direct dispatch to avoid closure issues
    dispatch({ type: 'SET', key: 'cart', value: bill.cart });
    setCustomerName(bill.customerName);
    setCustomerPhone(bill.customerPhone);
    setDiscount(bill.discount);
    
    setHeldBills(heldBills.filter(b => b.id !== billId));
    setShowHeldBills(false);
  };

  const subDiscountTotal = grandTotal - (grandTotal * discount / 100);
  const loyaltyDiscountValue = useLoyalty ? Math.min(loyaltyPoints, subDiscountTotal) : 0;
  const discountedTotal = subDiscountTotal - loyaltyDiscountValue;

  const processPayment = async () => {
    setPlacing(true);
    try {
      const payload = {
        order_type: 'takeaway',
        customer_name: customerName,
        customer_phone: customerPhone,
        items: cart.map(i => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity })),
        payments: [{ mode: paymentMode, amount: discountedTotal }],
        loyalty_discount: loyaltyDiscountValue,
        notes: isAdvanceOrder ? `Advance Order | Delivery: ${deliveryDate}` : '',
        delivery_date: isAdvanceOrder ? deliveryDate : null
      };

      const res = await axios.post(`${API}/orders/quick`, payload);
      const orderData = res.data;
      
      const orderRes = await axios.get(`${API}/orders/${orderData.id}`);
      setCompletedOrder(orderRes.data);
      
      dispatch({ type: 'CLEAR_CART' });
      setCustomerName('');
      setCustomerPhone('');
      setDiscount(0);
      setLoyaltyPoints(0);
      setUseLoyalty(false);
      setIsAdvanceOrder(false);
      setShowPayment(false);
      setShowReceipt(true);
    } catch (err) {
      alert('Checkout error: ' + err.message);
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="main-content" style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Top Bar - High Density */}
      <div style={{ height: '50px', background: '#111827', display: 'flex', alignItems: 'center', padding: '0 20px', color: '#fff', justifyContent: 'space-between', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <span style={{ fontSize: 18, fontWeight: 800, color: '#F97316' }}>🏪 Bakery POS</span>
          <span style={{ fontSize: 12, color: '#9CA3AF' }}>Hotkeys: F1 (Cash) | F2 (Card) | F4 (Clear) | F6 (Hold) | Space (Barcode)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
          <button style={{ background: '#374151', border: 'none', color: '#fff', padding: '6px 12px', borderRadius: 4, fontSize: 12, cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setShowHeldBills(true)}>
            ⏸️ Held Bills ({heldBills.length})
          </button>
          <button style={{ background: 'transparent', border: 'none', color: '#F97316', cursor: 'pointer', fontSize: 14 }} onClick={() => navigate('/bakery-dashboard')}>
            ✕ Exit POS
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr 400px', height: 'calc(100vh - 50px)', background: '#F3F4F6' }}>
        
        {/* COLUMN 1: Dark Sidebar for Categories */}
        <div style={{ background: '#1F2937', borderRight: '1px solid #374151', overflowY: 'auto', padding: '10px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
          <button style={{
            width: '90%', padding: '12px 4px', borderRadius: 8, fontSize: 11, fontWeight: 700, color: activeCategory === 'all' ? '#FFF' : '#9CA3AF',
            background: activeCategory === 'all' ? '#F97316' : 'transparent', border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4
          }} onClick={() => setActiveCategory('all')}>
            <span style={{fontSize: 22}}>🍩</span>
            <span>ALL</span>
          </button>
          {categories.filter(c => c.is_active).map(cat => (
            <button key={cat.id} style={{
              width: '90%', padding: '12px 4px', borderRadius: 8, fontSize: 11, fontWeight: 700, color: activeCategory === cat.id ? '#FFF' : '#9CA3AF',
              background: activeCategory === cat.id ? '#F97316' : 'transparent', border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4
            }} onClick={() => setActiveCategory(cat.id)}>
              <span style={{fontSize: 22}}>🏷️</span>
              <span style={{textAlign: 'center', lineHeight: 1.1}}>{cat.name.toUpperCase()}</span>
            </button>
          ))}
        </div>

        {/* COLUMN 2: Main Items Grid */}
        <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 12, overflow: 'hidden' }}>
          {/* Top Search Bar */}
          <div style={{ display: 'flex', gap: 10 }}>
            <form onSubmit={handleBarcodeSubmit} style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', background: '#FFF', border: '2px solid #3B82F6', borderRadius: 6, padding: '0 12px', height: 44 }}>
                <span style={{ fontSize: 18, marginRight: 8 }}>📟</span>
                <input 
                  ref={barcodeRef}
                  placeholder="Scan Barcode (Spacebar to focus)..." 
                  value={barcodeInput} 
                  onChange={e => setBarcodeInput(e.target.value)} 
                  autoFocus
                  style={{ flex: 1, border: 'none', outline: 'none', fontSize: 15, fontWeight: 600, background: 'transparent' }}
                />
              </div>
            </form>
            <div style={{ display: 'flex', alignItems: 'center', background: '#FFF', border: '1px solid #D1D5DB', borderRadius: 6, padding: '0 12px', height: 44, flex: 1 }}>
              <span style={{ fontSize: 16, marginRight: 8 }}>🔍</span>
              <input placeholder="Search name or shortcode..." value={search} onChange={e => setSearch(e.target.value)} 
                style={{ flex: 1, border: 'none', outline: 'none', fontSize: 14, background: 'transparent' }} />
              {search && <button onClick={() => setSearch('')} style={{ background:'none', border: 'none', color:'#9CA3AF', fontSize:18, cursor: 'pointer' }}>×</button>}
            </div>
          </div>

          {/* Items Grid (High Density) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 8, overflowY: 'auto', paddingRight: 4, paddingBottom: 20 }}>
            {filteredItems.map(item => (
              <div key={item.id} style={{
                background: '#FFF', borderRadius: 6, padding: '10px 8px', border: '1px solid #E5E7EB', cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', position: 'relative',
                opacity: item.is_available ? 1 : 0.4, userSelect: 'none'
              }} onClick={() => addToCart(item)}
                 onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.97)'; e.currentTarget.style.borderColor = '#F97316'; }}
                 onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.borderColor = '#E5E7EB'; }}
                 onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.borderColor = '#E5E7EB'; }}
              >
                <div style={{ position: 'absolute', top: 4, left: 4, fontSize: 10, fontWeight: 800, color: '#6B7280', background: '#F3F4F6', padding: '2px 4px', borderRadius: 4 }}>
                  {item.shortcode || '-'}
                </div>
                <div className={`veg-badge ${item.is_veg ? 'veg' : 'non-veg'}`} style={{ position: 'absolute', top: 6, right: 6, width: 12, height: 12 }} />
                
                <div style={{ width: 44, height: 44, background: '#FFF7ED', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, marginTop: 10, marginBottom: 6 }}>
                  {item.category_id === 101 ? '🎂' : item.category_id === 102 ? '🍰' : item.category_id === 103 ? '🥖' : item.category_id === 104 ? '🍪' : '🥟'}
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#111827', lineHeight: 1.2, height: 28, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.name}
                </div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#F97316', marginTop: 4 }}>
                  ₹{parseFloat(item.price).toFixed(0)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: Cart Panel */}
        <div style={{ background: '#FFF', borderLeft: '1px solid #D1D5DB', display: 'flex', flexDirection: 'column', boxShadow: '-4px 0 15px rgba(0,0,0,0.03)', zIndex: 10 }}>
          {/* Customer & Advance Order Section */}
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #E5E7EB', background: '#FAFAFA' }}>
            <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
              <input style={{ flex: 1, padding: '8px 10px', fontSize: 12, border: '1px solid #D1D5DB', borderRadius: 4 }} placeholder="Phone Number" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} />
              <input style={{ flex: 1, padding: '8px 10px', fontSize: 12, border: '1px solid #D1D5DB', borderRadius: 4 }} placeholder="Customer Name" value={customerName} onChange={e => setCustomerName(e.target.value)} />
            </div>
            
            {loyaltyPoints > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#FEF3C7', padding: '6px 10px', borderRadius: 4, marginBottom: 8, border: '1px solid #FDE68A' }}>
                <span style={{ fontSize: 16 }}>⭐</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#92400E', flex: 1 }}>{loyaltyPoints.toFixed(0)} Points Available (₹{loyaltyPoints.toFixed(0)} off)</span>
                <label style={{ fontSize: 11, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, color: '#92400E' }}>
                  <input type="checkbox" checked={useLoyalty} onChange={e => setUseLoyalty(e.target.checked)} /> Redeem
                </label>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#4B5563', display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                <input type="checkbox" checked={isAdvanceOrder} onChange={e => setIsAdvanceOrder(e.target.checked)} /> Advance / Custom Order
              </label>
              {isAdvanceOrder && (
                <input type="date" style={{ padding: '4px 8px', fontSize: 11, border: '1px solid #D1D5DB', borderRadius: 4, marginLeft: 'auto' }} value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} />
              )}
            </div>
          </div>

          {/* Cart Header */}
          <div style={{ padding: '10px 16px', background: '#111827', color: '#FFF', fontSize: 13, fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
            <span>ITEM</span>
            <span style={{ width: 90, textAlign: 'center' }}>QTY</span>
            <span style={{ width: 60, textAlign: 'right' }}>TOTAL</span>
          </div>

          {/* Cart Items (Compact) */}
          <div style={{ flex: 1, overflowY: 'auto', background: '#FFF' }}>
            {cart.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#9CA3AF' }}>
                <div style={{ fontSize: 40, marginBottom: 10, opacity: 0.5 }}>🛒</div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>Cart is empty</div>
              </div>
            ) : cart.map((item, idx) => (
              <div key={item.id} style={{ display: 'flex', padding: '8px 12px', borderBottom: '1px dashed #E5E7EB', alignItems: 'center' }}>
                <div style={{ width: 20, fontSize: 11, color: '#9CA3AF', fontWeight: 600 }}>{idx + 1}.</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>{item.name}</div>
                  <div style={{ fontSize: 11, color: '#6B7280' }}>₹{parseFloat(item.price).toFixed(2)}</div>
                </div>
                <div style={{ width: 100, display: 'flex', alignItems: 'center', background: '#F3F4F6', borderRadius: 4, padding: '2px', border: '1px solid #D1D5DB' }}>
                  <button style={{ width: 24, height: 24, background: '#FFF', border: '1px solid #D1D5DB', borderRadius: 3, cursor: 'pointer', fontWeight: 800 }} onClick={() => updateQty(item.id, Math.max(0, item.quantity - 1))}>-</button>
                  <input type="number" step="0.001" min="0" style={{ flex: 1, width: 0, textAlign: 'center', border: 'none', background: 'transparent', fontSize: 13, fontWeight: 700, outline: 'none' }} value={item.quantity} onChange={(e) => updateQty(item.id, e.target.value)} />
                  <button style={{ width: 24, height: 24, background: '#FFF', border: '1px solid #D1D5DB', borderRadius: 3, cursor: 'pointer', fontWeight: 800 }} onClick={() => updateQty(item.id, item.quantity + 1)}>+</button>
                </div>
                <div style={{ width: 70, textAlign: 'right', fontSize: 14, fontWeight: 700, color: '#111827' }}>
                  ₹{(item.price * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          {/* Cart Footer / Checkout Zone */}
          <div style={{ background: '#FAFAFA', borderTop: '1px solid #D1D5DB', padding: '12px 16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 13, color: '#4B5563' }}>
              <span>Subtotal:</span><span>₹{cartTotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12, color: '#6B7280' }}>
              <span>Taxes (5%):</span><span>₹{(cgst + sgst).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 13, color: '#4B5563', alignItems: 'center' }}>
              <span>Discount (%):</span>
              <input type="number" style={{ width: 60, padding: '2px 4px', textAlign: 'right', border: '1px solid #D1D5DB', borderRadius: 3, fontSize: 13 }} placeholder="0" value={discount} onChange={e => setDiscount(Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)))} />
            </div>
            
            {useLoyalty && loyaltyDiscountValue > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 13, color: '#D97706', fontWeight: 700 }}>
                <span>Loyalty Redeemed:</span><span>-₹{loyaltyDiscountValue.toFixed(2)}</span>
              </div>
            )}
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, fontSize: 20, fontWeight: 800, color: '#F97316', padding: '8px 0', borderTop: '2px dashed #D1D5DB' }}>
              <span>TOTAL</span><span>₹{discountedTotal.toFixed(2)}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
              <button style={{ background: '#22C55E', color: '#FFF', border: 'none', padding: '12px 0', borderRadius: 6, fontSize: 14, fontWeight: 800, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1.2 }} onClick={() => { setPaymentMode('cash'); setShowPayment(true); }} disabled={cart.length === 0}>
                <span>💵 CASH (F1)</span>
              </button>
              <button style={{ background: '#3B82F6', color: '#FFF', border: 'none', padding: '12px 0', borderRadius: 6, fontSize: 14, fontWeight: 800, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1.2 }} onClick={() => { setPaymentMode('card'); setShowPayment(true); }} disabled={cart.length === 0}>
                <span>💳 CARD/UPI (F2)</span>
              </button>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button style={{ background: '#F3F4F6', color: '#4B5563', border: '1px solid #D1D5DB', padding: '8px 0', borderRadius: 4, fontSize: 12, fontWeight: 700, cursor: 'pointer' }} onClick={holdBill} disabled={cart.length === 0}>
                ⏸️ Hold (F6)
              </button>
              <button style={{ background: '#FEE2E2', color: '#DC2626', border: '1px solid #FCA5A5', padding: '8px 0', borderRadius: 4, fontSize: 12, fontWeight: 700, cursor: 'pointer' }} onClick={() => dispatch({ type: 'CLEAR_CART' })} disabled={cart.length === 0}>
                🗑️ Clear (F4)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Held Bills Modal */}
      {showHeldBills && (
        <div className="modal-overlay" onClick={() => setShowHeldBills(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <span className="modal-title">⏸️ Held Bills</span>
              <button className="modal-close" onClick={() => setShowHeldBills(false)}>✕</button>
            </div>
            <div className="modal-body" style={{ maxHeight: 400, overflowY: 'auto' }}>
              {heldBills.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 40, color: '#9CA3AF' }}>No held bills currently.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {heldBills.map(bill => (
                    <div key={bill.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 16, border: '1px solid #E5E7EB', borderRadius: 8, background: '#FAFAFA' }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15, color: '#111827' }}>Time: {bill.time}</div>
                        <div style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>
                          {bill.cart.length} items | {bill.customerName ? `Customer: ${bill.customerName}` : 'No Name'} | ₹{bill.total.toFixed(2)}
                        </div>
                      </div>
                      <button className="btn btn-primary" onClick={() => recallBill(bill.id)}>Recall Bill</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPayment && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <span className="modal-title">Complete Checkout</span>
            </div>
            <div className="modal-body">
              <div style={{ textAlign: 'center', marginBottom: 20 }}>
                <div style={{ fontSize: 14, color: '#6B7280', fontWeight: 600, textTransform: 'uppercase' }}>Amount to Collect</div>
                <div style={{ fontSize: 48, fontWeight: 800, color: '#22C55E' }}>₹{discountedTotal.toFixed(2)}</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                {[{ mode: 'cash', icon: '💵', label: 'Cash' }, { mode: 'card', icon: '💳', label: 'Card' }, { mode: 'upi', icon: '📱', label: 'UPI' }].map(p => (
                  <button key={p.mode} style={{
                    padding: '16px 0', border: paymentMode === p.mode ? '2px solid #3B82F6' : '1px solid #D1D5DB', borderRadius: 8,
                    background: paymentMode === p.mode ? '#EFF6FF' : '#FFF', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8
                  }} onClick={() => setPaymentMode(p.mode)}>
                    <span style={{ fontSize: 24 }}>{p.icon}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: paymentMode === p.mode ? '#1D4ED8' : '#4B5563' }}>{p.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="modal-footer" style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-secondary" style={{ flex: 1, padding: 14, fontSize: 15 }} onClick={() => setShowPayment(false)}>Cancel (Esc)</button>
              <button className="btn btn-success" style={{ flex: 1.5, padding: 14, fontSize: 15, fontWeight: 800 }} onClick={processPayment} disabled={placing}>
                {placing ? '⏳...' : '✅ Confirm & Print'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Area */}
      {showReceipt && completedOrder && (
        <Receipt 
          order={completedOrder} 
          settings={settings} 
          onClose={() => {
            setShowReceipt(false);
            setCompletedOrder(null);
            if (barcodeRef.current) barcodeRef.current.focus();
          }} 
        />
      )}
    </div>
  );
}
