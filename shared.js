/**
 * LaundriGo — Shared Core Logic & State Management
 * Digunakan bersama oleh semua halaman: index.html, booking.html, orders.html, profile.html, login.html
 */

(function (window) {
  'use strict';

  // Kunci Penyimpanan LocalStorage
  const STORAGE_KEYS = {
    USER: 'laundrigo_user',
    USERS_LIST: 'laundrigo_registered_users',
    ORDERS: 'laundrigo_orders',
    ADDRESSES: 'laundrigo_addresses',
    NOTIFICATIONS: 'laundrigo_notifications',
    THEME: 'laundrigo_theme',
    REMEMBER_EMAIL: 'laundrigo_remember_email',
    INVENTORY: 'laundrigo_inventory',
    INVENTORY_LOGS: 'laundrigo_inventory_logs'
  };

  // 6 Tahapan Status Pesanan Resmi LaundriGo
  const ORDER_STATUSES = [
    {
      id: 1,
      key: 'Order Received',
      label: 'Pesanan Diterima',
      description: 'Pesanan Anda telah tercatat dalam sistem LaundriGo.',
      pillClass: 'status-pill-active'
    },
    {
      id: 2,
      key: 'Pickup Scheduled',
      label: 'Jadwal Penjemputan',
      description: 'Kurir telah dijadwalkan untuk menjemput pakaian kotor Anda.',
      pillClass: 'status-pill-active'
    },
    {
      id: 3,
      key: 'Clothes Picked Up',
      label: 'Pakaian Dijemput',
      description: 'Pakaian telah diambil kurir dan dalam perjalanan ke workshop.',
      pillClass: 'status-pill-processing'
    },
    {
      id: 4,
      key: 'Processing',
      label: 'Sedang Dicuci & Disetrika',
      description: 'Pakaian sedang dicuci higienis, dikeringkan, dan disetrika uap.',
      pillClass: 'status-pill-processing'
    },
    {
      id: 5,
      key: 'Ready for Delivery',
      label: 'Siap Diantar',
      description: 'Pakaian rapi & wangi telah dipacking dan siap diantar kurir.',
      pillClass: 'status-pill-active'
    },
    {
      id: 6,
      key: 'Delivered',
      label: 'Telah Diterima',
      description: 'Pakaian bersih telah sampai di depan pintu Anda. Selesai!',
      pillClass: 'status-pill-completed'
    }
  ];

  // Daftar Layanan Laundry (Harga dalam Rupiah)
  const LAUNDRY_SERVICES = [
    {
      id: 'wash-fold',
      name: 'Cuci dan Lipat',
      pricePerUnit: 37500,
      unit: 'kg',
      desc: 'Cuci mesin higienis, pengeringan, dan lipat rapi untuk pakaian sehari-hari.',
      icon: 'sparkles',
      badge: 'Favorit',
      badgeClass: 'popular'
    },
    {
      id: 'wash-iron',
      name: 'Cuci dan Setrika',
      pricePerUnit: 52500,
      unit: 'kg',
      desc: 'Layanan lengkap: cuci bersih, pelembut premium, dan setrika uap rapi.',
      icon: 'shirt',
      badge: 'Paling Hemat',
      badgeClass: 'popular'
    },
    {
      id: 'ironing',
      name: 'Setrika Saja',
      pricePerUnit: 27000,
      unit: 'kg',
      desc: 'Setrika uap profesional bebas kusut untuk kemeja, celana, dan pakaian kerja.',
      icon: 'zap',
      badge: null
    },
    {
      id: 'dry-clean',
      name: 'Dry Cleaning Khusus',
      pricePerUnit: 90000,
      unit: 'item',
      desc: 'Perawatan khusus untuk jas, gaun pesta, jaket kulit, dan bahan sensitif.',
      icon: 'sparkle',
      badge: 'Delicate',
      badgeClass: 'popular'
    },
    {
      id: 'bedding',
      name: 'Bedding & Selimut Tebal',
      pricePerUnit: 67500,
      unit: 'kg',
      desc: 'Pencucian kapasitas besar anti-tungau untuk sprei, selimut, dan bedcover.',
      icon: 'bed-double',
      badge: null
    },
    {
      id: 'sneakers',
      name: 'Cuci Sepatu & Sneakers',
      pricePerUnit: 120000,
      unit: 'pasang',
      desc: 'Pembersihan mendalam, perawatan sol, dan penghilang bau tidak sedap.',
      icon: 'footprints',
      badge: 'Kilat',
      badgeClass: 'express'
    }
  ];

  // Data Awal Seed Demo
  const SEED_DATA = {
    user: {
      id: 'usr_jane_001',
      name: 'Jane Doe',
      email: 'jane.doe@example.com',
      phone: '+62 812-3456-7890',
      tier: 'Gold Member',
      points: 240,
      password: 'password123'
    },
    addresses: [
      {
        id: 'addr_1',
        label: 'Rumah',
        street: 'Jl. Melati No. 42, RT 03/RW 05',
        city: 'Jakarta Selatan, 12410',
        notes: 'Pagar warna hitam, titipkan ke satpam jika tidak di rumah.',
        isDefault: true
      },
      {
        id: 'addr_2',
        label: 'Kantor',
        street: 'Gedung Menara Cyber Lt. 8, Rasuna Said',
        city: 'Jakarta Selatan, 12950',
        notes: 'Antar ke resepsionis lobi sebelum jam 17:00 WIB.',
        isDefault: false
      }
    ],
    orders: [
      {
        id: 'LDG-82914',
        createdAt: '2026-11-02T08:30:00Z',
        serviceId: 'wash-fold',
        serviceName: 'Cuci dan Lipat',
        weightKg: 4.0,
        scent: 'Lavender Breeze',
        addons: ['Pelembut & Pelicin Premium'],
        scheduleDate: 'Hari Ini',
        scheduleTime: '08:00 - 10:00 WIB',
        address: 'Jl. Melati No. 42, RT 03/RW 05',
        notes: 'Tolong pisahkan kaos kaki hitam.',
        payMethod: 'COD',
        basePrice: 150000,
        addonsPrice: 22500,
        discount: 30000,
        totalPrice: 142500,
        status: 'Processing',
        statusId: 4
      },
      {
        id: 'LDG-79102',
        createdAt: '2026-10-28T10:15:00Z',
        serviceId: 'wash-iron',
        serviceName: 'Cuci dan Setrika',
        weightKg: 5.5,
        scent: 'Ocean Fresh',
        addons: ['Pembersih Noda Membandel'],
        scheduleDate: '28 Okt',
        scheduleTime: '11:00 - 13:00 WIB',
        address: 'Jl. Melati No. 42, RT 03/RW 05',
        notes: '',
        payMethod: 'E-Wallet',
        basePrice: 288750,
        addonsPrice: 30000,
        discount: 0,
        totalPrice: 318750,
        status: 'Delivered',
        statusId: 6
      },
      {
        id: 'LDG-74220',
        createdAt: '2026-10-21T14:00:00Z',
        serviceId: 'dry-clean',
        serviceName: 'Dry Cleaning Khusus',
        weightKg: 2.0,
        scent: 'Hypoallergenic',
        addons: [],
        scheduleDate: '21 Okt',
        scheduleTime: '14:00 - 16:00 WIB',
        address: 'Gedung Menara Cyber Lt. 8',
        notes: 'Jas formal warna navy.',
        payMethod: 'Card',
        basePrice: 180000,
        addonsPrice: 0,
        discount: 0,
        totalPrice: 180000,
        status: 'Delivered',
        statusId: 6
      }
    ],
    notifications: [
      {
        id: 'notif_1',
        title: 'Status Cucian Diperbarui',
        message: 'Pesanan #LDG-82914 sedang dicuci & disanitasi di workshop utama LaundriGo.',
        time: '15 menit yang lalu',
        unread: true,
        type: 'status'
      },
      {
        id: 'notif_2',
        title: 'Promo Diskon 20%',
        message: 'Gunakan kode voucher FRESH20 untuk layanan Cuci & Setrika minggu ini!',
        time: '2 jam yang lalu',
        unread: true,
        type: 'promo'
      },
      {
        id: 'notif_3',
        title: 'Poin Ditambahkan',
        message: 'Selamat! Anda memperoleh 42 CleanPoints dari pesanan sebelumnya.',
        time: '1 hari yang lalu',
        unread: false,
        type: 'points'
      }
    ],
    inventory: [
      {
        id: 'inv_1',
        sku: 'DET-LIQ-01',
        name: 'Deterjen Cair Konsentrat EcoClean',
        category: 'Bahan Cuci',
        currentStock: 48,
        minStock: 20,
        unit: 'Liter',
        pricePerUnit: 18000,
        supplier: 'PT Chem Supply Indo',
        lastRestocked: '2026-11-02',
        icon: 'droplets'
      },
      {
        id: 'inv_2',
        sku: 'SCN-LAV-02',
        name: 'Softener & Pewangi Lavender Breeze',
        category: 'Pewangi & Softener',
        currentStock: 22,
        minStock: 15,
        unit: 'Liter',
        pricePerUnit: 25000,
        supplier: 'Aroma Wangi Prima',
        lastRestocked: '2026-10-30',
        icon: 'flower-2'
      },
      {
        id: 'inv_3',
        sku: 'SCN-OCN-03',
        name: 'Softener & Pewangi Ocean Fresh',
        category: 'Pewangi & Softener',
        currentStock: 6,
        minStock: 15,
        unit: 'Liter',
        pricePerUnit: 25000,
        supplier: 'Aroma Wangi Prima',
        lastRestocked: '2026-10-25',
        icon: 'wind'
      },
      {
        id: 'inv_4',
        sku: 'STN-OXY-04',
        name: 'Oxy Bleach Penghilang Noda Membandel',
        category: 'Bahan Cuci',
        currentStock: 12,
        minStock: 10,
        unit: 'Liter',
        pricePerUnit: 32000,
        supplier: 'PT Chem Supply Indo',
        lastRestocked: '2026-10-29',
        icon: 'sparkles'
      },
      {
        id: 'inv_5',
        sku: 'PKG-PLS-05',
        name: 'Plastik Laundry Jinjing Tebal 5kg',
        category: 'Kemasan & Packing',
        currentStock: 340,
        minStock: 100,
        unit: 'Pcs',
        pricePerUnit: 450,
        supplier: 'Aneka Plastik Jaya',
        lastRestocked: '2026-11-02',
        icon: 'package'
      },
      {
        id: 'inv_6',
        sku: 'HNG-KWT-06',
        name: 'Hanger Kawat Coated Putih Anti-Karat',
        category: 'Peralatan & Hanger',
        currentStock: 45,
        minStock: 80,
        unit: 'Pcs',
        pricePerUnit: 1200,
        supplier: 'CV Kawat Presisi',
        lastRestocked: '2026-10-20',
        icon: 'shirt'
      },
      {
        id: 'inv_7',
        sku: 'TAG-LBL-07',
        name: 'Tag Label Barcode Anti-Air Roll (500 label)',
        category: 'Kemasan & Packing',
        currentStock: 5,
        minStock: 3,
        unit: 'Roll',
        pricePerUnit: 45000,
        supplier: 'Mitra Labelindo',
        lastRestocked: '2026-10-22',
        icon: 'tag'
      },
      {
        id: 'inv_8',
        sku: 'SHC-CLN-08',
        name: 'Sabun Khusus Sneaker & Tas Premium',
        category: 'Bahan Cuci',
        currentStock: 9,
        minStock: 6,
        unit: 'Botol',
        pricePerUnit: 38000,
        supplier: 'ShoeCare Jakarta',
        lastRestocked: '2026-10-24',
        icon: 'footprints'
      }
    ],
    inventoryLogs: [
      {
        id: 'log_1',
        timestamp: '2026-11-02T10:30:00Z',
        itemId: 'inv_1',
        itemName: 'Deterjen Cair Konsentrat EcoClean',
        type: 'out',
        qty: 1.0,
        unit: 'Liter',
        ref: 'Pemrosesan Cucian #LDG-82914 (4 kg)',
        operator: 'Admin Workshop'
      },
      {
        id: 'log_2',
        timestamp: '2026-11-02T10:30:00Z',
        itemId: 'inv_2',
        itemName: 'Softener & Pewangi Lavender Breeze',
        type: 'out',
        qty: 0.6,
        unit: 'Liter',
        ref: 'Pemrosesan Cucian #LDG-82914 (4 kg)',
        operator: 'Admin Workshop'
      },
      {
        id: 'log_3',
        timestamp: '2026-11-02T08:15:00Z',
        itemId: 'inv_5',
        itemName: 'Plastik Laundry Jinjing Tebal 5kg',
        type: 'in',
        qty: 200,
        unit: 'Pcs',
        ref: 'Restock Pembelian Faktur #INV-9921',
        operator: 'Admin Workshop'
      },
      {
        id: 'log_4',
        timestamp: '2026-11-01T14:00:00Z',
        itemId: 'inv_3',
        itemName: 'Softener & Pewangi Ocean Fresh',
        type: 'out',
        qty: 1.5,
        unit: 'Liter',
        ref: 'Pemrosesan Cucian #LDG-79102 (5.5 kg)',
        operator: 'Admin Workshop'
      }
    ]
  };

  // State Manager dengan LocalStorage
  class AppStateManager {
    constructor() {
      this.initSeeds();
    }

    initSeeds() {
      if (!localStorage.getItem(STORAGE_KEYS.USER)) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(SEED_DATA.user));
      }
      if (!localStorage.getItem(STORAGE_KEYS.USERS_LIST)) {
        localStorage.setItem(STORAGE_KEYS.USERS_LIST, JSON.stringify([SEED_DATA.user]));
      }
      if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(SEED_DATA.orders));
      }
      if (!localStorage.getItem(STORAGE_KEYS.ADDRESSES)) {
        localStorage.setItem(STORAGE_KEYS.ADDRESSES, JSON.stringify(SEED_DATA.addresses));
      }
      if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
        localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(SEED_DATA.notifications));
      }
      if (!localStorage.getItem(STORAGE_KEYS.INVENTORY)) {
        localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(SEED_DATA.inventory));
      }
      if (!localStorage.getItem(STORAGE_KEYS.INVENTORY_LOGS)) {
        localStorage.setItem(STORAGE_KEYS.INVENTORY_LOGS, JSON.stringify(SEED_DATA.inventoryLogs));
      }
    }

    getUser() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.USER)) || SEED_DATA.user;
      } catch (e) {
        return SEED_DATA.user;
      }
    }

    saveUser(user) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    }

    getOrders() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS)) || SEED_DATA.orders;
      } catch (e) {
        return SEED_DATA.orders;
      }
    }

    saveOrders(orders) {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    }

    getOrderById(id) {
      const orders = this.getOrders();
      return orders.find(o => o.id === id) || null;
    }

    updateOrderStatus(orderId, newStatusKey) {
      const orders = this.getOrders();
      const statusObj = ORDER_STATUSES.find(s => s.key === newStatusKey);
      if (!statusObj) return null;

      const idx = orders.findIndex(o => o.id === orderId);
      if (idx !== -1) {
        orders[idx].status = statusObj.key;
        orders[idx].statusId = statusObj.id;
        this.saveOrders(orders);
        return orders[idx];
      }
      return null;
    }

    getAddresses() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.ADDRESSES)) || SEED_DATA.addresses;
      } catch (e) {
        return SEED_DATA.addresses;
      }
    }

    saveAddresses(addresses) {
      localStorage.setItem(STORAGE_KEYS.ADDRESSES, JSON.stringify(addresses));
    }

    getDefaultAddress() {
      const addrs = this.getAddresses();
      return addrs.find(a => a.isDefault) || addrs[0] || null;
    }

    getNotifications() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) || SEED_DATA.notifications;
      } catch (e) {
        return SEED_DATA.notifications;
      }
    }

    saveNotifications(notifs) {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs));
    }

    getInventory() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.INVENTORY)) || SEED_DATA.inventory;
      } catch (e) {
        return SEED_DATA.inventory;
      }
    }

    saveInventory(inv) {
      localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inv));
    }

    getInventoryLogs() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.INVENTORY_LOGS)) || SEED_DATA.inventoryLogs;
      } catch (e) {
        return SEED_DATA.inventoryLogs;
      }
    }

    saveInventoryLogs(logs) {
      localStorage.setItem(STORAGE_KEYS.INVENTORY_LOGS, JSON.stringify(logs));
    }

    addInventoryLog(log) {
      const logs = this.getInventoryLogs();
      logs.unshift({
        id: 'log_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        timestamp: new Date().toISOString(),
        ...log
      });
      this.saveInventoryLogs(logs.slice(0, 150));
    }

    updateStock(itemId, delta, reason = '', operator = 'Admin Workshop') {
      const inventory = this.getInventory();
      const item = inventory.find(i => i.id === itemId);
      if (!item) return null;

      const oldStock = Number(item.currentStock) || 0;
      const change = Number(delta) || 0;
      const newStock = Math.max(0, Math.round((oldStock + change) * 100) / 100);
      item.currentStock = newStock;
      if (change > 0) {
        item.lastRestocked = new Date().toISOString().split('T')[0];
      }
      this.saveInventory(inventory);

      this.addInventoryLog({
        itemId: item.id,
        itemName: item.name,
        type: change >= 0 ? 'in' : 'out',
        qty: Math.abs(change),
        unit: item.unit,
        ref: reason || (change >= 0 ? 'Restock Penambahan Stok' : 'Penyesuaian Pemakaian Stok'),
        operator: operator
      });

      return item;
    }

    addInventoryItem(newItem) {
      const inventory = this.getInventory();
      const id = 'inv_' + Date.now();
      const item = {
        id,
        sku: newItem.sku || ('SKU-' + Math.floor(1000 + Math.random() * 9000)),
        name: newItem.name,
        category: newItem.category || 'Bahan Cuci',
        currentStock: Number(newItem.currentStock) || 0,
        minStock: Number(newItem.minStock) || 10,
        unit: newItem.unit || 'Liter',
        pricePerUnit: Number(newItem.pricePerUnit) || 0,
        supplier: newItem.supplier || '-',
        lastRestocked: new Date().toISOString().split('T')[0],
        icon: newItem.icon || 'package'
      };
      inventory.push(item);
      this.saveInventory(inventory);
      this.addInventoryLog({
        itemId: item.id,
        itemName: item.name,
        type: 'in',
        qty: item.currentStock,
        unit: item.unit,
        ref: 'Pencatatan Item Bahan Baku Baru',
        operator: 'Admin Workshop'
      });
      return item;
    }

    deleteInventoryItem(itemId) {
      let inventory = this.getInventory();
      const item = inventory.find(i => i.id === itemId);
      if (!item) return false;
      inventory = inventory.filter(i => i.id !== itemId);
      this.saveInventory(inventory);
      this.addInventoryLog({
        itemId: itemId,
        itemName: item.name,
        type: 'out',
        qty: item.currentStock,
        unit: item.unit,
        ref: 'Penghapusan Data Bahan Baku dari Sistem',
        operator: 'Admin Workshop'
      });
      return true;
    }

    deductStockForOrder(order) {
      if (!order) return;
      const weight = Number(order.weightKg) || 3;
      // 1. Kurangi deterjen: ~0.25 Liter per kg
      const detQty = Math.round((weight * 0.25) * 10) / 10;
      this.updateStock('inv_1', -detQty, `Pemakaian Cucian #${order.id} (${weight} kg)`);

      // 2. Kurangi pewangi sesuai scent
      const isLav = order.scent && order.scent.toLowerCase().includes('lavender');
      const scQty = Math.round((weight * 0.15) * 10) / 10;
      this.updateStock(isLav ? 'inv_2' : 'inv_3', -scQty, `Pewangi Cucian #${order.id}`);

      // 3. Kurangi 1 lembar plastik packing
      this.updateStock('inv_5', -1, `Packing Cucian #${order.id}`);
    }
  }

  const state = new AppStateManager();

  // Helper untuk me-refresh ikon Lucide
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  // Sistem Notifikasi Toast
  function showToast(message, type = 'info', duration = 3000) {
    const isDesktop = document.body.classList.contains('desktop-pc-mode');
    const container =
      (isDesktop && document.getElementById('toastContainerDesktop')) ||
      document.getElementById('toastContainer') ||
      document.getElementById('toastContainerDesktop');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let iconName = 'info';
    if (type === 'success') iconName = 'check-circle';
    if (type === 'error') iconName = 'alert-triangle';

    toast.innerHTML = `
      <i data-lucide="${iconName}"></i>
      <span>${message}</span>
    `;

    container.appendChild(toast);
    refreshIcons();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, duration);
  }

  // Jam Status Bar HP
  function initLiveClock() {
    const clockEl = document.getElementById('liveClock');
    if (!clockEl) return;

    const update = () => {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      clockEl.textContent = `${h}:${m}`;
    };
    update();
    setInterval(update, 10000);
  }

  // Kontrol Desktop: Frame Device, PC Full Mode & Dark Theme
  function initDesktopControls() {
    // 1. Frame Mockup Toggle (Mobile Frame ON/OFF)
    const frameBtn = document.getElementById('toggleDeviceFrameBtn');
    const container = document.getElementById('appContainer');
    const frameText = document.getElementById('frameToggleText');

    if (frameBtn && container) {
      frameBtn.addEventListener('click', () => {
        // Jika sedang di PC mode, keluar dulu
        if (document.body.classList.contains('desktop-pc-mode')) return;
        const isFluid = container.classList.toggle('fluid-mode');
        if (frameText) {
          frameText.textContent = isFluid ? 'Mobile Frame: OFF' : 'Mobile Frame: ON';
        }
        showToast(isFluid ? 'Beralih ke Tampilan Lebar' : 'Beralih ke Bingkai HP Mobile', 'info');
      });
    }

    // 2. Desktop PC Full Mode Toggle
    const pcModeBtn = document.getElementById('togglePCModeBtn');
    const pcModeText = document.getElementById('pcModeToggleText');
    const DESKTOP_PC_KEY = 'laundrigo_desktop_pc_mode';

    function applyPCMode(isPC) {
      document.body.classList.toggle('desktop-pc-mode', isPC);
      localStorage.setItem(DESKTOP_PC_KEY, isPC ? '1' : '0');
      if (pcModeText) {
        pcModeText.textContent = isPC ? 'Tampilan PC: ON' : 'Tampilan PC: OFF';
      }
      if (pcModeBtn) {
        const icon = pcModeBtn.querySelector('i');
        if (icon) {
          icon.setAttribute('data-lucide', isPC ? 'monitor-check' : 'monitor');
          refreshIcons();
        }
      }
      // Sinkronisasi konten desktop jika ada
      if (typeof window.renderDesktopContent === 'function') {
        window.renderDesktopContent(isPC);
      }
    }

    if (pcModeBtn) {
      pcModeBtn.addEventListener('click', () => {
        const isPC = !document.body.classList.contains('desktop-pc-mode');
        applyPCMode(isPC);
        showToast(
          isPC ? '🖥️ Beralih ke Tampilan PC Penuh' : '📱 Kembali ke Tampilan Mobile',
          'info'
        );
      });
    }

    // Default tampilan desktop penuh tanpa bingkai mobile frame pada halaman dengan .desktop-pc-layout
    const hasDesktopLayout = !!document.querySelector('.desktop-pc-layout');
    const savedPCMode = localStorage.getItem(DESKTOP_PC_KEY);
    if (hasDesktopLayout && (!pcModeBtn || savedPCMode !== '0')) {
      applyPCMode(true);
    }

    // 3. Theme Toggle (Dark / Light)
    const themeBtn = document.getElementById('themeToggleBtn');
    const applyTheme = (isDark) => {
      document.body.classList.toggle('theme-dark', isDark);
      document.body.classList.toggle('theme-light', !isDark);
      localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
      if (themeBtn) {
        themeBtn.innerHTML = `<i data-lucide="${isDark ? 'sun' : 'moon'}"></i>`;
      }
      refreshIcons();
    };

    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const isDark = !document.body.classList.contains('theme-dark');
        applyTheme(isDark);
      });
    }

    // Ambil preferensi tema tersimpan
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'dark') {
      applyTheme(true);
    }
  }

  // Sinkronisasi data user pada header
  function syncHeaderUser() {
    const user = state.getUser();
    const avatarInitials = document.getElementById('headerAvatarInitials');
    const headerLoc = document.getElementById('headerLocationText');

    if (avatarInitials && user.name) {
      const parts = user.name.split(' ');
      const initials = parts.length > 1 ? `${parts[0][0]}${parts[1][0]}` : parts[0].slice(0, 2);
      avatarInitials.textContent = initials.toUpperCase();
    }

    if (headerLoc) {
      const defAddr = state.getDefaultAddress();
      if (defAddr) {
        headerLoc.textContent = `${defAddr.label} • ${defAddr.street.split(',')[0]}`;
      }
    }
  }

  // Helper untuk konversi & format Rupiah (kompatibel dengan data lama < 1000)
  function toRupiahNumber(amount) {
    const num = Number(amount) || 0;
    if (num === 0) return 0;
    return num > 1000 ? Math.round(num) : Math.round(num * 15000);
  }

  function formatRupiah(amount) {
    return 'Rp ' + toRupiahNumber(amount).toLocaleString('id-ID');
  }

  // Ekspor Global Objek window.app
  window.app = {
    state,
    refreshIcons,
    showToast,
    syncHeaderUser,
    initLiveClock,
    initDesktopControls,
    toRupiahNumber,
    formatRupiah,
    STORAGE_KEYS,
    ORDER_STATUSES,
    LAUNDRY_SERVICES,
    SEED_DATA
  };

  document.addEventListener('DOMContentLoaded', () => {
    initLiveClock();
    initDesktopControls();
    syncHeaderUser();
    refreshIcons();
  });

})(window);

