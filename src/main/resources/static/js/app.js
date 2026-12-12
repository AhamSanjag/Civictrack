(() => {
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // 1. Mobile Sidebar Drawer
  document.querySelectorAll('[data-sidebar-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const sidebar = document.getElementById('sidebar');
      const scrim = document.querySelector('.sidebar-scrim');
      if (!sidebar || !scrim) return;
      sidebar.classList.toggle('open');
      scrim.classList.toggle('visible', sidebar.classList.contains('open'));
    });
  });

  // 2. Modern Web Guidance Fallback for <dialog closedby="any">
  if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => { pressedOutside = isOutside(e, dialog); });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    });
  }

  // 3. Ctrl+K / Cmd+K Quick Command Palette
  const cmdDialog = document.getElementById('commandPalette');
  const cmdInput = document.getElementById('cmdSearchInput');
  const cmdEmpty = document.getElementById('cmdEmptyState');

  if (cmdDialog && typeof cmdDialog.showModal === 'function') {
    const allCmdItems = Array.from(cmdDialog.querySelectorAll('.cmd-item'));
    let activeIndex = 0;

    const visibleItems = () => allCmdItems.filter((item) => !item.classList.contains('d-none'));

    const syncHighlight = () => {
      const items = visibleItems();
      if (items.length === 0) return;
      activeIndex = Math.max(0, Math.min(activeIndex, items.length - 1));
      allCmdItems.forEach((el) => el.classList.remove('is-highlighted'));
      items[activeIndex].classList.add('is-highlighted');
      items[activeIndex].scrollIntoView({ block: 'nearest' });
    };

    const filterCommands = () => {
      const q = (cmdInput?.value || '').trim().toLowerCase();
      allCmdItems.forEach((item) => {
        const hay = `${item.textContent} ${item.dataset.cmdKeywords || ''}`.toLowerCase();
        item.classList.toggle('d-none', Boolean(q && !hay.includes(q)));
      });
      const items = visibleItems();
      cmdEmpty?.classList.toggle('d-none', items.length > 0);
      activeIndex = 0;
      syncHighlight();
    };

    const openPalette = () => {
      if (cmdDialog.open) return;
      if (cmdInput) cmdInput.value = '';
      filterCommands();
      cmdDialog.showModal();
      cmdInput?.focus();
    };

    document.querySelectorAll('[data-open-command-palette]').forEach((btn) => {
      btn.addEventListener('click', openPalette);
    });
    document.querySelectorAll('[data-close-command-palette]').forEach((btn) => {
      btn.addEventListener('click', () => cmdDialog.close());
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (cmdDialog.open) cmdDialog.close();
        else openPalette();
      }
    });

    cmdInput?.addEventListener('input', filterCommands);
    cmdDialog.addEventListener('keydown', (e) => {
      const items = visibleItems();
      if (!items.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIndex = (activeIndex + 1) % items.length;
        syncHighlight();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIndex = (activeIndex - 1 + items.length) % items.length;
        syncHighlight();
      } else if (e.key === 'Enter' && document.activeElement === cmdInput) {
        e.preventDefault();
        items[activeIndex]?.click();
      }
    });
  }

  // 4. Native Confirmation Modal (<dialog>)
  const confirmDialog = document.getElementById('confirmDialog');
  const confirmMessage = document.getElementById('confirmDialogMessage');
  let pendingConfirmAction = null;

  if (confirmDialog && typeof confirmDialog.showModal === 'function') {
    confirmDialog.querySelector('[data-confirm-cancel]')?.addEventListener('click', () => {
      pendingConfirmAction = null;
      confirmDialog.close();
    });
    confirmDialog.querySelector('[data-confirm-accept]')?.addEventListener('click', () => {
      const action = pendingConfirmAction;
      pendingConfirmAction = null;
      confirmDialog.close();
      if (action) action();
    });
  }

  function requestConfirmation(message, onConfirm) {
    if (confirmDialog && confirmMessage && typeof confirmDialog.showModal === 'function') {
      confirmMessage.textContent = message;
      pendingConfirmAction = onConfirm;
      confirmDialog.showModal();
      return;
    }
    if (window.confirm(message)) onConfirm();
  }

  document.querySelectorAll('form[data-confirm]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      if (form.dataset.confirmed === 'true') {
        delete form.dataset.confirmed;
        return;
      }
      event.preventDefault();
      requestConfirmation(form.dataset.confirm, () => {
        form.dataset.confirmed = 'true';
        if (typeof form.requestSubmit === 'function') form.requestSubmit();
        else form.submit();
      });
    });
  });

  document.querySelectorAll('button[data-confirm]').forEach((button) => {
    if (button.closest('form[data-confirm]')) return;
    button.addEventListener('click', (event) => {
      if (button.dataset.confirmed === 'true') {
        delete button.dataset.confirmed;
        return;
      }
      const parentForm = button.closest('form');
      if (!parentForm) {
        if (!window.confirm(button.dataset.confirm)) event.preventDefault();
        return;
      }
      event.preventDefault();
      requestConfirmation(button.dataset.confirm, () => {
        button.dataset.confirmed = 'true';
        if (typeof parentForm.requestSubmit === 'function') parentForm.requestSubmit(button);
        else parentForm.submit();
      });
    });
  });

  // 5. 1-Click Demo Persona Fill & URL ?persona= Auto-Select
  const personaButtons = document.querySelectorAll('[data-demo-persona]');
  const fillPersona = (btn) => {
    const emailInput = document.getElementById('username');
    const passInput = document.getElementById('password');
    if (!emailInput || !passInput || !btn) return;
    emailInput.value = btn.dataset.demoEmail || '';
    passInput.value = btn.dataset.demoPass || '';
    personaButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.demoPersona === btn.dataset.demoPersona));
    [emailInput, passInput].forEach((input) => {
      input.classList.remove('field-flash');
      void input.offsetWidth;
      input.classList.add('field-flash');
    });
  };

  personaButtons.forEach((btn) => {
    btn.addEventListener('click', () => fillPersona(btn));
  });

  const urlPersona = new URLSearchParams(window.location.search).get('persona');
  if (urlPersona) {
    const match = document.querySelector(`[data-demo-persona="${CSS.escape(urlPersona)}"]`);
    if (match) fillPersona(match);
  }

  // 6. Password Toggle & Live Strength Meter
  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.togglePassword);
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      const icon = btn.querySelector('i');
      if (icon) icon.className = show ? 'bi bi-eye-slash' : 'bi bi-eye';
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });

  const strengthInput = document.querySelector('[data-password-strength]');
  const meterFill = document.getElementById('passwordMeterFill');
  const meterHint = document.getElementById('passwordMeterHint');
  if (strengthInput && meterFill) {
    strengthInput.addEventListener('input', () => {
      const v = strengthInput.value;
      let score = 0;
      if (v.length >= 10) score += 50;
      else score += Math.min(40, v.length * 4);
      if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score += 20;
      if (/\d/.test(v)) score += 15;
      if (/[^A-Za-z0-9]/.test(v)) score += 15;
      meterFill.style.width = `${Math.min(100, score)}%`;
      meterFill.dataset.tone = v.length < 10 ? 'weak' : (score >= 80 ? 'strong' : 'good');
      if (meterHint) {
        meterHint.textContent = v.length === 0
          ? 'Minimum 10 characters · hashed with BCrypt'
          : (v.length < 10 ? `${10 - v.length} more character(s) needed` : (score >= 80 ? 'Strong password · ready for BCrypt hashing' : 'Meets 10-character requirement'));
      }
    });
  }

  // 7. Interactive Landing Hero Telemetry Nodes
  const telemetryNodes = document.querySelectorAll('[data-telemetry-node]');
  if (telemetryNodes.length) {
    const dot = document.getElementById('inspectorDot');
    const code = document.getElementById('inspectorCode');
    const name = document.getElementById('inspectorName');
    const status = document.getElementById('inspectorStatus');
    const detail = document.getElementById('inspectorDetail');
    const coords = document.getElementById('inspectorCoords');
    const link = document.getElementById('inspectorLink');

    const activateNode = (node) => {
      telemetryNodes.forEach((n) => n.classList.toggle('is-selected', n === node));
      if (code) code.textContent = node.dataset.code || '';
      if (name) name.textContent = node.dataset.name || '';
      if (status) status.textContent = node.dataset.status || '';
      if (detail) detail.textContent = node.dataset.detail || '';
      if (coords) coords.innerHTML = `<i class="bi bi-geo-alt me-1"></i>${node.dataset.coords || ''}`;
      if (dot) dot.className = `float-dot ${node.dataset.tone || 'verdigris'}`;
      if (link && node.dataset.code) link.href = `/assets/${encodeURIComponent(node.dataset.code)}`;
    };

    telemetryNodes.forEach((node) => {
      node.addEventListener('click', () => activateNode(node));
    });
  }

  // 8. Landing Multi-Role Workspace Showcase Tabs
  const roleTabs = document.querySelectorAll('[data-role-tab]');
  if (roleTabs.length) {
    const rolePanels = document.querySelectorAll('[data-role-panel]');
    roleTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.roleTab;
        roleTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        rolePanels.forEach((p) => p.classList.toggle('active', p.dataset.rolePanel === key));
      });
    });
  }

  // 9. Drag-and-Drop File Evidence Dropzone Preview
  document.querySelectorAll('[data-file-dropzone]').forEach((zone) => {
    const input = zone.querySelector('input[type="file"]');
    const preview = zone.querySelector('[data-dropzone-preview]');
    const prompt = zone.querySelector('.dropzone-prompt');
    const img = zone.querySelector('[data-dropzone-img]');
    const nameEl = zone.querySelector('[data-dropzone-name]');
    const sizeEl = zone.querySelector('[data-dropzone-size]');
    const clearBtn = zone.querySelector('[data-dropzone-clear]');
    if (!input) return;

    const formatBytes = (bytes) => bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(2)} MB`;

    const updatePreview = () => {
      const file = input.files?.[0];
      if (!file) {
        preview?.classList.add('d-none');
        prompt?.classList.remove('d-none');
        return;
      }
      if (nameEl) nameEl.textContent = file.name;
      if (sizeEl) sizeEl.textContent = formatBytes(file.size);
      if (img && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => { img.src = String(e.target?.result || ''); };
        reader.readAsDataURL(file);
      }
      prompt?.classList.add('d-none');
      preview?.classList.remove('d-none');
    };

    input.addEventListener('change', updatePreview);
    clearBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      input.value = '';
      updatePreview();
    });
    ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-dragover'); }));
    ['dragleave', 'drop'].forEach((ev) => zone.addEventListener(ev, () => zone.classList.remove('is-dragover')));
  });

  // 10. 1-Click Copy Reference ID Chips
  document.querySelectorAll('[data-copy-text]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copyText;
      if (!text || !navigator.clipboard) return;
      const original = btn.innerHTML;
      try {
        await navigator.clipboard.writeText(text);
        btn.innerHTML = '<i class="bi bi-check2"></i> Copied';
        btn.classList.add('is-copied');
        window.setTimeout(() => {
          btn.innerHTML = original;
          btn.classList.remove('is-copied');
        }, 1600);
      } catch (_) {}
    });
  });

  // 11. Instant Client-Side Table Quick Filter
  document.querySelectorAll('[data-table-filter]').forEach((input) => {
    const table = document.querySelector(input.dataset.tableFilter);
    if (!table) return;
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      table.querySelectorAll('tbody tr').forEach((row) => {
        if (row.querySelector('.empty-state')) return;
        row.classList.toggle('d-none', Boolean(q && !row.textContent.toLowerCase().includes(q)));
      });
    });
  });

  // 12. Subtle Cursor Spotlight & Animated KPI Count-Up
  if (!prefersReducedMotion) {
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', `${e.clientX - r.left}px`);
        card.style.setProperty('--spot-y', `${e.clientY - r.top}px`);
      });
    });

    document.querySelectorAll('[data-countup]').forEach((el) => {
      const target = Number(el.dataset.countup);
      if (!Number.isFinite(target) || target <= 0) return;
      const duration = 650;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  // 13. Character Counter & Toast Auto-Dismiss
  document.querySelectorAll('[data-character-count]').forEach((counter) => {
    const target = document.getElementById(counter.dataset.characterCount);
    if (!target) return;
    const update = () => { counter.textContent = String(target.value.length); };
    target.addEventListener('input', update);
    update();
  });

  document.querySelectorAll('.toast-alert').forEach((alert) => {
    window.setTimeout(() => {
      if (window.bootstrap) bootstrap.Alert.getOrCreateInstance(alert).close();
    }, 6500);
  });

  // 14. Live Citizen Status Auto-Sync (reflects Admin/Worker updates immediately)
  if (document.querySelector('[data-citizen-sync]')) {
    let lastFingerprint = null;
    let inFlight = false;

    const checkCitizenSync = async () => {
      if (inFlight || document.hidden || document.querySelector('dialog[open]')) return;
      inFlight = true;
      try {
        const res = await fetch('/api/citizen/complaints/sync', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        });
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) return;
        const data = await res.json();
        if (typeof data?.fingerprint !== 'string') return;
        if (lastFingerprint === null) {
          lastFingerprint = data.fingerprint;
        } else if (data.fingerprint !== lastFingerprint) {
          window.location.reload();
        }
      } catch (_) {
        // Ignore transient network errors; next poll will retry.
      } finally {
        inFlight = false;
      }
    };

    checkCitizenSync();
    window.setInterval(checkCitizenSync, 4000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) checkCitizenSync();
    });
    window.addEventListener('focus', checkCitizenSync);
  }

  // 15. First-Time Complaint-to-Resolution Walkthrough & Dynamic Progress Background
  const walkthrough = document.querySelector('[data-walkthrough]');
  if (walkthrough) {
    const stageRoot = document.querySelector('[data-walkthrough-stage-root]');
    const bgLayers = stageRoot ? Array.from(stageRoot.querySelectorAll('[data-bg-layer]')) : [];
    const points = Array.from(walkthrough.querySelectorAll('[data-walkthrough-step]'));
    const edges = Array.from(walkthrough.querySelectorAll('[data-walkthrough-edge]'));
    const imgEl = walkthrough.querySelector('[data-walkthrough-img]');
    const statusEl = walkthrough.querySelector('[data-walkthrough-status]');
    const codeEl = walkthrough.querySelector('[data-walkthrough-code]');
    const roleEl = walkthrough.querySelector('[data-walkthrough-role]');
    const titleEl = walkthrough.querySelector('[data-walkthrough-title]');
    const descEl = walkthrough.querySelector('[data-walkthrough-desc]');
    const nextTextEl = walkthrough.querySelector('[data-walkthrough-next-text]');
    const barEl = walkthrough.querySelector('[data-walkthrough-bar]');
    const progressLabelEl = walkthrough.querySelector('[data-walkthrough-progress-label]');
    const counterEl = walkthrough.querySelector('[data-walkthrough-counter]');
    const prevBtn = walkthrough.querySelector('[data-walkthrough-prev]');
    const nextBtn = walkthrough.querySelector('[data-walkthrough-next]');
    const autoBtn = walkthrough.querySelector('[data-walkthrough-autoplay]');

    let currentStep = 0;
    let isPlaying = !prefersReducedMotion;
    let timerId = null;

    const updateAutoButton = () => {
      if (!autoBtn) return;
      autoBtn.setAttribute('aria-pressed', String(isPlaying));
      autoBtn.innerHTML = isPlaying
        ? '<i class="bi bi-pause-fill"></i><span>Auto</span>'
        : '<i class="bi bi-play-fill"></i><span>Play</span>';
    };

    const stopAuto = () => {
      isPlaying = false;
      if (timerId) {
        window.clearInterval(timerId);
        timerId = null;
      }
      updateAutoButton();
    };

    const renderStep = (index) => {
      const point = points[index];
      if (!point) return;
      currentStep = index;

      // Crossfade dynamic background image to match work progress
      bgLayers.forEach((layer) => {
        layer.classList.toggle('is-active', Number(layer.dataset.bgLayer) === index);
      });

      // Highlight picture points & directional pointer arrows
      points.forEach((p, idx) => {
        const active = idx === index;
        p.classList.toggle('is-active', active);
        p.classList.toggle('is-complete', idx < index);
        p.setAttribute('aria-selected', String(active));
      });

      edges.forEach((edge, idx) => {
        edge.classList.toggle('is-active-edge', idx === index);
        edge.classList.toggle('is-passed', idx < index);
      });

      const d = point.dataset;
      if (imgEl && d.stepImg) imgEl.src = d.stepImg;
      if (statusEl) {
        statusEl.textContent = d.stepStatus || '';
        statusEl.className = `walkthrough-stage-status mono ${d.stepTone || 'verdigris'}`;
      }
      if (codeEl) codeEl.textContent = d.stepCode || '';
      if (roleEl) roleEl.textContent = d.stepRole || '';
      if (titleEl) titleEl.textContent = d.stepTitle || '';
      if (descEl) descEl.textContent = d.stepDesc || '';
      if (nextTextEl) nextTextEl.textContent = d.stepNext || '';

      const pct = Number(d.stepPercent || ((index + 1) * 20));
      if (barEl) barEl.style.width = `${pct}%`;
      if (progressLabelEl) progressLabelEl.textContent = `${pct}% PROGRESS`;
      if (counterEl) counterEl.textContent = `POINT 0${index + 1} / 0${points.length}`;

      if (prevBtn) prevBtn.disabled = index === 0;
      if (nextBtn) {
        nextBtn.innerHTML = index === points.length - 1
          ? '<i class="bi bi-arrow-counterclockwise me-1"></i><span>Replay Tour</span>'
          : '<span>Next Point</span><i class="bi bi-arrow-right ms-1"></i>';
      }
    };

    const startAuto = () => {
      if (timerId) window.clearInterval(timerId);
      isPlaying = true;
      updateAutoButton();
      timerId = window.setInterval(() => {
        const nextIdx = (currentStep + 1) % points.length;
        renderStep(nextIdx);
        if (nextIdx === points.length - 1) {
          try { window.localStorage.setItem('civictrack_walkthrough_seen', '1'); } catch (_) {}
        }
      }, 4800);
    };

    points.forEach((point, idx) => {
      point.addEventListener('click', () => {
        stopAuto();
        renderStep(idx);
      });
    });

    prevBtn?.addEventListener('click', () => {
      stopAuto();
      renderStep(Math.max(0, currentStep - 1));
    });

    nextBtn?.addEventListener('click', () => {
      stopAuto();
      renderStep(currentStep === points.length - 1 ? 0 : currentStep + 1);
    });

    autoBtn?.addEventListener('click', () => {
      if (isPlaying) stopAuto();
      else startAuto();
    });

    renderStep(0);
    if (isPlaying) startAuto();
    else updateAutoButton();
  }
})();
