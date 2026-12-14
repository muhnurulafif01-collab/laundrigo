/**
 * LaundriGo — Authentication & Login Page Controller
 * Handles Sign In, Registration, Demo Access, Social Login, and Password Recovery
 * Fully synchronized with LaundriGo LocalStorage Data Store
 */

(function () {
  'use strict';

  // ==========================================================================
  // 1. DATA STORES & SEED CONFIGURATION
  // ==========================================================================

  const STORAGE_KEYS = {
    USER: 'laundrigo_user',
    USERS_LIST: 'laundrigo_registered_users',
    THEME: 'laundrigo_theme',
    REMEMBER_EMAIL: 'laundrigo_remember_email'
  };

  const SEED_USER = {
    id: 'usr_jane_001',
    name: 'Jane Doe',
    email: 'jane.doe@example.com',
    phone: '+1 (555) 234-5678',
    tier: 'Gold Member',
    points: 240,
    password: 'password123'
  };

  // Safe Lucide icon refresher
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  // Toast Notification System
  function showToast(message, type, duration) {
    const toastType = type || 'info';
    const toastDuration = duration || 3000;
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${toastType}`;

    let iconName = 'info';
    if (toastType === 'success') iconName = 'check-circle';
    if (toastType === 'error') iconName = 'alert-triangle';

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
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, toastDuration);
  }

  // Get Registered Users List from LocalStorage
  function getRegisteredUsers() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USERS_LIST);
      if (!data) {
        const initial = [SEED_USER];
        localStorage.setItem(STORAGE_KEYS.USERS_LIST, JSON.stringify(initial));
        return initial;
      }
      return JSON.parse(data);
    } catch (e) {
      return [SEED_USER];
    }
  }

  // Save Registered Users List
  function saveRegisteredUsers(users) {
    try {
      localStorage.setItem(STORAGE_KEYS.USERS_LIST, JSON.stringify(users));
    } catch (e) {
      console.error('Gagal menyimpan daftar pengguna', e);
    }
  }

  // Set Active User Session & Redirect
  function loginUserAndRedirect(user, welcomeMessage) {
    try {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      const msg = welcomeMessage || `Selamat datang kembali, ${user.name}!`;
      showToast(msg, 'success', 2000);

      // Smooth redirect to index.html
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 750);
    } catch (e) {
      showToast('Gagal menyimpan sesi login.', 'error');
    }
  }

  // ==========================================================================
  // 2. LIVE CLOCK (MOBILE STATUS BAR)
  // ==========================================================================

  function initLiveClock() {
    const clockEl = document.getElementById('liveClock');
    if (!clockEl) return;

    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      clockEl.textContent = `${hours}:${minutes}`;
    };

    updateTime();
    setInterval(updateTime, 10000);
  }

  // ==========================================================================
  // 3. THEME & DESKTOP CONTROLS
  // ==========================================================================

  function initDesktopControls() {
    // 1. Mobile Frame Toggle
    const frameToggleBtn = document.getElementById('toggleDeviceFrameBtn');
    const appContainer = document.getElementById('appContainer');
    const frameToggleText = document.getElementById('frameToggleText');

    if (frameToggleBtn && appContainer) {
      frameToggleBtn.addEventListener('click', () => {
        const isFluid = appContainer.classList.toggle('fluid-mode');
        if (frameToggleText) {
          frameToggleText.textContent = isFluid ? 'Mobile Frame: OFF' : 'Mobile Frame: ON';
        }
        showToast(isFluid ? 'Beralih ke Tampilan Responsif Lebar' : 'Beralih ke Bingkai HP Mobile', 'info');
      });
    }

    // 2. Theme Toggle (Dark / Light)
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const applyTheme = (isDark) => {
      document.body.classList.toggle('theme-dark', isDark);
      document.body.classList.toggle('theme-light', !isDark);
      localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
      if (themeToggleBtn) {
        themeToggleBtn.innerHTML = `<i data-lucide="${isDark ? 'sun' : 'moon'}"></i>`;
      }
      refreshIcons();
    };

    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', () => {
        const isDark = !document.body.classList.contains('theme-dark');
        applyTheme(isDark);
      });
    }

    // Load initial theme from LocalStorage
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    if (savedTheme === 'dark') {
      applyTheme(true);
    }
  }

  // ==========================================================================
  // 4. AUTH TABS SWITCHER (LOGIN vs REGISTER)
  // ==========================================================================

  function initTabSwitcher() {
    const tabBtnLogin = document.getElementById('tabBtnLogin');
    const tabBtnRegister = document.getElementById('tabBtnRegister');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const taglineEl = document.getElementById('authTaglineText');

    function switchTab(target) {
      if (target === 'login') {
        if (tabBtnLogin) {
          tabBtnLogin.classList.add('active');
          tabBtnLogin.setAttribute('aria-selected', 'true');
        }
        if (tabBtnRegister) {
          tabBtnRegister.classList.remove('active');
          tabBtnRegister.setAttribute('aria-selected', 'false');
        }

        if (loginForm) loginForm.classList.remove('hidden');
        if (registerForm) registerForm.classList.add('hidden');

        if (taglineEl) {
          taglineEl.textContent = 'Pakaian bersih, wangi, dan rapi siap antar ke depan pintu Anda.';
        }
      } else {
        if (tabBtnRegister) {
          tabBtnRegister.classList.add('active');
          tabBtnRegister.setAttribute('aria-selected', 'true');
        }
        if (tabBtnLogin) {
          tabBtnLogin.classList.remove('active');
          tabBtnLogin.setAttribute('aria-selected', 'false');
        }

        if (registerForm) registerForm.classList.remove('hidden');
        if (loginForm) loginForm.classList.add('hidden');

        if (taglineEl) {
          taglineEl.textContent = 'Daftar sekarang & nikmati kemudahan laundry modern dalam satu genggaman.';
        }
      }
      refreshIcons();
    }

    if (tabBtnLogin) {
      tabBtnLogin.addEventListener('click', () => switchTab('login'));
    }

    if (tabBtnRegister) {
      tabBtnRegister.addEventListener('click', () => switchTab('register'));
    }
  }

  // ==========================================================================
  // 5. PASSWORD VISIBILITY TOGGLES
  // ==========================================================================

  function setupPasswordToggle(buttonId, inputId, iconId) {
    const btn = document.getElementById(buttonId);
    const input = document.getElementById(inputId);
    const icon = document.getElementById(iconId);

    if (!btn || !input || !icon) return;

    btn.addEventListener('click', () => {
      const isPassword = input.getAttribute('type') === 'password';
      input.setAttribute('type', isPassword ? 'text' : 'password');
      icon.setAttribute('data-lucide', isPassword ? 'eye-off' : 'eye');
      refreshIcons();
    });
  }

  function initPasswordToggles() {
    setupPasswordToggle('toggleLoginPasswordBtn', 'loginPassword', 'toggleLoginPasswordIcon');
    setupPasswordToggle('toggleRegPasswordBtn', 'regPassword', 'toggleRegPasswordIcon');
    setupPasswordToggle('toggleRegPasswordConfirmBtn', 'regPasswordConfirm', 'toggleRegConfirmIcon');
  }

  // ==========================================================================
  // 6. PASSWORD STRENGTH CHECKER
  // ==========================================================================

  function initPasswordStrength() {
    const regPassword = document.getElementById('regPassword');
    const seg1 = document.getElementById('seg1');
    const seg2 = document.getElementById('seg2');
    const seg3 = document.getElementById('seg3');
    const seg4 = document.getElementById('seg4');
    const strengthLabel = document.getElementById('strengthLabel');
    const strengthHint = document.getElementById('strengthHint');

    if (!regPassword || !seg1) return;

    regPassword.addEventListener('input', () => {
      const val = regPassword.value;
      let score = 0;

      if (val.length >= 6) score++;
      if (val.length >= 8) score++;
      if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
      if (/[0-9]/.test(val)) score++;
      if (/[^A-Za-z0-9]/.test(val)) score++;

      // Reset segments
      [seg1, seg2, seg3, seg4].forEach((seg) => {
        if (seg) seg.className = 'strength-segment';
      });

      if (!val) {
        if (strengthLabel) {
          strengthLabel.textContent = 'Kekuatan Sandi';
          strengthLabel.style.color = 'var(--color-gray)';
        }
        if (strengthHint) strengthHint.textContent = 'Min. 6 huruf & angka';
        return;
      }

      if (score <= 1) {
        if (seg1) seg1.classList.add('active-weak');
        if (strengthLabel) {
          strengthLabel.textContent = 'Sangat Lemah';
          strengthLabel.style.color = '#EF4444';
        }
        if (strengthHint) strengthHint.textContent = 'Tambahkan kombinasi huruf & angka';
      } else if (score === 2) {
        if (seg1) seg1.classList.add('active-weak');
        if (seg2) seg2.classList.add('active-weak');
        if (strengthLabel) {
          strengthLabel.textContent = 'Lemah';
          strengthLabel.style.color = '#EF4444';
        }
        if (strengthHint) strengthHint.textContent = 'Gunakan minimal 8 karakter';
      } else if (score === 3 || score === 4) {
        if (seg1) seg1.classList.add('active-medium');
        if (seg2) seg2.classList.add('active-medium');
        if (seg3) seg3.classList.add('active-medium');
        if (strengthLabel) {
          strengthLabel.textContent = 'Cukup Baik';
          strengthLabel.style.color = '#F59E0B';
        }
        if (strengthHint) strengthHint.textContent = 'Bisa ditambah simbol spesial (@#$)';
      } else {
        if (seg1) seg1.classList.add('active-strong');
        if (seg2) seg2.classList.add('active-strong');
        if (seg3) seg3.classList.add('active-strong');
        if (seg4) seg4.classList.add('active-strong');
        if (strengthLabel) {
          strengthLabel.textContent = 'Sangat Kuat!';
          strengthLabel.style.color = '#10B981';
        }
        if (strengthHint) strengthHint.textContent = 'Kombinasi sandi optimal & aman';
      }
    });
  }

  // ==========================================================================
  // 7. FORM SUBMISSIONS: LOGIN & REGISTER
  // ==========================================================================

  function initAuthForms() {
    // A. LOGIN FORM
    const loginForm = document.getElementById('loginForm');
    const loginEmail = document.getElementById('loginEmail');
    const loginPassword = document.getElementById('loginPassword');
    const rememberMe = document.getElementById('rememberMe');
    const loginSubmitBtn = document.getElementById('loginSubmitBtn');

    // Auto-restore remembered email
    const savedEmail = localStorage.getItem(STORAGE_KEYS.REMEMBER_EMAIL);
    if (savedEmail && loginEmail) {
      loginEmail.value = savedEmail;
      if (rememberMe) rememberMe.checked = true;
    }

    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const email = loginEmail ? loginEmail.value.trim() : '';
        const pass = loginPassword ? loginPassword.value.trim() : '';

        if (!email || !pass) {
          showToast('Silakan isi email dan kata sandi Anda.', 'error');
          return;
        }

        // Button loading state
        const origBtnHtml = loginSubmitBtn ? loginSubmitBtn.innerHTML : '';
        if (loginSubmitBtn) {
          loginSubmitBtn.disabled = true;
          loginSubmitBtn.innerHTML = '<div class="btn-spinner"></div><span>Memeriksa kredensial...</span>';
        }

        setTimeout(() => {
          if (loginSubmitBtn) {
            loginSubmitBtn.disabled = false;
            loginSubmitBtn.innerHTML = origBtnHtml;
          }
          refreshIcons();

          const users = getRegisteredUsers();
          const found = users.find(u => u.email.toLowerCase() === email.toLowerCase());

          // Handle remember me
          if (rememberMe && rememberMe.checked) {
            localStorage.setItem(STORAGE_KEYS.REMEMBER_EMAIL, email);
          } else {
            localStorage.removeItem(STORAGE_KEYS.REMEMBER_EMAIL);
          }

          if (found) {
            // Check password if set
            if (found.password && found.password !== pass) {
              showToast('Kata sandi salah. Silakan periksa kembali.', 'error');
              return;
            }

            loginUserAndRedirect(found, `Selamat datang kembali, ${found.name}!`);
          } else {
            // Create user session on the fly if new email tested
            const autoUser = {
              id: `usr_${Date.now()}`,
              name: email.split('@')[0],
              email: email,
              phone: '+62 812-3456-7890',
              tier: 'Silver Member',
              points: 150,
              password: pass
            };
            users.push(autoUser);
            saveRegisteredUsers(users);

            loginUserAndRedirect(autoUser, `Akun baru terverifikasi! Selamat datang, ${autoUser.name}!`);
          }
        }, 500);
      });
    }

    // B. REGISTER FORM
    const registerForm = document.getElementById('registerForm');
    const regName = document.getElementById('regName');
    const regEmail = document.getElementById('regEmail');
    const regPhone = document.getElementById('regPhone');
    const regPassword = document.getElementById('regPassword');
    const regPasswordConfirm = document.getElementById('regPasswordConfirm');
    const regTermsAgree = document.getElementById('regTermsAgree');
    const regSubmitBtn = document.getElementById('regSubmitBtn');

    if (registerForm) {
      registerForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = regName ? regName.value.trim() : '';
        const email = regEmail ? regEmail.value.trim() : '';
        const phone = regPhone ? regPhone.value.trim() : '';
        const pass = regPassword ? regPassword.value : '';
        const confirmPass = regPasswordConfirm ? regPasswordConfirm.value : '';

        if (!name || !email || !phone || !pass) {
          showToast('Harap lengkapi semua data pendaftaran.', 'error');
          return;
        }

        if (pass.length < 6) {
          showToast('Kata sandi harus minimal 6 karakter.', 'error');
          return;
        }

        if (pass !== confirmPass) {
          showToast('Konfirmasi kata sandi tidak cocok. Mohon ulangi.', 'error');
          return;
        }

        if (regTermsAgree && !regTermsAgree.checked) {
          showToast('Anda harus menyetujui Syarat & Ketentuan LaundriGo.', 'error');
          return;
        }

        // Check if email already registered
        const users = getRegisteredUsers();
        const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (existing) {
          showToast('Email ini sudah terdaftar. Silakan beralih ke tab Masuk.', 'error');
          return;
        }

        // Button loading state
        const origBtnHtml = regSubmitBtn ? regSubmitBtn.innerHTML : '';
        if (regSubmitBtn) {
          regSubmitBtn.disabled = true;
          regSubmitBtn.innerHTML = '<div class="btn-spinner"></div><span>Mendaftarkan akun...</span>';
        }

        setTimeout(() => {
          if (regSubmitBtn) {
            regSubmitBtn.disabled = false;
            regSubmitBtn.innerHTML = origBtnHtml;
          }
          refreshIcons();

          const newUser = {
            id: `usr_${Date.now()}`,
            name,
            email,
            phone,
            tier: 'Silver Member',
            points: 150, // 150 Welcome Points Bonus!
            password: pass
          };

          users.push(newUser);
          saveRegisteredUsers(users);

          loginUserAndRedirect(newUser, 'Pendaftaran berhasil! Bonus 150 CleanPoints telah ditambahkan.');
        }, 600);
      });
    }

    // C. QUICK DEMO 1-CLICK LOGIN (Bulletproof & Clean)
    const btnQuickDemoLogin = document.getElementById('btnQuickDemoLogin');
    if (btnQuickDemoLogin) {
      btnQuickDemoLogin.addEventListener('click', (e) => {
        e.preventDefault();
        const pill = btnQuickDemoLogin.querySelector('.btn-demo-pill');
        if (pill) {
          pill.innerHTML = '<div class="btn-spinner"></div>';
        }
        showToast('Memproses login instan sebagai Jane Doe...', 'info', 1000);
        setTimeout(() => {
          loginUserAndRedirect(SEED_USER, 'Login instan sebagai Akun Demo: Jane Doe!');
        }, 400);
      });
    }

    // D. GUEST LOGIN
    const btnGuestLogin = document.getElementById('btnGuestLogin');
    if (btnGuestLogin) {
      btnGuestLogin.addEventListener('click', () => {
        const guestUser = {
          id: 'usr_guest',
          name: 'Pelanggan Tamu',
          email: 'guest@laundrigo.com',
          phone: '+62 812-0000-0000',
          tier: 'Bronze Member',
          points: 50
        };

        loginUserAndRedirect(guestUser, 'Melanjutkan sebagai Tamu. Selamat menjelajah LaundriGo!');
      });
    }

    // E. SOCIAL LOGINS (Google & Apple)
    const btnGoogleLogin = document.getElementById('btnGoogleLogin');
    if (btnGoogleLogin) {
      btnGoogleLogin.addEventListener('click', () => {
        showToast('Menghubungkan ke layanan Google Sign-In...', 'info', 1500);
        setTimeout(() => {
          const googleUser = {
            id: `usr_google_${Date.now()}`,
            name: 'Jane Doe (Google)',
            email: 'jane.google@example.com',
            phone: '+1 (555) 234-5678',
            tier: 'Gold Member',
            points: 200
          };
          loginUserAndRedirect(googleUser, 'Berhasil masuk dengan akun Google!');
        }, 800);
      });
    }

    const btnAppleLogin = document.getElementById('btnAppleLogin');
    if (btnAppleLogin) {
      btnAppleLogin.addEventListener('click', () => {
        showToast('Menghubungkan ke layanan Apple ID...', 'info', 1500);
        setTimeout(() => {
          const appleUser = {
            id: `usr_apple_${Date.now()}`,
            name: 'Jane Apple',
            email: 'jane.apple@icloud.com',
            phone: '+1 (555) 234-5678',
            tier: 'Silver Member',
            points: 150
          };
          loginUserAndRedirect(appleUser, 'Berhasil masuk dengan Apple ID!');
        }, 800);
      });
    }
  }

  // ==========================================================================
  // 8. FORGOT PASSWORD MODAL
  // ==========================================================================

  function initForgotPasswordModal() {
    const modal = document.getElementById('forgotPasswordModal');
    const openBtn = document.getElementById('forgotPasswordBtn');
    const closeBtn = document.getElementById('btnCloseForgotModal');
    const form = document.getElementById('forgotPasswordForm');
    const resetEmail = document.getElementById('resetEmail');

    if (!modal) return;

    if (openBtn) {
      openBtn.addEventListener('click', () => {
        modal.classList.add('active');
        refreshIcons();
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        modal.classList.remove('active');
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const target = resetEmail ? resetEmail.value.trim() : '';
        if (!target) {
          showToast('Masukkan email atau nomor yang valid.', 'error');
          return;
        }

        modal.classList.remove('active');
        showToast(`Tautan pemulihan kata sandi telah dikirim ke ${target}!`, 'success', 4000);
        if (resetEmail) resetEmail.value = '';
      });
    }
  }

  // ==========================================================================
  // 9. INITIALIZATION
  // ==========================================================================

  document.addEventListener('DOMContentLoaded', () => {
    refreshIcons();
    initLiveClock();
    initDesktopControls();
    initTabSwitcher();
    initPasswordToggles();
    initPasswordStrength();
    initAuthForms();
    initForgotPasswordModal();

    const viewport = document.getElementById('authViewport');
    if (viewport) {
      viewport.scrollTop = 0;
    }
  });

})();
