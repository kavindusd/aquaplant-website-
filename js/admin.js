/**
 * Stillwater Aqua — CRUD Demo Admin Controller
 * Reads ./data/catalog.json (or live localStorage edits) and persists changes
 * so edits immediately reflect across the storefront preview.
 */

(function () {
  const { formatPrice, showToast } = window.AQUA_STORE;

  let db = null;
  let activeTab = 'overview';
  let searchQuery = '';
  let filterValue = 'all';

  const escapeHtml = (str) =>
    String(str ?? '').replace(/[&<>"']/g, (ch) => {
      const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
      return map[ch];
    });

  const slugify = (str) =>
    String(str || 'item')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `item-${Date.now()}`;

  const saveDb = (msg) => {
    window.AQUA_DB.save(db);
    syncSidebarBadges();
    renderTab();
    if (msg) showToast(msg);
  };

  const openModal = (html) => {
    const backdrop = document.getElementById('admin-modal');
    const card = document.getElementById('admin-modal-card');
    if (!backdrop || !card) return;
    card.innerHTML = html;
    backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    const backdrop = document.getElementById('admin-modal');
    if (!backdrop) return;
    backdrop.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  const syncSidebarBadges = () => {
    if (!db) return;
    document.getElementById('nav-count-plants').textContent = (db.plants || []).length;
    document.getElementById('nav-count-accessories').textContent = (db.accessories || []).length;
    document.getElementById('nav-count-orders').textContent = (db.demoOrders || []).length;
    document.getElementById('nav-count-consultations').textContent = (db.demoConsultations || []).length;

    document.querySelectorAll('#admin-nav .admin-tab').forEach((btn) => {
      const isActive = btn.dataset.tab === activeTab;
      btn.className = `admin-tab flex shrink-0 items-center justify-between gap-2.5 rounded-[8px] px-3.5 py-2.5 text-left text-[13px] transition ${
        isActive
          ? 'bg-ink font-semibold text-white shadow-sm'
          : 'font-medium text-neutral-600 hover:bg-white hover:text-ink'
      }`;
    });
  };

  /* -------------------- TAB RENDERERS -------------------- */

  const renderOverview = () => {
    const plants = db.plants || [];
    const acc = db.accessories || [];
    const orders = db.demoOrders || [];
    const consults = db.demoConsultations || [];
    const lowStock = [...plants, ...acc].filter((i) => Number(i.stock ?? 10) <= 10);
    const pendingOrders = orders.filter((o) => o.status === 'Packing' || o.status === 'Pending').length;
    const pendingConsults = consults.filter((c) => c.status === 'Pending').length;

    return `
      <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-ink">Dashboard Overview</h1>
          <p class="mt-0.5 text-[13px] text-neutral-500">Live demo console connected to <code class="rounded bg-white px-1.5 py-0.5 text-[11px] text-forest">data/catalog.json</code> &amp; browser storage.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" data-open-plant-form="" class="rounded-[6px] bg-forest px-4 py-2 text-[12px] font-semibold text-white transition hover:bg-forest-dark">+ Add Plant</button>
          <button type="button" data-open-acc-form="" class="rounded-[6px] bg-ink px-4 py-2 text-[12px] font-semibold text-white transition hover:bg-black">+ Add Accessory</button>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div class="rounded-[10px] border border-neutral-200/80 bg-white p-5 shadow-sm">
          <span class="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">Plants</span>
          <p class="mt-2 text-2xl font-bold text-ink">${plants.length}</p>
          <p class="mt-1 text-[11px] text-forest">${plants.filter((p) => p.popularPick).length} Popular Picks</p>
        </div>
        <div class="rounded-[10px] border border-neutral-200/80 bg-white p-5 shadow-sm">
          <span class="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">Accessories</span>
          <p class="mt-2 text-2xl font-bold text-ink">${acc.length}</p>
          <p class="mt-1 text-[11px] text-neutral-500">${acc.filter((a) => a.popularPick).length} Popular Picks</p>
        </div>
        <div class="rounded-[10px] border border-neutral-200/80 bg-white p-5 shadow-sm">
          <span class="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">Orders</span>
          <p class="mt-2 text-2xl font-bold text-ink">${orders.length}</p>
          <p class="mt-1 text-[11px] text-amber-600">${pendingOrders} awaiting dispatch</p>
        </div>
        <div class="rounded-[10px] border border-neutral-200/80 bg-white p-5 shadow-sm">
          <span class="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">Consultations</span>
          <p class="mt-2 text-2xl font-bold text-ink">${consults.length}</p>
          <p class="mt-1 text-[11px] text-blue-600">${pendingConsults} pending reply</p>
        </div>
      </div>

      <div class="grid gap-6 lg:grid-cols-2">
        <!-- Low Stock Watchlist -->
        <div class="rounded-[10px] border border-neutral-200/80 bg-white p-5 shadow-sm">
          <div class="flex items-center justify-between">
            <h2 class="text-[15px] font-bold text-ink">Low Stock Watchlist (≤ 10)</h2>
            <button type="button" data-goto-tab="plants" class="text-[12px] font-medium text-forest hover:underline">Manage →</button>
          </div>
          <div class="mt-4 divide-y divide-neutral-100">
            ${
              lowStock.length
                ? lowStock
                    .map(
                      (i) => `
                  <div class="flex items-center justify-between py-2.5 text-[13px]">
                    <div class="flex items-center gap-3">
                      <img src="${escapeHtml(i.image)}" alt="" class="h-9 w-9 rounded-[6px] border border-neutral-200 bg-mist object-cover" />
                      <div>
                        <p class="font-semibold text-ink">${escapeHtml(i.name)}</p>
                        <p class="text-[11px] text-neutral-400">${escapeHtml(i.sku || i.id)}</p>
                      </div>
                    </div>
                    <span class="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">${Number(i.stock ?? 0)} left</span>
                  </div>
                `
                    )
                    .join('')
                : '<p class="py-6 text-center text-[13px] text-neutral-400">All items are well stocked.</p>'
            }
          </div>
        </div>

        <!-- Recent Consultations -->
        <div class="rounded-[10px] border border-neutral-200/80 bg-white p-5 shadow-sm">
          <div class="flex items-center justify-between">
            <h2 class="text-[15px] font-bold text-ink">Recent Consultations</h2>
            <button type="button" data-goto-tab="consultations" class="text-[12px] font-medium text-forest hover:underline">View all →</button>
          </div>
          <div class="mt-4 divide-y divide-neutral-100">
            ${
              consults.length
                ? consults
                    .slice(0, 4)
                    .map(
                      (c) => `
                  <div class="flex items-center justify-between py-2.5 text-[13px]">
                    <div>
                      <p class="font-semibold text-ink">${escapeHtml(c.name)}</p>
                      <p class="text-[11px] text-neutral-500">${escapeHtml(c.topic)} · ${escapeHtml(c.date)}</p>
                    </div>
                    <span class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      c.status === 'Confirmed'
                        ? 'bg-emerald-50 text-forest'
                        : c.status === 'Completed'
                        ? 'bg-neutral-100 text-neutral-600'
                        : 'bg-blue-50 text-blue-600'
                    }">${escapeHtml(c.status)}</span>
                  </div>
                `
                    )
                    .join('')
                : '<p class="py-6 text-center text-[13px] text-neutral-400">No consultation requests yet.</p>'
            }
          </div>
        </div>
      </div>
    `;
  };

  const renderCatalogTab = (type) => {
    const isAcc = type === 'accessories';
    const items = isAcc ? db.accessories || [] : db.plants || [];
    const q = searchQuery.trim().toLowerCase();
    const filtered = items.filter((item) => {
      const matchFilter =
        filterValue === 'all' ||
        (filterValue === 'popular' && item.popularPick) ||
        item.placement === filterValue;
      if (!matchFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.commonName || '').toLowerCase().includes(q) ||
        (item.sku || '').toLowerCase().includes(q)
      );
    });

    const filterOptions = isAcc
      ? [
          ['all', 'All'],
          ['popular', 'Popular Picks'],
          ['co2', 'CO₂'],
          ['tools', 'Tools'],
          ['substrates', 'Soil'],
          ['glassware', 'Glassware'],
        ]
      : [
          ['all', 'All'],
          ['popular', 'Popular Picks'],
          ['foreground', 'Foreground'],
          ['midground', 'Midground'],
          ['background', 'Background'],
        ];

    return `
      <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-ink">${isAcc ? 'Accessories Catalog' : 'Aquatic Plants Catalog'}</h1>
          <p class="mt-0.5 text-[13px] text-neutral-500">Add, edit, toggle Popular Picks, adjust stock/prices, or delete items.</p>
        </div>
        <button
          type="button"
          ${isAcc ? 'data-open-acc-form=""' : 'data-open-plant-form=""'}
          class="inline-flex items-center gap-1.5 rounded-[6px] bg-forest px-4 py-2 text-[12px] font-semibold text-white shadow-sm transition hover:bg-forest-dark"
        >
          <span>+ Add ${isAcc ? 'Accessory' : 'Plant'}</span>
        </button>
      </div>

      <!-- Filter & Search Toolbar -->
      <div class="flex flex-col gap-3 rounded-[10px] border border-neutral-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div class="flex flex-wrap gap-1.5">
          ${filterOptions
            .map(
              ([val, label]) => `
            <button type="button" data-admin-filter="${val}" class="rounded-[6px] border px-3 py-1 text-[12px] font-medium transition ${
                filterValue === val
                  ? 'border-ink bg-ink text-white'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:border-ink'
              }">${label}</button>
          `
            )
            .join('')}
        </div>
        <input
          id="admin-search-input"
          type="text"
          value="${escapeHtml(searchQuery)}"
          placeholder="Search name or SKU..."
          class="w-full rounded-[6px] border border-neutral-200 px-3.5 py-1.5 text-[12px] outline-none focus:border-forest sm:w-56"
        />
      </div>

      <!-- Items Table -->
      <div class="overflow-hidden rounded-[10px] border border-neutral-200/80 bg-white shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-[13px]">
            <thead class="border-b border-neutral-200 bg-mist text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              <tr>
                <th class="px-4 py-3">Product</th>
                <th class="px-4 py-3">Zone / Type</th>
                <th class="px-4 py-3">Price</th>
                <th class="px-4 py-3">Stock</th>
                <th class="px-4 py-3 text-center">Popular Pick</th>
                <th class="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-neutral-100">
              ${
                filtered.length
                  ? filtered
                      .map(
                        (item) => `
                  <tr class="transition hover:bg-mist/50">
                    <td class="px-4 py-3">
                      <div class="flex items-center gap-3">
                        <img src="${escapeHtml(item.image)}" alt="" class="h-11 w-11 shrink-0 rounded-[6px] border border-neutral-200 bg-[#f7f7f5] object-cover" />
                        <div>
                          <p class="font-semibold text-ink">${escapeHtml(item.name)}</p>
                          <p class="text-[11px] text-neutral-400">${escapeHtml(item.sku || item.id)} · ${escapeHtml(item.unit)}</p>
                        </div>
                      </div>
                    </td>
                    <td class="px-4 py-3 capitalize text-neutral-600">${escapeHtml(item.badge || item.placement || '—')}</td>
                    <td class="px-4 py-3 font-semibold tabular-nums text-ink">${formatPrice(item.price)}</td>
                    <td class="px-4 py-3 tabular-nums">
                      <span class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        Number(item.stock ?? 0) <= 10 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-forest'
                      }">${Number(item.stock ?? 0)}</span>
                    </td>
                    <td class="px-4 py-3 text-center">
                      <button
                        type="button"
                        data-toggle-popular="${type}:${escapeHtml(item.id)}"
                        class="inline-flex h-6 w-11 items-center rounded-full p-0.5 transition ${
                          item.popularPick ? 'justify-end bg-forest' : 'justify-start bg-neutral-200'
                        }"
                        aria-label="Toggle popular pick"
                      >
                        <span class="h-5 w-5 rounded-full bg-white shadow-sm"></span>
                      </button>
                    </td>
                    <td class="px-4 py-3 text-right">
                      <div class="inline-flex items-center gap-2">
                        <button
                          type="button"
                          ${isAcc ? `data-open-acc-form="${escapeHtml(item.id)}"` : `data-open-plant-form="${escapeHtml(item.id)}"`}
                          class="rounded-[5px] border border-neutral-200 px-2.5 py-1 text-[11px] font-semibold text-ink transition hover:border-ink"
                        >Edit</button>
                        <button
                          type="button"
                          data-delete-item="${type}:${escapeHtml(item.id)}"
                          class="rounded-[5px] border border-rose-200 px-2.5 py-1 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-50"
                        >Delete</button>
                      </div>
                    </td>
                  </tr>
                `
                      )
                      .join('')
                  : `<tr><td colspan="6" class="px-4 py-10 text-center text-neutral-400">No items match your search.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  };

  const renderOrdersTab = () => {
    const orders = db.demoOrders || [];
    const statuses = ['Packing', 'Shipped', 'Delivered', 'Cancelled'];
    return `
      <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-ink">Demo Orders</h1>
          <p class="mt-0.5 text-[13px] text-neutral-500">Update fulfillment status, create sample orders, or remove records.</p>
        </div>
        <button type="button" id="add-demo-order-btn" class="rounded-[6px] bg-ink px-4 py-2 text-[12px] font-semibold text-white transition hover:bg-forest">+ Add Demo Order</button>
      </div>

      <div class="overflow-hidden rounded-[10px] border border-neutral-200/80 bg-white shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-[13px]">
            <thead class="border-b border-neutral-200 bg-mist text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              <tr>
                <th class="px-4 py-3">Order</th>
                <th class="px-4 py-3">Customer</th>
                <th class="px-4 py-3">Items</th>
                <th class="px-4 py-3">Total</th>
                <th class="px-4 py-3">Status</th>
                <th class="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-neutral-100">
              ${
                orders.length
                  ? orders
                      .map(
                        (o) => `
                  <tr>
                    <td class="px-4 py-3 font-semibold text-ink">${escapeHtml(o.id)}<span class="block text-[11px] font-normal text-neutral-400">${escapeHtml(o.date)}</span></td>
                    <td class="px-4 py-3">${escapeHtml(o.customer)}<span class="block text-[11px] text-neutral-400">${escapeHtml(o.city)} · ${escapeHtml(o.payment)}</span></td>
                    <td class="px-4 py-3">${Number(o.itemsCount || 1)}</td>
                    <td class="px-4 py-3 font-semibold tabular-nums">${formatPrice(o.total)}</td>
                    <td class="px-4 py-3">
                      <select data-order-status="${escapeHtml(o.id)}" class="rounded-[6px] border border-neutral-200 bg-white px-2.5 py-1 text-[12px] font-medium outline-none focus:border-forest">
                        ${statuses.map((s) => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                      </select>
                    </td>
                    <td class="px-4 py-3 text-right">
                      <button type="button" data-delete-item="demoOrders:${escapeHtml(o.id)}" class="rounded-[5px] border border-rose-200 px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50">Delete</button>
                    </td>
                  </tr>
                `
                      )
                      .join('')
                  : `<tr><td colspan="6" class="px-4 py-10 text-center text-neutral-400">No orders yet.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  };

  const renderConsultationsTab = () => {
    const list = db.demoConsultations || [];
    const statuses = ['Pending', 'Confirmed', 'Completed'];
    return `
      <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-ink">Consultation Bookings</h1>
          <p class="mt-0.5 text-[13px] text-neutral-500">Bookings submitted from the homepage form appear here automatically.</p>
        </div>
        <button type="button" id="add-demo-consult-btn" class="rounded-[6px] bg-ink px-4 py-2 text-[12px] font-semibold text-white transition hover:bg-forest">+ Add Booking</button>
      </div>

      <div class="overflow-hidden rounded-[10px] border border-neutral-200/80 bg-white shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-[13px]">
            <thead class="border-b border-neutral-200 bg-mist text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              <tr>
                <th class="px-4 py-3">ID</th>
                <th class="px-4 py-3">Customer</th>
                <th class="px-4 py-3">Topic</th>
                <th class="px-4 py-3">Preferred Date</th>
                <th class="px-4 py-3">Status</th>
                <th class="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-neutral-100">
              ${
                list.length
                  ? list
                      .map(
                        (c) => `
                  <tr>
                    <td class="px-4 py-3 font-semibold text-ink">${escapeHtml(c.id)}</td>
                    <td class="px-4 py-3">${escapeHtml(c.name)}<span class="block text-[11px] text-neutral-400">${escapeHtml(c.phone)}</span></td>
                    <td class="px-4 py-3">${escapeHtml(c.topic)}</td>
                    <td class="px-4 py-3 tabular-nums">${escapeHtml(c.date)}</td>
                    <td class="px-4 py-3">
                      <select data-consult-status="${escapeHtml(c.id)}" class="rounded-[6px] border border-neutral-200 bg-white px-2.5 py-1 text-[12px] font-medium outline-none focus:border-forest">
                        ${statuses.map((s) => `<option value="${s}" ${c.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                      </select>
                    </td>
                    <td class="px-4 py-3 text-right">
                      <button type="button" data-delete-item="demoConsultations:${escapeHtml(c.id)}" class="rounded-[5px] border border-rose-200 px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50">Delete</button>
                    </td>
                  </tr>
                `
                      )
                      .join('')
                  : `<tr><td colspan="6" class="px-4 py-10 text-center text-neutral-400">No consultation bookings yet.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  };

  const renderContentTab = () => {
    const services = db.services || [];
    const reviews = db.reviews || [];
    return `
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-ink">Services &amp; Reviews</h1>
        <p class="mt-0.5 text-[13px] text-neutral-500">Manage service packages and customer testimonials.</p>
      </div>

      <!-- Services CRUD -->
      <div class="rounded-[10px] border border-neutral-200/80 bg-white p-5 shadow-sm">
        <div class="flex items-center justify-between">
          <h2 class="text-[16px] font-bold text-ink">Services (${services.length})</h2>
          <button type="button" data-open-service-form="" class="rounded-[6px] bg-forest px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-forest-dark">+ Add Service</button>
        </div>
        <div class="mt-4 grid gap-4 md:grid-cols-3">
          ${services
            .map(
              (s) => `
            <div class="flex flex-col justify-between rounded-[8px] border border-neutral-200 p-4">
              <div>
                <span class="text-[11px] font-bold text-blue-500">${escapeHtml(s.number)}</span>
                <h3 class="mt-1 font-bold text-ink">${escapeHtml(s.title)}</h3>
                <p class="mt-1 text-[12px] leading-relaxed text-neutral-500">${escapeHtml(s.description)}</p>
              </div>
              <div class="mt-4 flex gap-2">
                <button type="button" data-open-service-form="${escapeHtml(s.id)}" class="rounded-[5px] border border-neutral-200 px-2.5 py-1 text-[11px] font-semibold hover:border-ink">Edit</button>
                <button type="button" data-delete-item="services:${escapeHtml(s.id)}" class="rounded-[5px] border border-rose-200 px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50">Delete</button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <!-- Reviews CRUD -->
      <div class="rounded-[10px] border border-neutral-200/80 bg-white p-5 shadow-sm">
        <div class="flex items-center justify-between">
          <h2 class="text-[16px] font-bold text-ink">Customer Reviews (${reviews.length})</h2>
          <button type="button" data-open-review-form="" class="rounded-[6px] bg-ink px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-forest">+ Add Review</button>
        </div>
        <div class="mt-4 divide-y divide-neutral-100">
          ${reviews
            .map(
              (r) => `
            <div class="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center">
              <div>
                <p class="text-[13px] font-semibold text-ink">${escapeHtml(r.author)} <span class="font-normal text-neutral-400">· ${escapeHtml(r.location || 'Customer')} · ${Number(r.rating || 5)}★ (${escapeHtml(r.platform)})</span></p>
                <p class="mt-0.5 text-[12px] text-neutral-600">“${escapeHtml(r.text)}”</p>
              </div>
              <div class="flex shrink-0 gap-2">
                <button type="button" data-open-review-form="${escapeHtml(r.id)}" class="rounded-[5px] border border-neutral-200 px-2.5 py-1 text-[11px] font-semibold hover:border-ink">Edit</button>
                <button type="button" data-delete-item="reviews:${escapeHtml(r.id)}" class="rounded-[5px] border border-rose-200 px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50">Delete</button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  };

  const renderSettingsTab = () => {
    const m = db.meta || {};
    return `
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-ink">Store Settings</h1>
        <p class="mt-0.5 text-[13px] text-neutral-500">Update contact details, currency, delivery threshold, and WhatsApp channel URL.</p>
      </div>

      <form id="admin-settings-form" class="grid gap-4 rounded-[10px] border border-neutral-200/80 bg-white p-6 shadow-sm sm:grid-cols-2">
        <div>
          <label class="block text-[12px] font-semibold text-ink">Brand Name</label>
          <input name="brandName" type="text" value="${escapeHtml(m.brandName)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3.5 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div>
          <label class="block text-[12px] font-semibold text-ink">Currency Symbol</label>
          <input name="currency" type="text" value="${escapeHtml(m.currency)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3.5 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div>
          <label class="block text-[12px] font-semibold text-ink">Location</label>
          <input name="location" type="text" value="${escapeHtml(m.location)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3.5 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div>
          <label class="block text-[12px] font-semibold text-ink">Phone</label>
          <input name="phone" type="text" value="${escapeHtml(m.phone)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3.5 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div>
          <label class="block text-[12px] font-semibold text-ink">Email</label>
          <input name="email" type="email" value="${escapeHtml(m.email)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3.5 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div>
          <label class="block text-[12px] font-semibold text-ink">Free Shipping Threshold</label>
          <input name="freeShippingThreshold" type="number" value="${Number(m.freeShippingThreshold || 4500)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3.5 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div class="sm:col-span-2">
          <label class="block text-[12px] font-semibold text-ink">Announcement Strip Text</label>
          <input name="supportHours" type="text" value="${escapeHtml(m.supportHours)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3.5 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div class="sm:col-span-2">
          <label class="block text-[12px] font-semibold text-ink">WhatsApp Channel URL</label>
          <input name="whatsappChannelUrl" type="url" value="${escapeHtml(m.whatsappChannelUrl || 'https://whatsapp.com/channel/example')}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3.5 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div class="sm:col-span-2">
          <button type="submit" class="rounded-[6px] bg-ink px-6 py-2.5 text-[13px] font-semibold text-white transition hover:bg-forest">Save Settings</button>
        </div>
      </form>
    `;
  };

  const renderTab = () => {
    const root = document.getElementById('admin-view-root');
    if (!root || !db) return;

    if (activeTab === 'overview') root.innerHTML = renderOverview();
    else if (activeTab === 'plants') root.innerHTML = renderCatalogTab('plants');
    else if (activeTab === 'accessories') root.innerHTML = renderCatalogTab('accessories');
    else if (activeTab === 'orders') root.innerHTML = renderOrdersTab();
    else if (activeTab === 'consultations') root.innerHTML = renderConsultationsTab();
    else if (activeTab === 'content') root.innerHTML = renderContentTab();
    else if (activeTab === 'settings') root.innerHTML = renderSettingsTab();
  };

  /* -------------------- CRUD MODALS -------------------- */

  const openPlantForm = (id = '') => {
    const existing = id ? (db.plants || []).find((p) => p.id === id) : null;
    const p = existing || {
      id: '',
      sku: `PLT-0${(db.plants || []).length + 1}`,
      name: '',
      commonName: '',
      placement: 'midground',
      price: 350,
      stock: 20,
      unit: 'Pot (5–6 stems)',
      image: './assets/images/plants/anubias-nana.jpeg',
      light: 'Low – Medium',
      co2: 'Optional',
      growth: 'Moderate',
      difficulty: 'Easy',
      temp: '20–28°C',
      height: '10–25 cm',
      popularPick: false,
      description: '',
    };

    const imagePresets = (window.AQUA_PRODUCTS || []).map((x) => x.image);

    openModal(`
      <div class="flex items-center justify-between border-b border-neutral-100 pb-4">
        <h3 class="text-lg font-bold text-ink">${existing ? 'Edit Plant' : 'Add New Plant'}</h3>
        <button type="button" data-close-admin-modal class="rounded-full p-1 text-neutral-400 hover:bg-neutral-100 hover:text-ink">
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </div>
      <form id="plant-crud-form" data-edit-id="${escapeHtml(id)}" class="mt-4 grid gap-3.5 sm:grid-cols-2">
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Botanical Name *</label>
          <input name="name" required value="${escapeHtml(p.name)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Common Name</label>
          <input name="commonName" value="${escapeHtml(p.commonName)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">SKU</label>
          <input name="sku" value="${escapeHtml(p.sku)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Unit</label>
          <input name="unit" value="${escapeHtml(p.unit)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Price (${escapeHtml(db.meta?.currency || 'Rs.')}) *</label>
          <input name="price" type="number" min="0" required value="${Number(p.price)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Stock *</label>
          <input name="stock" type="number" min="0" required value="${Number(p.stock ?? 20)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Tank Zone</label>
          <select name="placement" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest">
            ${['foreground', 'midground', 'background']
              .map((z) => `<option value="${z}" ${p.placement === z ? 'selected' : ''}>${z}</option>`)
              .join('')}
          </select>
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Difficulty</label>
          <select name="difficulty" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest">
            ${['Very Easy', 'Easy', 'Moderate']
              .map((d) => `<option value="${d}" ${p.difficulty === d ? 'selected' : ''}>${d}</option>`)
              .join('')}
          </select>
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Light</label>
          <input name="light" value="${escapeHtml(p.light)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">CO₂</label>
          <input name="co2" value="${escapeHtml(p.co2)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div class="sm:col-span-2">
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Image Path (or pick studio preset)</label>
          <div class="mt-1 flex gap-2">
            <input id="crud-img-input" name="image" value="${escapeHtml(p.image)}" class="flex-1 rounded-[6px] border border-neutral-200 px-3 py-2 text-[12px] outline-none focus:border-forest" />
            <select id="crud-img-preset" class="w-40 rounded-[6px] border border-neutral-200 px-2 py-2 text-[12px] outline-none">
              <option value="">Studio presets...</option>
              ${imagePresets.map((img) => `<option value="${escapeHtml(img)}">${escapeHtml(img.split('/').pop())}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="sm:col-span-2">
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Description</label>
          <textarea name="description" rows="2" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest">${escapeHtml(p.description)}</textarea>
        </div>
        <label class="flex items-center gap-2 text-[13px] font-medium text-ink sm:col-span-2">
          <input name="popularPick" type="checkbox" ${p.popularPick ? 'checked' : ''} class="h-4 w-4 rounded accent-forest" />
          <span>Show in Homepage "Popular Plants"</span>
        </label>
        <div class="flex justify-end gap-2 pt-2 sm:col-span-2">
          <button type="button" data-close-admin-modal class="rounded-[6px] border border-neutral-200 px-4 py-2 text-[12px] font-semibold text-neutral-600">Cancel</button>
          <button type="submit" class="rounded-[6px] bg-ink px-5 py-2 text-[12px] font-semibold text-white hover:bg-forest">${existing ? 'Save Changes' : 'Create Plant'}</button>
        </div>
      </form>
    `);
  };

  const openAccessoryForm = (id = '') => {
    const existing = id ? (db.accessories || []).find((a) => a.id === id) : null;
    const a = existing || {
      id: '',
      sku: `ACC-0${(db.accessories || []).length + 1}`,
      name: '',
      commonName: '',
      placement: 'tools',
      badge: 'Tools',
      price: 2500,
      stock: 15,
      unit: '1 Piece',
      image: './assets/images/accessories/tool-set.jpg',
      spec1Label: 'Material',
      spec1Value: 'Stainless Steel',
      spec2Label: 'Size',
      spec2Value: 'Standard',
      spec3Label: 'Use',
      spec3Value: 'Planted Tanks',
      spec4Label: 'Warranty',
      spec4Value: '6 Months',
      popularPick: false,
      description: '',
    };

    const imagePresets = [
      './assets/images/accessories/co2-kit.jpg',
      './assets/images/accessories/tool-set.jpg',
      './assets/images/accessories/aquasoil.jpg',
      './assets/images/accessories/lily-pipe.jpg',
    ];

    openModal(`
      <div class="flex items-center justify-between border-b border-neutral-100 pb-4">
        <h3 class="text-lg font-bold text-ink">${existing ? 'Edit Accessory' : 'Add New Accessory'}</h3>
        <button type="button" data-close-admin-modal class="rounded-full p-1 text-neutral-400 hover:bg-neutral-100 hover:text-ink">
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </div>
      <form id="acc-crud-form" data-edit-id="${escapeHtml(id)}" class="mt-4 grid gap-3.5 sm:grid-cols-2">
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Product Name *</label>
          <input name="name" required value="${escapeHtml(a.name)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Subtitle</label>
          <input name="commonName" value="${escapeHtml(a.commonName)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">SKU</label>
          <input name="sku" value="${escapeHtml(a.sku)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Unit</label>
          <input name="unit" value="${escapeHtml(a.unit)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Price (${escapeHtml(db.meta?.currency || 'Rs.')}) *</label>
          <input name="price" type="number" min="0" required value="${Number(a.price)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Stock *</label>
          <input name="stock" type="number" min="0" required value="${Number(a.stock ?? 10)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Category</label>
          <select name="placement" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest">
            ${['co2', 'tools', 'substrates', 'glassware']
              .map((c) => `<option value="${c}" ${a.placement === c ? 'selected' : ''}>${c}</option>`)
              .join('')}
          </select>
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Badge Label</label>
          <input name="badge" value="${escapeHtml(a.badge)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest" />
        </div>
        <div class="sm:col-span-2">
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Image Path (or pick studio preset)</label>
          <div class="mt-1 flex gap-2">
            <input id="crud-img-input" name="image" value="${escapeHtml(a.image)}" class="flex-1 rounded-[6px] border border-neutral-200 px-3 py-2 text-[12px] outline-none focus:border-forest" />
            <select id="crud-img-preset" class="w-40 rounded-[6px] border border-neutral-200 px-2 py-2 text-[12px] outline-none">
              <option value="">Studio presets...</option>
              ${imagePresets.map((img) => `<option value="${escapeHtml(img)}">${escapeHtml(img.split('/').pop())}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="sm:col-span-2">
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Description</label>
          <textarea name="description" rows="2" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px] outline-none focus:border-forest">${escapeHtml(a.description)}</textarea>
        </div>
        <label class="flex items-center gap-2 text-[13px] font-medium text-ink sm:col-span-2">
          <input name="popularPick" type="checkbox" ${a.popularPick ? 'checked' : ''} class="h-4 w-4 rounded accent-forest" />
          <span>Show in Homepage "Popular Accessories"</span>
        </label>
        <div class="flex justify-end gap-2 pt-2 sm:col-span-2">
          <button type="button" data-close-admin-modal class="rounded-[6px] border border-neutral-200 px-4 py-2 text-[12px] font-semibold text-neutral-600">Cancel</button>
          <button type="submit" class="rounded-[6px] bg-ink px-5 py-2 text-[12px] font-semibold text-white hover:bg-forest">${existing ? 'Save Changes' : 'Create Accessory'}</button>
        </div>
      </form>
    `);
  };

  const openServiceForm = (id = '') => {
    const existing = id ? (db.services || []).find((s) => s.id === id) : null;
    const s = existing || { number: `0${(db.services || []).length + 1}`, title: '', description: '' };
    openModal(`
      <div class="flex items-center justify-between border-b border-neutral-100 pb-4">
        <h3 class="text-lg font-bold text-ink">${existing ? 'Edit Service' : 'Add Service'}</h3>
        <button type="button" data-close-admin-modal class="rounded-full p-1 text-neutral-400 hover:bg-neutral-100">✕</button>
      </div>
      <form id="service-crud-form" data-edit-id="${escapeHtml(id)}" class="mt-4 space-y-3.5">
        <div class="grid grid-cols-3 gap-3">
          <div>
            <label class="block text-[11px] font-semibold uppercase text-neutral-500">Number</label>
            <input name="number" value="${escapeHtml(s.number)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px]" />
          </div>
          <div class="col-span-2">
            <label class="block text-[11px] font-semibold uppercase text-neutral-500">Title *</label>
            <input name="title" required value="${escapeHtml(s.title)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px]" />
          </div>
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Description *</label>
          <textarea name="description" rows="3" required class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px]">${escapeHtml(s.description)}</textarea>
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" data-close-admin-modal class="rounded-[6px] border border-neutral-200 px-4 py-2 text-[12px] font-semibold">Cancel</button>
          <button type="submit" class="rounded-[6px] bg-ink px-5 py-2 text-[12px] font-semibold text-white hover:bg-forest">Save Service</button>
        </div>
      </form>
    `);
  };

  const openReviewForm = (id = '') => {
    const existing = id ? (db.reviews || []).find((r) => r.id === id) : null;
    const r = existing || { author: '', location: 'Kandy', platform: 'google', rating: 5, text: '' };
    openModal(`
      <div class="flex items-center justify-between border-b border-neutral-100 pb-4">
        <h3 class="text-lg font-bold text-ink">${existing ? 'Edit Review' : 'Add Review'}</h3>
        <button type="button" data-close-admin-modal class="rounded-full p-1 text-neutral-400 hover:bg-neutral-100">✕</button>
      </div>
      <form id="review-crud-form" data-edit-id="${escapeHtml(id)}" class="mt-4 grid gap-3.5 sm:grid-cols-2">
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Author *</label>
          <input name="author" required value="${escapeHtml(r.author)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px]" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">City</label>
          <input name="location" value="${escapeHtml(r.location)}" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px]" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Platform</label>
          <select name="platform" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px]">
            <option value="google" ${r.platform === 'google' ? 'selected' : ''}>Google</option>
            <option value="facebook" ${r.platform === 'facebook' ? 'selected' : ''}>Facebook</option>
          </select>
        </div>
        <div>
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Rating</label>
          <select name="rating" class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px]">
            ${[5, 4, 3, 2, 1].map((n) => `<option value="${n}" ${Number(r.rating) === n ? 'selected' : ''}>${n} Stars</option>`).join('')}
          </select>
        </div>
        <div class="sm:col-span-2">
          <label class="block text-[11px] font-semibold uppercase text-neutral-500">Review Text *</label>
          <textarea name="text" rows="3" required class="mt-1 w-full rounded-[6px] border border-neutral-200 px-3 py-2 text-[13px]">${escapeHtml(r.text)}</textarea>
        </div>
        <div class="flex justify-end gap-2 sm:col-span-2">
          <button type="button" data-close-admin-modal class="rounded-[6px] border border-neutral-200 px-4 py-2 text-[12px] font-semibold">Cancel</button>
          <button type="submit" class="rounded-[6px] bg-ink px-5 py-2 text-[12px] font-semibold text-white hover:bg-forest">Save Review</button>
        </div>
      </form>
    `);
  };

  /* -------------------- EVENT WIRING -------------------- */

  const bindEvents = () => {
    // Tab switching
    document.getElementById('admin-nav')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tab]');
      if (!btn) return;
      activeTab = btn.dataset.tab;
      filterValue = 'all';
      searchQuery = '';
      syncSidebarBadges();
      renderTab();
    });

    // Export catalog.json
    document.getElementById('export-json-btn')?.addEventListener('click', () => {
      const exportPayload = {
        meta: { ...db.meta, schemaVersion: '1.0', updatedAt: new Date().toISOString().slice(0, 10) },
        heroSlides: db.heroSlides || [],
        plants: db.plants || [],
        accessories: db.accessories || [],
        services: db.services || [],
        reviews: db.reviews || [],
        demoOrders: db.demoOrders || [],
        demoConsultations: db.demoConsultations || [],
      };
      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'catalog.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Exported catalog.json');
    });

    // Import catalog.json
    document.getElementById('import-json-input')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          if (!Array.isArray(parsed.plants)) throw new Error('Invalid catalog JSON');
          db = parsed;
          saveDb('Imported catalog.json into demo storage');
        } catch {
          showToast('Invalid JSON file', 'neutral');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Reset to catalog.json defaults
    document.getElementById('reset-db-btn')?.addEventListener('click', async () => {
      window.AQUA_DB.reset();
      db = await window.AQUA_DB.fetchCatalog();
      syncSidebarBadges();
      renderTab();
      showToast('Reset demo data to catalog.json defaults', 'neutral');
    });

    // Delegated clicks
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-close-admin-modal]') || e.target.id === 'admin-modal') {
        closeModal();
        return;
      }

      const gotoTab = e.target.closest('[data-goto-tab]');
      if (gotoTab) {
        activeTab = gotoTab.dataset.gotoTab;
        syncSidebarBadges();
        renderTab();
        return;
      }

      const filterBtn = e.target.closest('[data-admin-filter]');
      if (filterBtn) {
        filterValue = filterBtn.dataset.adminFilter;
        renderTab();
        return;
      }

      const plantFormBtn = e.target.closest('[data-open-plant-form]');
      if (plantFormBtn) {
        openPlantForm(plantFormBtn.dataset.openPlantForm);
        return;
      }

      const accFormBtn = e.target.closest('[data-open-acc-form]');
      if (accFormBtn) {
        openAccessoryForm(accFormBtn.dataset.openAccForm);
        return;
      }

      const svcBtn = e.target.closest('[data-open-service-form]');
      if (svcBtn) {
        openServiceForm(svcBtn.dataset.openServiceForm);
        return;
      }

      const revBtn = e.target.closest('[data-open-review-form]');
      if (revBtn) {
        openReviewForm(revBtn.dataset.openReviewForm);
        return;
      }

      const toggleBtn = e.target.closest('[data-toggle-popular]');
      if (toggleBtn) {
        const [col, id] = toggleBtn.dataset.togglePopular.split(':');
        const item = (db[col] || []).find((x) => x.id === id);
        if (item) {
          item.popularPick = !item.popularPick;
          saveDb(`${item.name} ${item.popularPick ? 'added to' : 'removed from'} Popular Picks`);
        }
        return;
      }

      const delBtn = e.target.closest('[data-delete-item]');
      if (delBtn) {
        const [col, id] = delBtn.dataset.deleteItem.split(':');
        db[col] = (db[col] || []).filter((x) => x.id !== id);
        saveDb('Item deleted');
        return;
      }

      if (e.target.id === 'add-demo-order-btn') {
        db.demoOrders = db.demoOrders || [];
        db.demoOrders.unshift({
          id: `ORD-${Math.floor(1043 + Math.random() * 800)}`,
          customer: 'Kavinda Fernando',
          city: 'Kandy',
          itemsCount: 2,
          total: 1630,
          payment: 'Cash on Delivery',
          status: 'Packing',
          date: new Date().toISOString().slice(0, 10),
        });
        saveDb('Added demo order');
        return;
      }

      if (e.target.id === 'add-demo-consult-btn') {
        db.demoConsultations = db.demoConsultations || [];
        db.demoConsultations.unshift({
          id: `CON-${Math.floor(210 + Math.random() * 700)}`,
          name: 'Nimali Perera',
          phone: '+94 77 555 1234',
          date: new Date().toISOString().slice(0, 10),
          topic: 'Plant Selection',
          status: 'Pending',
        });
        saveDb('Added demo consultation');
      }
    });

    // Delegated inputs / selects / submits
    document.addEventListener('input', (e) => {
      if (e.target.id === 'admin-search-input') {
        searchQuery = e.target.value;
        const pos = e.target.selectionStart;
        renderTab();
        const nextInput = document.getElementById('admin-search-input');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      }
    });

    document.addEventListener('change', (e) => {
      if (e.target.id === 'crud-img-preset' && e.target.value) {
        const imgInput = document.getElementById('crud-img-input');
        if (imgInput) imgInput.value = e.target.value;
        return;
      }

      if (e.target.dataset.orderStatus) {
        const o = (db.demoOrders || []).find((x) => x.id === e.target.dataset.orderStatus);
        if (o) {
          o.status = e.target.value;
          saveDb(`Order ${o.id} marked ${o.status}`);
        }
        return;
      }

      if (e.target.dataset.consultStatus) {
        const c = (db.demoConsultations || []).find((x) => x.id === e.target.dataset.consultStatus);
        if (c) {
          c.status = e.target.value;
          saveDb(`Consultation ${c.id} marked ${c.status}`);
        }
      }
    });

    document.addEventListener('submit', (e) => {
      if (e.target.id === 'plant-crud-form') {
        e.preventDefault();
        const fd = new FormData(e.target);
        const editId = e.target.dataset.editId;
        const name = fd.get('name').trim();
        const placement = fd.get('placement');
        const payload = {
          id: editId || slugify(name),
          sku: fd.get('sku').trim() || 'PLT-NEW',
          name,
          commonName: fd.get('commonName').trim() || name,
          category: 'plants',
          placement,
          tags: [placement, fd.get('difficulty') !== 'Moderate' ? 'low-tech' : ''].filter(Boolean),
          popularPick: fd.get('popularPick') === 'on',
          price: Number(fd.get('price')) || 0,
          stock: Number(fd.get('stock')) || 0,
          unit: fd.get('unit').trim() || 'Pot',
          image: fd.get('image').trim() || './assets/images/plants/anubias-nana.jpeg',
          light: fd.get('light').trim() || 'Medium',
          co2: fd.get('co2').trim() || 'Optional',
          growth: 'Moderate',
          difficulty: fd.get('difficulty') || 'Easy',
          temp: '20–28°C',
          height: '10–25 cm',
          featured: true,
          inStock: Number(fd.get('stock')) > 0,
          description: fd.get('description').trim(),
        };

        db.plants = db.plants || [];
        if (editId) {
          const idx = db.plants.findIndex((x) => x.id === editId);
          if (idx !== -1) db.plants[idx] = { ...db.plants[idx], ...payload };
        } else {
          db.plants.unshift(payload);
        }
        closeModal();
        saveDb(editId ? 'Plant updated' : 'Plant added');
        return;
      }

      if (e.target.id === 'acc-crud-form') {
        e.preventDefault();
        const fd = new FormData(e.target);
        const editId = e.target.dataset.editId;
        const name = fd.get('name').trim();
        const placement = fd.get('placement');
        const payload = {
          id: editId || slugify(name),
          sku: fd.get('sku').trim() || 'ACC-NEW',
          name,
          commonName: fd.get('commonName').trim() || name,
          category: 'accessories',
          placement,
          badge: fd.get('badge').trim() || placement.toUpperCase(),
          tags: [placement],
          popularPick: fd.get('popularPick') === 'on',
          price: Number(fd.get('price')) || 0,
          stock: Number(fd.get('stock')) || 0,
          unit: fd.get('unit').trim() || '1 Piece',
          image: fd.get('image').trim() || './assets/images/accessories/tool-set.jpg',
          spec1Label: 'Category',
          spec1Value: placement,
          spec2Label: 'Stock',
          spec2Value: `${Number(fd.get('stock')) || 0} units`,
          spec3Label: 'SKU',
          spec3Value: fd.get('sku').trim() || 'ACC-NEW',
          spec4Label: 'Fit',
          spec4Value: 'All Tanks',
          inStock: Number(fd.get('stock')) > 0,
          description: fd.get('description').trim(),
        };

        db.accessories = db.accessories || [];
        if (editId) {
          const idx = db.accessories.findIndex((x) => x.id === editId);
          if (idx !== -1) db.accessories[idx] = { ...db.accessories[idx], ...payload };
        } else {
          db.accessories.unshift(payload);
        }
        closeModal();
        saveDb(editId ? 'Accessory updated' : 'Accessory added');
        return;
      }

      if (e.target.id === 'service-crud-form') {
        e.preventDefault();
        const fd = new FormData(e.target);
        const editId = e.target.dataset.editId;
        const title = fd.get('title').trim();
        const payload = {
          id: editId || `svc-${Date.now()}`,
          number: fd.get('number').trim() || '01',
          title,
          description: fd.get('description').trim(),
        };
        db.services = db.services || [];
        if (editId) {
          const idx = db.services.findIndex((x) => x.id === editId);
          if (idx !== -1) db.services[idx] = payload;
        } else {
          db.services.push(payload);
        }
        closeModal();
        saveDb('Service saved');
        return;
      }

      if (e.target.id === 'review-crud-form') {
        e.preventDefault();
        const fd = new FormData(e.target);
        const editId = e.target.dataset.editId;
        const author = fd.get('author').trim();
        const initials = author
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0]?.toUpperCase() || '')
          .join('');
        const payload = {
          id: editId || `rev-${Date.now()}`,
          author,
          initials: initials || 'AQ',
          location: fd.get('location').trim(),
          platform: fd.get('platform'),
          rating: Number(fd.get('rating')) || 5,
          date: new Date().toISOString().slice(0, 10),
          text: fd.get('text').trim(),
          verified: true,
        };
        db.reviews = db.reviews || [];
        if (editId) {
          const idx = db.reviews.findIndex((x) => x.id === editId);
          if (idx !== -1) db.reviews[idx] = payload;
        } else {
          db.reviews.unshift(payload);
        }
        closeModal();
        saveDb('Review saved');
        return;
      }

      if (e.target.id === 'admin-settings-form') {
        e.preventDefault();
        const fd = new FormData(e.target);
        db.meta = {
          ...db.meta,
          brandName: fd.get('brandName').trim(),
          currency: fd.get('currency').trim(),
          location: fd.get('location').trim(),
          phone: fd.get('phone').trim(),
          email: fd.get('email').trim(),
          supportHours: fd.get('supportHours').trim(),
          freeShippingThreshold: Number(fd.get('freeShippingThreshold')) || 4500,
          whatsappChannelUrl: fd.get('whatsappChannelUrl').trim(),
        };
        saveDb('Store settings saved');
      }
    });
  };

  /* -------------------- INIT -------------------- */

  const init = async () => {
    db = await window.AQUA_DB.fetchCatalog();
    syncSidebarBadges();
    renderTab();
    bindEvents();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
