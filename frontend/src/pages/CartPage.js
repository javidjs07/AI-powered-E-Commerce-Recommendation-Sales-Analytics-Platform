import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, total, clearCart } = useCart();
  const [address, setAddress] = useState('');
  const [placing, setPlacing] = useState(false);
  const navigate = useNavigate();

  const handleOrder = async () => {
    if (!address.trim()) { toast.error('Please enter a shipping address'); return; }
    setPlacing(true);
    try {
      const res = await api.post('/api/orders', { shipping_address: address });
      await clearCart();
      toast.success('Order placed successfully! 🎉');
      navigate(`/orders/${res.data.id}`);
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Order failed');
    } finally { setPlacing(false); }
  };

  if (items.length === 0) return (
    <div style={s.empty}>
      <div style={{ fontSize: 64 }}>🛒</div>
      <h2>Your cart is empty</h2>
      <p style={{ color: '#64748b' }}>Add some products to get started</p>
      <Link to="/products" style={s.shopBtn}>Shop Now</Link>
    </div>
  );

  return (
    <div style={s.page}>
      <h1 style={s.title}>Shopping Cart ({items.length} {items.length === 1 ? 'item' : 'items'})</h1>
      <div style={s.layout}>
        {/* Items */}
        <div style={s.itemsCol}>
          {items.map(item => (
            <div key={item.id} style={s.card}>
              <img src={item.product.image_url} alt={item.product.name} style={s.img}
                onError={e => { e.target.src = 'https://via.placeholder.com/80x80'; }} />
              <div style={s.info}>
                <Link to={`/products/${item.product.id}`} style={s.name}>{item.product.name}</Link>
                <div style={s.cat}>{item.product.category?.name}</div>
                <div style={s.price}>₹{item.product.price.toLocaleString()}</div>
              </div>
              <div style={s.controls}>
                <div style={s.qtyRow}>
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)} style={s.qBtn}>−</button>
                  <span style={s.qty}>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)} style={s.qBtn}>+</button>
                </div>
                <div style={s.subtotal}>₹{(item.product.price * item.quantity).toLocaleString()}</div>
                <button onClick={() => removeFromCart(item.id)} style={s.removeBtn}>🗑️</button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div style={s.summary}>
          <h2 style={s.summaryTitle}>Order Summary</h2>
          <div style={s.summaryRow}><span>Subtotal</span><span>₹{total.toLocaleString()}</span></div>
          <div style={s.summaryRow}><span>Shipping</span><span style={{ color: '#22c55e' }}>Free</span></div>
          <div style={{ ...s.summaryRow, ...s.totalRow }}><span>Total</span><span>₹{total.toLocaleString()}</span></div>

          <div style={s.addressBox}>
            <label style={s.label}>Shipping Address *</label>
            <textarea value={address} onChange={e => setAddress(e.target.value)}
              placeholder="Enter your full shipping address…" style={s.textarea} rows={3} />
          </div>

          <button onClick={handleOrder} disabled={placing} style={s.orderBtn}>
            {placing ? 'Placing Order…' : 'Place Order →'}
          </button>
          <Link to="/products" style={s.continueBtn}>← Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { maxWidth: 1100, margin: '0 auto', padding: '30px 20px' },
  title: { fontSize: 24, fontWeight: 700, color: '#1e293b', marginBottom: 24 },
  layout: { display: 'grid', gridTemplateColumns: '1fr 320px', gap: 28, alignItems: 'flex-start' },
  itemsCol: { display: 'flex', flexDirection: 'column', gap: 12 },
  card: { display: 'flex', alignItems: 'center', gap: 16, background: '#fff', borderRadius: 12, padding: '16px', border: '1px solid #e2e8f0' },
  img: { width: 80, height: 80, objectFit: 'cover', borderRadius: 8, flexShrink: 0 },
  info: { flex: 1, minWidth: 0 },
  name: { display: 'block', fontSize: 15, fontWeight: 600, color: '#1e293b', textDecoration: 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  cat: { fontSize: 12, color: '#94a3b8', marginTop: 3 },
  price: { fontSize: 15, fontWeight: 700, color: '#6366f1', marginTop: 6 },
  controls: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 },
  qtyRow: { display: 'flex', alignItems: 'center', gap: 0, border: '1px solid #e2e8f0', borderRadius: 6, overflow: 'hidden' },
  qBtn: { width: 30, height: 30, background: '#f8fafc', border: 'none', fontSize: 16, cursor: 'pointer' },
  qty: { padding: '0 10px', fontSize: 14, fontWeight: 600 },
  subtotal: { fontSize: 15, fontWeight: 700, color: '#1e293b' },
  removeBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 },
  summary: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 24, position: 'sticky', top: 80 },
  summaryTitle: { fontSize: 18, fontWeight: 700, marginBottom: 16 },
  summaryRow: { display: 'flex', justifyContent: 'space-between', fontSize: 14, color: '#475569', marginBottom: 10 },
  totalRow: { fontWeight: 700, fontSize: 18, color: '#1e293b', borderTop: '1px solid #e2e8f0', paddingTop: 12, marginTop: 4 },
  addressBox: { marginTop: 16, marginBottom: 16 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 },
  textarea: { width: '100%', padding: '9px 12px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 13, resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box', outline: 'none' },
  orderBtn: { width: '100%', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 10, padding: '14px', fontSize: 15, fontWeight: 700, cursor: 'pointer', marginBottom: 10 },
  continueBtn: { display: 'block', textAlign: 'center', fontSize: 14, color: '#6366f1', textDecoration: 'none' },
  empty: { textAlign: 'center', padding: '80px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 },
  shopBtn: { background: '#6366f1', color: '#fff', padding: '12px 28px', borderRadius: 10, textDecoration: 'none', fontWeight: 700, fontSize: 15 },
};
