/* =========================================================
   CV / Portfolio — Interactions
   ---------------------------------------------------------
   1. Mode sombre / clair (persistant via localStorage)
   2. Bouton « retour en haut »
   3. Animation des barres de compétences (IntersectionObserver)
   4. Validation du formulaire de contact
   ========================================================= */

'use strict';

/* ---------- 1. Mode sombre / clair ---------- */
const themeToggle = document.getElementById('themeToggle');
const THEME_KEY = 'cv-theme';

function applyTheme(theme) {
  if (theme === 'dark') {
    document.body.classList.add('dark');
    themeToggle.textContent = '☀️';
    themeToggle.setAttribute('aria-label', 'Activer le mode clair');
  } else {
    document.body.classList.remove('dark');
    themeToggle.textContent = '🌙';
    themeToggle.setAttribute('aria-label', 'Activer le mode sombre');
  }
}

// Préférence enregistrée ou préférence système
const savedTheme = localStorage.getItem(THEME_KEY);
if (savedTheme) {
  applyTheme(savedTheme);
} else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
  applyTheme('dark');
}

themeToggle.addEventListener('click', () => {
  const isDark = document.body.classList.contains('dark');
  const next = isDark ? 'light' : 'dark';
  applyTheme(next);
  localStorage.setItem(THEME_KEY, next);
});

/* ---------- 2. Bouton retour en haut ---------- */
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  if (window.scrollY > 400) {
    backToTop.classList.add('visible');
  } else {
    backToTop.classList.remove('visible');
  }
}, { passive: true });

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ---------- 3. Animation des barres de compétences ---------- */
const skillFills = document.querySelectorAll('.skill-fill');

const skillsObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const fill = entry.target;
      const level = fill.dataset.level || '0';
      fill.style.width = level + '%';
      observer.unobserve(fill);
    }
  });
}, { threshold: 0.3 });

skillFills.forEach(fill => skillsObserver.observe(fill));

/* ---------- 4. Validation du formulaire de contact ---------- */
const form = document.getElementById('contactForm');
const successMsg = document.getElementById('formSuccess');

const validators = {
  name(value) {
    if (!value.trim()) return 'Le nom est obligatoire.';
    if (value.trim().length < 2) return 'Le nom doit contenir au moins 2 caractères.';
    return '';
  },
  email(value) {
    if (!value.trim()) return "L'adresse e-mail est obligatoire.";
    // Regex simple et lisible
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(value.trim())) return 'Adresse e-mail invalide.';
    return '';
  },
  message(value) {
    if (!value.trim()) return 'Le message est obligatoire.';
    if (value.trim().length < 10) return 'Le message doit contenir au moins 10 caractères.';
    return '';
  }
};

function showError(fieldName, message) {
  const field = form.querySelector(`[data-for="${fieldName}"]`);
  const wrapper = field.closest('.form-field');
  field.textContent = message;
  wrapper.classList.toggle('invalid', Boolean(message));
}

function validateField(input) {
  const name = input.name;
  const error = validators[name] ? validators[name](input.value) : '';
  showError(name, error);
  return !error;
}

// Validation en direct (à la perte du focus)
form.querySelectorAll('input, textarea').forEach(input => {
  input.addEventListener('blur', () => validateField(input));
  // Efface l'erreur dès que l'utilisateur corrige
  input.addEventListener('input', () => {
    const wrapper = input.closest('.form-field');
    if (wrapper.classList.contains('invalid')) {
      validateField(input);
    }
  });
});

form.addEventListener('submit', event => {
  event.preventDefault();
  successMsg.textContent = '';

  const inputs = Array.from(form.querySelectorAll('input, textarea'));
  const allValid = inputs.map(validateField).every(Boolean);

  if (!allValid) {
    // Focus sur le premier champ invalide
    const firstInvalid = form.querySelector('.form-field.invalid input, .form-field.invalid textarea');
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  // Simulation d'envoi (pas de backend dans ce TP)
  successMsg.textContent = '✅ Merci ! Votre message a bien été envoyé.';
  form.reset();
  form.querySelectorAll('.form-field').forEach(w => w.classList.remove('invalid'));
});