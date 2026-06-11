import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import { Stars } from '../components/ProductCard';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { addToCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    Promise.all([
      api.get(`/api/products/${id}`),
      api.get(`/api/products/${id}/reviews`),
      api.get(`/api/recommendations/product/${id}?limit=4`),
    ]).then(([p, r, rec]) => {
      setProduct(p.data);
      setReviews(r.data);
      setRelated(rec.data);
    }).finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) { toast.error('Please login first'); return; }
    try {
      await addToCart(product.id, qty);
      toast.success(`${product.name} added to cart!`);
    } catch { toast.error('Could not add to cart'); }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Login to leave a review'); return; }
    setSubmitting(true);
    try {
      await api.post(`/api/products/${id}/reviews`, { rating, comment });
      const [rRes, pRes] = await Promise.all([
        api.get(`/api/products/${id}/reviews`),
        api.get(`/api/products/${id}`),
      ]);
      setReviews(rRes.data);
      setProduct(pRes.data);
      setComment('');
      setRating(5);
      toast.success('Review submitted!');
    } catch { toast.error('Could not submit review'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div style={s.loading}><div style={s.spinner} /></div>;
  if (!product) return <div style={s.notFound}>Product not found</div>;

  const discount = product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  return (
    <div style={s.page}>
      <div style={s.inner}>
        {/* Breadcrumb */}
        <div style={s.breadcrumb}>
          <Link to="/" style={s.bLink}>Home</Link> /
          <Link to="/products" style={s.bLink}>Products</Link> /
          <Link to={`/products?category=${product.category_id}`} style={s.bLink}>{product.category?.name}</Link> /
          <span style={s.bCurrent}>{product.name}</span>
        </div>

        {/* Main section */}
        <div style={s.main}>
          {/* Image */}
          <div style={s.imgSection}>
            <img src={product.image_url || 'https://via.placeholder.com/500x400'} alt={product.name} style={s.img}
              onError={e => { e.target.src = 'https://via.placeholder.com/500x400?text=No+Image'; }} />
            {discount > 0 && <div style={s.discBadge}>{discount}% OFF</div>}
          </div>

          {/* Info */}
          <div style={s.info}>
            <span style={s.catLabel}>{product.category?.name}</span>
            <h1 style={s.title}>{product.name}</h1>

            <div style={s.ratingRow}>
              <Stars rating={product.rating_avg} />
              <span style={s.ratingText}>{product.rating_avg.toFixed(1)} ({product.rating_count} reviews)</span>
            </div>

            <div style={s.priceRow}>
              <span style={s.price}>₹{product.price.toLocaleString()}</span>
              {product.original_price && (
                <>
                  <span style={s.origPrice}>₹{product.original_price.toLocaleString()}</span>
                  <span style={s.savings}>You save ₹{(product.original_price - product.price).toLocaleString()}</span>
                </>
              )}
            </div>

            <p style={s.desc}>{product.description}</p>

            <div style={s.stockRow}>
              <span style={{ ...s.stockDot, background: product.stock > 0 ? '#22c55e' : '#ef4444' }} />
              <span style={s.stockText}>
                {product.stock > 10 ? 'In Stock' : product.stock > 0 ? `Only ${product.stock} left!` : 'Out of Stock'}
              </span>
            </div>

            {product.stock > 0 && (
              <div style={s.actions}>
                <div style={s.qtyRow}>
                  <button onClick={() => setQty(q => Math.max(1, q - 1))} style={s.qtyBtn}>−</button>
                  <span style={s.qtyNum}>{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} style={s.qtyBtn}>+</button>
                </div>
                <button onClick={handleAddToCart} style={s.addBtn}>Add to Cart 🛒</button>
              </div>
            )}
          </div>
        </div>

        {/* Reviews */}
        <div style={s.reviewsSection}>
          <h2 style={s.sectionTitle}>Customer Reviews ({reviews.length})</h2>

          {user && (
            <form onSubmit={handleReview} style={s.reviewForm}>
              <h3 style={s.reviewFormTitle}>Write a Review</h3>
              <div style={s.starsInput}>
                {[1,2,3,4,5].map(n => (
                  <button type="button" key={n} onClick={() => setRating(n)}
                    style={{ ...s.starBtn, color: n <= rating ? '#f59e0b' : '#d1d5db' }}>★</button>
                ))}
                <span style={{ fontSize: 13, color: '#64748b' }}>{rating}/5</span>
              </div>
              <textarea value={comment} onChange={e => setComment(e.target.value)}
                placeholder="Share your experience…" style={s.textarea} rows={3} />
              <button type="submit" disabled={submitting} style={s.submitBtn}>
                {submitting ? 'Submitting…' : 'Submit Review'}
              </button>
            </form>
          )}

          {reviews.length === 0 ? (
            <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>No reviews yet. Be the first!</p>
          ) : (
            <div style={s.reviewList}>
              {reviews.map(r => (
                <div key={r.id} style={s.reviewCard}>
                  <div style={s.reviewHeader}>
                    <div style={s.reviewAvatar}>{r.user.full_name[0]}</div>
                    <div>
                      <div style={s.reviewName}>{r.user.full_name}</div>
                      <Stars rating={r.rating} />
                    </div>
                    <span style={s.reviewDate}>{new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                  {r.comment && <p style={s.reviewComment}>{r.comment}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <div style={s.relatedSection}>
            <h2 style={s.sectionTitle}>🤖 You Might Also Like</h2>
            <p style={s.relatedSub}>Recommended by AI based on product similarity</p>
            <div style={s.relatedGrid}>
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const s = {
  page: { background: '#f8fafc', minHeight: '100vh' },
  inner: { maxWidth: 1100, margin: '0 auto', padding: '28px 20px', display: 'flex', flexDirection: 'column', gap: 40 },
  loading: { display: 'flex', justifyContent: 'center', padding: 100 },
  spinner: { width: 40, height: 40, border: '3px solid #e2e8f0', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin .8s linear infinite' },
  notFound: { textAlign: 'center', padding: 80, fontSize: 18, color: '#64748b' },
  breadcrumb: { fontSize: 13, color: '#94a3b8', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' },
  bLink: { color: '#6366f1', textDecoration: 'none' },
  bCurrent: { color: '#374151' },
  main: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, background: '#fff', borderRadius: 16, padding: 32, border: '1px solid #e2e8f0' },
  imgSection: { position: 'relative' },
  img: { width: '100%', borderRadius: 12, objectFit: 'cover', maxHeight: 420 },
  discBadge: { position: 'absolute', top: 12, left: 12, background: '#ef4444', color: '#fff', fontSize: 13, fontWeight: 700, padding: '4px 10px', borderRadius: 6 },
  info: { display: 'flex', flexDirection: 'column', gap: 14 },
  catLabel: { fontSize: 12, color: '#6366f1', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em' },
  title: { fontSize: 26, fontWeight: 800, color: '#1e293b', lineHeight: 1.3 },
  ratingRow: { display: 'flex', alignItems: 'center', gap: 10 },
  ratingText: { fontSize: 13, color: '#64748b' },
  priceRow: { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  price: { fontSize: 30, fontWeight: 800, color: '#1e293b' },
  origPrice: { fontSize: 18, color: '#94a3b8', textDecoration: 'line-through' },
  savings: { background: '#d1fae5', color: '#065f46', fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 20 },
  desc: { fontSize: 15, color: '#475569', lineHeight: 1.7 },
  stockRow: { display: 'flex', alignItems: 'center', gap: 8 },
  stockDot: { width: 10, height: 10, borderRadius: '50%', flexShrink: 0 },
  stockText: { fontSize: 14, color: '#374151', fontWeight: 500 },
  actions: { display: 'flex', gap: 14, alignItems: 'center', marginTop: 4 },
  qtyRow: { display: 'flex', alignItems: 'center', gap: 0, border: '1.5px solid #e2e8f0', borderRadius: 8, overflow: 'hidden' },
  qtyBtn: { width: 36, height: 40, background: '#f8fafc', border: 'none', fontSize: 18, cursor: 'pointer', color: '#374151' },
  qtyNum: { padding: '0 16px', fontSize: 15, fontWeight: 600, minWidth: 40, textAlign: 'center' },
  addBtn: { flex: 1, background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, padding: '12px', fontSize: 15, fontWeight: 700, cursor: 'pointer' },
  reviewsSection: { background: '#fff', borderRadius: 16, padding: 28, border: '1px solid #e2e8f0' },
  sectionTitle: { fontSize: 20, fontWeight: 700, color: '#1e293b', marginBottom: 20 },
  reviewForm: { background: '#f8fafc', borderRadius: 10, padding: 20, marginBottom: 24, border: '1px solid #e2e8f0' },
  reviewFormTitle: { fontSize: 15, fontWeight: 600, marginBottom: 12 },
  starsInput: { display: 'flex', gap: 4, alignItems: 'center', marginBottom: 12 },
  starBtn: { background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', transition: 'color .1s' },
  textarea: { width: '100%', padding: '10px 12px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 14, resize: 'vertical', fontFamily: 'inherit', outline: 'none', display: 'block', boxSizing: 'border-box' },
  submitBtn: { marginTop: 10, background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  reviewList: { display: 'flex', flexDirection: 'column', gap: 14 },
  reviewCard: { background: '#f8fafc', borderRadius: 10, padding: '14px 16px', border: '1px solid #f1f5f9' },
  reviewHeader: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 },
  reviewAvatar: { width: 36, height: 36, borderRadius: '50%', background: '#6366f1', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0 },
  reviewName: { fontSize: 14, fontWeight: 600, color: '#1e293b' },
  reviewDate: { marginLeft: 'auto', fontSize: 12, color: '#94a3b8' },
  reviewComment: { fontSize: 14, color: '#475569', lineHeight: 1.6 },
  relatedSection: { background: '#fff', borderRadius: 16, padding: 28, border: '1px solid #e2e8f0' },
  relatedSub: { fontSize: 13, color: '#6366f1', marginTop: -14, marginBottom: 20 },
  relatedGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 20 },
};
