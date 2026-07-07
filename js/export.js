import { formatCurrency, formatDate, symbolFromCode } from "./utils.js";
import { getCurrentUser, getSettings } from "./storage.js";

/**
 * Build a CSV string from the transaction list and trigger a download.
 * @param {Array} transactions
 */
export function exportCSV(transactions) {
  const user = getCurrentUser();
  const settings = user ? getSettings(user.email) : {};
  const symbol = symbolFromCode(settings.currency ?? user?.currency ?? "USD");

  if (transactions.length === 0) {
    alert("📭 No transactions to export.");
    return;
  }

  // ── Build CSV ──────────────────────────────────
  const headers = [
    "Date",
    "Description",
    "Category",
    "Type",
    "Amount",
    "Recurring",
  ];

  const rows = transactions
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((tx) => [
      formatDate(tx.date),
      csvEscape(tx.description),
      csvEscape(tx.category),
      tx.type.charAt(0).toUpperCase() + tx.type.slice(1),
      formatCurrency(tx.type === "expense" ? -tx.amount : tx.amount, symbol),
      tx.recurring ? "Yes" : "No",
    ]);

  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join(
    "\r\n",
  );

  // ── Trigger Download ───────────────────────────
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  const date = new Date();
  const fileName = `fintrack_${user?.username ?? "export"}_${date.getFullYear()}-${String(
    date.getMonth() + 1,
  ).padStart(2, "0")}.csv`;

  link.setAttribute("href", url);
  link.setAttribute("download", fileName);
  link.style.display = "none";

  document.body.appendChild(link);
  link.click();

  // Cleanup
  setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 500);
}

/**
 * Wrap a value in double-quotes if it contains a comma, newline, or quote.
 * Escapes internal double-quotes by doubling them.
 * @param {string} value
 * @returns {string}
 */
function csvEscape(value) {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
