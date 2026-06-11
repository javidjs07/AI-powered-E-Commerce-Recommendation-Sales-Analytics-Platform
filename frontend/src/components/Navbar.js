import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/products?search=${encodeURIComponent(search.trim())}`);
  };

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav style={s.nav}>
      <div style={s.inner}>
        {/* Logo */}
        <Link to="/" style={s.logo}>
          <span style={s.logoIcon}>🛍️</span>
          <span style={s.logoText}>AI<span style={s.logoBold}>Shop</span></span>
        </Link>

        {/* Search */}
        <form onSubmit={handleSearch} style={s.searchForm}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search products…"
            style={s.searchInput}
          />
          <button type="submit" style={s.searchBtn}>🔍</button>
        </form>

        {/* Nav links */}
        <div style={s.links}>
          <Link to="/products" style={s.link}>Products</Link>

          {user ? (
            <>
              <Link to="/cart" style={s.cartBtn}>
                🛒 <span style={s.badge}>{count}</span>
              </Link>
              <Link to="/orders" style={s.link}>Orders</Link>
              <div style={s.userMenu}>
                <button onClick={() => setMenuOpen(v => !v)} style={s.userBtn}>
                  <span style={s.avatar}>{user.full_name[0]}</span>
                  <span style={{ fontSize: 13 }}>{user.full_name.split(' ')[0]}</span>
                  <span>▾</span>
                </button>
                {menuOpen && (
                  <div style={s.dropdown}>
                    <div style={s.dropEmail}>{user.email}</div>
                    {user.role === 'admin' && <Link to="/admin" style={s.dropItem} onClick={() => setMenuOpen(false)}>Admin Panel</Link>}
                    <button onClick={handleLogout} style={s.dropLogout}>Sign out</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" style={s.link}>Login</Link>
              <Link to="/register" style={s.signupBtn}>Sign up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

const s = {
  nav: { background: '#fff', borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 1px 3px rgba(0,0,0,.06)' },
  inner: { maxWidth: 1200, margin: '0 auto', padding: '0 20px', height: 64, display: 'flex', alignItems: 'center', gap: 20 },
  logo: { textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 },
  logoIcon: { fontSize: 24 },
  logoText: { fontSize: 20, color: '#1e293b', fontWeight: 400 },
  logoBold: { fontWeight: 700, color: '#6366f1' },
  searchForm: { flex: 1, display: 'flex', maxWidth: 440, position: 'relative' },
  searchInput: { flex: 1, height: 38, padding: '0 40px 0 14px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 14, outline: 'none', background: '#f8fafc' },
  searchBtn: { position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 },
  links: { display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 },
  link: { textDecoration: 'none', color: '#64748b', fontSize: 14, fontWeight: 500, padding: '6px 10px', borderRadius: 6, transition: 'color .15s' },
  cartBtn: { textDecoration: 'none', position: 'relative', padding: '6px 12px', background: '#f1f5f9', borderRadius: 8, fontSize: 16 },
  badge: { position: 'absolute', top: -4, right: -4, background: '#6366f1', color: '#fff', fontSize: 10, fontWeight: 700, minWidth: 18, height: 18, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px' },
  userMenu: { position: 'relative' },
  userBtn: { display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: '#1e293b', padding: '6px 10px', borderRadius: 8 },
  avatar: { width: 30, height: 30, borderRadius: '50%', background: '#6366f1', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 13 },
  dropdown: { position: 'absolute', right: 0, top: '110%', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, boxShadow: '0 8px 24px rgba(0,0,0,.1)', minWidth: 180, zIndex: 200, overflow: 'hidden' },
  dropEmail: { padding: '10px 14px', fontSize: 12, color: '#94a3b8', borderBottom: '1px solid #f1f5f9' },
  dropItem: { display: 'block', padding: '10px 14px', textDecoration: 'none', color: '#1e293b', fontSize: 14 },
  dropLogout: { width: '100%', textAlign: 'left', padding: '10px 14px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: '#ef4444', borderTop: '1px solid #f1f5f9' },
  signupBtn: { textDecoration: 'none', background: '#6366f1', color: '#fff', padding: '8px 16px', borderRadius: 8, fontSize: 14, fontWeight: 600 },
};
