/**
 * LaundriGo — Mobile-First Web Application Logic
 * Pure Vanilla JavaScript (ES6+) with LocalStorage Persistence
 */

(function () {
  'use strict';

  // ==========================================================================
  // 1. DATA STORES & SEED CONFIGURATION
  // ==========================================================================

  const STORAGE_KEYS = {
    USER: 'laundrigo_user',
    USERS_LIST: 'laundrigo_registered_users',
    ORDERS: 'laundrigo_orders',
    ADDRESSES: 'laundrigo_addresses',
    NOTIFICATIONS: 'laundrigo_notifications',
    THEME: 'laundrigo_theme'
  };

  // 6 Official Order Lifecycle Statuses
  const ORDER_STATUSES = [
    {
      id: 1,
      key: 'Order Received',
      label: 'Order Received',
      description: 'Your booking has been registered in the LaundriGo system.',
      pillClass: 'status-pill-active'
    },
    {
      id: 2,
      key: 'Pickup Scheduled',
      label: 'Pickup Scheduled',
      description: 'A courier has been dispatched for pickup.',
      pillClass: 'status-pill-active'
    },
    {
      id: 3,
      key: 'Clothes Picked Up',
      label: 'Clothes Picked Up',
      description: 'Laundry bag securely collected and in transit to hub.',
      pillClass: 'status-pill-processing'
    },
    {
      id: 4,
      key: 'Processing',
      label: 'Processing',
      description: 'Washing, sanitizing, drying, and steam ironing garments.',
      pillClass: 'status-pill-processing'
    },
    {
      id: 5,
      key: 'Ready for Delivery',
      label: 'Ready for Delivery',
      description: 'Crisp & packed in eco-friendly protective garment bag.',
      pillClass: 'status-pill-active'
    },
    {
      id: 6,
      key: 'Delivered',
      label: 'Delivered',
      description: 'Delivered fresh and clean to your doorstep. Enjoy!',
      pillClass: 'status-pill-completed'
    }
  ];

  // Available Laundry Services
  const LAUNDRY_SERVICES = [
    {
      id: 'wash-fold',
      name: 'Wash & Fold',
      pricePerUnit: 2.50,
      unit: 'kg',
      desc: 'Machine wash, tumble dry, and neat folding for daily wear.',
      icon: 'sparkles',
      badge: 'Popular',
      badgeClass: 'popular'
    },
    {
      id: 'ironing',
      name: 'Ironing Only',
      pricePerUnit: 1.80,
      unit: 'kg',
      desc: 'Professional steam press for crisp, wrinkle-free shirts & dresses.',
      icon: 'zap',
      badge: null
    },
    {
      id: 'wash-iron',
      name: 'Wash & Iron',
      pricePerUnit: 3.50,
      unit: 'kg',
      desc: 'Complete full-service wash, gentle conditioning, and hanger press.',
      icon: 'shirt',
      badge: 'Best Value',
      badgeClass: 'popular'
    },
    {
      id: 'dry-clean',
      name: 'Dry Cleaning',
      pricePerUnit: 6.00,
      unit: 'item',
      desc: 'Delicate solvent care for suits, silks, coats, and formal wear.',
      icon: 'sparkle',
      badge: 'Delicates',
      badgeClass: 'popular'
    },
    {
      id: 'bedding',
      name: 'Bedding & Bulky',
      pricePerUnit: 4.50,
      unit: 'kg',
      desc: 'High-capacity hygiene sanitization for duvets, blankets, and pillows.',
      icon: 'bed-double',
      badge: null
    },
    {
      id: 'sneakers',
      name: 'Shoe & Sneaker Care',
      pricePerUnit: 8.00,
      unit: 'pair',
      desc: 'Deep foam cleaning, sole whitening, and deodorization.',
      icon: 'footprints',
      badge: 'Express',
      badgeClass: 'express'
    }
  ];

  // Initial Seed Data for Demo Experience
  const SEED_DATA = {
    user: {
      id: 'usr_jane_001',
      name: 'Jane Doe',
      email: 'jane.doe@example.com',
      phone: '+1 (555) 234-5678',
      tier: 'Gold Member',
      points: 240,
      password: 'password123'
    },
    addresses: [
      {
        id: 'addr_1',
        label: 'Home',
        street: '123 Maple Ave, Apt 4B',
        city: 'Springfield, 97477',
        notes: 'Ring Apt 4B on intercom or leave with front desk.',
        isDefault: true
      },
      {
        id: 'addr_2',
        label: 'Office',
        street: '450 Innovation Blvd, Suite 300',
        city: 'Springfield, 97477',
        notes: 'Deliver to 3rd floor reception before 5 PM.',
        isDefault: false
      }
    ],
    orders: [
      {
        id: 'LDG-82914',
        createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
        serviceId: 'wash-fold',
        serviceName: 'Wash & Fold',
        weightKg: 4.0,
        scent: 'Lavender Breeze',
        addons: ['Intensive Stain Treatment'],
        scheduleDate: 'Today',
        scheduleTime: '08:00 - 10:00 AM',
        address: '123 Maple Ave, Apt 4B',
        paymentMethod: 'Cash on Delivery (COD)',
        baseCost: 10.00,
        addonsCost: 2.00,
        deliveryFee: 0.00,
        discount: 2.40,
        discountCode: 'FRESH20',
        totalPrice: 9.60,
        status: 'Processing', // Stage 4
        statusHistory: [
          { status: 'Order Received', timestamp: 'Today, 08:15 AM' },
          { status: 'Pickup Scheduled', timestamp: 'Today, 08:30 AM' },
          { status: 'Clothes Picked Up', timestamp: 'Today, 09:10 AM' },
          { status: 'Processing', timestamp: 'Today, 10:00 AM' }
        ]
      },
      {
        id: 'LDG-76120',
        createdAt: new Date(Date.now() - 3 * 86400 * 1000).toISOString(),
        serviceId: 'wash-iron',
        serviceName: 'Wash & Iron',
        weightKg: 5.5,
        scent: 'Ocean Fresh',
        addons: ['Ultra Softening Conditioner'],
        scheduleDate: '3 days ago',
        scheduleTime: '11:00 - 01:00 PM',
        address: '123 Maple Ave, Apt 4B',
        paymentMethod: 'Digital E-Wallet',
        baseCost: 19.25,
        addonsCost: 1.50,
        deliveryFee: 0.00,
        discount: 0.00,
        discountCode: null,
        totalPrice: 20.75,
        status: 'Delivered', // Stage 6
        statusHistory: [
          { status: 'Order Received', timestamp: '3 days ago, 09:00 AM' },
          { status: 'Pickup Scheduled', timestamp: '3 days ago, 10:00 AM' },
          { status: 'Clothes Picked Up', timestamp: '3 days ago, 11:20 AM' },
          { status: 'Processing', timestamp: '3 days ago, 12:30 PM' },
          { status: 'Ready for Delivery', timestamp: '2 days ago, 04:00 PM' },
          { status: 'Delivered', timestamp: '2 days ago, 06:15 PM' }
        ]
      },
      {
        id: 'LDG-71044',
        createdAt: new Date(Date.now() - 7 * 86400 * 1000).toISOString(),
        serviceId: 'bedding',
        serviceName: 'Bedding & Bulky',
        weightKg: 3.0,
        scent: 'Baby / Fragrance Free',
        addons: [],
        scheduleDate: 'Last week',
        scheduleTime: '02:00 - 04:00 PM',
        address: '450 Innovation Blvd, Suite 300',
        paymentMethod: 'Debit / Credit Card',
        baseCost: 13.50,
        addonsCost: 0.00,
        deliveryFee: 2.50,
        discount: 0.00,
        discountCode: null,
        totalPrice: 16.00,
        status: 'Delivered',
        statusHistory: [
          { status: 'Order Received', timestamp: 'Oct 26, 02:00 PM' },
          { status: 'Pickup Scheduled', timestamp: 'Oct 26, 02:30 PM' },
          { status: 'Clothes Picked Up', timestamp: 'Oct 26, 03:15 PM' },
          { status: 'Processing', timestamp: 'Oct 26, 04:00 PM' },
          { status: 'Ready for Delivery', timestamp: 'Oct 27, 09:00 AM' },
          { status: 'Delivered', timestamp: 'Oct 27, 11:30 AM' }
        ]
      }
    ],
    notifications: [
      {
        id: 'notif_1',
        title: 'Laundry in Processing 🧺',
        message: 'Order #LDG-82914 is currently in the washing machine at our hub.',
        time: '2 hours ago',
        unread: true,
        type: 'order'
      },
      {
        id: 'notif_2',
        title: '20% Discount Ready!',
        message: 'Use coupon code FRESH20 for 20% off your next booking.',
        time: 'Yesterday',
        unread: false,
        type: 'promo'
      },
      {
        id: 'notif_3',
        title: 'Order Delivered Successfully 🎉',
        message: 'Order #LDG-76120 has been delivered to your front door.',
        time: '2 days ago',
        unread: false,
        type: 'order'
      }
    ]
  };

  // ==========================================================================
  // 2. STATE MANAGER & PERSISTENCE
  // ==========================================================================

  class AppState {
    constructor() {
      this.initData();
      this.currentView = 'viewHome';
      this.bookingDraft = {
        serviceId: 'wash-fold',
        weight: 4.0,
        scent: 'Lavender Breeze',
        addons: [],
        addressId: null,
        date: 'Today',
        timeSlot: '08:00 - 10:00 AM',
        notes: '',
        discountCode: null,
        discountAmount: 0,
        paymentMethod: 'COD'
      };
      this.currentTrackingOrder = null;
    }

    initData() {
      // User
      if (!localStorage.getItem(STORAGE_KEYS.USER)) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(SEED_DATA.user));
      }
      // Addresses
      if (!localStorage.getItem(STORAGE_KEYS.ADDRESSES)) {
        localStorage.setItem(STORAGE_KEYS.ADDRESSES, JSON.stringify(SEED_DATA.addresses));
      }
      // Orders
      if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(SEED_DATA.orders));
      }
      // Notifications
      if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
        localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(SEED_DATA.notifications));
      }
      // Registered Users DB
      if (!localStorage.getItem(STORAGE_KEYS.USERS_LIST)) {
        localStorage.setItem(STORAGE_KEYS.USERS_LIST, JSON.stringify([SEED_DATA.user]));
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

    getAddresses() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.ADDRESSES)) || [];
      } catch (e) {
        return [];
      }
    }

    saveAddresses(list) {
      localStorage.setItem(STORAGE_KEYS.ADDRESSES, JSON.stringify(list));
    }

    getDefaultAddress() {
      const list = this.getAddresses();
      return list.find(a => a.isDefault) || list[0] || null;
    }

    getOrders() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS)) || [];
      } catch (e) {
        return [];
      }
    }

    saveOrders(list) {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(list));
    }

    getNotifications() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) || [];
      } catch (e) {
        return [];
      }
    }

    saveNotifications(list) {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
    }
  }

  const state = new AppState();

  // ==========================================================================
  // 3. UI CONTROLLER & DOM HELPERS
  // ==========================================================================

  // Safe Lucide icon initializer
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  // Toast Notification System
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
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
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  // Live Clock updater in status bar
  function startLiveClock() {
    const clockEl = document.getElementById('liveClock');
    if (!clockEl) return;
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      clockEl.textContent = `${hours}:${mins}`;
    };
    updateTime();
    setInterval(updateTime, 10000);
  }

  // Dynamic Greeting based on time of day
  function updateGreeting() {
    const hour = new Date().getHours();
    const greetingEl = document.getElementById('greetingTime');
    if (!greetingEl) return;

    if (hour < 12) {
      greetingEl.textContent = 'Good morning,';
    } else if (hour < 17) {
      greetingEl.textContent = 'Good afternoon,';
    } else {
      greetingEl.textContent = 'Good evening,';
    }
  }

  // Navigation switcher
  function switchView(viewId) {
    const views = document.querySelectorAll('.view');
    views.forEach(v => v.classList.remove('active-view'));

    const targetView = document.getElementById(viewId);
    if (targetView) {
      targetView.classList.add('active-view');
      state.currentView = viewId;
      window.scrollTo(0, 0);
      const appMain = document.getElementById('appMain');
      if (appMain) appMain.scrollTop = 0;
    }

    // Update bottom nav highlights
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      if (item.getAttribute('data-view') === viewId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Refresh specific view components
    if (viewId === 'viewHome') {
      renderDashboard();
    } else if (viewId === 'viewOrders') {
      renderOrdersList();
    } else if (viewId === 'viewProfile') {
      renderProfile();
    } else if (viewId === 'viewBooking') {
      setupBookingView();
    }

    refreshIcons();
  }

  // ==========================================================================
  // 4. DASHBOARD / HOME CONTROLLER
  // ==========================================================================

  function renderDashboard() {
    const user = state.getUser();
    updateGreeting();

    // User greeting & initials
    const nameEl = document.getElementById('userGreetingName');
    const avatarInitialsEl = document.getElementById('headerAvatarInitials');
    const pointsEl = document.getElementById('userPointsDisplay');
    const headerLocEl = document.getElementById('headerLocationText');

    if (nameEl) nameEl.textContent = `${user.name} 👋`;
    if (avatarInitialsEl) {
      const parts = user.name.split(' ');
      const initials = parts.length > 1 ? `${parts[0][0]}${parts[1][0]}` : parts[0].slice(0, 2);
      avatarInitialsEl.textContent = initials.toUpperCase();
    }
    if (pointsEl) pointsEl.textContent = user.points || 0;

    // Header location chip
    const defaultAddr = state.getDefaultAddress();
    if (headerLocEl) {
      if (defaultAddr) {
        headerLocEl.textContent = `${defaultAddr.label} • ${defaultAddr.street.split(',')[0]}`;
      } else {
        headerLocEl.textContent = 'Add Pickup Address';
      }
    }

    // Render Active Order Card
    renderActiveOrderSummary();

    // Render Services Grid
    renderServicesGrid();

    // Update badge counts
    updateBadgeCounts();

    refreshIcons();
  }

  function renderActiveOrderSummary() {
    const container = document.getElementById('activeOrderSummaryCard');
    if (!container) return;

    const orders = state.getOrders();
    // Active orders are those NOT Delivered and NOT Cancelled
    const activeOrder = orders.find(o => o.status !== 'Delivered' && o.status !== 'Cancelled');

    if (!activeOrder) {
      container.innerHTML = `
        <div class="empty-active-box">
          <div class="empty-active-text">
            <h4>No laundry in progress</h4>
            <p>Ready to refresh your clothes? Book in 60 seconds.</p>
          </div>
          <button class="btn-sm btn-primary" id="btnQuickBookEmpty">
            <i data-lucide="plus"></i> Book Now
          </button>
        </div>
      `;
      const quickBtn = document.getElementById('btnQuickBookEmpty');
      if (quickBtn) {
        quickBtn.addEventListener('click', () => {
          switchView('viewBooking');
        });
      }
      return;
    }

    // Calculate progress percentage through 6 stages
    const stageIndex = ORDER_STATUSES.findIndex(s => s.key === activeOrder.status);
    const progressPercent = Math.max(15, Math.round(((stageIndex + 1) / ORDER_STATUSES.length) * 100));

    let statusPillClass = 'status-pill-active';
    if (activeOrder.status === 'Processing') statusPillClass = 'status-pill-processing';

    container.innerHTML = `
      <div class="active-card-wrap">
        <div class="active-card-top">
          <div>
            <span class="order-label">ACTIVE ORDER</span>
            <span class="order-id">#${activeOrder.id}</span>
          </div>
          <span class="status-pill ${statusPillClass}">${activeOrder.status}</span>
        </div>
        <div class="active-service-info">${activeOrder.serviceName} • ${activeOrder.weightKg} kg</div>
        <div class="active-meta">Pickup scheduled: ${activeOrder.scheduleDate}, ${activeOrder.scheduleTime}</div>
        
        <div class="mini-progress-track">
          <div class="mini-progress-fill" style="width: ${progressPercent}%"></div>
        </div>

        <div class="active-card-footer">
          <span class="text-primary font-bold">$${activeOrder.totalPrice.toFixed(2)}</span>
          <button class="quick-track-btn" data-order-id="${activeOrder.id}">
            <i data-lucide="navigation"></i>
            <span>Track Order</span>
          </button>
        </div>
      </div>
    `;

    // Hook quick track button
    const trackBtn = container.querySelector('.quick-track-btn');
    if (trackBtn) {
      trackBtn.addEventListener('click', () => {
        openOrderTrackingModal(activeOrder.id);
      });
    }
  }

  function renderServicesGrid() {
    const grid = document.getElementById('servicesGrid');
    if (!grid) return;

    grid.innerHTML = LAUNDRY_SERVICES.map(service => `
      <div class="service-card" data-service-id="${service.id}">
        ${service.badge ? `<span class="service-badge ${service.badgeClass}">${service.badge}</span>` : ''}
        <div class="service-icon-box bg-light-blue">
          <i data-lucide="${service.icon}"></i>
        </div>
        <div class="service-info">
          <h4>${service.name}</h4>
          <p>${service.desc}</p>
        </div>
        <div class="service-pricing">
          <span class="price-tag">$${service.pricePerUnit.toFixed(2)}</span>
          <span class="price-unit">/${service.unit}</span>
        </div>
      </div>
    `).join('');

    // Service card click starts booking with that service pre-selected
    grid.querySelectorAll('.service-card').forEach(card => {
      card.addEventListener('click', () => {
        const serviceId = card.getAttribute('data-service-id');
        startBookingWithService(serviceId);
      });
    });
  }

  function startBookingWithService(serviceId) {
    state.bookingDraft.serviceId = serviceId;
    switchView('viewBooking');
    goToBookingStep(1);
  }

  function updateBadgeCounts() {
    const orders = state.getOrders();
    const activeOrders = orders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled');
    const badge = document.getElementById('navOrdersBadge');
    if (badge) {
      badge.textContent = activeOrders.length;
      badge.style.display = activeOrders.length > 0 ? 'inline-block' : 'none';
    }

    const notifs = state.getNotifications();
    const unreadNotifs = notifs.filter(n => n.unread);
    const notifDot = document.getElementById('notifBadgeDot');
    if (notifDot) {
      notifDot.style.display = unreadNotifs.length > 0 ? 'block' : 'none';
    }
  }

  // ==========================================================================
  // 5. LAUNDRY BOOKING FLOW CONTROLLER
  // ==========================================================================

  let currentBookingStep = 1;

  function setupBookingView() {
    goToBookingStep(currentBookingStep || 1);
    renderBookingServiceOptions();
    renderBookingAddressList();
    renderBookingDateChips();
    recalculateBookingCosts();
    updateWeightGuide();
  }

  function goToBookingStep(stepNum) {
    currentBookingStep = stepNum;

    // Update Step Bubble & Progress
    const bubble = document.getElementById('stepCounterBubble');
    if (bubble) bubble.textContent = `Step ${stepNum}/3`;

    // Step items
    document.querySelectorAll('.progress-step-item').forEach(item => {
      const step = parseInt(item.getAttribute('data-step'), 10);
      if (step < stepNum) {
        item.classList.remove('active');
        item.classList.add('completed');
      } else if (step === stepNum) {
        item.classList.add('active');
        item.classList.remove('completed');
      } else {
        item.classList.remove('active', 'completed');
      }
    });

    // Step lines
    const line1 = document.getElementById('progressLine1');
    const line2 = document.getElementById('progressLine2');
    if (line1) line1.classList.toggle('active', stepNum >= 2);
    if (line2) line2.classList.toggle('active', stepNum >= 3);

    // Step contents
    document.querySelectorAll('.booking-step-content').forEach(content => {
      content.classList.remove('active');
    });

    const targetStep = document.getElementById(`bookingStep${stepNum}`);
    if (targetStep) targetStep.classList.add('active');

    // Scroll container to top
    const appMain = document.getElementById('appMain');
    if (appMain) appMain.scrollTop = 0;

    if (stepNum === 3) {
      renderOrderReviewSummary();
    }

    refreshIcons();
  }

  function renderBookingServiceOptions() {
    const container = document.getElementById('bookingServiceOptions');
    if (!container) return;

    container.innerHTML = LAUNDRY_SERVICES.map(s => {
      const isSelected = s.id === state.bookingDraft.serviceId;
      return `
        <label class="service-select-row ${isSelected ? 'selected' : ''}" data-service="${s.id}">
          <div class="service-select-left">
            <input type="radio" name="selectedServiceRadio" value="${s.id}" class="service-select-radio" ${isSelected ? 'checked' : ''}>
            <div class="service-select-info">
              <h5>${s.name}</h5>
              <span>${s.desc}</span>
            </div>
          </div>
          <span class="service-select-price">$${s.pricePerUnit.toFixed(2)}/${s.unit}</span>
        </label>
      `;
    }).join('');

    container.querySelectorAll('.service-select-row').forEach(row => {
      row.addEventListener('click', (e) => {
        const sId = row.getAttribute('data-service');
        state.bookingDraft.serviceId = sId;
        container.querySelectorAll('.service-select-row').forEach(r => r.classList.remove('selected'));
        row.classList.add('selected');
        const radio = row.querySelector('input[type="radio"]');
        if (radio) radio.checked = true;
        recalculateBookingCosts();
      });
    });
  }

  function updateWeightGuide() {
    const weight = state.bookingDraft.weight;
    const guideText = document.getElementById('weightGuideText');
    if (!guideText) return;

    if (weight <= 3) {
      guideText.innerHTML = `<strong>Estimated: ~6 - 10 garments</strong> (Light weekend wash, gym wear, shirts).`;
    } else if (weight <= 6) {
      guideText.innerHTML = `<strong>Estimated: ~14 - 20 garments</strong> (Weekly individual wash, 8 tees, 3 jeans, bedsheet).`;
    } else if (weight <= 12) {
      guideText.innerHTML = `<strong>Estimated: ~30 - 45 garments</strong> (Couple / family batch wash, multiple sets & towels).`;
    } else {
      guideText.innerHTML = `<strong>Estimated: 50+ bulk garments</strong> (Multi-week family wash, bulky jackets, heavy linens).`;
    }
  }

  function renderBookingAddressList() {
    const container = document.getElementById('bookingAddressList');
    if (!container) return;

    const addresses = state.getAddresses();
    if (addresses.length === 0) {
      container.innerHTML = `
        <div class="empty-active-box">
          <p>No saved addresses found. Please add a pickup address.</p>
        </div>
      `;
      return;
    }

    if (!state.bookingDraft.addressId) {
      const def = state.getDefaultAddress();
      state.bookingDraft.addressId = def ? def.id : addresses[0].id;
    }

    container.innerHTML = addresses.map(addr => {
      const isSelected = addr.id === state.bookingDraft.addressId;
      return `
        <label class="booking-address-card ${isSelected ? 'selected' : ''}" data-addr-id="${addr.id}">
          <input type="radio" name="bookingAddressRadio" value="${addr.id}" ${isSelected ? 'checked' : ''}>
          <div class="addr-card-body">
            <div class="addr-label-row">
              <span class="addr-tag">${addr.label}</span>
              ${addr.isDefault ? '<span class="status-pill status-pill-completed">Default</span>' : ''}
            </div>
            <div class="addr-main">${addr.street}</div>
            <div class="addr-sub">${addr.city} ${addr.notes ? '• ' + addr.notes : ''}</div>
          </div>
        </label>
      `;
    }).join('');

    container.querySelectorAll('.booking-address-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-addr-id');
        state.bookingDraft.addressId = id;
        container.querySelectorAll('.booking-address-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        const radio = card.querySelector('input[type="radio"]');
        if (radio) radio.checked = true;
      });
    });
  }

  function renderBookingDateChips() {
    const container = document.getElementById('dateChipsRow');
    if (!container) return;

    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    const dayAfter = new Date();
    dayAfter.setDate(today.getDate() + 2);

    const formatDay = (d) => d.toLocaleDateString('en-US', { weekday: 'short' });
    const formatDate = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    const dates = [
      { label: 'Today', sub: formatDate(today), value: 'Today' },
      { label: 'Tomorrow', sub: formatDate(tomorrow), value: 'Tomorrow' },
      { label: formatDay(dayAfter), sub: formatDate(dayAfter), value: `${formatDay(dayAfter)}, ${formatDate(dayAfter)}` }
    ];

    container.innerHTML = dates.map((d, index) => `
      <div class="date-chip ${index === 0 ? 'active' : ''}" data-date="${d.value}">
        <span class="day-label">${d.label}</span>
        <span class="date-val">${d.sub}</span>
      </div>
    `).join('');

    container.querySelectorAll('.date-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        container.querySelectorAll('.date-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        state.bookingDraft.date = chip.getAttribute('data-date');
        // Clear custom input if chip selected
        const customDateInput = document.getElementById('customPickupDate');
        if (customDateInput) customDateInput.value = '';
      });
    });

    // Custom date input change listener
    const customDateInput = document.getElementById('customPickupDate');
    if (customDateInput) {
      customDateInput.min = new Date().toISOString().split('T')[0];
      customDateInput.addEventListener('change', (e) => {
        if (e.target.value) {
          container.querySelectorAll('.date-chip').forEach(c => c.classList.remove('active'));
          const selectedDate = new Date(e.target.value);
          state.bookingDraft.date = selectedDate.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
          });
        }
      });
    }
  }

  function recalculateBookingCosts() {
    const currentService = LAUNDRY_SERVICES.find(s => s.id === state.bookingDraft.serviceId) || LAUNDRY_SERVICES[0];
    const weight = state.bookingDraft.weight;

    // Base cost: weight * unit price
    const baseCost = +(weight * currentService.pricePerUnit).toFixed(2);

    // Add-ons cost
    let addonsCost = 0;
    const stainCheckbox = document.getElementById('addonStain');
    const softenerCheckbox = document.getElementById('addonSoftener');
    const expressCheckbox = document.getElementById('addonExpress');

    state.bookingDraft.addons = [];
    if (stainCheckbox && stainCheckbox.checked) {
      addonsCost += 2.00;
      state.bookingDraft.addons.push('Intensive Stain Treatment');
    }
    if (softenerCheckbox && softenerCheckbox.checked) {
      addonsCost += 1.50;
      state.bookingDraft.addons.push('Ultra Softening Conditioner');
    }
    if (expressCheckbox && expressCheckbox.checked) {
      addonsCost += 4.00;
      state.bookingDraft.addons.push('Super Express Rush');
    }

    // Delivery fee is FREE for orders above $15, otherwise $2.50
    const subtotal = baseCost + addonsCost;
    const deliveryFee = subtotal >= 15.00 ? 0.00 : 2.50;

    // Discount Calculation
    let discount = 0;
    if (state.bookingDraft.discountCode === 'FRESH20') {
      discount = +(subtotal * 0.20).toFixed(2);
    } else if (state.bookingDraft.discountCode === 'WELCOME10') {
      discount = Math.min(subtotal, 10.00);
    }
    state.bookingDraft.discountAmount = discount;

    const finalTotal = Math.max(0, +(subtotal + deliveryFee - discount).toFixed(2));

    // Update UI Previews
    const previewEl = document.getElementById('step1PricePreview');
    if (previewEl) previewEl.textContent = `$${(baseCost + addonsCost).toFixed(2)}`;

    // Update Step 3 Breakdown Table
    const weightLabelEl = document.getElementById('calcWeightLabel');
    const baseCostEl = document.getElementById('calcBaseCost');
    const addonsCostEl = document.getElementById('calcAddonsCost');
    const deliveryCostEl = document.getElementById('calcDeliveryCost');
    const discountRow = document.getElementById('discountRow');
    const discountNameEl = document.getElementById('calcDiscountName');
    const discountAmountEl = document.getElementById('calcDiscountAmount');
    const finalTotalEl = document.getElementById('calcFinalTotal');

    if (weightLabelEl) weightLabelEl.textContent = `${weight} ${currentService.unit}`;
    if (baseCostEl) baseCostEl.textContent = `$${baseCost.toFixed(2)}`;
    if (addonsCostEl) addonsCostEl.textContent = `$${addonsCost.toFixed(2)}`;
    if (deliveryCostEl) {
      if (deliveryFee === 0) {
        deliveryCostEl.textContent = 'FREE';
        deliveryCostEl.className = 'text-green font-semibold';
      } else {
        deliveryCostEl.textContent = `$${deliveryFee.toFixed(2)}`;
        deliveryCostEl.className = 'font-semibold';
      }
    }

    if (discountRow) {
      if (discount > 0) {
        discountRow.style.display = 'flex';
        if (discountNameEl) discountNameEl.textContent = state.bookingDraft.discountCode;
        if (discountAmountEl) discountAmountEl.textContent = `-$${discount.toFixed(2)}`;
      } else {
        discountRow.style.display = 'none';
      }
    }

    if (finalTotalEl) finalTotalEl.textContent = `$${finalTotal.toFixed(2)}`;

    return {
      baseCost,
      addonsCost,
      deliveryFee,
      discount,
      finalTotal,
      currentService
    };
  }

  function renderOrderReviewSummary() {
    const costs = recalculateBookingCosts();
    const serviceName = costs.currentService.name;
    const addresses = state.getAddresses();
    const selectedAddr = addresses.find(a => a.id === state.bookingDraft.addressId) || state.getDefaultAddress();

    const revService = document.getElementById('revServiceName');
    const revWeight = document.getElementById('revWeight');
    const revScent = document.getElementById('revScent');
    const revAddons = document.getElementById('revAddons');
    const revSchedule = document.getElementById('revSchedule');
    const revAddress = document.getElementById('revAddress');

    if (revService) revService.textContent = serviceName;
    if (revWeight) revWeight.textContent = `${state.bookingDraft.weight} ${costs.currentService.unit}`;
    if (revScent) revScent.textContent = state.bookingDraft.scent;
    if (revAddons) {
      revAddons.textContent = state.bookingDraft.addons.length > 0 ? state.bookingDraft.addons.join(', ') : 'None';
    }
    if (revSchedule) {
      revSchedule.textContent = `${state.bookingDraft.date}, ${state.bookingDraft.timeSlot}`;
    }
    if (revAddress) {
      revAddress.textContent = selectedAddr ? `${selectedAddr.label} (${selectedAddr.street})` : 'Doorstep Pickup';
    }
  }

  function handleConfirmBooking() {
    const costs = recalculateBookingCosts();
    const addresses = state.getAddresses();
    const selectedAddr = addresses.find(a => a.id === state.bookingDraft.addressId) || state.getDefaultAddress();

    if (!selectedAddr) {
      showToast('Please select or add a pickup address before proceeding.', 'error');
      goToBookingStep(2);
      return;
    }

    // Generate unique order ID: LDG-XXXXX
    const randomDigits = Math.floor(10000 + Math.random() * 90000);
    const orderId = `LDG-${randomDigits}`;

    const newOrder = {
      id: orderId,
      createdAt: new Date().toISOString(),
      serviceId: state.bookingDraft.serviceId,
      serviceName: costs.currentService.name,
      weightKg: state.bookingDraft.weight,
      scent: state.bookingDraft.scent,
      addons: [...state.bookingDraft.addons],
      scheduleDate: state.bookingDraft.date,
      scheduleTime: state.bookingDraft.timeSlot,
      address: `${selectedAddr.street}, ${selectedAddr.city}`,
      notes: (document.getElementById('bookingNotes')?.value || '').trim(),
      paymentMethod: state.bookingDraft.paymentMethod,
      baseCost: costs.baseCost,
      addonsCost: costs.addonsCost,
      deliveryFee: costs.deliveryFee,
      discount: costs.discount,
      discountCode: state.bookingDraft.discountCode,
      totalPrice: costs.finalTotal,
      status: 'Order Received', // Stage 1 Initial status
      statusHistory: [
        {
          status: 'Order Received',
          timestamp: `Today, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
        }
      ]
    };

    // Save to Orders in LocalStorage
    const existingOrders = state.getOrders();
    existingOrders.unshift(newOrder);
    state.saveOrders(existingOrders);

    // Add CleanPoints reward to user
    const user = state.getUser();
    user.points = (user.points || 0) + Math.round(costs.finalTotal * 2);
    state.saveUser(user);

    // Add notification
    const notifications = state.getNotifications();
    notifications.unshift({
      id: `notif_${Date.now()}`,
      title: 'Booking Confirmed 🎉',
      message: `Your booking #${orderId} was received. Driver pickup is scheduled for ${newOrder.scheduleDate}.`,
      time: 'Just now',
      unread: true,
      type: 'order'
    });
    state.saveNotifications(notifications);

    // Show Confirmation Modal
    const successModal = document.getElementById('orderSuccessModal');
    const orderIdDisplay = document.getElementById('successOrderId');
    if (orderIdDisplay) orderIdDisplay.textContent = orderId;
    if (successModal) successModal.classList.add('active');

    state.currentTrackingOrder = newOrder;

    // Trigger celebration toast
    showToast(`Order #${orderId} placed successfully!`, 'success');
  }

  // ==========================================================================
  // 6. ORDER TRACKING & LIVE SIMULATOR CONTROLLER
  // ==========================================================================

  let trackingActiveOrderId = null;

  function openOrderTrackingModal(orderId) {
    const orders = state.getOrders();
    const order = orders.find(o => o.id === orderId);
    if (!order) {
      showToast('Order not found.', 'error');
      return;
    }

    trackingActiveOrderId = orderId;
    state.currentTrackingOrder = order;

    // Update modal contents
    const idEl = document.getElementById('trackOrderId');
    const heroStatusEl = document.getElementById('trackStatusHero');
    const heroPillEl = document.getElementById('trackStatusHeroPill');
    const heroEstimateEl = document.getElementById('trackHeroEstimate');

    if (idEl) idEl.textContent = order.id;
    if (heroStatusEl) heroStatusEl.textContent = order.status;
    if (heroPillEl) {
      heroPillEl.textContent = order.status;
      if (order.status === 'Processing') {
        heroPillEl.className = 'status-pill status-pill-processing';
      } else if (order.status === 'Delivered') {
        heroPillEl.className = 'status-pill status-pill-completed';
      } else if (order.status === 'Cancelled') {
        heroPillEl.className = 'status-pill status-pill-cancelled';
      } else {
        heroPillEl.className = 'status-pill status-pill-active';
      }
    }

    if (heroEstimateEl) {
      if (order.status === 'Delivered') {
        heroEstimateEl.textContent = 'Package successfully delivered.';
      } else if (order.status === 'Cancelled') {
        heroEstimateEl.textContent = 'This order was cancelled.';
      } else {
        heroEstimateEl.textContent = `Estimated delivery: Tomorrow by 05:00 PM`;
      }
    }

    // Receipt details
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
    if (trackScent) trackScent.textContent = order.scent || 'Standard Fresh';
    if (trackAddons) trackAddons.textContent = order.addons?.length > 0 ? order.addons.join(', ') : 'None';
    if (trackScheduleTime) trackScheduleTime.textContent = `${order.scheduleDate}, ${order.scheduleTime}`;
    if (trackAddress) trackAddress.textContent = order.address;
    if (trackPaymentMethod) trackPaymentMethod.textContent = order.paymentMethod;
    if (trackTotalPrice) trackTotalPrice.textContent = `$${order.totalPrice.toFixed(2)}`;

    // Render 6-Stage Timeline
    renderTrackingTimeline(order);

    // Cancel Button Eligibility:
    // Only eligible if status is 'Order Received' or 'Pickup Scheduled'
    const cancelBtn = document.getElementById('btnCancelThisOrder');
    const cancelContainer = document.getElementById('cancelOrderContainer');
    const cancelNote = document.getElementById('cancelEligibilityNote');

    if (cancelBtn) {
      const isEligible = order.status === 'Order Received' || order.status === 'Pickup Scheduled';
      cancelBtn.disabled = !isEligible;
      if (cancelNote) {
        if (order.status === 'Cancelled') {
          cancelNote.textContent = 'This order has already been cancelled.';
          cancelBtn.style.display = 'none';
        } else if (!isEligible) {
          cancelNote.textContent = 'Orders cannot be cancelled once clothes are picked up.';
          cancelBtn.style.display = 'none';
        } else {
          cancelNote.textContent = 'Orders can be cancelled prior to driver pickup.';
          cancelBtn.style.display = 'flex';
        }
      }
    }

    // Open Modal
    const modal = document.getElementById('orderDetailModal');
    if (modal) modal.classList.add('active');
    refreshIcons();
  }

  function renderTrackingTimeline(order) {
    const container = document.getElementById('trackingTimelineContainer');
    if (!container) return;

    if (order.status === 'Cancelled') {
      container.innerHTML = `
        <div class="timeline-step active">
          <div class="step-marker" style="background:#EF4444; border-color:#EF4444; color:white;">✕</div>
          <div class="step-content">
            <div class="step-header-row">
              <span class="step-name" style="color:#EF4444;">Order Cancelled</span>
              <span class="step-time">Cancelled</span>
            </div>
            <p class="step-description">This booking was cancelled by the customer. No fees were charged.</p>
          </div>
        </div>
      `;
      return;
    }

    const currentStageIndex = ORDER_STATUSES.findIndex(s => s.key === order.status);

    container.innerHTML = ORDER_STATUSES.map((statusItem, index) => {
      let stepClass = 'pending';
      let stepTime = 'Pending';

      // Check if this step has already been completed or is active
      const historyRecord = order.statusHistory?.find(h => h.status === statusItem.key);

      if (index < currentStageIndex) {
        stepClass = 'completed';
        stepTime = historyRecord ? historyRecord.timestamp : 'Completed';
      } else if (index === currentStageIndex) {
        stepClass = 'active';
        stepTime = historyRecord ? historyRecord.timestamp : 'In Progress';
      }

      return `
        <div class="timeline-step ${stepClass}">
          <div class="step-marker">
            <div class="step-marker-dot"></div>
          </div>
          <div class="step-content">
            <div class="step-header-row">
              <span class="step-name">${index + 1}. ${statusItem.label}</span>
              <span class="step-time">${stepTime}</span>
            </div>
            <p class="step-description">${statusItem.description}</p>
          </div>
        </div>
      `;
    }).join('');
  }

  // Interactive Live Status Advancer
  function advanceActiveOrderStatus() {
    if (!trackingActiveOrderId) return;

    const orders = state.getOrders();
    const orderIndex = orders.findIndex(o => o.id === trackingActiveOrderId);
    if (orderIndex === -1) return;

    const order = orders[orderIndex];
    if (order.status === 'Cancelled') {
      showToast('Cannot advance a cancelled order.', 'error');
      return;
    }

    const currentStageIndex = ORDER_STATUSES.findIndex(s => s.key === order.status);
    if (currentStageIndex >= ORDER_STATUSES.length - 1) {
      showToast('Order is already fully delivered!', 'info');
      return;
    }

    const nextStage = ORDER_STATUSES[currentStageIndex + 1];
    order.status = nextStage.key;

    if (!order.statusHistory) order.statusHistory = [];
    const timeString = `Today, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    order.statusHistory.push({
      status: nextStage.key,
      timestamp: timeString
    });

    // Save and re-render
    state.saveOrders(orders);
    openOrderTrackingModal(order.id);
    renderActiveOrderSummary();
    updateBadgeCounts();

    showToast(`Status updated to: "${nextStage.label}"`, 'success');
  }

  function resetActiveOrderStatus() {
    if (!trackingActiveOrderId) return;

    const orders = state.getOrders();
    const orderIndex = orders.findIndex(o => o.id === trackingActiveOrderId);
    if (orderIndex === -1) return;

    const order = orders[orderIndex];
    order.status = 'Order Received';
    order.statusHistory = [
      {
        status: 'Order Received',
        timestamp: `Today, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
      }
    ];

    state.saveOrders(orders);
    openOrderTrackingModal(order.id);
    renderActiveOrderSummary();
    updateBadgeCounts();

    showToast('Reset order to Stage 1: "Order Received"', 'info');
  }

  function cancelCurrentOrder() {
    if (!trackingActiveOrderId) return;

    const isConfirmed = confirm('Are you sure you want to cancel this laundry booking?');
    if (!isConfirmed) return;

    const orders = state.getOrders();
    const orderIndex = orders.findIndex(o => o.id === trackingActiveOrderId);
    if (orderIndex === -1) return;

    const order = orders[orderIndex];
    order.status = 'Cancelled';
    if (!order.statusHistory) order.statusHistory = [];
    order.statusHistory.push({
      status: 'Cancelled',
      timestamp: `Today, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    });

    state.saveOrders(orders);
    openOrderTrackingModal(order.id);
    renderActiveOrderSummary();
    renderOrdersList();
    updateBadgeCounts();

    showToast(`Order #${order.id} was successfully cancelled.`, 'info');
  }

  // ==========================================================================
  // 7. ORDER HISTORY & MANAGEMENT CONTROLLER
  // ==========================================================================

  let currentOrdersTab = 'active';

  function renderOrdersList() {
    const container = document.getElementById('ordersListContainer');
    if (!container) return;

    const orders = state.getOrders();

    // Tab counts
    const activeOrders = orders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled');
    const completedOrders = orders.filter(o => o.status === 'Delivered');
    const cancelledOrders = orders.filter(o => o.status === 'Cancelled');

    const activeCountEl = document.getElementById('activeOrdersCount');
    const completedCountEl = document.getElementById('completedOrdersCount');
    if (activeCountEl) activeCountEl.textContent = activeOrders.length;
    if (completedCountEl) completedCountEl.textContent = completedOrders.length;

    let filteredOrders = [];
    if (currentOrdersTab === 'active') {
      filteredOrders = activeOrders;
    } else if (currentOrdersTab === 'completed') {
      filteredOrders = completedOrders;
    } else if (currentOrdersTab === 'cancelled') {
      filteredOrders = cancelledOrders;
    }

    if (filteredOrders.length === 0) {
      container.innerHTML = `
        <div class="empty-state-card">
          <img src="assets/images/empty-orders.svg" alt="No orders" class="empty-img">
          <h4 class="empty-title">No ${currentOrdersTab} bookings</h4>
          <p class="empty-desc">Your ${currentOrdersTab} laundry bookings will appear right here.</p>
          ${currentOrdersTab === 'active' ? `
            <button class="btn-primary" id="btnEmptyBookNow">
              <i data-lucide="plus"></i>
              <span>Book Laundry Now</span>
            </button>
          ` : ''}
        </div>
      `;

      const emptyBookBtn = document.getElementById('btnEmptyBookNow');
      if (emptyBookBtn) {
        emptyBookBtn.addEventListener('click', () => switchView('viewBooking'));
      }
      refreshIcons();
      return;
    }

    container.innerHTML = filteredOrders.map(order => {
      let pillClass = 'status-pill-active';
      if (order.status === 'Processing') pillClass = 'status-pill-processing';
      if (order.status === 'Delivered') pillClass = 'status-pill-completed';
      if (order.status === 'Cancelled') pillClass = 'status-pill-cancelled';

      const dateDisplay = order.scheduleDate ? `${order.scheduleDate}` : new Date(order.createdAt).toLocaleDateString();

      return `
        <div class="order-card" data-order-id="${order.id}">
          <div class="order-card-header">
            <span class="order-card-id">#${order.id}</span>
            <span class="status-pill ${pillClass}">${order.status}</span>
          </div>
          <div class="order-card-body">
            <div>
              <div class="order-service-name">${order.serviceName}</div>
              <span class="order-weight-tag">${order.weightKg} kg • ${order.scent || 'Lavender'}</span>
            </div>
            <div class="order-card-price">$${order.totalPrice.toFixed(2)}</div>
          </div>
          <div class="order-card-footer">
            <div class="order-schedule-meta">
              <i data-lucide="calendar"></i>
              <span>${dateDisplay} • ${order.scheduleTime}</span>
            </div>
            <div class="btn-track-pill">
              <span>View Details</span>
              <i data-lucide="chevron-right"></i>
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.order-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-order-id');
        openOrderTrackingModal(id);
      });
    });

    refreshIcons();
  }

  // ==========================================================================
  // 8. PROFILE & ADDRESS MANAGEMENT CONTROLLER
  // ==========================================================================

  function renderProfile() {
    const user = state.getUser();
    const orders = state.getOrders();

    const nameEl = document.getElementById('profileFullName');
    const emailEl = document.getElementById('profileEmail');
    const tierEl = document.getElementById('profileTierName');
    const avatarEl = document.getElementById('profileAvatarLarge');

    if (nameEl) nameEl.textContent = user.name;
    if (emailEl) emailEl.textContent = user.email;
    if (tierEl) tierEl.textContent = user.tier || 'Member';

    if (avatarEl) {
      const parts = user.name.split(' ');
      const initials = parts.length > 1 ? `${parts[0][0]}${parts[1][0]}` : parts[0].slice(0, 2);
      avatarEl.textContent = initials.toUpperCase();
    }

    // Stats
    const totalOrdersEl = document.getElementById('statTotalOrders');
    const totalWeightEl = document.getElementById('statTotalWeight');
    const savedTimeEl = document.getElementById('statSavedTime');

    const totalOrdersCount = orders.length;
    const totalWeightSum = orders.reduce((sum, o) => sum + (o.weightKg || 0), 0);
    const timeSavedHours = Math.round(totalWeightSum * 1.5);

    if (totalOrdersEl) totalOrdersEl.textContent = totalOrdersCount;
    if (totalWeightEl) totalWeightEl.textContent = totalWeightSum.toFixed(1);
    if (savedTimeEl) savedTimeEl.textContent = `${timeSavedHours}h`;

    // Addresses Subtitle
    const addresses = state.getAddresses();
    const countSubEl = document.getElementById('savedAddressesCountSub');
    if (countSubEl) {
      countSubEl.textContent = `${addresses.length} location${addresses.length === 1 ? '' : 's'} saved`;
    }

    refreshIcons();
  }

  function openAddressManagerModal() {
    const modal = document.getElementById('addressModal');
    const listContainer = document.getElementById('addressManagerList');
    const newForm = document.getElementById('newAddressForm');

    if (newForm) newForm.style.display = 'none';

    renderAddressManagerList();
    if (modal) modal.classList.add('active');
    refreshIcons();
  }

  function renderAddressManagerList() {
    const listContainer = document.getElementById('addressManagerList');
    if (!listContainer) return;

    const addresses = state.getAddresses();
    if (addresses.length === 0) {
      listContainer.innerHTML = '<p class="text-gray" style="font-size:0.8rem;">No saved addresses yet.</p>';
      return;
    }

    listContainer.innerHTML = addresses.map(addr => `
      <div class="address-item-card ${addr.isDefault ? 'is-default' : ''}">
        <div class="address-item-left">
          <div class="addr-label-row">
            <span class="addr-tag">${addr.label}</span>
            ${addr.isDefault ? '<span class="status-pill status-pill-completed">Default</span>' : ''}
          </div>
          <div class="addr-main">${addr.street}</div>
          <div class="addr-sub">${addr.city}</div>
        </div>
        <div class="address-item-actions">
          ${!addr.isDefault ? `
            <button class="btn-icon-tiny set-default-btn" data-id="${addr.id}" title="Set as default">
              <i data-lucide="check"></i>
            </button>
            <button class="btn-icon-tiny delete delete-addr-btn" data-id="${addr.id}" title="Delete address">
              <i data-lucide="trash-2"></i>
            </button>
          ` : ''}
        </div>
      </div>
    `).join('');

    // Hook Default buttons
    listContainer.querySelectorAll('.set-default-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const list = state.getAddresses().map(a => ({
          ...a,
          isDefault: a.id === id
        }));
        state.saveAddresses(list);
        renderAddressManagerList();
        renderBookingAddressList();
        renderDashboard();
        showToast('Default address updated.', 'success');
      });
    });

    // Hook Delete buttons
    listContainer.querySelectorAll('.delete-addr-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const list = state.getAddresses().filter(a => a.id !== id);
        state.saveAddresses(list);
        renderAddressManagerList();
        renderBookingAddressList();
        renderDashboard();
        showToast('Address removed.', 'info');
      });
    });

    refreshIcons();
  }

  // ==========================================================================
  // 9. AUTHENTICATION & DEMO LOGIN CONTROLLER
  // ==========================================================================

  function openAuthModal(mode = 'login') {
    const modal = document.getElementById('authModal');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const tabLogin = document.getElementById('authTabLogin');
    const tabRegister = document.getElementById('authTabRegister');

    if (mode === 'login') {
      if (loginForm) loginForm.style.display = 'flex';
      if (registerForm) registerForm.style.display = 'none';
      if (tabLogin) tabLogin.classList.add('active');
      if (tabRegister) tabRegister.classList.remove('active');
    } else {
      if (loginForm) loginForm.style.display = 'none';
      if (registerForm) registerForm.style.display = 'flex';
      if (tabLogin) tabLogin.classList.remove('active');
      if (tabRegister) tabRegister.classList.add('active');
    }

    if (modal) modal.classList.add('active');
    refreshIcons();
  }

  function handleDemoLogin() {
    state.saveUser(SEED_DATA.user);
    const modal = document.getElementById('authModal');
    if (modal) modal.classList.remove('active');
    renderDashboard();
    renderProfile();
    showToast(`Signed in as Demo User: ${SEED_DATA.user.name}`, 'success');
  }

  function handleUserLogout() {
    const isConfirmed = confirm('Are you sure you want to log out of LaundriGo?');
    if (!isConfirmed) return;

    // Reset session user to guest demo
    state.saveUser({
      id: 'usr_guest',
      name: 'Guest Customer',
      email: 'guest@laundrigo.com',
      phone: '+1 (555) 000-0000',
      tier: 'Bronze Member',
      points: 50
    });

    renderDashboard();
    renderProfile();
    showToast('You have been logged out.', 'info');
  }

  // ==========================================================================
  // 10. NOTIFICATION CENTER
  // ==========================================================================

  function openNotificationModal() {
    const modal = document.getElementById('notificationModal');
    const container = document.getElementById('notificationsListContainer');
    if (!container) return;

    const notifs = state.getNotifications();
    if (notifs.length === 0) {
      container.innerHTML = '<p class="text-gray" style="padding:16px;">No notifications yet.</p>';
    } else {
      container.innerHTML = notifs.map(n => `
        <div class="notification-item ${n.unread ? 'unread' : ''}">
          <div class="notif-icon ${n.type === 'promo' ? 'bg-light-purple' : 'bg-light-blue'}">
            <i data-lucide="${n.type === 'promo' ? 'tag' : 'package'}"></i>
          </div>
          <div class="flex-1">
            <h5 class="notif-title">${n.title}</h5>
            <p class="notif-message">${n.message}</p>
            <span class="notif-time">${n.time}</span>
          </div>
        </div>
      `).join('');
    }

    // Mark all as read
    const updated = notifs.map(n => ({ ...n, unread: false }));
    state.saveNotifications(updated);
    updateBadgeCounts();

    if (modal) modal.classList.add('active');
    refreshIcons();
  }

  // ==========================================================================
  // 11. EVENT LISTENERS & WIRING
  // ==========================================================================

  function initEventListeners() {
    // 1. Bottom Nav Switching
    document.querySelectorAll('.bottom-nav .nav-item').forEach(button => {
      button.addEventListener('click', () => {
        const viewId = button.getAttribute('data-view');
        switchView(viewId);
      });
    });

    // 2. Desktop Controls: Device Frame Toggle
    const frameToggleBtn = document.getElementById('toggleDeviceFrameBtn');
    const appContainer = document.getElementById('appContainer');
    const frameToggleText = document.getElementById('frameToggleText');

    if (frameToggleBtn && appContainer) {
      frameToggleBtn.addEventListener('click', () => {
        const isFluid = appContainer.classList.toggle('fluid-mode');
        if (frameToggleText) {
          frameToggleText.textContent = isFluid ? 'Mobile Frame: OFF' : 'Mobile Frame: ON';
        }
        showToast(isFluid ? 'Expanded to Desktop Responsive Mode' : 'Centered in Mobile Device Frame', 'info');
      });
    }

    // 3. Dark Theme Toggles
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const prefDarkMode = document.getElementById('prefDarkMode');

    const toggleTheme = (isDark) => {
      document.body.classList.toggle('theme-dark', isDark);
      document.body.classList.toggle('theme-light', !isDark);
      localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
      if (prefDarkMode) prefDarkMode.checked = isDark;
      if (themeToggleBtn) {
        themeToggleBtn.innerHTML = `<i data-lucide="${isDark ? 'sun' : 'moon'}"></i>`;
      }
      refreshIcons();
    };

    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', () => {
        const isDark = !document.body.classList.contains('theme-dark');
        toggleTheme(isDark);
      });
    }

    if (prefDarkMode) {
      prefDarkMode.addEventListener('change', (e) => {
        toggleTheme(e.target.checked);
      });
    }

    // Load initial theme
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    if (savedTheme === 'dark') {
      toggleTheme(true);
    }

    // 4. Header Topbar Buttons
    const headerAvatarBtn = document.getElementById('headerAvatarBtn');
    if (headerAvatarBtn) {
      headerAvatarBtn.addEventListener('click', () => switchView('viewProfile'));
    }

    const locationChipBtn = document.getElementById('locationChipBtn');
    if (locationChipBtn) {
      locationChipBtn.addEventListener('click', openAddressManagerModal);
    }

    const notificationBtn = document.getElementById('notificationBtn');
    if (notificationBtn) {
      notificationBtn.addEventListener('click', openNotificationModal);
    }

    const seeAllServicesBtn = document.getElementById('seeAllServicesBtn');
    if (seeAllServicesBtn) {
      seeAllServicesBtn.addEventListener('click', () => switchView('viewBooking'));
    }

    // 5. Booking Flow Stepper Buttons
    const bookingBackBtn = document.getElementById('bookingBackBtn');
    if (bookingBackBtn) {
      bookingBackBtn.addEventListener('click', () => {
        if (currentBookingStep > 1) {
          goToBookingStep(currentBookingStep - 1);
        } else {
          switchView('viewHome');
        }
      });
    }

    const goToStep2Btn = document.getElementById('goToStep2Btn');
    if (goToStep2Btn) {
      goToStep2Btn.addEventListener('click', () => {
        goToBookingStep(2);
      });
    }

    const backToStep1Btn = document.getElementById('backToStep1Btn');
    if (backToStep1Btn) {
      backToStep1Btn.addEventListener('click', () => goToBookingStep(1));
    }

    const goToStep3Btn = document.getElementById('goToStep3Btn');
    if (goToStep3Btn) {
      goToStep3Btn.addEventListener('click', () => {
        const addresses = state.getAddresses();
        if (addresses.length === 0) {
          showToast('Please add or select a pickup address first.', 'error');
          return;
        }
        goToBookingStep(3);
      });
    }

    const backToStep2Btn = document.getElementById('backToStep2Btn');
    if (backToStep2Btn) {
      backToStep2Btn.addEventListener('click', () => goToBookingStep(2));
    }

    // 6. Weight Slider
    const weightSlider = document.getElementById('weightSlider');
    const weightDisplay = document.getElementById('weightDisplayValue');
    if (weightSlider && weightDisplay) {
      weightSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        state.bookingDraft.weight = val;
        weightDisplay.textContent = val.toFixed(1);
        updateWeightGuide();
        recalculateBookingCosts();
      });
    }

    // 7. Fragrance Chips
    const scentChipsContainer = document.getElementById('scentChips');
    if (scentChipsContainer) {
      scentChipsContainer.querySelectorAll('.chip').forEach(chip => {
        chip.addEventListener('click', () => {
          scentChipsContainer.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          state.bookingDraft.scent = chip.getAttribute('data-scent');
        });
      });
    }

    // 8. Add-ons Checkboxes
    ['addonStain', 'addonSoftener', 'addonExpress'].forEach(id => {
      const checkbox = document.getElementById(id);
      if (checkbox) {
        checkbox.addEventListener('change', recalculateBookingCosts);
      }
    });

    // 9. Time Slot Pills
    const timeSlotsGrid = document.getElementById('timeSlotsGrid');
    if (timeSlotsGrid) {
      timeSlotsGrid.querySelectorAll('.time-slot-pill').forEach(pill => {
        pill.addEventListener('click', () => {
          timeSlotsGrid.querySelectorAll('.time-slot-pill').forEach(p => p.classList.remove('active'));
          pill.classList.add('active');
          state.bookingDraft.timeSlot = pill.getAttribute('data-time');
        });
      });
    }

    // 10. Promo Code Apply Buttons
    const applyCouponBtn = document.getElementById('applyCouponBtn');
    const couponInput = document.getElementById('couponCodeInput');
    const couponFeedback = document.getElementById('couponFeedbackMsg');

    const handleApplyCoupon = (code) => {
      code = (code || '').trim().toUpperCase();
      if (!code) {
        if (couponFeedback) {
          couponFeedback.textContent = 'Please enter a coupon code.';
          couponFeedback.className = 'coupon-feedback error';
        }
        return;
      }

      if (code === 'FRESH20') {
        state.bookingDraft.discountCode = 'FRESH20';
        recalculateBookingCosts();
        if (couponFeedback) {
          couponFeedback.textContent = '🎉 20% discount applied successfully!';
          couponFeedback.className = 'coupon-feedback success';
        }
        showToast('Promo code FRESH20 applied! (20% OFF)', 'success');
      } else if (code === 'WELCOME10') {
        state.bookingDraft.discountCode = 'WELCOME10';
        recalculateBookingCosts();
        if (couponFeedback) {
          couponFeedback.textContent = '🎉 $10 Welcome credit applied!';
          couponFeedback.className = 'coupon-feedback success';
        }
        showToast('Promo code WELCOME10 applied! ($10 OFF)', 'success');
      } else {
        if (couponFeedback) {
          couponFeedback.textContent = 'Invalid promo coupon. Try FRESH20.';
          couponFeedback.className = 'coupon-feedback error';
        }
      }
    };

    if (applyCouponBtn && couponInput) {
      applyCouponBtn.addEventListener('click', () => handleApplyCoupon(couponInput.value));
    }

    // Clickable promo banner buttons
    document.querySelectorAll('.apply-promo-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-code');
        startBookingWithService('wash-fold');
        setTimeout(() => {
          goToBookingStep(3);
          const input = document.getElementById('couponCodeInput');
          if (input) input.value = code;
          handleApplyCoupon(code);
        }, 100);
      });
    });

    const promoFreshCopy = document.getElementById('promoCodeFresh');
    if (promoFreshCopy) {
      promoFreshCopy.addEventListener('click', () => {
        navigator.clipboard?.writeText('FRESH20');
        showToast('Code FRESH20 copied to clipboard!', 'info');
      });
    }

    // 11. Payment Method Pills
    document.querySelectorAll('.payment-method-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.payment-method-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const radio = pill.querySelector('input[type="radio"]');
        if (radio) {
          radio.checked = true;
          state.bookingDraft.paymentMethod = radio.value;
        }
      });
    });

    // 12. Confirm Booking Button
    const confirmOrderBtn = document.getElementById('confirmOrderBtn');
    if (confirmOrderBtn) {
      confirmOrderBtn.addEventListener('click', handleConfirmBooking);
    }

    // 13. Order Success Modal Actions
    const btnTrackConfirmed = document.getElementById('btnTrackConfirmedOrder');
    if (btnTrackConfirmed) {
      btnTrackConfirmed.addEventListener('click', () => {
        const successModal = document.getElementById('orderSuccessModal');
        if (successModal) successModal.classList.remove('active');
        if (state.currentTrackingOrder) {
          openOrderTrackingModal(state.currentTrackingOrder.id);
        } else {
          switchView('viewOrders');
        }
      });
    }

    const btnBackToHomeAfterOrder = document.getElementById('btnBackToHomeAfterOrder');
    if (btnBackToHomeAfterOrder) {
      btnBackToHomeAfterOrder.addEventListener('click', () => {
        const successModal = document.getElementById('orderSuccessModal');
        if (successModal) successModal.classList.remove('active');
        switchView('viewHome');
      });
    }

    // 14. Live Simulator Toolbar in Order Tracking
    const btnAdvanceStatus = document.getElementById('btnAdvanceStatus');
    if (btnAdvanceStatus) {
      btnAdvanceStatus.addEventListener('click', advanceActiveOrderStatus);
    }

    const btnResetStatus = document.getElementById('btnResetStatus');
    if (btnResetStatus) {
      btnResetStatus.addEventListener('click', resetActiveOrderStatus);
    }

    const btnCancelThisOrder = document.getElementById('btnCancelThisOrder');
    if (btnCancelThisOrder) {
      btnCancelThisOrder.addEventListener('click', cancelCurrentOrder);
    }

    // 15. Orders List Tab Buttons
    document.querySelectorAll('.orders-tab-bar .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.orders-tab-bar .tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentOrdersTab = btn.getAttribute('data-tab');
        renderOrdersList();
      });
    });

    const refreshOrdersBtn = document.getElementById('refreshOrdersBtn');
    if (refreshOrdersBtn) {
      refreshOrdersBtn.addEventListener('click', () => {
        renderOrdersList();
        showToast('Orders refreshed.', 'info');
      });
    }

    // 16. Profile & Address Management
    const editProfileBtn = document.getElementById('editProfileBtn');
    if (editProfileBtn) {
      editProfileBtn.addEventListener('click', () => {
        const user = state.getUser();
        const modal = document.getElementById('editProfileModal');
        const nameInp = document.getElementById('editProfileName');
        const emailInp = document.getElementById('editProfileEmail');
        const phoneInp = document.getElementById('editProfilePhone');

        if (nameInp) nameInp.value = user.name;
        if (emailInp) emailInp.value = user.email;
        if (phoneInp) phoneInp.value = user.phone;

        if (modal) modal.classList.add('active');
      });
    }

    const editProfileForm = document.getElementById('editProfileForm');
    if (editProfileForm) {
      editProfileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = state.getUser();
        user.name = document.getElementById('editProfileName').value.trim();
        user.email = document.getElementById('editProfileEmail').value.trim();
        user.phone = document.getElementById('editProfilePhone').value.trim();
        state.saveUser(user);

        const modal = document.getElementById('editProfileModal');
        if (modal) modal.classList.remove('active');

        renderProfile();
        renderDashboard();
        showToast('Profile updated successfully!', 'success');
      });
    }

    const manageAddressesBtn = document.getElementById('manageAddressesBtn');
    if (manageAddressesBtn) {
      manageAddressesBtn.addEventListener('click', openAddressManagerModal);
    }

    const addNewAddressFromBookingBtn = document.getElementById('addNewAddressFromBookingBtn');
    if (addNewAddressFromBookingBtn) {
      addNewAddressFromBookingBtn.addEventListener('click', openAddressManagerModal);
    }

    const btnOpenNewAddressForm = document.getElementById('btnOpenNewAddressForm');
    const newAddressForm = document.getElementById('newAddressForm');
    const cancelNewAddressBtn = document.getElementById('cancelNewAddressBtn');

    if (btnOpenNewAddressForm && newAddressForm) {
      btnOpenNewAddressForm.addEventListener('click', () => {
        newAddressForm.style.display = 'block';
        btnOpenNewAddressForm.style.display = 'none';
      });
    }

    if (cancelNewAddressBtn && newAddressForm && btnOpenNewAddressForm) {
      cancelNewAddressBtn.addEventListener('click', () => {
        newAddressForm.style.display = 'none';
        btnOpenNewAddressForm.style.display = 'block';
      });
    }

    if (newAddressForm) {
      newAddressForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const label = document.getElementById('addrLabel').value.trim();
        const street = document.getElementById('addrStreet').value.trim();
        const city = document.getElementById('addrCity').value.trim();
        const notes = document.getElementById('addrNotes').value.trim();

        const addresses = state.getAddresses();
        const newAddr = {
          id: `addr_${Date.now()}`,
          label,
          street,
          city,
          notes,
          isDefault: addresses.length === 0
        };
        addresses.push(newAddr);
        state.saveAddresses(addresses);

        newAddressForm.reset();
        newAddressForm.style.display = 'none';
        if (btnOpenNewAddressForm) btnOpenNewAddressForm.style.display = 'block';

        renderAddressManagerList();
        renderBookingAddressList();
        renderDashboard();
        showToast('New pickup address saved!', 'success');
      });
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', handleUserLogout);
    }

    // 17. Auth Modal & Forms
    const btnQuickDemoLogin = document.getElementById('btnQuickDemoLogin');
    if (btnQuickDemoLogin) {
      btnQuickDemoLogin.addEventListener('click', handleDemoLogin);
    }

    const authTabLogin = document.getElementById('authTabLogin');
    const authTabRegister = document.getElementById('authTabRegister');
    if (authTabLogin) {
      authTabLogin.addEventListener('click', () => openAuthModal('login'));
    }
    if (authTabRegister) {
      authTabRegister.addEventListener('click', () => openAuthModal('register'));
    }

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value.trim();
        const pass = document.getElementById('loginPassword').value.trim();

        // Check against users
        let usersList = [];
        try {
          usersList = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS_LIST)) || [SEED_DATA.user];
        } catch (err) {
          usersList = [SEED_DATA.user];
        }

        const found = usersList.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (found) {
          state.saveUser(found);
          const modal = document.getElementById('authModal');
          if (modal) modal.classList.remove('active');
          renderDashboard();
          renderProfile();
          showToast(`Welcome back, ${found.name}!`, 'success');
        } else {
          // If not in registry, log in as new named account
          const newUser = {
            id: `usr_${Date.now()}`,
            name: email.split('@')[0],
            email,
            phone: '+1 (555) 123-4567',
            tier: 'Member',
            points: 100
          };
          usersList.push(newUser);
          localStorage.setItem(STORAGE_KEYS.USERS_LIST, JSON.stringify(usersList));
          state.saveUser(newUser);

          const modal = document.getElementById('authModal');
          if (modal) modal.classList.remove('active');
          renderDashboard();
          renderProfile();
          showToast(`Signed in as ${newUser.name}!`, 'success');
        }
      });
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
      registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('regName').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const phone = document.getElementById('regPhone').value.trim();
        const password = document.getElementById('regPassword').value;

        if (password.length < 6) {
          showToast('Password must be at least 6 characters.', 'error');
          return;
        }

        const newUser = {
          id: `usr_${Date.now()}`,
          name,
          email,
          phone,
          tier: 'Silver Member',
          points: 150,
          password
        };

        let usersList = [];
        try {
          usersList = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS_LIST)) || [];
        } catch (err) {
          usersList = [];
        }

        usersList.push(newUser);
        localStorage.setItem(STORAGE_KEYS.USERS_LIST, JSON.stringify(usersList));
        state.saveUser(newUser);

        const modal = document.getElementById('authModal');
        if (modal) modal.classList.remove('active');
        renderDashboard();
        renderProfile();
        showToast(`Account created! Welcome to LaundriGo, ${name}!`, 'success');
      });
    }

    // Modal Close Buttons
    const closeTrackingModalBtn = document.getElementById('closeTrackingModalBtn');
    if (closeTrackingModalBtn) {
      closeTrackingModalBtn.addEventListener('click', () => {
        const modal = document.getElementById('orderDetailModal');
        if (modal) modal.classList.remove('active');
      });
    }

    const closeAddressModalBtn = document.getElementById('closeAddressModalBtn');
    if (closeAddressModalBtn) {
      closeAddressModalBtn.addEventListener('click', () => {
        const modal = document.getElementById('addressModal');
        if (modal) modal.classList.remove('active');
      });
    }

    const closeEditProfileModalBtn = document.getElementById('closeEditProfileModalBtn');
    if (closeEditProfileModalBtn) {
      closeEditProfileModalBtn.addEventListener('click', () => {
        const modal = document.getElementById('editProfileModal');
        if (modal) modal.classList.remove('active');
      });
    }

    const closeNotificationModalBtn = document.getElementById('closeNotificationModalBtn');
    if (closeNotificationModalBtn) {
      closeNotificationModalBtn.addEventListener('click', () => {
        const modal = document.getElementById('notificationModal');
        if (modal) modal.classList.remove('active');
      });
    }

    const closeAuthModalBtn = document.getElementById('closeAuthModalBtn');
    if (closeAuthModalBtn) {
      closeAuthModalBtn.addEventListener('click', () => {
        const modal = document.getElementById('authModal');
        if (modal) modal.classList.remove('active');
      });
    }

    // Close Modals on Overlay Backdrop Click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          overlay.classList.remove('active');
        }
      });
    });

    // Support links in profile
    const faqHelpBtn = document.getElementById('faqHelpBtn');
    if (faqHelpBtn) {
      faqHelpBtn.addEventListener('click', () => {
        showToast('LaundriGo FAQ: Free pickup >$15. Next-day delivery standard.', 'info');
      });
    }

    const contactSupportBtn = document.getElementById('contactSupportBtn');
    if (contactSupportBtn) {
      contactSupportBtn.addEventListener('click', () => {
        showToast('Connecting to WhatsApp Support (+1 800-LAUNDRIGO)...', 'info');
      });
    }

    const editAvatarBtn = document.getElementById('editAvatarBtn');
    if (editAvatarBtn) {
      editAvatarBtn.addEventListener('click', () => {
        showToast('Custom photo upload is enabled in LaundriGo Mobile App.', 'info');
      });
    }
  }

  // ==========================================================================
  // 12. INITIALIZATION ON DOM READY
  // ==========================================================================

  function initApp() {
    startLiveClock();
    initEventListeners();
    renderDashboard();
    setupBookingView();
    renderOrdersList();
    renderProfile();
    refreshIcons();
    console.log('🧺 LaundriGo Web Application initialized successfully.');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }

})();
