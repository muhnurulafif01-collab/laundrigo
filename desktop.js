/**
 * LaundriGo — Desktop PC Full Mode Controller
 * Mengisi & menyinkronkan konten tampilan PC penuh dari AppState
 */

(function () {
  'use strict';

  // Tunggu DOMContentLoaded + app state siap
  document.addEventListener('DOMContentLoaded', function () {
    if (!window.app) return;

    // Render konten desktop sesuai halaman
    const page = detectPage();
    window.renderDesktopContent = function (isPC) {
      if (isPC) {
        renderDesktop(page);
      }
    };

    // Login page: selalu inisialisasi handler tombol desktop login
    if (page === 'login') {
      initLoginDesktop();
    }

    // Jika sudah aktif PC mode (dari localStorage), render langsung
    if (document.body.classList.contains('desktop-pc-mode')) {
      renderDesktop(page);
    }
  });

  // ─── Deteksi halaman ───────────────────────────────────────────
  function detectPage() {
    const path = window.location.pathname.toLowerCase();
    if (path.includes('booking')) return 'booking';
    if (path.includes('orders')) return 'orders';
    if (path.includes('profile')) return 'profile';
    if (path.includes('login')) return 'login';
    return 'home';
  }

  // ─── Render konten desktop berdasarkan halaman ─────────────────
  function renderDesktop(page) {
    syncSidebarUser();

    switch (page) {
      case 'home':    renderHomePage();    break;
      case 'orders':  renderOrdersPage();  break;
      case 'profile': renderProfilePage(); break;
      case 'login':   initLoginDesktop();  break;
      default: break;
    }

    window.app.refreshIcons();
  }

  // ─── Sinkronisasi user di sidebar ────────────────────────────
  function syncSidebarUser() {
    const user = window.app.state.getUser();
    if (!user) return;

    const avatarEl = document.getElementById('sidebarAvatar');
    const nameEl   = document.getElementById('sidebarName');
    const tierEl   = document.getElementById('sidebarTier');

    if (avatarEl && user.name) {
      const parts = user.name.trim().split(' ');
      const initials = parts.length > 1
        ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
        : user.name.slice(0, 2).toUpperCase();
      avatarEl.textContent = initials;
    }

    if (nameEl && user.name) nameEl.textContent = user.name;
    if (tierEl && user.tier) tierEl.textContent = user.tier;

    const badgeEl = document.getElementById('sidebarOrderBadge');
    if (badgeEl) {
      const orders = window.app.state.getOrders();
      const activeCount = orders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled').length;
      badgeEl.textContent = activeCount;
      badgeEl.style.display = activeCount > 0 ? 'inline-block' : 'none';
    }
  }

  // ─── HOME PAGE ─────────────────────────────────────────────────
  function renderHomePage() {
    const user   = window.app.state.getUser();
    const orders = window.app.state.getOrders();

    if (!user) return;

    // Greeting
    const hour = new Date().getHours();
    const greeting = hour < 11 ? 'Selamat Pagi' : hour < 15 ? 'Selamat Siang' : hour < 18 ? 'Selamat Sore' : 'Selamat Malam';
    const firstName = user.name ? user.name.split(' ')[0] : 'Kamu';

    setTextContent('desktopGreetingName', `Selamat Datang, ${firstName} 👋`);
    setTextContent('desktopGreetingSub', 'Siap untuk cucian bersih, wangi, dan rapi hari ini?');
    setTextContent('desktopHeroGreeting', greeting);
    setTextContent('desktopHeroName', `${user.name} 👋`);
    setTextContent('desktopPointsNum', (user.points || 0).toString());
    setTextContent('desktopStatPoints', (user.points || 0).toString());

    // Stats
    const active    = orders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled').length;
    const completed = orders.filter(o => o.status === 'Delivered').length;
    setTextContent('desktopStatTotal',  orders.length.toString());
    setTextContent('desktopStatActive', active.toString());
    setTextContent('desktopStatDone',   completed.toString());

    // Services Grid
    const servicesGrid = document.getElementById('desktopServicesGrid');
    if (servicesGrid) {
      servicesGrid.innerHTML = window.app.LAUNDRY_SERVICES.map(svc => `
        <a href="booking.html" class="desktop-service-tile">
          <div class="service-tile-icon">
            <i data-lucide="${svc.icon}"></i>
          </div>
          <div>
            <div class="service-tile-name">${svc.name}</div>
            <div class="service-tile-price">Rp ${formatPrice(svc.pricePerUnit)}/${svc.unit}</div>
          </div>
          ${svc.badge ? `<span class="sidebar-badge" style="margin-left:auto;background:var(--color-primary);">${svc.badge}</span>` : ''}
        </a>
      `).join('');
    }

    // Orders Table
    const tbody = document.getElementById('desktopOrdersBody');
    if (tbody) {
      if (orders.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="6" style="text-align:center;padding:32px;color:var(--color-gray);">
              Belum ada pesanan. <a href="booking.html" style="color:var(--color-primary);font-weight:700;">Pesan sekarang →</a>
            </td>
          </tr>
        `;
      } else {
        tbody.innerHTML = orders.map(order => {
          const statusClass = getStatusClass(order.status);
          const statusObj = window.app.ORDER_STATUSES.find(s => s.key === order.status);
          const statusLabel = statusObj ? statusObj.label : order.status;
          const date = new Date(order.createdAt);
          const dateStr = date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
          return `
            <tr>
              <td class="order-id-cell">${order.id}</td>
              <td class="order-service-cell">${order.serviceName}</td>
              <td class="order-date-cell">${dateStr}</td>
              <td>${order.weightKg} ${order.unit || 'kg'}</td>
              <td class="order-amount-cell">Rp ${formatPrice(order.totalPrice)}</td>
              <td><span class="status-pill ${statusClass}">${statusLabel}</span></td>
            </tr>
          `;
        }).join('');
      }
    }
  }

  // ─── ORDERS PAGE ───────────────────────────────────────────────
  function renderOrdersPage() {
    const orders = window.app.state.getOrders();

    // Stats
    const statsEl = document.getElementById('desktopOrdersStats');
    if (statsEl) {
      const active    = orders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled').length;
      const completed = orders.filter(o => o.status === 'Delivered').length;
      const cancelled = orders.filter(o => o.status === 'Cancelled').length;
      statsEl.innerHTML = `
        <div class="desktop-stat-card">
          <div class="stat-icon-wrap stat-icon-blue"><i data-lucide="package"></i></div>
          <div class="stat-value">${orders.length}</div>
          <div class="stat-label">Total Pesanan</div>
        </div>
        <div class="desktop-stat-card">
          <div class="stat-icon-wrap stat-icon-amber"><i data-lucide="loader"></i></div>
          <div class="stat-value">${active}</div>
          <div class="stat-label">Aktif</div>
        </div>
        <div class="desktop-stat-card">
          <div class="stat-icon-wrap stat-icon-green"><i data-lucide="check-circle"></i></div>
          <div class="stat-value">${completed}</div>
          <div class="stat-label">Selesai</div>
        </div>
        <div class="desktop-stat-card" style="border-color:var(--color-border)">
          <div class="stat-icon-wrap" style="background:#FEF2F2;color:var(--color-danger);"><i data-lucide="x-circle"></i></div>
          <div class="stat-value">${cancelled}</div>
          <div class="stat-label">Dibatalkan</div>
        </div>
      `;
    }

    // Full orders table
    const tbody = document.getElementById('desktopOrdersBodyFull');
    if (tbody) {
      if (orders.length === 0) {
        tbody.innerHTML = `
          <tr><td colspan="7" style="text-align:center;padding:32px;color:var(--color-gray);">
            Belum ada pesanan. <a href="booking.html" style="color:var(--color-primary);font-weight:700;">Pesan sekarang →</a>
          </td></tr>
        `;
      } else {
        tbody.innerHTML = orders.map(order => {
          const statusClass = getStatusClass(order.status);
          const statusObj = window.app.ORDER_STATUSES.find(s => s.key === order.status);
          const statusLabel = statusObj ? statusObj.label : order.status;
          const date = new Date(order.createdAt);
          const dateStr = order.scheduleDate || date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
          return `
            <tr>
              <td class="order-id-cell">${order.id}</td>
              <td class="order-service-cell">
                ${order.serviceName}
                ${order.customerName ? `<div style="font-size:0.75rem;color:var(--color-gray);font-weight:500;">${order.customerName}</div>` : ''}
              </td>
              <td class="order-date-cell">${dateStr}</td>
              <td>${order.weightKg} ${order.unit || 'kg'}</td>
              <td class="order-amount-cell">Rp ${formatPrice(order.totalPrice)}</td>
              <td><span class="status-pill ${statusClass}">${statusLabel}</span></td>
              <td>
                <button type="button" class="btn-link" style="color:var(--color-primary);font-size:0.78rem;font-weight:700;background:none;border:none;cursor:pointer;" onclick="if (typeof window.openOrderTrackingModal === 'function') window.openOrderTrackingModal('${order.id}');">
                  Detail →
                </button>
              </td>
            </tr>
          `;
        }).join('');
      }
    }
  }

  // ─── PROFILE PAGE ──────────────────────────────────────────────
  function renderProfilePage() {
    const user = window.app.state.getUser();
    if (!user) return;

    const parts    = (user.name || '').trim().split(' ');
    const initials = parts.length > 1
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : (user.name || 'U').slice(0, 2).toUpperCase();

    setTextContent('desktopProfileAvatar', initials);
    setTextContent('desktopProfileName', user.name || '');
    setTextContent('desktopProfileTier', user.tier || 'Member');
    setTextContent('desktopProfilePoints', user.points || 0);
    setTextContent('dpName', user.name || '');
    setTextContent('dpEmail', user.email || '');
    setTextContent('dpPhone', user.phone || '');
    setTextContent('dpTier', user.tier || 'Member');

    // Addresses
    const addrList = document.getElementById('desktopAddressList');
    if (addrList) {
      const addresses = window.app.state.getAddresses();
      addrList.innerHTML = addresses.length === 0
        ? '<p style="color:var(--color-gray);font-size:0.875rem;">Belum ada alamat tersimpan.</p>'
        : addresses.map(addr => `
          <div style="background:var(--bg-subtle);border:1px solid var(--color-border);border-radius:var(--radius-md);padding:14px 16px;display:flex;align-items:flex-start;gap:12px;">
            <div style="width:36px;height:36px;border-radius:var(--radius-md);background:var(--color-light-blue);color:var(--color-primary);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            </div>
            <div style="flex:1;">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:2px;">
                <span style="font-size:0.82rem;font-weight:800;color:var(--color-dark-navy);">${addr.label}</span>
                ${addr.isDefault ? '<span style="font-size:0.65rem;font-weight:700;background:#DBEAFE;color:#1D4ED8;padding:2px 7px;border-radius:999px;">Utama</span>' : ''}
              </div>
              <div style="font-size:0.8rem;color:var(--color-gray-dark);">${addr.street}</div>
              <div style="font-size:0.78rem;color:var(--color-gray);">${addr.city}</div>
            </div>
          </div>
        `).join('');
    }

    // Desktop theme toggle in profile page
    const themeBtn = document.getElementById('desktopThemeToggle');
    if (themeBtn && !themeBtn.dataset.bound) {
      themeBtn.dataset.bound = '1';
      themeBtn.addEventListener('click', () => {
        const isDark = !document.body.classList.contains('theme-dark');
        document.body.classList.toggle('theme-dark', isDark);
        document.body.classList.toggle('theme-light', !isDark);
        localStorage.setItem('laundrigo_theme', isDark ? 'dark' : 'light');
        window.app.refreshIcons();
      });
    }

    // Hubungkan tombol Edit Profil & Kelola Alamat desktop ke modal profile.js
    const desktopEditBtn = document.getElementById('desktopEditProfileBtn');
    const mobileEditBtn = document.getElementById('editProfileBtn');
    if (desktopEditBtn && mobileEditBtn && !desktopEditBtn.dataset.bound) {
      desktopEditBtn.dataset.bound = '1';
      desktopEditBtn.addEventListener('click', () => mobileEditBtn.click());
    }

    const desktopAddrBtn = document.getElementById('desktopManageAddressBtn');
    const mobileAddrBtn = document.getElementById('manageAddressesBtn');
    if (desktopAddrBtn && mobileAddrBtn && !desktopAddrBtn.dataset.bound) {
      desktopAddrBtn.dataset.bound = '1';
      desktopAddrBtn.addEventListener('click', () => mobileAddrBtn.click());
    }
  }

  // ─── LOGIN PAGE Desktop Handler ─────────────────────────────────
  function initLoginDesktop() {
    // Demo login button in desktop layout
    const demoBtn = document.getElementById('desktopDemoLoginBtn');
    if (demoBtn) {
      demoBtn.addEventListener('click', () => {
        const seedUser = window.app.SEED_DATA && window.app.SEED_DATA.user;
        if (seedUser) {
          window.app.state.saveUser(seedUser);
          window.app.showToast('🎉 Login demo berhasil! Mengarahkan...', 'success');
          setTimeout(() => { window.location.href = 'index.html'; }, 1200);
        }
      });
    }

    // Desktop login form
    const loginForm = document.getElementById('desktopLoginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('desktopLoginEmail').value.trim();
        const pass  = document.getElementById('desktopLoginPassword').value;

        if (!email || !pass) {
          window.app.showToast('Isi email dan kata sandi terlebih dahulu.', 'error');
          return;
        }

        // Cek user di storage
        const users = JSON.parse(localStorage.getItem('laundrigo_registered_users') || '[]');
        const seedUser = window.app.SEED_DATA.user;
        const allUsers = [seedUser, ...users];
        const found = allUsers.find(u => u.email === email && u.password === pass);

        if (found) {
          window.app.state.saveUser(found);
          window.app.showToast('✅ Masuk berhasil! Mengarahkan ke Dashboard...', 'success');
          setTimeout(() => { window.location.href = 'index.html'; }, 1200);
        } else {
          window.app.showToast('Email atau kata sandi salah.', 'error');
        }
      });
    }
  }

  // ─── Helpers ───────────────────────────────────────────────────
  function setTextContent(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function formatPrice(num) {
    if (num === undefined || num === null) return '0';
    // Jika dalam dolar (kecil), konversi ke ribuan Rupiah
    const val = num > 1000 ? num : Math.round(num * 15000);
    return val.toLocaleString('id-ID');
  }

  function getStatusClass(status) {
    switch (status) {
      case 'Delivered':   return 'status-pill-completed';
      case 'Cancelled':   return 'status-pill-cancelled';
      case 'Processing':  return 'status-pill-processing';
      default:            return 'status-pill-active';
    }
  }

})();
