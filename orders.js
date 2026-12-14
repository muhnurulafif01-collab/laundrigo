/**
 * LaundriGo — Orders & Tracking Controller (orders.js)
 * Mengontrol daftar riwayat pesanan & pelacakan live dengan simulator (orders.html)
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const { state, refreshIcons, showToast, ORDER_STATUSES, formatRupiah } = window.app;

    let currentFilter = 'active';
    let currentTrackingOrder = null;

    // 1. Render Orders List berdasarkan Tab
    function renderOrders() {
      const container = document.getElementById('ordersListContainer');
      const activeCountBadge = document.getElementById('activeOrdersCount');
      const completedCountBadge = document.getElementById('completedOrdersCount');
      if (!container) return;

      const allOrders = state.getOrders();
      const activeOrders = allOrders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled');
      const completedOrders = allOrders.filter(o => o.status === 'Delivered');
      const cancelledOrders = allOrders.filter(o => o.status === 'Cancelled');

      if (activeCountBadge) activeCountBadge.textContent = activeOrders.length;
      if (completedCountBadge) completedCountBadge.textContent = completedOrders.length;

      let filtered = [];
      if (currentFilter === 'active') filtered = activeOrders;
      else if (currentFilter === 'completed') filtered = completedOrders;
      else if (currentFilter === 'cancelled') filtered = cancelledOrders;

      if (filtered.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <img src="assets/images/empty-orders.svg" alt="Tidak ada pesanan" class="empty-img">
            <h4>Belum Ada Pesanan ${currentFilter === 'active' ? 'Aktif' : currentFilter === 'completed' ? 'Selesai' : 'Dibatalkan'}</h4>
            <p>Pakaian kotor mulai menumpuk? Pesan kurir sekarang untuk penjemputan gratis.</p>
            <a href="booking.html" class="btn-primary" style="margin-top:14px;text-decoration:none;">
              <i data-lucide="plus"></i>
              <span>Pesan Laundry Baru</span>
            </a>
          </div>
        `;
        refreshIcons();
        return;
      }

      container.innerHTML = filtered.map(o => {
        let pillClass = 'status-pill-active';
        if (o.status === 'Delivered') pillClass = 'status-pill-completed';
        else if (o.status === 'Processing' || o.status === 'Clothes Picked Up') pillClass = 'status-pill-processing';
        else if (o.status === 'Cancelled') pillClass = 'status-pill-cancelled';

        return `
          <div class="order-card" data-order-id="${o.id}">
            <div class="order-card-header">
              <div class="order-card-id-wrap">
                <span class="order-id-label">#${o.id}</span>
                <span class="order-date-text">${o.scheduleDate || 'Hari Ini'}</span>
              </div>
              <span class="status-pill ${pillClass}">${o.status}</span>
            </div>
            <div class="order-card-body">
              <div class="order-card-thumb">
                <i data-lucide="${o.serviceId === 'sneakers' ? 'footprints' : o.serviceId === 'dry-clean' ? 'sparkle' : 'shirt'}"></i>
              </div>
              <div class="order-card-main">
                <h4 class="order-card-name">${o.serviceName}</h4>
                <p class="order-card-detail">${o.weightKg} kg • ${o.scent || 'Lavender'} • ${o.payMethod}</p>
              </div>
              <div class="order-card-price">${formatRupiah(o.totalPrice)}</div>
            </div>
            <div class="order-card-footer">
              <div class="order-schedule-meta">
                <i data-lucide="clock"></i>
                <span>${o.scheduleTime}</span>
              </div>
              <div class="btn-track-pill">
                <span>Lacak Status</span>
                <i data-lucide="chevron-right"></i>
              </div>
            </div>
          </div>
        `;
      }).join('');

      container.querySelectorAll('.order-card').forEach(card => {
        card.addEventListener('click', () => {
          const id = card.getAttribute('data-order-id');
          openTrackingModal(id);
        });
      });

      refreshIcons();
    }

    // 2. Tab Navigation
    function initTabs() {
      document.querySelectorAll('.orders-tab-bar .tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.orders-tab-bar .tab-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          currentFilter = btn.getAttribute('data-tab');
          renderOrders();
        });
      });

      const refreshBtn = document.getElementById('refreshOrdersBtn');
      if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
          renderOrders();
          showToast('Daftar pesanan diperbarui.', 'info');
        });
      }
    }

    // 3. Order Tracking Modal & Live Simulator
    function openTrackingModal(orderId) {
      const order = state.getOrderById(orderId);
      if (!order) {
        showToast('Pesanan tidak ditemukan.', 'error');
        return;
      }
      currentTrackingOrder = order;

      const modal = document.getElementById('orderDetailModal');
      const trackOrderId = document.getElementById('trackOrderId');
      const trackStatusHero = document.getElementById('trackStatusHero');
      const trackStatusHeroPill = document.getElementById('trackStatusHeroPill');
      const trackHeroEstimate = document.getElementById('trackHeroEstimate');

      // Isi Header & Hero
      if (trackOrderId) trackOrderId.textContent = order.id;
      if (trackStatusHero) trackStatusHero.textContent = order.status;
      if (trackStatusHeroPill) {
        trackStatusHeroPill.textContent = order.status;
        trackStatusHeroPill.className = `status-pill ${
          order.status === 'Delivered' ? 'status-pill-completed' :
          order.status === 'Cancelled' ? 'status-pill-cancelled' :
          order.status === 'Processing' || order.status === 'Clothes Picked Up' ? 'status-pill-processing' : 'status-pill-active'
        }`;
      }
      if (trackHeroEstimate) {
        trackHeroEstimate.textContent = order.status === 'Delivered' 
          ? 'Pesanan telah selesai & diterima oleh pelanggan.' 
          : order.status === 'Cancelled'
          ? 'Pesanan telah dibatalkan.'
          : 'Estimasi pengantaran: Besok sebelum jam 17:00 WIB';
      }

      // Isi Rincian Nota
      const trackService = document.getElementById('trackService');
      const trackWeight = document.getElementById('trackWeight');
      const trackScent = document.getElementById('trackScent');
      const trackAddons = document.getElementById('trackAddons');
      const trackScheduleTime = document.getElementById('trackScheduleTime');
      const trackAddress = document.getElementById('trackAddress');
      const trackPaymentMethod = document.getElementById('trackPaymentMethod');
      const trackTotalPrice = document.getElementById('trackTotalPrice');

      if (trackService) trackService.textContent = order.serviceName;
      if (trackWeight) trackWeight.textContent = `${order.weightKg} kg`;
      if (trackScent) trackScent.textContent = order.scent || 'Lavender Breeze';
      if (trackAddons) trackAddons.textContent = (order.addons && order.addons.length > 0) ? order.addons.join(', ') : 'Tidak ada';
      if (trackScheduleTime) trackScheduleTime.textContent = `${order.scheduleDate || 'Hari Ini'} • ${order.scheduleTime}`;
      if (trackAddress) trackAddress.textContent = order.address || 'Alamat Utama';
      if (trackPaymentMethod) trackPaymentMethod.textContent = order.payMethod || 'COD';
      if (trackTotalPrice) trackTotalPrice.textContent = formatRupiah(order.totalPrice);

      // Render 6-Stage Timeline
      renderTimeline(order);

      // Cek tombol pembatalan pesanan
      const cancelCard = document.getElementById('cancelOrderContainer');
      const cancelEligibilityNote = document.getElementById('cancelEligibilityNote');
      if (cancelCard) {
        if (order.statusId <= 2 && order.status !== 'Cancelled') {
          cancelCard.style.display = 'block';
          if (cancelEligibilityNote) cancelEligibilityNote.textContent = 'Pesanan dapat dibatalkan sebelum kurir menjemput pakaian.';
        } else {
          cancelCard.style.display = 'none';
        }
      }

      if (modal) modal.classList.add('active');
      refreshIcons();
    }

    function renderTimeline(order) {
      const container = document.getElementById('trackingTimelineContainer');
      if (!container) return;

      const currentId = order.statusId || 1;

      container.innerHTML = ORDER_STATUSES.map(s => {
        const isDone = s.id < currentId || order.status === 'Delivered';
        const isCurrent = s.id === currentId && order.status !== 'Delivered';
        const isPending = s.id > currentId;

        let dotClass = 'timeline-dot';
        if (isDone) dotClass += ' done';
        else if (isCurrent) dotClass += ' active pulse';

        return `
          <div class="timeline-step ${isDone ? 'step-done' : ''} ${isCurrent ? 'step-current' : ''}">
            <div class="${dotClass}">
              <i data-lucide="${isDone ? 'check' : isCurrent ? 'loader-2' : 'circle'}"></i>
            </div>
            <div class="timeline-content">
              <h5 class="timeline-step-title ${isCurrent ? 'text-primary font-bold' : ''}">${s.label} (${s.key})</h5>
              <p class="timeline-step-desc">${s.description}</p>
            </div>
          </div>
        `;
      }).join('');

      refreshIcons();
    }

    // 4. Simulator Controller (Demo Advance & Reset Status)
    function initSimulatorControls() {
      const advanceBtn = document.getElementById('btnAdvanceStatus');
      const resetBtn = document.getElementById('btnResetStatus');

      if (advanceBtn) {
        advanceBtn.addEventListener('click', () => {
          if (!currentTrackingOrder) return;

          let currentId = currentTrackingOrder.statusId || 1;
          if (currentId >= 6) {
            showToast('Pesanan sudah mencapai status final (Delivered)!', 'info');
            return;
          }

          const nextStatus = ORDER_STATUSES.find(s => s.id === currentId + 1);
          if (nextStatus) {
            const updated = state.updateOrderStatus(currentTrackingOrder.id, nextStatus.key);
            if (updated) {
              currentTrackingOrder = updated;
              openTrackingModal(updated.id);
              renderOrders();
              if (typeof window.renderDesktopContent === 'function' && document.body.classList.contains('desktop-pc-mode')) {
                window.renderDesktopContent(true);
              }
              showToast(`Status dimajukan ke: ${nextStatus.label}`, 'success');
            }
          }
        });
      }

      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          if (!currentTrackingOrder) return;
          const resetStatus = ORDER_STATUSES[0];
          const updated = state.updateOrderStatus(currentTrackingOrder.id, resetStatus.key);
          if (updated) {
            currentTrackingOrder = updated;
            openTrackingModal(updated.id);
            renderOrders();
            if (typeof window.renderDesktopContent === 'function' && document.body.classList.contains('desktop-pc-mode')) {
              window.renderDesktopContent(true);
            }
            showToast('Status di-reset kembali ke Pesanan Diterima.', 'info');
          }
        });
      }

      // Pembatalan Pesanan
      const cancelBtn = document.getElementById('btnCancelThisOrder');
      if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
          if (!currentTrackingOrder) return;
          const isConfirmed = confirm(`Yakin ingin membatalkan pesanan #${currentTrackingOrder.id}?`);
          if (!isConfirmed) return;

          const orders = state.getOrders();
          const target = orders.find(o => o.id === currentTrackingOrder.id);
          if (target) {
            target.status = 'Cancelled';
            target.statusId = 0;
            state.saveOrders(orders);
            currentTrackingOrder = target;
            openTrackingModal(target.id);
            renderOrders();
            if (typeof window.renderDesktopContent === 'function' && document.body.classList.contains('desktop-pc-mode')) {
              window.renderDesktopContent(true);
            }
            showToast(`Pesanan #${target.id} telah dibatalkan.`, 'info');
          }
        });
      }

      // Close Tracking Modal
      const closeBtn = document.getElementById('closeTrackingModalBtn');
      const modal = document.getElementById('orderDetailModal');
      if (closeBtn && modal) {
        closeBtn.addEventListener('click', () => {
          modal.classList.remove('active');
        });
      }

      if (modal) {
        modal.addEventListener('click', (e) => {
          if (e.target === modal) modal.classList.remove('active');
        });
      }
    }

    // 5. Cek auto-open tracking dari parameter URL (?track=LDG-...)
    function checkUrlTracking() {
      const urlParams = new URLSearchParams(window.location.search);
      const trackId = urlParams.get('track');
      if (trackId) {
        setTimeout(() => {
          openTrackingModal(trackId);
        }, 200);
      }
    }

    // Ekspor fungsi agar dapat dipanggil dari tampilan desktop
    window.openOrderTrackingModal = openTrackingModal;

    // Inisialisasi Seluruh Komponen Halaman Pesanan
    renderOrders();
    initTabs();
    initSimulatorControls();
    checkUrlTracking();
    refreshIcons();
  });
})();

