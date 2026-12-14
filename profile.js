/**
 * LaundriGo — Profile & Account Controller (profile.js)
 * Mengontrol profil pelanggan, ubah data diri, manajemen alamat, dan logout (profile.html)
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const { state, refreshIcons, showToast, STORAGE_KEYS } = window.app;

    // 1. Render Informasi Profil & Statistik
    function renderProfile() {
      const user = state.getUser();
      const orders = state.getOrders();

      const nameEl = document.getElementById('profileFullName');
      const emailEl = document.getElementById('profileEmail');
      const tierEl = document.getElementById('profileTierName');
      const avatarEl = document.getElementById('profileAvatarLarge');

      if (nameEl) nameEl.textContent = user.name || 'Pelanggan';
      if (emailEl) emailEl.textContent = user.email || 'user@example.com';
      if (tierEl) tierEl.textContent = user.tier || 'Member';

      if (avatarEl && user.name) {
        const parts = user.name.split(' ');
        const initials = parts.length > 1 ? `${parts[0][0]}${parts[1][0]}` : parts[0].slice(0, 2);
        avatarEl.textContent = initials.toUpperCase();
      }

      // Hitung Statistik
      const totalOrdersCount = orders.length;
      const totalWeightSum = orders.reduce((sum, o) => sum + (o.weightKg || 0), 0);
      const timeSavedHours = Math.round(totalWeightSum * 1.5);

      const totalOrdersEl = document.getElementById('statTotalOrders');
      const totalWeightEl = document.getElementById('statTotalWeight');
      const savedTimeEl = document.getElementById('statSavedTime');

      if (totalOrdersEl) totalOrdersEl.textContent = totalOrdersCount;
      if (totalWeightEl) totalWeightEl.textContent = totalWeightSum.toFixed(1);
      if (savedTimeEl) savedTimeEl.textContent = `${timeSavedHours}j`;

      const savedAddrsCountEl = document.getElementById('savedAddressesCountSub');
      if (savedAddrsCountEl) {
        savedAddrsCountEl.textContent = `${state.getAddresses().length} alamat tersimpan`;
      }
    }

    // 2. Edit Profile Modal
    function initEditProfile() {
      const editBtn = document.getElementById('editProfileBtn');
      const editModal = document.getElementById('editProfileModal');
      const closeBtn = document.getElementById('closeEditProfileModalBtn');
      const form = document.getElementById('editProfileForm');
      const nameInp = document.getElementById('editProfileName');
      const emailInp = document.getElementById('editProfileEmail');
      const phoneInp = document.getElementById('editProfilePhone');

      if (editBtn && editModal) {
        editBtn.addEventListener('click', () => {
          const user = state.getUser();
          if (nameInp) nameInp.value = user.name || '';
          if (emailInp) emailInp.value = user.email || '';
          if (phoneInp) phoneInp.value = user.phone || '';
          editModal.classList.add('active');
          refreshIcons();
        });
      }

      if (closeBtn && editModal) {
        closeBtn.addEventListener('click', () => {
          editModal.classList.remove('active');
        });
      }

      if (editModal) {
        editModal.addEventListener('click', (e) => {
          if (e.target === editModal) editModal.classList.remove('active');
        });
      }

      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const user = state.getUser();
          user.name = nameInp.value.trim();
          user.email = emailInp.value.trim();
          user.phone = phoneInp.value.trim();

          state.saveUser(user);
          editModal.classList.remove('active');
          renderProfile();
          window.app.syncHeaderUser();
          if (typeof window.renderDesktopContent === 'function' && document.body.classList.contains('desktop-pc-mode')) {
            window.renderDesktopContent(true);
          }
          showToast('Data diri berhasil diperbarui!', 'success');
        });
      }
    }

    // 3. Saved Address Manager Modal
    function initAddressManager() {
      const manageBtn = document.getElementById('manageAddressesBtn');
      const addressModal = document.getElementById('addressModal');
      const closeBtn = document.getElementById('closeAddressModalBtn');
      const listContainer = document.getElementById('addressManagerList');
      const btnOpenNewForm = document.getElementById('btnOpenNewAddressForm');
      const newAddressForm = document.getElementById('newAddressForm');
      const cancelNewBtn = document.getElementById('cancelNewAddressBtn');

      function renderAddressList() {
        if (!listContainer) return;
        const addrs = state.getAddresses();

        if (addrs.length === 0) {
          listContainer.innerHTML = '<p class="text-gray" style="padding:10px;">Belum ada alamat tersimpan.</p>';
          return;
        }

        listContainer.innerHTML = addrs.map(a => `
          <div class="address-item-card ${a.isDefault ? 'is-default' : ''}">
            <div class="address-item-left">
              <div class="addr-label-row">
                <span class="addr-label-pill">${a.label}</span>
                ${a.isDefault ? '<span class="default-badge">Utama</span>' : ''}
              </div>
              <h5 class="addr-street">${a.street}</h5>
              <p class="addr-city">${a.city}</p>
              ${a.notes ? `<small class="addr-notes"><i data-lucide="info"></i> ${a.notes}</small>` : ''}
            </div>
            <div class="address-item-actions">
              ${!a.isDefault ? `
                <button type="button" class="btn-icon-tiny make-default" data-id="${a.id}" title="Jadikan Alamat Utama">
                  <i data-lucide="star"></i>
                </button>
              ` : ''}
              <button type="button" class="btn-icon-tiny delete" data-id="${a.id}" title="Hapus Alamat">
                <i data-lucide="trash-2"></i>
              </button>
            </div>
          </div>
        `).join('');

        // Action handlers
        listContainer.querySelectorAll('.btn-icon-tiny.make-default').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            const addrs = state.getAddresses();
            addrs.forEach(a => a.isDefault = (a.id === id));
            state.saveAddresses(addrs);
            renderAddressList();
            renderProfile();
            window.app.syncHeaderUser();
            if (typeof window.renderDesktopContent === 'function' && document.body.classList.contains('desktop-pc-mode')) {
              window.renderDesktopContent(true);
            }
            showToast('Alamat utama diubah!', 'success');
          });
        });

        listContainer.querySelectorAll('.btn-icon-tiny.delete').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            let addrs = state.getAddresses();
            if (addrs.length <= 1) {
              showToast('Harus menyisakan minimal 1 alamat.', 'error');
              return;
            }
            addrs = addrs.filter(a => a.id !== id);
            if (!addrs.some(a => a.isDefault)) addrs[0].isDefault = true;
            state.saveAddresses(addrs);
            renderAddressList();
            renderProfile();
            window.app.syncHeaderUser();
            if (typeof window.renderDesktopContent === 'function' && document.body.classList.contains('desktop-pc-mode')) {
              window.renderDesktopContent(true);
            }
            showToast('Alamat berhasil dihapus.', 'info');
          });
        });

        refreshIcons();
      }

      if (manageBtn && addressModal) {
        manageBtn.addEventListener('click', () => {
          renderAddressList();
          addressModal.classList.add('active');
          refreshIcons();
        });
      }

      if (closeBtn && addressModal) {
        closeBtn.addEventListener('click', () => {
          addressModal.classList.remove('active');
        });
      }

      if (btnOpenNewForm && newAddressForm) {
        btnOpenNewForm.addEventListener('click', () => {
          newAddressForm.style.display = 'block';
          btnOpenNewForm.style.display = 'none';
        });
      }

      if (cancelNewBtn && newAddressForm && btnOpenNewForm) {
        cancelNewBtn.addEventListener('click', () => {
          newAddressForm.reset();
          newAddressForm.style.display = 'none';
          btnOpenNewForm.style.display = 'block';
        });
      }

      if (newAddressForm) {
        newAddressForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const label = document.getElementById('addrLabel').value.trim();
          const street = document.getElementById('addrStreet').value.trim();
          const city = document.getElementById('addrCity').value.trim();
          const notes = document.getElementById('addrNotes').value.trim();

          const newAddr = {
            id: `addr_${Date.now()}`,
            label,
            street,
            city,
            notes,
            isDefault: false
          };

          const addrs = state.getAddresses();
          addrs.push(newAddr);
          state.saveAddresses(addrs);

          newAddressForm.reset();
          newAddressForm.style.display = 'none';
          if (btnOpenNewForm) btnOpenNewForm.style.display = 'block';

          renderAddressList();
          renderProfile();
          if (typeof window.renderDesktopContent === 'function' && document.body.classList.contains('desktop-pc-mode')) {
            window.renderDesktopContent(true);
          }
          showToast('Alamat baru berhasil disimpan!', 'success');
        });
      }
    }

    // 4. Preferences & Logout
    function initPreferencesAndLogout() {
      const prefDarkMode = document.getElementById('prefDarkMode');
      if (prefDarkMode) {
        const isDark = document.body.classList.contains('theme-dark');
        prefDarkMode.checked = isDark;

        prefDarkMode.addEventListener('change', (e) => {
          document.body.classList.toggle('theme-dark', e.target.checked);
          document.body.classList.toggle('theme-light', !e.target.checked);
          localStorage.setItem(STORAGE_KEYS.THEME, e.target.checked ? 'dark' : 'light');
          refreshIcons();
        });
      }

      const logoutBtn = document.getElementById('logoutBtn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
          const isConfirmed = confirm('Yakin ingin keluar dari akun LaundriGo?');
          if (!isConfirmed) return;

          // Reset user to guest
          state.saveUser({
            id: 'usr_guest',
            name: 'Pelanggan Tamu',
            email: 'guest@laundrigo.com',
            phone: '+62 812-0000-0000',
            tier: 'Bronze Member',
            points: 50
          });

          renderProfile();
          window.app.syncHeaderUser();
          showToast('Anda telah logout. Mengalihkan ke Halaman Login...', 'info');

          setTimeout(() => {
            window.location.href = 'login.html';
          }, 1000);
        });
      }
    }

    // Inisialisasi Seluruh Komponen Halaman Profil
    renderProfile();
    initEditProfile();
    initAddressManager();
    initPreferencesAndLogout();
    refreshIcons();
  });
})();

