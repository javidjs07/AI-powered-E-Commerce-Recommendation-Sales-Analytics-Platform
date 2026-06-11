import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Please fill in all fields'); return; }
    setLoading(true);
    try {
      const userData = await login(email, password);
      toast.success(`Welcome back, ${userData.full_name.split(' ')[0]}!`);
      navigate(userData.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      const msg = err.response?.data?.detail || 'Login failed. Check your email and password.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = async (role) => {
    const creds = role === 'admin'
      ? { email: 'admin@shop.com', password: 'admin123' }
      : { email: 'user1@shop.com', password: 'pass123' };
    setLoading(true);
    try {
      const userData = await login(creds.email, creds.password);
      toast.success(role === 'admin' ? '👑 Admin login successful!' : `Welcome, ${userData.full_name.split(' ')[0]}!`);
      navigate(role === 'admin' ? '/admin' : '/');
    } catch (err) {
      toast.error('Demo login failed. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.header}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <div style={s.logoWrap}>🛍️</div>
          </Link>
          <h1 style={s.title}>Welcome back</h1>
          <p style={s.sub}>Sign in to your AI Shop account</p>
        </div>

        <div style={s.demoRow}>
          <button onClick={() => demoLogin('customer')} disabled={loading} style={s.demoBtn}>
            🚀 Demo Customer
          </button>
          <button onClick={() => demoLogin('admin')} disabled={loading}
            style={{ ...s.demoBtn, background: '#fef3c7', color: '#92400e', borderColor: '#fde68a' }}>
            👑 Demo Admin
          </button>
        </div>

        <div style={s.divider}><span style={{ background: '#fff', padding: '0 10px', color: '#94a3b8', fontSize: 12 }}>or sign in manually</span></div>

        <form onSubmit={handleSubmit} style={s.form}>
          <div style={s.field}>
            <label style={s.label}>Email address</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={s.input}
              autoComplete="email"
              required
            />
          </div>
          <div style={s.field}>
            <label style={s.label}>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              style={s.input}
              autoComplete="current-password"
              required
            />
          </div>
          <button type="submit" disabled={loading} style={{ ...s.submitBtn, opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Signing in…' : 'Sign in →'}
          </button>
        </form>

        <p style={s.footer}>
          Don't have an account?{' '}
          <Link to="/register" style={s.fLink}>Create one free</Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const [form, setForm] = useState({ email: '', full_name: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.full_name || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    if (form.password !== form.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const userData = await register(form.email, form.full_name, form.password);
      toast.success(`Account created! Welcome, ${userData.full_name.split(' ')[0]}! 🎉`);
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.detail || 'Registration failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.header}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <div style={s.logoWrap}>🛍️</div>
          </Link>
          <h1 style={s.title}>Create your account</h1>
          <p style={s.sub}>Join AI Shop and get personalised recommendations</p>
        </div>

        <form onSubmit={handleSubmit} style={s.form}>
          <div style={s.field}>
            <label style={s.label}>Full Name</label>
            <input
              type="text"
              value={form.full_name}
              onChange={set('full_name')}
              placeholder="Javid Khan"
              style={s.input}
              autoComplete="name"
              required
            />
          </div>
          <div style={s.field}>
            <label style={s.label}>Email address</label>
            <input
              type="email"
              value={form.email}
              onChange={set('email')}
              placeholder="you@example.com"
              style={s.input}
              autoComplete="email"
              required
            />
          </div>
          <div style={s.field}>
            <label style={s.label}>Password</label>
            <input
              type="password"
              value={form.password}
              onChange={set('password')}
              placeholder="At least 6 characters"
              style={s.input}
              autoComplete="new-password"
              required
            />
          </div>
          <div style={s.field}>
            <label style={s.label}>Confirm Password</label>
            <input
              type="password"
              value={form.confirm}
              onChange={set('confirm')}
              placeholder="••••••••"
              style={s.input}
              autoComplete="new-password"
              required
            />
          </div>
          <button type="submit" disabled={loading} style={{ ...s.submitBtn, opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Creating account…' : 'Create Account →'}
          </button>
        </form>

        <p style={s.footer}>
          Already have an account?{' '}
          <Link to="/login" style={s.fLink}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #f0f4ff 0%, #f8fafc 100%)', padding: '20px' },
  card: { background: '#fff', borderRadius: 18, border: '1px solid #e2e8f0', padding: '36px 40px', width: '100%', maxWidth: 420, boxShadow: '0 4px 24px rgba(0,0,0,.07)' },
  header: { textAlign: 'center', marginBottom: 24 },
  logoWrap: { width: 52, height: 52, background: 'linear-gradient(135deg, #6366f1, #818cf8)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', fontSize: 24 },
  title: { fontSize: 22, fontWeight: 800, color: '#1e293b', marginBottom: 6, marginTop: 0 },
  sub: { fontSize: 14, color: '#64748b', margin: 0 },
  demoRow: { display: 'flex', gap: 8, marginBottom: 16 },
  demoBtn: { flex: 1, padding: '9px 8px', background: '#f0f4ff', color: '#3730a3', border: '1px solid #c7d2fe', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600 },
  divider: { textAlign: 'center', position: 'relative', margin: '12px 0', borderTop: '1px solid #e2e8f0' },
  form: { display: 'flex', flexDirection: 'column', gap: 14 },
  field: { display: 'flex', flexDirection: 'column', gap: 5 },
  label: { fontSize: 13, fontWeight: 600, color: '#374151' },
  input: { padding: '10px 13px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 14, outline: 'none', width: '100%', boxSizing: 'border-box', fontFamily: 'inherit' },
  submitBtn: { background: '#6366f1', color: '#fff', border: 'none', borderRadius: 10, padding: '13px', fontSize: 15, fontWeight: 700, cursor: 'pointer', marginTop: 4 },
  footer: { textAlign: 'center', fontSize: 13, color: '#64748b', marginTop: 18, marginBottom: 0 },
  fLink: { color: '#6366f1', fontWeight: 600, textDecoration: 'none' },
};
