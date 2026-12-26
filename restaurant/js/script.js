/* =========================================================
   Restaurant — Interactions
   ---------------------------------------------------------
   1. Menu hamburger (ouverture/fermeture + fermeture au clic)
   2. Fermeture au clic sur un lien (mobile)
   3. Fermeture au clavier (Échap)
   4. Fermeture au redimensionnement
   ========================================================= */

'use strict';

/* ---------- 1 & 2. Menu hamburger ---------- */
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

function closeMenu() {
  navLinks.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Ouvrir le menu');
}

function openMenu() {
  navLinks.classList.add('open');
  menuToggle.setAttribute('aria-expanded', 'true');
  menuToggle.setAttribute('aria-label', 'Fermer le menu');
}

menuToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.contains('open');
  if (isOpen) {
    closeMenu();
  } else {
    openMenu();
  }
});

// Fermer le menu quand on clique sur un lien (mobile)
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeMenu);
});

// Fermer au clavier (Échap)
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navLinks.classList.contains('open')) {
    closeMenu();
    menuToggle.focus();
  }
});

// Fermer si on redimensionne vers grand écran
window.addEventListener('resize', () => {
  if (window.innerWidth > 768) closeMenu();
});