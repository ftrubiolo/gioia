/* ==========================================================================
   GIOIA: Entry Module
   Bootstraps interactions and scroll-linked motion cleanly.
   ========================================================================== */

import { initInteractions } from './interactions.js';
import { initMotion } from './motion.js';

function boot() {
  try {
    initInteractions();
  } catch (error) {
    console.error('Error initializing Gioia interactions:', error);
  }

  try {
    initMotion();
  } catch (error) {
    console.error('Error initializing Gioia motion:', error);
    document.documentElement.classList.remove('has-motion');
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      el.classList.add('is-revealed');
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
