import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { user } = useAuth();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast.error('Please login to add items to cart'); return; }
    try {
      await addToCart(product.id, 1);
      toast.success(`Added to cart!`);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not add to cart');
    }
  };

  const discount = product.original_price && product.original_price > product.price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  const rating = product.rating_avg || 0;

  return (
    <Link to={`/products/${product.id}`} style={s.card}>
      <div style={s.imgWrap}>
        <img
          src={product.image_url || 'https://placehold.co/300x200?text=No+Image'}
          alt={product.name}
          style={s.img}
          onError={e => { e.target.onerror = null; e.target.src = 'https://placehold.co/300x200?text=No+Image'; }}
        />
        {discount > 0 && <span style={s.badge}>{discount}% OFF</span>}
        {product.is_featured && <span style={s.featured}>⭐ Featured</span>}
      </div>

      <div style={s.body}>
        <p style={s.category}>{product.category?.name || 'General'}</p>
        <h3 style={s.name}>{product.name}</h3>

        <div style={s.rating}>
          <Stars rating={rating} />
          <span style={s.ratingCount}>({product.rating_count || 0})</span>
        </div>

        <div style={s.priceRow}>
          <span style={s.price}>₹{product.price.toLocaleString()}</span>
          {product.original_price && product.original_price > product.price && (
            <span style={s.originalPrice}>₹{product.original_price.toLocaleString()}</span>
          )}
        </div>

        {product.stock === 0 ? (
          <div style={s.outOfStock}>Out of Stock</div>
        ) : (
          <button onClick={handleAddToCart} style={s.addBtn}>
            🛒 Add to Cart
          </button>
        )}
      </div>
    </Link>
  );
}

export function Stars({ rating }) {
  const r = Math.round(rating || 0);
  return (
    <span style={{ color: '#f59e0b', fontSize: 13 }}>
      {'★'.repeat(r)}{'☆'.repeat(5 - r)}
    </span>
  );
}

const s = {
  card: { display: 'flex', flexDirection: 'column', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden', textDecoration: 'none', color: 'inherit', cursor: 'pointer', transition: 'box-shadow .2s, transform .2s' },
  imgWrap: { position: 'relative', height: 200, background: '#f8fafc', overflow: 'hidden', flexShrink: 0 },
  img: { width: '100%', height: '100%', objectFit: 'cover' },
  badge: { position: 'absolute', top: 10, left: 10, background: '#ef4444', color: '#fff', fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 6 },
  featured: { position: 'absolute', top: 10, right: 10, background: '#fef3c7', color: '#92400e', fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 6 },
  body: { padding: '14px', display: 'flex', flexDirection: 'column', gap: 7, flex: 1 },
  category: { fontSize: 11, color: '#6366f1', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', margin: 0 },
  name: { fontSize: 14, fontWeight: 600, color: '#1e293b', lineHeight: 1.4, margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' },
  rating: { display: 'flex', alignItems: 'center', gap: 5 },
  ratingCount: { fontSize: 11, color: '#94a3b8' },
  priceRow: { display: 'flex', alignItems: 'center', gap: 8 },
  price: { fontSize: 18, fontWeight: 700, color: '#1e293b' },
  originalPrice: { fontSize: 13, color: '#94a3b8', textDecoration: 'line-through' },
  addBtn: { marginTop: 'auto', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, padding: '9px', fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  outOfStock: { marginTop: 'auto', background: '#f1f5f9', color: '#94a3b8', borderRadius: 8, padding: '9px', fontSize: 13, fontWeight: 600, textAlign: 'center' },
};
