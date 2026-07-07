import {
  getTransactions,
  saveTransactions,
  getCurrentUser,
} from "./storage.js";

import { generateId, todayISO } from "./utils.js";

// ──────────────────────────────────────────────────
// READ
// ──────────────────────────────────────────────────

/**
 * Load all transactions for the current user.
 * @returns {Array}
 */
export function loadTransactions() {
  const user = getCurrentUser();
  if (!user) return [];
  return getTransactions(user.email);
}

// ──────────────────────────────────────────────────
// ADD
// ──────────────────────────────────────────────────

/**
 * Validate form inputs and add a new transaction.
 * Returns { ok: true } on success or { ok: false, message } on failure.
 *
 * @param {{type, description, amount, date, category, recurring}} fields
 * @returns {{ ok: boolean, message?: string }}
 */
export function addTransaction({
  type,
  description,
  amount,
  date,
  category,
  recurring,
}) {
  // --- Validation ---
  if (!type || !["income", "expense"].includes(type)) {
    return { ok: false, message: "⚠️ Please select a transaction type." };
  }
  if (!description.trim()) {
    return { ok: false, message: "⚠️ Description cannot be empty." };
  }
  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    return {
      ok: false,
      message: "⚠️ Please enter a valid amount greater than zero.",
    };
  }
  if (!date) {
    return { ok: false, message: "⚠️ Please select a date." };
  }
  if (!category) {
    return { ok: false, message: "⚠️ Please select a category." };
  }

  // --- Build & save ---
  const user = getCurrentUser();
  if (!user)
    return { ok: false, message: "⚠️ No active session. Please log in." };

  const list = getTransactions(user.email);

  const tx = {
    id: generateId(),
    type,
    description: description.trim(),
    amount: parsedAmount,
    date,
    category,
    recurring: Boolean(recurring),
    createdAt: Date.now(),
  };

  list.push(tx);
  saveTransactions(user.email, list);

  return { ok: true, transaction: tx };
}

/**
 * Update an existing transaction by its ID.
 * @param {string} id
 * @param {{type, description, amount, date, category, recurring}} fields
 * @returns {{ ok: boolean, message?: string }}
 */
export function updateTransaction(
  id,
  { type, description, amount, date, category, recurring },
) {
  if (!type || !["income", "expense"].includes(type)) {
    return { ok: false, message: "⚠️ Please select a transaction type." };
  }
  if (!description.trim()) {
    return { ok: false, message: "⚠️ Description cannot be empty." };
  }
  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    return {
      ok: false,
      message: "⚠️ Please enter a valid amount greater than zero.",
    };
  }
  if (!date) {
    return { ok: false, message: "⚠️ Please select a date." };
  }
  if (!category) {
    return { ok: false, message: "⚠️ Please select a category." };
  }

  const user = getCurrentUser();
  if (!user)
    return { ok: false, message: "⚠️ No active session. Please log in." };

  const list = getTransactions(user.email);
  const index = list.findIndex((tx) => tx.id === id);
  if (index === -1) {
    return { ok: false, message: "⚠️ Transaction not found." };
  }

  const updatedTx = {
    ...list[index],
    type,
    description: description.trim(),
    amount: parsedAmount,
    date,
    category,
    recurring: Boolean(recurring),
    updatedAt: Date.now(),
  };

  list[index] = updatedTx;
  saveTransactions(user.email, list);

  return { ok: true, transaction: updatedTx };
}

// ──────────────────────────────────────────────────
// DELETE
// ──────────────────────────────────────────────────

/**
 * Remove a transaction by its ID.
 * @param {string} id
 * @returns {boolean}  true if found and removed
 */
export function deleteTransaction(id) {
  const user = getCurrentUser();
  if (!user) return false;

  const list = getTransactions(user.email);
  const filtered = list.filter((tx) => tx.id !== id);

  if (filtered.length === list.length) return false; // not found

  saveTransactions(user.email, filtered);
  return true;
}

// ──────────────────────────────────────────────────
// TOTALS
// ──────────────────────────────────────────────────

/**
 * Calculate income total, expense total, balance, and count.
 * @param {Array} transactions
 * @returns {{ income: number, expense: number, balance: number, count: number }}
 */
export function calcTotals(transactions) {
  let income = 0;
  let expense = 0;

  for (const tx of transactions) {
    if (tx.type === "income") income += tx.amount;
    if (tx.type === "expense") expense += tx.amount;
  }

  return {
    income,
    expense,
    balance: income - expense,
    count: transactions.length,
  };
}

// ──────────────────────────────────────────────────
// RECURRING — auto-apply for current month
// ──────────────────────────────────────────────────

/**
 * Check if any recurring transactions from previous months need to be
 * duplicated into the current month. Creates copies with today's date
 * if they are not already present this month.
 */
export function applyRecurringTransactions() {
  const user = getCurrentUser();
  if (!user) return;

  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const today = todayISO();

  const list = getTransactions(user.email);

  // Find all recurring templates (from any previous month)
  const recurring = list.filter((tx) => tx.recurring);

  // Which ones already exist this month?
  const thisMonthTxs = list.filter((tx) => tx.date.startsWith(thisMonth));

  let added = false;

  for (const template of recurring) {
    // If the template itself is from this month, skip (it IS this month's entry)
    if (template.date.startsWith(thisMonth)) continue;

    // Check if a recurring copy of this template already exists this month
    const alreadyExists = thisMonthTxs.some(
      (tx) =>
        tx.recurring &&
        tx.description === template.description &&
        tx.amount === template.amount &&
        tx.category === template.category &&
        tx.type === template.type,
    );

    if (!alreadyExists) {
      list.push({
        id: generateId(),
        type: template.type,
        description: template.description,
        amount: template.amount,
        date: today,
        category: template.category,
        recurring: true,
        createdAt: Date.now(),
        autoGenerated: true,
      });
      added = true;
    }
  }

  if (added) saveTransactions(user.email, list);
}

// ──────────────────────────────────────────────────
// FILTER  (pure — does not touch storage)
// ──────────────────────────────────────────────────

/**
 * Filter a transaction list by type and search query.
 * @param {Array}  list
 * @param {string} typeFilter  'all' | 'income' | 'expense'
 * @param {string} searchQuery
 * @returns {Array}
 */
export function filterTransactions(list, typeFilter = "all", searchQuery = "") {
  let result = list;

  if (typeFilter !== "all") {
    result = result.filter((tx) => tx.type === typeFilter);
  }

  const q = searchQuery.trim().toLowerCase();
  if (q) {
    result = result.filter(
      (tx) =>
        tx.description.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q),
    );
  }

  // Sort newest first
  return [...result].sort((a, b) => {
    if (b.date !== a.date) return b.date.localeCompare(a.date);
    return b.createdAt - a.createdAt;
  });
}

// ──────────────────────────────────────────────────
// MONTHLY GROUPING  (pure)
// ──────────────────────────────────────────────────

/**
 * Group transactions by month (YYYY-MM) and compute totals per group.
 * Returns an array sorted newest-month first.
 * @param {Array} list
 * @returns {Array<{month:string, transactions:Array, income:number, expense:number, balance:number}>}
 */
export function groupByMonth(list) {
  const map = {};

  for (const tx of list) {
    const ym = tx.date.slice(0, 7);
    if (!map[ym])
      map[ym] = { month: ym, transactions: [], income: 0, expense: 0 };
    map[ym].transactions.push(tx);
    if (tx.type === "income") map[ym].income += tx.amount;
    if (tx.type === "expense") map[ym].expense += tx.amount;
  }

  return Object.values(map)
    .map((g) => ({ ...g, balance: g.income - g.expense }))
    .sort((a, b) => b.month.localeCompare(a.month));
}
