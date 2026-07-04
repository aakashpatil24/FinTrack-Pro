/** All supported currencies */
export const CURRENCIES = [
  { code: 'USD', symbol: '$',  label: 'USD — US Dollar'        },
  { code: 'EUR', symbol: '€',  label: 'EUR — Euro'             },
  { code: 'GBP', symbol: '£',  label: 'GBP — British Pound'   },
  { code: 'INR', symbol: '₹',  label: 'INR — Indian Rupee'    },
  { code: 'JPY', symbol: '¥',  label: 'JPY — Japanese Yen'    },
  { code: 'CAD', symbol: 'C$', label: 'CAD — Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', label: 'AUD — Australian Dollar'},
];

/** All expense / income categories */
export const CATEGORIES = [
  'Food & Dining',
  'Shopping',
  'Recharge & Bills',
  'Petrol & Auto',
  'Utilities',
  'Salary',
  'Entertainment',
  'Other',
];

/** Emoji map for each category */
const CATEGORY_EMOJI = {
  'Food & Dining':   '🍔',
  'Shopping':        '🛍️',
  'Recharge & Bills':'📱',
  'Petrol & Auto':   '⛽',
  'Utilities':       '💡',
  'Salary':          '💼',
  'Entertainment':   '🎬',
  'Other':           '📌',
};

/**
 * Return the emoji for a given category name.
 * Falls back to 📌 for unknown categories.
 * @param {string} category
 * @returns {string}
 */
export function categoryEmoji(category) {
  return CATEGORY_EMOJI[category] ?? '📌';
}

/**
 * Generate a unique ID based on the current timestamp + a small
 * random suffix so rapid successive calls do not collide.
 * @returns {string}
 */
export function generateId() {
  return `${Date.now()}-${Math.floor(Math.random() * 9999)}`;
}

/**
 * Format a numeric amount with the given currency symbol.
 * Negative values show a minus sign before the symbol.
 * @param {number} amount
 * @param {string} symbol  e.g. '$'
 * @returns {string}
 */
export function formatCurrency(amount, symbol) {
  const abs    = Math.abs(amount);
  const sign   = amount < 0 ? '-' : '';
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${sign}${symbol}${formatted}`;
}

/**
 * Given a currency code, return its symbol.
 * Falls back to the code itself if not found.
 * @param {string} code
 * @returns {string}
 */
export function symbolFromCode(code) {
  return CURRENCIES.find(c => c.code === code)?.symbol ?? code;
}

/**
 * Format a date string (YYYY-MM-DD) to a readable form like "Jan 15, 2025".
 * @param {string} dateStr
 * @returns {string}
 */
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  // Parse as UTC to avoid timezone-shift issues
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * Return "YYYY-MM" from a "YYYY-MM-DD" string.
 * @param {string} dateStr
 * @returns {string}
 */
export function yearMonth(dateStr) {
  return dateStr ? dateStr.slice(0, 7) : '';
}

/**
 * Format "YYYY-MM" to a readable month label like "January 2025".
 * @param {string} ym  "YYYY-MM"
 * @returns {string}
 */
export function formatMonthLabel(ym) {
  if (!ym) return '';
  const [y, m] = ym.split('-').map(Number);
  const date   = new Date(y, m - 1, 1);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
}

/**
 * Return today's date as "YYYY-MM-DD" in local time.
 * @returns {string}
 */
export function todayISO() {
  const now = new Date();
  const y   = now.getFullYear();
  const m   = String(now.getMonth() + 1).padStart(2, '0');
  const d   = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Populate a <select> element with currency options.
 * @param {HTMLSelectElement} selectEl
 * @param {string}            selectedCode
 */
export function populateCurrencySelect(selectEl, selectedCode) {
  selectEl.innerHTML = '';
  CURRENCIES.forEach(({ code, label }) => {
    const opt      = document.createElement('option');
    opt.value      = code;
    opt.textContent= label;
    if (code === selectedCode) opt.selected = true;
    selectEl.appendChild(opt);
  });
}

/**
 * Show an alert element with a message and auto-hide after `ms` milliseconds.
 * @param {HTMLElement} el
 * @param {string}      message
 * @param {number}      [ms=3500]
 */
export function showAlert(el, message, ms = 3500) {
  el.textContent = message;
  el.classList.remove('hidden');
  clearTimeout(el._hideTimer);
  el._hideTimer = setTimeout(() => el.classList.add('hidden'), ms);
}