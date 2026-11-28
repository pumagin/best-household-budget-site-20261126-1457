/* Hearth Ledger — the Marlow household's starting figures.
   Plain data only: no code in here decides anything. The app reads this
   once, saves a working copy in localStorage, and every edit after that
   lives in the browser. Amounts are US dollars; expenses are negative. */

var HL_SEED = {
  household: "The Marlow household",
  members: "Maya & Jordan, Leo (9) and Nora (6)",
  currency: "USD",
  months: ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"],
  categories: [
    { name: "Housing",   color: "#0f766e", kind: "need" },
    { name: "Groceries", color: "#65a30d", kind: "need" },
    { name: "Utilities", color: "#0284c7", kind: "need" },
    { name: "Transport", color: "#d97706", kind: "need" },
    { name: "Dining",    color: "#db2777", kind: "want" },
    { name: "Health",    color: "#7c3aed", kind: "need" },
    { name: "Kids",      color: "#0891b2", kind: "need" },
    { name: "Fun",       color: "#e11d48", kind: "want" },
    { name: "Savings",   color: "#15803d", kind: "save" }
  ],
  budgets: {
    "Housing": 1550, "Groceries": 900, "Utilities": 380, "Transport": 300,
    "Dining": 160, "Health": 200, "Kids": 260, "Fun": 100, "Savings": 500
  },
  /* Monthly history before the current month, for the Reports page. */
  history: [
    { month: "2026-06", income: 6700, spent: 5210 },
    { month: "2026-07", income: 6850, spent: 4980 },
    { month: "2026-08", income: 6850, spent: 5340 },
    { month: "2026-09", income: 6700, spent: 4760 },
    { month: "2026-10", income: 6850, spent: 5120 }
  ],
  transactions: [
    { id: "t01", date: "2026-11-01", desc: "Maya — salary, Northside Clinic", category: "Income", amount: 4200, account: "Joint checking" },
    { id: "t02", date: "2026-11-01", desc: "Jordan — salary, Harbor Freight Co.", category: "Income", amount: 2300, account: "Joint checking" },
    { id: "t03", date: "2026-11-01", desc: "Rent — Maple Court Apt 12B", category: "Housing", amount: -1450, account: "Joint checking" },
    { id: "t04", date: "2026-11-02", desc: "GreenMart — weekly shop", category: "Groceries", amount: -186.40, account: "Joint debit" },
    { id: "t05", date: "2026-11-03", desc: "City Power & Light — October usage", category: "Utilities", amount: -132.75, account: "Joint checking" },
    { id: "t06", date: "2026-11-04", desc: "Metro Fuel — fill-up", category: "Transport", amount: -48.20, account: "Joint debit" },
    { id: "t07", date: "2026-11-05", desc: "School lunch plan — Leo & Nora", category: "Kids", amount: -120, account: "Joint checking" },
    { id: "t08", date: "2026-11-06", desc: "NorthLink internet — monthly", category: "Utilities", amount: -65, account: "Joint checking" },
    { id: "t09", date: "2026-11-07", desc: "GreenMart — weekly shop", category: "Groceries", amount: -154.90, account: "Joint debit" },
    { id: "t10", date: "2026-11-08", desc: "Family pizza night — Luigi's", category: "Dining", amount: -42.50, account: "Joint debit" },
    { id: "t11", date: "2026-11-09", desc: "Pharmacy — cold medicine", category: "Health", amount: -28.40, account: "Joint debit" },
    { id: "t12", date: "2026-11-10", desc: "Bus passes — Maya & Jordan", category: "Transport", amount: -70, account: "Joint debit" },
    { id: "t13", date: "2026-11-11", desc: "City Water — quarterly bill", category: "Utilities", amount: -54.30, account: "Joint checking" },
    { id: "t14", date: "2026-11-12", desc: "GreenMart — weekly shop", category: "Groceries", amount: -172.15, account: "Joint debit" },
    { id: "t15", date: "2026-11-13", desc: "Movie rental — StreamBox", category: "Fun", amount: -14.99, account: "Joint debit" },
    { id: "t16", date: "2026-11-14", desc: "Dentist checkup — Leo", category: "Health", amount: -85, account: "Joint checking" },
    { id: "t17", date: "2026-11-15", desc: "Jordan — weekend tutoring", category: "Income", amount: 350, account: "Joint checking" },
    { id: "t18", date: "2026-11-15", desc: "Takeout — Thai Orchid", category: "Dining", amount: -38.75, account: "Joint debit" },
    { id: "t19", date: "2026-11-16", desc: "Kids' shoes — Nora, size 12", category: "Kids", amount: -64.99, account: "Joint debit" },
    { id: "t20", date: "2026-11-17", desc: "GreenMart — weekly shop", category: "Groceries", amount: -141.20, account: "Joint debit" },
    { id: "t21", date: "2026-11-18", desc: "Gym — family plan", category: "Health", amount: -55, account: "Joint checking" },
    { id: "t22", date: "2026-11-19", desc: "Car insurance — Harbor Mutual", category: "Transport", amount: -118, account: "Joint checking" },
    { id: "t23", date: "2026-11-20", desc: "Phone — two lines, NorthLink", category: "Utilities", amount: -84, account: "Joint checking" },
    { id: "t24", date: "2026-11-21", desc: "Birthday gift — Grandma Rose", category: "Fun", amount: -32, account: "Joint debit" },
    { id: "t25", date: "2026-11-22", desc: "GreenMart — weekly shop", category: "Groceries", amount: -168.30, account: "Joint debit" },
    { id: "t26", date: "2026-11-23", desc: "Coffee & pastries — Corner Bakery", category: "Dining", amount: -18.60, account: "Joint debit" },
    { id: "t27", date: "2026-11-24", desc: "Hardware store — faucet washer", category: "Housing", amount: -46.80, account: "Joint debit" },
    { id: "t28", date: "2026-11-25", desc: "StreamBox — monthly subscription", category: "Fun", amount: -12.99, account: "Joint debit" },
    { id: "t29", date: "2026-11-26", desc: "School field trip — Leo", category: "Kids", amount: -45, account: "Joint checking" },
    { id: "t30", date: "2026-11-27", desc: "Farmers market — vegetables", category: "Groceries", amount: -58.40, account: "Joint debit" },
    { id: "t31", date: "2026-11-28", desc: "Transfer to emergency fund", category: "Savings", amount: -400, account: "Joint checking" },
    { id: "t32", date: "2026-10-28", desc: "GreenMart — weekly shop", category: "Groceries", amount: -163.55, account: "Joint debit" },
    { id: "t33", date: "2026-10-30", desc: "Electric — City Power & Light", category: "Utilities", amount: -128.90, account: "Joint checking" }
  ],
  goals: [
    { id: "g1", name: "Emergency fund", note: "Six months of essentials, for the month nobody plans for.", target: 10000, saved: 7200, color: "#0f766e" },
    { id: "g2", name: "Coast trip — summer", note: "A week by the sea: cabin, fuel, food and one very good ice cream.", target: 2400, saved: 1650, color: "#0284c7" },
    { id: "g3", name: "Bikes for Leo & Nora", note: "Two bikes, helmets and lights before spring.", target: 600, saved: 410, color: "#d97706" },
    { id: "g4", name: "Kitchen refresh", note: "Paint, new faucet, shelves — no new cabinets yet.", target: 3500, saved: 900, color: "#7c3aed" }
  ],
  bills: [
    { id: "b1", name: "Rent — Maple Court Apt 12B", amount: 1450, due: "2026-11-01", cycle: "Monthly", paid: true },
    { id: "b2", name: "City Power & Light", amount: 132.75, due: "2026-11-05", cycle: "Monthly", paid: true },
    { id: "b3", name: "NorthLink internet", amount: 65, due: "2026-11-06", cycle: "Monthly", paid: true },
    { id: "b4", name: "City Water", amount: 54.30, due: "2026-11-12", cycle: "Quarterly", paid: true },
    { id: "b5", name: "Gym — family plan", amount: 55, due: "2026-11-18", cycle: "Monthly", paid: true },
    { id: "b6", name: "Car insurance — Harbor Mutual", amount: 118, due: "2026-11-19", cycle: "Monthly", paid: true },
    { id: "b7", name: "Phone — two lines, NorthLink", amount: 84, due: "2026-11-20", cycle: "Monthly", paid: true },
    { id: "b8", name: "StreamBox subscription", amount: 12.99, due: "2026-11-25", cycle: "Monthly", paid: true },
    { id: "b9", name: "GreenBank credit card — statement", amount: 212.40, due: "2026-11-30", cycle: "Monthly", paid: false },
    { id: "b10", name: "Rent — Maple Court Apt 12B", amount: 1450, due: "2026-12-01", cycle: "Monthly", paid: false },
    { id: "b11", name: "City Power & Light", amount: 132.75, due: "2026-12-05", cycle: "Monthly", paid: false },
    { id: "b12", name: "NorthLink internet", amount: 65, due: "2026-12-06", cycle: "Monthly", paid: false }
  ]
};

/* Load the working copy from localStorage, or seed it from HL_SEED. */
var HL_STORE_KEY = "hearth-ledger-v1";

function loadHousehold() {
  try {
    var raw = localStorage.getItem(HL_STORE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.transactions && parsed.budgets) return parsed;
    }
  } catch (e) { /* corrupted copy: fall through to the seed */ }
  return JSON.parse(JSON.stringify(HL_SEED));
}

function saveHousehold(state) {
  try { localStorage.setItem(HL_STORE_KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ }
}

function resetHousehold() {
  localStorage.removeItem(HL_STORE_KEY);
  return loadHousehold();
}

/* All money movement for one month: income in, spending out (savings kept apart). */
function monthTotals(state, month) {
  var income = 0, spent = 0, saved = 0;
  var byCategory = {};
  state.categories.forEach(function (c) { byCategory[c.name] = 0; });
  state.transactions.forEach(function (t) {
    if (t.date.slice(0, 7) !== month) return;
    if (t.category === "Income") { income += t.amount; return; }
    if (t.category === "Savings") { saved += -t.amount; byCategory.Savings += -t.amount; return; }
    spent += -t.amount;
    if (byCategory[t.category] !== undefined) byCategory[t.category] += -t.amount;
  });
  return { income: income, spent: spent, saved: saved, byCategory: byCategory, left: income - spent - saved };
}

function monthTransactions(state, month) {
  return state.transactions
    .filter(function (t) { return t.date.slice(0, 7) === month; })
    .slice()
    .sort(function (a, b) { return b.date.localeCompare(a.date) || b.id.localeCompare(a.id); });
}

function nextTransactionId(state) {
  var n = 0;
  state.transactions.forEach(function (t) {
    var m = /^t(\d+)$/.exec(t.id);
    if (m) n = Math.max(n, parseInt(m[1], 10));
  });
  return "t" + String(n + 1).padStart(2, "0");
}
