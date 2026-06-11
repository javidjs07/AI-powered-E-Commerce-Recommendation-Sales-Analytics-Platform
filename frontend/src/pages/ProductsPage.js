import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [localSearch, setLocalSearch] = useState(searchParams.get('search') || '');

  const categoryId = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const featured = searchParams.get('featured') || '';

  useEffect(() => {
    api.get('/api/products/categories').then(r => setCategories(r.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set('limit', '40');
    if (categoryId) params.set('category_id', categoryId);
    if (search) params.set('search', search);
    if (featured) params.set('featured', 'true');
    api.get(`/api/products?${params}`)
      .then(r => setProducts(r.data))
      .finally(() => setLoading(false));
  }, [categoryId, search, featured]);

  const handleSearch = (e) => {
    e.preventDefault();
    const p = new URLSearchParams(searchParams);
    if (localSearch.trim()) p.set('search', localSearch.trim());
    else p.delete('search');
    setSearchParams(p);
  };

  const setCategory = (id) => {
    const p = new URLSearchParams();
    if (id) p.set('category', id);
    setSearchParams(p);
  };

  const clearFilters = () => { setSearchParams({}); setLocalSearch(''); };

  return (
    <div style={s.page}>
      {/* Sidebar */}
      <aside style={s.sidebar}>
        <div style={s.filterBox}>
          <h3 style={s.filterTitle}>Categories</h3>
          <div style={s.catList}>
            <button onClick={() => setCategory('')} style={{ ...s.catItem, ...(categoryId === '' ? s.catActive : {}) }}>
              All Products
            </button>
            {categories.map(c => (
              <button key={c.id} onClick={() => setCategory(String(c.id))}
                style={{ ...s.catItem, ...(categoryId === String(c.id) ? s.catActive : {}) }}>
                {c.name}
              </button>
            ))}
          </div>
        </div>

        <div style={s.filterBox}>
          <h3 style={s.filterTitle}>Quick Filters</h3>
          <button onClick={() => { const p = new URLSearchParams(); p.set('featured', 'true'); setSearchParams(p); }}
            style={{ ...s.catItem, ...(featured ? s.catActive : {}) }}>
            ⭐ Featured Only
          </button>
          {(categoryId || search || featured) && (
            <button onClick={clearFilters} style={s.clearBtn}>Clear all filters</button>
          )}
        </div>
      </aside>

      {/* Main */}
      <main style={s.main}>
        {/* Search bar */}
        <form onSubmit={handleSearch} style={s.searchBar}>
          <input value={localSearch} onChange={e => setLocalSearch(e.target.value)}
            placeholder="Search products…" style={s.searchInput} />
          <button type="submit" style={s.searchBtn}>Search</button>
        </form>

        {/* Header */}
        <div style={s.header}>
          <h1 style={s.heading}>
            {search ? `Results for "${search}"` : featured ? '⭐ Featured' : categories.find(c => c.id === Number(categoryId))?.name || 'All Products'}
          </h1>
          <span style={s.count}>{products.length} products</span>
        </div>

        {loading ? (
          <div style={s.loading}><div style={s.spinner} /></div>
        ) : products.length === 0 ? (
          <div style={s.empty}>
            <div style={{ fontSize: 48 }}>🔍</div>
            <h3>No products found</h3>
            <p style={{ color: '#64748b' }}>Try a different search or category</p>
            <button onClick={clearFilters} style={s.searchBtn}>Show all</button>
          </div>
        ) : (
          <div style={s.grid}>{products.map(p => <ProductCard key={p.id} product={p} />)}</div>
        )}
      </main>
    </div>
  );
}

const s = {
  page: { maxWidth: 1200, margin: '0 auto', padding: '30px 20px', display: 'flex', gap: 28, alignItems: 'flex-start' },
  sidebar: { width: 200, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 16 },
  filterBox: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 18 },
  filterTitle: { fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '.05em' },
  catList: { display: 'flex', flexDirection: 'column', gap: 4 },
  catItem: { width: '100%', textAlign: 'left', padding: '8px 10px', border: 'none', background: 'none', borderRadius: 7, cursor: 'pointer', fontSize: 14, color: '#374151', transition: 'background .12s' },
  catActive: { background: '#ede9fe', color: '#5b21b6', fontWeight: 600 },
  clearBtn: { marginTop: 8, width: '100%', padding: '8px', background: '#fee2e2', color: '#b91c1c', border: 'none', borderRadius: 7, cursor: 'pointer', fontSize: 13, fontWeight: 600 },
  main: { flex: 1 },
  searchBar: { display: 'flex', gap: 8, marginBottom: 20 },
  searchInput: { flex: 1, padding: '10px 14px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 14, outline: 'none' },
  searchBtn: { padding: '10px 22px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  heading: { fontSize: 22, fontWeight: 700, color: '#1e293b' },
  count: { fontSize: 14, color: '#94a3b8' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 20 },
  loading: { display: 'flex', justifyContent: 'center', padding: '80px 0' },
  spinner: { width: 40, height: 40, border: '3px solid #e2e8f0', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
  empty: { textAlign: 'center', padding: '60px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 },
};
