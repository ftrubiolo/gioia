/* ==========================================================================
   GIOIA: Interactive Controls & Client-Side Flows
   Clean ES module, zero external dependencies, zero hardcoded colors.
   ========================================================================== */

import { LEVEL_LABELS, MODALITIES, POSTCARDS, getCourseView } from './data.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DESKTOP_MEDIA = '(min-width: 769px)';
const REDUCED_MOTION_MEDIA = '(prefers-reduced-motion: reduce)';
const SCROLL_THRESHOLD = 24;
const MAX_MESSAGE_LENGTH = 1000;

function prefersReducedMotion() {
  return window.matchMedia(REDUCED_MOTION_MEDIA).matches;
}

function pulseClass(element, className, durationMs = 280) {
  if (!element || prefersReducedMotion()) return;
  element.classList.remove(className);
  // Trigger reflow so repeated rapid switches replay the transition cleanly.
  void element.offsetWidth;
  element.classList.add(className);
  window.clearTimeout(element._pulseTimer);
  element._pulseTimer = window.setTimeout(() => {
    element.classList.remove(className);
  }, durationMs);
}

/* --------------------------------------------------------------------------
   1. Sticky Header Scrolled State
   -------------------------------------------------------------------------- */
function initStickyHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  let ticking = false;

  const update = () => {
    header.classList.toggle('is-scrolled', window.scrollY > SCROLL_THRESHOLD);
    ticking = false;
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };

  update();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* --------------------------------------------------------------------------
   2. Mobile Navigation Drawer
   -------------------------------------------------------------------------- */
function initMobileNav() {
  const header = document.querySelector('[data-header]');
  const toggle = document.querySelector('[data-nav-toggle]');
  const drawer = document.querySelector('[data-nav-drawer]');
  if (!header || !toggle || !drawer) return;

  const links = drawer.querySelectorAll('[data-nav-link]');
  const desktopQuery = window.matchMedia(DESKTOP_MEDIA);
  let isOpen = false;

  const setOpen = (nextOpen, { restoreFocus = false } = {}) => {
    isOpen = nextOpen;
    drawer.hidden = !nextOpen;
    drawer.classList.toggle('is-open', nextOpen);
    toggle.classList.toggle('is-open', nextOpen);
    header.classList.toggle('is-nav-open', nextOpen);
    toggle.setAttribute('aria-expanded', String(nextOpen));
    toggle.setAttribute(
      'aria-label',
      nextOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
    );

    if (!nextOpen && restoreFocus) {
      toggle.focus();
    }
  };

  toggle.addEventListener('click', () => {
    setOpen(!isOpen);
  });

  links.forEach((link) => {
    link.addEventListener('click', () => {
      if (isOpen) setOpen(false);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      setOpen(false, { restoreFocus: true });
    }
  });

  document.addEventListener('click', (event) => {
    if (!isOpen) return;
    if (!header.contains(event.target)) {
      setOpen(false);
    }
  });

  const handleDesktopChange = (event) => {
    if (event.matches && isOpen) {
      setOpen(false);
    }
  };

  if (typeof desktopQuery.addEventListener === 'function') {
    desktopQuery.addEventListener('change', handleDesktopChange);
  }
}

/* --------------------------------------------------------------------------
   Keyboard roving helper for radiogroups and tablists
   -------------------------------------------------------------------------- */
function bindRovingArrowKeys(items, onSelect) {
  items.forEach((item, index) => {
    item.addEventListener('keydown', (event) => {
      let nextIndex = -1;

      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        nextIndex = (index + 1) % items.length;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        nextIndex = (index - 1 + items.length) % items.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = items.length - 1;
      }

      if (nextIndex === -1) return;
      event.preventDefault();
      items[nextIndex].focus();
      onSelect(nextIndex);
    });
  });
}

/* --------------------------------------------------------------------------
   3. Interactive Modalidad & Nivel Explorer
   -------------------------------------------------------------------------- */
function initCourseExplorer(onPrefillContact) {
  const modalityGroup = document.querySelector('[data-modality-group]');
  const levelTablist = document.querySelector('[data-level-tabs]');
  const panel = document.querySelector('[data-course-panel]');
  if (!modalityGroup || !levelTablist || !panel) return;

  const modalityButtons = Array.from(modalityGroup.querySelectorAll('[data-modality]'));
  const levelTabs = Array.from(levelTablist.querySelectorAll('[data-level]'));
  if (!modalityButtons.length || !levelTabs.length) return;

  const titleEl = panel.querySelector('[data-course-title]');
  const summaryEl = panel.querySelector('[data-course-summary]');
  const modeLabelEl = panel.querySelector('[data-course-mode-label]');
  const modeDetailEl = panel.querySelector('[data-course-mode-detail]');
  const rhythmEl = panel.querySelector('[data-course-rhythm]');
  const focusEl = panel.querySelector('[data-course-focus]');
  const phrasesListEl = panel.querySelector('[data-course-phrases]');
  const noteEl = panel.querySelector('[data-course-note]');
  const ctaEl = panel.querySelector('[data-course-cta]');

  let activeModality =
    modalityButtons.find((btn) => btn.getAttribute('aria-checked') === 'true')?.dataset.modality ||
    modalityButtons[0].dataset.modality;
  let activeLevel =
    levelTabs.find((tab) => tab.getAttribute('aria-selected') === 'true')?.dataset.level ||
    levelTabs[0].dataset.level;

  const syncModalityButtons = () => {
    modalityButtons.forEach((btn) => {
      const active = btn.dataset.modality === activeModality;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
      btn.setAttribute('tabindex', active ? '0' : '-1');
    });
  };

  const syncLevelTabs = () => {
    levelTabs.forEach((tab) => {
      const active = tab.dataset.level === activeLevel;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.setAttribute('tabindex', active ? '0' : '-1');
      if (active && tab.id) {
        panel.setAttribute('aria-labelledby', tab.id);
      }
    });
  };

  const renderPhrases = (phrases) => {
    if (!phrasesListEl) return;
    const fragment = document.createDocumentFragment();
    phrases.forEach(({ it, es }) => {
      const item = document.createElement('li');
      item.className = 'course-spread__phrase';

      const italianSpan = document.createElement('span');
      italianSpan.className = 'course-spread__phrase-it';
      italianSpan.textContent = it;

      const spanishSpan = document.createElement('span');
      spanishSpan.className = 'course-spread__phrase-es';
      spanishSpan.textContent = es;

      item.append(italianSpan, spanishSpan);
      fragment.appendChild(item);
    });
    phrasesListEl.replaceChildren(fragment);
  };

  const renderPanel = ({ animate = true } = {}) => {
    const { modality, course, ctaLabel } = getCourseView(activeModality, activeLevel);

    if (titleEl) titleEl.textContent = course.title;
    if (summaryEl) summaryEl.textContent = course.summary;
    if (modeLabelEl) modeLabelEl.textContent = modality.label;
    if (modeDetailEl) modeDetailEl.textContent = modality.detail;
    if (rhythmEl) rhythmEl.textContent = `${course.rhythm} ${modality.rhythmHint}`;
    if (focusEl) focusEl.textContent = course.focus;
    if (noteEl) noteEl.textContent = course.note;
    renderPhrases(course.phrases);

    if (ctaEl) {
      ctaEl.textContent = ctaLabel;
      ctaEl.dataset.prefillModality = modality.id;
      ctaEl.dataset.prefillLevel = course.id;
    }

    if (animate) {
      pulseClass(panel, 'is-updating', 320);
    }
  };

  const selectModalityByIndex = (index) => {
    const next = modalityButtons[index]?.dataset.modality;
    if (!next || next === activeModality) return;
    activeModality = next;
    syncModalityButtons();
    renderPanel({ animate: true });
  };

  const selectLevelByIndex = (index) => {
    const next = levelTabs[index]?.dataset.level;
    if (!next || next === activeLevel) return;
    activeLevel = next;
    syncLevelTabs();
    renderPanel({ animate: true });
  };

  modalityButtons.forEach((btn, index) => {
    btn.addEventListener('click', () => selectModalityByIndex(index));
  });
  bindRovingArrowKeys(modalityButtons, selectModalityByIndex);

  levelTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectLevelByIndex(index));
  });
  bindRovingArrowKeys(levelTabs, selectLevelByIndex);

  if (ctaEl && typeof onPrefillContact === 'function') {
    ctaEl.addEventListener('click', () => {
      onPrefillContact({
        modality: ctaEl.dataset.prefillModality || activeModality,
        level: ctaEl.dataset.prefillLevel || activeLevel,
      });
    });
  }

  syncModalityButtons();
  syncLevelTabs();
  renderPanel({ animate: false });
}

/* --------------------------------------------------------------------------
   4. Interactive Cartoline d'Italia Postcard Deck
   -------------------------------------------------------------------------- */
function initPostcardDeck() {
  const tablist = document.querySelector('[data-postcard-tabs]');
  const cardEl = document.querySelector('[data-postcard-flip]');
  if (!tablist || !cardEl || !POSTCARDS.length) return;

  const tabs = Array.from(tablist.querySelectorAll('[data-postcard-id]'));
  const prevBtn = document.querySelector('[data-postcard-prev]');
  const nextBtn = document.querySelector('[data-postcard-next]');
  const statusEl = document.querySelector('[data-postcard-status]');

  const frontFace = cardEl.querySelector('.postcard__front');
  const backFace = cardEl.querySelector('.postcard__back');
  const imgEl = cardEl.querySelector('[data-postcard-img]');
  const phraseEl = cardEl.querySelector('[data-postcard-phrase]');
  const frontNoteEl = cardEl.querySelector('[data-postcard-front-note]');
  const meaningEl = cardEl.querySelector('[data-postcard-meaning]');
  const contextEl = cardEl.querySelector('[data-postcard-context]');
  const exampleEl = cardEl.querySelector('[data-postcard-example]');
  const pronunciationEl = cardEl.querySelector('[data-postcard-pronunciation]');
  const usageEl = cardEl.querySelector('[data-postcard-usage]');

  let activeIndex = 0;
  let isFlipped = false;

  const updateStatus = () => {
    const card = POSTCARDS[activeIndex];
    if (!statusEl || !card) return;
    const position = `Postal ${activeIndex + 1} de ${POSTCARDS.length}: ${card.tabLabel}`;
    statusEl.textContent = isFlipped
      ? `${position} (dorso). Tocá la postal para volver al frente.`
      : `${position}. Tocá la postal para girarla.`;
  };

  const setFlipped = (nextFlipped) => {
    isFlipped = nextFlipped;
    cardEl.classList.toggle('is-flipped', nextFlipped);
    cardEl.setAttribute('aria-pressed', String(nextFlipped));
    cardEl.setAttribute(
      'aria-label',
      nextFlipped
        ? 'Dar vuelta la postal para volver al frente ilustrado'
        : 'Dar vuelta la postal para ver el significado y la nota cultural'
    );

    if (frontFace) frontFace.setAttribute('aria-hidden', String(nextFlipped));
    if (backFace) backFace.setAttribute('aria-hidden', String(!nextFlipped));
    updateStatus();
  };

  const renderCard = (index, { animate = true } = {}) => {
    const normalized = (index + POSTCARDS.length) % POSTCARDS.length;
    activeIndex = normalized;
    const card = POSTCARDS[normalized];
    if (!card) return;

    tabs.forEach((tab) => {
      const active = tab.dataset.postcardId === card.id;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.setAttribute('tabindex', active ? '0' : '-1');
    });

    cardEl.dataset.postcardLayout = card.layout;
    cardEl.dataset.postcardCurrent = card.id;

    if (imgEl) {
      imgEl.src = card.image;
      imgEl.alt = card.imageAlt;
      imgEl.width = card.imageWidth;
      imgEl.height = card.imageHeight;
      imgEl.style.objectPosition = card.objectPosition || '50% 50%';
    }

    if (phraseEl) phraseEl.textContent = card.phrase;
    if (frontNoteEl) frontNoteEl.textContent = card.frontNote;
    if (meaningEl) meaningEl.textContent = card.meaning;
    if (contextEl) contextEl.textContent = card.context;
    if (exampleEl) exampleEl.textContent = card.example;
    if (pronunciationEl) pronunciationEl.textContent = card.pronunciation;
    if (usageEl) usageEl.textContent = card.usage;

    setFlipped(false);

    if (animate) {
      pulseClass(cardEl, 'is-switching', 300);
    }
  };

  cardEl.addEventListener('click', () => {
    setFlipped(!isFlipped);
  });

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetIndex = POSTCARDS.findIndex((item) => item.id === tab.dataset.postcardId);
      if (targetIndex === -1 || targetIndex === activeIndex) return;
      renderCard(targetIndex, { animate: true });
    });
  });

  bindRovingArrowKeys(tabs, (tabIndex) => {
    const id = tabs[tabIndex]?.dataset.postcardId;
    const targetIndex = POSTCARDS.findIndex((item) => item.id === id);
    if (targetIndex !== -1 && targetIndex !== activeIndex) {
      renderCard(targetIndex, { animate: true });
    }
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      renderCard(activeIndex - 1, { animate: true });
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      renderCard(activeIndex + 1, { animate: true });
    });
  }

  renderCard(0, { animate: false });

  // Warm the remaining postcard illustrations after initial paint.
  const preloadRemaining = () => {
    POSTCARDS.slice(1).forEach((card) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = card.image;
    });
  };
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(preloadRemaining, { timeout: 1500 });
  } else {
    window.setTimeout(preloadRemaining, 600);
  }
}

/* --------------------------------------------------------------------------
   5. Interactive Enrollment Postcard Form
   -------------------------------------------------------------------------- */
async function copyTextSafely(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy copy path.
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function initContactForm() {
  const card = document.querySelector('[data-contact-card]');
  const form = document.querySelector('[data-contact-form]');
  const confirmation = document.querySelector('[data-contact-confirmation]');
  if (!card || !form || !confirmation) return null;

  const nombreInput = form.querySelector('[data-field="nombre"]');
  const correoInput = form.querySelector('[data-field="correo"]');
  const nivelSelect = form.querySelector('[data-field="nivel"]');
  const mensajeInput = form.querySelector('[data-field="mensaje"]');
  const modalityRadios = Array.from(form.querySelectorAll('[data-field="modalidad"]'));

  const errorEls = {
    nombre: form.querySelector('[data-error="nombre"]'),
    correo: form.querySelector('[data-error="correo"]'),
    mensaje: form.querySelector('[data-error="mensaje"]'),
  };

  const confirmationHeading = confirmation.querySelector('.contact-confirmation__title');
  const confirmationSummary = confirmation.querySelector('[data-confirmation-summary]');
  const confirmationText = confirmation.querySelector('[data-confirmation-text]');
  const copyBtn = confirmation.querySelector('[data-copy-summary]');
  const resetBtn = confirmation.querySelector('[data-reset-form]');
  const copyFeedback = confirmation.querySelector('[data-copy-feedback]');

  let currentSummary = '';

  const setFieldError = (fieldName, inputEl, message) => {
    const errEl = errorEls[fieldName];
    if (errEl) {
      errEl.textContent = message;
      errEl.hidden = !message;
    }
    if (inputEl) {
      if (message) {
        inputEl.setAttribute('aria-invalid', 'true');
      } else {
        inputEl.removeAttribute('aria-invalid');
      }
    }
  };

  const validateField = (fieldName) => {
    if (fieldName === 'nombre' && nombreInput) {
      const value = nombreInput.value.trim();
      if (!value) return 'Escribinos tu nombre para saber cómo saludarte.';
      if (value.length < 2) return 'Tu nombre debe tener al menos 2 letras.';
      return '';
    }
    if (fieldName === 'correo' && correoInput) {
      const value = correoInput.value.trim();
      if (!value) return 'Necesitamos un correo para poder responderte.';
      if (!EMAIL_PATTERN.test(value)) {
        return 'Revisá tu correo: parece faltar la arroba o el dominio.';
      }
      return '';
    }
    if (fieldName === 'mensaje' && mensajeInput) {
      if (mensajeInput.value.length > MAX_MESSAGE_LENGTH) {
        return `El mensaje es demasiado largo (máximo ${MAX_MESSAGE_LENGTH} caracteres).`;
      }
      return '';
    }
    return '';
  };

  const clearAllErrors = () => {
    setFieldError('nombre', nombreInput, '');
    setFieldError('correo', correoInput, '');
    setFieldError('mensaje', mensajeInput, '');
  };

  const showFormView = () => {
    card.classList.remove('is-stamped');
    confirmation.hidden = true;
    form.hidden = false;
    if (copyFeedback) copyFeedback.textContent = '';
  };

  const renderSummaryLines = (lines) => {
    if (!confirmationText) return;
    const fragment = document.createDocumentFragment();
    lines.forEach((line) => {
      const row = document.createElement('p');
      row.className = 'contact-confirmation__line';
      row.textContent = line;
      fragment.appendChild(row);
    });
    confirmationText.replaceChildren(fragment);
  };

  [
    ['nombre', nombreInput],
    ['correo', correoInput],
    ['mensaje', mensajeInput],
  ].forEach(([name, inputEl]) => {
    if (!inputEl) return;
    inputEl.addEventListener('input', () => {
      if (inputEl.getAttribute('aria-invalid') === 'true') {
        setFieldError(name, inputEl, validateField(name));
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const checks = [
      ['nombre', nombreInput],
      ['correo', correoInput],
      ['mensaje', mensajeInput],
    ];

    let firstInvalid = null;
    checks.forEach(([name, inputEl]) => {
      const msg = validateField(name);
      setFieldError(name, inputEl, msg);
      if (msg && !firstInvalid && inputEl) {
        firstInvalid = inputEl;
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const nombre = nombreInput ? nombreInput.value.trim() : '';
    const correo = correoInput ? correoInput.value.trim() : '';
    const selectedModality =
      modalityRadios.find((radio) => radio.checked)?.value || 'online';
    const modalityLabel = MODALITIES[selectedModality]?.label || 'Online en vivo';
    const selectedLevel = nivelSelect ? nivelSelect.value : 'principiante';
    const levelLabel = LEVEL_LABELS[selectedLevel] || LEVEL_LABELS.principiante;
    const mensaje = mensajeInput ? mensajeInput.value.trim() : '';

    const summaryLines = [
      'Consulta para Gioia (Accademia di Lingua e Cultura Italiana)',
      `Nombre: ${nombre}`,
      `Correo: ${correo}`,
      `Modalidad: ${modalityLabel}`,
      `Nivel: ${levelLabel}`,
      `Mensaje: ${mensaje || 'Sin mensaje adicional.'}`,
    ];
    currentSummary = summaryLines.join('\n');

    if (confirmationSummary) {
      confirmationSummary.textContent = `Preparamos tu resumen para ${nombre} (${modalityLabel}, ${levelLabel}). Copialo para enviarlo cuando quieras.`;
    }
    renderSummaryLines(summaryLines);
    if (copyFeedback) copyFeedback.textContent = '';

    form.hidden = true;
    confirmation.hidden = false;
    card.classList.add('is-stamped');

    if (confirmationHeading) {
      confirmationHeading.setAttribute('tabindex', '-1');
      confirmationHeading.focus({ preventScroll: true });
    }
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      if (!currentSummary) return;
      const ok = await copyTextSafely(currentSummary);
      if (copyFeedback) {
        copyFeedback.textContent = ok
          ? 'Resumen copiado. Ya podés pegarlo en tu correo o mensaje.'
          : 'No pudimos copiar automáticamente. Seleccioná el texto de arriba para copiarlo.';
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      clearAllErrors();
      currentSummary = '';
      showFormView();
      if (nombreInput) {
        nombreInput.focus();
      }
    });
  }

  return function prefillContact({ modality, level } = {}) {
    if (form.hidden) {
      showFormView();
    }
    if (modality) {
      modalityRadios.forEach((radio) => {
        radio.checked = radio.value === modality;
      });
    }
    if (level && nivelSelect && LEVEL_LABELS[level]) {
      nivelSelect.value = level;
    }
  };
}

/* --------------------------------------------------------------------------
   6. Copy Sede Address Action
   -------------------------------------------------------------------------- */
const SEDE_ADDRESS =
  'Jerónimo del Barco 270, X5963 Villa del Rosario, Córdoba, Argentina';

function initAddressCopy() {
  const copyBtn = document.querySelector('[data-copy-address]');
  const feedbackEl = document.querySelector('[data-copy-address-feedback]');
  if (!copyBtn) return;

  let clearTimer = 0;

  copyBtn.addEventListener('click', async () => {
    const ok = await copyTextSafely(SEDE_ADDRESS);
    if (!feedbackEl) return;

    feedbackEl.textContent = ok
      ? 'Copiada'
      : 'No pudimos copiar automáticamente.';

    window.clearTimeout(clearTimer);
    clearTimer = window.setTimeout(() => {
      feedbackEl.textContent = '';
    }, 4000);
  });
}

export function initInteractions() {
  initStickyHeader();
  initMobileNav();
  const prefillContact = initContactForm();
  initCourseExplorer(prefillContact);
  initPostcardDeck();
  initAddressCopy();
}
