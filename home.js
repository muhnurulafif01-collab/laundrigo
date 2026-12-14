/**
 * LaundriGo — Home Dashboard Controller (home.js)
 * Mengontrol fungsionalitas Halaman Beranda (index.html)
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const { state, refreshIcons, showToast, LAUNDRY_SERVICES, ORDER_STATUSES, formatRupiah } = window.app;

    // Layanan utama yang ditampilkan di Beranda
    const HOME_FEATURED_IDS = ['wash-fold', 'wash-iron', 'ironing'];

    // 1. Render Greeting, CleanPoints & Info Akun Header
    function renderGreeting() {
      const user = state.getUser();
      const greetingTimeEl = document.getElementById('greetingTime');
      const greetingNameEl = document.getElementById('userGreetingName');
      const pointsDisplayEl = document.getElementById('userPointsDisplay');

      const hour = new Date().getHours();
      let timeText = 'Selamat pagi,';
      if (hour >= 11 && hour < 15) timeText = 'Selamat siang,';
      else if (hour >= 15 && hour < 18) timeText = 'Selamat sore,';
      else if (hour >= 18 || hour < 4) timeText = 'Selamat malam,';

      if (greetingTimeEl) greetingTimeEl.textContent = timeText;
      if (greetingNameEl) greetingNameEl.textContent = `${user.name || 'Pelanggan'} 👋`;
      if (pointsDisplayEl) pointsDisplayEl.textContent = user.points || 0;

      // Sinkronkan tombol Masuk / Info Akun di header
      const isGuest = !user || user.id === 'usr_guest';
      const desktopAuthLink = document.getElementById('desktopHeaderAccountLink');
      const mobileAuthLink = document.getElementById('mobileHeaderLoginBtn');

      if (desktopAuthLink) {
        if (isGuest) {
          desktopAuthLink.href = 'login.html';
          desktopAuthLink.innerHTML = '<i data-lucide="log-in"></i><span>Masuk</span>';
        } else {
          desktopAuthLink.href = 'profile.html';
          desktopAuthLink.innerHTML = `<i data-lucide="user"></i><span>${user.name.split(' ')[0]}</span>`;
        }
      }

      if (mobileAuthLink) {
        if (isGuest) {
          mobileAuthLink.href = 'login.html';
          mobileAuthLink.innerHTML = '<i data-lucide="log-in"></i><span>Masuk</span>';
          mobileAuthLink.classList.remove('is-account');
        } else {
          mobileAuthLink.href = 'profile.html';
          mobileAuthLink.innerHTML = `<i data-lucide="user"></i><span>${user.name.split(' ')[0]}</span>`;
          mobileAuthLink.classList.add('is-account');
        }
      }
    }

    // 2. Render Active Order Summary Banner
    function renderActiveOrderBanner() {
      const container = document.getElementById('activeOrderSummaryCard');
      if (!container) return;

      const orders = state.getOrders();
      const activeOrder = orders.find(o => o.status !== 'Delivered' && o.status !== 'Cancelled');

      if (!activeOrder) {
        container.innerHTML = '';
        container.style.display = 'none';
        return;
      }

      const statusObj = ORDER_STATUSES.find(s => s.key === activeOrder.status);
      const statusLabel = statusObj ? statusObj.label : activeOrder.status;

      container.style.display = 'block';
      container.innerHTML = `
        <div class="active-order-chip">
          <span class="pulse-dot"></span>
          <span>Pesanan Aktif Sedang Berjalan</span>
        </div>
        <div class="active-order-body">
          <div class="active-order-info">
            <h4 class="active-order-service">${activeOrder.serviceName}</h4>
            <p class="active-order-meta">ID: <strong>${activeOrder.id}</strong> • ${activeOrder.weightKg} kg</p>
            <div class="active-order-status-badge">
              <i data-lucide="clock"></i>
              <span>${statusLabel}</span>
            </div>
          </div>
          <a href="orders.html?track=${activeOrder.id}" class="btn-track-active">
            <span>Lacak</span>
            <i data-lucide="chevron-right"></i>
          </a>
        </div>
      `;
    }

    // 3. Render Laundry Services Grid (3 Layanan Utama)
    function renderServices() {
      const grid = document.getElementById('servicesGrid');
      if (!grid) return;

      const featuredServices = LAUNDRY_SERVICES.filter(svc => HOME_FEATURED_IDS.includes(svc.id));
      const orderedServices = HOME_FEATURED_IDS
        .map(id => featuredServices.find(s => s.id === id))
        .filter(Boolean);

      grid.innerHTML = orderedServices.map(svc => `
        <div class="service-card" data-service-id="${svc.id}">
          ${svc.badge ? `<span class="service-badge ${svc.badgeClass}">${svc.badge}</span>` : ''}
          <div class="service-icon-wrap">
            <i data-lucide="${svc.icon}"></i>
          </div>
          <h4 class="service-name">${svc.name}</h4>
          <p class="service-desc">${svc.desc}</p>
          <div class="service-card-footer">
            <span class="service-price">${formatRupiah(svc.pricePerUnit)}<small>/${svc.unit}</small></span>
            <a href="booking.html?service=${svc.id}" class="btn-book-service" title="Pesan ${svc.name}">
              <span>Pesan</span>
              <i data-lucide="arrow-right"></i>
            </a>
          </div>
        </div>
      `).join('');

      grid.querySelectorAll('.service-card').forEach(card => {
        card.addEventListener('click', (e) => {
          if (e.target.closest('a')) return;
          const id = card.getAttribute('data-service-id');
          if (id) window.location.href = `booking.html?service=${id}`;
        });
      });
    }

    // 4. Promo Voucher Quick Interactions
    function initPromoButtons() {
      const copyCodeBtn = document.getElementById('promoCodeFresh');
      if (copyCodeBtn) {
        copyCodeBtn.addEventListener('click', () => {
          navigator.clipboard.writeText('FRESH20').then(() => {
            showToast('Kode promo FRESH20 berhasil disalin!', 'success');
          }).catch(() => {
            showToast('Kode promo: FRESH20', 'info');
          });
        });
      }

      const applyPromoBtn = document.querySelector('.apply-promo-btn');
      if (applyPromoBtn) {
        applyPromoBtn.addEventListener('click', () => {
          showToast('Menerapkan diskon 20% ke pemesanan...', 'success');
          setTimeout(() => {
            window.location.href = 'booking.html?promo=FRESH20';
          }, 400);
        });
      }

      const seeAllBtn = document.getElementById('seeAllServicesBtn');
      if (seeAllBtn) {
        seeAllBtn.addEventListener('click', () => {
          window.location.href = 'booking.html';
        });
      }
    }

    // 5. Inisialisasi Halaman
    renderGreeting();
    renderActiveOrderBanner();
    renderServices();
    initPromoButtons();
    refreshIcons();
  });
})();

