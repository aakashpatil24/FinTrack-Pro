/* ================================================
   CHART — Cash-flow bar chart (Chart.js wrapper)
   ================================================ */

import { formatCurrency, yearMonth, formatMonthLabel } from './utils.js';

/** Reference to the active Chart.js instance */
let _chartInstance = null;

/**
 * Build and render the cash-flow chart from the transaction list.
 * Destroys any existing chart first to prevent stacking.
 *
 * @param {Array}  transactions
 * @param {string} symbol        Currency symbol for tooltips
 */
export function renderChart(transactions, symbol) {
  const canvas    = document.getElementById('cashflow-chart');
  const emptyMsg  = document.getElementById('chart-empty');

  if (!canvas) return;

  // ── Destroy old chart ──────────────────────────
  if (_chartInstance) {
    _chartInstance.destroy();
    _chartInstance = null;
  }

  // ── No data state ──────────────────────────────
  if (transactions.length === 0) {
    canvas.style.display   = 'none';
    emptyMsg.classList.remove('hidden');
    return;
  }

  canvas.style.display = 'block';
  emptyMsg.classList.add('hidden');

  // ── Aggregate by month ─────────────────────────
  const monthMap = {};

  for (const tx of transactions) {
    const ym = yearMonth(tx.date);
    if (!monthMap[ym]) monthMap[ym] = { income: 0, expense: 0 };
    if (tx.type === 'income')  monthMap[ym].income  += tx.amount;
    if (tx.type === 'expense') monthMap[ym].expense += tx.amount;
  }

  // Sort months chronologically
  const sortedMonths = Object.keys(monthMap).sort();

  const labels  = sortedMonths.map(ym => formatMonthLabel(ym));
  const incomes  = sortedMonths.map(ym => monthMap[ym].income);
  const expenses = sortedMonths.map(ym => monthMap[ym].expense);

  // ── Detect dark mode for chart colors ─────────
  const isDark   = document.body.classList.contains('dark');
  const gridColor  = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const tickColor  = isDark ? '#94a3b8' : '#64748b';
  const tooltipBg  = isDark ? '#1e293b' : '#1e293b';

  // ── Build chart ────────────────────────────────
  const ctx = canvas.getContext('2d');

  _chartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label:           'Income',
          data:            incomes,
          backgroundColor: 'rgba(34,197,94,0.75)',
          borderColor:     'rgba(34,197,94,1)',
          borderWidth:     1.5,
          borderRadius:    5,
          borderSkipped:   false,
        },
        {
          label:           'Expense',
          data:            expenses,
          backgroundColor: 'rgba(239,68,68,0.75)',
          borderColor:     'rgba(239,68,68,1)',
          borderWidth:     1.5,
          borderRadius:    5,
          borderSkipped:   false,
        },
      ],
    },
    options: {
      responsive:          true,
      maintainAspectRatio: true,
      interaction: {
        mode:        'index',
        intersect:   false,
      },
      plugins: {
        legend: {
          position: 'top',
          labels: {
            usePointStyle: true,
            pointStyle:    'circle',
            padding:       20,
            color:         tickColor,
            font:          { family: 'Inter', size: 12, weight: '600' },
          },
        },
        tooltip: {
          backgroundColor: tooltipBg,
          padding:         12,
          cornerRadius:    8,
          titleFont:       { family: 'Inter', size: 12, weight: '600' },
          bodyFont:        { family: 'Inter', size: 12 },
          callbacks: {
            label(ctx) {
              const val = ctx.raw ?? 0;
              return ` ${ctx.dataset.label}: ${formatCurrency(val, symbol)}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid:  { display: false },
          ticks: {
            color: tickColor,
            font:  { family: 'Inter', size: 11 },
            maxRotation: 30,
          },
          border: { display: false },
        },
        y: {
          beginAtZero: true,
          grid: {
            color:     gridColor,
            lineWidth: 1,
          },
          ticks: {
            color: tickColor,
            font:  { family: 'Inter', size: 11 },
            callback: val => `${symbol}${Number(val).toLocaleString()}`,
          },
          border: { display: false },
        },
      },
    },
  });
}

/**
 * Destroy the chart instance (called on logout / reset).
 */
export function destroyChart() {
  if (_chartInstance) {
    _chartInstance.destroy();
    _chartInstance = null;
  }
}