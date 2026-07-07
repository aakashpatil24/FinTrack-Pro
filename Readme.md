# 💰 FinTrack Pro

**Personal Finance Tracker — Browser-Based · No Backend · No Installation**

> Built with ❤️ by **Aakash Patil**

![HTML](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)

---

## 📖 Table of Contents

1. [About](#-about)
2. [Features](#-features)
3. [File Structure](#-file-structure)
4. [Getting Started](#-getting-started)
5. [How It Works](#-how-it-works)
6. [Data Schema](#-data-schema)
7. [Module Breakdown](#-module-breakdown)
8. [Currencies & Categories](#-currencies--categories)
9. [Tech Stack](#-tech-stack)
10. [Known Limitations](#-known-limitations)
11. [Future Enhancements](#-future-enhancements)
12. [License](#-license)
13. [Author](#-author)

---

## 🧠 About

FinTrack Pro runs **entirely in the browser** — no server, no database, no install.  
Data persists via `localStorage`. Built with plain HTML, CSS & JS (ES Modules).

> **Goal:** Help people see where their money goes.

---

## ✨ Features

### 🔐 Auth

| Feature   | Details                                    |
| --------- | ------------------------------------------ |
| Register  | Name · Email · Password · Default currency |
| Login     | Checked against localStorage               |
| Session   | Persists across browser refreshes          |
| Isolation | Each user's data stored separately         |
| Logout    | Clears session · data stays safe           |

---

### 💸 Transactions

| Feature     | Details                                                     |
| ----------- | ----------------------------------------------------------- |
| Add         | Type · Description · Amount · Date · Category               |
| Delete      | One click · confirmation required                           |
| Edit        | User can edit Type · Description · Amount · Date · Category |
| Live Totals | Balance · Income · Expense update instantly                 |
| Recurring   | Auto-duplicates every month                                 |
| Validation  | All fields checked before saving                            |

---

### 📊 Dashboard

| Feature         | Details                                                |
| --------------- | ------------------------------------------------------ |
| 4 Stat Cards    | Balance · Income · Expense · Count                     |
| Cash Flow Chart | Monthly bar chart — Chart.js · Retina-crisp            |
| Filters         | All · Income Only · Expense Only                       |
| Search          | Live filter by description or category                 |
| Table           | Date · Description · Category · Amount · Type · Delete |
| Limit Warnings  | ⚠️ when monthly category budget exceeded               |
| Recurring Tag   | 🔄 shown on recurring rows                             |

---

### 📅 Monthly Summary

| Feature         | Details                                       |
| --------------- | --------------------------------------------- |
| Grouped View    | Transactions grouped by calendar month        |
| Stats per Month | Income · Expense · Net Balance · Savings Rate |
| Progress Bars   | Visual income vs expense proportion           |
| Sort Order      | Newest month first                            |

---

### ⚙️ Settings

| Feature         | Details                                       |
| --------------- | --------------------------------------------- |
| Profile         | Update display name                           |
| Currency        | Change symbol — display only, no data changed |
| Dark Mode       | Toggle · preference remembered                |
| Spending Limits | Monthly cap per category                      |
| Export CSV      | Download for Excel / Google Sheets            |
| Reset           | Wipe all data · account preserved             |

---

### 📤 CSV Export

| Column      | Example           |
| ----------- | ----------------- |
| Date        | Jul 4, 2025       |
| Description | Monthly groceries |
| Category    | Food & Dining     |
| Type        | Expense           |
| Amount      | -$1,250.00        |
| Recurring   | No                |

> File name: `fintrack_AakashPatil_2025-07.csv`

---

## 📁 File Structure

```
fintrack-pro/
├── index.html
├── css/
│ └── styles.css
└── js/
├── app.js ← Entry point · masterRefresh · showPage · boot
├── auth.js ← Register · Login · Logout · Session guard
├── storage.js ← All localStorage operations
├── transactions.js ← CRUD · Totals · Filter · Recurring
├── render.js ← All DOM updates
├── chart.js ← Chart.js wrapper · DPI fix · dark-aware
├── settings.js ← Currency · Dark mode · Limits · Toast
├── export.js ← CSV builder · File download
└── utils.js ← Helpers · Format · Emoji · IDs · Dates
```

---

## 🏁 Getting Started

> ⚠️ ES Modules require a local server — do **not** open `index.html` via `file://`

### Node.js

> npx serve

### VS Code

> Install Live Server extension → right-click index.html → Open with Live Server

## 🚀 Getting Started (GitHub Pages)

**Settings → Pages → Branch: main**

### First Run

1. Open app → "Create Account"
2. Fill name · email · password · currency → Submit
3. Switch to "Sign In" → enter password
4. Click "+ Add Transaction" to begin

---

## 🔄 How It Works

### The Golden Rule

User Action → localStorage changes → masterRefresh() → UI rebuilds

masterRefresh() always rebuilds cards + table + chart together — nothing goes out of sync.

### Add Transaction

Click Add → Fill form → Validate → Build object with unique ID → Save → masterRefresh()

### Delete Transaction

Click Delete → Confirm → Filter by ID → Save → masterRefresh()

### Change Currency

Pick currency → Save code → Update session → masterRefresh() with new symbol

> Only the symbol changes — transaction amounts are never modified.

### Dark Mode

Toggle switch → Add/remove "dark" on `<body>` → CSS variables update all colors → Save preference

---

## 🗄️ Data Schema

```
localStorage
├── registeredUsers                      [{username, email, password, currency}]
├── fintrack_currentUser                 {username, email, currency}
├── fintrack_transactions_{email}        [{id, type, description, amount, date, category, recurring, createdAt}]
├── fintrack_settings_{email}            {name, currency, darkMode}
└── fintrack_limits_{email}              {"Food & Dining": 5000, "Shopping": 2000}
```

---

## 🧩 Module Breakdown

| Module          | Responsibility                                                                                       |
| --------------- | ---------------------------------------------------------------------------------------------------- |
| utils.js        | formatCurrency · formatDate · generateId · categoryEmoji · CURRENCIES · CATEGORIES                   |
| storage.js      | All localStorage get/set — no other module touches storage                                           |
| auth.js         | Register · Login · Logout · Session check · fintrack:login event                                     |
| transactions.js | addTransaction · deleteTransaction · calcTotals · filterTransactions · groupByMonth · applyRecurring |
| render.js       | renderCards · renderTable · renderMonthly · renderBadge · renderWelcome                              |
| chart.js        | renderChart · destroyChart · fixCanvasDPI                                                            |
| settings.js     | Profile · Currency · Dark mode · Limits · Reset · Toast notifications                                |
| export.js       | CSV build · Escape special chars · Trigger file download                                             |
| app.js          | masterRefresh() · showPage() · Modal · Filters · Search · boot()                                     |

---

## 💱 Currencies & Categories

### Supported Currencies

| Code | Symbol | Name              |
| ---- | ------ | ----------------- |
| USD  | $      | US Dollar         |
| EUR  | €      | Euro              |
| GBP  | £      | British Pound     |
| INR  | ₹      | Indian Rupee      |
| JPY  | ¥      | Japanese Yen      |
| CAD  | C$     | Canadian Dollar   |
| AUD  | A$     | Australian Dollar |

### Transaction Categories

| Category         | Emoji |
| ---------------- | ----- |
| Food & Dining    | 🍔    |
| Shopping         | 🛍️    |
| Recharge & Bills | 📱    |
| Petrol & Auto    | ⛽    |
| Utilities        | 💡    |
| Salary           | 💼    |
| Entertainment    | 🎬    |
| Other            | 📌    |

---

## ⌨️ Keyboard Shortcuts

| Key    | Action                      |
| ------ | --------------------------- |
| Escape | Close Add Transaction modal |

---

## 📱 Responsive Breakpoints

| Screen           | Layout                                           |
| ---------------- | ------------------------------------------------ |
| Desktop > 900px  | 4-col cards · 2-col settings · full navbar       |
| Tablet 600–900px | 2-col cards · 1-col settings · icon navbar       |
| Mobile < 600px   | 2-col cards · bottom tab bar · full-width search |

---

## 🛠️ Tech Stack

| Technology   | Purpose                          | Version  |
| ------------ | -------------------------------- | -------- |
| HTML5        | App shell                        | —        |
| CSS3         | Styling · Variables · Animations | —        |
| JavaScript   | All logic                        | ES2022   |
| Chart.js     | Cash flow bar chart              | 4.4.0    |
| Google Fonts | Typography                       | —        |
| localStorage | Data persistence                 | Built-in |

**Zero frameworks · Zero build tools · Zero dependencies**

---

## ⚠️ Known Limitations

| Limitation              | Reason                            |
| ----------------------- | --------------------------------- |
| Browser-only data       | No cross-device sync              |
| Plain text passwords    | Demo/personal use only            |
| No cloud backup         | Clearing browser wipes data       |
| Single currency display | No multi-currency transactions    |
| No bank import          | Manual entry only                 |
| Requires local server   | ES Modules don't work via file:// |

---

## 🗺️ Future Enhancements

- [ ] Password hashing
- [ ] IndexedDB for larger datasets
- [ ] PWA / offline support
- [ ] Multi-currency transactions
- [ ] CSV/OFX bank import
- [ ] Pie chart for category breakdown
- [ ] Transaction editing
- [ ] JSON backup & restore

---

## 📄 License

**MIT License — Copyright (c) 2025 Aakash Patil**

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.

---

## 👤 Author

| Field        | Details                                   |
| ------------ | ----------------------------------------- |
| Name         | Aakash Patil                              |
| Organization | Sheryians Coding School                   |
| Project      | FinTrack Pro                              |
| Type         | Browser-based · No backend · No framework |
| Stack        | HTML · CSS · Vanilla JS · Chart.js        |

**💰 FinTrack Pro — Because your money deserves a clear picture.**
