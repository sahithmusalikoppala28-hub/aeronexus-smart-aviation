(function () {
  const API_BASE =
    window.location.port === '5000'
      ? '/api'
      : 'http://127.0.0.1:5000/api';

  const state = {
    airport: 'ALL',
    search: '',
    statusFilter: 'ALL',
    baggage: [],
    summary: { total: 0, cleared: 0, rerouting: 0, exception: 0 },
    backendOnline: false,
  };

  function statusBadgeClass(status) {
    if (status === 'Cleared' || status === 'Rerouted') return 'status-cleared';
    if (status === 'Rerouting' || status === 'Delayed') return 'status-rerouting';
    if (status === 'In Transit') return 'status-transit';
    return 'status-exception';
  }

  function renderSidebar() {
    const el = document.getElementById('appSidebar');
    if (!el) return;
    el.innerHTML = `
      <div class="brand-box">
        <img src="assets/aeronexus-logo.svg" alt="AeroNexus">
        <div>
          <div class="brand-title">AeroNexus</div>
          <div class="brand-sub">Airport Recovery Ops</div>
        </div>
      </div>
      <ul class="sidebar-nav">
        <li><a class="sidebar-link" href="http://localhost:5173" target="_blank" rel="noreferrer"><i class="bi bi-speedometer2"></i> Main Ops Dashboard</a></li>
        <li><a class="sidebar-link active" href="baggage.html"><i class="bi bi-luggage-fill"></i> Baggage Tracking</a></li>
        <li><a class="sidebar-link" href="${API_BASE}/reports/export?type=audit&airport=${state.airport}"><i class="bi bi-download"></i> Export Audit CSV</a></li>
      </ul>
      <div class="p-2 rounded border border-info border-opacity-25 bg-black bg-opacity-25 small text-secondary">
        <div class="d-flex align-items-center gap-2 text-light fw-semibold mb-1">
          <span class="rounded-circle d-inline-block" style="width:8px;height:8px;background:${state.backendOnline ? '#34d399' : '#fbbf24'}"></span>
          ${state.backendOnline ? 'Flask API Connected' : 'API Offline'}
        </div>
        <div style="font-size:0.72rem;">Simulated Ops Dataset · VTZ / BOM / HYD</div>
      </div>
    `;
  }

  function renderTopbar() {
    const el = document.getElementById('appTopbar');
    if (!el) return;
    el.innerHTML = `
      <div class="d-flex align-items-center gap-3">
        <div>
          <h1 class="h6 mb-0 text-white fw-bold">Baggage Handling &amp; Sortation Control</h1>
          <div class="text-secondary" style="font-size:0.75rem;">Connected to Flask Backend (${API_BASE}/baggage) · Simulated Telemetry</div>
        </div>
      </div>
      <div class="d-flex align-items-center gap-2 flex-wrap">
        <select id="topAirportSelect" class="form-select form-select-sm tech-select" style="width:190px;">
          <option value="ALL" ${state.airport === 'ALL' ? 'selected' : ''}>All Airports (VTZ, BOM, HYD)</option>
          <option value="VTZ" ${state.airport === 'VTZ' ? 'selected' : ''}>VTZ – Visakhapatnam</option>
          <option value="BOM" ${state.airport === 'BOM' ? 'selected' : ''}>BOM – Mumbai</option>
          <option value="HYD" ${state.airport === 'HYD' ? 'selected' : ''}>HYD – Hyderabad</option>
        </select>
        <button id="refreshBagBtn" class="btn btn-sm btn-outline-info">
          <i class="bi bi-arrow-clockwise"></i> Refresh
        </button>
      </div>
    `;

    document.getElementById('topAirportSelect')?.addEventListener('change', (e) => {
      state.airport = e.target.value;
      loadBaggage();
    });
    document.getElementById('refreshBagBtn')?.addEventListener('click', () => loadBaggage());
  }

  function renderFooter() {
    const el = document.getElementById('appFooter');
    if (!el) return;
    el.innerHTML = `
      <span>AeroNexus · Intelligent Airport Operations. Smarter Disruption Recovery.</span>
      <span id="bagSyncStatus">Simulated BHS Data · Synced with Flask API</span>
    `;
  }

  function renderTable() {
    const tbody = document.getElementById('bagTbody');
    if (!tbody) return;

    document.getElementById('bagTotal').textContent = state.summary.total;
    document.getElementById('bagCleared').textContent = state.summary.cleared;
    document.getElementById('bagRerouting').textContent = state.summary.rerouting;
    document.getElementById('bagException').textContent = state.summary.exception;

    if (!state.baggage.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="9" class="text-center py-4 text-secondary">
            ${state.backendOnline ? 'No baggage records match the selected filters.' : 'Unable to reach Flask backend at ' + API_BASE + '. Start backend/app.py and click Refresh.'}
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = state.baggage
      .map((bag) => {
        const nextActionStatus = bag.status === 'Cleared' ? 'Rerouted' : 'Cleared';
        const nextActionLabel = bag.status === 'Cleared' ? 'Re-tag' : 'Mark Cleared';
        return `
          <tr>
            <td class="mono-code">${bag.bagTag}</td>
            <td class="font-monospace text-info">${bag.pnr}</td>
            <td class="fw-semibold text-white">${bag.flightNumber}</td>
            <td><span class="badge bg-dark border border-secondary">${bag.airportId}</span></td>
            <td>${bag.sortationBelt}</td>
            <td>${bag.currentStage}</td>
            <td class="font-monospace">${bag.weight}</td>
            <td><span class="status-pill ${statusBadgeClass(bag.status)}">${bag.status}</span></td>
            <td class="text-end">
              <button
                class="btn btn-sm btn-outline-info py-0 px-2 bag-action-btn"
                data-bag-id="${bag.id}"
                data-next-status="${nextActionStatus}"
              >
                ${nextActionLabel}
              </button>
            </td>
          </tr>
        `;
      })
      .join('');

    tbody.querySelectorAll('.bag-action-btn').forEach((btn) => {
      btn.addEventListener('click', () =>
        updateBagStatus(btn.getAttribute('data-bag-id'), btn.getAttribute('data-next-status'))
      );
    });
  }

  async function updateBagStatus(bagId, nextStatus) {
    try {
      const res = await fetch(`${API_BASE}/baggage/${encodeURIComponent(bagId)}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await loadBaggage();
    } catch (err) {
      const syncEl = document.getElementById('bagSyncStatus');
      if (syncEl) syncEl.textContent = `Update failed: ${err.message}`;
    }
  }

  async function loadBaggage() {
    const syncEl = document.getElementById('bagSyncStatus');
    if (syncEl) syncEl.textContent = 'Syncing with Flask backend...';

    try {
      const params = new URLSearchParams({
        airport: state.airport,
        status: state.statusFilter,
        q: state.search,
      });
      const res = await fetch(`${API_BASE}/baggage?${params.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.backendOnline = true;
      state.baggage = data.baggage || [];
      state.summary = data.summary || { total: 0, cleared: 0, rerouting: 0, exception: 0 };
      if (syncEl) syncEl.textContent = `Connected to ${API_BASE} · ${state.baggage.length} bag(s) shown`;
    } catch (err) {
      state.backendOnline = false;
      state.baggage = [];
      state.summary = { total: 0, cleared: 0, rerouting: 0, exception: 0 };
      if (syncEl) syncEl.textContent = `Backend offline (${err.message})`;
    }

    renderSidebar();
    renderTopbar();
    renderTable();
  }

  window.AeroApp = {
    initBaggagePage() {
      renderSidebar();
      renderTopbar();
      renderFooter();

      document.getElementById('bagSearch')?.addEventListener('input', (e) => {
        state.search = e.target.value.trim();
        loadBaggage();
      });

      document.getElementById('bagStatusFilter')?.addEventListener('change', (e) => {
        state.statusFilter = e.target.value;
        loadBaggage();
      });

      loadBaggage();
    },
  };
})();
