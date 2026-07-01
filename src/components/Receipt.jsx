import React, { useEffect, useState } from 'react';

export default function Receipt({ order, settings, onClose }) {
  const [isPrinting, setIsPrinting] = useState(false);

  useEffect(() => {
    // Slight delay to ensure DOM is fully rendered for the print view
    const timer = setTimeout(() => {
      setIsPrinting(true);
      window.print();
    }, 500);

    // After printing completes or is cancelled, we don't automatically close 
    // because window.print() is blocking. We can let the user click "Done".
    
    return () => clearTimeout(timer);
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="modal-overlay" style={{ background: 'rgba(0,0,0,0.8)' }}>
      {/* 
        This is the actual element that will be printed! 
        It is styled by @media print in index.css 
      */}
      <div className="receipt-print-zone" style={{ background: '#fff', padding: 20 }}>
        <div className="receipt-title">{settings?.restaurant_name || 'Restaurant Name'}</div>
        <div className="receipt-center" style={{ fontSize: 11, marginBottom: 10 }}>{settings?.address || ''}</div>
        <div className="receipt-center" style={{ fontSize: 11 }}>Phone: {settings?.phone || ''}</div>
        <div className="receipt-center" style={{ fontSize: 11 }}>GST: {settings?.gst_number || ''}</div>
        
        <div className="receipt-divider" />
        
        <div className="receipt-row">
          <span>Bill No: {order.order_number}</span>
          <span>{formatDate(order.created_at || Date.now())}</span>
        </div>
        <div className="receipt-row">
          <span>Type: {order.order_type}</span>
          {order.table_number && <span>Table: {order.table_number}</span>}
        </div>
        
        <div className="receipt-divider" />
        
        <div className="receipt-th">
          <span style={{ width: '50%' }}>Item</span>
          <span style={{ width: '15%', textAlign: 'center' }}>Qty</span>
          <span style={{ width: '35%', textAlign: 'right' }}>Amount</span>
        </div>

        {(order.items || []).map((item, idx) => (
          <div key={idx} className="receipt-row" style={{ alignItems: 'flex-start' }}>
            <span style={{ width: '50%', paddingRight: 4 }}>{item.item_name || item.name}</span>
            <span style={{ width: '15%', textAlign: 'center' }}>{item.quantity}</span>
            <span style={{ width: '35%', textAlign: 'right' }}>{(parseFloat(item.item_price || item.price) * item.quantity).toFixed(2)}</span>
          </div>
        ))}
        
        <div className="receipt-divider" />
        
        <div className="receipt-row">
          <span>Subtotal</span>
          <span>{parseFloat(order.subtotal || 0).toFixed(2)}</span>
        </div>
        <div className="receipt-row">
          <span>CGST (2.5%)</span>
          <span>{parseFloat(order.cgst || 0).toFixed(2)}</span>
        </div>
        <div className="receipt-row">
          <span>SGST (2.5%)</span>
          <span>{parseFloat(order.sgst || 0).toFixed(2)}</span>
        </div>
        
        <div className="receipt-divider" />
        
        <div className="receipt-row" style={{ fontSize: 16, fontWeight: 'bold' }}>
          <span>GRAND TOTAL</span>
          <span>₹{parseFloat(order.total || 0).toFixed(2)}</span>
        </div>
        
        <div className="receipt-divider" />
        <div className="receipt-center" style={{ fontSize: 11 }}>Thank you for visiting!</div>
      </div>

      {/* Screen UI overlaid on top to allow user to close out after printing */}
      <div style={{
          position: 'absolute', bottom: 40, left: '50%', transform: 'translateX(-50%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10
        }}
        className="hide-on-print" // Though body * is hidden, inline styles might conflict, ensure it's outside print zone
      >
        <div style={{ color: '#fff', fontSize: 18, fontWeight: 600 }}>
          {isPrinting ? 'Printing Receipt...' : 'Preparing Receipt...'}
        </div>
        <button 
          onClick={onClose}
          style={{ padding: '12px 24px', fontSize: 16, fontWeight: 600, background: '#F97316', color: '#fff', borderRadius: 8, cursor: 'pointer', border: 'none' }}>
          Done / Return to Tables
        </button>
      </div>
    </div>
  );
}
