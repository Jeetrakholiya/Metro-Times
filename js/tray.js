/**
 * Metro Times - Unified Cart & Velvet Tray Engine
 * Supports Online Shopping with Porter Delivery Partner + Offline In-Store Try-On Tray
 * Official Contact: +91 63543 10153 / WhatsApp: 916354310153
 */

const WA_CONTACT = "916354310153";
const PHONE_DISPLAY = "+91 63543 10153";

const TrayEngine = {
  currentMode: 'delivery', // 'delivery' | 'tryon'

  getCartItems() {
    try {
      const stored = localStorage.getItem('metro_cart_items');
      if (stored) return JSON.parse(stored);
    } catch(e) {}
    return [];
  },

  saveCartItems(items) {
    localStorage.setItem('metro_cart_items', JSON.stringify(items));
    this.updateUI();
  },

  addItem(watchId, qty = 1, preferredMode = null) {
    let items = this.getCartItems();
    const existing = items.find(i => i.id === watchId);
    if (existing) {
      existing.qty = (existing.qty || 1) + qty;
    } else {
      items.push({ id: watchId, qty: qty });
    }
    this.saveCartItems(items);

    if (preferredMode) {
      this.currentMode = preferredMode;
    }

    const watches = window.MetroStorage.getWatches();
    const watch = watches.find(w => w.id === watchId);
    const watchName = watch ? watch.name : 'Watch';
    
    if (this.currentMode === 'delivery') {
      window.showToast(`"${watchName}" added to Porter Delivery Cart!`, 'green');
    } else {
      window.showToast(`"${watchName}" added to Velvet In-Store Tray!`, 'green');
    }

    this.openDrawer();
  },

  updateQty(watchId, delta) {
    let items = this.getCartItems();
    const item = items.find(i => i.id === watchId);
    if (item) {
      item.qty = (item.qty || 1) + delta;
      if (item.qty <= 0) {
        items = items.filter(i => i.id !== watchId);
      }
    }
    this.saveCartItems(items);
  },

  remove(watchId) {
    let items = this.getCartItems().filter(i => i.id !== watchId);
    this.saveCartItems(items);
    window.showToast('Item removed from cart', 'red');
  },

  clear() {
    this.saveCartItems([]);
  },

  setMode(mode) {
    this.currentMode = mode;
    document.querySelectorAll('.tray-mode-tab').forEach(tab => {
      if (tab.getAttribute('data-mode') === mode) tab.classList.add('active');
      else tab.classList.remove('active');
    });
    this.renderDrawer();
  },

  updateUI() {
    const items = this.getCartItems();
    const totalCount = items.reduce((acc, curr) => acc + (curr.qty || 1), 0);

    document.querySelectorAll('.tray-badge-count').forEach(el => {
      el.textContent = totalCount;
    });

    this.renderDrawer();
  },

  openDrawer(mode = null) {
    if (mode) this.currentMode = mode;
    document.getElementById('trayDrawerOverlay')?.classList.add('active');
    document.getElementById('trayDrawer')?.classList.add('active');
    this.setMode(this.currentMode);
  },

  closeDrawer() {
    document.getElementById('trayDrawerOverlay')?.classList.remove('active');
    document.getElementById('trayDrawer')?.classList.remove('active');
  },

  renderDrawer() {
    const listEl = document.getElementById('trayItemsList');
    if (!listEl) return;

    const cartItems = this.getCartItems();
    const watches = window.MetroStorage.getWatches();
    const enriched = cartItems.map(item => {
      const watch = watches.find(w => w.id === item.id);
      return { ...item, watch };
    }).filter(i => i.watch);

    const isDelivery = (this.currentMode === 'delivery');

    const titleEl = document.getElementById('trayDrawerTitleText');
    if (titleEl) {
      titleEl.innerHTML = isDelivery ? 
        '<i class="fas fa-truck-fast" style="color:#38bdf8;"></i> Porter Home Delivery Cart' :
        '<i class="fas fa-layer-group text-platinum"></i> In-Store Try-On Tray';
    }

    if (enriched.length === 0) {
      listEl.innerHTML = `
        <div class="tray-empty-state">
          <div class="tray-empty-icon"><i class="${isDelivery ? 'fas fa-shopping-bag' : 'fas fa-gem'}"></i></div>
          <h4 class="font-serif" style="font-size: 1.15rem; margin-bottom: 8px;">Your ${isDelivery ? 'Delivery Cart' : 'In-Store Tray'} is Empty</h4>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 20px;">
            ${isDelivery ? 'Choose your favorite timepieces for same-day delivery via Porter in Surat or insured courier pan-India.' : 'Shortlist timepieces to try on with complimentary link sizing at our Surat boutique.'}
          </p>
          <a href="collections.html" class="btn-primary" style="font-size: 0.85rem;" onclick="TrayEngine.closeDrawer()">
            <i class="fas fa-compass"></i> Explore Collections
          </a>
        </div>
      `;
      document.getElementById('trayDrawerFooter')?.style.setProperty('display', 'none');
      return;
    }

    document.getElementById('trayDrawerFooter')?.style.setProperty('display', 'block');

    let subtotal = 0;
    listEl.innerHTML = enriched.map(entry => {
      const w = entry.watch;
      const qty = entry.qty || 1;
      const itemTotal = (w.rawPrice || 0) * qty;
      subtotal += itemTotal;

      return `
        <div class="tray-item-card">
          <img src="${w.image}" alt="${w.name}" class="tray-item-img" />
          <div class="tray-item-details">
            <span style="font-size: 0.72rem; color: var(--gold-primary); text-transform: uppercase;">${w.brand}</span>
            <h4>${w.name}</h4>
            <p>${w.price} &bull; <span style="color: var(--text-muted);">${w.dialSize}</span></p>

            ${isDelivery ? `
              <div class="qty-control-box">
                <button class="btn-qty" onclick="TrayEngine.updateQty('${w.id}', -1)">-</button>
                <span style="font-size: 0.8rem; font-weight: 700; padding: 0 4px;">Qty: ${qty}</span>
                <button class="btn-qty" onclick="TrayEngine.updateQty('${w.id}', 1)">+</button>
              </div>
            ` : `
              <span class="spec-badge" style="font-size: 0.7rem;">In-Store Fitting</span>
            `}
          </div>
          <button class="btn-remove-tray-item" title="Remove" onclick="TrayEngine.remove('${w.id}')">
            <i class="fas fa-trash-alt"></i>
          </button>
        </div>
      `;
    }).join('');

    const totalEl = document.getElementById('trayEstTotal');
    if (totalEl) {
      totalEl.textContent = '₹ ' + subtotal.toLocaleString('en-IN');
    }

    const actionContainer = document.getElementById('trayActionContainer');
    if (actionContainer) {
      if (isDelivery) {
        actionContainer.innerHTML = `
          <div class="delivery-partner-badge">
            <i class="fas fa-bolt" style="color: #38bdf8; font-size: 1.1rem;"></i>
            <span><strong>Porter Express Delivery:</strong> Same-day doorstep delivery in Surat. 100% Insured & Tamper-Proof Watch Box.</span>
          </div>
          <button class="btn-porter-delivery" style="width: 100%; justify-content: center;" onclick="TrayEngine.openCheckoutModal()">
            <i class="fas fa-truck-fast"></i> Proceed to Porter Delivery Checkout
          </button>
        `;
      } else {
        actionContainer.innerHTML = `
          <div class="tray-offline-benefit">
            <i class="fas fa-info-circle text-platinum"></i>
            <span>These timepieces will be prepared on a physical velvet tray for your offline visit.</span>
          </div>
          <button class="btn-primary" style="width: 100%; justify-content: center;" onclick="TrayEngine.generateVipPass()">
            <i class="fas fa-ticket-alt"></i> Generate VIP In-Store Pass
          </button>
        `;
      }
    }
  },

  // Open Online Shopping Checkout Modal (Delivery via Porter)
  openCheckoutModal() {
    const items = this.getCartItems();
    if (items.length === 0) {
      window.showToast('Please add items to your cart first.', 'gold');
      return;
    }

    this.closeDrawer();
    let modal = document.getElementById('deliveryCheckoutModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'deliveryCheckoutModal';
      modal.className = 'vip-modal-overlay';
      document.body.appendChild(modal);
    }

    const watches = window.MetroStorage.getWatches();
    const enriched = items.map(item => {
      const watch = watches.find(w => w.id === item.id);
      return { ...item, watch };
    }).filter(i => i.watch);

    let subtotal = 0;
    const orderItemsHtml = enriched.map(e => {
      const lineTotal = (e.watch.rawPrice || 0) * (e.qty || 1);
      subtotal += lineTotal;
      return `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.05); font-size: 0.85rem;">
          <div>
            <strong>${e.watch.name}</strong> <span style="color:var(--text-muted); font-size:0.75rem;">(x${e.qty || 1})</span>
          </div>
          <span class="text-gold" style="font-weight:700;">₹ ${lineTotal.toLocaleString('en-IN')}</span>
        </div>
      `;
    }).join('');

    const orderId = 'ORD-MT-' + Math.floor(1000 + Math.random() * 9000);
    const currentUser = window.AuthEngine ? window.AuthEngine.getCurrentUser() : null;

    modal.innerHTML = `
      <div class="vip-pass-card" style="max-width: 580px;">
        <button class="btn-close-drawer" style="position: absolute; top: 20px; right: 20px;" onclick="document.getElementById('deliveryCheckoutModal').classList.remove('active')">&times;</button>
        
        <div style="text-align: center; margin-bottom: 20px;">
          <span class="porter-badge-pill" style="margin-bottom: 8px;">
            <i class="fas fa-truck-fast"></i> Official Logistics: Porter Express
          </span>
          <h2 class="font-serif" style="font-size: 1.5rem;">Doorstep Watch Delivery</h2>
          <p style="font-size: 0.82rem; color: var(--text-muted);">
            Order ID: <strong class="text-gold">${orderId}</strong> &bull; Free Insured Shipping
          </p>
        </div>

        <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-glass); border-radius: var(--radius-md); padding: 14px; margin-bottom: 20px; max-height: 140px; overflow-y: auto;">
          ${orderItemsHtml}
          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px; padding-top: 8px; border-top: 1px dashed var(--border-subtle);">
            <strong>Total Amount:</strong>
            <span class="watch-price" style="font-size: 1.2rem;">₹ ${subtotal.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <form id="porterCheckoutForm" onsubmit="event.preventDefault(); TrayEngine.placePorterOrder('${orderId}', ${subtotal});">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;" class="quick-modal-grid">
            <div class="vip-form-group" style="margin-bottom: 0;">
              <label>Full Name *</label>
              <input type="text" id="chkCustName" required value="${currentUser ? currentUser.name : ''}" placeholder="e.g. Priyesh Patel" />
            </div>
            <div class="vip-form-group" style="margin-bottom: 0;">
              <label>Phone / WhatsApp *</label>
              <input type="tel" id="chkPhone" required value="${currentUser ? currentUser.phone : ''}" placeholder="e.g. 98765 43210" />
            </div>
          </div>

          <div class="vip-form-group" style="margin-bottom: 12px;">
            <label>Complete Delivery Address *</label>
            <input type="text" id="chkAddress" required placeholder="House/Flat No, Building, Street, Landmark..." />
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;" class="quick-modal-grid">
            <div class="vip-form-group" style="margin-bottom: 0;">
              <label>City *</label>
              <input type="text" id="chkCity" required value="Surat" />
            </div>
            <div class="vip-form-group" style="margin-bottom: 0;">
              <label>Pincode *</label>
              <input type="text" id="chkPincode" required placeholder="e.g. 395009" />
            </div>
          </div>

          <div class="vip-form-group" style="margin-bottom: 20px;">
            <label>Payment Preference</label>
            <select id="chkPayment">
              <option value="Cash on Delivery">Cash on Delivery (COD)</option>
              <option value="UPI / QR on WhatsApp">UPI / GPay / PhonePe on WhatsApp</option>
              <option value="In-Store Pickup & Pay">Pay at Store during Pickup</option>
            </select>
          </div>

          <button type="submit" class="btn-whatsapp" style="width: 100%; justify-content: center; font-size: 0.95rem;">
            <i class="fab fa-whatsapp"></i> Confirm & Dispatch via WhatsApp & Porter
          </button>
        </form>
      </div>
    `;

    modal.classList.add('active');
  },

  // Place Porter Delivery Order
  async placePorterOrder(orderId, totalAmount) {
    const custName = document.getElementById('chkCustName')?.value.trim();
    const phone = document.getElementById('chkPhone')?.value.trim();
    const address = document.getElementById('chkAddress')?.value.trim();
    const city = document.getElementById('chkCity')?.value.trim() || 'Surat';
    const pincode = document.getElementById('chkPincode')?.value.trim();
    const payment = document.getElementById('chkPayment')?.value;

    const items = this.getCartItems();
    const watches = window.MetroStorage.getWatches();
    const enriched = items.map(item => {
      const watch = watches.find(w => w.id === item.id);
      return { ...item, watch };
    }).filter(i => i.watch);

    const itemsSummary = enriched.map((e, idx) => 
      `${idx + 1}. *${e.watch.name}* (Ref: ${e.watch.id}) x ${e.qty} = ₹ ${((e.watch.rawPrice || 0) * (e.qty || 1)).toLocaleString('en-IN')}`
    ).join('%0A');

    const orderPayload = {
      orderId: orderId,
      customerName: custName,
      phone: phone,
      address: address,
      city: city,
      pincode: pincode,
      paymentMethod: payment,
      deliveryPartner: "Porter Express",
      items: enriched.map(e => ({ id: e.watch.id, name: e.watch.name, price: e.watch.price, qty: e.qty })),
      totalAmount: `₹ ${totalAmount.toLocaleString('en-IN')}`,
      status: "pending",
      porterTracking: "PORTR-SURAT-" + Math.floor(1000 + Math.random() * 9000),
      timestamp: new Date().toISOString()
    };

    // Save to MongoDB backend API
    if (window.MetroAPI) {
      await window.MetroAPI.createOrder(orderPayload);
    }

    // Save to local store orders ledger
    window.MetroStorage.saveOnlineOrder(orderPayload);

    const isSurat = city.toLowerCase().includes('surat');
    const porterNote = isSurat ? "⚡ *Same-Day Porter Delivery in Surat*" : "📦 *Express Insured Courier Delivery*";

    const waMessage = `*🛍️ NEW METRO TIMES ONLINE ORDER*%0A%0A` +
      `*Order ID:* ${orderId}%0A` +
      `*Customer:* ${encodeURIComponent(custName)}%0A` +
      `*Phone:* ${encodeURIComponent(phone)}%0A` +
      `*Address:* ${encodeURIComponent(address)}, ${encodeURIComponent(city)} - ${encodeURIComponent(pincode)}%0A` +
      `*Payment Mode:* ${encodeURIComponent(payment)}%0A` +
      `*Delivery Partner:* Porter Express%0A` +
      `${porterNote}%0A%0A` +
      `*Ordered Timepieces:*%0A${itemsSummary}%0A%0A` +
      `*Total Order Value:* *₹ ${totalAmount.toLocaleString('en-IN')}*%0A%0A` +
      `_Please confirm this order and dispatch via Porter in tamper-proof watch box packaging._`;

    const waUrl = `https://wa.me/${WA_CONTACT}?text=${waMessage}`;
    window.open(waUrl, '_blank');

    document.getElementById('deliveryCheckoutModal')?.classList.remove('active');
    this.clear();
    window.showToast(`Order #${orderId} saved to MongoDB & dispatched!`, 'green');
  },

  generateVipPass() {
    const items = this.getCartItems();
    if (items.length === 0) {
      window.showToast('Please add at least one watch to your tray first.', 'gold');
      return;
    }

    this.closeDrawer();
    const modal = document.getElementById('vipPassModal');
    if (!modal) return;

    const watches = window.MetroStorage.getWatches();
    const selectedWatches = items.map(item => watches.find(w => w.id === item.id)).filter(Boolean);
    const passId = 'VIP-MT-' + Math.floor(100000 + Math.random() * 900000);
    const currentUser = window.AuthEngine ? window.AuthEngine.getCurrentUser() : null;

    const itemsContainer = document.getElementById('vipPassItemsList');
    if (itemsContainer) {
      itemsContainer.innerHTML = selectedWatches.map(w => `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; font-size:0.85rem; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:6px;">
          <div>
            <strong>${w.name}</strong> <span style="color:var(--text-muted); font-size:0.75rem;">(${w.id} - ${w.dialSize})</span>
          </div>
          <span class="text-platinum" style="font-weight:700;">${w.price}</span>
        </div>
      `).join('');
    }

    const passIdEl = document.getElementById('vipPassCode');
    if (passIdEl) passIdEl.textContent = passId;

    const nameInput = document.getElementById('vipCustName');
    if (nameInput && currentUser) {
      nameInput.value = currentUser.name;
    }

    this.renderQRCode(passId, selectedWatches);
    modal.classList.add('active');
  },

  closeVipModal() {
    document.getElementById('vipPassModal')?.classList.remove('active');
  },

  renderQRCode(passId, watches) {
    const canvas = document.getElementById('vipQrCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = 160;
    canvas.height = 160;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 160, 160);
    ctx.fillStyle = '#071312';

    function drawFinder(x, y) {
      ctx.fillRect(x, y, 36, 36);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 6, y + 6, 24, 24);
      ctx.fillStyle = '#071312';
      ctx.fillRect(x + 12, y + 12, 12, 12);
    }
    drawFinder(10, 10);
    drawFinder(114, 10);
    drawFinder(10, 114);

    let hash = 0;
    for (let i = 0; i < passId.length; i++) hash = (hash << 5) - hash + passId.charCodeAt(i);
    
    for (let row = 0; row < 14; row++) {
      for (let col = 0; col < 14; col++) {
        const x = 50 + col * 4.5;
        const y = 50 + row * 4.5;
        if (((hash ^ (row * 31 + col * 17)) % 3) === 0) {
          ctx.fillRect(x, y, 3.5, 3.5);
        }
      }
    }
  },

  async sendWhatsAppSlip() {
    const items = this.getCartItems();
    const watches = window.MetroStorage.getWatches();
    const selectedWatches = items.map(item => watches.find(w => w.id === item.id)).filter(Boolean);
    const custName = document.getElementById('vipCustName')?.value.trim() || 'Guest Collector';
    const visitDate = document.getElementById('vipVisitDate')?.value || 'Tomorrow';
    const passCode = document.getElementById('vipPassCode')?.textContent || 'VIP-MT-000';
    const currentUser = window.AuthEngine ? window.AuthEngine.getCurrentUser() : null;

    let watchListText = selectedWatches.map((w, idx) => `${idx + 1}. *${w.name}* (Ref: ${w.id} | Size: ${w.dialSize} | ${w.price})`).join('%0A');

    const message = `*👑 VIP IN-STORE TRY-ON RESERVATION*%0A%0A` +
      `*Pass Code:* ${passCode}%0A` +
      `*Guest Name:* ${encodeURIComponent(custName)}%0A` +
      `*Preferred Visit Date:* ${encodeURIComponent(visitDate)}%0A` +
      `*Store Location:* Metro Times Boutique, Surat%0A%0A` +
      `*Timepieces for Velvet Tray:*%0A${watchListText}%0A%0A` +
      `_Please keep these models polished and ready on the display tray for my offline fitting._`;

    const resPayload = {
      passId: passCode,
      customerName: custName,
      phone: currentUser ? currentUser.phone : '',
      visitDate: visitDate,
      watches: selectedWatches.map(w => ({ id: w.id, name: w.name, price: w.price })),
      timestamp: new Date().toISOString()
    };

    if (window.MetroAPI) {
      await window.MetroAPI.createReservation(resPayload);
    }
    window.MetroStorage.saveReservation(resPayload);

    const waUrl = `https://wa.me/${WA_CONTACT}?text=${message}`;
    window.open(waUrl, '_blank');
    this.closeVipModal();
    window.showToast('VIP Store Pass saved to MongoDB & sent to WhatsApp!', 'green');
  }
};

// Interactive Wrist Sizer & Comparator
const WristSizer = {
  currentSize: 41,

  setSize(size) {
    this.currentSize = size;
    const dial = document.getElementById('sizerDialVisual');
    const label = document.getElementById('sizerDiameterText');
    const note = document.getElementById('sizerGuideText');

    document.querySelectorAll('.sizer-btn').forEach(btn => {
      if (parseInt(btn.getAttribute('data-size')) === size) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    if (dial && label) {
      const pixelSize = 130 + (size - 32) * 8;
      dial.style.width = pixelSize + 'px';
      dial.style.height = pixelSize + 'px';
      label.textContent = size + ' mm';

      if (size <= 34) {
        note.textContent = 'Petite & Classic Women\'s Dress Profile (Optimal for 5.0" - 6.0" wrists)';
      } else if (size <= 39) {
        note.textContent = 'Vintage Heritage & Midsize Unisex Elegance (Optimal for 6.0" - 6.8" wrists)';
      } else if (size <= 41) {
        note.textContent = 'Modern Golden Standard / Most Popular Men\'s Proportion (Optimal for 6.5" - 7.5" wrists)';
      } else if (size <= 43) {
        note.textContent = 'Bold Chronograph & High Presence Horizon (Optimal for 7.0" - 8.0" wrists)';
      } else {
        note.textContent = 'Oversized Tactical & Aviator Statement Case (Optimal for 7.5"+ wrists)';
      }
    }
  }
};

window.TrayEngine = TrayEngine;
window.WristSizer = WristSizer;

document.addEventListener('DOMContentLoaded', () => {
  TrayEngine.updateUI();
});
