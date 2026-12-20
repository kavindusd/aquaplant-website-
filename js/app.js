/**
 * Stillwater Aqua — Storefront Homepage Controller
 */

(function () {
  const {
    formatPrice,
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
  } = window.AQUA_STORE;

  const state = {
    activeFilter: 'all',
    searchQuery: '',
    sortBy: 'featured',
    heroSlide: 0,
    heroTimer: null,
    reviewIndex: 0,
    selectedRating: 5,
  };

  /* -------------------- HELPERS -------------------- */

  const openOverlay = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  };

  const closeOverlay = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('is-open');
    const anyOpen = document.querySelector('.drawer-backdrop.is-open');
    if (!anyOpen) document.body.style.overflow = '';
  };

  const closeAllOverlays = () => {
    document.querySelectorAll('.drawer-backdrop.is-open').forEach((el) => {
      el.classList.remove('is-open');
    });
    document.body.style.overflow = '';
  };

  const escapeHtml = (str) =>
    String(str ?? '').replace(/[&<>"']/g, (ch) => {
      const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
      return map[ch];
    });

  /* -------------------- HEADER SYNC -------------------- */

  const syncHeaderCounts = () => {
    const count = getCartCount();
    const subtotal = getCartSubtotal();
    const wishCount = getWishlist().length;

    const cartBadge = document.getElementById('cart-count-badge');
    const cartTotal = document.getElementById('header-cart-total');
    const wishBadge = document.getElementById('wishlist-count-badge');

    if (cartBadge) cartBadge.textContent = count;
    if (cartTotal) cartTotal.textContent = formatPrice(subtotal);
    if (wishBadge) wishBadge.textContent = wishCount;
  };

  /* -------------------- HERO CAROUSEL -------------------- */

  const renderHero = () => {
    const slides = window.AQUA_HERO_SLIDES || [];
    const bgLayers = document.getElementById('hero-bg-layers');
    const container = document.getElementById('hero-slides-container');
    const dotsEl = document.getElementById('hero-dots');
    const wrapper = document.getElementById('hero');
    if (!container || !dotsEl || !slides.length) return;

    if (bgLayers) {
      bgLayers.innerHTML = slides
        .map(
          (slide, idx) => `
        <img
          src="${slide.image}"
          alt="${escapeHtml(slide.alt || '')}"
          data-hero-bg-idx="${idx}"
          class="hero-bg-layer ${idx === 0 ? 'is-active' : ''} absolute inset-0 h-full w-full object-cover ${slide.objectPosition || 'object-center'}"
        />
      `
        )
        .join('');
    }

    container.innerHTML = slides
      .map((slide, idx) => {
        const isLight = slide.theme === 'light';
        const titleCls = isLight ? 'text-ink' : 'text-white';
        const italicCls = isLight ? 'text-forest' : 'text-emerald-200';
        const subCls = isLight ? 'text-ink/75' : 'text-white/90';
        const primaryCls = isLight
          ? 'bg-ink text-white hover:bg-forest'
          : 'bg-white text-ink hover:bg-emerald-50';
        const secondaryCls = isLight
          ? 'border-ink/20 bg-white/65 text-ink hover:border-ink/50 hover:bg-white'
          : 'border-white/30 bg-white/5 text-white hover:border-white/70 hover:bg-white/15';

        const ctaAttrs = (cta) => {
          const attrs = [];
          if (cta.filter) attrs.push(`data-nav-filter="${escapeHtml(cta.filter)}"`);
          if (cta.openAccessories) attrs.push('data-open-accessories');
          return attrs.join(' ');
        };

        return `
      <div class="hero-slide ${idx === 0 ? 'is-active relative' : 'absolute inset-0 flex flex-col items-center justify-center'} flex flex-col items-center" data-hero-idx="${idx}">
        <h1 class="max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-[68px] ${titleCls}">
          ${escapeHtml(slide.titleLine1)}
          <span class="font-serif text-[46px] font-normal italic tracking-normal sm:text-[70px] lg:text-[78px] ${italicCls}">${escapeHtml(slide.titleItalic)}</span><br />
          ${escapeHtml(slide.titleLine2)}
        </h1>
        <p class="mt-4 max-w-md text-[14px] font-medium leading-relaxed sm:text-[16px] ${subCls}">
          ${escapeHtml(slide.subtitle)}
        </p>
        <div class="mt-7 flex flex-wrap items-center justify-center gap-3">
          <a
            href="${escapeHtml(slide.primaryCta.href)}"
            ${ctaAttrs(slide.primaryCta)}
            class="inline-flex items-center gap-2 rounded-[6px] px-7 py-3 text-[13px] font-semibold shadow-lg transition ${primaryCls}"
          >
            <span>${escapeHtml(slide.primaryCta.label)}</span>
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </a>
          <a
            href="${escapeHtml(slide.secondaryCta.href)}"
            ${ctaAttrs(slide.secondaryCta)}
            class="inline-flex items-center rounded-[6px] border px-6 py-3 text-[13px] font-semibold backdrop-blur-sm transition ${secondaryCls}"
          >
            ${escapeHtml(slide.secondaryCta.label)}
          </a>
        </div>
      </div>
    `;
      })
      .join('');

    if (wrapper) wrapper.dataset.theme = slides[0].theme || 'dark';

    dotsEl.innerHTML = slides
      .map(
        (_, idx) => `
      <button
        type="button"
        aria-label="Go to slide ${idx + 1}"
        data-hero-dot="${idx}"
        class="h-2.5 rounded-full transition-all duration-300"
      ></button>
    `
      )
      .join('');

    updateHeroDots();

    dotsEl.querySelectorAll('[data-hero-dot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        goToHeroSlide(Number(btn.dataset.heroDot));
        restartHeroAutoplay();
      });
    });

    startHeroAutoplay();
  };

  const updateHeroDots = () => {
    const slides = window.AQUA_HERO_SLIDES || [];
    const isLight = slides[state.heroSlide]?.theme === 'light';
    document.querySelectorAll('[data-hero-dot]').forEach((dot) => {
      const isActive = Number(dot.dataset.heroDot) === state.heroSlide;
      if (isLight) {
        dot.className = `h-2.5 rounded-full transition-all duration-300 ${
          isActive ? 'w-7 bg-ink' : 'w-2.5 bg-ink/25 hover:bg-ink/50'
        }`;
      } else {
        dot.className = `h-2.5 rounded-full transition-all duration-300 ${
          isActive ? 'w-7 bg-white' : 'w-2.5 bg-white/40 hover:bg-white/75'
        }`;
      }
    });
  };

  const goToHeroSlide = (index) => {
    const slides = window.AQUA_HERO_SLIDES || [];
    if (!slides.length) return;
    state.heroSlide = (index + slides.length) % slides.length;
    const activeSlide = slides[state.heroSlide];

    const wrapper = document.getElementById('hero');
    if (wrapper) {
      wrapper.dataset.slide = String(state.heroSlide);
      wrapper.dataset.theme = activeSlide.theme || 'dark';
    }

    document.querySelectorAll('.hero-bg-layer').forEach((img) => {
      img.classList.toggle('is-active', Number(img.dataset.heroBgIdx) === state.heroSlide);
    });

    document.querySelectorAll('.hero-slide').forEach((el) => {
      el.classList.toggle('is-active', Number(el.dataset.heroIdx) === state.heroSlide);
    });

    updateHeroDots();
  };

  const startHeroAutoplay = () => {
    clearInterval(state.heroTimer);
    state.heroTimer = setInterval(() => {
      goToHeroSlide(state.heroSlide + 1);
    }, 6500);
  };

  const restartHeroAutoplay = () => {
    startHeroAutoplay();
  };

  /* -------------------- PRODUCT CARD & GRIDS -------------------- */

  const buildProductCardHtml = (product) => {
    const wished = isWishlisted(product.id);
    const pillLabel =
      product.category === 'accessories'
        ? product.badge || product.placement || 'Gear'
        : product.difficulty || 'Easy';

    return `
      <article class="group relative flex flex-col items-center pb-5 text-center" data-product-card="${escapeHtml(product.id)}">
        <!-- Floating Pedestal Shell (reference silhouette: image peeks out above soft card base) -->
        <div class="pedestal-card-shell relative flex h-full w-full flex-col items-center rounded-[10px] border border-neutral-200/70 bg-mist/90 px-3.5 pb-8 pt-4 sm:px-4">

          <!-- Clean Image Frame rising softly out of the pedestal -->
          <div class="relative -mt-9 w-full overflow-hidden rounded-[8px] border border-neutral-200/75 bg-[#f7f7f5] shadow-sm sm:-mt-11">
            <a href="./product.html?id=${encodeURIComponent(product.id)}" class="block aspect-square overflow-hidden">
              <img
                src="${product.image}"
                alt="${escapeHtml(product.name)}"
                loading="lazy"
                decoding="async"
                class="product-card-img h-full w-full object-cover"
              />
            </a>

            <!-- Minimal Category / Difficulty Badge -->
            <span class="pointer-events-none absolute left-2 top-2 rounded-[4px] bg-white/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-700 shadow-sm backdrop-blur-sm">
              ${escapeHtml(pillLabel)}
            </span>

            <!-- Wishlist Heart -->
            <button
              type="button"
              data-wishlist-toggle="${escapeHtml(product.id)}"
              aria-label="Save ${escapeHtml(product.name)} to wishlist"
              class="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-sm transition hover:scale-105 ${
                wished ? 'text-rose-500' : 'text-neutral-500 hover:text-ink'
              }"
            >
              <svg class="h-3.5 w-3.5 ${wished ? 'fill-current' : 'fill-none'}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            </button>

            <!-- Quick View hover bar -->
            <button
              type="button"
              data-quick-view="${escapeHtml(product.id)}"
              class="absolute inset-x-2.5 bottom-2.5 translate-y-2 rounded-[5px] bg-ink/90 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white opacity-0 backdrop-blur-sm transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-forest"
            >
              Quick View
            </button>
          </div>

          <!-- Title & Price -->
          <a
            href="./product.html?id=${encodeURIComponent(product.id)}"
            class="mt-4 line-clamp-1 px-1 text-[13px] font-semibold text-ink transition hover:text-forest sm:text-[14px]"
          >
            ${escapeHtml(product.name)}
          </a>
          <p class="mt-0.5 text-[11px] text-neutral-400">${escapeHtml(product.unit)}</p>
          <p class="mt-1 text-[13px] font-semibold tabular-nums text-neutral-700">
            ${formatPrice(product.price)}
          </p>

          <!-- Compact Inline Quantity Stepper -->
          <div class="mt-3 inline-flex h-7 items-center overflow-hidden rounded-[5px] border border-neutral-200 bg-white">
            <button
              type="button"
              data-qty-dec
              aria-label="Decrease quantity"
              class="flex h-full w-6 items-center justify-center text-[12px] text-neutral-500 transition hover:bg-mist hover:text-ink"
            >−</button>
            <input
              type="number"
              min="1"
              value="1"
              aria-label="Quantity"
              class="h-full w-7 border-x border-neutral-200 bg-transparent text-center text-[11px] font-semibold tabular-nums text-ink outline-none"
            />
            <button
              type="button"
              data-qty-inc
              aria-label="Increase quantity"
              class="flex h-full w-6 items-center justify-center text-[12px] text-neutral-500 transition hover:bg-mist hover:text-ink"
            >+</button>
          </div>

          <!-- Overlapping Circular Cart Button perched on bottom edge (exact reference signature) -->
          <button
            type="button"
            data-add-to-cart="${escapeHtml(product.id)}"
            aria-label="Add ${escapeHtml(product.name)} to bag"
            class="absolute -bottom-5 left-1/2 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border-2 border-white bg-forest text-white shadow-md transition duration-200 hover:scale-105 hover:bg-ink"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          </button>

        </div>
      </article>
    `;
  };

  const renderHomePopularPicks = () => {
    const plantsGrid = document.getElementById('popular-plants-grid');
    if (plantsGrid) {
      const picks = (window.AQUA_PRODUCTS || []).filter((p) => p.popularPick).slice(0, 4);
      plantsGrid.innerHTML = picks.map(buildProductCardHtml).join('');
    }

    const accGrid = document.getElementById('popular-accessories-grid');
    if (accGrid) {
      const picks = (window.AQUA_ACCESSORIES || []).filter((a) => a.popularPick).slice(0, 4);
      accGrid.innerHTML = picks.map(buildProductCardHtml).join('');
    }
  };

  const getCatalogSource = () => {
    const catalogType = document.body.dataset.catalog;
    if (catalogType === 'accessories') return [...(window.AQUA_ACCESSORIES || [])];
    return [...(window.AQUA_PRODUCTS || [])];
  };

  const getFilteredProducts = () => {
    const products = getCatalogSource();
    const q = state.searchQuery.trim().toLowerCase();

    const filtered = products.filter((p) => {
      const matchesFilter =
        state.activeFilter === 'all' ||
        (p.tags || []).includes(state.activeFilter) ||
        p.placement === state.activeFilter;
      if (!matchesFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.commonName || '').toLowerCase().includes(q) ||
        (p.placement || '').toLowerCase().includes(q) ||
        (p.difficulty || '').toLowerCase().includes(q) ||
        (p.badge || '').toLowerCase().includes(q)
      );
    });

    switch (state.sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }
    return filtered;
  };

  const renderProducts = () => {
    renderHomePopularPicks();

    const grid = document.getElementById('product-grid');
    const countLabel = document.getElementById('results-count');
    if (!grid) return;

    const list = getFilteredProducts();
    if (countLabel) {
      countLabel.textContent = `Showing ${list.length} ${list.length === 1 ? 'item' : 'items'}`;
    }

    if (!list.length) {
      grid.innerHTML = `<div class="col-span-full py-14 text-center text-[14px] text-neutral-500">No items match this filter yet.</div>`;
      return;
    }

    grid.innerHTML = list.map(buildProductCardHtml).join('');
  };

  const setActiveFilter = (filter, shouldScroll = false) => {
    state.activeFilter = filter || 'all';
    document.querySelectorAll('#filter-tabs .filter-tab').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.filter === state.activeFilter);
    });
    renderProducts();

    if (shouldScroll) {
      const target = document.getElementById('best-sellers');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  /* -------------------- CART DRAWER -------------------- */

  const renderCartDrawer = () => {
    const itemsEl = document.getElementById('cart-items-container');
    const subEl = document.getElementById('cart-drawer-subtitle');
    const totalEl = document.getElementById('cart-subtotal-value');
    const shipText = document.getElementById('shipping-progress-text');
    const shipBar = document.getElementById('shipping-progress-bar');
    if (!itemsEl) return;

    const cart = getCart();
    const count = getCartCount();
    const subtotal = getCartSubtotal();
    const threshold = window.AQUA_CONFIG?.freeShippingThreshold || 4500;

    if (subEl) subEl.textContent = `${count} ${count === 1 ? 'item' : 'items'} selected`;
    if (totalEl) totalEl.textContent = formatPrice(subtotal);

    if (shipText && shipBar) {
      const pct = Math.min(100, (subtotal / threshold) * 100);
      shipBar.style.width = `${pct}%`;
      if (subtotal >= threshold) {
        shipText.innerHTML = `<span class="font-semibold text-forest">Unlocked!</span> You qualify for complimentary safe delivery.`;
      } else {
        shipText.innerHTML = `Add <span class="font-semibold text-ink">${formatPrice(threshold - subtotal)}</span> more for free delivery.`;
      }
    }

    if (!cart.length) {
      itemsEl.innerHTML = `
        <div class="flex h-full flex-col items-center justify-center py-16 text-center">
          <div class="flex h-14 w-14 items-center justify-center rounded-full bg-mist text-neutral-400">
            <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          </div>
          <p class="mt-4 text-[14px] font-semibold text-ink">Your bag is empty</p>
          <p class="mt-1 text-[12px] text-neutral-500">Pick a few aquatic plants to preview the cart flow.</p>
          <button type="button" data-close-overlay="cart-drawer" class="mt-5 rounded-full bg-ink px-5 py-2 text-[12px] font-semibold text-white">Browse Plants</button>
        </div>
      `;
      return;
    }

    itemsEl.innerHTML = `
      <div class="divide-y divide-neutral-100">
        ${cart
          .map((item) => {
            const product = getProductById(item.id);
            if (!product) return '';
            return `
            <div class="flex gap-3.5 py-4">
              <img src="${product.image}" alt="${escapeHtml(product.name)}" class="h-20 w-20 shrink-0 rounded-xl border border-neutral-200 bg-[#f7f7f5] object-cover" />
              <div class="flex flex-1 flex-col justify-between">
                <div>
                  <div class="flex items-start justify-between gap-2">
                    <h4 class="text-[13px] font-semibold leading-snug text-ink">${escapeHtml(product.name)}</h4>
                    <button type="button" data-cart-remove="${escapeHtml(product.id)}" aria-label="Remove item" class="text-neutral-400 hover:text-rose-500">
                      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
                    </button>
                  </div>
                  <p class="text-[11px] text-neutral-400">${escapeHtml(product.unit)}</p>
                </div>
                <div class="mt-2 flex items-center justify-between">
                  <div class="inline-flex h-7 items-center rounded-md border border-neutral-200">
                    <button type="button" data-cart-dec="${escapeHtml(product.id)}" class="px-2 text-[13px] text-neutral-500 hover:text-ink">−</button>
                    <span class="min-w-[24px] text-center text-[12px] font-semibold tabular-nums">${item.qty}</span>
                    <button type="button" data-cart-inc="${escapeHtml(product.id)}" class="px-2 text-[13px] text-neutral-500 hover:text-ink">+</button>
                  </div>
                  <span class="text-[13px] font-semibold tabular-nums text-ink">${formatPrice(product.price * item.qty)}</span>
                </div>
              </div>
            </div>
          `;
          })
          .join('')}
      </div>
    `;
  };

  /* -------------------- WISHLIST DRAWER -------------------- */

  const renderWishlistDrawer = () => {
    const itemsEl = document.getElementById('wishlist-items-container');
    const subEl = document.getElementById('wishlist-drawer-subtitle');
    if (!itemsEl) return;

    const ids = getWishlist();
    if (subEl) subEl.textContent = `${ids.length} saved ${ids.length === 1 ? 'plant' : 'plants'}`;

    if (!ids.length) {
      itemsEl.innerHTML = `
        <div class="flex h-full flex-col items-center justify-center py-16 text-center">
          <div class="flex h-14 w-14 items-center justify-center rounded-full bg-mist text-neutral-400">
            <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
          </div>
          <p class="mt-4 text-[14px] font-semibold text-ink">No favorites saved yet</p>
          <p class="mt-1 text-[12px] text-neutral-500">Tap the heart icon on any plant to bookmark it.</p>
        </div>
      `;
      return;
    }

    itemsEl.innerHTML = `
      <div class="divide-y divide-neutral-100">
        ${ids
          .map((id) => {
            const p = getProductById(id);
            if (!p) return '';
            return `
            <div class="flex items-center gap-3.5 py-4">
              <img src="${p.image}" alt="${escapeHtml(p.name)}" class="h-16 w-16 rounded-xl border border-neutral-200 bg-[#f7f7f5] object-cover" />
              <div class="flex-1">
                <h4 class="text-[13px] font-semibold text-ink">${escapeHtml(p.name)}</h4>
                <p class="text-[12px] text-neutral-500">${formatPrice(p.price)}</p>
                <div class="mt-2 flex items-center gap-2">
                  <button type="button" data-wish-to-cart="${escapeHtml(p.id)}" class="rounded-full bg-ink px-3 py-1 text-[11px] font-semibold text-white hover:bg-forest">Add to Bag</button>
                  <button type="button" data-wishlist-toggle="${escapeHtml(p.id)}" class="text-[11px] text-neutral-400 hover:text-rose-500">Remove</button>
                </div>
              </div>
            </div>
          `;
          })
          .join('')}
      </div>
    `;
  };

  /* -------------------- QUICK VIEW MODAL -------------------- */

  const openQuickView = (id) => {
    const product = getProductById(id);
    const content = document.getElementById('quick-view-content');
    if (!product || !content) return;

    const isAccessory = product.category === 'accessories';
    const eyebrowText = isAccessory
      ? `${product.badge || 'Gear'} · In Stock`
      : `${product.placement} · ${product.difficulty}`;
    const specsHtml = isAccessory
      ? `
          <div class="rounded-lg bg-mist px-3 py-2"><span class="block text-neutral-400">${escapeHtml(product.spec1Label || 'Material')}</span><strong class="text-ink">${escapeHtml(product.spec1Value || '—')}</strong></div>
          <div class="rounded-lg bg-mist px-3 py-2"><span class="block text-neutral-400">${escapeHtml(product.spec2Label || 'Spec')}</span><strong class="text-ink">${escapeHtml(product.spec2Value || '—')}</strong></div>
          <div class="rounded-lg bg-mist px-3 py-2"><span class="block text-neutral-400">${escapeHtml(product.spec3Label || 'Size')}</span><strong class="text-ink">${escapeHtml(product.spec3Value || '—')}</strong></div>
          <div class="rounded-lg bg-mist px-3 py-2"><span class="block text-neutral-400">${escapeHtml(product.spec4Label || 'Use')}</span><strong class="text-ink">${escapeHtml(product.spec4Value || '—')}</strong></div>
        `
      : `
          <div class="rounded-lg bg-mist px-3 py-2"><span class="block text-neutral-400">Light</span><strong class="text-ink">${escapeHtml(product.light)}</strong></div>
          <div class="rounded-lg bg-mist px-3 py-2"><span class="block text-neutral-400">CO₂</span><strong class="text-ink">${escapeHtml(product.co2)}</strong></div>
          <div class="rounded-lg bg-mist px-3 py-2"><span class="block text-neutral-400">Growth</span><strong class="text-ink">${escapeHtml(product.growth)}</strong></div>
          <div class="rounded-lg bg-mist px-3 py-2"><span class="block text-neutral-400">Height</span><strong class="text-ink">${escapeHtml(product.height)}</strong></div>
        `;

    content.innerHTML = `
      <button type="button" data-close-overlay="quick-view-modal" aria-label="Close quick view" class="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-neutral-600 shadow-sm hover:bg-ink hover:text-white">
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
      <div class="grid md:grid-cols-2">
        <div class="bg-[#f7f7f5]">
          <img src="${product.image}" alt="${escapeHtml(product.name)}" class="aspect-square h-full w-full object-cover" />
        </div>
        <div class="flex flex-col justify-center p-6 sm:p-8">
          <span class="text-[10px] font-semibold uppercase tracking-[0.22em] text-forest">${escapeHtml(eyebrowText)}</span>
          <h3 class="mt-2 text-2xl font-bold tracking-tight text-ink">${escapeHtml(product.name)}</h3>
          <p class="mt-0.5 text-[12px] text-neutral-500">${escapeHtml(product.commonName)} · ${escapeHtml(product.unit)}</p>
          <p class="mt-4 text-xl font-bold tabular-nums text-ink">${formatPrice(product.price)}</p>
          <p class="mt-3 text-[13px] leading-relaxed text-neutral-600">${escapeHtml(product.description)}</p>

          <div class="mt-5 grid grid-cols-2 gap-2.5 text-[11px]">
            ${specsHtml}
          </div>

          <div class="mt-6 flex items-center gap-2.5">
            <div class="inline-flex h-10 items-center rounded-full border border-neutral-200 bg-white">
              <button type="button" id="qv-dec" class="px-3 text-neutral-600 hover:text-ink">−</button>
              <input id="qv-qty" type="number" min="1" value="1" class="w-8 text-center text-[13px] font-semibold outline-none" />
              <button type="button" id="qv-inc" class="px-3 text-neutral-600 hover:text-ink">+</button>
            </div>
            <button type="button" id="qv-add" class="flex-1 rounded-full bg-ink px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-forest">
              Add to Bag
            </button>
          </div>
          <a href="./product.html?id=${encodeURIComponent(product.id)}" class="mt-3 text-center text-[12px] font-medium text-neutral-500 underline-offset-4 hover:text-ink hover:underline">
            View full product page →
          </a>
        </div>
      </div>
    `;

    const qtyInput = content.querySelector('#qv-qty');
    content.querySelector('#qv-dec').addEventListener('click', () => {
      qtyInput.value = Math.max(1, (parseInt(qtyInput.value, 10) || 1) - 1);
    });
    content.querySelector('#qv-inc').addEventListener('click', () => {
      qtyInput.value = (parseInt(qtyInput.value, 10) || 1) + 1;
    });
    content.querySelector('#qv-add').addEventListener('click', () => {
      addToCart(product.id, parseInt(qtyInput.value, 10) || 1);
      closeOverlay('quick-view-modal');
    });

    openOverlay('quick-view-modal');
  };

  /* -------------------- SEARCH MODAL -------------------- */

  const renderSearchResults = (query = '') => {
    const container = document.getElementById('search-results');
    if (!container) return;

    const q = query.trim().toLowerCase();
    const allItems = window.AQUA_STORE.getAllItems();
    const matches = allItems.filter((p) => {
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.commonName || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        (p.placement || '').toLowerCase().includes(q) ||
        (p.difficulty || '').toLowerCase().includes(q) ||
        (p.badge || '').toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.includes(q))
      );
    });

    if (!matches.length) {
      container.innerHTML = `<p class="py-10 text-center text-[13px] text-neutral-500">No items found for "${escapeHtml(query)}".</p>`;
      return;
    }

    container.innerHTML = matches
      .slice(0, 8)
      .map((p) => {
        const subMeta =
          p.category === 'accessories'
            ? `${p.badge || 'Gear'} · ${formatPrice(p.price)}`
            : `${p.placement} · ${p.difficulty} · ${formatPrice(p.price)}`;
        return `
      <div class="flex items-center justify-between gap-3 rounded-xl p-2.5 transition hover:bg-mist">
        <button type="button" data-search-pick="${escapeHtml(p.id)}" class="flex flex-1 items-center gap-3 text-left">
          <img src="${p.image}" alt="${escapeHtml(p.name)}" class="h-12 w-12 rounded-lg border border-neutral-200 bg-[#f7f7f5] object-cover" />
          <div>
            <p class="text-[13px] font-semibold text-ink">${escapeHtml(p.name)}</p>
            <p class="text-[11px] capitalize text-neutral-500">${escapeHtml(subMeta)}</p>
          </div>
        </button>
        <button type="button" data-search-add="${escapeHtml(p.id)}" class="shrink-0 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-[11px] font-semibold text-ink transition hover:border-ink hover:bg-ink hover:text-white">
          + Add
        </button>
      </div>
    `;
      })
      .join('');
  };

  /* -------------------- ACCESSORIES MODAL LIST -------------------- */

  const renderAccessoriesList = () => {
    const el = document.getElementById('accessories-list');
    if (!el) return;
    el.innerHTML = (window.AQUA_ACCESSORIES_LIST || [])
      .map(
        (item) => `
      <div class="flex items-center justify-between px-4 py-3.5">
        <div>
          <h4 class="text-[13px] font-semibold text-ink">${escapeHtml(item.title)}</h4>
          <p class="text-[11px] text-neutral-500">${escapeHtml(item.subtitle)}</p>
        </div>
        <span class="rounded-full bg-mist px-2.5 py-1 text-[10px] font-semibold text-neutral-600">${escapeHtml(item.count)}</span>
      </div>
    `
      )
      .join('');
  };

  /* -------------------- REVIEWS CAROUSEL -------------------- */

  const renderReviewStars = (rating = 5) =>
    Array.from({ length: 5 }, (_, i) => {
      const filled = i < rating;
      return `<svg class="h-4 w-4 ${filled ? 'fill-amber-400 text-amber-400' : 'fill-neutral-200 text-neutral-200'}" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>`;
    }).join('');

  const renderReviews = (animate = false) => {
    const reviews = getReviews();
    const stage = document.getElementById('review-card-stage');
    const dotsEl = document.getElementById('review-dots');
    const avgEl = document.getElementById('review-avg-score');
    const countEl = document.getElementById('review-count-label');
    if (!stage || !dotsEl || !reviews.length) return;

    state.reviewIndex = (state.reviewIndex + reviews.length) % reviews.length;
    const rev = reviews[state.reviewIndex];

    const avg = (reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / reviews.length).toFixed(1);
    if (avgEl) avgEl.textContent = avg;
    if (countEl) countEl.textContent = `Based on ${reviews.length} preview ${reviews.length === 1 ? 'review' : 'reviews'}`;

    const paint = () => {
      const badgeIcon =
        rev.platform === 'facebook'
          ? `<span class="inline-flex h-5 w-5 items-center justify-center rounded-[4px] bg-[#1877F2] text-white shadow-sm" aria-label="Facebook">
              <svg class="h-3 w-3 fill-current" viewBox="0 0 24 24"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>
            </span>`
          : `<span class="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-neutral-200" aria-label="Google">
              <svg class="h-3 w-3" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.85-.08-1.67-.22-2.46H12v4.66h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.11A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.28 14.29a7.2 7.2 0 0 1 0-4.58V6.6H1.28a12 12 0 0 0 0 10.8l4-3.11z"/><path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.11c.95-2.84 3.6-4.95 6.72-4.95z"/></svg>
            </span>`;
      stage.innerHTML = `
        <div class="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-forest to-ink text-sm font-bold tracking-wide text-white shadow-sm">
          ${escapeHtml(rev.initials || 'AQ')}
        </div>
        <div class="flex items-center justify-center gap-1.5">
          ${badgeIcon}
          <span class="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600">
            <svg class="h-3 w-3 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
            recommends
          </span>
        </div>
        <div class="mt-2 flex items-center justify-center gap-0.5">${renderReviewStars(rev.rating)}</div>
        <p class="mx-auto mt-4 max-w-md text-[14px] leading-relaxed text-neutral-700 sm:text-[15px]">
          “${escapeHtml(rev.text)}”
        </p>
        <p class="mt-4 text-[13px] font-bold text-ink">— ${escapeHtml(rev.author)}${rev.location ? `<span class="font-normal text-neutral-500">, ${escapeHtml(rev.location)}</span>` : ''}</p>
        <p class="mt-0.5 text-[11px] text-neutral-400">${escapeHtml(rev.date)}</p>
      `;

      dotsEl.innerHTML = reviews
        .map(
          (_, idx) => `
        <button type="button" data-review-dot="${idx}" aria-label="Show review ${idx + 1}" class="h-2 rounded-full transition-all ${
            idx === state.reviewIndex ? 'w-6 bg-ink' : 'w-2 bg-neutral-300 hover:bg-neutral-400'
          }"></button>
      `
        )
        .join('');
    };

    if (animate) {
      stage.classList.add('is-swapping');
      setTimeout(() => {
        paint();
        stage.classList.remove('is-swapping');
      }, 180);
    } else {
      paint();
    }
  };

  const renderStarPicker = () => {
    const picker = document.getElementById('star-picker');
    if (!picker) return;
    picker.innerHTML = Array.from({ length: 5 }, (_, i) => {
      const value = i + 1;
      const active = value <= state.selectedRating;
      return `
        <button type="button" data-star-val="${value}" aria-label="${value} stars" class="p-0.5 transition hover:scale-110">
          <svg class="h-6 w-6 ${active ? 'fill-amber-400 text-amber-400' : 'fill-neutral-200 text-neutral-200'}" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
          </svg>
        </button>
      `;
    }).join('');
  };

  /* -------------------- EVENT WIRING -------------------- */

  const bindEvents = () => {
    // Hero controls
    document.getElementById('hero-prev')?.addEventListener('click', () => {
      goToHeroSlide(state.heroSlide - 1);
      restartHeroAutoplay();
    });
    document.getElementById('hero-next')?.addEventListener('click', () => {
      goToHeroSlide(state.heroSlide + 1);
      restartHeroAutoplay();
    });

    // Header overlay triggers
    document.getElementById('open-mobile-menu')?.addEventListener('click', () => openOverlay('mobile-menu-drawer'));
    document.getElementById('open-cart')?.addEventListener('click', () => {
      renderCartDrawer();
      openOverlay('cart-drawer');
    });
    document.getElementById('open-wishlist')?.addEventListener('click', () => {
      renderWishlistDrawer();
      openOverlay('wishlist-drawer');
    });
    document.getElementById('open-search')?.addEventListener('click', () => {
      renderSearchResults('');
      openOverlay('search-modal');
      setTimeout(() => document.getElementById('search-input')?.focus(), 100);
    });
    document.getElementById('open-review-modal')?.addEventListener('click', () => {
      renderStarPicker();
      openOverlay('review-modal');
    });

    // Search typing
    document.getElementById('search-input')?.addEventListener('input', (e) => {
      renderSearchResults(e.target.value);
    });

    // Filter tabs
    document.getElementById('filter-tabs')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-tab');
      if (!btn) return;
      setActiveFilter(btn.dataset.filter, false);
    });

    // Sort select
    document.getElementById('sort-select')?.addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderProducts();
    });

    // Review carousel buttons
    document.getElementById('review-prev')?.addEventListener('click', () => {
      state.reviewIndex -= 1;
      renderReviews(true);
    });
    document.getElementById('review-next')?.addEventListener('click', () => {
      state.reviewIndex += 1;
      renderReviews(true);
    });

    // Star picker
    document.getElementById('star-picker')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-star-val]');
      if (!btn) return;
      state.selectedRating = Number(btn.dataset.starVal);
      renderStarPicker();
    });

    // Review form submit
    document.getElementById('review-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const author = document.getElementById('review-author-input').value.trim();
      const location = document.getElementById('review-location-input').value.trim();
      const text = document.getElementById('review-text-input').value.trim();
      if (!author || !text) return;

      const initials = author
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || '')
        .join('');

      addReview({
        id: `rev-${Date.now()}`,
        author,
        initials: initials || 'AQ',
        location,
        platform: 'google',
        rating: state.selectedRating,
        date: new Date().toISOString().slice(0, 10),
        text,
        verified: true,
      });

      e.target.reset();
      state.selectedRating = 5;
      state.reviewIndex = 0;
      closeOverlay('review-modal');
      showToast('Thanks! Your preview review has been added.');
    });

    // Cart checkout & clear
    document.getElementById('checkout-demo-btn')?.addEventListener('click', () => {
      if (!getCart().length) {
        showToast('Add a plant to your bag first', 'neutral');
        return;
      }
      showToast('Demo checkout complete! Ready to connect payments.');
      closeOverlay('cart-drawer');
    });
    document.getElementById('clear-cart-btn')?.addEventListener('click', () => {
      if (!getCart().length) return;
      clearCart();
      showToast('Shopping bag cleared', 'neutral');
    });

    // Custom Date & Topic Picker Controls for Consultation Form
    const initConsultationPickers = () => {
      const dateBtn = document.getElementById('consult-date-btn');
      const dateMenu = document.getElementById('consult-date-menu');
      const dateInput = document.getElementById('consult-date-value');
      const dateLabel = document.getElementById('consult-date-label');

      const topicBtn = document.getElementById('consult-topic-btn');
      const topicMenu = document.getElementById('consult-topic-menu');
      const topicInput = document.getElementById('consult-topic-value');
      const topicLabel = document.getElementById('consult-topic-label');

      if (dateMenu && dateBtn && dateInput && dateLabel) {
        const days = Array.from({ length: 10 }, (_, i) => {
          const d = new Date();
          d.setDate(d.getDate() + i + 1);
          const iso = d.toISOString().slice(0, 10);
          const friendly =
            i === 0
              ? `Tomorrow (${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`
              : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
          return { iso, friendly };
        });

        dateMenu.innerHTML = days
          .map(
            (day) =>
              `<button type="button" data-date-option="${day.iso}" data-date-label="${escapeHtml(day.friendly)}" class="flex w-full items-center justify-between rounded-[6px] px-3 py-2 text-left text-[13px] hover:bg-mist">
                <span>${escapeHtml(day.friendly)}</span>
                <span class="text-[11px] text-neutral-400">${day.iso}</span>
              </button>`
          )
          .join('');

        dateBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          topicMenu?.classList.add('hidden');
          dateMenu.classList.toggle('hidden');
        });

        dateMenu.addEventListener('click', (ev) => {
          const opt = ev.target.closest('[data-date-option]');
          if (!opt) return;
          dateInput.value = opt.dataset.dateOption;
          dateLabel.textContent = opt.dataset.dateLabel;
          dateBtn.classList.remove('text-neutral-400');
          dateBtn.classList.add('text-ink', 'font-medium');
          dateMenu.classList.add('hidden');
        });
      }

      if (topicBtn && topicMenu && topicInput && topicLabel) {
        topicBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          dateMenu?.classList.add('hidden');
          topicMenu.classList.toggle('hidden');
        });

        topicMenu.addEventListener('click', (ev) => {
          const opt = ev.target.closest('[data-topic-option]');
          if (!opt) return;
          topicInput.value = opt.dataset.topicOption;
          topicLabel.textContent = opt.dataset.topicOption;
          topicMenu.classList.add('hidden');
        });
      }

      document.addEventListener('click', () => {
        dateMenu?.classList.add('hidden');
        topicMenu?.classList.add('hidden');
      });
    };
    initConsultationPickers();

    // Consultation booking form (demo -> also saves into Admin DB consultations list)
    document.getElementById('consultation-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = e.target.elements.name?.value?.trim() || 'Guest';
      const phone = e.target.elements.phone?.value?.trim() || '';
      const date = e.target.elements.date?.value || '';
      const topic = e.target.elements.topic?.value || 'New Tank Setup';

      if (!date) {
        showToast('Please choose a preferred date', 'neutral');
        document.getElementById('consult-date-menu')?.classList.remove('hidden');
        return;
      }

      if (window.AQUA_DB) {
        const db = await window.AQUA_DB.fetchCatalog();
        db.demoConsultations = db.demoConsultations || [];
        db.demoConsultations.unshift({
          id: `CON-${Math.floor(300 + Math.random() * 699)}`,
          name,
          phone,
          date,
          topic,
          status: 'Pending',
        });
        window.AQUA_DB.save(db);
      }

      e.target.reset();
      const dateLabel = document.getElementById('consult-date-label');
      const dateBtn = document.getElementById('consult-date-btn');
      const topicLabel = document.getElementById('consult-topic-label');
      if (dateLabel) dateLabel.textContent = 'Preferred date';
      if (dateBtn) {
        dateBtn.classList.add('text-neutral-400');
        dateBtn.classList.remove('text-ink', 'font-medium');
      }
      if (topicLabel) topicLabel.textContent = 'New Tank Setup';
      showToast(`Thanks ${name}! Consultation requested for ${date}.`);
    });

    // Footer contact form (demo)
    document.getElementById('contact-footer-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = e.target.elements.name?.value?.trim() || 'there';
      e.target.reset();
      showToast(`Thanks ${name}! Your message was sent (demo).`);
    });

    // Newsletter form
    document.getElementById('newsletter-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      e.target.reset();
      showToast('Subscribed to restock alerts (demo)');
    });

    // Back to top button
    const backBtn = document.getElementById('back-to-top');
    window.addEventListener('scroll', () => {
      if (!backBtn) return;
      backBtn.classList.toggle('is-visible', window.scrollY > 420);
    });
    backBtn?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Close overlays on backdrop click
    document.querySelectorAll('.drawer-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeOverlay(backdrop.id);
      });
    });

    // Escape key closes overlays
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllOverlays();
    });

    // Delegated click handler for dynamic elements
    document.addEventListener('click', (e) => {
      const closeBtn = e.target.closest('[data-close-overlay]');
      if (closeBtn) {
        closeOverlay(closeBtn.dataset.closeOverlay);
      }

      const accBtn = e.target.closest('[data-open-accessories]');
      if (accBtn) {
        e.preventDefault();
        window.location.href = './accessories.html';
        return;
      }

      const navFilter = e.target.closest('[data-nav-filter]');
      if (navFilter) {
        e.preventDefault();
        const f = navFilter.dataset.navFilter || 'all';
        if (document.body.dataset.catalog === 'plants' && document.getElementById('product-grid')) {
          setActiveFilter(f, false);
        } else {
          window.location.href = f === 'all' ? './plants.html' : `./plants.html?filter=${encodeURIComponent(f)}`;
        }
        return;
      }

      const reviewDot = e.target.closest('[data-review-dot]');
      if (reviewDot) {
        state.reviewIndex = Number(reviewDot.dataset.reviewDot);
        renderReviews(true);
        return;
      }

      // Product card inline quantity controls
      const card = e.target.closest('[data-product-card]');
      if (e.target.closest('[data-qty-dec]') && card) {
        const input = card.querySelector('input[type="number"]');
        if (input) input.value = Math.max(1, (parseInt(input.value, 10) || 1) - 1);
        return;
      }
      if (e.target.closest('[data-qty-inc]') && card) {
        const input = card.querySelector('input[type="number"]');
        if (input) input.value = (parseInt(input.value, 10) || 1) + 1;
        return;
      }

      const addBtn = e.target.closest('[data-add-to-cart]');
      if (addBtn) {
        const qtyInput = addBtn.closest('[data-product-card]')?.querySelector('input[type="number"]');
        const qty = Math.max(1, parseInt(qtyInput?.value || '1', 10) || 1);
        addToCart(addBtn.dataset.addToCart, qty);
        if (qtyInput) qtyInput.value = 1;
        return;
      }

      const wishBtn = e.target.closest('[data-wishlist-toggle]');
      if (wishBtn) {
        toggleWishlist(wishBtn.dataset.wishlistToggle);
        return;
      }

      const wishToCart = e.target.closest('[data-wish-to-cart]');
      if (wishToCart) {
        addToCart(wishToCart.dataset.wishToCart, 1);
        return;
      }

      const qvBtn = e.target.closest('[data-quick-view]');
      if (qvBtn) {
        openQuickView(qvBtn.dataset.quickView);
        return;
      }

      const searchPick = e.target.closest('[data-search-pick]');
      if (searchPick) {
        closeOverlay('search-modal');
        openQuickView(searchPick.dataset.searchPick);
        return;
      }

      const searchAdd = e.target.closest('[data-search-add]');
      if (searchAdd) {
        addToCart(searchAdd.dataset.searchAdd, 1);
        return;
      }

      // Cart drawer quantity actions
      const cartDec = e.target.closest('[data-cart-dec]');
      if (cartDec) {
        const item = getCart().find((i) => i.id === cartDec.dataset.cartDec);
        if (item) updateCartQty(item.id, item.qty - 1);
        return;
      }
      const cartInc = e.target.closest('[data-cart-inc]');
      if (cartInc) {
        const item = getCart().find((i) => i.id === cartInc.dataset.cartInc);
        if (item) updateCartQty(item.id, item.qty + 1);
        return;
      }
      const cartRemove = e.target.closest('[data-cart-remove]');
      if (cartRemove) {
        removeFromCart(cartRemove.dataset.cartRemove);
      }
    });

    // Global state event listeners
    document.addEventListener('aqua:cart-updated', () => {
      syncHeaderCounts();
      renderCartDrawer();
    });
    document.addEventListener('aqua:wishlist-updated', () => {
      syncHeaderCounts();
      renderProducts();
      renderWishlistDrawer();
    });
    document.addEventListener('aqua:reviews-updated', () => {
      renderReviews(false);
    });
  };

  /* -------------------- WAVY UNDERLINE SCROLL DRAW -------------------- */

  const initWaveUnderlines = () => {
    const rules = document.querySelectorAll('.section-rule');
    if (!rules.length) return;

    rules.forEach((el) => {
      el.innerHTML = `
        <svg viewBox="0 0 124 12" aria-hidden="true">
          <path d="M2 6C10 1 18 1 26 6C34 11 42 11 50 6C58 1 66 1 74 6C82 11 90 11 98 6C106 1 114 1 122 6" />
        </svg>
      `;
      const path = el.querySelector('path');
      if (path && typeof path.getTotalLength === 'function') {
        const len = Math.ceil(path.getTotalLength());
        path.style.strokeDasharray = `${len}`;
        path.style.strokeDashoffset = `${len}`;
      }
    });

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      rules.forEach((el) => {
        el.classList.add('is-drawn');
        const path = el.querySelector('path');
        if (path) path.style.strokeDashoffset = '0';
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const path = entry.target.querySelector('path');
            entry.target.classList.add('is-drawn');
            if (path) path.style.strokeDashoffset = '0';
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35, rootMargin: '0px 0px -40px 0px' }
    );

    rules.forEach((el) => observer.observe(el));
  };

  /* -------------------- RAPID SCROLL REVEAL ANIMATIONS -------------------- */

  const initRevealAnimations = () => {
    const selectors = [
      '#consultation .grid > div',
      '#about .grid > div',
      '#categories .category-card',
      '#popular-plants-grid article',
      '#popular-accessories-grid article',
      '#product-grid article',
      '#services .max-w-xl',
      '#reviews .grid > div',
      'main > .grid > div',
      'footer > div',
    ];

    const targets = [];
    selectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => {
        if (!targets.includes(el)) targets.push(el);
      });
    });

    if (!targets.length) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        let staggerIdx = 0;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            el.style.transitionDelay = `${Math.min(staggerIdx * 45, 220)}ms`;
            el.classList.add('is-revealed');
            observer.unobserve(el);
            staggerIdx += 1;
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    targets.forEach((el) => {
      el.classList.add('reveal-item');
      observer.observe(el);
    });
  };

  /* -------------------- INIT -------------------- */

  const init = () => {
    const cfg = window.AQUA_CONFIG || {};
    const annEl = document.getElementById('announcement-text');
    const locEl = document.getElementById('utility-location');
    const yearEl = document.getElementById('footer-year');

    if (annEl && cfg.supportHours) annEl.textContent = cfg.supportHours;
    if (locEl && cfg.location) locEl.textContent = cfg.location;
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // Honor ?filter=... on dedicated catalog pages (plants.html / accessories.html)
    const params = new URLSearchParams(window.location.search);
    const initialFilter = params.get('filter');
    if (initialFilter && document.getElementById('filter-tabs')) {
      const validTab = document.querySelector(`#filter-tabs .filter-tab[data-filter="${initialFilter}"]`);
      if (validTab) {
        state.activeFilter = initialFilter;
        document.querySelectorAll('#filter-tabs .filter-tab').forEach((btn) => {
          btn.classList.toggle('is-active', btn.dataset.filter === initialFilter);
        });
      }
    }

    // Bind inline catalog search input if present
    document.getElementById('catalog-search')?.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderProducts();
    });

    renderHero();
    renderProducts();
    renderAccessoriesList();
    renderReviews(false);
    syncHeaderCounts();
    initWaveUnderlines();
    initRevealAnimations();
    bindEvents();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
