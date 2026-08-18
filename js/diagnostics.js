/**
 * Metro Times - Horology Clinic & Repair Diagnostics Engine
 * Contact: +91 63543 10153 / WhatsApp: 916354310153
 */

const DIAG_WA = "916354310153";

const DiagnosticsEngine = {
  selectedSymptoms: [],

  toggleSymptom(cardEl, symptomKey) {
    if (this.selectedSymptoms.includes(symptomKey)) {
      this.selectedSymptoms = this.selectedSymptoms.filter(s => s !== symptomKey);
      cardEl.classList.remove('selected');
    } else {
      this.selectedSymptoms.push(symptomKey);
      cardEl.classList.add('selected');
    }
    this.calculateDiagnosis();
  },

  calculateDiagnosis() {
    const resultBox = document.getElementById('diagResultBox');
    if (!resultBox) return;

    if (this.selectedSymptoms.length === 0) {
      resultBox.innerHTML = `
        <div style="text-align: center; width: 100%; color: var(--text-muted); padding: 10px 0;">
          <i class="fas fa-hand-pointer text-gold" style="font-size: 1.5rem; margin-bottom: 8px;"></i>
          <p>Select one or more symptoms above to see your bench assessment, turnaround time, and repair procedure.</p>
        </div>
      `;
      return;
    }

    let estimatedTurnaround = "15 - 30 Mins Walk-In";
    let costRange = "₹ 250 - ₹ 450";
    let serviceAction = "Swiss Battery Replacement & Pressure Seal Test";
    let isExpress = true;

    if (this.selectedSymptoms.includes('water') || this.selectedSymptoms.includes('overhaul') || this.selectedSymptoms.includes('timing')) {
      estimatedTurnaround = "3 - 5 Working Days";
      costRange = "₹ 1,500 - ₹ 2,800";
      serviceAction = "Complete Movement De-gunking, Ultrasonic Chemical Bath, Swiss Moebius Lubrication & Timing Calibration";
      isExpress = false;
    } else if (this.selectedSymptoms.includes('glass') || this.selectedSymptoms.includes('polish')) {
      estimatedTurnaround = "24 - 48 Hours";
      costRange = "₹ 650 - ₹ 1,400";
      serviceAction = "Sapphire/Mineral Crystal Custom Bevel Cutting & Laser Spot Case Polishing";
      isExpress = false;
    } else if (this.selectedSymptoms.includes('strap')) {
      estimatedTurnaround = "10 - 15 Minutes";
      costRange = "Complimentary Adjustment / Straps ₹ 400+";
      serviceAction = "Ultrasonic Link Sizing / Handcrafted Italian Leather Replacement";
      isExpress = true;
    }

    const symptomsListText = this.selectedSymptoms.join(', ');

    resultBox.innerHTML = `
      <div>
        <span class="section-tag" style="margin-bottom: 8px; font-size: 0.75rem;">
          ${isExpress ? '⚡ Express Walk-In Service' : '🔬 Master Horology Bench Service'}
        </span>
        <h3 class="font-serif" style="font-size: 1.25rem; margin-bottom: 6px; color: var(--gold-light);">${serviceAction}</h3>
        <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 12px;">
          <strong>Diagnosed Symptoms:</strong> ${this.selectedSymptoms.length} issue(s) detected. Genuine parts & pressure vacuum testing included.
        </p>
        <div style="display: flex; gap: 20px; font-size: 0.85rem;">
          <div><span style="color: var(--text-muted);">Est. Turnaround:</span> <strong style="color: var(--text-primary);">${estimatedTurnaround}</strong></div>
          <div><span style="color: var(--text-muted);">Est. Investment:</span> <strong style="color: var(--gold-primary);">${costRange}</strong></div>
        </div>
      </div>
      <div>
        <a href="https://wa.me/${DIAG_WA}?text=Hello%20Metro%20Times%20Horology%20Bench,%20I%20used%20your%20website%20Diagnostic%20tool%20for%20my%20watch.%20Symptoms:%20${encodeURIComponent(symptomsListText)}.%20Est.%20Procedure:%20${encodeURIComponent(serviceAction)}.%20When%20can%20I%20drop%20it%20off%20at%20your%20Surat%20workshop?" 
           target="_blank" class="btn-whatsapp">
          <i class="fab fa-whatsapp"></i> Book Bench Slot
        </a>
      </div>
    `;
  },

  // Job Card Status Lookup
  trackJobCard() {
    const input = document.getElementById('jobCardInput')?.value.trim().toUpperCase();
    const resultContainer = document.getElementById('jobCardResultContainer');
    if (!input || !resultContainer) return;

    const jobCards = window.MetroStorage.getJobCards();
    const match = jobCards.find(j => j.id === input || j.phone === input);

    if (!match) {
      resultContainer.innerHTML = `
        <div style="background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); padding: 20px; border-radius: var(--radius-md); text-align: center;">
          <i class="fas fa-exclamation-circle" style="color: #ef4444; font-size: 1.5rem; margin-bottom: 8px;"></i>
          <h4 style="color: #f87171; margin-bottom: 4px;">Job Card Not Found</h4>
          <p style="font-size: 0.85rem; color: var(--text-secondary);">
            No active service ticket found for "<strong>${input}</strong>". Try entering your Token (e.g. <code>MT-1042</code>) or registered phone number.
          </p>
        </div>
      `;
      resultContainer.style.display = 'block';
      return;
    }

    const steps = [
      { key: 'received', label: 'Received & Logged', desc: 'Case inspection & serial recorded' },
      { key: 'in-progress', label: 'Under Diagnostic / Repair', desc: 'Disassembly & parts replaced' },
      { key: 'calibrating', label: 'Timing & Pressure QC', desc: '48h Timegrapher rate monitor' },
      { key: 'ready', label: 'Ready for Collection', desc: 'Polished & ready at Surat store' }
    ];

    const currentIdx = steps.findIndex(s => s.key === match.status);

    const stepsHTML = steps.map((s, idx) => {
      let stateClass = '';
      if (idx < currentIdx) stateClass = 'completed';
      else if (idx === currentIdx) stateClass = 'active';
      return `
        <div class="timeline-step ${stateClass}">
          <div class="step-circle">${idx < currentIdx ? '<i class="fas fa-check"></i>' : (idx + 1)}</div>
          <div style="font-weight: 600; font-size: 0.85rem; margin-bottom: 2px;">${s.label}</div>
          <div style="font-size: 0.72rem; color: var(--text-muted);">${s.desc}</div>
        </div>
      `;
    }).join('');

    resultContainer.innerHTML = `
      <div class="job-card-result">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px; margin-bottom: 20px; border-bottom: 1px solid var(--border-glass); padding-bottom: 16px;">
          <div>
            <span class="pass-id">${match.id}</span>
            <h3 class="font-serif" style="font-size: 1.3rem; margin-top: 4px;">${match.watchModel}</h3>
            <p style="font-size: 0.85rem; color: var(--text-secondary);">${match.serviceType}</p>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 0.75rem; color: var(--text-muted);">Client: ${match.customerName}</div>
            <div style="font-size: 0.8rem; color: var(--gold-light); font-weight: 600;">Est. Ready: ${match.estimatedReady}</div>
            <span class="watch-tag" style="position: static; display: inline-block; margin-top: 6px; background: ${match.status === 'ready' ? '#10b981' : '#d4af37'}; color: #0a0b0e;">
              ${match.status.toUpperCase()}
            </span>
          </div>
        </div>

        <div class="timeline-tracker">
          ${stepsHTML}
        </div>

        <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border-subtle); padding: 14px 18px; border-radius: var(--radius-md); font-size: 0.85rem;">
          <strong style="color: var(--gold-primary);"><i class="fas fa-clipboard-check"></i> Master Horologist Notes:</strong>
          <span style="color: var(--text-secondary); margin-left: 6px;">${match.statusNotes}</span>
        </div>

        ${match.status === 'ready' ? `
          <div style="margin-top: 16px; text-align: center;">
            <a href="https://maps.app.goo.gl/R1JGJWJaqTsx593r5" target="_blank" class="btn-primary">
              <i class="fas fa-map-marker-alt"></i> Navigate to Store for Pickup
            </a>
          </div>
        ` : ''}
      </div>
    `;

    resultContainer.style.display = 'block';
  }
};

window.DiagnosticsEngine = DiagnosticsEngine;
