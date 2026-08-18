/**
 * Metro Times - Admin Control Panel Engine
 * Integrated with Node.js & MongoDB Backend (Catalog CRUD, Porter Orders, Job Cards & Registered Users)
 * Contact: +91 63543 10153 / WhatsApp: 916354310153
 */

const ADMIN_WA = "916354310153";

const AdminApp = {
  activeTab: 'catalog',
  currentUploadedImage: null,
  uploadedImages: [],

  init() {
    this.checkAuth();
    this.initEventListeners();
  },

  checkAuth() {
    const isAuthed = sessionStorage.getItem('metro_admin_authed') === 'true';
    const loginWrap = document.getElementById('adminLoginWrap');
    const panelWrap = document.getElementById('adminPanelWrap');

    if (isAuthed) {
      if (loginWrap) loginWrap.style.display = 'none';
      if (panelWrap) panelWrap.style.display = 'grid';
      this.renderCatalogTable();
      this.renderJobCardsTable();
      this.renderOrdersTable();
      this.renderReservationsTable();
      this.renderUsersTable();
    } else {
      if (loginWrap) loginWrap.style.display = 'flex';
      if (panelWrap) panelWrap.style.display = 'none';
    }
  },

  async login() {
    const pin = document.getElementById('adminPinInput')?.value.trim();

    // Try MongoDB backend API
    if (window.MetroAPI) {
      const res = await window.MetroAPI.adminLogin(pin);
      if (res.ok && res.data && res.data.success) {
        sessionStorage.setItem('metro_admin_authed', 'true');
        window.MetroAPI.setToken(res.data.token, true);
        window.showToast('Staff authorization granted (MongoDB synced)', 'green');
        this.checkAuth();
        return;
      }
    }

    // Local PIN Fallback
    if (pin === '1234' || pin === 'admin123' || pin === localStorage.getItem('metro_admin_custom_pin')) {
      sessionStorage.setItem('metro_admin_authed', 'true');
      window.showToast('Welcome to Metro Times Boutique Control Center', 'green');
      this.checkAuth();
    } else {
      window.showToast('Invalid Admin Security PIN', 'red');
    }
  },

  logout() {
    sessionStorage.removeItem('metro_admin_authed');
    if (window.MetroAPI) window.MetroAPI.setToken(null, true);
    window.showToast('Logged out securely', 'gold');
    this.checkAuth();
  },

  switchTab(tabKey) {
    this.activeTab = tabKey;
    document.querySelectorAll('.admin-nav-item').forEach(el => {
      if (el.getAttribute('data-tab') === tabKey) el.classList.add('active');
      else el.classList.remove('active');
    });

    document.querySelectorAll('.admin-tab-content').forEach(el => {
      if (el.id === `tab-${tabKey}`) el.style.display = 'block';
      else el.style.display = 'none';
    });

    if (tabKey === 'users') this.renderUsersTable();
    if (tabKey === 'orders') this.renderOrdersTable();
    if (tabKey === 'jobs') this.renderJobCardsTable();
  },

  initEventListeners() {
    const dropzone = document.getElementById('photoDropzone');
    const fileInput = document.getElementById('photoFileInput');

    if (dropzone && fileInput) {
      dropzone.addEventListener('click', () => fileInput.click());

      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.style.borderColor = '#e2e8f0';
        dropzone.style.background = 'rgba(226, 232, 240, 0.12)';
      });

      dropzone.addEventListener('dragleave', () => {
        dropzone.style.borderColor = 'rgba(226, 232, 240, 0.35)';
        dropzone.style.background = 'rgba(226, 232, 240, 0.03)';
      });

      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          this.processImageFiles(Array.from(e.dataTransfer.files));
        }
      });

      fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length > 0) {
          this.processImageFiles(Array.from(e.target.files));
        }
      });
    }
  },

  processImageFiles(files) {
    const imageFiles = files.filter(f => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      window.showToast('Please select valid image files (PNG/JPG/WEBP)', 'red');
      return;
    }

    let processedCount = 0;
    imageFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxDim = 900;
          let width = img.width;
          let height = img.height;

          if (width > height && width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          this.uploadedImages.push(dataUrl);
          this.currentUploadedImage = this.uploadedImages[0];

          processedCount++;
          if (processedCount === imageFiles.length) {
            this.renderAdminPhotoThumbnails();
            window.showToast(`${imageFiles.length} photo(s) uploaded & compressed!`, 'green');
          }
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    });
  },

  addUrlPhoto() {
    const urlInput = document.getElementById('watchImageUrlInput');
    const url = urlInput?.value.trim();
    if (!url) {
      window.showToast('Please enter a valid image URL', 'gold');
      return;
    }
    this.uploadedImages.push(url);
    if (!this.currentUploadedImage) this.currentUploadedImage = url;
    urlInput.value = '';
    this.renderAdminPhotoThumbnails();
    window.showToast('Photo URL added to gallery', 'green');
  },

  removeAdminPhoto(index) {
    this.uploadedImages.splice(index, 1);
    if (this.uploadedImages.length > 0) {
      this.currentUploadedImage = this.uploadedImages[0];
    } else {
      this.currentUploadedImage = null;
    }
    this.renderAdminPhotoThumbnails();
  },

  setCoverPhoto(index) {
    if (index > 0 && index < this.uploadedImages.length) {
      const selected = this.uploadedImages.splice(index, 1)[0];
      this.uploadedImages.unshift(selected);
      this.currentUploadedImage = selected;
      this.renderAdminPhotoThumbnails();
      window.showToast('Cover photo updated', 'green');
    }
  },

  renderAdminPhotoThumbnails() {
    const preview = document.getElementById('uploadedPhotoPreview');
    const grid = document.getElementById('adminPhotoThumbnailsGrid');
    const countEl = document.getElementById('photoCountText');

    if (!preview || !grid) return;

    if (this.uploadedImages.length === 0) {
      preview.style.display = 'none';
      return;
    }

    preview.style.display = 'block';
    if (countEl) countEl.textContent = this.uploadedImages.length;

    grid.innerHTML = this.uploadedImages.map((imgUrl, idx) => `
      <div style="position: relative; width: 90px; height: 90px; border-radius: var(--radius-sm); border: 2px solid ${idx === 0 ? 'var(--gold-primary)' : 'var(--border-platinum)'}; overflow: hidden; background: #000;">
        <img src="${imgUrl}" alt="Photo ${idx + 1}" style="width: 100%; height: 100%; object-fit: cover;" />
        ${idx === 0 ? `
          <span style="position: absolute; bottom: 0; left: 0; right: 0; background: var(--gold-primary); color: #000; font-size: 0.62rem; font-weight: 800; text-align: center; padding: 2px 0;">COVER</span>
        ` : `
          <button type="button" onclick="AdminApp.setCoverPhoto(${idx})" title="Set as Cover Photo" style="position: absolute; bottom: 2px; left: 2px; background: rgba(7,19,18,0.85); color: #fff; border: 1px solid var(--border-platinum); font-size: 0.6rem; padding: 2px 4px; border-radius: 4px; cursor: pointer;">Set Cover</button>
        `}
        <button type="button" onclick="AdminApp.removeAdminPhoto(${idx})" title="Remove photo" style="position: absolute; top: 2px; right: 2px; background: rgba(239,68,68,0.9); color: #fff; border: none; border-radius: 50%; width: 20px; height: 20px; font-size: 0.7rem; cursor: pointer; display: flex; align-items: center; justify-content: center;">&times;</button>
      </div>
    `).join('');
  },

  clearAllPhotos() {
    this.uploadedImages = [];
    this.currentUploadedImage = null;
    this.renderAdminPhotoThumbnails();
    window.showToast('All photos cleared. Upload your new photos now.', 'gold');
  },

  async saveWatchFromForm() {
    const name = document.getElementById('watchNameInput')?.value.trim();
    const brand = document.getElementById('watchBrandSelect')?.value;
    const category = document.getElementById('watchCategorySelect')?.value;
    const price = document.getElementById('watchPriceInput')?.value.trim();
    const movement = document.getElementById('watchMovementInput')?.value.trim();
    const dialSize = document.getElementById('watchSizeInput')?.value.trim();
    const strap = document.getElementById('watchStrapInput')?.value.trim();
    const description = document.getElementById('watchDescInput')?.value.trim();
    const editId = document.getElementById('watchEditId')?.value;

    let imagesList = [...this.uploadedImages];
    const directUrl = document.getElementById('watchImageUrlInput')?.value.trim();
    if (directUrl && !imagesList.includes(directUrl)) {
      imagesList.push(directUrl);
    }

    if (!name || !price || !dialSize) {
      window.showToast('Please fill in Watch Name, Price, and Dial Size', 'gold');
      return;
    }

    if (imagesList.length === 0 && !editId) {
      imagesList = ['https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80'];
    }

    const rawPrice = parseInt(price.replace(/[^0-9]/g, '')) || 9999;
    const watchPayload = {
      name,
      brand,
      category,
      price: price.startsWith('₹') ? price : `₹ ${price}`,
      rawPrice,
      movement: movement || 'Japanese Precision Caliber',
      dialSize: dialSize.endsWith('mm') ? dialSize : `${dialSize}mm`,
      caseThickness: '11mm',
      glass: 'Sapphire Crystal Coated',
      strap: strap || 'Stainless Steel / IPG Plating',
      waterResistance: '50M (5 ATM)',
      tag: 'New Collection',
      description: description || 'High-precision craftsmanship designed for timeless elegance.',
      image: imagesList[0] || 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80',
      images: imagesList,
      inStock: true,
      featured: true
    };

    // Save to MongoDB backend API
    if (window.MetroAPI) {
      if (editId) {
        await window.MetroAPI.updateWatch(editId, watchPayload);
      } else {
        await window.MetroAPI.createWatch(watchPayload);
      }
    }

    // Update Local Storage
    const watches = window.MetroStorage.getWatches();
    if (editId) {
      const idx = watches.findIndex(w => w.id === editId);
      if (idx !== -1) {
        watches[idx] = {
          ...watches[idx],
          ...watchPayload,
          image: imagesList[0] || watches[idx].image,
          images: imagesList
        };
      }
      window.showToast('Timepiece details & photos updated in MongoDB!', 'green');
    } else {
      const newId = 'MT-' + Math.floor(100 + Math.random() * 900);
      watches.unshift({ id: newId, ...watchPayload });
      window.showToast(`Timepiece "${name}" published with ${imagesList.length} photo(s)!`, 'green');
    }

    window.MetroStorage.saveWatches(watches);
    this.resetWatchForm();
    this.renderCatalogTable();
    this.switchTab('catalog');
  },

  resetWatchForm() {
    document.getElementById('watchForm')?.reset();
    document.getElementById('watchEditId').value = '';
    this.currentUploadedImage = null;
    this.uploadedImages = [];
    const preview = document.getElementById('uploadedPhotoPreview');
    if (preview) preview.style.display = 'none';
    const submitBtn = document.getElementById('btnSaveWatch');
    if (submitBtn) submitBtn.innerHTML = '<i class="fas fa-plus"></i> Publish Watch to Boutique Showcase';
  },

  editWatch(id) {
    const watches = window.MetroStorage.getWatches();
    const w = watches.find(item => item.id === id);
    if (!w) return;

    document.getElementById('watchEditId').value = w.id;
    document.getElementById('watchNameInput').value = w.name;
    document.getElementById('watchBrandSelect').value = w.brand;
    document.getElementById('watchCategorySelect').value = w.category;
    document.getElementById('watchPriceInput').value = w.price;
    document.getElementById('watchMovementInput').value = w.movement || '';
    document.getElementById('watchSizeInput').value = w.dialSize || '';
    document.getElementById('watchStrapInput').value = w.strap || '';
    document.getElementById('watchDescInput').value = w.description || '';

    // Populate multiple images ensuring primary cover is at index 0
    let imgs = [];
    if (w.images && Array.isArray(w.images)) {
      imgs = [...w.images];
    }
    if (w.image && !imgs.includes(w.image)) {
      imgs.unshift(w.image);
    }
    this.uploadedImages = imgs;
    this.currentUploadedImage = this.uploadedImages[0] || null;
    this.renderAdminPhotoThumbnails();

    const submitBtn = document.getElementById('btnSaveWatch');
    if (submitBtn) submitBtn.innerHTML = '<i class="fas fa-save"></i> Save Changes to Timepiece';

    this.switchTab('add-watch');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.showToast(`Editing "${w.name}"`, 'gold');
  },

  async deleteWatch(id) {
    if (!confirm('Are you sure you want to remove this timepiece from the showcase?')) return;
    if (window.MetroAPI) {
      await window.MetroAPI.deleteWatch(id);
    }
    let watches = window.MetroStorage.getWatches().filter(w => w.id !== id);
    window.MetroStorage.saveWatches(watches);
    this.renderCatalogTable();
    window.showToast('Timepiece deleted from MongoDB catalog', 'red');
  },

  async toggleStock(id) {
    const watches = window.MetroStorage.getWatches();
    const w = watches.find(item => item.id === id);
    if (w) {
      w.inStock = !w.inStock;
      if (window.MetroAPI) {
        await window.MetroAPI.updateWatch(id, { inStock: w.inStock });
      }
      window.MetroStorage.saveWatches(watches);
      this.renderCatalogTable();
      window.showToast(`Stock status changed for ${w.name}`, 'gold');
    }
  },

  async renderCatalogTable() {
    const tbody = document.getElementById('adminCatalogTbody');
    if (!tbody) return;

    let watches = [];
    if (window.MetroAPI) {
      const res = await window.MetroAPI.getWatches();
      if (res.ok && res.data && res.data.watches) {
        watches = res.data.watches;
      }
    }
    if (watches.length === 0) {
      watches = window.MetroStorage.getWatches();
    }
    tbody.innerHTML = watches.map(w => {
      const photoCount = (w.images && Array.isArray(w.images)) ? w.images.length : 1;
      return `
        <tr>
          <td>
            <div style="position: relative; width: 50px; height: 50px;">
              <img src="${w.image}" alt="${w.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: var(--radius-sm); border: 1px solid var(--border-platinum);" />
              ${photoCount > 1 ? `<span style="position: absolute; bottom: -2px; right: -2px; background: #0066f5; color: #fff; font-size: 0.58rem; font-weight: 800; padding: 1px 4px; border-radius: 999px;">${photoCount}</span>` : ''}
            </div>
          </td>
          <td>
            <a href="product.html?id=${w.id}" target="_blank" style="color: #fff; text-decoration: none; font-weight: 700;">${w.name}</a>
            <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 2px;">
              Ref: ${w.id} | ${w.dialSize} &bull; <span style="color: #38bdf8;"><i class="fas fa-images"></i> ${photoCount} angle(s)</span>
            </div>
          </td>
          <td><span class="spec-badge">${w.brand}</span></td>
          <td><strong class="text-gold">${w.price}</strong></td>
          <td>
            <button class="filter-chip ${w.inStock ? 'active' : ''}" style="padding: 4px 10px; font-size: 0.75rem;" onclick="AdminApp.toggleStock('${w.id}')">
              ${w.inStock ? '🟢 In Stock' : '🔴 Reserved'}
            </button>
          </td>
          <td>
            <div style="display: flex; gap: 8px;">
              <a href="product.html?id=${w.id}" target="_blank" class="btn-quick-spec" title="View Customer Product Page">
                <i class="fas fa-external-link-alt"></i>
              </a>
              <button class="btn-quick-spec" title="Edit Timepiece & Gallery" onclick="AdminApp.editWatch('${w.id}')">
                <i class="fas fa-edit"></i>
              </button>
              <button class="btn-quick-spec" style="color: var(--accent-red);" title="Delete" onclick="AdminApp.deleteWatch('${w.id}')">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  // Service Job Cards CRUD
  async saveJobCardFromForm() {
    const custName = document.getElementById('jobCustName')?.value.trim();
    const phone = document.getElementById('jobPhone')?.value.trim();
    const watchModel = document.getElementById('jobWatchModel')?.value.trim();
    const serviceType = document.getElementById('jobServiceType')?.value.trim();
    const status = document.getElementById('jobStatusSelect')?.value;
    const notes = document.getElementById('jobNotes')?.value.trim();

    if (!custName || !phone || !watchModel) {
      window.showToast('Please fill in Customer Name, Phone, and Watch Model', 'gold');
      return;
    }

    const newId = 'MT-' + Math.floor(1000 + Math.random() * 9000);
    const now = new Date();
    const est = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const cardPayload = {
      id: newId,
      customerName: custName,
      phone: phone,
      watchModel: watchModel,
      serviceType: serviceType || 'General Movement Service & Calibration',
      dropDate: now.toISOString().split('T')[0],
      estimatedReady: est,
      status: status || 'received',
      statusNotes: notes || 'Watch logged into bench queue.',
      progressPct: status === 'ready' ? 100 : status === 'calibrating' ? 75 : status === 'in-progress' ? 40 : 15
    };

    if (window.MetroAPI) {
      await window.MetroAPI.createJobCard(cardPayload);
    }

    const jobCards = window.MetroStorage.getJobCards();
    jobCards.unshift(cardPayload);
    window.MetroStorage.saveJobCards(jobCards);

    document.getElementById('jobCardForm')?.reset();
    this.renderJobCardsTable();
    window.showToast(`Job Card #${newId} created in MongoDB!`, 'green');
  },

  async updateJobStatus(jobId, newStatus) {
    if (window.MetroAPI) {
      await window.MetroAPI.updateJobStatus(jobId, newStatus);
    }

    const jobCards = window.MetroStorage.getJobCards();
    const j = jobCards.find(card => card.id === jobId);
    if (j) {
      j.status = newStatus;
      j.progressPct = newStatus === 'ready' ? 100 : newStatus === 'calibrating' ? 75 : newStatus === 'in-progress' ? 40 : 15;
      if (newStatus === 'ready') {
        j.statusNotes = 'Repair & quality checks 100% completed. Ready for collection at Surat boutique!';
      }
      window.MetroStorage.saveJobCards(jobCards);
      this.renderJobCardsTable();
      window.showToast(`Job Card ${jobId} updated to ${newStatus.toUpperCase()}`, 'green');
    }
  },

  async renderJobCardsTable() {
    const tbody = document.getElementById('adminJobsTbody');
    if (!tbody) return;

    let jobs = [];
    if (window.MetroAPI) {
      const res = await window.MetroAPI.getJobCards();
      if (res.ok && res.data && res.data.jobCards) {
        jobs = res.data.jobCards;
      }
    }
    if (jobs.length === 0) {
      jobs = window.MetroStorage.getJobCards();
    }

    tbody.innerHTML = jobs.map(j => `
      <tr>
        <td><strong class="pass-id">${j.id}</strong></td>
        <td>
          <strong>${j.customerName}</strong>
          <div style="font-size: 0.75rem; color: var(--text-muted);">${j.phone}</div>
        </td>
        <td>
          <strong>${j.watchModel}</strong>
          <div style="font-size: 0.75rem; color: var(--text-secondary);">${j.serviceType}</div>
        </td>
        <td>
          <select style="background: #091a18; border: 1px solid var(--border-platinum); color: #f8fafc; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem;" onchange="AdminApp.updateJobStatus('${j.id}', this.value)">
            <option value="received" ${j.status === 'received' ? 'selected' : ''}>Received</option>
            <option value="in-progress" ${j.status === 'in-progress' ? 'selected' : ''}>In-Progress</option>
            <option value="calibrating" ${j.status === 'calibrating' ? 'selected' : ''}>Calibrating</option>
            <option value="ready" ${j.status === 'ready' ? 'selected' : ''}>Ready for Pickup</option>
          </select>
        </td>
        <td><span style="font-size: 0.8rem; color: var(--text-secondary);">${j.estimatedReady}</span></td>
      </tr>
    `).join('');
  },

  // Online Orders & Porter Fulfillment CRUD
  async updateOrderStatus(orderId, newStatus) {
    if (window.MetroAPI) {
      await window.MetroAPI.updateOrderStatus(orderId, newStatus);
    }

    const orders = window.MetroStorage.getOnlineOrders();
    const order = orders.find(o => o.orderId === orderId);
    if (order) {
      order.status = newStatus;
      window.MetroStorage.saveOnlineOrder(order);
      this.renderOrdersTable();
      window.showToast(`Order ${orderId} updated to ${newStatus.toUpperCase()} (MongoDB synced)`, 'green');
    }
  },

  async renderOrdersTable() {
    const tbody = document.getElementById('adminOrdersTbody');
    if (!tbody) return;

    let orders = [];
    if (window.MetroAPI) {
      const res = await window.MetroAPI.getOrders();
      if (res.ok && res.data && res.data.orders) {
        orders = res.data.orders;
      }
    }
    if (orders.length === 0) {
      orders = window.MetroStorage.getOnlineOrders();
    }

    if (orders.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding:30px;">No online delivery orders placed yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = orders.map(o => `
      <tr>
        <td>
          <strong class="text-gold">${o.orderId}</strong>
          <div style="font-size: 0.72rem; color: var(--text-muted);">${o.timestamp ? new Date(o.timestamp).toLocaleDateString() : 'Today'}</div>
        </td>
        <td>
          <strong>${o.customerName}</strong>
          <div style="font-size: 0.75rem; color: var(--text-muted);">${o.phone}</div>
          <div style="font-size: 0.72rem; color: var(--text-secondary);">${o.address}, ${o.city} (${o.pincode})</div>
        </td>
        <td>
          ${(o.items || []).map(i => `<span class="spec-badge">${i.name} x${i.qty}</span>`).join('<br/>')}
          <div style="font-weight:700; color:var(--gold-primary); margin-top:4px;">${o.totalAmount}</div>
        </td>
        <td>
          <span class="porter-badge-pill" style="font-size: 0.72rem;">
            <i class="fas fa-truck-fast"></i> Porter Express
          </span>
          <div style="font-size: 0.7rem; color: var(--text-muted); margin-top: 2px;">${o.porterTracking || 'Assigned'}</div>
        </td>
        <td>
          <select style="background: #091a18; border: 1px solid var(--border-platinum); color: #f8fafc; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem;" onchange="AdminApp.updateOrderStatus('${o.orderId}', this.value)">
            <option value="pending" ${o.status === 'pending' ? 'selected' : ''}>Pending Verification</option>
            <option value="packed" ${o.status === 'packed' ? 'selected' : ''}>Packed (Insured Box)</option>
            <option value="dispatched" ${o.status === 'dispatched' ? 'selected' : ''}>Porter Dispatched</option>
            <option value="delivered" ${o.status === 'delivered' ? 'selected' : ''}>Delivered</option>
          </select>
        </td>
        <td>
          <a href="https://wa.me/${o.phone ? (o.phone.startsWith('91') ? o.phone : '91' + o.phone) : ADMIN_WA}?text=Hello%20${encodeURIComponent(o.customerName)},%20update%20on%20your%20Metro%20Times%20Order%20${o.orderId}:%20Status%20is%20${(o.status || 'PENDING').toUpperCase()}!" target="_blank" class="btn-whatsapp" style="padding: 4px 10px; font-size: 0.75rem;">
            <i class="fab fa-whatsapp"></i> Update Client
          </a>
        </td>
      </tr>
    `).join('');
  },

  async renderReservationsTable() {
    const tbody = document.getElementById('adminReservationsTbody');
    if (!tbody) return;

    let resList = [];
    if (window.MetroAPI) {
      const res = await window.MetroAPI.getReservations();
      if (res.ok && res.data && res.data.reservations) {
        resList = res.data.reservations;
      }
    }
    if (resList.length === 0) {
      resList = window.MetroStorage.getReservations();
    }

    if (resList.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-muted); padding:30px;">No in-store tray reservations recorded yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = resList.map(r => `
      <tr>
        <td><span class="pass-id">${r.passId}</span></td>
        <td><strong>${r.customerName}</strong></td>
        <td><span class="text-gold">${r.visitDate}</span></td>
        <td>${(r.watches || []).map(w => `<span class="spec-badge">${w.name}</span>`).join(' ') || r.interest || 'Consultation'}</td>
        <td>
          <a href="https://wa.me/${ADMIN_WA}?text=Hello%20${encodeURIComponent(r.customerName)},%20confirming%20your%20Metro%20Times%20Velvet%20Tray%20VIP%20visit%20for%20Pass%20${r.passId}!" target="_blank" class="btn-whatsapp" style="padding: 4px 10px; font-size: 0.75rem;">
            <i class="fab fa-whatsapp"></i> Reply
          </a>
        </td>
      </tr>
    `).join('');
  },

  // Registered Customer Accounts from MongoDB
  async renderUsersTable() {
    const tbody = document.getElementById('adminUsersTbody');
    if (!tbody) return;

    let users = [];
    if (window.MetroAPI) {
      const res = await window.MetroAPI.getUsers();
      if (res.ok && res.data && res.data.users) {
        users = res.data.users;
      }
    }
    if (users.length === 0 && window.AuthEngine) {
      users = window.AuthEngine.getUsers();
    }

    if (users.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--text-muted); padding:30px;">No registered accounts yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = users.map(u => `
      <tr>
        <td>
          <strong>${u.name}</strong>
          <div style="font-size:0.75rem; color:var(--text-muted);">${u.id || 'Customer'}</div>
        </td>
        <td>+91 ${u.phone}</td>
        <td>${u.email || '<span style="color:var(--text-muted);">N/A</span>'}</td>
        <td><span class="spec-badge">${u.joinDate || '2026'}</span></td>
      </tr>
    `).join('');
  }
};

window.AdminApp = AdminApp;

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('adminPanelWrap') || document.getElementById('adminLoginWrap')) {
    AdminApp.init();
  }
});
