/**
 * Metro Times - Dual Authentication Engine (User Accounts & Admin Session)
 * Integrated with Node.js & MongoDB Backend (with localStorage fallback)
 */

const INITIAL_USERS = [
  {
    id: "USR-101",
    name: "Aarav Patel",
    email: "aarav@gmail.com",
    phone: "9825012345",
    password: "password123",
    joinDate: "2026-08-10"
  },
  {
    id: "USR-102",
    name: "Sneha Kapadia",
    email: "sneha@gmail.com",
    phone: "9879100223",
    password: "password123",
    joinDate: "2026-08-14"
  }
];

const AuthEngine = {
  getUsers() {
    try {
      const stored = localStorage.getItem('metro_registered_users');
      if (stored) return JSON.parse(stored);
    } catch(e) {}
    localStorage.setItem('metro_registered_users', JSON.stringify(INITIAL_USERS));
    return INITIAL_USERS;
  },

  saveUsers(users) {
    localStorage.setItem('metro_registered_users', JSON.stringify(users));
  },

  getCurrentUser() {
    try {
      const stored = localStorage.getItem('metro_current_user');
      if (stored) return JSON.parse(stored);
    } catch(e) {}
    return null;
  },

  setCurrentUser(user, token = null) {
    if (user) {
      localStorage.setItem('metro_current_user', JSON.stringify(user));
      if (token && window.MetroAPI) {
        window.MetroAPI.setToken(token);
      }
    } else {
      localStorage.removeItem('metro_current_user');
      if (window.MetroAPI) {
        window.MetroAPI.setToken(null);
      }
    }
    this.updateNavbarUI();
  },

  async register(name, email, phone, password) {
    if (!name || !phone || !password) {
      window.showToast('Please provide Name, Phone, and Password', 'gold');
      return false;
    }

    const cleanPhone = phone.replace(/[^0-9]/g, '');

    // Try MongoDB backend API
    if (window.MetroAPI) {
      const res = await window.MetroAPI.register(name, email, cleanPhone, password);
      if (res.ok && res.data && res.data.success) {
        this.setCurrentUser(res.data.user, res.data.token);
        window.showToast(`Welcome to Metro Times, ${res.data.user.name}! (MongoDB)`, 'green');
        this.closeAuthModal();
        return true;
      } else if (!res.isOffline) {
        window.showToast(res.data?.message || 'Registration failed', 'gold');
        return false;
      }
    }

    // Fallback: Local Client Storage
    const users = this.getUsers();
    if (users.some(u => u.phone === cleanPhone || (email && u.email === email))) {
      window.showToast('An account with this phone/email already exists. Please sign in.', 'gold');
      return false;
    }

    const newUser = {
      id: 'USR-' + Math.floor(1000 + Math.random() * 9000),
      name: name.trim(),
      email: email ? email.trim() : '',
      phone: cleanPhone,
      password: password,
      joinDate: new Date().toISOString().split('T')[0]
    };

    users.push(newUser);
    this.saveUsers(users);
    this.setCurrentUser(newUser);
    window.showToast(`Welcome to Metro Times, ${newUser.name}!`, 'green');
    this.closeAuthModal();
    return true;
  },

  async login(identifier, password) {
    if (!identifier || !password) {
      window.showToast('Please enter your Phone/Email and Password', 'gold');
      return false;
    }

    // Try MongoDB backend API
    if (window.MetroAPI) {
      const res = await window.MetroAPI.login(identifier, password);
      if (res.ok && res.data && res.data.success) {
        this.setCurrentUser(res.data.user, res.data.token);
        window.showToast(`Welcome back, ${res.data.user.name}! (MongoDB)`, 'green');
        this.closeAuthModal();
        return true;
      } else if (!res.isOffline) {
        window.showToast(res.data?.message || 'Invalid login credentials.', 'red');
        return false;
      }
    }

    // Fallback: Local Client Storage
    const users = this.getUsers();
    const clean = identifier.trim().toLowerCase();
    const cleanDigits = identifier.replace(/[^0-9]/g, '');

    const user = users.find(u => 
      (u.email && u.email.toLowerCase() === clean && u.password === password) ||
      (u.phone && u.phone === cleanDigits && u.password === password)
    );

    if (user) {
      this.setCurrentUser(user);
      window.showToast(`Welcome back, ${user.name}!`, 'green');
      this.closeAuthModal();
      return true;
    } else {
      window.showToast('Invalid login credentials. Please check password or register.', 'red');
      return false;
    }
  },

  logout() {
    this.setCurrentUser(null);
    window.showToast('Logged out of your customer account', 'gold');
    this.closeAuthModal();
  },

  openAuthModal(mode = 'login') {
    const currentUser = this.getCurrentUser();
    let modal = document.getElementById('userAuthModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'userAuthModal';
      modal.className = 'vip-modal-overlay';
      document.body.appendChild(modal);
    }

    if (currentUser && mode !== 'login' && mode !== 'register') {
      this.renderDashboardModal(modal, currentUser);
    } else if (mode === 'register') {
      this.renderRegisterModal(modal);
    } else {
      this.renderLoginModal(modal);
    }

    modal.classList.add('active');
  },

  closeAuthModal() {
    if (typeof document !== 'undefined') {
      document.getElementById('userAuthModal')?.classList.remove('active');
    }
  },

  renderLoginModal(modal) {
    modal.innerHTML = `
      <div class="vip-pass-card" style="max-width: 440px;">
        <button class="btn-close-drawer" style="position: absolute; top: 20px; right: 20px;" onclick="AuthEngine.closeAuthModal()">&times;</button>
        
        <div style="text-align: center; margin-bottom: 24px;">
          <img src="images/logo.jpg" alt="Metro Times Logo" class="auth-modal-logo" />
          <h2 class="font-serif" style="font-size: 1.45rem; margin-top: 8px;">Customer Sign In</h2>
          <p style="font-size: 0.82rem; color: var(--text-muted);">Access your MongoDB synced Porter orders & repair job cards</p>
        </div>

        <form onsubmit="event.preventDefault(); AuthEngine.login(document.getElementById('authLoginId').value, document.getElementById('authLoginPass').value);">
          <div class="vip-form-group">
            <label>Phone Number or Email</label>
            <input type="text" id="authLoginId" required placeholder="e.g. 9825012345 or aarav@gmail.com" />
          </div>

          <div class="vip-form-group">
            <label>Password</label>
            <input type="password" id="authLoginPass" required placeholder="Enter password..." />
          </div>

          <button type="submit" class="btn-primary" style="width: 100%; justify-content: center; margin-top: 8px;">
            <i class="fas fa-sign-in-alt"></i> Sign In to Account
          </button>
        </form>

        <div style="margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--border-glass); text-align: center; font-size: 0.85rem; color: var(--text-secondary);">
          Don't have an account? 
          <a href="javascript:void(0)" onclick="AuthEngine.openAuthModal('register')" class="text-gold" style="font-weight: 700;">Create Account</a>
        </div>

        <div style="margin-top: 12px; text-align: center;">
          <button type="button" class="btn-secondary" style="font-size: 0.75rem; padding: 6px 12px;" onclick="AuthEngine.login('9825012345', 'password123')">
            <i class="fas fa-magic"></i> Quick Demo Login (Aarav Patel)
          </button>
        </div>
      </div>
    `;
  },

  renderRegisterModal(modal) {
    modal.innerHTML = `
      <div class="vip-pass-card" style="max-width: 480px;">
        <button class="btn-close-drawer" style="position: absolute; top: 20px; right: 20px;" onclick="AuthEngine.closeAuthModal()">&times;</button>
        
        <div style="text-align: center; margin-bottom: 24px;">
          <img src="images/logo.jpg" alt="Metro Times Logo" class="auth-modal-logo" />
          <h2 class="font-serif" style="font-size: 1.45rem; margin-top: 8px;">Create Customer Account</h2>
          <p style="font-size: 0.82rem; color: var(--text-muted);">Join Metro Times for VIP fitting & Porter order tracking</p>
        </div>

        <form onsubmit="event.preventDefault(); AuthEngine.register(
          document.getElementById('regName').value,
          document.getElementById('regEmail').value,
          document.getElementById('regPhone').value,
          document.getElementById('regPass').value
        );">
          <div class="vip-form-group">
            <label>Full Name *</label>
            <input type="text" id="regName" required placeholder="e.g. Priyesh Patel" />
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;" class="quick-modal-grid">
            <div class="vip-form-group" style="margin-bottom: 0;">
              <label>Phone / WhatsApp *</label>
              <input type="tel" id="regPhone" required placeholder="e.g. 9876543210" />
            </div>
            <div class="vip-form-group" style="margin-bottom: 0;">
              <label>Email Address</label>
              <input type="email" id="regEmail" placeholder="e.g. priyesh@gmail.com" />
            </div>
          </div>

          <div class="vip-form-group">
            <label>Create Password *</label>
            <input type="password" id="regPass" required placeholder="Minimum 6 characters" />
          </div>

          <button type="submit" class="btn-primary" style="width: 100%; justify-content: center; margin-top: 8px;">
            <i class="fas fa-user-plus"></i> Complete Registration
          </button>
        </form>

        <div style="margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--border-glass); text-align: center; font-size: 0.85rem; color: var(--text-secondary);">
          Already registered? 
          <a href="javascript:void(0)" onclick="AuthEngine.openAuthModal('login')" class="text-gold" style="font-weight: 700;">Sign In</a>
        </div>
      </div>
    `;
  },

  async renderDashboardModal(modal, user) {
    let orders = [];
    let reservations = [];
    let jobCards = [];

    // Try loading live user activity from MongoDB backend
    if (window.MetroAPI && window.MetroAPI.getToken()) {
      const res = await window.MetroAPI.getMe();
      if (res.ok && res.data && res.data.activity) {
        orders = res.data.activity.orders || [];
        jobCards = res.data.activity.jobCards || [];
        reservations = res.data.activity.reservations || [];
      }
    }

    // Fallback to local storage if empty
    if (orders.length === 0 && window.MetroStorage) {
      orders = window.MetroStorage.getOnlineOrders().filter(o => 
        (o.phone && o.phone.replace(/[^0-9]/g, '').endsWith(user.phone.slice(-8))) ||
        (o.customerName && o.customerName.toLowerCase().includes(user.name.toLowerCase()))
      );
    }
    if (reservations.length === 0 && window.MetroStorage) {
      reservations = window.MetroStorage.getReservations().filter(r =>
        (r.phone && r.phone.replace(/[^0-9]/g, '').endsWith(user.phone.slice(-8))) ||
        (r.customerName && r.customerName.toLowerCase().includes(user.name.toLowerCase()))
      );
    }
    if (jobCards.length === 0 && window.MetroStorage) {
      jobCards = window.MetroStorage.getJobCards().filter(j =>
        (j.phone && j.phone.replace(/[^0-9]/g, '').endsWith(user.phone.slice(-8))) ||
        (j.customerName && j.customerName.toLowerCase().includes(user.name.toLowerCase()))
      );
    }

    modal.innerHTML = `
      <div class="vip-pass-card" style="max-width: 640px; text-align: left;">
        <button class="btn-close-drawer" style="position: absolute; top: 20px; right: 20px;" onclick="AuthEngine.closeAuthModal()">&times;</button>
        
        <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 24px; padding-bottom: 18px; border-bottom: 1px solid var(--border-glass);">
          <img src="images/logo.jpg" alt="Logo" class="auth-modal-logo" style="width: 52px; height: 52px;" />
          <div>
            <span class="section-tag" style="font-size: 0.72rem; margin-bottom: 4px;">👑 VIP Horology Member</span>
            <h2 class="font-serif" style="font-size: 1.4rem;">${user.name}</h2>
            <div style="font-size: 0.8rem; color: var(--text-muted);">
              <i class="fas fa-phone"></i> +91 ${user.phone} &bull; Member Since ${user.joinDate || '2026'}
            </div>
          </div>
          <button class="btn-secondary" style="margin-left: auto; font-size: 0.8rem; padding: 6px 12px; color: var(--accent-red);" onclick="AuthEngine.logout()">
            <i class="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>

        <div style="display: flex; flex-direction: column; gap: 18px; max-height: 380px; overflow-y: auto; padding-right: 6px;">
          
          <!-- Orders -->
          <div>
            <h4 class="font-serif" style="font-size: 1.05rem; color: var(--silver-light); margin-bottom: 8px; display: flex; align-items: center; gap: 8px;">
              <i class="fas fa-truck-fast" style="color: #38bdf8;"></i> My Porter Delivery Orders (${orders.length})
            </h4>
            ${orders.length === 0 ? `
              <p style="font-size: 0.82rem; color: var(--text-muted); padding: 10px; background: rgba(255,255,255,0.02); border-radius: var(--radius-sm);">
                No active delivery orders. Browse our catalog to place your first order with same-day Porter delivery!
              </p>
            ` : orders.map(o => `
              <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-glass); border-radius: var(--radius-sm); padding: 12px; margin-bottom: 8px; font-size: 0.82rem;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                  <strong class="text-gold">${o.orderId}</strong>
                  <span class="porter-badge-pill" style="font-size: 0.7rem;">Status: ${(o.status || 'PENDING').toUpperCase()}</span>
                </div>
                <div style="color: var(--text-secondary);">${(o.items || []).map(i => i.name).join(', ')}</div>
                <div style="display: flex; justify-content: space-between; margin-top: 4px; color: var(--text-muted); font-size: 0.75rem;">
                  <span>Total: <strong>${o.totalAmount}</strong></span>
                  <span>Tracking: ${o.porterTracking || 'Porter In-Transit'}</span>
                </div>
              </div>
            `).join('')}
          </div>

          <!-- Velvet Trays -->
          <div>
            <h4 class="font-serif" style="font-size: 1.05rem; color: var(--silver-light); margin-bottom: 8px; display: flex; align-items: center; gap: 8px;">
              <i class="fas fa-gem text-gold"></i> My In-Store Velvet Trays (${reservations.length})
            </h4>
            ${reservations.length === 0 ? `
              <p style="font-size: 0.82rem; color: var(--text-muted); padding: 10px; background: rgba(255,255,255,0.02); border-radius: var(--radius-sm);">
                No tray reservations recorded. Shortlist watches on the website to generate a VIP Store Pass.
              </p>
            ` : reservations.map(r => `
              <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); padding: 12px; margin-bottom: 8px; font-size: 0.82rem;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                  <span class="pass-id">${r.passId}</span>
                  <span style="color: var(--text-primary);">Visit Date: <strong>${r.visitDate}</strong></span>
                </div>
                <div style="color: var(--text-secondary);">${(r.watches || []).map(w => w.name).join(', ') || r.interest || 'General Consultation'}</div>
              </div>
            `).join('')}
          </div>

          <!-- Repair Job Cards -->
          <div>
            <h4 class="font-serif" style="font-size: 1.05rem; color: var(--silver-light); margin-bottom: 8px; display: flex; align-items: center; gap: 8px;">
              <i class="fas fa-tools text-gold"></i> My Watch Repair Job Cards (${jobCards.length})
            </h4>
            ${jobCards.length === 0 ? `
              <p style="font-size: 0.82rem; color: var(--text-muted); padding: 10px; background: rgba(255,255,255,0.02); border-radius: var(--radius-sm);">
                No repair tickets registered under this phone number.
              </p>
            ` : jobCards.map(j => `
              <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-glass); border-radius: var(--radius-sm); padding: 12px; margin-bottom: 8px; font-size: 0.82rem;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                  <strong class="pass-id">${j.id}</strong>
                  <span class="watch-tag" style="position: static; font-size: 0.7rem;">${(j.status || 'RECEIVED').toUpperCase()}</span>
                </div>
                <div><strong>${j.watchModel}</strong>: ${j.serviceType}</div>
                <div style="color: var(--text-muted); font-size: 0.75rem; margin-top: 4px;">${j.statusNotes}</div>
              </div>
            `).join('')}
          </div>

        </div>

        <div style="margin-top: 20px; text-align: center;">
          <a href="collections.html" class="btn-primary" style="font-size: 0.85rem;" onclick="AuthEngine.closeAuthModal()">
            <i class="fas fa-compass"></i> Explore Watch Vault
          </a>
        </div>
      </div>
    `;
  },

  updateNavbarUI() {
    if (typeof document === 'undefined') return;
    const user = this.getCurrentUser();
    const container = document.getElementById('userNavAuthContainer');
    if (!container) return;

    if (user) {
      container.innerHTML = `
        <button class="user-profile-btn" onclick="AuthEngine.openAuthModal('dashboard')" title="My Profile & Orders">
          <div class="user-avatar-circle"><i class="fas fa-user-check"></i></div>
          <span class="user-nav-name">${user.name.split(' ')[0]}</span>
        </button>
      `;
    } else {
      container.innerHTML = `
        <button class="user-signin-btn" onclick="AuthEngine.openAuthModal('login')">
          <i class="fas fa-user"></i>
          <span>Sign In</span>
        </button>
      `;
    }
  }
};

window.AuthEngine = AuthEngine;

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    AuthEngine.updateNavbarUI();
  });
}
