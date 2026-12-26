/* =========================================================
   Convertisseur d'unités + devises — Logique
   ---------------------------------------------------------
   - 4 catégories : longueur, masse, température, devises
   - Conversion en temps réel
   - Bouton pour inverser les unités
   - Gestion des erreurs (vide / non numérique / zéro absolu / négatif)
   - Résultat arrondi et lisible (2 décimales pour devises)
   ========================================================= */

'use strict';

/* ---------- Références DOM ---------- */
const valueInput = document.getElementById('valueInput');
const fromSelect = document.getElementById('fromUnit');
const toSelect   = document.getElementById('toUnit');
const swapBtn    = document.getElementById('swapBtn');
const resultBox  = document.getElementById('resultBox');
const resultOut  = document.getElementById('resultValue');
const errorMsg   = document.getElementById('errorMsg');
const catBtns    = document.querySelectorAll('.cat-btn');

/* ---------- Définition des unités ----------
   - Longueur & masse : facteur vers l'unité de base
   - Température      : fonctions dédiées
   - Devises          : taux par rapport au TND (1 TND = X devise)
   ------------------------------------------------------------ */
const CATEGORIES = {
  length: {
    base: 'm',
    units: {
      mm: { label: 'Millimètre (mm)',  factor: 0.001 },
      cm: { label: 'Centimètre (cm)',  factor: 0.01  },
      m:  { label: 'Mètre (m)',        factor: 1     },
      km: { label: 'Kilomètre (km)',   factor: 1000  },
      in: { label: 'Pouce (in)',       factor: 0.0254 },
      ft: { label: 'Pied (ft)',        factor: 0.3048 },
      mi: { label: 'Mile (mi)',        factor: 1609.344 }
    }
  },
  mass: {
    base: 'g',
    units: {
      mg: { label: 'Milligramme (mg)', factor: 0.001 },
      g:  { label: 'Gramme (g)',       factor: 1     },
      kg: { label: 'Kilogramme (kg)',  factor: 1000  },
      t:  { label: 'Tonne (t)',        factor: 1000000 },
      lb: { label: 'Livre (lb)',       factor: 453.59237 },
      oz: { label: 'Once (oz)',        factor: 28.349523125 }
    }
  },
  temperature: {
    units: {
      C: { label: 'Degré Celsius (°C)' },
      F: { label: 'Degré Fahrenheit (°F)' },
      K: { label: 'Kelvin (K)' }
    }
  },
  /* Taux indicatifs : combien d'unités d'une devise pour 1 TND.
     Modifiable librement selon l'actualité.                          */
  currency: {
    units: {
      TND: { label: 'Dinar tunisien (TND)', rate: 1     },
      EUR: { label: 'Euro (EUR)',           rate: 0.30  },
      USD: { label: 'Dollar US (USD)',      rate: 0.33  },
      GBP: { label: 'Livre sterling (GBP)', rate: 0.26  },
      JPY: { label: 'Yen japonais (JPY)',   rate: 49.0  }
    }
  }
};

/* ---------- État ---------- */
let currentCategory = 'length';

/* ---------- Fonctions de conversion ---------- */
function convertTemperature(value, from, to) {
  if (from === to) return value;
  // 1) Convertir vers Celsius
  let celsius;
  if (from === 'C')      celsius = value;
  else if (from === 'F') celsius = (value - 32) * 5 / 9;
  else                    celsius = value - 273.15; // K

  // 2) Convertir depuis Celsius vers l'unité cible
  if (to === 'C')      return celsius;
  if (to === 'F')      return celsius * 9 / 5 + 32;
  return celsius + 273.15; // K
}

function convertLinear(value, from, to, units) {
  if (from === to) return value;
  const fromFactor = units[from].factor;
  const toFactor   = units[to].factor;
  return value * fromFactor / toFactor;
}

function convertCurrency(value, from, to) {
  if (from === to) return value;
  const units = CATEGORIES.currency.units;
  // 1) Convertir vers la devise de référence (TND)
  const amountInTND = value / units[from].rate;
  // 2) Convertir depuis TND vers la devise cible
  return amountInTND * units[to].rate;
}

function convert(value, from, to) {
  if (currentCategory === 'temperature') return convertTemperature(value, from, to);
  if (currentCategory === 'currency')    return convertCurrency(value, from, to);
  return convertLinear(value, from, to, CATEGORIES[currentCategory].units);
}

/* ---------- Formatage du résultat ---------- */
function formatNumber(n, category) {
  if (!isFinite(n)) return '—';
  const abs = Math.abs(n);
  if (abs !== 0 && (abs < 1e-4 || abs >= 1e12)) {
    return n.toExponential(4);
  }
  const rounded = Math.round(n * 10000) / 10000;
  const options = {
    maximumFractionDigits: 4,
    minimumFractionDigits: 0
  };
  // Pour les devises : on force 2 décimales (plus lisible)
  if (category === 'currency') {
    options.minimumFractionDigits = 2;
    options.maximumFractionDigits = 2;
  }
  return rounded.toLocaleString('fr-FR', options);
}

/* ---------- Remplissage des listes d'unités ---------- */
function populateUnits() {
  const units = CATEGORIES[currentCategory].units;
  const keys = Object.keys(units);

  fromSelect.innerHTML = '';
  toSelect.innerHTML = '';

  keys.forEach(key => {
    fromSelect.add(new Option(units[key].label, key));
    toSelect.add(new Option(units[key].label, key));
  });

  // Unités par défaut : 1ère et 2ème de la liste
  fromSelect.selectedIndex = 0;
  toSelect.selectedIndex = Math.min(1, keys.length - 1);

  updateResult();
}

/* ---------- Mise à jour du résultat ---------- */
function updateResult() {
  errorMsg.textContent = '';
  const raw = valueInput.value.trim();

  if (raw === '') {
    resultOut.textContent = '—';
    return;
  }

  const value = Number(raw);
  if (Number.isNaN(value)) {
    errorMsg.textContent = '⚠️ Veuillez saisir une valeur numérique.';
    resultOut.textContent = '—';
    return;
  }

  const from = fromSelect.value;
  const to   = toSelect.value;

  // Température absolue < 0 K → erreur
  if (currentCategory === 'temperature') {
    const kelvin = convertTemperature(value, from, 'K');
    if (kelvin < 0) {
      errorMsg.textContent = '⚠️ Température inférieure au zéro absolu (−273,15 °C).';
      resultOut.textContent = '—';
      return;
    }
  }

  // Valeur négative interdite pour longueur / masse / devises
  if (currentCategory !== 'temperature' && value < 0) {
    errorMsg.textContent = '⚠️ La valeur ne peut pas être négative.';
    resultOut.textContent = '—';
    return;
  }

  const converted = convert(value, from, to);
  const fromLabel = CATEGORIES[currentCategory].units[from].label;
  const toLabel   = CATEGORIES[currentCategory].units[to].label;

  resultOut.textContent =
    `${formatNumber(value, currentCategory)} ${fromLabel} = ` +
    `${formatNumber(converted, currentCategory)} ${toLabel}`;

  // Petite animation pulse
  resultBox.classList.remove('updated');
  void resultBox.offsetWidth;
  resultBox.classList.add('updated');
}

/* ---------- Événements ---------- */
valueInput.addEventListener('input', updateResult);
fromSelect.addEventListener('change', updateResult);
toSelect.addEventListener('change', updateResult);

swapBtn.addEventListener('click', () => {
  const from = fromSelect.value;
  const to   = toSelect.value;
  fromSelect.value = to;
  toSelect.value   = from;
  updateResult();
});

catBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    catBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCategory = btn.dataset.category;
    valueInput.value = '';
    populateUnits();
    valueInput.focus();
  });
});

/* ---------- Initialisation ---------- */
populateUnits();
valueInput.focus();