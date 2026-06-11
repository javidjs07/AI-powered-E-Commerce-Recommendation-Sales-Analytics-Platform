import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../utils/api';

const STATUS_STYLES = {
  pending:   { bg: '#fef3c7', color: '#92400e', label: '⏳ Pending' },
  confirmed: { bg: '#dbeafe', color: '#1e40af', label: '✅ Confirmed' },
  shipped:   { bg: '#ede9fe', color: '#5b21b6', label: '🚚 Shipped' },
  delivered: { bg: '#d1fae5', color: '#065f46', label: '🎉 Delivered' },
  cancelled: { bg: '#fee2e2', color: '#991b1b', label: '❌ Cancelled' },
};

export function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/orders').then(r => setOrders(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={s.loading}><div style={s.spinner} /></div>;

  if (orders.length === 0) return (
    <div style={s.empty}>
      <div style={{ fontSize: 56 }}>📦</div>
      <h2>No orders yet</h2>
      <p style={{ color: '#64748b' }}>Your orders will appear here once you place one.</p>
      <Link to="/products" style={s.shopBtn}>Start Shopping</Link>
    </div>
  );

  return (
    <div style={s.page}>
      <h1 style={s.title}>My Orders</h1>
      <div style={s.list}>
        {orders.map(order => {
          const st = STATUS_STYLES[order.status] || STATUS_STYLES.pending;
          return (
            <Link key={order.id} to={`/orders/${order.id}`} style={s.card}>
              <div style={s.cardTop}>
                <div>
                  <div style={s.orderId}>Order #{order.id}</div>
                  <div style={s.orderDate}>{new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                </div>
                <span style={{ ...s.statusBadge, background: st.bg, color: st.color }}>{st.label}</span>
              </div>
              <div style={s.cardItems}>
                {order.items.slice(0, 3).map(i => (
                  <img key={i.id} src={i.product.image_url} alt={i.product.name} style={s.itemThumb}
                    onError={e => { e.target.src = 'https://via.placeholder.com/44'; }} />
                ))}
                {order.items.length > 3 && <div style={s.moreItems}>+{order.items.length - 3}</div>}
              </div>
              <div style={s.cardBottom}>
                <span style={s.itemCount}>{order.items.length} {order.items.length === 1 ? 'item' : 'items'}</span>
                <span style={s.orderTotal}>₹{order.total_amount.toLocaleString()}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/api/orders/${id}`).then(r => setOrder(r.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={s.loading}><div style={s.spinner} /></div>;
  if (!order) return <div style={s.empty}><h2>Order not found</h2><Link to="/orders" style={s.shopBtn}>My Orders</Link></div>;

  const st = STATUS_STYLES[order.status] || STATUS_STYLES.pending;

  return (
    <div style={s.page}>
      <div style={s.detailHeader}>
        <div>
          <Link to="/orders" style={s.backLink}>← My Orders</Link>
          <h1 style={s.title}>Order #{order.id}</h1>
          <div style={s.orderDate}>{new Date(order.created_at).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
        </div>
        <span style={{ ...s.statusBadge, background: st.bg, color: st.color, fontSize: 15, padding: '8px 18px' }}>{st.label}</span>
      </div>

      <div style={s.detailGrid}>
        <div style={s.itemsBox}>
          <h2 style={s.boxTitle}>Items Ordered</h2>
          {order.items.map(item => (
            <div key={item.id} style={s.detailItem}>
              <img src={item.product.image_url} alt={item.product.name} style={s.detailImg}
                onError={e => { e.target.src = 'https://via.placeholder.com/64'; }} />
              <div style={s.detailInfo}>
                <Link to={`/products/${item.product.id}`} style={s.detailName}>{item.product.name}</Link>
                <div style={s.detailMeta}>Qty: {item.quantity} × ₹{item.unit_price.toLocaleString()}</div>
              </div>
              <div style={s.detailSubtotal}>₹{(item.quantity * item.unit_price).toLocaleString()}</div>
            </div>
          ))}
        </div>

        <div style={s.sideCol}>
          <div style={s.summaryBox}>
            <h2 style={s.boxTitle}>Order Summary</h2>
            <div style={s.summaryRow}><span>Subtotal</span><span>₹{order.total_amount.toLocaleString()}</span></div>
            <div style={s.summaryRow}><span>Shipping</span><span style={{ color: '#22c55e' }}>Free</span></div>
            <div style={{ ...s.summaryRow, fontWeight: 700, fontSize: 17, borderTop: '1px solid #e2e8f0', paddingTop: 10, marginTop: 4 }}>
              <span>Total</span><span>₹{order.total_amount.toLocaleString()}</span>
            </div>
          </div>
          <div style={s.addressBox}>
            <h2 style={s.boxTitle}>Shipping Address</h2>
            <p style={s.addressText}>{order.shipping_address}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { maxWidth: 900, margin: '0 auto', padding: '30px 20px' },
  title: { fontSize: 24, fontWeight: 700, color: '#1e293b', marginBottom: 6, marginTop: 4 },
  loading: { display: 'flex', justifyContent: 'center', padding: 80 },
  spinner: { width: 40, height: 40, border: '3px solid #e2e8f0', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin .8s linear infinite' },
  empty: { textAlign: 'center', padding: '80px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 },
  shopBtn: { background: '#6366f1', color: '#fff', padding: '12px 28px', borderRadius: 10, textDecoration: 'none', fontWeight: 700, fontSize: 15 },
  list: { display: 'flex', flexDirection: 'column', gap: 14 },
  card: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: '18px 20px', textDecoration: 'none', color: 'inherit', display: 'block', transition: 'box-shadow .15s' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  orderId: { fontSize: 15, fontWeight: 700, color: '#1e293b' },
  orderDate: { fontSize: 12, color: '#94a3b8', marginTop: 3 },
  statusBadge: { fontSize: 12, fontWeight: 700, padding: '4px 10px', borderRadius: 20 },
  cardItems: { display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' },
  itemThumb: { width: 44, height: 44, borderRadius: 8, objectFit: 'cover', border: '1px solid #e2e8f0' },
  moreItems: { width: 44, height: 44, borderRadius: 8, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#64748b', fontWeight: 600 },
  cardBottom: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: 12 },
  itemCount: { fontSize: 13, color: '#64748b' },
  orderTotal: { fontSize: 17, fontWeight: 700, color: '#1e293b' },
  detailHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 },
  backLink: { fontSize: 13, color: '#6366f1', textDecoration: 'none', display: 'block', marginBottom: 6 },
  detailGrid: { display: 'grid', gridTemplateColumns: '1fr 280px', gap: 24, alignItems: 'flex-start' },
  itemsBox: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: '20px 24px' },
  boxTitle: { fontSize: 16, fontWeight: 700, marginBottom: 16, color: '#1e293b' },
  detailItem: { display: 'flex', gap: 14, alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f1f5f9' },
  detailImg: { width: 64, height: 64, objectFit: 'cover', borderRadius: 8, flexShrink: 0 },
  detailInfo: { flex: 1 },
  detailName: { fontSize: 14, fontWeight: 600, color: '#1e293b', textDecoration: 'none', display: 'block' },
  detailMeta: { fontSize: 13, color: '#64748b', marginTop: 4 },
  detailSubtotal: { fontSize: 15, fontWeight: 700, color: '#1e293b', flexShrink: 0 },
  sideCol: { display: 'flex', flexDirection: 'column', gap: 14 },
  summaryBox: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: '20px' },
  summaryRow: { display: 'flex', justifyContent: 'space-between', fontSize: 14, color: '#475569', marginBottom: 10 },
  addressBox: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: '20px' },
  addressText: { fontSize: 14, color: '#475569', lineHeight: 1.6 },
};
