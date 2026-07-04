import {
  getCurrentUser,
  setCurrentUser,
  getSettings,
  saveSettings,
  getLimits,
  saveLimits,
  resetUserData,
  updateUserCurrency,
  updateUserName,
} from './storage.js';

import {
  CATEGORIES,
  populateCurrencySelect,
  symbolFromCode,
  showAlert,
} from './utils.js';

// ──────────────────────────────────────────────────
// INIT — called by app.js after login
// ──────────────────────────────────────────────────

/**
 * Populate all settings UI controls from stored data.
 * @param {object}   user
 * @param {function} onCurrencyChange  Callback(newSymbol) for master refresh
 * @param {function} onReset          Callback() after data wipe
 */
export function initSettings(user, onCurrencyChange, onReset) {
  _onCurrencyChange = onCurrencyChange;
  _onReset          = onReset;
  _user             = user;

  loadProfileUI();
  loadCurrencyUI();
  loadDarkModeUI();
  loadLimitsUI();
}

let _onCurrencyChange = null;
let _onReset          = null;
let _user             = null;

// ──────────────────────────────────────────────────
// PROFILE
// ──────────────────────────────────────────────────

function loadProfileUI() {
  const settings = getSettings(_user.email);
  document.getElementById('settings-name').value  = settings.name  ?? _user.username ?? '';
  document.getElementById('settings-email').value = _user.email;
}

document.getElementById('btn-save-profile').addEventListener('click', () => {
  const user = getCurrentUser();
  if (!user) return;

  const nameEl = document.getElementById('settings-name');
  const name   = nameEl.value.trim();

  if (!name) {
    nameEl.focus();
    return;
  }

  saveSettings(user.email, { name });
  updateUserName(user.email, name);

  // Update session
  const updated = { ...user, username: name };
  setCurrentUser(updated);
  _user = updated;

  // Refresh navbar + welcome
  import('./render.js').then(({ renderWelcome, renderNavUser }) => {
    renderWelcome(name);
    renderNavUser(name);
  });

  showToast('✅ Profile saved!');
});

// ──────────────────────────────────────────────────
// CURRENCY
// ──────────────────────────────────────────────────

function loadCurrencyUI() {
  const settings = getSettings(_user.email);
  const code     = settings.currency ?? _user.currency ?? 'USD';
  populateCurrencySelect(document.getElementById('settings-currency'), code);
}

document.getElementById('btn-save-currency').addEventListener('click', () => {
  const user = getCurrentUser();
  if (!user) return;

  const code   = document.getElementById('settings-currency').value;
  const symbol = symbolFromCode(code);

  saveSettings(user.email, { currency: code });
  updateUserCurrency(user.email, code);

  // Update session
  const updated = { ...user, currency: code };
  setCurrentUser(updated);
  _user = updated;

  if (_onCurrencyChange) _onCurrencyChange(symbol);
  showToast(`✅ Currency changed to ${code} (${symbol})`);
});

// ──────────────────────────────────────────────────
// DARK MODE
// ──────────────────────────────────────────────────

function loadDarkModeUI() {
  const settings  = getSettings(_user.email);
  const isDark    = settings.darkMode ?? false;
  const toggle    = document.getElementById('dark-mode-toggle');
  toggle.checked  = isDark;
  applyDarkMode(isDark);
}

document.getElementById('dark-mode-toggle').addEventListener('change', function () {
  const user = getCurrentUser();
  if (!user) return;
  applyDarkMode(this.checked);
  saveSettings(user.email, { darkMode: this.checked });
});

function applyDarkMode(enabled) {
  document.body.classList.toggle('dark', enabled);
}

/**
 * Apply dark mode from storage on startup — called before anything renders.
 * @param {object} user
 */
export function applyStoredDarkMode(user) {
  const settings = getSettings(user.email);
  applyDarkMode(settings.darkMode ?? false);
  const toggle   = document.getElementById('dark-mode-toggle');
  if (toggle) toggle.checked = settings.darkMode ?? false;
}

// ──────────────────────────────────────────────────
// SPENDING LIMITS
// ──────────────────────────────────────────────────

function loadLimitsUI() {
  const user     = getCurrentUser();
  if (!user) return;
  const limits   = getLimits(user.email);
  const settings = getSettings(user.email);
  const symbol   = symbolFromCode(settings.currency ?? user.currency ?? 'USD');
  const container = document.getElementById('limits-container');
  container.innerHTML = '';

  CATEGORIES.forEach(cat => {
    const existing = limits[cat] ?? '';
    const item     = document.createElement('div');
    item.className = 'limit-item';
    item.innerHTML = `
      <label class="limit-label">${cat}</label>
      <div class="limit-input-wrap">
        <span class="limit-symbol">${symbol}</span>
        <input
          type="number"
          class="limit-input"
          data-category="${cat}"
          placeholder="No limit"
          value="${existing}"
          min="0"
          step="1"
        />
      </div>`;
    container.appendChild(item);
  });
}

document.getElementById('btn-save-limits').addEventListener('click', () => {
  const user = getCurrentUser();
  if (!user) return;

  const inputs = document.querySelectorAll('.limit-input');
  const limits = {};

  inputs.forEach(input => {
    const val = parseFloat(input.value);
    if (!isNaN(val) && val > 0) {
      limits[input.dataset.category] = val;
    }
  });

  saveLimits(user.email, limits);
  showToast('✅ Spending limits saved!');

  // Refresh the table so warning icons update
  if (_onCurrencyChange) _onCurrencyChange(
    symbolFromCode(getSettings(user.email).currency ?? user.currency ?? 'USD')
  );
});

// ──────────────────────────────────────────────────
// RESET
// ──────────────────────────────────────────────────

document.getElementById('btn-reset').addEventListener('click', () => {
  const user = getCurrentUser();
  if (!user) return;

  const confirmed = confirm(
    '⚠️ This will permanently delete ALL your transactions, settings, and spending limits.\n\nYour login account will remain active.\n\nAre you sure?'
  );
  if (!confirmed) return;

  resetUserData(user.email);
  if (_onReset) _onReset();
  showToast('🗑️ All data has been reset.');
  loadLimitsUI();
});

// ──────────────────────────────────────────────────
// TOAST NOTIFICATION
// ──────────────────────────────────────────────────

let _toastTimer = null;

function showToast(message) {
  // Reuse existing toast or create one
  let toast = document.getElementById('fintrack-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'fintrack-toast';
    Object.assign(toast.style, {
      position:       'fixed',
      bottom:         '1.5rem',
      right:          '1.5rem',
      background:     '#1e293b',
      color:          '#fff',
      padding:        '0.75rem 1.25rem',
      borderRadius:   '10px',
      fontSize:       '0.875rem',
      fontWeight:     '600',
      fontFamily:     'Inter, sans-serif',
      zIndex:         '9999',
      boxShadow:      '0 8px 24px rgba(0,0,0,0.25)',
      transform:      'translateY(0)',
      transition:     'opacity 0.3s ease, transform 0.3s ease',
      maxWidth:       '320px',
    });
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.style.opacity   = '1';
  toast.style.transform = 'translateY(0)';

  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => {
    toast.style.opacity   = '0';
    toast.style.transform = 'translateY(8px)';
  }, 3000);
}