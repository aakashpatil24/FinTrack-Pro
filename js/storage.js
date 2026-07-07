// ── Key builders ────────────────────────────────
const KEYS = {
  registeredUsers: "registeredUsers",
  currentUser: "fintrack_currentUser",
  transactions: (email) => `fintrack_transactions_${email}`,
  settings: (email) => `fintrack_settings_${email}`,
  limits: (email) => `fintrack_limits_${email}`,
};

// ──────────────────────────────────────────────────
// REGISTERED USERS
// ──────────────────────────────────────────────────

/**
 * Load the full array of registered users.
 * @returns {Array<{username:string, email:string, password:string, currency:string}>}
 */
export function getRegisteredUsers() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.registeredUsers)) ?? [];
  } catch {
    return [];
  }
}

/**
 * Persist the full registered-users array.
 * @param {Array} users
 */
export function saveRegisteredUsers(users) {
  localStorage.setItem(KEYS.registeredUsers, JSON.stringify(users));
}

/**
 * Add a new user to the registered-users array.
 * @param {{username:string, email:string, password:string, currency:string}} user
 */
export function registerUser(user) {
  const users = getRegisteredUsers();
  users.push(user);
  saveRegisteredUsers(users);
}

/**
 * Find a registered user by email (case-insensitive).
 * @param {string} email
 * @returns {object|null}
 */
export function findUserByEmail(email) {
  return (
    getRegisteredUsers().find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
    ) ?? null
  );
}

/**
 * Update the currency stored inside the registeredUsers entry.
 * @param {string} email
 * @param {string} currencyCode
 */
export function updateUserCurrency(email, currencyCode) {
  const users = getRegisteredUsers();
  const idx = users.findIndex(
    (u) => u.email.toLowerCase() === email.toLowerCase(),
  );
  if (idx !== -1) {
    users[idx].currency = currencyCode;
    saveRegisteredUsers(users);
  }
}

/**
 * Update the display name stored inside the registeredUsers entry.
 * @param {string} email
 * @param {string} name
 */
export function updateUserName(email, name) {
  const users = getRegisteredUsers();
  const idx = users.findIndex(
    (u) => u.email.toLowerCase() === email.toLowerCase(),
  );
  if (idx !== -1) {
    users[idx].username = name;
    saveRegisteredUsers(users);
  }
}

// ──────────────────────────────────────────────────
// CURRENT SESSION
// ──────────────────────────────────────────────────

/**
 * Persist the currently logged-in user object.
 * @param {object} user
 */
export function setCurrentUser(user) {
  localStorage.setItem(KEYS.currentUser, JSON.stringify(user));
}

/**
 * Return the currently logged-in user, or null.
 * @returns {object|null}
 */
export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.currentUser));
  } catch {
    return null;
  }
}

/**
 * Clear the session (logout).
 */
export function clearCurrentUser() {
  localStorage.removeItem(KEYS.currentUser);
}

// ──────────────────────────────────────────────────
// TRANSACTIONS  (per-user)
// ──────────────────────────────────────────────────

/**
 * Load the transaction list for a given user email.
 * @param {string} email
 * @returns {Array}
 */
export function getTransactions(email) {
  try {
    return JSON.parse(localStorage.getItem(KEYS.transactions(email))) ?? [];
  } catch {
    return [];
  }
}

/**
 * Persist the transaction list for a given user email.
 * @param {string} email
 * @param {Array}  list
 */
export function saveTransactions(email, list) {
  localStorage.setItem(KEYS.transactions(email), JSON.stringify(list));
}

// ──────────────────────────────────────────────────
// SETTINGS  (per-user)
// ──────────────────────────────────────────────────

/**
 * Load persisted settings for a user.
 * @param {string} email
 * @returns {{name:string, currency:string, darkMode:boolean}}
 */
export function getSettings(email) {
  try {
    return JSON.parse(localStorage.getItem(KEYS.settings(email))) ?? {};
  } catch {
    return {};
  }
}

/**
 * Persist settings for a user (merges with existing).
 * @param {string} email
 * @param {object} patch
 */
export function saveSettings(email, patch) {
  const current = getSettings(email);
  localStorage.setItem(
    KEYS.settings(email),
    JSON.stringify({ ...current, ...patch }),
  );
}

// ──────────────────────────────────────────────────
// SPENDING LIMITS  (per-user)
// ──────────────────────────────────────────────────

/**
 * Load the category spending limits for a user.
 * @param {string} email
 * @returns {Record<string, number>}
 */
export function getLimits(email) {
  try {
    return JSON.parse(localStorage.getItem(KEYS.limits(email))) ?? {};
  } catch {
    return {};
  }
}

/**
 * Persist category spending limits.
 * @param {string}              email
 * @param {Record<string,number>} limits
 */
export function saveLimits(email, limits) {
  localStorage.setItem(KEYS.limits(email), JSON.stringify(limits));
}

// ──────────────────────────────────────────────────
// RESET
// ──────────────────────────────────────────────────

/**
 * Wipe all data for a specific user (transactions, settings, limits).
 * The user's registered account is preserved.
 * @param {string} email
 */
export function resetUserData(email) {
  localStorage.removeItem(KEYS.transactions(email));
  localStorage.removeItem(KEYS.settings(email));
  localStorage.removeItem(KEYS.limits(email));
}
