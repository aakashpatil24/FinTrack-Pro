import {
  getRegisteredUsers,
  registerUser,
  findUserByEmail,
  setCurrentUser,
  getCurrentUser,
  clearCurrentUser,
  getSettings,
} from "./storage.js";

import { populateCurrencySelect, showAlert, CURRENCIES } from "./utils.js";

// ── DOM refs ─────────────────────────────────────
const authScreen = document.getElementById("auth-screen");
const appEl = document.getElementById("app");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const loginError = document.getElementById("login-error");
const regError = document.getElementById("register-error");
const regSuccess = document.getElementById("register-success");
const authTabs = document.querySelectorAll(".auth-tab");
const loginEmail = document.getElementById("login-email");
const loginPwd = document.getElementById("login-password");
const regName = document.getElementById("reg-name");
const regEmail = document.getElementById("reg-email");
const regPwd = document.getElementById("reg-password");
const regCurrency = document.getElementById("reg-currency");

// ── Setup currency selects ────────────────────────
populateCurrencySelect(regCurrency, "USD");

// ── Tab switching ─────────────────────────────────
authTabs.forEach((tab) => {
  tab.addEventListener("click", () => switchTab(tab.dataset.tab));
});

// Allow the "Register here" / "Sign in" links inside forms to switch tabs
document.querySelectorAll("[data-switch-tab]").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.switchTab));
});

function switchTab(tabName) {
  authTabs.forEach((t) =>
    t.classList.toggle("active", t.dataset.tab === tabName),
  );
  document
    .querySelectorAll(".auth-form")
    .forEach((f) => f.classList.remove("active"));
  const target = document.getElementById(
    tabName === "login" ? "login-form" : "register-form",
  );
  if (target) target.classList.add("active");

  // Clear errors when switching
  loginError.classList.add("hidden");
  regError.classList.add("hidden");
  regSuccess.classList.add("hidden");
}

// ── Login ─────────────────────────────────────────
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const email = loginEmail.value.trim();
  const password = loginPwd.value;

  if (!email || !password) {
    showAlert(loginError, "⚠️ Please enter your email and password.");
    return;
  }

  const user = findUserByEmail(email);

  if (!user) {
    showAlert(
      loginError,
      "❌ No account found with that email. Please register first.",
    );
    return;
  }

  if (user.password !== password) {
    showAlert(loginError, "❌ Incorrect password. Please try again.");
    return;
  }

  // Merge any settings-page name/currency overrides into the session object
  const savedSettings = getSettings(user.email);
  const sessionUser = {
    username: savedSettings.name ?? user.username,
    email: user.email,
    currency: savedSettings.currency ?? user.currency ?? "USD",
  };

  setCurrentUser(sessionUser);
  bootApp(sessionUser);
});

// ── Register ──────────────────────────────────────
registerForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = regName.value.trim();
  const email = regEmail.value.trim();
  const password = regPwd.value;
  const currency = regCurrency.value;

  // Validation
  if (!name) {
    showAlert(regError, "⚠️ Please enter your display name.");
    return;
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showAlert(regError, "⚠️ Please enter a valid email address.");
    return;
  }
  if (password.length < 6) {
    showAlert(regError, "⚠️ Password must be at least 6 characters.");
    return;
  }
  if (findUserByEmail(email)) {
    showAlert(
      regError,
      "❌ An account with that email already exists. Please sign in.",
    );
    return;
  }

  registerUser({ username: name, email, password, currency });

  regError.classList.add("hidden");
  showAlert(
    regSuccess,
    `✅ Account created! Welcome, ${name}. Please sign in.`,
  );

  // Pre-fill login email and switch to login tab
  loginEmail.value = email;
  loginPwd.value = "";
  setTimeout(() => switchTab("login"), 1800);

  // Reset register form
  registerForm.reset();
  populateCurrencySelect(regCurrency, "USD");
});

// ── Logout ────────────────────────────────────────
document.getElementById("btn-logout").addEventListener("click", () => {
  if (!confirm("👋 Sign out of FinTrack Pro?")) return;
  clearCurrentUser();
  appEl.classList.add("hidden");
  authScreen.classList.remove("hidden");
  loginForm.reset();
  loginError.classList.add("hidden");
  switchTab("login");
});

// ── Session check on startup ──────────────────────

/**
 * Called by app.js on startup.
 * Returns the current user if a session exists, otherwise shows the auth screen.
 * @param {function} onLogin  Callback that receives the user object
 */
export function initAuth(onLogin) {
  const user = getCurrentUser();
  if (user) {
    authScreen.classList.add("hidden");
    appEl.classList.remove("hidden");
    onLogin(user);
  } else {
    authScreen.classList.remove("hidden");
    appEl.classList.add("hidden");
  }
}

/**
 * Show the app and hand off to the master boot function.
 * Called internally after a successful login.
 * @param {object} user
 */
function bootApp(user) {
  authScreen.classList.add("hidden");
  appEl.classList.remove("hidden");
  loginForm.reset();
  // Dispatch a custom event so app.js can respond
  window.dispatchEvent(new CustomEvent("fintrack:login", { detail: user }));
}
