/* ==========================================================================
   GIOIA: Book-Opening Choreography, Multi-Plane Dioramas & Scroll Motion
   Strictly honors prefers-reduced-motion. Zero color literals, transform-only.
   ========================================================================== */

const REDUCED_MOTION_MEDIA = '(prefers-reduced-motion: reduce)';
const FINE_POINTER_MEDIA = '(hover: hover) and (pointer: fine)';
const DESKTOP_MEDIA = '(min-width: 769px)';
const ESENCIA_OPEN_PROGRESS = 0.85;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function setDashedRouteProgress(path, totalLength, progress, dash = 6, gap = 6) {
  const p = clamp(progress, 0, 1);
  if (p <= 0.001) {
    path.style.strokeDasharray = `0 ${Math.ceil(totalLength + 20)}`;
    path.style.strokeDashoffset = '0';
    return;
  }
  if (p >= 0.999) {
    path.style.strokeDasharray = `${dash} ${gap}`;
    path.style.strokeDashoffset = '0';
    return;
  }

  const drawn = totalLength * p;
  const period = dash + gap;
  const fullPairs = Math.floor(drawn / period);
  const rem = drawn - fullPairs * period;
  const parts = [];

  for (let i = 0; i < fullPairs; i += 1) {
    parts.push(dash, gap);
  }

  if (rem > 0) {
    parts.push(rem <= dash ? rem.toFixed(1) : dash);
    parts.push((totalLength + period).toFixed(1));
  } else {
    if (parts.length > 0) parts.pop();
    parts.push((totalLength + period).toFixed(1));
  }

  path.style.strokeDasharray = parts.join(' ');
  path.style.strokeDashoffset = '0';
}

/* --------------------------------------------------------------------------
   1. Pointer Depth Helper (desktop fine pointers, self-stopping rAF lerp)
   -------------------------------------------------------------------------- */
function bindPointerDepth(hostEl, targetEl, { prefix, reducedMotionQuery, desktopQuery }) {
  if (!hostEl || !targetEl) return () => {};

  const finePointerQuery = window.matchMedia(FINE_POINTER_MEDIA);
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let rafId = 0;

  const isEnabled = () =>
    !reducedMotionQuery.matches && desktopQuery.matches && finePointerQuery.matches;

  const writeVars = (x, y) => {
    targetEl.style.setProperty(`--${prefix}-px`, x.toFixed(3));
    targetEl.style.setProperty(`--${prefix}-py`, y.toFixed(3));
  };

  const reset = () => {
    targetX = 0;
    targetY = 0;
    currentX = 0;
    currentY = 0;
    writeVars(0, 0);
  };

  const step = () => {
    rafId = 0;
    if (!isEnabled()) {
      reset();
      return;
    }

    currentX += (targetX - currentX) * 0.14;
    currentY += (targetY - currentY) * 0.14;
    writeVars(currentX, currentY);

    if (
      Math.abs(targetX - currentX) > 0.004 ||
      Math.abs(targetY - currentY) > 0.004
    ) {
      rafId = window.requestAnimationFrame(step);
    }
  };

  const schedule = () => {
    if (!rafId) rafId = window.requestAnimationFrame(step);
  };

  const onPointerMove = (event) => {
    if (!isEnabled()) return;
    const rect = hostEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    targetX = clamp(nx, -1, 1);
    targetY = clamp(ny, -1, 1);
    schedule();
  };

  const onPointerLeave = () => {
    if (!isEnabled()) return;
    targetX = 0;
    targetY = 0;
    schedule();
  };

  writeVars(0, 0);
  hostEl.addEventListener('pointermove', onPointerMove, { passive: true });
  hostEl.addEventListener('pointerleave', onPointerLeave, { passive: true });

  return () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    hostEl.removeEventListener('pointermove', onPointerMove);
    hostEl.removeEventListener('pointerleave', onPointerLeave);
    reset();
  };
}

/* --------------------------------------------------------------------------
   2. Reveal Helpers (jump-safe; never leaves content hidden)
   -------------------------------------------------------------------------- */
function revealAllElements(elements) {
  elements.forEach((el) => el.classList.add('is-revealed'));
}

function initScrollReveals(revealEls, isReduced) {
  if (!revealEls.length) return () => {};

  if (isReduced || !('IntersectionObserver' in window)) {
    revealAllElements(revealEls);
    return () => {};
  }

  const pending = new Set(revealEls);
  let ticking = false;
  let cleaned = false;

  const detachListeners = () => {
    if (cleaned) return;
    cleaned = true;
    window.removeEventListener('scroll', onViewportChange);
    window.removeEventListener('resize', onViewportChange);
    window.removeEventListener('hashchange', onViewportChange);
  };

  const revealElement = (el) => {
    if (!pending.has(el)) return;
    el.classList.add('is-revealed');
    pending.delete(el);
    observer.unobserve(el);
  };

  const sweepPending = () => {
    ticking = false;
    if (!pending.size) {
      observer.disconnect();
      detachListeners();
      return;
    }

    const vh = window.innerHeight || document.documentElement.clientHeight;
    pending.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.96) {
        revealElement(el);
      }
    });

    if (!pending.size) {
      observer.disconnect();
      detachListeners();
    }
  };

  const onViewportChange = () => {
    if (ticking || !pending.size) return;
    ticking = true;
    window.requestAnimationFrame(sweepPending);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        revealElement(entry.target);
      });
      sweepPending();
    },
    {
      rootMargin: '0px 0px -8% 0px',
      threshold: 0.08,
    }
  );

  // Initial pass reveals visible and jumped-past elements immediately.
  pending.forEach((el) => observer.observe(el));
  sweepPending();

  if (pending.size) {
    window.addEventListener('scroll', onViewportChange, { passive: true });
    window.addEventListener('resize', onViewportChange, { passive: true });
    window.addEventListener('hashchange', onViewportChange, { passive: true });
  }

  return () => {
    observer.disconnect();
    detachListeners();
    revealAllElements(revealEls);
  };
}

/* --------------------------------------------------------------------------
   3. Staggered Hero Entrance (keeps headline visibly legible at rest)
   -------------------------------------------------------------------------- */
function initHeroEntrance(isReduced) {
  const track = document.querySelector('[data-book-track]');
  const heroItems = Array.from(document.querySelectorAll('[data-hero-item]'));

  if (isReduced) {
    if (track) track.classList.add('is-revealed');
    revealAllElements(heroItems);
    return;
  }

  window.requestAnimationFrame(() => {
    if (track) track.classList.add('is-revealed');
    heroItems.forEach((item, index) => {
      window.setTimeout(() => {
        item.classList.add('is-revealed');
      }, index * 85);
    });
  });
}

/* --------------------------------------------------------------------------
   4. Top-Bound 3D Spiral Notebook Opening Choreography
   -------------------------------------------------------------------------- */
function initBookOpening(reducedMotionQuery, desktopQuery) {
  const track = document.querySelector('[data-book-track]');
  const spread = document.querySelector('[data-book-spread]');
  const coverFront = document.querySelector('.book-cover__front');
  const coverDiorama = document.querySelector('[data-diorama="italia-cover"]');
  if (!track) return () => {};

  const isPinnedMode = () => desktopQuery.matches && !reducedMotionQuery.matches;

  const resetCoverDepth = () => {
    if (!coverDiorama) return;
    coverDiorama.style.setProperty('--italia-px', '0');
    coverDiorama.style.setProperty('--italia-py', '0');
  };

  const writeProgress = (bookProgress) => {
    const bp = clamp(bookProgress, 0, 1).toFixed(4);
    track.style.setProperty('--book-progress', bp);
    const isOpen = bookProgress >= 0.6;
    const isFlipping = bookProgress > 0.04;
    track.classList.toggle('is-book-open', isOpen);
    if (coverDiorama) {
      coverDiorama.classList.toggle('is-flipping', isFlipping);
      if (isFlipping) resetCoverDepth();
    }
    if (spread && bookProgress >= 0.25) {
      spread.querySelectorAll('[data-reveal]').forEach((el) => {
        el.classList.add('is-revealed');
      });
    }
  };

  let ticking = false;

  const updateFromScroll = () => {
    ticking = false;
    if (!isPinnedMode()) {
      writeProgress(0);
      return;
    }

    const rect = track.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - window.innerHeight);
    const progress = clamp(-rect.top / scrollable, 0, 1);
    writeProgress(progress);
  };

  const onScrollOrResize = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateFromScroll);
  };

  const getEsenciaScrollY = () => {
    const trackTop = window.scrollY + track.getBoundingClientRect().top;
    const scrollable = Math.max(0, track.offsetHeight - window.innerHeight);
    return Math.round(trackTop + scrollable * ESENCIA_OPEN_PROGRESS);
  };

  const onEsenciaClick = (event) => {
    if (!isPinnedMode()) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href="#esencia"]');
    if (!link) return;

    event.preventDefault();
    window.scrollTo({
      top: getEsenciaScrollY(),
      behavior: 'smooth',
    });
    if (window.location.hash !== '#esencia') {
      window.history.replaceState(null, '', '#esencia');
    }
  };

  const cleanupCoverPointer = bindPointerDepth(coverFront, coverDiorama, {
    prefix: 'italia',
    reducedMotionQuery,
    desktopQuery,
  });

  if (reducedMotionQuery.matches) {
    writeProgress(0);
    cleanupCoverPointer();
    return () => {};
  }

  // Handle direct deep-link to #esencia on desktop pinned mode.
  if (window.location.hash === '#esencia' && isPinnedMode()) {
    window.requestAnimationFrame(() => {
      window.scrollTo({
        top: getEsenciaScrollY(),
        behavior: 'auto',
      });
      updateFromScroll();
    });
  } else {
    updateFromScroll();
  }

  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize, { passive: true });
  document.addEventListener('click', onEsenciaClick);

  const onDesktopChange = () => {
    updateFromScroll();
  };
  if (typeof desktopQuery.addEventListener === 'function') {
    desktopQuery.addEventListener('change', onDesktopChange);
  }

  return () => {
    window.removeEventListener('scroll', onScrollOrResize);
    window.removeEventListener('resize', onScrollOrResize);
    document.removeEventListener('click', onEsenciaClick);
    if (typeof desktopQuery.removeEventListener === 'function') {
      desktopQuery.removeEventListener('change', onDesktopChange);
    }
    cleanupCoverPointer();
    writeProgress(0);
  };
}

/* --------------------------------------------------------------------------
   5. #sede Balcony Window Parallax & Folded Map Ink Route
   -------------------------------------------------------------------------- */
function initSedeDiorama(reducedMotionQuery, desktopQuery) {
  const sedeSection = document.querySelector('#sede');
  const sedeDiorama = document.querySelector('[data-diorama="sede"]');
  const mapRoute = document.querySelector('[data-map-route]');
  if (!sedeSection || !sedeDiorama) return () => {};

  let routeLength = 0;
  if (mapRoute && typeof mapRoute.getTotalLength === 'function') {
    try {
      routeLength = mapRoute.getTotalLength();
    } catch {
      routeLength = 0;
    }
  }

  const writeSedeState = (sedeP, routeP) => {
    const p = clamp(sedeP, -1, 1).toFixed(4);
    sedeSection.style.setProperty('--sede-p', p);
    sedeDiorama.style.setProperty('--sede-p', p);
    if (mapRoute && routeLength > 0) {
      setDashedRouteProgress(mapRoute, routeLength, routeP, 6, 6);
    }
  };

  let ticking = false;

  const updateFromScroll = () => {
    ticking = false;
    if (reducedMotionQuery.matches) {
      writeSedeState(0, 1);
      return;
    }

    const rect = sedeSection.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const centerDelta =
      (vh * 0.5 - (rect.top + rect.height * 0.5)) /
      Math.max(1, (vh + rect.height) * 0.5);

    const routeStart = vh * 0.9;
    const routeEnd = vh * 0.22;
    const routeProgress = (routeStart - rect.top) / Math.max(1, routeStart - routeEnd);

    writeSedeState(centerDelta, routeProgress);
  };

  const onScrollOrResize = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateFromScroll);
  };

  const cleanupPointer = bindPointerDepth(sedeDiorama, sedeDiorama, {
    prefix: 'sede',
    reducedMotionQuery,
    desktopQuery,
  });

  if (reducedMotionQuery.matches) {
    writeSedeState(0, 1);
    cleanupPointer();
    return () => {};
  }

  updateFromScroll();
  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize, { passive: true });

  return () => {
    window.removeEventListener('scroll', onScrollOrResize);
    window.removeEventListener('resize', onScrollOrResize);
    cleanupPointer();
    writeSedeState(0, 1);
  };
}

/* --------------------------------------------------------------------------
   6. Scroll-Linked Dashed Airmail Route & Paper Plane (getPointAtLength)
   -------------------------------------------------------------------------- */
function initJourneyRoute(reducedMotionQuery) {
  const route = document.querySelector('[data-journey-route]');
  const path = document.querySelector('[data-journey-path]');
  const plane = document.querySelector('[data-journey-plane]');
  if (!route || !path || !plane || typeof path.getTotalLength !== 'function') {
    return () => {};
  }

  let pathLength = 0;
  try {
    pathLength = path.getTotalLength();
  } catch {
    return () => {};
  }
  if (!pathLength) return () => {};

  path.style.strokeDasharray = `${pathLength}`;

  const renderAtProgress = (progress) => {
    const p = clamp(progress, 0, 1);
    const offset = pathLength * (1 - p);
    path.style.strokeDashoffset = `${offset.toFixed(2)}`;

    const distance = pathLength * p;
    const point = path.getPointAtLength(distance);
    const prev = path.getPointAtLength(Math.max(0, distance - 2));
    const next = path.getPointAtLength(Math.min(pathLength, distance + 2));
    const angle = (Math.atan2(next.y - prev.y, next.x - prev.x) * 180) / Math.PI;

    plane.setAttribute(
      'transform',
      `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)}) rotate(${angle.toFixed(1)})`
    );
  };

  let ticking = false;
  let active = false;

  const updateFromScroll = () => {
    ticking = false;
    if (reducedMotionQuery.matches) {
      renderAtProgress(1);
      return;
    }

    const rect = route.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const start = vh * 0.88;
    const end = vh * 0.28;
    const progress = (start - rect.top) / Math.max(1, start - end);
    renderAtProgress(progress);
  };

  const onScrollOrResize = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateFromScroll);
  };

  if (reducedMotionQuery.matches) {
    renderAtProgress(1);
    return () => {};
  }

  active = true;
  updateFromScroll();
  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize, { passive: true });

  return () => {
    if (!active) return;
    active = false;
    window.removeEventListener('scroll', onScrollOrResize);
    window.removeEventListener('resize', onScrollOrResize);
    renderAtProgress(1);
  };
}

function initJourneyDiorama(reducedMotionQuery, desktopQuery) {
  const journey = document.querySelector('#recorrido');
  const diorama = document.querySelector('[data-diorama="costa-journey"]');
  if (!journey || !diorama) return () => {};

  const writeScroll = (progress) => {
    diorama.style.setProperty('--costa-p', clamp(progress, 0, 1).toFixed(4));
  };

  let ticking = false;
  const updateFromScroll = () => {
    ticking = false;
    if (reducedMotionQuery.matches) {
      writeScroll(0);
      return;
    }
    const rect = journey.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const progress = (vh - rect.top) / Math.max(1, vh + rect.height);
    writeScroll(progress);
  };

  const onScrollOrResize = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateFromScroll);
  };

  const cleanupPointer = bindPointerDepth(diorama, diorama, {
    prefix: 'costa',
    reducedMotionQuery,
    desktopQuery,
  });

  if (reducedMotionQuery.matches) {
    writeScroll(0);
    cleanupPointer();
    return () => {};
  }

  updateFromScroll();
  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize, { passive: true });

  return () => {
    window.removeEventListener('scroll', onScrollOrResize);
    window.removeEventListener('resize', onScrollOrResize);
    cleanupPointer();
    writeScroll(0);
  };
}

export function initMotion() {
  const reducedMotionQuery = window.matchMedia(REDUCED_MOTION_MEDIA);
  const desktopQuery = window.matchMedia(DESKTOP_MEDIA);
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));

  const isReduced = reducedMotionQuery.matches;
  if (!isReduced) {
    document.documentElement.classList.add('has-motion');
  }

  initHeroEntrance(isReduced);
  const cleanupReveals = initScrollReveals(revealEls, isReduced);
  const cleanupBook = initBookOpening(reducedMotionQuery, desktopQuery);
  const cleanupSede = initSedeDiorama(reducedMotionQuery, desktopQuery);
  const cleanupJourney = initJourneyRoute(reducedMotionQuery);
  const cleanupJourneyDiorama = initJourneyDiorama(reducedMotionQuery, desktopQuery);

  const onMotionPreferenceChange = (event) => {
    if (event.matches) {
      document.documentElement.classList.remove('has-motion');
      cleanupReveals();
      cleanupBook();
      cleanupSede();
      cleanupJourney();
      cleanupJourneyDiorama();
    }
  };

  if (typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', onMotionPreferenceChange);
  }
}
