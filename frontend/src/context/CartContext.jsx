import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

const GUEST_CART_KEY = 'newaura_guest_cart';

const emptySummary = {
  mrpTotal: 0,
  subtotal: 0,
  productDiscount: 0,
  couponCode: '',
  couponDiscount: 0,
  couponMessage: '',
  couponValid: false,
  shippingCharge: 0,
  freeShippingThreshold: 999,
  totalAmount: 0,
};

function computeGuestSummary(items) {
  let mrpTotal = 0;
  let subtotal = 0;
  for (const item of items) {
    const p = item.product;
    if (!p) continue;
    mrpTotal += (p.mrp || p.sellingPrice) * item.quantity;
    subtotal += p.sellingPrice * item.quantity;
  }
  const productDiscount = Math.max(0, mrpTotal - subtotal);
  const shippingCharge = subtotal === 0 ? 0 : subtotal >= 999 ? 0 : 79;
  return {
    ...emptySummary,
    mrpTotal,
    subtotal,
    productDiscount,
    shippingCharge,
    totalAmount: subtotal + shippingCharge,
  };
}

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(emptySummary);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);

  const loadGuestCart = useCallback(() => {
    try {
      const raw = localStorage.getItem(GUEST_CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      setItems(parsed);
      setSummary(computeGuestSummary(parsed));
    } catch {
      setItems([]);
      setSummary(emptySummary);
    }
  }, []);

  const syncGuestCartToServer = useCallback(async () => {
    try {
      const raw = localStorage.getItem(GUEST_CART_KEY);
      const guestItems = raw ? JSON.parse(raw) : [];
      if (guestItems.length > 0) {
        for (const gi of guestItems) {
          if (gi.product?._id) {
            await api
              .post('/cart/add', {
                productId: gi.product._id,
                size: gi.size,
                color: gi.color,
                quantity: gi.quantity,
              })
              .catch(() => {});
          }
        }
        localStorage.removeItem(GUEST_CART_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      loadGuestCart();
      return;
    }
    setCartLoading(true);
    try {
      await syncGuestCartToServer();
      const { data } = await api.get('/cart');
      setItems(data.items || []);
      setSummary(data.summary || emptySummary);
    } catch {
      // ignore
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated, loadGuestCart, syncGuestCartToServer]);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlistIds([]);
      setWishlistProducts([]);
      return;
    }
    try {
      const { data } = await api.get('/wishlist');
      const prods = data.products || [];
      setWishlistProducts(prods);
      setWishlistIds(prods.map((p) => p._id));
    } catch {
      // ignore
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
    fetchWishlist();
  }, [fetchCart, fetchWishlist]);

  const addToCart = async ({ product, size, color, quantity = 1 }) => {
    if (!size || !color) {
      showToast('Please select a size and colour first.', 'error');
      return false;
    }

    if (!isAuthenticated) {
      const raw = localStorage.getItem(GUEST_CART_KEY);
      const guestItems = raw ? JSON.parse(raw) : [];
      const idx = guestItems.findIndex(
        (i) =>
          i.product?._id === product._id &&
          i.size === size &&
          i.color.toLowerCase() === color.toLowerCase()
      );
      if (idx > -1) {
        guestItems[idx].quantity += quantity;
      } else {
        guestItems.push({
          _id: `guest-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          product,
          size,
          color,
          quantity,
        });
      }
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guestItems));
      setItems(guestItems);
      setSummary(computeGuestSummary(guestItems));
      showToast(`${product.name} added to your bag.`);
      return true;
    }

    try {
      const { data } = await api.post('/cart/add', {
        productId: product._id,
        size,
        color,
        quantity,
      });
      setItems(data.items || []);
      setSummary(data.summary || emptySummary);
      showToast(`${product.name} added to your bag.`);
      return true;
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add item to bag.', 'error');
      return false;
    }
  };

  const updateCartItem = async (itemId, payload) => {
    if (!isAuthenticated) {
      const raw = localStorage.getItem(GUEST_CART_KEY);
      let guestItems = raw ? JSON.parse(raw) : [];
      guestItems = guestItems
        .map((item) => {
          if (item._id !== itemId) return item;
          const nextQty = payload.quantity !== undefined ? payload.quantity : item.quantity;
          if (nextQty <= 0) return null;
          return { ...item, ...payload, quantity: nextQty };
        })
        .filter(Boolean);
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guestItems));
      setItems(guestItems);
      setSummary(computeGuestSummary(guestItems));
      return;
    }

    try {
      const { data } = await api.put(`/cart/item/${itemId}`, payload);
      setItems(data.items || []);
      setSummary(data.summary || emptySummary);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update bag.', 'error');
    }
  };

  const removeCartItem = async (itemId) => {
    if (!isAuthenticated) {
      const raw = localStorage.getItem(GUEST_CART_KEY);
      const guestItems = (raw ? JSON.parse(raw) : []).filter((i) => i._id !== itemId);
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guestItems));
      setItems(guestItems);
      setSummary(computeGuestSummary(guestItems));
      showToast('Removed from bag.', 'info');
      return;
    }

    try {
      const { data } = await api.delete(`/cart/item/${itemId}`);
      setItems(data.items || []);
      setSummary(data.summary || emptySummary);
      showToast('Removed from bag.', 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not remove item.', 'error');
    }
  };

  const applyCoupon = async (code) => {
    if (!isAuthenticated) {
      showToast('Please sign in to apply promo codes.', 'info');
      return false;
    }
    try {
      const { data } = await api.post('/cart/coupon', { code });
      setItems(data.items || []);
      setSummary(data.summary || emptySummary);
      showToast(data.message);
      return true;
    } catch (err) {
      showToast(err.response?.data?.message || 'Invalid coupon code.', 'error');
      return false;
    }
  };

  const clearCartState = () => {
    localStorage.removeItem(GUEST_CART_KEY);
    setItems([]);
    setSummary(emptySummary);
  };

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) {
      showToast('Sign in to save pieces to your wishlist.', 'info');
      return false;
    }
    try {
      const { data } = await api.post(`/wishlist/toggle/${productId}`);
      const prods = data.products || [];
      setWishlistProducts(prods);
      setWishlistIds(prods.map((p) => p._id));
      showToast(data.message, data.added ? 'success' : 'info');
      return true;
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update wishlist.', 'error');
      return false;
    }
  };

  const cartCount = items.reduce((sum, i) => sum + (Number(i.quantity) || 0), 0);

  return (
    <CartContext.Provider
      value={{
        items,
        summary,
        cartCount,
        cartLoading,
        wishlistIds,
        wishlistProducts,
        fetchCart,
        fetchWishlist,
        addToCart,
        updateCartItem,
        removeCartItem,
        applyCoupon,
        clearCartState,
        toggleWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
