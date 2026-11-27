/* ============================================================
   Reed Group Physical Security Assessment Platform — v5
   Phase-based zone-walk methodology
   ============================================================ */

const AssessmentApp = {
  state: {
    currentStep: 'setup',
    siteInfo: {},
    programMaturity: 1,
    selectedPhases: [],
    currentPhaseIndex: 0,
    currentItemIndex: 0,
    findings: {},
    evidenceLog: [],
    tailgatingLog: [],
    startedAt: null
  },

  STORAGE_KEY: 'isz_assessment_v5',

  phases: [
    {
      id: 'phase0',
      num: 0,
      name: 'Desk Review',
      scored: false,
      weight: 0,
      description: 'Pre-visit document review and scope confirmation.',
      items: [
        { id: '0.1', name: 'Sampling scope and methodology safeguards confirmed', category: 'Scope' },
        { id: '0.2', name: 'Maturity pre-screen with site contact', category: 'Scope' },
        { id: '0.3', name: 'Floor plans, site maps, camera maps, access configs requested and reviewed', category: 'Documents' },
        { id: '0.4', name: 'Incident history and prior assessments reviewed', category: 'Documents' },
        { id: '0.5', name: 'Critical areas pre-identified for Phase 5', category: 'Scope' },
        { id: '0.6', name: 'Jurisdiction check (data protection, CCTV, photo consent)', category: 'Compliance' },
        { id: '0.7', name: 'Weighting method confirmed identical across sites', category: 'Scope' },
        { id: '0.8', name: 'Protected assets named by site contact', category: 'Scope', tag: 'v5' },
        { id: '0.9', name: 'Confidentiality and IP agreement templates requested', category: 'Documents', tag: 'v5' }
      ],
      statusOptions: ['Complete', 'Pending', 'None exists', 'N/A']
    },
    {
      id: 'phase1',
      num: 1,
      name: 'Perimeter Walk',
      scored: true,
      weight: 20,
      description: 'Daylight pass of the property line, dark zones and blind spots.',
      items: [
        { id: '1.1', name: 'Fence / wall condition', category: 'Physical Barriers', guide: { low: 'No barrier or barrier failed', mid: 'Partial, gaps or damage', high: 'Intact, maintained, fit for risk' } },
        { id: '1.2', name: 'Climbable features near the barrier', category: 'Physical Barriers / CPTED', guide: { low: 'Multiple assist points unmitigated', mid: 'Some addressed, some remain', high: 'All identified and mitigated' } },
        { id: '1.3', name: 'Natural barriers and topography', category: 'Physical Barriers / CPTED', guide: { low: 'Terrain aids approach, no mitigation', mid: 'Some natural defense, inconsistent', high: 'Terrain leveraged effectively' } },
        { id: '1.4', name: 'Vehicle gates', category: 'Site Hardening', guide: { low: 'Open or no gate', mid: 'Gate exists, inconsistent use', high: 'Controlled, monitored, enforced' } },
        { id: '1.5', name: 'Vehicle barriers and standoff', category: 'Site Hardening', guide: { low: 'No vehicle standoff measures', mid: 'Partial barriers or inadequate setback', high: 'Engineered standoff, rated barriers' } },
        { id: '1.6', name: 'Parking areas', category: 'Site Hardening / CPTED', guide: { low: 'Uncontrolled, no separation', mid: 'Some controls, poorly enforced', high: 'Zoned, monitored, well-lit' } },
        { id: '1.7', name: 'Sightlines and landscaping', category: 'CPTED', guide: { low: 'Major concealment, no maintenance', mid: 'Mixed, some trimming needed', high: 'Clear sightlines, CPTED applied' } },
        { id: '1.8', name: 'Perimeter lighting', category: 'Security Lighting', guide: { low: 'Dark zones, no coverage', mid: 'Partial, gaps or failed fixtures', high: 'Uniform, overlapping, maintained' } },
        { id: '1.9', name: 'Perimeter camera coverage', category: 'Video Surveillance', guide: { low: 'No cameras or non-functional', mid: 'Partial coverage, blind spots', high: 'Full perimeter coverage, functional' } },
        { id: '1.10', name: 'Signage', category: 'Deterrence / Legal', guide: { low: 'No security signage', mid: 'Some signs, incomplete', high: 'Compliant signage at all points' } },
        { id: '1.11', name: 'Exterior roof access and utility points', category: 'Physical Barriers / Resilience', guide: { low: 'Accessible, unsecured', mid: 'Some secured, others not', high: 'All locked, alarmed, monitored' } },
        { id: '1.12', name: 'Adjacent property and external risk', category: 'Risk Identification', guide: { low: 'Unassessed or high-risk adjacency', mid: 'Known risks, partial mitigation', high: 'Assessed, mitigated, monitored' } }
      ]
    },
    {
      id: 'phase2',
      num: 2,
      name: 'Entry Points',
      scored: true,
      weight: 20,
      description: 'Main entrance outward to every door, visitor and vendor flow.',
      items: [
        { id: '2.1', name: 'Main entrance access control', category: 'Access Control', guide: { low: 'No control or defeated', mid: 'Control exists, bypassed regularly', high: 'Enforced, monitored, logged' } },
        { id: '2.2', name: 'Visitor sign-in and ID check', category: 'Visitor Management', guide: { low: 'No process', mid: 'Sign-in exists, inconsistent', high: 'ID verified, logged, badge issued' } },
        { id: '2.3', name: 'Visitor badges and escort', category: 'Visitor Management', guide: { low: 'No badges, no escort', mid: 'Badges issued, escort inconsistent', high: 'Badges worn, escorted at all times' } },
        { id: '2.4', name: 'Contractor and vendor access', category: 'Visitor Management', guide: { low: 'Uncontrolled', mid: 'Some vetting, inconsistent', high: 'Pre-approved, escorted, logged' } },
        { id: '2.5', name: 'Tailgating / piggybacking', category: 'Access Control / Human Factors', guide: { low: 'Routine, unchallenged', mid: 'Some awareness, rarely challenged', high: 'Actively prevented and challenged' } },
        { id: '2.6', name: 'Door propping', category: 'Access Control', guide: { low: 'Common, tolerated', mid: 'Occurs, sometimes addressed', high: 'Monitored, alarmed, enforced' } },
        { id: '2.7', name: 'Door hardware and alarms', category: 'Access Control / Intrusion Detection', guide: { low: 'Failed or absent hardware', mid: 'Functional, some gaps', high: 'All doors secured, alarmed, maintained' } },
        { id: '2.8', name: 'Loading dock and receiving', category: 'Access Control', guide: { low: 'Uncontrolled access', mid: 'Some controls, inconsistent', high: 'Controlled, monitored, procedures followed' } },
        { id: '2.9', name: 'Mail and package handling', category: 'Access Control / Screening', guide: { low: 'No screening', mid: 'Basic screening, no procedures', high: 'Screening protocol, trained staff' } },
        { id: '2.10', name: 'Override and master credentials', category: 'Access Control / Insider Risk', guide: { low: 'Unknown holders, no audit', mid: 'List exists, rarely reviewed', high: 'Controlled, audited, minimized' } },
        { id: '2.11', name: 'Badge display compliance', category: 'Access Control / Human Factors', guide: { low: 'Not required or ignored', mid: 'Policy exists, low compliance', high: 'Enforced, visible, challenged if absent' } },
        { id: '2.12', name: 'Sensitive work exposed to visitors', category: 'Visitor Mgmt / Information Protection', tag: 'v5', guide: { low: 'Sensitive work visible to all visitors', mid: 'Some shielding, inconsistent', high: 'Sensitive areas screened from visitors' } },
        { id: '2.13', name: 'Outbound material checks', category: 'Access Control / Screening', tag: 'v5', guide: { low: 'No outbound checks', mid: 'Spot checks only', high: 'Systematic outbound screening' } }
      ]
    },
    {
      id: 'phase3',
      num: 3,
      name: 'Security Operations',
      scored: true,
      weight: 20,
      description: 'Who runs security, cameras, alarms, records, offboarding.',
      items: [
        { id: '3.1', name: 'Security responsibility', category: 'Security Personnel / Governance', guide: { low: 'No one owns security', mid: 'Informal or part-time', high: 'Dedicated role, clear authority' } },
        { id: '3.2', name: 'Written procedures / post orders', category: 'Policies & Procedures', guide: { low: 'None', mid: 'Exist but outdated or incomplete', high: 'Current, trained, followed' } },
        { id: '3.3', name: 'Patrols or walk-through rounds', category: 'Security Personnel', guide: { low: 'No patrols', mid: 'Informal or inconsistent', high: 'Scheduled, documented, varied' } },
        { id: '3.4', name: 'Camera monitoring', category: 'Video Surveillance', guide: { low: 'No live monitoring', mid: 'Part-time or reactive only', high: 'Active monitoring, documented' } },
        { id: '3.5', name: 'Footage retrieval test', category: 'Video Surveillance', guide: { low: 'Cannot retrieve', mid: 'Retrievable but slow or partial', high: 'Quick retrieval, good quality' } },
        { id: '3.6', name: 'Camera condition', category: 'Video Surveillance', guide: { low: 'Many offline or failed', mid: 'Most working, some issues', high: 'All functional, maintained' } },
        { id: '3.7', name: 'Alarm monitoring and response', category: 'Intrusion Detection', guide: { low: 'No alarm system or unmonitored', mid: 'Monitored, slow or unclear response', high: 'Monitored, tested, rapid response' } },
        { id: '3.8', name: 'Alarm testing and false alarms', category: 'Intrusion Detection', guide: { low: 'Never tested, high false alarm rate', mid: 'Occasional testing', high: 'Regular testing, false alarms managed' } },
        { id: '3.9', name: 'Backup power and failover', category: 'Resilience', guide: { low: 'No backup power for security', mid: 'Partial backup, untested', high: 'Full backup, tested, maintained' } },
        { id: '3.10', name: 'Incident reporting and records', category: 'Policies & Procedures', guide: { low: 'No reporting system', mid: 'Informal or incomplete records', high: 'Formal system, analyzed, retained' } },
        { id: '3.11', name: 'System clocks aligned', category: 'Video Surveillance / Investigations', tag: 'v5', guide: { low: 'Clocks not synchronized', mid: 'Some aligned, others drift', high: 'All synced, NTP or equivalent' } },
        { id: '3.12', name: 'Separation and access removal', category: 'Access Control / Insider Risk', tag: 'v5', guide: { low: 'No process or days delayed', mid: 'Process exists, inconsistent timing', high: 'Same-day removal, verified' } }
      ]
    },
    {
      id: 'phase4',
      num: 4,
      name: 'Interior Circulation',
      scored: true,
      weight: 20,
      description: 'Escorted room-to-room loop.',
      items: [
        { id: '4.1', name: 'Interior lighting', category: 'Security Lighting', guide: { low: 'Dark areas, no emergency lighting', mid: 'Generally lit, some gaps', high: 'Well-lit, emergency backup' } },
        { id: '4.2', name: 'Key control', category: 'Key & Lock Control', guide: { low: 'No key management', mid: 'Some tracking, gaps', high: 'Full inventory, audited, restricted' } },
        { id: '4.3', name: 'Clean desk and locked screens', category: 'Information Protection', guide: { low: 'Sensitive material exposed, screens unlocked', mid: 'Policy exists, low compliance', high: 'Enforced, observed compliance' } },
        { id: '4.4', name: 'Staff challenge strangers', category: 'Human Factors', guide: { low: 'No challenge culture', mid: 'Occasional, inconsistent', high: 'Routine, supported by management' } },
        { id: '4.5', name: 'Employee awareness spot-check', category: 'Human Factors', guide: { low: 'No awareness program', mid: 'Training exists, rarely reinforced', high: 'Regular training, tested, reinforced' } },
        { id: '4.6', name: 'Emergency egress', category: 'Life Safety', guide: { low: 'Blocked or unmarked exits', mid: 'Marked, some obstructions', high: 'Clear, lit, tested, compliant' } },
        { id: '4.7', name: 'Lockdown / shelter-in-place', category: 'Workplace Violence Preparedness', guide: { low: 'No plan', mid: 'Plan exists, untested', high: 'Plan tested, staff trained' } },
        { id: '4.8', name: 'Emergency notification', category: 'Emergency Communication', guide: { low: 'No notification system', mid: 'System exists, untested or partial', high: 'Multi-channel, tested, rapid' } },
        { id: '4.9', name: 'Mechanical and utility rooms', category: 'Physical Barriers', guide: { low: 'Unlocked, unmonitored', mid: 'Locked, no access tracking', high: 'Locked, access logged, inspected' } },
        { id: '4.10', name: 'Printing and document disposal', category: 'Information Protection', tag: 'v5', guide: { low: 'No disposal program', mid: 'Shred bins exist, inconsistent use', high: 'Secure disposal, enforced, audited' } }
      ]
    },
    {
      id: 'phase5',
      num: 5,
      name: 'Restricted / High-Criticality Zones',
      scored: true,
      weight: 20,
      description: 'High-criticality areas, visited last.',
      items: [
        { id: '5.1', name: 'Critical areas identified', category: 'Risk Identification', guide: { low: 'Not identified', mid: 'Partially identified', high: 'All identified, documented, risk-ranked' } },
        { id: '5.2', name: 'Layered access into zones', category: 'Layered / Concentric Design', guide: { low: 'Single layer or no control', mid: 'Some layering, gaps', high: 'Multi-layer, enforced, monitored' } },
        { id: '5.3', name: 'Separation from general areas', category: 'Layered / Concentric Design', guide: { low: 'No separation', mid: 'Physical separation, weak controls', high: 'Full separation, controlled access' } },
        { id: '5.4', name: 'Environmental controls', category: 'Environmental Controls', guide: { low: 'No environmental protection', mid: 'Basic controls, unmonitored', high: 'Full controls, monitored, alarmed' } },
        { id: '5.5', name: 'Access list vs. need', category: 'Access Control / Insider Risk', guide: { low: 'No access list or everyone has access', mid: 'List exists, over-provisioned', high: 'Need-based, regularly reviewed' } },
        { id: '5.6', name: 'Access records and review', category: 'Access Control / Insider Risk', guide: { low: 'No records', mid: 'Records exist, not reviewed', high: 'Logged, reviewed, anomalies investigated' } },
        { id: '5.7', name: 'Visual concealment of sensitive rooms', category: 'Information Protection / Layered Design', tag: 'v5', guide: { low: 'Interior visible from common areas', mid: 'Partial screening', high: 'Fully concealed from outside' } },
        { id: '5.8', name: 'Prototype and sample custody', category: 'Asset Control', tag: 'v5', guide: { low: 'No tracking or custody chain', mid: 'Basic tracking, gaps', high: 'Full chain of custody, audited' } },
        { id: '5.9', name: 'Scrap and rejected prototypes', category: 'Asset Control', tag: 'v5', guide: { low: 'No disposal controls', mid: 'Some procedures, inconsistent', high: 'Secure disposal, witnessed, documented' } },
        { id: '5.10', name: 'Phones and cameras in sensitive rooms', category: 'Information Protection', tag: 'v5', guide: { low: 'No restrictions', mid: 'Policy exists, not enforced', high: 'Enforced prohibition, signage, compliance' } }
      ]
    },
    {
      id: 'phase6',
      num: 6,
      name: 'Close-Out',
      scored: false,
      weight: 0,
      description: 'Evidence reconciliation before leaving site.',
      items: [
        { id: '6.1', name: 'Observed controls cross-checked against pre-audit documents', category: 'Reconciliation' },
        { id: '6.2', name: 'Every N/O reviewed: verified now or follow-up requested', category: 'Reconciliation' },
        { id: '6.3', name: 'Every critical finding has a note and evidence reference', category: 'Reconciliation' },
        { id: '6.4', name: 'Final evidence artifacts collected', category: 'Reconciliation' },
        { id: '6.5', name: 'Outstanding document requests confirmed with site contact', category: 'Reconciliation' },
        { id: '6.6', name: 'Close-out briefing with escort or point of contact', category: 'Reconciliation' }
      ],
      statusOptions: ['Complete', 'Pending', 'N/A']
    },
    {
      id: 'phase7',
      num: 7,
      name: 'Night Pass',
      scored: true,
      weight: 0,
      supplemental: true,
      description: 'Optional return for what daylight could not verify. Reported separately.',
      items: [
        { id: '7.1', name: 'Lighting at flagged dark zones', category: 'Security Lighting', guide: { low: 'Dark zones confirmed at night', mid: 'Some addressed, others remain', high: 'All flagged zones adequately lit' } },
        { id: '7.2', name: 'Camera low-light performance', category: 'Video Surveillance', guide: { low: 'Cameras fail in low light', mid: 'Some functional, others poor', high: 'All cameras perform in low light' } },
        { id: '7.3', name: 'After-hours door status', category: 'Access Control', guide: { low: 'Doors found unsecured', mid: 'Most secure, some propped', high: 'All doors secure after hours' } },
        { id: '7.4', name: 'After-hours presence and access behavior', category: 'Security Personnel', guide: { low: 'No after-hours security presence', mid: 'Some presence, inconsistent', high: 'Active presence, access controlled' } },
        { id: '7.5', name: 'Behavioral differences after hours', category: 'Human Factors', guide: { low: 'Major security lapses observed', mid: 'Some relaxation of standards', high: 'Standards maintained after hours' } }
      ]
    }
  ],

  esc(str) {
    if (!str) return '';
    const d = document.createElement('div');
    d.textContent = String(str);
    return d.innerHTML;
  },

  save() {
    try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state)); } catch (e) { /* silent */ }
  },

  load() {
    try {
      const d = localStorage.getItem(this.STORAGE_KEY);
      if (d) {
        const parsed = JSON.parse(d);
        Object.assign(this.state, parsed);
        return true;
      }
    } catch (e) { /* silent */ }
    return false;
  },

  clearSaved() {
    try { localStorage.removeItem(this.STORAGE_KEY); } catch (e) { /* silent */ }
  },

  start() {
    this.state = {
      currentStep: 'setup',
      siteInfo: {},
      programMaturity: 1,
      selectedPhases: [],
      currentPhaseIndex: 0,
      currentItemIndex: 0,
      findings: {},
      evidenceLog: [],
      tailgatingLog: [],
      startedAt: new Date().toISOString()
    };
    this.save();
    document.getElementById('assessment-landing').style.display = 'none';
    document.getElementById('assessment-wizard').style.display = 'block';
    this.render();
    window.scrollTo(0, 0);
  },

  loadSaved() {
    if (this.load()) {
      document.getElementById('assessment-landing').style.display = 'none';
      document.getElementById('assessment-wizard').style.display = 'block';
      this.render();
      window.scrollTo(0, 0);
    } else {
      alert('No saved assessment found. Start a new one.');
    }
  },

  showLanding() {
    document.getElementById('assessment-wizard').style.display = 'none';
    document.getElementById('assessment-landing').style.display = '';
    window.scrollTo(0, 0);
  },

  render() {
    const el = document.getElementById('wizard-content');
    if (!el) return;
    const steps = { setup: 'renderSetup', phases: 'renderPhaseSelect', assess: 'renderAssessment', review: 'renderReview', report: 'renderReport' };
    const fn = steps[this.state.currentStep];
    if (fn) el.innerHTML = this[fn]();
    this.updateProgressBar();
  },

  updateProgressBar() {
    const steps = ['setup', 'phases', 'assess', 'review', 'report'];
    const idx = steps.indexOf(this.state.currentStep);
    document.querySelectorAll('.assess-progress-step').forEach((el, i) => {
      el.classList.toggle('completed', i < idx);
      el.classList.toggle('active', i === idx);
    });
  },

  renderSetup() {
    const info = this.state.siteInfo;
    return `
      <div class="assess-wizard-section">
        <h2>Site Information</h2>
        <p style="margin-bottom:24px;">Enter the facility details for this assessment.</p>
        <div class="assess-form-grid">
          <div class="assess-field">
            <label>Client / Organization *</label>
            <input type="text" id="f-client" value="${this.esc(info.client || '')}" placeholder="James Tunkey Inc.">
          </div>
          <div class="assess-field">
            <label>Facility Name *</label>
            <input type="text" id="f-facility" value="${this.esc(info.facility || '')}" placeholder="Colorado Campus">
          </div>
          <div class="assess-field">
            <label>Facility Address</label>
            <input type="text" id="f-address" value="${this.esc(info.address || '')}" placeholder="1234 Industrial Pkwy, Denver, CO">
          </div>
          <div class="assess-field">
            <label>Site Contact</label>
            <input type="text" id="f-contact" value="${this.esc(info.contact || '')}" placeholder="Name and title">
          </div>
          <div class="assess-field">
            <label>Assessor *</label>
            <input type="text" id="f-assessor" value="${this.esc(info.assessor || '')}" placeholder="Timothy E. Reed, CPP">
          </div>
          <div class="assess-field">
            <label>Assessment Date *</label>
            <input type="date" id="f-date" value="${info.date || new Date().toISOString().split('T')[0]}">
          </div>
          <div class="assess-field" style="grid-column:1/-1;">
            <label>Program Maturity</label>
            <select id="f-maturity">
              <option value="1" ${this.state.programMaturity === 1 ? 'selected' : ''}>1 — None / Ad hoc</option>
              <option value="2" ${this.state.programMaturity === 2 ? 'selected' : ''}>2 — Developing</option>
              <option value="3" ${this.state.programMaturity === 3 ? 'selected' : ''}>3 — Defined</option>
              <option value="4" ${this.state.programMaturity === 4 ? 'selected' : ''}>4 — Mature</option>
            </select>
            <span class="assess-field-hint">Context only. Does not change scores.</span>
          </div>
          <div class="assess-field" style="grid-column:1/-1;">
            <label>Scope Notes</label>
            <textarea id="f-scope" rows="3" placeholder="Areas excluded, PPE requirements, special conditions...">${this.esc(info.scope || '')}</textarea>
          </div>
        </div>
        <div class="assess-wizard-actions">
          <button class="btn btn-secondary" onclick="AssessmentApp.showLanding()">Cancel</button>
          <button class="btn btn-primary" onclick="AssessmentApp.saveSetup()">Continue to Phase Selection</button>
        </div>
      </div>
    `;
  },

  saveSetup() {
    const client = document.getElementById('f-client').value.trim();
    const facility = document.getElementById('f-facility').value.trim();
    const assessor = document.getElementById('f-assessor').value.trim();
    const date = document.getElementById('f-date').value;
    if (!client || !facility || !assessor || !date) {
      alert('Please fill in all required fields (marked with *).');
      return;
    }
    this.state.siteInfo = {
      client,
      facility,
      address: document.getElementById('f-address').value.trim(),
      contact: document.getElementById('f-contact').value.trim(),
      assessor,
      date,
      scope: document.getElementById('f-scope').value.trim()
    };
    this.state.programMaturity = parseInt(document.getElementById('f-maturity').value, 10);
    this.state.currentStep = 'phases';
    this.save();
    this.render();
    window.scrollTo(0, 0);
  },

  renderPhaseSelect() {
    const sel = this.state.selectedPhases;
    return `
      <div class="assess-wizard-section">
        <h2>Select Assessment Phases</h2>
        <p style="margin-bottom:8px;">Choose which phases to include. Core phases (1-5) are scored at 20% each. Phase 0 and 6 are status-only. Phase 7 is supplemental and excluded from the overall score.</p>
        <div class="assess-phase-grid">
          ${this.phases.map(p => {
            const checked = sel.includes(p.id) ? 'checked' : '';
            const badge = p.scored ? (p.supplemental ? '<span class="assess-badge assess-badge-supplemental">Supplemental</span>' : `<span class="assess-badge assess-badge-scored">${p.weight}%</span>`) : '<span class="assess-badge assess-badge-status">Status only</span>';
            return `
              <label class="assess-phase-card ${checked ? 'selected' : ''}">
                <input type="checkbox" value="${p.id}" ${checked} onchange="AssessmentApp.togglePhase('${p.id}', this.checked, this.closest('.assess-phase-card'))">
                <div class="assess-phase-card-header">
                  <strong>Phase ${p.num}: ${p.name}</strong>
                  ${badge}
                </div>
                <p>${p.description}</p>
                <span class="assess-item-count">${p.items.length} items</span>
              </label>
            `;
          }).join('')}
        </div>
        <div style="margin-top:16px;">
          <button class="btn btn-outline" onclick="AssessmentApp.selectAllPhases()">Select All</button>
          <button class="btn btn-outline" onclick="AssessmentApp.selectCorePhases()" style="margin-left:8px;">Core Only (1-5)</button>
        </div>
        <div class="assess-wizard-actions">
          <button class="btn btn-secondary" onclick="AssessmentApp.goToStep('setup')">Back</button>
          <button class="btn btn-primary" onclick="AssessmentApp.savePhaseSelect()">Begin Assessment</button>
        </div>
      </div>
    `;
  },

  togglePhase(id, checked, card) {
    if (checked && !this.state.selectedPhases.includes(id)) {
      this.state.selectedPhases.push(id);
    } else if (!checked) {
      this.state.selectedPhases = this.state.selectedPhases.filter(p => p !== id);
    }
    if (card) card.classList.toggle('selected', checked);
    this.save();
  },

  selectAllPhases() {
    this.state.selectedPhases = this.phases.map(p => p.id);
    this.save();
    this.render();
  },

  selectCorePhases() {
    this.state.selectedPhases = this.phases.filter(p => p.scored && !p.supplemental).map(p => p.id);
    this.save();
    this.render();
  },

  savePhaseSelect() {
    if (this.state.selectedPhases.length === 0) {
      alert('Select at least one phase.');
      return;
    }
    this.state.currentStep = 'assess';
    this.state.currentPhaseIndex = 0;
    this.state.currentItemIndex = 0;
    this.save();
    this.render();
    window.scrollTo(0, 0);
  },

  getSelectedPhases() {
    return this.state.selectedPhases.map(id => this.phases.find(p => p.id === id)).filter(Boolean);
  },

  renderAssessment() {
    const selectedPhases = this.getSelectedPhases();
    if (selectedPhases.length === 0) return '<p>No phases selected.</p>';
    const phase = selectedPhases[this.state.currentPhaseIndex];
    if (!phase) { this.state.currentStep = 'review'; this.save(); this.render(); return ''; }
    const item = phase.items[this.state.currentItemIndex];
    if (!item) return '<p>No items in this phase.</p>';

    const finding = this.getFinding(phase.id, item.id);
    const isScored = phase.scored;
    const isStatus = !isScored;
    const statusOpts = phase.statusOptions || ['Complete', 'Pending', 'None exists', 'N/A'];

    let totalItems = 0;
    let completedItems = 0;
    selectedPhases.forEach(ph => {
      ph.items.forEach(it => {
        totalItems++;
        const f = this.getFinding(ph.id, it.id);
        if (isStatus && f.status) completedItems++;
        else if (!isStatus && f.score !== null && f.score !== undefined && f.score !== '') completedItems++;
      });
    });

    const globalIdx = this.getGlobalItemIndex();
    const progressPct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

    let scoringHtml = '';
    if (isScored) {
      const scoreVal = finding.score !== null && finding.score !== undefined ? finding.score : '';
      scoringHtml = `
        <div class="assess-scoring-section">
          <h4>Score</h4>
          <div class="assess-score-buttons">
            ${[0,1,2,3,4].map(s => `
              <button class="assess-score-btn ${scoreVal === s ? 'active score-' + s : ''}" onclick="AssessmentApp.setScore(${s})" title="${this.getScoreLabel(s)}">
                <span class="assess-score-num">${s}</span>
                <span class="assess-score-label">${this.getScoreLabel(s)}</span>
              </button>
            `).join('')}
            <button class="assess-score-btn assess-score-na ${scoreVal === 'NA' ? 'active' : ''}" onclick="AssessmentApp.setScore('NA')">
              <span class="assess-score-num">N/A</span>
              <span class="assess-score-label">Not applicable</span>
            </button>
            <button class="assess-score-btn assess-score-no ${scoreVal === 'NO' ? 'active' : ''}" onclick="AssessmentApp.setScore('NO')">
              <span class="assess-score-num">N/O</span>
              <span class="assess-score-label">Not observed</span>
            </button>
          </div>
          ${item.guide ? `
            <div class="assess-scoring-guide">
              <div class="assess-guide-row"><span class="assess-guide-label score-low">0-1</span> <span>${this.esc(item.guide.low)}</span></div>
              <div class="assess-guide-row"><span class="assess-guide-label score-mid">2</span> <span>${this.esc(item.guide.mid)}</span></div>
              <div class="assess-guide-row"><span class="assess-guide-label score-high">3-4</span> <span>${this.esc(item.guide.high)}</span></div>
            </div>
          ` : ''}
          ${(scoreVal === 0 || scoreVal === 1) ? '<div class="assess-critical-flag">Critical finding. Caps final rating at Elevated.</div>' : ''}
        </div>
      `;
    } else {
      scoringHtml = `
        <div class="assess-scoring-section">
          <h4>Status</h4>
          <div class="assess-status-buttons">
            ${statusOpts.map(s => `
              <button class="assess-status-btn ${finding.status === s ? 'active' : ''}" onclick="AssessmentApp.setStatus('${s}')">${s}</button>
            `).join('')}
          </div>
          ${finding.status === 'None exists' ? '<div class="assess-critical-flag">This is a finding, not a gap in the assessor\'s work.</div>' : ''}
        </div>
      `;
    }

    return `
      <div class="assess-wizard-section">
        <div class="assess-assess-header">
          <div class="assess-phase-indicator">
            <span class="assess-phase-label">Phase ${phase.num}: ${phase.name}</span>
            ${phase.supplemental ? '<span class="assess-badge assess-badge-supplemental">Supplemental</span>' : ''}
            ${item.tag ? `<span class="assess-badge assess-badge-new">${item.tag}</span>` : ''}
          </div>
          <div class="assess-item-nav-info">
            Item ${this.state.currentItemIndex + 1} of ${phase.items.length}
            <span class="assess-progress-text">${progressPct}% complete (${completedItems}/${totalItems})</span>
          </div>
        </div>

        <div class="assess-progress-mini">
          <div class="assess-progress-mini-fill" style="width:${progressPct}%"></div>
        </div>

        <div class="assess-phase-pills">
          ${selectedPhases.map((ph, i) => `
            <button class="assess-pill ${i === this.state.currentPhaseIndex ? 'active' : ''}" onclick="AssessmentApp.jumpToPhase(${i})">${ph.num}. ${ph.name}</button>
          `).join('')}
        </div>

        <div class="assess-item-card">
          <div class="assess-item-header">
            <span class="assess-item-id">${item.id}</span>
            <h3>${this.esc(item.name)}</h3>
            <span class="assess-item-category">${this.esc(item.category)}</span>
          </div>

          ${scoringHtml}

          <div class="assess-field" style="margin-top:20px;">
            <label>Observation / Notes</label>
            <textarea id="f-notes" rows="3" placeholder="What did you observe? Be specific.">${this.esc(finding.notes || '')}</textarea>
          </div>

          <div class="assess-field">
            <label>Evidence Reference</label>
            <input type="text" id="f-evidence" value="${this.esc(finding.evidenceRef || '')}" placeholder="E-001, E-002...">
          </div>

          <div class="assess-field">
            <label>Priority</label>
            <select id="f-priority">
              <option value="" ${!finding.priority ? 'selected' : ''}>Not set</option>
              <option value="Foundation" ${finding.priority === 'Foundation' ? 'selected' : ''}>Foundation</option>
              <option value="Discipline" ${finding.priority === 'Discipline' ? 'selected' : ''}>Discipline</option>
              <option value="Scale" ${finding.priority === 'Scale' ? 'selected' : ''}>Scale</option>
            </select>
            <span class="assess-field-hint">PDPF remediation sequencing: Foundation first, then Discipline, then Scale.</span>
          </div>

          <div class="assess-field">
            <label>Recommendation</label>
            <textarea id="f-rec" rows="2" placeholder="Recommended action...">${this.esc(finding.recommendation || '')}</textarea>
          </div>
        </div>

        <div class="assess-wizard-actions">
          <button class="btn btn-secondary" onclick="AssessmentApp.prevItem()">Previous</button>
          <button class="btn btn-outline" onclick="AssessmentApp.openEvidenceLog()">Evidence Log</button>
          <button class="btn btn-outline" onclick="AssessmentApp.openTailgatingLog()">Tailgating Log</button>
          <button class="btn btn-outline" onclick="AssessmentApp.skipToReview()">Skip to Review</button>
          <button class="btn btn-primary" onclick="AssessmentApp.nextItem()">Next</button>
        </div>
      </div>
    `;
  },

  getScoreLabel(s) {
    const labels = { 0: 'Absent / non-functional', 1: 'Present, major gaps', 2: 'Partial, inconsistent', 3: 'Functioning, minor gaps', 4: 'Fully effective, verified' };
    return labels[s] || '';
  },

  getFinding(phaseId, itemId) {
    if (!this.state.findings[phaseId]) this.state.findings[phaseId] = {};
    if (!this.state.findings[phaseId][itemId]) {
      this.state.findings[phaseId][itemId] = { score: null, status: '', notes: '', evidenceRef: '', priority: '', recommendation: '' };
    }
    return this.state.findings[phaseId][itemId];
  },

  saveCurrentItem() {
    const selectedPhases = this.getSelectedPhases();
    const phase = selectedPhases[this.state.currentPhaseIndex];
    if (!phase) return;
    const item = phase.items[this.state.currentItemIndex];
    if (!item) return;
    const finding = this.getFinding(phase.id, item.id);
    const notesEl = document.getElementById('f-notes');
    const evidenceEl = document.getElementById('f-evidence');
    const priorityEl = document.getElementById('f-priority');
    const recEl = document.getElementById('f-rec');
    if (notesEl) finding.notes = notesEl.value;
    if (evidenceEl) finding.evidenceRef = evidenceEl.value;
    if (priorityEl) finding.priority = priorityEl.value;
    if (recEl) finding.recommendation = recEl.value;
    this.save();
  },

  setScore(val) {
    const selectedPhases = this.getSelectedPhases();
    const phase = selectedPhases[this.state.currentPhaseIndex];
    const item = phase.items[this.state.currentItemIndex];
    const finding = this.getFinding(phase.id, item.id);
    finding.score = val;
    this.save();
    document.querySelectorAll('.assess-score-btn').forEach(btn => btn.classList.remove('active', 'score-0', 'score-1', 'score-2', 'score-3', 'score-4'));
    const btns = document.querySelectorAll('.assess-score-btn');
    btns.forEach(btn => {
      const num = btn.querySelector('.assess-score-num');
      if (num) {
        const bVal = num.textContent === 'N/A' ? 'NA' : num.textContent === 'N/O' ? 'NO' : parseInt(num.textContent, 10);
        if (bVal === val) {
          btn.classList.add('active');
          if (typeof val === 'number') btn.classList.add('score-' + val);
        }
      }
    });
    const flag = document.querySelector('.assess-critical-flag');
    if (val === 0 || val === 1) {
      if (!flag) {
        const section = document.querySelector('.assess-scoring-section');
        if (section) {
          const div = document.createElement('div');
          div.className = 'assess-critical-flag';
          div.textContent = 'Critical finding. Caps final rating at Elevated.';
          section.appendChild(div);
        }
      }
    } else if (flag) {
      flag.remove();
    }
  },

  setStatus(val) {
    const selectedPhases = this.getSelectedPhases();
    const phase = selectedPhases[this.state.currentPhaseIndex];
    const item = phase.items[this.state.currentItemIndex];
    const finding = this.getFinding(phase.id, item.id);
    finding.status = val;
    this.save();
    document.querySelectorAll('.assess-status-btn').forEach(btn => {
      btn.classList.toggle('active', btn.textContent === val);
    });
    const flag = document.querySelector('.assess-critical-flag');
    if (val === 'None exists') {
      if (!flag) {
        const section = document.querySelector('.assess-scoring-section');
        if (section) {
          const div = document.createElement('div');
          div.className = 'assess-critical-flag';
          div.textContent = "This is a finding, not a gap in the assessor's work.";
          section.appendChild(div);
        }
      }
    } else if (flag) {
      flag.remove();
    }
  },

  nextItem() {
    this.saveCurrentItem();
    const selectedPhases = this.getSelectedPhases();
    const phase = selectedPhases[this.state.currentPhaseIndex];
    if (this.state.currentItemIndex < phase.items.length - 1) {
      this.state.currentItemIndex++;
    } else if (this.state.currentPhaseIndex < selectedPhases.length - 1) {
      this.state.currentPhaseIndex++;
      this.state.currentItemIndex = 0;
    } else {
      this.state.currentStep = 'review';
    }
    this.save();
    this.render();
    window.scrollTo(0, 0);
  },

  prevItem() {
    this.saveCurrentItem();
    const selectedPhases = this.getSelectedPhases();
    if (this.state.currentItemIndex > 0) {
      this.state.currentItemIndex--;
    } else if (this.state.currentPhaseIndex > 0) {
      this.state.currentPhaseIndex--;
      const prevPhase = selectedPhases[this.state.currentPhaseIndex];
      this.state.currentItemIndex = prevPhase.items.length - 1;
    } else {
      this.state.currentStep = 'phases';
    }
    this.save();
    this.render();
    window.scrollTo(0, 0);
  },

  jumpToPhase(index) {
    this.saveCurrentItem();
    this.state.currentPhaseIndex = index;
    this.state.currentItemIndex = 0;
    this.save();
    this.render();
    window.scrollTo(0, 0);
  },

  skipToReview() {
    this.saveCurrentItem();
    this.state.currentStep = 'review';
    this.save();
    this.render();
    window.scrollTo(0, 0);
  },

  goToStep(step) {
    if (this.state.currentStep === 'assess') this.saveCurrentItem();
    this.state.currentStep = step;
    this.save();
    this.render();
    window.scrollTo(0, 0);
  },

  getGlobalItemIndex() {
    const selectedPhases = this.getSelectedPhases();
    let idx = 0;
    for (let i = 0; i < this.state.currentPhaseIndex; i++) {
      idx += selectedPhases[i].items.length;
    }
    return idx + this.state.currentItemIndex;
  },

  getPhaseScore(phaseId) {
    const phase = this.phases.find(p => p.id === phaseId);
    if (!phase || !phase.scored) return null;
    const findings = this.state.findings[phaseId] || {};
    let pointsEarned = 0;
    let pointsPossible = 0;
    let criticalCount = 0;
    let noCount = 0;
    let scored = 0;

    phase.items.forEach(item => {
      const f = findings[item.id];
      if (!f || f.score === null || f.score === undefined || f.score === '') return;
      if (f.score === 'NA') return;
      if (f.score === 'NO') { noCount++; return; }
      const s = parseInt(f.score, 10);
      pointsEarned += s;
      pointsPossible += 4;
      scored++;
      if (s <= 1) criticalCount++;
    });

    if (pointsPossible === 0) return { pct: null, earned: 0, possible: 0, criticalCount, noCount, scored };
    const pct = Math.round((pointsEarned / pointsPossible) * 100);
    return { pct, earned: pointsEarned, possible: pointsPossible, criticalCount, noCount, scored };
  },

  getOverallScore() {
    const corePhases = this.phases.filter(p => p.scored && !p.supplemental);
    let totalWeightedPct = 0;
    let totalWeight = 0;
    let totalCritical = 0;
    let totalNO = 0;

    corePhases.forEach(phase => {
      if (!this.state.selectedPhases.includes(phase.id)) return;
      const score = this.getPhaseScore(phase.id);
      if (!score || score.pct === null) return;
      totalWeightedPct += score.pct * phase.weight;
      totalWeight += phase.weight;
      totalCritical += score.criticalCount;
      totalNO += score.noCount;
    });

    if (totalWeight === 0) return { pct: null, criticalCount: totalCritical, noCount: totalNO, rating: 'N/A', cappedRating: 'N/A' };
    const overallPct = Math.round(totalWeightedPct / totalWeight);
    const rating = this.getRating(overallPct);
    const cappedRating = totalCritical > 0 ? this.capRating(rating) : rating;

    return { pct: overallPct, criticalCount: totalCritical, noCount: totalNO, rating, cappedRating };
  },

  getRating(pct) {
    if (pct >= 90) return 'Low';
    if (pct >= 75) return 'Moderate';
    if (pct >= 50) return 'Elevated';
    return 'Critical';
  },

  capRating(rating) {
    const order = ['Critical', 'Elevated', 'Moderate', 'Low'];
    const idx = order.indexOf(rating);
    const capIdx = order.indexOf('Elevated');
    return order[Math.min(idx, capIdx)];
  },

  getRatingClass(rating) {
    return { Low: 'low', Moderate: 'moderate', Elevated: 'elevated', Critical: 'critical', 'N/A': 'na' }[rating] || 'na';
  },

  openEvidenceLog() {
    this.saveCurrentItem();
    const log = this.state.evidenceLog;
    while (log.length < 10) {
      log.push({ id: 'E-' + String(log.length + 1).padStart(3, '0'), time: '', itemRef: '', location: '', description: '', photoFile: '' });
    }
    const overlay = document.createElement('div');
    overlay.className = 'assess-modal-overlay';
    overlay.id = 'evidence-modal';
    overlay.innerHTML = `
      <div class="assess-modal">
        <div class="assess-modal-header">
          <h3>Evidence Log</h3>
          <button class="assess-modal-close" onclick="AssessmentApp.closeEvidenceLog()">&times;</button>
        </div>
        <div class="assess-modal-body">
          <table class="assess-log-table">
            <thead><tr><th>Evidence #</th><th>Time</th><th>Item Ref</th><th>Location</th><th>Description</th></tr></thead>
            <tbody>
              ${log.map((e, i) => `
                <tr>
                  <td>${e.id}</td>
                  <td><input type="text" value="${this.esc(e.time)}" data-idx="${i}" data-field="time" class="ev-input" placeholder="HH:MM"></td>
                  <td><input type="text" value="${this.esc(e.itemRef)}" data-idx="${i}" data-field="itemRef" class="ev-input" placeholder="1.3"></td>
                  <td><input type="text" value="${this.esc(e.location)}" data-idx="${i}" data-field="location" class="ev-input" placeholder="NE corner"></td>
                  <td><input type="text" value="${this.esc(e.description)}" data-idx="${i}" data-field="description" class="ev-input" placeholder="Description"></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <button class="btn btn-outline" onclick="AssessmentApp.addEvidenceRows()" style="margin-top:12px;">Add 10 More Rows</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  },

  addEvidenceRows() {
    const log = this.state.evidenceLog;
    for (let i = 0; i < 10; i++) {
      log.push({ id: 'E-' + String(log.length + 1).padStart(3, '0'), time: '', itemRef: '', location: '', description: '', photoFile: '' });
    }
    this.save();
    this.closeEvidenceLog();
    this.openEvidenceLog();
  },

  closeEvidenceLog() {
    const modal = document.getElementById('evidence-modal');
    if (modal) {
      modal.querySelectorAll('.ev-input').forEach(el => {
        const idx = parseInt(el.dataset.idx, 10);
        const field = el.dataset.field;
        this.state.evidenceLog[idx][field] = el.value;
      });
      this.save();
      modal.remove();
    }
  },

  openTailgatingLog() {
    this.saveCurrentItem();
    const log = this.state.tailgatingLog;
    while (log.length < 10) {
      log.push({ num: log.length + 1, time: '', door: '', eventType: '', notes: '' });
    }
    const overlay = document.createElement('div');
    overlay.className = 'assess-modal-overlay';
    overlay.id = 'tailgate-modal';
    overlay.innerHTML = `
      <div class="assess-modal">
        <div class="assess-modal-header">
          <h3>Tailgating Log</h3>
          <button class="assess-modal-close" onclick="AssessmentApp.closeTailgatingLog()">&times;</button>
        </div>
        <div class="assess-modal-body">
          <table class="assess-log-table">
            <thead><tr><th>#</th><th>Time</th><th>Door</th><th>Event Type</th><th>Notes</th></tr></thead>
            <tbody>
              ${log.map((e, i) => `
                <tr>
                  <td>${e.num}</td>
                  <td><input type="text" value="${this.esc(e.time)}" data-idx="${i}" data-field="time" class="tl-input" placeholder="HH:MM"></td>
                  <td><input type="text" value="${this.esc(e.door)}" data-idx="${i}" data-field="door" class="tl-input" placeholder="Main entrance"></td>
                  <td>
                    <select data-idx="${i}" data-field="eventType" class="tl-input">
                      <option value="" ${!e.eventType ? 'selected' : ''}>Select</option>
                      <option value="Tailgate" ${e.eventType === 'Tailgate' ? 'selected' : ''}>Tailgate</option>
                      <option value="Piggyback" ${e.eventType === 'Piggyback' ? 'selected' : ''}>Piggyback</option>
                      <option value="Propped" ${e.eventType === 'Propped' ? 'selected' : ''}>Propped</option>
                      <option value="Challenged" ${e.eventType === 'Challenged' ? 'selected' : ''}>Challenged</option>
                    </select>
                  </td>
                  <td><input type="text" value="${this.esc(e.notes)}" data-idx="${i}" data-field="notes" class="tl-input" placeholder="Notes"></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <button class="btn btn-outline" onclick="AssessmentApp.addTailgateRows()" style="margin-top:12px;">Add 10 More Rows</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  },

  addTailgateRows() {
    const log = this.state.tailgatingLog;
    for (let i = 0; i < 10; i++) {
      log.push({ num: log.length + 1, time: '', door: '', eventType: '', notes: '' });
    }
    this.save();
    this.closeTailgatingLog();
    this.openTailgatingLog();
  },

  closeTailgatingLog() {
    const modal = document.getElementById('tailgate-modal');
    if (modal) {
      modal.querySelectorAll('.tl-input').forEach(el => {
        const idx = parseInt(el.dataset.idx, 10);
        const field = el.dataset.field;
        this.state.tailgatingLog[idx][field] = el.value;
      });
      this.save();
      modal.remove();
    }
  },

  renderReview() {
    const selectedPhases = this.getSelectedPhases();
    const overall = this.getOverallScore();

    let allFindings = [];
    selectedPhases.forEach(phase => {
      if (!phase.scored) return;
      const findings = this.state.findings[phase.id] || {};
      phase.items.forEach(item => {
        const f = findings[item.id];
        if (!f) return;
        const s = f.score;
        if (s === null || s === undefined || s === '' || s === 'NA' || s === 'NO') return;
        const score = parseInt(s, 10);
        if (score <= 2) {
          allFindings.push({ phase: phase, item, score, finding: f });
        }
      });
    });
    allFindings.sort((a, b) => a.score - b.score);

    const maturityLabels = { 1: 'None / Ad hoc', 2: 'Developing', 3: 'Defined', 4: 'Mature' };

    return `
      <div class="assess-wizard-section">
        <h2>Assessment Review</h2>
        <p style="margin-bottom:30px;">Review scores and findings across all assessed phases.</p>

        <div class="assess-overall-score-card">
          <div class="assess-overall-left">
            <h3>Facility Risk Rating</h3>
            <span class="assess-rating-badge rating-${this.getRatingClass(overall.cappedRating)}">${overall.cappedRating}</span>
            ${overall.pct !== null ? `<p style="margin-top:10px;">Overall Score: <strong>${overall.pct}%</strong></p>` : '<p style="margin-top:10px;">No scored phases completed.</p>'}
            ${overall.criticalCount > 0 ? `<p class="assess-cap-note">${overall.criticalCount} critical finding${overall.criticalCount > 1 ? 's' : ''} cap the rating at Elevated or worse.</p>` : ''}
            ${overall.noCount > 0 ? `<p class="assess-no-note">${overall.noCount} item${overall.noCount > 1 ? 's' : ''} marked N/O (not observed). Close in Phase 6.</p>` : ''}
          </div>
          <div class="assess-overall-right">
            <p><strong>${this.esc(this.state.siteInfo.client)}</strong></p>
            <p>${this.esc(this.state.siteInfo.facility)}</p>
            <p>${this.esc(this.state.siteInfo.date)}</p>
            <p>Assessor: ${this.esc(this.state.siteInfo.assessor)}</p>
            <p>Maturity: ${this.state.programMaturity} (${maturityLabels[this.state.programMaturity] || ''})</p>
          </div>
        </div>

        <h3 style="margin-top:40px;">Phase Scores</h3>
        <div class="assess-module-scores">
          ${selectedPhases.map((phase, i) => {
            if (!phase.scored) {
              const statusFindings = this.state.findings[phase.id] || {};
              const done = phase.items.filter(it => statusFindings[it.id] && statusFindings[it.id].status).length;
              return `
                <div class="assess-module-score-row">
                  <div class="assess-module-score-info">
                    <strong>Phase ${phase.num}: ${phase.name}</strong>
                    <span class="assess-completion">${done}/${phase.items.length} items recorded</span>
                  </div>
                  <span class="assess-badge assess-badge-status">Status only</span>
                  <button class="btn btn-outline" style="padding:6px 14px;font-size:13px;" onclick="AssessmentApp.jumpToPhase(${i});AssessmentApp.state.currentStep='assess';AssessmentApp.save();AssessmentApp.render();">Edit</button>
                </div>
              `;
            }
            const score = this.getPhaseScore(phase.id);
            const pctDisplay = score && score.pct !== null ? score.pct + '%' : 'N/A';
            const rating = score && score.pct !== null ? this.getRating(score.pct) : 'N/A';
            const rClass = this.getRatingClass(rating);
            return `
              <div class="assess-module-score-row">
                <div class="assess-module-score-info">
                  <strong>Phase ${phase.num}: ${phase.name}</strong>
                  <span class="assess-completion">${score ? score.scored : 0}/${phase.items.length} items scored${phase.supplemental ? ' (supplemental)' : ''}</span>
                </div>
                <div class="assess-module-score-bar-wrap">
                  <div class="assess-module-score-bar">
                    <div class="assess-module-score-fill rating-bg-${rClass}" style="width:${score && score.pct !== null ? score.pct : 0}%;"></div>
                  </div>
                </div>
                <span class="assess-rating-badge rating-${rClass}">${pctDisplay}</span>
                ${score && score.criticalCount > 0 ? `<span class="assess-critical-count">${score.criticalCount} critical</span>` : ''}
                <button class="btn btn-outline" style="padding:6px 14px;font-size:13px;" onclick="AssessmentApp.jumpToPhase(${i});AssessmentApp.state.currentStep='assess';AssessmentApp.save();AssessmentApp.render();">Edit</button>
              </div>
            `;
          }).join('')}
        </div>

        ${allFindings.length > 0 ? `
          <h3 style="margin-top:40px;">Findings Requiring Action</h3>
          <div class="assess-findings-table">
            <div class="assess-findings-header">
              <span>Item</span>
              <span>Phase</span>
              <span>Score</span>
              <span>Priority</span>
            </div>
            ${allFindings.slice(0, 25).map(f => `
              <div class="assess-findings-row">
                <span><strong>${f.item.id}</strong> ${this.esc(f.item.name)}</span>
                <span class="assess-findings-module">${f.phase.num}. ${f.phase.name}</span>
                <span class="assess-score-pill score-${f.score}">${f.score} - ${this.getScoreLabel(f.score)}</span>
                <span class="assess-priority-pill ${f.finding.priority ? 'priority-' + f.finding.priority.toLowerCase() : ''}">${f.finding.priority || 'Not set'}</span>
              </div>
            `).join('')}
          </div>
        ` : '<p style="margin-top:40px;">No scored findings recorded yet.</p>'}

        <div class="assess-wizard-actions">
          <button class="btn btn-secondary" onclick="AssessmentApp.goToStep('assess')">Back to Assessment</button>
          <button class="btn btn-primary" onclick="AssessmentApp.goToStep('report')">Generate Report</button>
        </div>
      </div>
    `;
  },

  renderReport() {
    const info = this.state.siteInfo;
    const overall = this.getOverallScore();
    const selectedPhases = this.getSelectedPhases();
    const maturityLabels = { 1: 'None / Ad hoc', 2: 'Developing', 3: 'Defined', 4: 'Mature' };

    let allScoredFindings = [];
    selectedPhases.forEach(phase => {
      if (!phase.scored) return;
      const findings = this.state.findings[phase.id] || {};
      phase.items.forEach(item => {
        const f = findings[item.id];
        if (!f) return;
        const s = f.score;
        if (s === null || s === undefined || s === '' || s === 'NA' || s === 'NO') return;
        allScoredFindings.push({ phase, item, score: parseInt(s, 10), finding: f });
      });
    });

    const criticalFindings = allScoredFindings.filter(f => f.score <= 1).sort((a, b) => a.score - b.score);
    const elevatedFindings = allScoredFindings.filter(f => f.score === 2);
    const foundationItems = allScoredFindings.filter(f => f.finding.priority === 'Foundation' && f.score <= 2).sort((a, b) => a.score - b.score);
    const disciplineItems = allScoredFindings.filter(f => f.finding.priority === 'Discipline' && f.score <= 2).sort((a, b) => a.score - b.score);
    const scaleItems = allScoredFindings.filter(f => f.finding.priority === 'Scale' && f.score <= 2).sort((a, b) => a.score - b.score);

    const cultureItems = allScoredFindings.filter(f => {
      const cat = f.item.category.toLowerCase();
      return cat.includes('human factors') || cat.includes('visitor') || f.item.name.toLowerCase().includes('challenge') || f.item.name.toLowerCase().includes('badge') || f.item.name.toLowerCase().includes('tailgat') || f.item.name.toLowerCase().includes('door propping');
    }).filter(f => f.score <= 2);

    const evidenceEntries = this.state.evidenceLog.filter(e => e.time || e.itemRef || e.description);
    const tailgateEntries = this.state.tailgatingLog.filter(e => e.time || e.door || e.eventType);

    return `
      <div class="assess-wizard-section">
        <div class="assess-report-actions no-print">
          <button class="btn btn-primary" onclick="window.print()">Print / Save as PDF</button>
          <button class="btn btn-secondary" onclick="AssessmentApp.goToStep('review')">Back to Review</button>
          <button class="btn btn-outline" onclick="AssessmentApp.showLanding()">Exit</button>
        </div>

        <div class="assess-report" id="assessment-report">
          <div class="assess-report-header">
            <h1>Physical Security Assessment Report</h1>
            <p class="assess-report-subtitle">Reed Group v5 Methodology</p>
            <div class="assess-report-meta">
              <div>
                <strong>Client:</strong> ${this.esc(info.client)}<br>
                <strong>Facility:</strong> ${this.esc(info.facility)}<br>
                ${info.address ? `<strong>Address:</strong> ${this.esc(info.address)}<br>` : ''}
                ${info.contact ? `<strong>Site Contact:</strong> ${this.esc(info.contact)}<br>` : ''}
              </div>
              <div>
                <strong>Date:</strong> ${this.esc(info.date)}<br>
                <strong>Assessor:</strong> ${this.esc(info.assessor)}<br>
                <strong>Program Maturity:</strong> ${this.state.programMaturity} (${maturityLabels[this.state.programMaturity]})<br>
                <strong>Methodology:</strong> Reed Group PhysSec v5
              </div>
            </div>
          </div>

          <div class="assess-report-section">
            <h2>1. Remediation Roadmap</h2>
            <p>Remediation is sequenced by PDPF floor: Foundation first, then Discipline, then Scale. Address foundation gaps before layering discipline and scale improvements.</p>
            ${foundationItems.length > 0 ? `
              <h3>Foundation (Address First)</h3>
              <table class="assess-report-table">
                <thead><tr><th>Item</th><th>Phase</th><th>Score</th><th>Recommendation</th></tr></thead>
                <tbody>
                  ${foundationItems.map(f => `<tr><td>${f.item.id} ${this.esc(f.item.name)}</td><td>${f.phase.num}. ${f.phase.name}</td><td class="score-cell score-${f.score}">${f.score}</td><td>${this.esc(f.finding.recommendation || 'See observation notes')}</td></tr>`).join('')}
                </tbody>
              </table>
            ` : ''}
            ${disciplineItems.length > 0 ? `
              <h3>Discipline (Address Second)</h3>
              <table class="assess-report-table">
                <thead><tr><th>Item</th><th>Phase</th><th>Score</th><th>Recommendation</th></tr></thead>
                <tbody>
                  ${disciplineItems.map(f => `<tr><td>${f.item.id} ${this.esc(f.item.name)}</td><td>${f.phase.num}. ${f.phase.name}</td><td class="score-cell score-${f.score}">${f.score}</td><td>${this.esc(f.finding.recommendation || 'See observation notes')}</td></tr>`).join('')}
                </tbody>
              </table>
            ` : ''}
            ${scaleItems.length > 0 ? `
              <h3>Scale (Address Third)</h3>
              <table class="assess-report-table">
                <thead><tr><th>Item</th><th>Phase</th><th>Score</th><th>Recommendation</th></tr></thead>
                <tbody>
                  ${scaleItems.map(f => `<tr><td>${f.item.id} ${this.esc(f.item.name)}</td><td>${f.phase.num}. ${f.phase.name}</td><td class="score-cell score-${f.score}">${f.score}</td><td>${this.esc(f.finding.recommendation || 'See observation notes')}</td></tr>`).join('')}
                </tbody>
              </table>
            ` : ''}
            ${foundationItems.length === 0 && disciplineItems.length === 0 && scaleItems.length === 0 ? '<p>No prioritized remediation items. Set priorities during assessment to populate this roadmap.</p>' : ''}
          </div>

          ${cultureItems.length > 0 ? `
            <div class="assess-report-section">
              <h2>2. Security Culture Findings</h2>
              <p>Badge compliance, escort behavior, door propping, and challenging strangers are low-cost targets that show early progress.</p>
              <table class="assess-report-table">
                <thead><tr><th>Item</th><th>Score</th><th>Observation</th></tr></thead>
                <tbody>
                  ${cultureItems.map(f => `<tr><td>${f.item.id} ${this.esc(f.item.name)}</td><td class="score-cell score-${f.score}">${f.score}</td><td>${this.esc(f.finding.notes || '')}</td></tr>`).join('')}
                </tbody>
              </table>
            </div>
          ` : ''}

          <div class="assess-report-section">
            <h2>${cultureItems.length > 0 ? '3' : '2'}. Risk Rating and Scores</h2>
            <div class="assess-report-rating-block">
              <div class="assess-report-rating-main">
                <span class="assess-rating-badge rating-${this.getRatingClass(overall.cappedRating)} large">${overall.cappedRating}</span>
                ${overall.pct !== null ? `<span class="assess-report-pct">${overall.pct}%</span>` : ''}
              </div>
              ${overall.criticalCount > 0 ? `<p class="assess-cap-note">Rating capped at Elevated due to ${overall.criticalCount} critical finding${overall.criticalCount > 1 ? 's' : ''} (items scored 0 or 1).</p>` : ''}
              ${this.state.programMaturity === 1 ? '<p class="assess-baseline-note">This assessment establishes a baseline. The organization confirmed that a formal physical security program does not yet exist. Low scores reflect that starting point, not neglect. The scored baseline exists so that progress can be measured at each funding milestone and future assessment cycle.</p>' : ''}
            </div>

            <p>Each of the five core assessment phases carries equal weight (20%) in the overall score. Items scored N/A or N/O are excluded. Any individual control scored 0 or 1 is a critical finding and limits the final risk rating to no better than Elevated, regardless of the percentage.</p>

            <table class="assess-report-table">
              <thead><tr><th>Phase</th><th>Items Scored</th><th>Score</th><th>Critical</th><th>N/O</th></tr></thead>
              <tbody>
                ${selectedPhases.filter(p => p.scored).map(phase => {
                  const score = this.getPhaseScore(phase.id);
                  if (!score) return '';
                  return `<tr>
                    <td>${phase.num}. ${phase.name}${phase.supplemental ? ' (Supplemental)' : ''}</td>
                    <td>${score.scored} / ${phase.items.length}</td>
                    <td class="score-cell">${score.pct !== null ? score.pct + '%' : 'N/A'}</td>
                    <td>${score.criticalCount > 0 ? score.criticalCount : '-'}</td>
                    <td>${score.noCount > 0 ? score.noCount : '-'}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>

          <div class="assess-report-section">
            <h2>${cultureItems.length > 0 ? '4' : '3'}. Findings by Phase</h2>
            ${selectedPhases.map(phase => {
              const findings = this.state.findings[phase.id] || {};
              const phaseFindings = phase.items.map(item => {
                const f = findings[item.id];
                return { item, finding: f };
              }).filter(x => x.finding && (x.finding.score !== null && x.finding.score !== undefined && x.finding.score !== '' || x.finding.status));

              if (phaseFindings.length === 0) return '';

              return `
                <h3>Phase ${phase.num}: ${phase.name}</h3>
                <table class="assess-report-table">
                  <thead><tr><th>Item</th><th>${phase.scored ? 'Score' : 'Status'}</th><th>Observation</th><th>Evidence</th></tr></thead>
                  <tbody>
                    ${phaseFindings.map(x => {
                      const scoreDisplay = phase.scored
                        ? (x.finding.score === 'NA' ? 'N/A' : x.finding.score === 'NO' ? 'N/O' : x.finding.score)
                        : (x.finding.status || '-');
                      const scoreClass = phase.scored && typeof x.finding.score === 'number' ? 'score-' + x.finding.score : '';
                      return `<tr>
                        <td>${x.item.id} ${this.esc(x.item.name)}</td>
                        <td class="score-cell ${scoreClass}">${scoreDisplay}</td>
                        <td>${this.esc(x.finding.notes || '')}</td>
                        <td>${this.esc(x.finding.evidenceRef || '-')}</td>
                      </tr>`;
                    }).join('')}
                  </tbody>
                </table>
              `;
            }).join('')}
          </div>

          ${evidenceEntries.length > 0 ? `
            <div class="assess-report-section">
              <h2>Evidence Log</h2>
              <table class="assess-report-table">
                <thead><tr><th>Evidence #</th><th>Time</th><th>Item Ref</th><th>Location</th><th>Description</th></tr></thead>
                <tbody>
                  ${evidenceEntries.map(e => `<tr><td>${e.id}</td><td>${this.esc(e.time)}</td><td>${this.esc(e.itemRef)}</td><td>${this.esc(e.location)}</td><td>${this.esc(e.description)}</td></tr>`).join('')}
                </tbody>
              </table>
            </div>
          ` : ''}

          ${tailgateEntries.length > 0 ? `
            <div class="assess-report-section">
              <h2>Tailgating Log</h2>
              <table class="assess-report-table">
                <thead><tr><th>#</th><th>Time</th><th>Door</th><th>Event</th><th>Notes</th></tr></thead>
                <tbody>
                  ${tailgateEntries.map(e => `<tr><td>${e.num}</td><td>${this.esc(e.time)}</td><td>${this.esc(e.door)}</td><td>${this.esc(e.eventType)}</td><td>${this.esc(e.notes)}</td></tr>`).join('')}
                </tbody>
              </table>
            </div>
          ` : ''}

          <div class="assess-report-section assess-report-methodology">
            <h2>Methodology</h2>
            <p>This assessment followed the Reed Group Physical Security Assessment Methodology v5. The walk follows physical zones and visit phases, not control categories. The assessor moves the way someone probing the site would, from the property line inward.</p>
            <p>Each control is scored 0 to 4 based on what is in place and working, not what is written. Five core phases carry equal weight (20% each). Items scored N/A or N/O are excluded from both numerator and denominator. Any control scored 0 or 1 is reported as a critical finding and limits the final risk rating to no better than Elevated.</p>
            <table class="assess-report-table assess-report-scale">
              <thead><tr><th>Score</th><th>Meaning</th></tr></thead>
              <tbody>
                <tr><td>4</td><td>Fully in place, working, exceeds what the risk requires</td></tr>
                <tr><td>3</td><td>In place and working, minor gaps</td></tr>
                <tr><td>2</td><td>Partly in place, or not reliably working</td></tr>
                <tr><td>1</td><td>Minimal, significant gaps</td></tr>
                <tr><td>0</td><td>Absent or non-functional</td></tr>
                <tr><td>N/A</td><td>Risk does not exist at this site. Excluded from score</td></tr>
                <tr><td>N/O</td><td>Applies but could not be verified. Excluded, listed as unverified</td></tr>
              </tbody>
            </table>
            <table class="assess-report-table assess-report-bands">
              <thead><tr><th>Rating</th><th>Overall Score</th></tr></thead>
              <tbody>
                <tr><td>Low</td><td>90% and above</td></tr>
                <tr><td>Moderate</td><td>75% to 89%</td></tr>
                <tr><td>Elevated</td><td>50% to 74%</td></tr>
                <tr><td>Critical</td><td>Below 50%</td></tr>
              </tbody>
            </table>
          </div>

          <div class="assess-report-footer">
            <p><em>Insight. Structure. Advantage.</em></p>
            <p>Reed Group Consulting LLC</p>
          </div>
        </div>
      </div>
    `;
  }
};
