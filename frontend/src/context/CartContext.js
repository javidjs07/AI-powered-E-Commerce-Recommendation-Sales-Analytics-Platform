import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const { user } = useAuth();

  const fetchCart = useCallback(async () => {
    if (!user) { setItems([]); return; }
    try {
      const res = await api.get('/api/cart');
      setItems(res.data);
    } catch { setItems([]); }
  }, [user]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    await api.post('/api/cart', { product_id: productId, quantity });
    await fetchCart();
  };

  const removeFromCart = async (itemId) => {
    await api.delete(`/api/cart/${itemId}`);
    await fetchCart();
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity <= 0) { await removeFromCart(itemId); return; }
    await api.put(`/api/cart/${itemId}?quantity=${quantity}`);
    await fetchCart();
  };

  const clearCart = async () => {
    await api.delete('/api/cart');
    setItems([]);
  };

  const total = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, total, count, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
