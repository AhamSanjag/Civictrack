(() => {
  const root = document.getElementById('assetMap');
  if (!root || !window.L) return;

  const map = L.map(root, { scrollWheelZoom: false }).setView([12.94, 77.59], 13);

  const baseLayers = {
    voyager: L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; CARTO'
    }),
    osm: L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }),
    dark: L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; CARTO'
    })
  };

  let activeBaseLayer = baseLayers.voyager.addTo(map);

  document.querySelectorAll('[data-map-layer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = baseLayers[btn.dataset.mapLayer];
      if (!next || next === activeBaseLayer) return;
      map.removeLayer(activeBaseLayer);
      activeBaseLayer = next.addTo(map);
      document.querySelectorAll('[data-map-layer]').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  const markerLayer = L.layerGroup().addTo(map);
  const category = document.getElementById('mapCategory');
  const condition = document.getElementById('mapCondition');
  const count = document.getElementById('mapCount');
  const error = document.getElementById('mapError');
  const fitBtn = document.getElementById('mapFitBoundsBtn');
  let allAssets = [];
  let currentBounds = [];

  const markerColors = {
    OPERATIONAL: '#008378',
    NEEDS_INSPECTION: '#d97706',
    UNDER_MAINTENANCE: '#ea580c',
    DAMAGED: '#ba1a1a',
    DECOMMISSIONED: '#6d7a77'
  };
  const escapeText = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

  function fitCurrentBounds() {
    if (currentBounds.length > 1) map.fitBounds(currentBounds, { padding: [40, 40], maxZoom: 15 });
    else if (currentBounds.length === 1) map.setView(currentBounds[0], 15);
  }

  function render() {
    markerLayer.clearLayers();
    const visible = allAssets.filter((asset) => (!category.value || asset.category === category.value) && (!condition.value || asset.condition === condition.value));
    currentBounds = [];
    visible.forEach((asset) => {
      const color = markerColors[asset.condition] || '#4f5f78';
      const icon = L.divIcon({
        className: '',
        html: `<span class="map-marker" style="display:block;background:${color};--marker-color:${color}"></span>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });
      const marker = L.marker([asset.latitude, asset.longitude], { icon }).addTo(markerLayer);
      const popup = `<div class="map-popup"><span class="mono" style="color:#00685f;font-weight:700">${escapeText(asset.assetCode)}</span><strong>${escapeText(asset.name)}</strong><span>${escapeText(asset.category)}</span><small>${escapeText(asset.location)}<br>Condition: ${escapeText(asset.condition.replaceAll('_', ' ').toLowerCase())}<br>Last maintenance: ${escapeText(asset.lastMaintenanceDate || 'Not recorded')}</small><a href="/assets/${encodeURIComponent(asset.assetCode)}">Inspect asset &amp; ledger →</a></div>`;
      marker.bindPopup(popup);
      currentBounds.push([asset.latitude, asset.longitude]);
    });
    count.textContent = `${visible.length} mapped ${visible.length === 1 ? 'asset' : 'assets'}`;
    fitCurrentBounds();
  }

  fetch('/api/admin/assets/map', { headers: { 'Accept': 'application/json' } })
    .then((response) => { if (!response.ok) throw new Error('Map data unavailable'); return response.json(); })
    .then((data) => { allAssets = data.filter((asset) => Number.isFinite(asset.latitude) && Number.isFinite(asset.longitude)); render(); })
    .catch(() => { error?.classList.remove('d-none'); count.textContent = 'Map data unavailable'; });

  category?.addEventListener('change', render);
  condition?.addEventListener('change', render);
  fitBtn?.addEventListener('click', fitCurrentBounds);
  window.setTimeout(() => map.invalidateSize(), 150);
})();
