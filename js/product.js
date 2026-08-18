/**
 * Metro Times - Dedicated Product Detail Engine
 * Manages Multi-Photo Gallery, Live Database Sync & Responsive Horology Showcase
 */

const ProductPage = {
  currentWatch: null,
  activePhotoIndex: 0,

  async init() {
    // 1. Initial immediate render from local cache
    this.loadProductFromStorage();

    // 2. Fetch fresh real-time data from MongoDB REST API
    await this.syncFromBackend();

    // 3. Listen for cross-tab or local catalog updates
    window.addEventListener('storage', (e) => {
      if (e.key === 'metro_watches_catalog') {
        this.loadProductFromStorage();
      }
    });

    window.addEventListener('metro_catalog_updated', () => {
      this.loadProductFromStorage();
    });
  },

  getWatchIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id') || 'CW-101';
  },

  normalizeWatchImages(watch) {
    if (!watch) return;
    
    // Handle stringified JSON arrays if any
    if (typeof watch.images === 'string') {
      try {
        watch.images = JSON.parse(watch.images);
      } catch(e) {
        watch.images = [watch.images];
      }
    }

    if (!Array.isArray(watch.images)) {
      watch.images = [];
    }

    // Filter out invalid/empty entries
    watch.images = watch.images.filter(img => typeof img === 'string' && img.trim().length > 0);

    // If watch.image exists and is not present in watch.images, place it at index 0!
    if (watch.image && typeof watch.image === 'string' && watch.image.trim().length > 0) {
      if (!watch.images.includes(watch.image)) {
        watch.images.unshift(watch.image);
      }
    }

    // Fallback if images array is empty
    if (watch.images.length === 0 && watch.image) {
      watch.images = [watch.image];
    }

    if (watch.images.length > 0) {
      watch.image = watch.images[0];
    }
  },

  loadProductFromStorage() {
    const watchId = this.getWatchIdFromUrl();
    const watches = window.MetroStorage.getWatches();
    let watch = watches.find(w => w.id === watchId);

    if (!watch) {
      // Case-insensitive fallback check
      watch = watches.find(w => String(w.id).toLowerCase() === String(watchId).toLowerCase()) ||
              watches.find(w => w.name && w.name.toLowerCase().includes('imperial diamond')) ||
              watches[0] ||
              window.INITIAL_WATCHES[0];
    }

    this.currentWatch = watch;
    this.normalizeWatchImages(this.currentWatch);
    this.activePhotoIndex = 0;

    this.updateBreadcrumbs();
    this.renderShowcase();
    this.renderSpecsTable();
    this.initSizerDefault();
    this.renderRelatedWatches();
  },

  async syncFromBackend() {
    const watchId = this.getWatchIdFromUrl();

    if (window.MetroAPI) {
      try {
        // Fetch specific watch or whole catalog from MongoDB
        const res = await window.MetroAPI.getWatches();
        if (res.ok && res.data && Array.isArray(res.data.watches)) {
          const backendWatches = res.data.watches;
          window.MetroStorage.saveWatches(backendWatches);

          let updatedWatch = backendWatches.find(w => w.id === watchId) ||
                             backendWatches.find(w => String(w.id).toLowerCase() === String(watchId).toLowerCase());

          if (updatedWatch) {
            this.currentWatch = updatedWatch;
            this.normalizeWatchImages(this.currentWatch);
            this.renderShowcase();
            this.renderSpecsTable();
          }
        }
      } catch (err) {
        console.warn('MongoDB API sync fallback to local storage:', err);
      }
    }
  },

  updateBreadcrumbs() {
    const w = this.currentWatch;
    if (!w) return;
    const brandEl = document.getElementById('breadcrumbBrand');
    const nameEl = document.getElementById('breadcrumbName');
    if (brandEl) brandEl.textContent = w.brand;
    if (nameEl) nameEl.textContent = w.name;
    document.title = `${w.name} — Metro Times Since 1995`;
  },

  renderShowcase() {
    const container = document.getElementById('productDetailContainer');
    if (!container || !this.currentWatch) return;

    const w = this.currentWatch;
    this.normalizeWatchImages(w);
    const photos = w.images;
    const activePhoto = photos[this.activePhotoIndex] || photos[0] || w.image;

    container.innerHTML = `
      <div class="product-detail-grid">
        
        <!-- LEFT COLUMN: MULTI-PHOTO GALLERY -->
        <div class="product-gallery-column">
          <div class="product-main-viewer-card">
            <span class="watch-tag" style="top: 16px; left: 16px;">${w.tag || w.brand}</span>
            <span class="photo-counter-badge" id="photoCounterBadge">Photo ${this.activePhotoIndex + 1} of ${photos.length}</span>
            
            <img src="${activePhoto}" alt="${w.name}" id="productMainImg" class="product-main-img" />
            
            ${photos.length > 1 ? `
              <button class="gallery-nav-arrow gallery-nav-prev" onclick="ProductPage.prevPhoto()" title="Previous Photo">
                <i class="fas fa-chevron-left"></i>
              </button>
              <button class="gallery-nav-arrow gallery-nav-next" onclick="ProductPage.nextPhoto()" title="Next Photo">
                <i class="fas fa-chevron-right"></i>
              </button>
            ` : ''}
          </div>

          <!-- Thumbnail Gallery Strip (Multi-angle photos) -->
          ${photos.length > 1 ? `
            <div class="product-thumb-strip">
              ${photos.map((imgUrl, idx) => `
                <div class="product-thumb-item ${idx === this.activePhotoIndex ? 'active' : ''}" onclick="ProductPage.setPhoto(${idx})" data-index="${idx}">
                  <img src="${imgUrl}" alt="${w.name} Angle ${idx + 1}" />
                </div>
              `).join('')}
            </div>
          ` : ''}

          <!-- Trust & Authenticity Badges -->
          <div class="product-trust-card">
            <div class="trust-grid">
              <div class="trust-item">
                <i class="fas fa-shield-alt text-gold"></i>
                <div>
                  <strong>1-Year Metro Warranty</strong>
                  <p>Comprehensive store guarantee</p>
                </div>
              </div>
              <div class="trust-item">
                <i class="fas fa-truck-fast" style="color: #38bdf8;"></i>
                <div>
                  <strong>Porter Express Dispatch</strong>
                  <p>Same-day doorstep delivery in Surat</p>
                </div>
              </div>
              <div class="trust-item">
                <i class="fas fa-box-open text-platinum"></i>
                <div>
                  <strong>Insured Luxury Box</strong>
                  <p>Tamper-evident presentation pack</p>
                </div>
              </div>
              <div class="trust-item">
                <i class="fas fa-ruler-horizontal text-gold"></i>
                <div>
                  <strong>Free Link Adjustment</strong>
                  <p>Custom sized at Surat showroom</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT COLUMN: PRODUCT SPECIFICATIONS & ACTIONS -->
        <div class="product-info-column">
          <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px; flex-wrap: wrap;">
            <span class="spec-badge" style="font-size: 0.8rem; font-weight: 700; color: var(--gold-light);">${w.brand}</span>
            <span class="spec-badge" style="font-size: 0.8rem;">Ref: ${w.id}</span>
            <span class="porter-badge-pill" style="font-size: 0.76rem;"><i class="fas fa-bolt"></i> Same-Day Surat Delivery</span>
          </div>

          <h1 class="font-serif product-title">${w.name}</h1>

          <div class="product-price-box">
            <div class="product-price-main">${w.price}</div>
            <div class="product-price-sub">
              <span><i class="fas fa-check-circle" style="color: var(--accent-green);"></i> All Taxes & Custom Duties Included</span>
              <span>&bull; Free Insured Delivery via Porter</span>
            </div>
          </div>

          <p class="product-desc-text">
            ${w.description || 'Precision crafted timekeeping engineered with Japanese movement caliber, scratch-resistant sapphire crystal shield, and hand-finished solid steel links.'}
          </p>

          <!-- Key Metrics Grid -->
          <div class="product-metrics-grid">
            <div class="metric-cell">
              <span class="metric-label"><i class="fas fa-cog text-gold"></i> Caliber Movement</span>
              <strong class="metric-val">${w.movement}</strong>
            </div>
            <div class="metric-cell">
              <span class="metric-label"><i class="fas fa-ruler-combined text-platinum"></i> Case Diameter</span>
              <strong class="metric-val">${w.dialSize}</strong>
            </div>
            <div class="metric-cell">
              <span class="metric-label"><i class="fas fa-shield text-gold"></i> Crystal Shield</span>
              <strong class="metric-val">${w.glass || 'Sapphire Crystal'}</strong>
            </div>
            <div class="metric-cell">
              <span class="metric-label"><i class="fas fa-tint" style="color: #38bdf8;"></i> Water Resistance</span>
              <strong class="metric-val">${w.waterResistance || '50M (5 ATM)'}</strong>
            </div>
          </div>

          <!-- Dual Mode Shopping Action Card -->
          <div class="product-action-card">
            <h4 class="font-serif" style="font-size: 1.1rem; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
              <i class="fas fa-shopping-bag text-gold"></i> Choose How to Experience This Timepiece
            </h4>

            <div style="display: flex; flex-direction: column; gap: 12px;">
              <button class="btn-porter-delivery" style="width: 100%; justify-content: center; font-size: 1rem; padding: 14px;" onclick="TrayEngine.addItem('${w.id}', 1, 'delivery')">
                <i class="fas fa-truck-fast"></i> Order Online &bull; Same-Day Porter Delivery
              </button>

              <button class="btn-add-tray" style="width: 100%; justify-content: center; font-size: 0.92rem; padding: 12px;" onclick="TrayEngine.addItem('${w.id}', 1, 'tryon')">
                <i class="fas fa-gem"></i> Add to In-Store Velvet Tray (Surat Boutique Pass)
              </button>

              <a href="https://wa.me/916354310153?text=Hello%20Metro%20Times,%20I%20am%20interested%20in%20*${encodeURIComponent(w.name)}*%20(Ref:%20${w.id},%20Price:%20${encodeURIComponent(w.price)}).%20Please%20share%20availability%20and%20live%20photos." target="_blank" class="btn-whatsapp" style="width: 100%; justify-content: center; font-size: 0.92rem; padding: 12px;">
                <i class="fab fa-whatsapp"></i> Chat with Master Horologist on WhatsApp
              </a>
            </div>
          </div>

        </div>

      </div>
    `;
  },

  setPhoto(index) {
    if (!this.currentWatch) return;
    const photos = this.currentWatch.images;
    if (index < 0) index = photos.length - 1;
    if (index >= photos.length) index = 0;

    this.activePhotoIndex = index;

    const mainImg = document.getElementById('productMainImg');
    const badge = document.getElementById('photoCounterBadge');

    if (mainImg) {
      mainImg.style.opacity = '0';
      setTimeout(() => {
        mainImg.src = photos[index];
        mainImg.style.opacity = '1';
      }, 150);
    }

    if (badge) {
      badge.textContent = `Photo ${index + 1} of ${photos.length}`;
    }

    document.querySelectorAll('.product-thumb-item').forEach((item, idx) => {
      if (idx === index) item.classList.add('active');
      else item.classList.remove('active');
    });
  },

  nextPhoto() {
    this.setPhoto(this.activePhotoIndex + 1);
  },

  prevPhoto() {
    this.setPhoto(this.activePhotoIndex - 1);
  },

  renderSpecsTable() {
    const tableWrap = document.getElementById('productSpecsTableWrap');
    if (!tableWrap || !this.currentWatch) return;

    const w = this.currentWatch;

    tableWrap.innerHTML = `
      <table class="specs-table-detail">
        <tbody>
          <tr>
            <td><strong>Brand / Manufacture</strong></td>
            <td>${w.brand}</td>
          </tr>
          <tr>
            <td><strong>Model Series & Reference</strong></td>
            <td>${w.name} (Ref: ${w.id})</td>
          </tr>
          <tr>
            <td><strong>Caliber & Movement</strong></td>
            <td>${w.movement}</td>
          </tr>
          <tr>
            <td><strong>Case Diameter</strong></td>
            <td>${w.dialSize} (Lug-to-Lug Proportional Balance)</td>
          </tr>
          <tr>
            <td><strong>Case Thickness</strong></td>
            <td>${w.caseThickness || '11.5mm'}</td>
          </tr>
          <tr>
            <td><strong>Crystal Shield</strong></td>
            <td>${w.glass || 'Synthetic Sapphire Crystal Anti-Scratch Coated'}</td>
          </tr>
          <tr>
            <td><strong>Strap / Bracelet</strong></td>
            <td>${w.strap || 'Solid 316L Stainless Steel / IPG Ion Gold'}</td>
          </tr>
          <tr>
            <td><strong>Water Resistance Rating</strong></td>
            <td>${w.waterResistance || '50M (5 ATM Water Resistant)'}</td>
          </tr>
          <tr>
            <td><strong>Dial Features</strong></td>
            <td>${w.tag || 'Hand-Applied Indices & Guilloché Pattern'}</td>
          </tr>
          <tr>
            <td><strong>Packaging & Presentation</strong></td>
            <td>Official Metro Times Velvet Collector Box with Warranty Certificate</td>
          </tr>
          <tr>
            <td><strong>Delivery Logistics</strong></td>
            <td>Porter Express Same-Day Delivery across Surat / Insured Pan-India</td>
          </tr>
        </tbody>
      </table>
    `;
  },

  initSizerDefault() {
    if (!this.currentWatch) return;
    const rawSize = parseInt(this.currentWatch.dialSize) || 41;
    if (window.WristSizer) {
      setTimeout(() => {
        window.WristSizer.setSize(rawSize);
      }, 200);
    }
  },

  renderRelatedWatches() {
    const grid = document.getElementById('relatedWatchesGrid');
    if (!grid || !this.currentWatch) return;

    const watches = window.MetroStorage.getWatches();
    const related = watches.filter(item => item.id !== this.currentWatch.id).slice(0, 3);

    grid.innerHTML = related.map(w => `
      <div class="watch-card">
        <div class="watch-card-media" onclick="window.location.href='product.html?id=${w.id}'" style="cursor: pointer;">
          <img src="${w.image}" alt="${w.name}" class="watch-card-img" />
          <span class="watch-tag">${w.tag || w.brand}</span>
          <span class="watch-brand-tag">${w.brand}</span>
        </div>
        <div class="watch-card-body">
          <h3 class="watch-name" onclick="window.location.href='product.html?id=${w.id}'" style="cursor: pointer;">${w.name}</h3>
          <div class="watch-specs-row">
            <span class="spec-badge"><i class="fas fa-ruler-combined"></i> ${w.dialSize}</span>
            <span class="spec-badge"><i class="fas fa-cog"></i> ${w.category}</span>
          </div>
          <div class="watch-card-price-row">
            <div>
              <div class="watch-price">${w.price}</div>
              <span class="watch-price-note">Porter Ready</span>
            </div>
          </div>
          <div class="card-actions">
            <button class="btn-buy-online" onclick="TrayEngine.addItem('${w.id}', 1, 'delivery')">
              <i class="fas fa-truck-fast"></i> Order
            </button>
            <button class="btn-add-tray" onclick="TrayEngine.addItem('${w.id}', 1, 'tryon')">
              <i class="fas fa-gem"></i> Tray
            </button>
            <button class="btn-quick-spec" onclick="window.location.href='product.html?id=${w.id}'" title="View Full Specs & Multi-Photos">
              <i class="fas fa-eye"></i>
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }
};

window.ProductPage = ProductPage;

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('productDetailContainer')) {
    ProductPage.init();
  }
});
