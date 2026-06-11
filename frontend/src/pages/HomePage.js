import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      // Each call is independent — one failure won't block the others
      const [featRes, catRes, trendRes] = await Promise.allSettled([
        api.get('/api/products?featured=true&limit=8'),
        api.get('/api/products/categories'),
        api.get('/api/recommendations/trending?limit=8'),
      ]);
      if (featRes.status  === 'fulfilled') setFeatured(featRes.value.data  || []);
      if (catRes.status   === 'fulfilled') setCategories(catRes.value.data || []);
      if (trendRes.status === 'fulfilled') setTrending(trendRes.value.data || []);

      if (user) {
        try {
          const recRes = await api.get('/api/recommendations/user?limit=8');
          setRecommended(recRes.data || []);
        } catch { /* not logged in or no history yet — silent */ }
      }
      setLoading(false);
    };
    load();
  }, [user]);

  const CAT_ICONS = {
    'Electronics': '💻', 'Clothing': '👕',
    'Home & Kitchen': '🏠', 'Books': '📚', 'Sports': '⚽'
  };
  const CAT_COLORS = {
    'Electronics':    { bg: '#ede9fe', color: '#5b21b6' },
    'Clothing':       { bg: '#fce7f3', color: '#9d174d' },
    'Home & Kitchen': { bg: '#d1fae5', color: '#065f46' },
    'Books':          { bg: '#fef3c7', color: '#92400e' },
    'Sports':         { bg: '#dbeafe', color: '#1e40af' },
  };

  return (
    <div>
      {/* Hero */}
      <section style={s.hero}>
        <div style={s.heroContent}>
          <div style={s.heroTag}>🤖 AI-Powered Recommendations</div>
          <h1 style={s.heroTitle}>
            Shop Smarter with<br />
            <span style={s.heroAccent}>Personalised AI</span>
          </h1>
          <p style={s.heroSub}>
            Discover products tailored for you using machine learning.
            20+ curated products across 5 categories.
          </p>
          <div style={s.heroBtns}>
            <button onClick={() => navigate('/products')} style={s.heroBtnPrimary}>
              Shop Now →
            </button>
            {!user && (
              <Link to="/register" style={s.heroBtnSecondary}>Create Account</Link>
            )}
          </div>
        </div>
        <div style={s.heroCard}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: '#e2e8f0' }}>🧠 AI Picks for You</div>
          {['Collaborative Filtering', 'Content-Based ML', 'Trending Analysis'].map(t => (
            <div key={t} style={{ fontSize: 13, color: '#cbd5e1', marginBottom: 10, display: 'flex', gap: 8 }}>
              <span style={{ color: '#34d399' }}>✓</span> {t}
            </div>
          ))}
          <div style={{ marginTop: 14, fontSize: 12, color: '#34d399', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#34d399', display: 'inline-block' }} />
            Live recommendations
          </div>
        </div>
      </section>

      <div style={s.main}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div style={s.spinner} />
            <p style={{ color: '#94a3b8', marginTop: 14, fontSize: 14 }}>Loading products…</p>
          </div>
        ) : (
          <>
            {/* Categories */}
            {categories.length > 0 && (
              <section>
                <h2 style={s.sTitle}>Shop by Category</h2>
                <div style={s.catGrid}>
                  {categories.map(cat => {
                    const c = CAT_COLORS[cat.name] || { bg: '#f1f5f9', color: '#334155' };
                    return (
                      <Link key={cat.id} to={`/products?category=${cat.id}`}
                        style={{ ...s.catCard, background: c.bg, color: c.color }}>
                        <span style={{ fontSize: 32 }}>{CAT_ICONS[cat.name] || '🏷️'}</span>
                        <span style={{ fontWeight: 600, fontSize: 14 }}>{cat.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Featured */}
            {featured.length > 0 && (
              <section>
                <div style={s.sHeader}>
                  <h2 style={s.sTitle}>⭐ Featured Products</h2>
                  <Link to="/products?featured=true" style={s.seeAll}>See all →</Link>
                </div>
                <div style={s.grid}>{featured.map(p => <ProductCard key={p.id} product={p} />)}</div>
              </section>
            )}

            {/* Personalised */}
            {user && recommended.length > 0 && (
              <section style={{ background: 'linear-gradient(135deg,#ede9fe,#dbeafe)', borderRadius: 16, padding: 28 }}>
                <div style={s.sHeader}>
                  <div>
                    <h2 style={{ ...s.sTitle, marginBottom: 4 }}>🤖 Recommended for You</h2>
                    <p style={{ fontSize: 13, color: '#6366f1', margin: 0 }}>Based on your purchase history</p>
                  </div>
                  <Link to="/products" style={s.seeAll}>See all →</Link>
                </div>
                <div style={s.grid}>{recommended.map(p => <ProductCard key={p.id} product={p} />)}</div>
              </section>
            )}

            {/* Trending */}
            {trending.length > 0 && (
              <section>
                <div style={s.sHeader}>
                  <h2 style={s.sTitle}>🔥 Trending Now</h2>
                  <Link to="/products" style={s.seeAll}>See all →</Link>
                </div>
                <div style={s.grid}>{trending.map(p => <ProductCard key={p.id} product={p} />)}</div>
              </section>
            )}

            {/* Empty state */}
            {featured.length === 0 && trending.length === 0 && categories.length === 0 && (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <div style={{ fontSize: 48 }}>📦</div>
                <h3 style={{ color: '#1e293b', marginTop: 12 }}>Connecting to backend…</h3>
                <p style={{ color: '#64748b' }}>Make sure Docker is running, then refresh.</p>
                <button onClick={() => window.location.reload()}
                  style={{ background: '#6366f1', color: '#fff', border: 'none', padding: '10px 22px', borderRadius: 9, cursor: 'pointer', marginTop: 12, fontWeight: 600 }}>
                  Refresh
                </button>
              </div>
            )}

            {/* How AI works */}
            <section style={{ background: '#f8fafc', borderRadius: 16, padding: 32 }}>
              <h2 style={{ ...s.sTitle, textAlign: 'center', marginBottom: 8 }}>How Our AI Recommendations Work</h2>
              <p style={{ fontSize: 14, color: '#64748b', textAlign: 'center', marginBottom: 28, marginTop: 0 }}>Three layers of intelligence</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 16 }}>
                {[
                  { icon: '🤝', t: 'Collaborative Filtering', d: 'Finds users with similar tastes and recommends what they bought.' },
                  { icon: '🏷️', t: 'Content-Based ML', d: 'Matches products by features, category, and description similarity.' },
                  { icon: '📈', t: 'Trending Analysis', d: 'Surfaces the most popular products based on real purchase data.' },
                ].map(({ icon, t, d }) => (
                  <div key={t} style={{ background: '#fff', borderRadius: 12, padding: '22px 18px', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: 30, marginBottom: 12 }}>{icon}</div>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1e293b', margin: '0 0 8px' }}>{t}</h3>
                    <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6, margin: 0 }}>{d}</p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
      <style>{`@keyframes spin { to { transform:rotate(360deg) } }`}</style>
    </div>
  );
}

const s = {
  hero: { background: 'linear-gradient(135deg,#1e293b,#312e81)', color: '#fff', padding: '60px 24px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 60, flexWrap: 'wrap' },
  heroContent: { maxWidth: 520 },
  heroTag: { display: 'inline-block', background: 'rgba(99,102,241,.3)', border: '1px solid rgba(99,102,241,.5)', color: '#a5b4fc', fontSize: 13, fontWeight: 600, padding: '6px 14px', borderRadius: 20, marginBottom: 20 },
  heroTitle: { fontSize: 42, fontWeight: 800, lineHeight: 1.2, margin: '0 0 16px' },
  heroAccent: { color: '#818cf8' },
  heroSub: { fontSize: 16, color: '#94a3b8', lineHeight: 1.7, margin: '0 0 28px' },
  heroBtns: { display: 'flex', gap: 12, flexWrap: 'wrap' },
  heroBtnPrimary: { background: '#6366f1', color: '#fff', border: 'none', padding: '14px 28px', borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: 'pointer' },
  heroBtnSecondary: { background: 'rgba(255,255,255,.1)', color: '#fff', border: '1px solid rgba(255,255,255,.2)', padding: '14px 28px', borderRadius: 10, fontSize: 15, fontWeight: 600, textDecoration: 'none' },
  heroCard: { background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.15)', borderRadius: 16, padding: '26px 30px', minWidth: 230 },
  main: { maxWidth: 1200, margin: '0 auto', padding: '40px 20px', display: 'flex', flexDirection: 'column', gap: 48 },
  sHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  sTitle: { fontSize: 22, fontWeight: 700, color: '#1e293b', margin: 0 },
  seeAll: { fontSize: 14, color: '#6366f1', textDecoration: 'none', fontWeight: 600 },
  catGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(140px,1fr))', gap: 12 },
  catCard: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '20px 14px', borderRadius: 14, textDecoration: 'none', cursor: 'pointer' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(215px,1fr))', gap: 20 },
  spinner: { width: 40, height: 40, border: '3px solid #e2e8f0', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin .8s linear infinite', margin: '0 auto' },
};
