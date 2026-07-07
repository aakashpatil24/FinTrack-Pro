import { initAuth } from "./auth.js";
import { applyStoredDarkMode, initSettings } from "./settings.js";
import { exportCSV } from "./export.js";
import { renderChart, destroyChart } from "./chart.js";
import {
  renderCards,
  renderBadge,
  renderTable,
  renderMonthly,
  renderWelcome,
  renderNavUser,
  setRenderState,
  getRenderState,
} from "./render.js";
import {
  loadTransactions,
  addTransaction,
  updateTransaction,
  deleteTransaction,
  applyRecurringTransactions,
} from "./transactions.js";
import { getCurrentUser, setCurrentUser, getSettings } from "./storage.js";
import { symbolFromCode, populateCurrencySelect, todayISO } from "./utils.js";

/**
 * The single function that rebuilds the entire UI from storage.
 * Always call this after any data mutation.
 */
function masterRefresh() {
  const user = getCurrentUser();
  if (!user) return;

  const transactions = loadTransactions();
  const { symbol } = getRenderState();

  renderCards(transactions);
  renderBadge(transactions.length);
  renderTable(transactions, handleDelete, handleEdit);
  renderChart(transactions, symbol);

  const monthlyPage = document.getElementById("page-monthly");
  if (monthlyPage && !monthlyPage.classList.contains("hidden")) {
    renderMonthly(transactions);
  }
}

// PAGE NAVIGATION
function showPage(pageName) {
  const pages = document.querySelectorAll(".page");
  pages.forEach((p) => p.classList.add("hidden"));

  const target = document.getElementById(`page-${pageName}`);
  if (target) target.classList.remove("hidden");

  // Update active nav link
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.page === pageName);
  });

  // Lazy-render monthly on navigate
  if (pageName === "monthly") {
    const transactions = loadTransactions();
    renderMonthly(transactions);
  }
}

// TRANSACTION MODAL
const overlay = document.getElementById("modal-overlay");
const txForm = document.getElementById("transaction-form");
const txTypeInput = document.getElementById("tx-type");
const txError = document.getElementById("tx-error");
const typeBtns = document.querySelectorAll(".type-btn");
let editingTransactionId = null;

function openModal(transaction = null) {
  const isEditing = Boolean(
    transaction && typeof transaction === "object" && "id" in transaction,
  );
  editingTransactionId = isEditing ? transaction.id : null;

  // Pre-set today's date
  document.getElementById("tx-date").value = todayISO();

  // Sync currency symbol in amount field
  const { symbol } = getRenderState();
  document.getElementById("modal-currency-symbol").textContent = symbol;

  // Reset form state
  txForm.reset();
  document.getElementById("tx-date").value = todayISO();
  txError.classList.add("hidden");

  const modalTitle = document.getElementById("modal-title");
  const submitBtn = txForm.querySelector('button[type="submit"]');

  if (isEditing) {
    setTxType(transaction.type);
    document.getElementById("tx-description").value = transaction.description;
    document.getElementById("tx-amount").value = transaction.amount;
    document.getElementById("tx-date").value = transaction.date;
    document.getElementById("tx-category").value = transaction.category;
    document.getElementById("tx-recurring").checked = Boolean(
      transaction.recurring,
    );
    modalTitle.textContent = "✏️ Edit Transaction";
    submitBtn.textContent = "💾 Save Changes";
  } else {
    setTxType("income");
    modalTitle.textContent = "➕ Add Transaction";
    submitBtn.textContent = "💾 Save Transaction";
  }

  overlay.classList.remove("hidden");
  document.getElementById("tx-description").focus();
}

function closeModal() {
  editingTransactionId = null;
  overlay.classList.add("hidden");
  txForm.reset();
  txError.classList.add("hidden");
  document.getElementById("modal-title").textContent = "➕ Add Transaction";
  txForm.querySelector('button[type="submit"]').textContent =
    "💾 Save Transaction";
}

function setTxType(type) {
  txTypeInput.value = type;
  typeBtns.forEach((btn) =>
    btn.classList.toggle("active", btn.dataset.type === type),
  );
}

// ── Modal open/close listeners ─────────────────────
document
  .getElementById("btn-add-transaction")
  .addEventListener("click", openModal);
document.getElementById("modal-close").addEventListener("click", closeModal);
document.getElementById("modal-cancel").addEventListener("click", closeModal);

overlay.addEventListener("click", (e) => {
  if (e.target === overlay) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !overlay.classList.contains("hidden")) closeModal();
});

// ── Type toggle buttons ────────────────────────────
typeBtns.forEach((btn) => {
  btn.addEventListener("click", () => setTxType(btn.dataset.type));
});

// ── Form submit ────────────────────────────────────
txForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const payload = {
    type: txTypeInput.value,
    description: document.getElementById("tx-description").value,
    amount: document.getElementById("tx-amount").value,
    date: document.getElementById("tx-date").value,
    category: document.getElementById("tx-category").value,
    recurring: document.getElementById("tx-recurring").checked,
  };

  const result = editingTransactionId
    ? updateTransaction(editingTransactionId, payload)
    : addTransaction(payload);

  if (!result.ok) {
    txError.textContent = result.message;
    txError.classList.remove("hidden");
    return;
  }

  closeModal();
  masterRefresh();
});

function handleDelete(id) {
  if (!confirm("🗑️ Delete this transaction? This cannot be undone.")) return;
  deleteTransaction(id);
  masterRefresh();
}

function handleEdit(transaction) {
  openModal(transaction);
}

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".filter-btn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    setRenderState({ filter: btn.dataset.filter });
    const transactions = loadTransactions();
    renderTable(transactions, handleDelete, handleEdit);
  });
});

document.getElementById("search-input").addEventListener("input", function () {
  setRenderState({ search: this.value });
  const transactions = loadTransactions();
  renderTable(transactions, handleDelete, handleEdit);
});

document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => showPage(link.dataset.page));
});

document.getElementById("btn-export-csv").addEventListener("click", () => {
  exportCSV(loadTransactions());
});

function boot(user) {
  // 1. Apply dark mode before first paint
  applyStoredDarkMode(user);

  // 2. Resolve currency from settings (settings-page overrides account default)
  const settings = getSettings(user.email);
  const currCode = settings.currency ?? user.currency ?? "USD";
  const symbol = symbolFromCode(currCode);

  // 3. Sync session so currency is always fresh
  const freshUser = { ...user, currency: currCode };
  setCurrentUser(freshUser);

  // 4. Boot render state
  setRenderState({ user: freshUser, symbol, filter: "all", search: "" });

  // 5. Render nav + welcome
  renderNavUser(freshUser.username);
  renderWelcome(freshUser.username);

  // 6. Apply any pending recurring transactions
  applyRecurringTransactions();

  // 7. Wire settings module
  initSettings(
    freshUser,
    // onCurrencyChange — rebuild everything with new symbol
    (newSymbol) => {
      setRenderState({ symbol: newSymbol });
      document.getElementById("modal-currency-symbol").textContent = newSymbol;
      masterRefresh();
    },
    // onReset — wipe and refresh
    () => {
      closeModal();
      destroyChart();
      setRenderState({ filter: "all", search: "" });
      document.getElementById("search-input").value = "";
      document
        .querySelectorAll(".filter-btn")
        .forEach((b) =>
          b.classList.toggle("active", b.dataset.filter === "all"),
        );
      masterRefresh();
    },
  );

  // 8. Navigate to dashboard and do the first full render
  showPage("dashboard");
  masterRefresh();
}

window.addEventListener("fintrack:login", (e) => boot(e.detail));

initAuth((user) => boot(user));
