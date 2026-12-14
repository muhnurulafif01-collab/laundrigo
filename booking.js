/**
 * LaundriGo — Booking Flow Controller (booking.js)
 * Mengontrol formulir pemesanan laundry (booking.html)
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const { state, refreshIcons, showToast, LAUNDRY_SERVICES, formatRupiah, toRupiahNumber } = window.app;

    // 3 layanan utama untuk formulir Pesan Laundry
    const BOOKING_SERVICE_IDS = ['wash-fold', 'wash-iron', 'ironing'];
    const availableServices = BOOKING_SERVICE_IDS
      .map(id => LAUNDRY_SERVICES.find(s => s.id === id))
      .filter(Boolean);

    const bookingData = {
      serviceId: availableServices[0] ? availableServices[0].id : 'wash-fold',
      serviceName: availableServices[0] ? availableServices[0].name : 'Cuci dan Lipat',
      pricePerUnit: availableServices[0] ? toRupiahNumber(availableServices[0].pricePerUnit) : 37500,
      unit: 'kg',
      weightKg: 3
    };

    const fullNameEl = document.getElementById('bookingFullName');
    const phoneEl = document.getElementById('bookingPhone');
    const addressEl = document.getElementById('bookingAddress');
    const weightEl = document.getElementById('bookingWeight');
    const dateEl = document.getElementById('bookingDate');
    const timeEl = document.getElementById('bookingTime');
    const notesEl = document.getElementById('bookingNotes');
    const validationMsgEl = document.getElementById('bookingValidationMsg');

    // 1. Isi nilai awal dari profil & alamat pengguna
    function initDefaultValues() {
      const user = state.getUser();
      const defAddr = state.getDefaultAddress();

      if (user && user.id !== 'usr_guest') {
        if (fullNameEl && !fullNameEl.value) fullNameEl.value = user.name || '';
        if (phoneEl && !phoneEl.value) phoneEl.value = user.phone || '';
      }

      if (defAddr && addressEl && !addressEl.value) {
        addressEl.value = `${defAddr.street}, ${defAddr.city}`;
      }

      if (dateEl) {
        const today = new Date().toISOString().split('T')[0];
        dateEl.min = today;
        if (!dateEl.value) dateEl.value = today;
      }
    }

    // 2. Render Pilihan Layanan (Cuci dan Lipat, Cuci dan Setrika, Setrika Saja)
    function initServicesList() {
      const container = document.getElementById('bookingServiceOptions');
      if (!container) return;

      const urlParams = new URLSearchParams(window.location.search);
      const preselected = urlParams.get('service');
      if (preselected) {
        const found = availableServices.find(s => s.id === preselected);
        if (found) {
          bookingData.serviceId = found.id;
          bookingData.serviceName = found.name;
          bookingData.pricePerUnit = toRupiahNumber(found.pricePerUnit);
          bookingData.unit = found.unit || 'kg';
        }
      }

      container.innerHTML = availableServices.map(svc => {
        const isSelected = svc.id === bookingData.serviceId;
        const unitPrice = toRupiahNumber(svc.pricePerUnit);
        return `
          <label class="service-choice-item ${isSelected ? 'selected' : ''}">
            <input type="radio" name="bookingService" value="${svc.id}" ${isSelected ? 'checked' : ''}>
            <span class="service-choice-name">${svc.name}</span>
            <span class="service-choice-price">${formatRupiah(unitPrice)}/${svc.unit}</span>
          </label>
        `;
      }).join('');

      container.querySelectorAll('input[name="bookingService"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
          const svc = availableServices.find(s => s.id === e.target.value);
          if (!svc) return;

          bookingData.serviceId = svc.id;
          bookingData.serviceName = svc.name;
          bookingData.pricePerUnit = toRupiahNumber(svc.pricePerUnit);
          bookingData.unit = svc.unit || 'kg';

          container.querySelectorAll('.service-choice-item').forEach(item => item.classList.remove('selected'));
          const chosenLabel = e.target.closest('.service-choice-item');
          if (chosenLabel) chosenLabel.classList.add('selected');

          updateSummary();
        });
      });
    }

    // 3. Format Tanggal Indonesia
    function formatDateIndo(dateStr) {
      if (!dateStr) return '-';
      const parts = dateStr.split('-');
      if (parts.length !== 3) return dateStr;
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    }

    // 4. Perbarui Ringkasan Pesanan & Total Estimasi Otomatis
    function updateSummary() {
      const rawWeight = weightEl ? parseFloat(weightEl.value) : bookingData.weightKg;
      const validWeight = (!isNaN(rawWeight) && rawWeight > 0) ? rawWeight : 0;
      bookingData.weightKg = validWeight;

      const totalEstimate = Math.round(validWeight * bookingData.pricePerUnit);

      const summaryService = document.getElementById('summaryService');
      const summaryWeight = document.getElementById('summaryWeight');
      const summaryUnitPrice = document.getElementById('summaryUnitPrice');
      const summarySchedule = document.getElementById('summarySchedule');
      const summaryTotal = document.getElementById('summaryTotal');

      if (summaryService) summaryService.textContent = bookingData.serviceName;
      if (summaryWeight) summaryWeight.textContent = `${validWeight} ${bookingData.unit}`;
      if (summaryUnitPrice) summaryUnitPrice.textContent = `${formatRupiah(bookingData.pricePerUnit)}/${bookingData.unit}`;
      if (summarySchedule) {
        const dText = dateEl && dateEl.value ? formatDateIndo(dateEl.value) : '-';
        const tText = timeEl && timeEl.value ? timeEl.value : '-';
        summarySchedule.textContent = `${dText}, ${tText}`;
      }
      if (summaryTotal) summaryTotal.textContent = formatRupiah(totalEstimate);
    }

    function showValidationError(message, targetEl) {
      if (validationMsgEl) {
        validationMsgEl.textContent = message;
        validationMsgEl.style.display = 'block';
      }
      showToast(message, 'error');
      if (targetEl && typeof targetEl.focus === 'function') {
        targetEl.focus();
      }
    }

    function clearValidationError() {
      if (validationMsgEl) {
        validationMsgEl.textContent = '';
        validationMsgEl.style.display = 'none';
      }
    }

    // 5. Event Listener Perubahan Input untuk Ringkasan Real-Time
    [weightEl, dateEl, timeEl].forEach(el => {
      if (el) {
        el.addEventListener('input', () => {
          clearValidationError();
          updateSummary();
        });
        el.addEventListener('change', () => {
          clearValidationError();
          updateSummary();
        });
      }
    });

    [fullNameEl, phoneEl, addressEl].forEach(el => {
      if (el) el.addEventListener('input', clearValidationError);
    });

    // 6. Konfirmasi Pesanan, Validasi & Simpan ke localStorage
    function initConfirmOrder() {
      const confirmBtn = document.getElementById('confirmOrderBtn');
      const modal = document.getElementById('orderSuccessModal');
      const orderCodeEl = document.getElementById('successOrderId');
      const trackBtn = document.getElementById('btnTrackConfirmedOrder');
      const backHomeBtn = document.getElementById('btnBackToHomeAfterOrder');

      if (!confirmBtn) return;

      confirmBtn.addEventListener('click', () => {
        clearValidationError();

        const fullName = fullNameEl ? fullNameEl.value.trim() : '';
        const phone = phoneEl ? phoneEl.value.trim() : '';
        const address = addressEl ? addressEl.value.trim() : '';
        const weight = weightEl ? parseFloat(weightEl.value) : 0;
        const pickupDate = dateEl ? dateEl.value : '';
        const pickupTime = timeEl ? timeEl.value : '';
        const notes = notesEl ? notesEl.value.trim() : '';

        if (!fullName) {
          showValidationError('Nama lengkap wajib diisi.', fullNameEl);
          return;
        }
        if (!phone) {
          showValidationError('Nomor WhatsApp wajib diisi.', phoneEl);
          return;
        }
        if (!address) {
          showValidationError('Alamat penjemputan wajib diisi.', addressEl);
          return;
        }
        if (!bookingData.serviceId) {
          showValidationError('Silakan pilih layanan laundry.', null);
          return;
        }
        if (isNaN(weight) || weight <= 0) {
          showValidationError('Berat laundry minimal 1 kg.', weightEl);
          return;
        }
        if (!pickupDate) {
          showValidationError('Tanggal penjemputan wajib dipilih.', dateEl);
          return;
        }
        if (!pickupTime) {
          showValidationError('Waktu penjemputan wajib dipilih.', timeEl);
          return;
        }

        const totalEstimate = Math.round(weight * bookingData.pricePerUnit);
        const newOrderId = `LDG-${Math.floor(10000 + Math.random() * 90000)}`;
        const formattedDate = formatDateIndo(pickupDate);

        const newOrder = {
          id: newOrderId,
          createdAt: new Date().toISOString(),
          customerName: fullName,
          customerPhone: phone,
          serviceId: bookingData.serviceId,
          serviceName: bookingData.serviceName,
          weightKg: weight,
          unit: bookingData.unit,
          scent: 'Lavender Breeze',
          addons: [],
          scheduleDate: formattedDate,
          scheduleTime: pickupTime,
          address: address,
          notes: notes,
          payMethod: 'COD',
          basePrice: totalEstimate,
          addonsPrice: 0,
          discount: 0,
          totalPrice: totalEstimate,
          status: 'Order Received',
          statusId: 1
        };

        // Simpan permanen ke localStorage melalui AppState
        const orders = state.getOrders();
        orders.unshift(newOrder);
        state.saveOrders(orders);

        // Tambah notifikasi pesanan
        const notifs = state.getNotifications();
        notifs.unshift({
          id: `notif_${Date.now()}`,
          title: 'Pesanan Berhasil Dibuat!',
          message: `Pesanan #${newOrderId} atas nama ${fullName} berhasil disimpan.`,
          time: 'Baru saja',
          unread: true,
          type: 'status'
        });
        state.saveNotifications(notifs);

        showToast(`Pesanan #${newOrderId} berhasil dikonfirmasi!`, 'success');

        if (orderCodeEl) orderCodeEl.textContent = newOrderId;
        if (modal) modal.classList.add('active');
        refreshIcons();
      });

      if (trackBtn) {
        trackBtn.addEventListener('click', () => {
          window.location.href = 'orders.html';
        });
      }

      if (backHomeBtn) {
        backHomeBtn.addEventListener('click', () => {
          window.location.href = 'index.html';
        });
      }
    }

    initDefaultValues();
    initServicesList();
    updateSummary();
    initConfirmOrder();
    refreshIcons();
  });
})();
