import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({ products: 0, orders: 0, users: 0 });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', price: '', original_price: '', stock: '', image_url: '', category_id: '', is_featured: false });

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return; }
    const load = async () => {
      const [pRes, cRes] = await Promise.all([
        api.get('/api/products?limit=100'),
        api.get('/api/products/categories'),
      ]);
      setProducts(pRes.data);
      setCategories(cRes.data);
      setStats({ products: pRes.data.length, orders: '—', users: '—' });
      setLoading(false);
    };
    load();
  }, [user, navigate]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/products', {
        ...form,
        price: parseFloat(form.price),
        original_price: form.original_price ? parseFloat(form.original_price) : null,
        stock: parseInt(form.stock),
        category_id: form.category_id ? parseInt(form.category_id) : null,
      });
      toast.success('Product created!');
      setShowForm(false);
      setForm({ name: '', description: '', price: '', original_price: '', stock: '', image_url: '', category_id: '', is_featured: false });
      const res = await api.get('/api/products?limit=100');
      setProducts(res.data);
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Failed to create product');
    }
  };

  if (loading) return <div style={s.loading}><div style={s.spinner} /></div>;

  return (
    <div style={s.page}>
      <div style={s.topBar}>
        <div>
          <h1 style={s.title}>Admin Panel</h1>
          <p style={s.sub}>Manage your store</p>
        </div>
        <button onClick={() => setShowForm(v => !v)} style={s.addBtn}>
          {showForm ? '✕ Cancel' : '+ Add Product'}
        </button>
      </div>

      {/* Stats */}
      <div style={s.statsRow}>
        {[
          { label: 'Total Products', value: stats.products, icon: '📦', color: '#ede9fe', tc: '#5b21b6' },
          { label: 'Categories', value: categories.length, icon: '🏷️', color: '#d1fae5', tc: '#065f46' },
          { label: 'Featured', value: products.filter(p => p.is_featured).length, icon: '⭐', color: '#fef3c7', tc: '#92400e' },
          { label: 'Low Stock', value: products.filter(p => p.stock < 10).length, icon: '⚠️', color: '#fee2e2', tc: '#991b1b' },
        ].map(stat => (
          <div key={stat.label} style={{ ...s.statCard, background: stat.color }}>
            <div style={s.statIcon}>{stat.icon}</div>
            <div style={{ ...s.statNum, color: stat.tc }}>{stat.value}</div>
            <div style={s.statLabel}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Add Product Form */}
      {showForm && (
        <div style={s.formCard}>
          <h2 style={s.formTitle}>New Product</h2>
          <form onSubmit={handleCreate} style={s.form}>
            <div style={s.formGrid}>
              <div style={s.field}>
                <label style={s.label}>Name *</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  style={s.input} required placeholder="Product name" />
              </div>
              <div style={s.field}>
                <label style={s.label}>Category</label>
                <select value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))} style={s.input}>
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div style={s.field}>
                <label style={s.label}>Price (₹) *</label>
                <input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                  style={s.input} required placeholder="999" />
              </div>
              <div style={s.field}>
                <label style={s.label}>Original Price (₹)</label>
                <input type="number" value={form.original_price} onChange={e => setForm(f => ({ ...f, original_price: e.target.value }))}
                  style={s.input} placeholder="1299" />
              </div>
              <div style={s.field}>
                <label style={s.label}>Stock *</label>
                <input type="number" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))}
                  style={s.input} required placeholder="100" />
              </div>
              <div style={s.field}>
                <label style={s.label}>Image URL</label>
                <input value={form.image_url} onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))}
                  style={s.input} placeholder="https://..." />
              </div>
            </div>
            <div style={s.field}>
              <label style={s.label}>Description</label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                style={s.textarea} rows={2} placeholder="Product description…" />
            </div>
            <label style={s.checkRow}>
              <input type="checkbox" checked={form.is_featured} onChange={e => setForm(f => ({ ...f, is_featured: e.target.checked }))} />
              <span>Mark as Featured</span>
            </label>
            <button type="submit" style={s.submitBtn}>Create Product</button>
          </form>
        </div>
      )}

      {/* Products Table */}
      <div style={s.tableCard}>
        <h2 style={s.formTitle}>All Products ({products.length})</h2>
        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                <th style={s.th}>Product</th>
                <th style={s.th}>Category</th>
                <th style={s.th}>Price</th>
                <th style={s.th}>Stock</th>
                <th style={s.th}>Rating</th>
                <th style={s.th}>Featured</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} style={s.tr}>
                  <td style={s.td}>
                    <div style={s.pCell}>
                      <img src={p.image_url} alt={p.name} style={s.pImg}
                        onError={e => { e.target.src = 'https://via.placeholder.com/36'; }} />
                      <div>
                        <div style={s.pName}>{p.name}</div>
                        <div style={s.pId}>#{p.id}</div>
                      </div>
                    </div>
                  </td>
                  <td style={s.td}><span style={s.catBadge}>{p.category?.name || '—'}</span></td>
                  <td style={s.td}>
                    <div style={{ fontWeight: 600 }}>₹{p.price.toLocaleString()}</div>
                    {p.original_price && <div style={{ fontSize: 11, color: '#94a3b8', textDecoration: 'line-through' }}>₹{p.original_price.toLocaleString()}</div>}
                  </td>
                  <td style={s.td}>
                    <span style={{ ...s.stockBadge, background: p.stock < 10 ? '#fee2e2' : '#d1fae5', color: p.stock < 10 ? '#991b1b' : '#065f46' }}>
                      {p.stock}
                    </span>
                  </td>
                  <td style={s.td}>⭐ {p.rating_avg.toFixed(1)} ({p.rating_count})</td>
                  <td style={s.td}>{p.is_featured ? '✅' : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { maxWidth: 1200, margin: '0 auto', padding: '28px 20px', display: 'flex', flexDirection: 'column', gap: 24 },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 800, color: '#1e293b' },
  sub: { fontSize: 14, color: '#64748b', marginTop: 3 },
  addBtn: { background: '#6366f1', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', fontSize: 14, fontWeight: 700, cursor: 'pointer' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 },
  statCard: { borderRadius: 14, padding: '20px', display: 'flex', flexDirection: 'column', gap: 4 },
  statIcon: { fontSize: 24, marginBottom: 4 },
  statNum: { fontSize: 26, fontWeight: 800 },
  statLabel: { fontSize: 13, color: '#64748b' },
  formCard: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: '24px' },
  formTitle: { fontSize: 17, fontWeight: 700, color: '#1e293b', marginBottom: 18 },
  form: { display: 'flex', flexDirection: 'column', gap: 14 },
  formGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 },
  field: { display: 'flex', flexDirection: 'column', gap: 5 },
  label: { fontSize: 12, fontWeight: 600, color: '#374151', textTransform: 'uppercase', letterSpacing: '.04em' },
  input: { padding: '9px 11px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 13, outline: 'none' },
  textarea: { padding: '9px 11px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 13, outline: 'none', resize: 'vertical', fontFamily: 'inherit' },
  checkRow: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' },
  submitBtn: { background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, padding: '11px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer', alignSelf: 'flex-start' },
  tableCard: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: '24px', overflow: 'hidden' },
  tableWrap: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#f8fafc' },
  th: { padding: '10px 14px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#374151', textTransform: 'uppercase', letterSpacing: '.05em' },
  tr: { borderBottom: '1px solid #f1f5f9' },
  td: { padding: '12px 14px', fontSize: 13, color: '#374151', verticalAlign: 'middle' },
  pCell: { display: 'flex', gap: 10, alignItems: 'center' },
  pImg: { width: 36, height: 36, borderRadius: 6, objectFit: 'cover', flexShrink: 0 },
  pName: { fontSize: 13, fontWeight: 600, color: '#1e293b', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  pId: { fontSize: 11, color: '#94a3b8' },
  catBadge: { background: '#ede9fe', color: '#5b21b6', fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 99 },
  stockBadge: { fontSize: 12, fontWeight: 700, padding: '3px 9px', borderRadius: 99 },
  loading: { display: 'flex', justifyContent: 'center', padding: 80 },
  spinner: { width: 40, height: 40, border: '3px solid #e2e8f0', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin .8s linear infinite' },
};
