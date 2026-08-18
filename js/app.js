/**
 * Metro Times - Main Application Engine
 * Handles Navigation, Header State, Global Modals, and Toast Notifications
 * Contact: +91 63543 10153
 */

const MAIN_WA = "916354310153";

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initStoreStatus();
  initQuickModals();
  HeroCarousel.init();
  initFeaturedWatches();
});

// Render Featured Watch Grid on Homepage
function initFeaturedWatches() {
  const grid = document.getElementById('homeFeaturedGrid');
  if (!grid) return;

  function render() {
    const watches = window.MetroStorage.getWatches();
    const featured = watches.filter(w => w.featured);

    grid.innerHTML = featured.map(w => `
      <div class="watch-card">
        <div class="watch-card-img-wrap" onclick="window.location.href='product.html?id=${w.id}'" style="cursor: pointer;">
          <span class="watch-tag">${w.tag || w.brand}</span>
          <img src="${w.image}" alt="${w.name}" class="watch-card-img" />
          <button class="btn-quick-spec" onclick="event.stopPropagation(); window.location.href='product.html?id=${w.id}'" title="View Full Multi-Photo Gallery & Specs">
            <i class="fas fa-eye"></i> View Details
          </button>
        </div>
        <div class="watch-card-body">
          <span class="watch-brand">${w.brand}</span>
          <h3 class="watch-name" onclick="window.location.href='product.html?id=${w.id}'" style="cursor: pointer;">${w.name}</h3>
          <p class="watch-movement"><i class="fas fa-cog text-gold"></i> ${w.movement}</p>
          <div class="watch-specs-pill">
            <span><i class="fas fa-ruler-combined"></i> ${w.dialSize}</span>
            <span><i class="fas fa-shield-alt"></i> ${w.waterResistance}</span>
            <span><i class="fas fa-truck-fast text-gold"></i> Porter Ready</span>
          </div>
          <div class="watch-card-footer">
            <div class="watch-price">${w.price}</div>
            <div class="watch-card-actions">
              <button class="btn-add-tray" title="Shortlist for In-Store Tray" onclick="TrayEngine.addItem('${w.id}', 1, 'tryon')">
                <i class="fas fa-gem"></i> Tray
              </button>
              <button class="btn-porter-delivery" style="padding: 8px 12px; font-size: 0.8rem;" title="Order for Same-Day Porter Delivery" onclick="TrayEngine.addItem('${w.id}', 1, 'delivery')">
                <i class="fas fa-shopping-bag"></i> Order
              </button>
            </div>
          </div>
        </div>
      </div>
    `).join('');
  }

  render();

  async function syncBackend() {
    if (window.MetroAPI) {
      try {
        const res = await window.MetroAPI.getWatches();
        if (res.ok && res.data && Array.isArray(res.data.watches)) {
          window.MetroStorage.saveWatches(res.data.watches);
          render();
        }
      } catch (e) {}
    }
  }

  syncBackend();
  window.addEventListener('metro_catalog_updated', render);
  window.addEventListener('storage', (e) => {
    if (e.key === 'metro_watches_catalog') render();
  });
}

// Hero Watch Carousel Controller
const HeroCarousel = {
  currentIndex: 0,
  timer: null,
  slides: [],
  dots: [],
  container: null,

  init() {
    this.container = document.querySelector('.hero-carousel-container');
    if (!this.container) return;

    this.slides = Array.from(document.querySelectorAll('.hero-carousel-slide'));
    this.dots = Array.from(document.querySelectorAll('.carousel-dot'));

    if (this.slides.length === 0) return;

    // Attach click handlers to arrows
    const prevBtn = this.container.querySelector('.carousel-nav-prev');
    const nextBtn = this.container.querySelector('.carousel-nav-next');
    if (prevBtn) prevBtn.addEventListener('click', () => this.prev());
    if (nextBtn) nextBtn.addEventListener('click', () => this.next());

    // Attach click handlers to dots
    this.dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => this.goTo(idx));
    });

    // Pause on hover
    this.container.addEventListener('mouseenter', () => this.stopAutoPlay());
    this.container.addEventListener('mouseleave', () => this.startAutoPlay());

    this.goTo(0);
    this.startAutoPlay();
  },

  goTo(index) {
    if (this.slides.length === 0) return;
    if (index < 0) index = this.slides.length - 1;
    if (index >= this.slides.length) index = 0;

    this.currentIndex = index;

    this.slides.forEach((slide, idx) => {
      if (idx === index) slide.classList.add('active');
      else slide.classList.remove('active');
    });

    this.dots.forEach((dot, idx) => {
      if (idx === index) dot.classList.add('active');
      else dot.classList.remove('active');
    });
  },

  next() {
    this.goTo(this.currentIndex + 1);
  },

  prev() {
    this.goTo(this.currentIndex - 1);
  },

  startAutoPlay() {
    this.stopAutoPlay();
    this.timer = setInterval(() => {
      this.next();
    }, 4500);
  },

  stopAutoPlay() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
};

window.HeroCarousel = HeroCarousel;

// Navbar scroll effects & mobile menu toggle
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const toggleBtn = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }
  });

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      const isOpen = navLinks.classList.contains('active');
      toggleBtn.innerHTML = isOpen ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        toggleBtn.innerHTML = '<i class="fas fa-bars"></i>';
      });
    });
  }
}

// Check live store open / close hours (Surat time: 10:00 AM - 9:30 PM)
function initStoreStatus() {
  const statusEl = document.getElementById('liveStoreStatus');
  if (!statusEl) return;

  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const currentDecimal = hours + minutes / 60;

  if (currentDecimal >= 10 && currentDecimal <= 21.5) {
    statusEl.innerHTML = '<span class="pulse-dot"></span> <strong>Boutique Open in Surat</strong> &bull; Porter Delivery & Walk-ins Active';
  } else {
    statusEl.innerHTML = '<span class="pulse-dot" style="background:#f59e0b;box-shadow:0 0 10px #f59e0b;"></span> <strong>Online Orders Open 24/7</strong> &bull; Showroom Opens 10:00 AM';
  }
}

// Quick View Watch Modal
function initQuickModals() {
  window.openQuickView = function(watchId) {
    const watches = window.MetroStorage.getWatches();
    const watch = watches.find(w => w.id === watchId);
    if (!watch) return;

    let modal = document.getElementById('quickViewModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'quickViewModal';
      modal.className = 'vip-modal-overlay';
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="vip-pass-card" style="max-width: 680px; text-align: left;">
        <button class="btn-close-drawer" style="position: absolute; top: 20px; right: 20px;" onclick="closeQuickView()">&times;</button>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; align-items: center;" class="quick-modal-grid">
          <div>
            <img src="${watch.image}" alt="${watch.name}" style="width: 100%; height: 300px; object-fit: cover; border-radius: var(--radius-lg); border: 1px solid var(--border-gold);" />
          </div>
          <div>
            <div style="display: flex; gap: 6px; margin-bottom: 8px;">
              <span class="watch-tag" style="position: static; display: inline-block;">${watch.brand}</span>
              <span class="porter-badge-pill" style="font-size: 0.7rem;"><i class="fas fa-bolt"></i> Porter Express</span>
            </div>
            <h3 class="font-serif" style="font-size: 1.35rem; margin-bottom: 8px;">${watch.name}</h3>
            <div class="watch-price" style="margin-bottom: 14px;">${watch.price} <span class="watch-price-note">All Taxes Included</span></div>
            <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 16px; line-height: 1.6;">${watch.description}</p>
            
            <div style="background: rgba(255,255,255,0.03); padding: 12px; border-radius: var(--radius-sm); border: 1px solid var(--border-glass); margin-bottom: 20px; font-size: 0.8rem; display: flex; flex-direction: column; gap: 6px;">
              <div><strong>Movement:</strong> ${watch.movement}</div>
              <div><strong>Dial Case Size:</strong> ${watch.dialSize} (Thickness: ${watch.caseThickness})</div>
              <div><strong>Crystal Glass:</strong> ${watch.glass}</div>
              <div><strong>Strap / Bracelet:</strong> ${watch.strap}</div>
              <div><strong>Water Resistance:</strong> ${watch.waterResistance}</div>
            </div>

            <div style="display: flex; gap: 10px; flex-wrap: wrap;">
              <button class="btn-porter-delivery" style="flex-grow: 1;" onclick="TrayEngine.addItem('${watch.id}', 1, 'delivery'); closeQuickView();">
                <i class="fas fa-truck-fast"></i> Order Online (Porter)
              </button>
              <button class="btn-add-tray" onclick="TrayEngine.addItem('${watch.id}', 1, 'tryon'); closeQuickView();">
                <i class="fas fa-gem"></i> In-Store Tray
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.add('active');
  };

  window.closeQuickView = function() {
    const modal = document.getElementById('quickViewModal');
    if (modal) modal.classList.remove('active');
  };
}

// Toast Notification System
window.showToast = function(message, type = 'gold') {
  let toastContainer = document.getElementById('toastContainer');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toastContainer';
    toastContainer.style.cssText = 'position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%); z-index: 9999; display: flex; flex-direction: column; gap: 10px; pointer-events: none;';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  const bgColor = type === 'green' ? '#10b981' : type === 'red' ? '#ef4444' : 'rgba(18, 20, 28, 0.95)';
  const borderColor = type === 'green' ? '#10b981' : type === 'red' ? '#ef4444' : '#d4af37';
  
  toast.style.cssText = `
    background: ${bgColor};
    color: #f8fafc;
    border: 1px solid ${borderColor};
    padding: 12px 24px;
    border-radius: 999px;
    font-size: 0.9rem;
    font-weight: 600;
    box-shadow: 0 10px 25px rgba(0,0,0,0.6);
    backdrop-filter: blur(10px);
    display: flex;
    align-items: center;
    gap: 10px;
    opacity: 0;
    transform: translateY(20px);
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  `;
  
  toast.innerHTML = `<i class="fas fa-check-circle" style="color: ${type === 'green' ? '#ffffff' : '#d4af37'};"></i> <span>${message}</span>`;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  }, 10);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px)';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
};
