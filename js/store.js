/**
 * Shared client-side state (Cart, Wishlist, Reviews, Currency Formatter, Toasts)
 * Persisted in localStorage so the showcase feels like a real storefront.
 */

window.AQUA_STORE = (function () {
  const CART_KEY = 'stillwater_aqua_cart_v1';
  const WISHLIST_KEY = 'stillwater_aqua_wishlist_v1';
  const REVIEWS_KEY = 'stillwater_aqua_reviews_v1';

  const readJson = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };

  const writeJson = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore quota/private mode errors
    }
  };

  let cart = readJson(CART_KEY, []);
  let wishlist = readJson(WISHLIST_KEY, []);
  let customReviews = readJson(REVIEWS_KEY, []);

  const formatPrice = (amount) => {
    const currency = window.AQUA_CONFIG?.currency || 'Rs.';
    const formatted = Number(amount || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${currency} ${formatted}`;
  };

  const getAllItems = () => [
    ...(window.AQUA_PRODUCTS || []),
    ...(window.AQUA_ACCESSORIES || []),
  ];

  const getProductById = (id) => getAllItems().find((p) => p.id === id) || null;

  const getCart = () => cart;

  const getCartCount = () => cart.reduce((sum, item) => sum + item.qty, 0);

  const getCartSubtotal = () =>
    cart.reduce((sum, item) => {
      const product = getProductById(item.id);
      return sum + (product ? product.price * item.qty : 0);
    }, 0);

  const saveCart = () => {
    writeJson(CART_KEY, cart);
    document.dispatchEvent(new CustomEvent('aqua:cart-updated'));
  };

  const addToCart = (id, qty = 1) => {
    const product = getProductById(id);
    if (!product) return;
    const cleanQty = Math.max(1, parseInt(qty, 10) || 1);
    const existing = cart.find((item) => item.id === id);
    if (existing) {
      existing.qty += cleanQty;
    } else {
      cart.push({ id, qty: cleanQty });
    }
    saveCart();
    showToast(`Added ${cleanQty} × ${product.commonName} to bag`);
  };

  const updateCartQty = (id, qty) => {
    const cleanQty = parseInt(qty, 10) || 0;
    if (cleanQty <= 0) {
      cart = cart.filter((item) => item.id !== id);
    } else {
      const existing = cart.find((item) => item.id === id);
      if (existing) existing.qty = cleanQty;
    }
    saveCart();
  };

  const removeFromCart = (id) => {
    cart = cart.filter((item) => item.id !== id);
    saveCart();
  };

  const clearCart = () => {
    cart = [];
    saveCart();
  };

  const getWishlist = () => wishlist;

  const isWishlisted = (id) => wishlist.includes(id);

  const toggleWishlist = (id) => {
    const product = getProductById(id);
    if (wishlist.includes(id)) {
      wishlist = wishlist.filter((x) => x !== id);
      if (product) showToast(`Removed ${product.commonName} from wishlist`, 'neutral');
    } else {
      wishlist.push(id);
      if (product) showToast(`Saved ${product.commonName} to wishlist`);
    }
    writeJson(WISHLIST_KEY, wishlist);
    document.dispatchEvent(new CustomEvent('aqua:wishlist-updated'));
  };

  const getReviews = () => [...customReviews, ...(window.AQUA_REVIEWS || [])];

  const addReview = (review) => {
    customReviews.unshift(review);
    writeJson(REVIEWS_KEY, customReviews);
    document.dispatchEvent(new CustomEvent('aqua:reviews-updated'));
  };

  const showToast = (message, tone = 'forest') => {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className =
        'fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] flex flex-col gap-2 items-center pointer-events-none px-4 w-full max-w-sm';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    const bgClass =
      tone === 'neutral'
        ? 'bg-zinc-900 text-white border-zinc-800'
        : 'bg-[#0b1210] text-white border-[#1f5a43]/60';
    toast.className = `toast-item pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-full border shadow-xl text-xs font-medium tracking-wide ${bgClass}`;
    toast.innerHTML = `
      <span class="w-1.5 h-1.5 rounded-full ${tone === 'neutral' ? 'bg-zinc-400' : 'bg-emerald-400'} shrink-0"></span>
      <span>${message}</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      setTimeout(() => toast.remove(), 260);
    }, 2600);
  };

  return {
    formatPrice,
    getAllItems,
    getProductById,
    getCart,
    getCartCount,
    getCartSubtotal,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    getWishlist,
    isWishlisted,
    toggleWishlist,
    getReviews,
    addReview,
    showToast,
  };
})();
