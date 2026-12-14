/**
 * LaundriGo — Admin Workshop & Inventory Dashboard Controller
 * Mengelola Antrean Pesanan, Status Pencucian, dan Stok Bahan Baku Laundry
 */

(function () {
  'use strict';

  // Global variables & filters
  let currentOrderFilter = 'all';
  let orderSearchQuery = '';
  let currentInvFilter = 'all';
  let invSearchQuery = '';
  let activeDetailOrderId = null;

  document.addEventListener('DOMContentLoaded', () => {
    if (!window.app) return;

    initAdminTheme();
    initTabNavigation();
    initFilterHandlers();
    initModalHandlers();
    initFormHandlers();

    // Render Initial State
    refreshDashboard();

    window.app.refreshIcons();
  });

  // --- Theme Management ---
  function initAdminTheme() {
    const themeBtn = document.getElementById('adminThemeToggleBtn');
    if (!themeBtn) return;

    const applyTheme = (isDark) => {
      document.body.classList.toggle('theme-dark', isDark);
      document.body.classList.toggle('theme-light', !isDark);
      localStorage.setItem('laundrigo_theme', isDark ? 'dark' : 'light');
      themeBtn.innerHTML = `<i data-lucide="${isDark ? 'sun' : 'moon'}"></i>`;
      window.app.refreshIcons();
    };

    themeBtn.addEventListener('click', () => {
      const isDark = !document.body.classList.contains('theme-dark');
      applyTheme(isDark);
    });

    const saved = localStorage.getItem('laundrigo_theme');
    if (saved === 'dark') {
      applyTheme(true);
    }
  }

  // --- Tab Navigation ---
  function initTabNavigation() {
    const navButtons = document.querySelectorAll('.admin-nav-btn[data-tab]');
    navButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetTab = btn.getAttribute('data-tab');

        // Switch active button
        navButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Switch tab views
        document.querySelectorAll('.admin-tab-view').forEach(view => {
          view.classList.remove('active-tab');
        });
        const activeView = document.getElementById(targetTab);
        if (activeView) activeView.classList.add('active-tab');

        refreshDashboard();
        window.app.refreshIcons();
      });
    });
  }

  // --- Filter and Search Event Handlers ---
  function initFilterHandlers() {
    // Orders filter chips
    document.querySelectorAll('[data-order-filter]').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('[data-order-filter]').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        currentOrderFilter = chip.getAttribute('data-order-filter');
        renderOrdersTable();
      });
    });

    // Orders search input
    const orderSearchInput = document.getElementById('orderSearchInput');
    if (orderSearchInput) {
      orderSearchInput.addEventListener('input', (e) => {
        orderSearchQuery = e.target.value.toLowerCase().trim();
        renderOrdersTable();
      });
    }

    // Inventory filter chips
    document.querySelectorAll('[data-inv-filter]').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('[data-inv-filter]').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        currentInvFilter = chip.getAttribute('data-inv-filter');
        renderInventoryTable();
      });
    });

    // Inventory search input
    const invSearchInput = document.getElementById('inventorySearchInput');
    if (invSearchInput) {
      invSearchInput.addEventListener('input', (e) => {
        invSearchQuery = e.target.value.toLowerCase().trim();
        renderInventoryTable();
      });
    }

    // Export Logs CSV
    const btnExport = document.getElementById('btnExportLogs');
    if (btnExport) {
      btnExport.addEventListener('click', exportLogsToCSV);
    }
  }

  // --- Modal Openers & Closers ---
  function initModalHandlers() {
    // Quick New Order Buttons
    const openNewOrder = () => openAdminModal('modalNewOrder');
    const btnQNew = document.getElementById('btnQuickNewOrder');
    const btnHNew = document.getElementById('btnHeaderNewOrder');
    const btnONew = document.getElementById('btnOrdersNewOrder');
    if (btnQNew) btnQNew.addEventListener('click', openNewOrder);
    if (btnHNew) btnHNew.addEventListener('click', openNewOrder);
    if (btnONew) btnONew.addEventListener('click', openNewOrder);

    // Quick Restock Buttons
    const openRestock = () => {
      populateRestockDropdown();
      openAdminModal('modalRestock');
    };
    const btnQRestock = document.getElementById('btnQuickRestock');
    const btnHRestock = document.getElementById('btnHeaderRestock');
    const btnIRestock = document.getElementById('btnInventoryRestock');
    const btnAlertRestock = document.getElementById('btnAlertRestock');
    if (btnQRestock) btnQRestock.addEventListener('click', openRestock);
    if (btnHRestock) btnHRestock.addEventListener('click', openRestock);
    if (btnIRestock) btnIRestock.addEventListener('click', openRestock);
    if (btnAlertRestock) btnAlertRestock.addEventListener('click', openRestock);

    // New Inventory Item Button
    const btnModalNewItem = document.getElementById('btnModalNewItem');
    if (btnModalNewItem) {
      btnModalNewItem.addEventListener('click', () => openAdminModal('modalNewInventory'));
    }

    // Backdrop click close
    document.querySelectorAll('.admin-modal-overlay').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.classList.remove('active');
        }
      });
    });
  }

  // --- Form Submissions ---
  function initFormHandlers() {
    // 1. Form Restock
    const formRestock = document.getElementById('formRestock');
    if (formRestock) {
      formRestock.addEventListener('submit', (e) => {
        e.preventDefault();
        const itemId = document.getElementById('restockItemSelect').value;
        const qty = parseFloat(document.getElementById('restockQuantity').value);
        const supplier = document.getElementById('restockSupplier').value.trim();
        const notes = document.getElementById('restockNotes').value.trim();

        if (!itemId || isNaN(qty) || qty <= 0) {
          window.app.showToast('Masukkan jumlah restock yang valid', 'error');
          return;
        }

        const reason = notes ? `${notes} (${supplier || 'Supplier'})` : `Restock ${supplier || ''}`;
        window.app.state.updateStock(itemId, qty, reason);

        window.app.showToast(`Berhasil menambah stok +${qty}!`, 'success');
        closeAdminModal('modalRestock');
        formRestock.reset();
        refreshDashboard();
      });
    }

    // 2. Form New Inventory Item
    const formNewInv = document.getElementById('formNewInventory');
    if (formNewInv) {
      formNewInv.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('newInvName').value.trim();
        const category = document.getElementById('newInvCategory').value;
        const unit = document.getElementById('newInvUnit').value;
        const currentStock = parseFloat(document.getElementById('newInvStock').value) || 0;
        const minStock = parseFloat(document.getElementById('newInvMinStock').value) || 10;
        const pricePerUnit = parseFloat(document.getElementById('newInvPrice').value) || 0;
        const supplier = document.getElementById('newInvSupplier').value.trim();

        if (!name) {
          window.app.showToast('Nama bahan baku wajib diisi', 'error');
          return;
        }

        window.app.state.addInventoryItem({
          name,
          category,
          unit,
          currentStock,
          minStock,
          pricePerUnit,
          supplier
        });

        window.app.showToast(`Bahan baku "${name}" berhasil ditambahkan!`, 'success');
        closeAdminModal('modalNewInventory');
        formNewInv.reset();
        refreshDashboard();
      });
    }

    // 3. Form New Manual Order
    const formNewOrder = document.getElementById('formNewOrder');
    if (formNewOrder) {
      formNewOrder.addEventListener('submit', (e) => {
        e.preventDefault();
        const customerName = document.getElementById('orderCustomerName').value.trim();
        const serviceId = document.getElementById('orderServiceSelect').value;
        const weightKg = parseFloat(document.getElementById('orderWeight').value) || 3.0;
        const scent = document.getElementById('orderScent').value;
        const payMethod = document.getElementById('orderPayMethod').value;
        const address = document.getElementById('orderAddress').value.trim() || 'Datang Langsung ke Workshop';
        const notes = document.getElementById('orderNotes').value.trim();

        const serviceObj = window.app.LAUNDRY_SERVICES.find(s => s.id === serviceId) || window.app.LAUNDRY_SERVICES[0];
        const basePrice = Math.round(window.app.toRupiahNumber(serviceObj.pricePerUnit) * weightKg);
        const totalPrice = basePrice;

        const newOrder = {
          id: 'LDG-' + Math.floor(10000 + Math.random() * 90000),
          createdAt: new Date().toISOString(),
          customerName: customerName,
          serviceId: serviceObj.id,
          serviceName: serviceObj.name,
          weightKg: weightKg,
          unit: serviceObj.unit,
          scent: scent,
          addons: [],
          scheduleDate: 'Hari Ini',
          scheduleTime: 'Langsung di Workshop',
          address: address,
          notes: notes,
          payMethod: payMethod,
          basePrice: basePrice,
          addonsPrice: 0,
          discount: 0,
          totalPrice: totalPrice,
          status: 'Processing',
          statusId: 4
        };

        const orders = window.app.state.getOrders();
        orders.unshift(newOrder);
        window.app.state.saveOrders(orders);

        // Otomatis alokasikan/potong stok bahan baku untuk pesanan ini!
        window.app.state.deductStockForOrder(newOrder);

        window.app.showToast(`Pesanan #${newOrder.id} dibuat & bahan baku otomatis teralokasi!`, 'success');
        closeAdminModal('modalNewOrder');
        formNewOrder.reset();
        refreshDashboard();
      });
    }
  }

  // --- Master Refresh Function ---
  function refreshDashboard() {
    renderKPIs();
    renderOverviewRecentOrders();
    renderOverviewStockPreview();
    renderOrdersTable();
    renderInventoryTable();
    renderLogsTable();
  }

  // --- 1. KPI Metrics Rendering ---
  function renderKPIs() {
    const orders = window.app.state.getOrders();
    const inventory = window.app.state.getInventory();

    const totalOrders = orders.length;
    const activeOrders = orders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled').length;

    // Total revenue in Rupiah
    const totalRev = orders.reduce((sum, o) => sum + window.app.toRupiahNumber(o.totalPrice || 0), 0);
    // Total laundry weight processed
    const totalWeight = orders.reduce((sum, o) => sum + (parseFloat(o.weightKg) || 0), 0);
    // Items with stock <= minStock
    const lowStockItems = inventory.filter(i => (parseFloat(i.currentStock) || 0) <= (parseFloat(i.minStock) || 0));

    setText('kpiTotalOrders', totalOrders);
    setText('kpiActiveOrdersBadge', `${activeOrders} Aktif`);
    setText('kpiTotalRevenue', `Rp ${formatRupiah(totalRev)}`);
    setText('kpiTotalWeight', `${totalWeight.toFixed(1)} kg`);
    setText('kpiLowStockCount', `${lowStockItems.length} Item`);

    // Sidebar Badges
    setText('sidebarOrderCount', activeOrders);
    setText('sidebarLowStockCount', lowStockItems.length);

    // Overview Low Stock Banner
    const banner = document.getElementById('overviewAlertBanner');
    if (banner) {
      if (lowStockItems.length > 0) {
        banner.style.display = 'flex';
        setText('alertBannerTitle', `Perhatian: ${lowStockItems.length} Bahan Baku Menipis!`);
        setText('alertBannerDesc', `Bahan: ${lowStockItems.map(i => i.name).slice(0, 3).join(', ')}${lowStockItems.length > 3 ? '...' : ''} telah mencapai batas minimum.`);
      } else {
        banner.style.display = 'none';
      }
    }
  }

  // --- 2. Overview Tab Previews ---
  function renderOverviewRecentOrders() {
    const tbody = document.getElementById('overviewRecentOrdersBody');
    if (!tbody) return;

    const orders = window.app.state.getOrders().slice(0, 5);
    if (orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:24px;color:var(--color-gray);">Belum ada pesanan masuk.</td></tr>';
      return;
    }

    tbody.innerHTML = orders.map(order => {
      const statusPill = getStatusPill(order.status);
      const custName = order.customerName || 'Jane Doe';
      return `
        <tr>
          <td>
            <strong style="color:var(--color-primary);">${order.id}</strong>
            <div style="font-size:0.75rem;color:var(--color-gray);">${custName}</div>
          </td>
          <td>
            <div>${order.serviceName}</div>
            <span style="font-size:0.75rem;color:var(--color-gray);">${order.weightKg} ${order.unit || 'kg'}</span>
          </td>
          <td>${statusPill}</td>
          <td>
            <button class="btn-table-action" title="Lihat Struk Resi" onclick="openReceiptModal('${order.id}')">
              <i data-lucide="printer"></i>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    window.app.refreshIcons();
  }

  function renderOverviewStockPreview() {
    const container = document.getElementById('overviewStockPreviewList');
    if (!container) return;

    const inventory = window.app.state.getInventory();
    // Sort low stock items first
    const sorted = [...inventory].sort((a, b) => {
      const ratioA = (a.currentStock / a.minStock);
      const ratioB = (b.currentStock / b.minStock);
      return ratioA - ratioB;
    }).slice(0, 5);

    container.innerHTML = sorted.map(item => {
      const ratio = item.currentStock / item.minStock;
      let barClass = 'bar-safe';
      let statusText = 'Aman';
      let pillClass = 'inv-status-safe';

      if (ratio <= 0.5) {
        barClass = 'bar-danger';
        statusText = 'Kritis';
        pillClass = 'inv-status-danger';
      } else if (ratio <= 1.0) {
        barClass = 'bar-warning';
        statusText = 'Menipis';
        pillClass = 'inv-status-warning';
      }

      const percent = Math.min(100, Math.round(ratio * 100));

      return `
        <div style="background:var(--bg-subtle);border:1px solid var(--color-border);border-radius:var(--radius-md);padding:12px 14px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
            <strong style="font-size:0.83rem;color:var(--color-dark-navy);">${item.name}</strong>
            <span class="inv-status-pill ${pillClass}">${statusText}</span>
          </div>
          <div class="stock-level-container">
            <div class="stock-level-num">
              <span>${item.currentStock} ${item.unit}</span>
              <span class="stock-min-hint">Min: ${item.minStock} ${item.unit}</span>
            </div>
            <div class="stock-bar-track">
              <div class="stock-bar-fill ${barClass}" style="width: ${percent}%;"></div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // --- 3. Orders Management Table ---
  function renderOrdersTable() {
    const tbody = document.getElementById('ordersFullTableBody');
    if (!tbody) return;

    let orders = window.app.state.getOrders();

    // Filter status
    if (currentOrderFilter !== 'all') {
      orders = orders.filter(o => o.status === currentOrderFilter);
    }

    // Search query
    if (orderSearchQuery) {
      orders = orders.filter(o =>
        (o.id && o.id.toLowerCase().includes(orderSearchQuery)) ||
        (o.customerName && o.customerName.toLowerCase().includes(orderSearchQuery)) ||
        (o.address && o.address.toLowerCase().includes(orderSearchQuery)) ||
        (o.notes && o.notes.toLowerCase().includes(orderSearchQuery))
      );
    }

    if (orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:36px;color:var(--color-gray);">Tidak ada pesanan yang sesuai filter.</td></tr>';
      return;
    }

    tbody.innerHTML = orders.map(order => {
      const date = new Date(order.createdAt);
      const dateStr = date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
      const custName = order.customerName || 'Jane Doe';
      const totalRupiah = formatRupiah(window.app.toRupiahNumber(order.totalPrice || 0));

      // Status selector options
      const statusOptions = window.app.ORDER_STATUSES.map(st => {
        return `<option value="${st.key}" ${st.key === order.status ? 'selected' : ''}>${st.label}</option>`;
      }).join('');

      return `
        <tr>
          <td>
            <strong style="font-family:var(--font-heading);color:var(--color-primary);">${order.id}</strong>
          </td>
          <td style="font-size:0.78rem;color:var(--color-gray);white-space:nowrap;">${dateStr}</td>
          <td>
            <div style="font-weight:700;">${custName}</div>
            <div style="font-size:0.75rem;color:var(--color-gray);max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              ${order.address || 'Pickup Delivery'}
            </div>
          </td>
          <td>
            <div style="font-weight:600;">${order.serviceName}</div>
            <div style="font-size:0.75rem;color:var(--color-gray);">${order.weightKg} ${order.unit || 'kg'}</div>
          </td>
          <td>
            <div>${order.scent || '-'}</div>
            ${order.notes ? `<div style="font-size:0.72rem;color:var(--color-primary);font-style:italic;">"${order.notes}"</div>` : ''}
          </td>
          <td>
            <div style="font-weight:800;">Rp ${totalRupiah}</div>
            <div style="font-size:0.72rem;color:var(--color-gray);">${order.payMethod || 'COD'}</div>
          </td>
          <td>
            <select class="order-status-select" onchange="handleOrderStatusChange('${order.id}', this.value)">
              ${statusOptions}
            </select>
          </td>
          <td>
            <div class="table-actions-cell">
              <button class="btn-table-action" title="Cetak Struk Resi" onclick="openReceiptModal('${order.id}')">
                <i data-lucide="printer"></i>
              </button>
              <button class="btn-table-action action-restock" title="Proses & Potong Stok Bahan" onclick="handleProcessOrderWithStock('${order.id}')">
                <i data-lucide="washing-machine"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    window.app.refreshIcons();
  }

  // Handler update status order
  window.handleOrderStatusChange = function (orderId, newStatusKey) {
    const updated = window.app.state.updateOrderStatus(orderId, newStatusKey);
    if (updated) {
      // Jika status berubah ke 'Processing' (Sedang Dicuci), alokasikan stok bahan
      if (newStatusKey === 'Processing') {
        window.app.state.deductStockForOrder(updated);
        window.app.showToast(`Status #${orderId} diperbarui & bahan deterjen otomatis terpotong!`, 'success');
      } else {
        window.app.showToast(`Status #${orderId} diubah menjadi "${newStatusKey}"`, 'info');
      }
      refreshDashboard();
    }
  };

  window.handleProcessOrderWithStock = function (orderId) {
    const order = window.app.state.getOrderById(orderId);
    if (!order) return;

    window.app.state.updateOrderStatus(orderId, 'Processing');
    window.app.state.deductStockForOrder(order);
    window.app.showToast(`Pesanan #${orderId} langsung diproses & bahan baku workshop teralokasi!`, 'success');
    refreshDashboard();
  };

  // --- 4. Inventory Table Rendering ---
  function renderInventoryTable() {
    const tbody = document.getElementById('inventoryTableBody');
    if (!tbody) return;

    let items = window.app.state.getInventory();

    // Filter kategori / status
    if (currentInvFilter === 'low-stock') {
      items = items.filter(i => (parseFloat(i.currentStock) || 0) <= (parseFloat(i.minStock) || 0));
    } else if (currentInvFilter !== 'all') {
      items = items.filter(i => i.category === currentInvFilter);
    }

    // Search query
    if (invSearchQuery) {
      items = items.filter(i =>
        (i.name && i.name.toLowerCase().includes(invSearchQuery)) ||
        (i.sku && i.sku.toLowerCase().includes(invSearchQuery)) ||
        (i.supplier && i.supplier.toLowerCase().includes(invSearchQuery))
      );
    }

    if (items.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:36px;color:var(--color-gray);">Tidak ada bahan baku yang cocok dengan pencarian.</td></tr>';
      return;
    }

    tbody.innerHTML = items.map(item => {
      const ratio = item.currentStock / item.minStock;
      let barClass = 'bar-safe';
      let statusText = 'Aman';
      let pillClass = 'inv-status-safe';

      if (ratio <= 0.5) {
        barClass = 'bar-danger';
        statusText = 'Kritis / Habis';
        pillClass = 'inv-status-danger';
      } else if (ratio <= 1.0) {
        barClass = 'bar-warning';
        statusText = 'Stok Menipis';
        pillClass = 'inv-status-warning';
      }

      const percent = Math.min(100, Math.round(ratio * 100));

      return `
        <tr>
          <td>
            <div style="font-weight:800;color:var(--color-dark-navy);">${item.name}</div>
            <div style="font-size:0.72rem;color:var(--color-gray);font-family:monospace;">${item.sku || '-'}</div>
          </td>
          <td>
            <span style="font-size:0.78rem;font-weight:600;color:var(--color-gray-dark);">${item.category}</span>
          </td>
          <td>
            <div class="stock-level-container">
              <div class="stock-level-num">
                <span style="font-size:0.95rem;color:${ratio <= 0.5 ? 'var(--color-danger)' : 'inherit'};">${item.currentStock} ${item.unit}</span>
                <span class="stock-min-hint">Min: ${item.minStock}</span>
              </div>
              <div class="stock-bar-track">
                <div class="stock-bar-fill ${barClass}" style="width: ${percent}%;"></div>
              </div>
            </div>
          </td>
          <td>${item.unit}</td>
          <td>
            <span class="inv-status-pill ${pillClass}">${statusText}</span>
          </td>
          <td>Rp ${formatRupiah(item.pricePerUnit || 0)}</td>
          <td>
            <div>${item.supplier || '-'}</div>
            <div style="font-size:0.72rem;color:var(--color-gray);">${item.lastRestocked || '-'}</div>
          </td>
          <td>
            <div class="table-actions-cell">
              <button class="btn-table-action action-restock" title="Restock Tambah Stok (+5)" onclick="quickAdjustStock('${item.id}', 5)">
                <i data-lucide="plus"></i>
              </button>
              <button class="btn-table-action" title="Gunakan / Kurangi Stok (-1)" onclick="quickAdjustStock('${item.id}', -1)">
                <i data-lucide="minus"></i>
              </button>
              <button class="btn-table-action action-danger" title="Hapus Bahan" onclick="handleDeleteInventory('${item.id}')">
                <i data-lucide="trash-2"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    window.app.refreshIcons();
  }

  // Quick adjust stock
  window.quickAdjustStock = function (itemId, delta) {
    const inv = window.app.state.getInventory();
    const item = inv.find(i => i.id === itemId);
    if (!item) return;

    const action = delta > 0 ? 'Restock Penambahan Cepat' : 'Pengurangan Pemakaian Manual';
    window.app.state.updateStock(itemId, delta, action);
    window.app.showToast(`${item.name}: Stok ${delta > 0 ? '+' + delta : delta} ${item.unit}`, 'info');
    refreshDashboard();
  };

  window.handleDeleteInventory = function (itemId) {
    const inv = window.app.state.getInventory();
    const item = inv.find(i => i.id === itemId);
    if (!item) return;

    if (confirm(`Yakin ingin menghapus bahan baku "${item.name}" dari sistem?`)) {
      window.app.state.deleteInventoryItem(itemId);
      window.app.showToast(`Bahan baku "${item.name}" telah dihapus`, 'info');
      refreshDashboard();
    }
  };

  // --- 5. Logs Table Rendering ---
  function renderLogsTable() {
    const tbody = document.getElementById('logsTableBody');
    if (!tbody) return;

    const logs = window.app.state.getInventoryLogs();
    if (logs.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:36px;color:var(--color-gray);">Belum ada riwayat mutasi stok.</td></tr>';
      return;
    }

    tbody.innerHTML = logs.map(log => {
      const date = new Date(log.timestamp);
      const dateStr = date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
      const isIncoming = log.type === 'in';

      return `
        <tr>
          <td style="font-size:0.78rem;color:var(--color-gray);white-space:nowrap;">${dateStr}</td>
          <td><strong>${log.itemName}</strong></td>
          <td>
            <span class="inv-status-pill ${isIncoming ? 'inv-status-safe' : 'inv-status-warning'}">
              ${isIncoming ? 'Masuk (Restock)' : 'Keluar (Pemakaian)'}
            </span>
          </td>
          <td style="font-weight:800;color:${isIncoming ? 'var(--color-success)' : 'var(--color-danger)'};">
            ${isIncoming ? '+' : '-'}${log.qty} ${log.unit || ''}
          </td>
          <td>${log.ref || '-'}</td>
          <td style="font-size:0.8rem;color:var(--color-gray);">${log.operator || 'Admin Workshop'}</td>
        </tr>
      `;
    }).join('');
  }

  // --- 6. Modal Detail & Print Struk ---
  window.openReceiptModal = function (orderId) {
    const order = window.app.state.getOrderById(orderId);
    if (!order) return;

    activeDetailOrderId = orderId;

    setText('rcptOrderId', order.id);
    const date = new Date(order.createdAt);
    setText('rcptDate', date.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }));
    setText('rcptCustomer', order.customerName || 'Jane Doe');
    setText('rcptAddress', order.address || 'Workshop LaundriGo');
    setText('rcptService', order.serviceName);
    setText('rcptWeight', `${order.weightKg} ${order.unit || 'kg'}`);
    setText('rcptScent', order.scent || 'Standard');

    const addonsRow = document.getElementById('rcptAddonsRow');
    if (addonsRow) {
      if (order.addons && order.addons.length > 0) {
        addonsRow.style.display = 'flex';
        setText('rcptAddons', order.addons.join(', '));
      } else {
        addonsRow.style.display = 'none';
      }
    }

    const subtotal = window.app.toRupiahNumber(order.basePrice || 0);
    const discount = window.app.toRupiahNumber(order.discount || 0);
    const total = window.app.toRupiahNumber(order.totalPrice || 0);

    setText('rcptSubtotal', `Rp ${formatRupiah(subtotal)}`);
    setText('rcptDiscount', `Rp ${formatRupiah(discount)}`);
    setText('rcptTotal', `Rp ${formatRupiah(total)}`);
    setText('rcptPayMethod', order.payMethod || 'COD');
    setText('rcptStatus', order.status);

    openAdminModal('modalOrderDetail');
    window.app.refreshIcons();
  };

  window.printReceipt = function () {
    window.print();
  };

  // Helper Modal Open & Close
  window.openAdminModal = function (modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('active');
  };

  window.closeAdminModal = function (modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');
  };

  // Populate Restock Dropdown
  function populateRestockDropdown() {
    const select = document.getElementById('restockItemSelect');
    if (!select) return;

    const inventory = window.app.state.getInventory();
    select.innerHTML = inventory.map(item => `
      <option value="${item.id}">${item.name} (Stok Saat Ini: ${item.currentStock} ${item.unit})</option>
    `).join('');
  }

  // Export CSV
  function exportLogsToCSV() {
    const logs = window.app.state.getInventoryLogs();
    if (logs.length === 0) {
      window.app.showToast('Belum ada log untuk diekspor', 'info');
      return;
    }

    let csv = 'Waktu,Nama Bahan,Jenis Mutasi,Jumlah,Satuan,Keterangan,Operator\n';
    logs.forEach(l => {
      csv += `"${l.timestamp}","${l.itemName}","${l.type}","${l.qty}","${l.unit}","${l.ref}","${l.operator}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `LaundriGo_Mutasi_Stok_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    window.app.showToast('File CSV berhasil diunduh!', 'success');
  }

  // Helper formatting
  function formatRupiah(num) {
    return Math.round(num || 0).toLocaleString('id-ID');
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function getStatusPill(status) {
    switch (status) {
      case 'Delivered':
        return '<span class="status-pill status-pill-completed">Selesai</span>';
      case 'Processing':
        return '<span class="status-pill status-pill-processing">Dicuci</span>';
      case 'Cancelled':
        return '<span class="status-pill status-pill-cancelled">Dibatalkan</span>';
      default:
        return `<span class="status-pill status-pill-active">${status}</span>`;
    }
  }

})();

