/* Hearth Ledger — router and wiring. Reads the hash route, renders the
   page for the chosen month, and makes every control on it do its job.
   State lives in loadHousehold()/saveHousehold() from data.js. */

var HLApp = (function () {
  var state = loadHousehold();
  var month = "2026-11";
  var view = document.getElementById("view");
  var monthSelect = document.getElementById("monthSelect");
  var ROUTES = { "": "dashboard", "transactions": "transactions", "budgets": "budgets", "goals": "goals", "reports": "reports", "bills": "bills" };

  function currentRoute() {
    var hash = location.hash.replace(/^#\/?/, "").split("/")[0];
    return ROUTES[hash] || "dashboard";
  }

  function render() {
    var route = currentRoute();
    view.innerHTML = HLViews[route](state, month);
    document.querySelectorAll(".mainnav a").forEach(function (a) {
      a.classList.toggle("active", (a.getAttribute("data-route") || "") === (route === "dashboard" ? "" : route));
    });
    document.title = "Hearth Ledger — " + route.charAt(0).toUpperCase() + route.slice(1);
    wire(route);
    window.__shotReady = true;
  }

  function rerender() { saveHousehold(state); render(); }

  function wire(route) {
    if (route === "transactions") wireTransactions();
    if (route === "budgets") wireBudgets();
    if (route === "goals") wireGoals();
    if (route === "bills") wireBills();
  }

  function wireTransactions() {
    var form = document.getElementById("addTx");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = new FormData(form);
      var amount = Math.abs(parseFloat(f.get("amount")));
      if (!amount || amount <= 0) return;
      state.transactions.push({
        id: nextTransactionId(state),
        date: f.get("date"),
        desc: String(f.get("desc")).trim(),
        category: f.get("category"),
        amount: f.get("direction") === "in" ? amount : -amount,
        account: f.get("account")
      });
      rerender();
    });
    var search = document.getElementById("txSearch");
    var cat = document.getElementById("txCat");
    var kind = document.getElementById("txKind");
    function applyFilter() {
      var q = search.value.trim().toLowerCase();
      var rows = monthTransactions(state, month).filter(function (t) {
        if (cat.value !== "All categories" && t.category !== cat.value) return false;
        if (kind.value === "out" && t.amount >= 0) return false;
        if (kind.value === "in" && t.amount < 0) return false;
        if (q && t.desc.toLowerCase().indexOf(q) === -1 && t.category.toLowerCase().indexOf(q) === -1) return false;
        return true;
      });
      document.getElementById("txBody").innerHTML = rows.map(HLViews.txRow).join("") ||
        '<tr><td colspan="6">No transactions match — try a different search.</td></tr>';
      document.getElementById("txCount").textContent = rows.length + " transactions shown.";
    }
    [search, cat, kind].forEach(function (el) { el.addEventListener("input", applyFilter); });
  }

  function wireBudgets() {
    view.querySelectorAll("[data-budget-form]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var limit = parseFloat(new FormData(form).get("limit"));
        if (isNaN(limit) || limit < 0) return;
        state.budgets[form.getAttribute("data-budget-form")] = Math.round(limit);
        rerender();
      });
    });
  }

  function wireGoals() {
    view.querySelectorAll("[data-goal-form]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var amount = parseFloat(new FormData(form).get("amount"));
        if (!amount || amount <= 0) return;
        var goal = state.goals.find(function (g) { return g.id === form.getAttribute("data-goal-form"); });
        if (goal) goal.saved = Math.round((goal.saved + amount) * 100) / 100;
        rerender();
      });
    });
    var add = document.getElementById("addGoal");
    add.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = new FormData(add);
      var target = parseFloat(f.get("target"));
      if (!target || target <= 0) return;
      var colors = ["#0f766e", "#0284c7", "#d97706", "#7c3aed", "#db2777", "#65a30d"];
      state.goals.push({
        id: "g" + Date.now().toString(36),
        name: String(f.get("name")).trim(),
        note: "Started " + monthLabel(month) + ".",
        target: target,
        saved: Math.max(0, parseFloat(f.get("saved")) || 0),
        color: colors[state.goals.length % colors.length]
      });
      rerender();
    });
  }

  function wireBills() {
    var add = document.getElementById("addBill");
    add.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = new FormData(add);
      var amount = parseFloat(f.get("amount"));
      if (!amount || amount <= 0) return;
      state.bills.push({
        id: "b" + Date.now().toString(36),
        name: String(f.get("name")).trim(),
        amount: Math.round(amount * 100) / 100,
        due: f.get("due"),
        cycle: f.get("cycle"),
        paid: false
      });
      rerender();
    });
  }

  /* One delegated click handler for the whole view, registered once:
     delete-transaction and mark-bill-paid buttons live inside re-rendered HTML. */
  view.addEventListener("click", function (e) {
    var del = e.target.closest("[data-delete-tx]");
    if (del) {
      state.transactions = state.transactions.filter(function (t) { return t.id !== del.getAttribute("data-delete-tx"); });
      rerender();
      return;
    }
    var tog = e.target.closest("[data-bill-toggle]");
    if (tog) {
      var bill = state.bills.find(function (b) { return b.id === tog.getAttribute("data-bill-toggle"); });
      if (bill) bill.paid = !bill.paid;
      rerender();
    }
  });

  function exportCsv() {
    var lines = ["date,description,category,amount,account"];
    state.transactions.slice().sort(function (a, b) { return a.date.localeCompare(b.date); }).forEach(function (t) {
      lines.push([t.date, '"' + t.desc.replace(/"/g, '""') + '"', t.category, t.amount.toFixed(2), t.account].join(","));
    });
    var blob = new Blob([lines.join("\n")], { type: "text/csv" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "hearth-ledger-transactions.csv";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  /* Month picker: only months the household has figures for. */
  state.months.forEach(function (m) {
    var opt = document.createElement("option");
    opt.value = m;
    opt.textContent = monthLabel(m);
    monthSelect.appendChild(opt);
  });
  monthSelect.value = month;
  monthSelect.addEventListener("change", function () { month = monthSelect.value; render(); });

  document.getElementById("resetDemo").addEventListener("click", function () {
    if (confirm("Restore the Marlow household's starting figures? Your edits will be lost.")) {
      state = resetHousehold();
      render();
    }
  });
  document.getElementById("exportCsv").addEventListener("click", exportCsv);

  window.addEventListener("hashchange", render);
  render();
})();
