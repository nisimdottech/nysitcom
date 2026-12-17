export function createUI({
  views,
  onSelectView,
  onEnterFromWelcome,
  onToggleLighting,
  onToggleFpsLook,
  onToggleQuality,
  onUploadTvMedia,
  onToggleAudio,
  onResetView,
  onInteractCrosshair,
  onReturnWalkthrough,
}) {
  const viewsBtn = document.getElementById('views-btn');
  const viewsMenu = document.getElementById('views-menu');
  const lightingBtn = document.getElementById('lighting-btn');
  const fpsBtn = document.getElementById('fps-btn');
  const qualityBtn = document.getElementById('quality-btn');
  const tvFileBtn = document.getElementById('tv-file-btn');
  const tvFileInput = document.getElementById('tv-file-input');
  const audioBtn = document.getElementById('audio-btn');
  const resetBtn = document.getElementById('reset-btn');
  const hideBtn = document.getElementById('hide-btn');
  const showBtn = document.getElementById('show-btn');
  const fsBtn = document.getElementById('fs-btn');

  const zoneBadge = document.getElementById('zone-badge');
  const zoneTitle = document.getElementById('zone-title');
  const zoneSub = document.getElementById('zone-sub');

  const aimEl = document.getElementById('aim');
  const promptEl = document.getElementById('prompt');
  const promptActionEl = document.getElementById('prompt-action');
  const hoverTip = document.getElementById('hover-tip');
  const hoverTitleEl = document.getElementById('hover-title');
  const hoverActionEl = document.getElementById('hover-action');
  const actionPopover = document.getElementById('action-popover');
  const popoverTitleEl = document.getElementById('action-popover-title');
  const popoverSubEl = document.getElementById('action-popover-sub');
  const popoverBtnsEl = document.getElementById('action-popover-buttons');
  const captionEl = document.getElementById('caption');
  const legendWalk = document.getElementById('legend-walk');
  const legendOverhead = document.getElementById('legend-overhead');
  const returnWalkBtn = document.getElementById('return-walk-btn');

  const stick = document.getElementById('stick');
  const nub = document.getElementById('nub');

  let captionTimer = null;
  let activeViewIndex = 0;

  if (aimEl) aimEl.hidden = true;

  // Single natural Welcome CTA + Enter/Space shortcut
  const enterBtn = document.getElementById('enter-btn');
  enterBtn?.addEventListener('click', () => onEnterFromWelcome());
  window.addEventListener('keydown', (e) => {
    if (!document.body.classList.contains('entered') && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onEnterFromWelcome();
    }
  });

  // Populate Views dropdown
  const viewButtons = [];
  views.forEach((v, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'view-item';
    btn.dataset.index = String(idx);
    btn.innerHTML = `<span>${v.label}</span>${v.key ? `<kbd>${v.key}</kbd>` : ''}`;
    btn.addEventListener('click', (e) => {
      e.currentTarget?.blur?.();
      closeViewsMenu();
      onSelectView(idx);
    });
    viewsMenu.appendChild(btn);
    viewButtons.push(btn);
  });

  function closeViewsMenu() {
    viewsMenu.classList.remove('open');
    viewsBtn.setAttribute('aria-expanded', 'false');
  }

  viewsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    e.currentTarget?.blur?.();
    const isOpen = viewsMenu.classList.toggle('open');
    viewsBtn.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('click', (e) => {
    if (!viewsMenu.contains(e.target) && e.target !== viewsBtn) {
      closeViewsMenu();
    }
  });

  lightingBtn.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    onToggleLighting();
  });
  fpsBtn?.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    onToggleFpsLook?.();
  });
  qualityBtn?.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    onToggleQuality?.();
  });
  actionPopover?.addEventListener('pointerdown', (e) => e.stopPropagation());
  actionPopover?.addEventListener('click', (e) => e.stopPropagation());
  tvFileBtn.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    tvFileInput.click();
  });
  tvFileInput.addEventListener('change', (e) => {
    if (e.target.files?.length) {
      onUploadTvMedia(e.target.files);
      tvFileInput.value = '';
    }
  });
  audioBtn.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    onToggleAudio();
  });
  resetBtn.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    onResetView();
  });
  returnWalkBtn.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    onReturnWalkthrough();
  });
  promptEl.addEventListener('click', (e) => {
    e.stopPropagation();
    e.currentTarget?.blur?.();
    onInteractCrosshair();
  });

  function setHudHidden(hidden) {
    document.body.classList.toggle('hud-hidden', hidden);
    if (hidden) closeViewsMenu();
  }

  hideBtn.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    setHudHidden(true);
  });
  showBtn.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    setHudHidden(false);
  });

  fsBtn.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  function dismissWelcome() {
    document.body.classList.add('entered');
  }

  function setLocationZone(zoneKey) {
    if (zoneKey === 'dollhouse') {
      zoneBadge.textContent = '19·20';
      zoneTitle.textContent = '90 Bedford St';
      zoneSub.textContent = 'DOLLHOUSE BLUEPRINT';
    } else if (zoneKey === 'hallway') {
      zoneBadge.textContent = '5F';
      zoneTitle.textContent = 'Shared Hallway';
      zoneSub.textContent = 'BETWEEN APT 19 & APT 20';
    } else if (zoneKey === 'apt19') {
      zoneBadge.textContent = '19';
      zoneTitle.textContent = "Chandler & Joey's";
      zoneSub.textContent = 'APT 19 · GREENWICH VILLAGE';
    } else {
      zoneBadge.textContent = '20';
      zoneTitle.textContent = "Monica & Rachel's";
      zoneSub.textContent = 'APT 20 · GREENWICH VILLAGE';
    }
  }

  function setActiveView(idx, isOverhead) {
    activeViewIndex = idx;
    viewButtons.forEach((b, i) => b.classList.toggle('active', i === idx));
    document.body.classList.toggle('overhead-mode', isOverhead);
    legendWalk.hidden = isOverhead;
    legendOverhead.hidden = !isOverhead;
    aimEl.hidden = isOverhead || !fpsBtn?.classList.contains('is-active');
    if (isOverhead) {
      promptEl.classList.remove('visible');
      setLocationZone('dollhouse');
    }
  }

  function setLightingMode(isEvening) {
    lightingBtn.classList.toggle('is-evening', isEvening);
    lightingBtn.title = isEvening ? 'Switch to Afternoon Daylight (T)' : 'Switch to Cozy Evening (T)';
    lightingBtn.querySelector('.pill-label').textContent = isEvening ? 'Evening' : 'Afternoon';
  }

  function setFpsLookActive(active) {
    if (!fpsBtn) return;
    fpsBtn.classList.toggle('is-active', active);
    fpsBtn.querySelector('.pill-label').textContent = active ? 'FPS On' : 'Free Look';
    if (aimEl) aimEl.hidden = !active;
    if (!active) promptEl.classList.remove('visible');
  }

  function setQualityMode(isUltra) {
    if (!qualityBtn) return;
    qualityBtn.classList.toggle('is-ultra', isUltra);
    qualityBtn.querySelector('.pill-label').textContent = isUltra ? 'Ultra AO' : 'High';
  }

  function hideActionPopover() {
    if (actionPopover) actionPopover.hidden = true;
  }

  function showActionPopover({ title, subtitle = '', x, y, actions }) {
    if (!actionPopover || !actions?.length) return;
    popoverTitleEl.textContent = title || '';
    popoverSubEl.textContent = subtitle || '';
    popoverSubEl.hidden = !subtitle;
    popoverBtnsEl.innerHTML = '';

    for (const act of actions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = act.primary ? 'popover-action-btn primary' : 'popover-action-btn';
      btn.textContent = act.label;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.currentTarget?.blur?.();
        hideActionPopover();
        act.onSelect?.();
      });
      popoverBtnsEl.appendChild(btn);
    }

    actionPopover.hidden = false;
    const rect = actionPopover.getBoundingClientRect();
    const px = Math.min(Math.max(16, x + 12), window.innerWidth - Math.max(190, rect.width) - 16);
    const py = Math.min(Math.max(16, y - 16), window.innerHeight - Math.max(110, rect.height) - 16);
    actionPopover.style.transform = `translate3d(${px}px, ${py}px, 0)`;
  }

  function setMuted(muted) {
    audioBtn.classList.toggle('is-muted', muted);
    audioBtn.setAttribute('aria-pressed', String(!muted));
    audioBtn.title = muted ? 'Unmute audio (M)' : 'Mute audio (M)';
  }

  function showCaption(text) {
    if (!text) return;
    captionEl.textContent = text;
    captionEl.classList.add('visible');
    if (captionTimer) window.clearTimeout(captionTimer);
    captionTimer = window.setTimeout(() => {
      captionEl.classList.remove('visible');
    }, 3800);
  }

  function setAimTarget(target) {
    if (!target) {
      promptEl.classList.remove('visible');
      return;
    }
    promptActionEl.textContent = `${target.name} · ${target.getActionLabel()}`;
    promptEl.setAttribute('aria-label', `${target.getActionLabel()} ${target.name}`);
    promptEl.classList.add('visible');
  }

  function setHoverTarget(target, x, y) {
    if (!target) {
      hoverTip.classList.remove('visible');
      return;
    }
    hoverTitleEl.textContent = target.name;
    hoverActionEl.textContent = target.getActionLabel();
    const pad = 16;
    const tipX = Math.min(window.innerWidth - 240, x + pad);
    const tipY = Math.max(16, y - 42);
    hoverTip.style.transform = `translate3d(${tipX}px, ${tipY}px, 0)`;
    hoverTip.classList.add('visible');
  }

  // Touch Virtual Thumbstick
  const stickInput = { x: 0, y: 0 };
  if (window.matchMedia('(pointer: coarse)').matches) {
    stick.hidden = false;
    let stickPid = null;
    let originX = 0;
    let originY = 0;
    const maxR = 38;

    stick.addEventListener('pointerdown', (e) => {
      stickPid = e.pointerId;
      const rect = stick.getBoundingClientRect();
      originX = rect.left + rect.width / 2;
      originY = rect.top + rect.height / 2;
      stick.setPointerCapture(e.pointerId);
    });

    stick.addEventListener('pointermove', (e) => {
      if (e.pointerId !== stickPid) return;
      let dx = e.clientX - originX;
      let dy = e.clientY - originY;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      nub.style.transform = `translate(${dx}px, ${dy}px)`;
      stickInput.x = dx / maxR;
      stickInput.y = dy / maxR;
    });

    const resetStick = (e) => {
      if (e.pointerId !== stickPid) return;
      stickPid = null;
      nub.style.transform = 'translate(0px, 0px)';
      stickInput.x = 0;
      stickInput.y = 0;
    };
    stick.addEventListener('pointerup', resetStick);
    stick.addEventListener('pointercancel', resetStick);
  }

  return {
    dismissWelcome,
    setLocationZone,
    setActiveView,
    setLightingMode,
    setFpsLookActive,
    setQualityMode,
    showActionPopover,
    hideActionPopover,
    isPopoverOpen: () => Boolean(actionPopover && !actionPopover.hidden),
    setMuted,
    showCaption,
    setAimTarget,
    setHoverTarget,
    setHudHidden,
    closeViewsMenu,
    isHudHidden: () => document.body.classList.contains('hud-hidden'),
    stickInput,
    getActiveViewIndex: () => activeViewIndex,
  };
}
