/* Hearth Ledger — one renderer per page. Each returns HTML for the month
   it is given; main.js puts it on screen and wires its controls. */

var HLViews = (function () {

  function statCard(label, value, note, tone) {
    return '<div class="stat ' + (tone || "") + '"><span class="stat-label">' + label + '</span>' +
      '<strong class="stat-value">' + value + '</strong><span class="stat-note">' + note + '</span></div>';
  }

  function categoryRow(state, totals, cat) {
    var spent = totals.byCategory[cat.name] || 0;
    var limit = state.budgets[cat.name] || 0;
    var p = limit ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
    var over = limit && spent > limit;
    return '<div class="cat-row"><span class="dot" style="background:' + cat.color + '"></span>' +
      '<span class="cat-name">' + cat.name + '</span>' +
      '<span class="cat-bar"><span style="width:' + p + '%;background:' + (over ? "#dc2626" : cat.color) + '"></span></span>' +
      '<span class="cat-nums">' + money(spent) + ' <em>of ' + money(limit) + '</em></span>' +
      '<span class="cat-pct' + (over ? " over" : "") + '">' + (over ? "over by " + money(spent - limit) : p + "%") + '</span></div>';
  }

  function txRow(t) {
    var cls = t.amount >= 0 ? "in" : "out";
    return '<tr><td>' + dateLabel(t.date) + '</td><td>' + escapeHtml(t.desc) + '</td>' +
      '<td><span class="tag">' + escapeHtml(t.category) + '</span></td>' +
      '<td>' + escapeHtml(t.account) + '</td>' +
      '<td class="num ' + cls + '">' + moneySigned(t.amount) + '</td>' +
      '<td><button type="button" class="mini danger" data-delete-tx="' + t.id + '">Delete</button></td></tr>';
  }

  function dashboard(state, month) {
    var totals = monthTotals(state, month);
    var onTrack = state.categories.filter(function (c) {
      return (totals.byCategory[c.name] || 0) <= (state.budgets[c.name] || 0);
    }).length;
    var slices = state.categories.filter(function (c) { return c.name !== "Savings"; })
      .map(function (c) { return { label: c.name, value: totals.byCategory[c.name] || 0, color: c.color }; });
    var upcoming = state.bills.filter(function (b) { return !b.paid; })
      .sort(function (a, b) { return a.due.localeCompare(b.due); }).slice(0, 3);
    var recent = monthTransactions(state, month).slice(0, 5);
    var topGoal = state.goals.slice().sort(function (a, b) { return (b.saved / b.target) - (a.saved / a.target); })[0];
    var dayPace = totals.spent / 28;
    var paceNote = totals.spent > 0
      ? "About " + money(dayPace) + " a day so far in " + monthLabel(month)
      : "Nothing spent yet in " + monthLabel(month);

    var billsHtml = upcoming.length ? upcoming.map(function (b) {
      return '<li><span><strong>' + escapeHtml(b.name) + '</strong><small>due ' + dateLabel(b.due) + '</small></span>' +
        '<strong>' + money(b.amount) + '</strong></li>';
    }).join("") : '<li><span><strong>All caught up</strong><small>no unpaid bills on the list</small></span><strong>—</strong></li>';

    return '<section class="page-head"><div><h1>' + monthLabel(month) + ' at a glance</h1>' +
      '<p>' + escapeHtml(state.household) + ' — ' + escapeHtml(state.members) + '. ' +
      'Income lands on the 1st; rent goes out the same day, so the month starts honest.</p></div>' +
      '<a class="btn primary" href="#/transactions">+ Add a transaction</a></section>' +

      '<section class="stats">' +
      statCard("Money in", money(totals.income), "Salaries + tutoring", "good") +
      statCard("Money out", money(totals.spent), paceNote, "") +
      statCard("Set aside", money(totals.saved), "To the emergency fund", "good") +
      statCard("Left to plan", money(totals.left), onTrack + " of " + state.categories.length + " budgets on track", totals.left < 0 ? "bad" : "good") +
      '</section>' +

      '<section class="grid-2">' +
      '<div class="card"><h2>Where the money went</h2>' +
      '<div class="donut-wrap">' + donutChart(slices, 180) +
      '<div class="donut-legend">' + slices.filter(function (s) { return s.value > 0; }).map(function (s) {
        return '<span><i style="background:' + s.color + '"></i>' + s.label + ' — ' + money(s.value) + '</span>';
      }).join("") + '</div></div>' +
      '<p class="card-note">Housing is the biggest slice, as it should be — it is fixed, so the fight is won in groceries and dining.</p></div>' +

      '<div class="card"><h2>Budgets this month</h2>' +
      state.categories.map(function (c) { return categoryRow(state, totals, c); }).join("") +
      '<p class="card-note"><a href="#/budgets">Adjust a budget &rarr;</a></p></div>' +
      '</section>' +

      '<section class="grid-3">' +
      '<div class="card"><h2>Next bills to pay</h2><ul class="bill-mini">' + billsHtml + '</ul>' +
      '<p class="card-note"><a href="#/bills">See all bills &rarr;</a></p></div>' +
      '<div class="card"><h2>Latest spending</h2><ul class="mini-list">' +
      recent.map(function (t) {
        return '<li><span>' + escapeHtml(t.desc) + '<small>' + dateLabel(t.date) + ' · ' + escapeHtml(t.category) + '</small></span>' +
          '<strong class="' + (t.amount >= 0 ? "in" : "out") + '">' + moneySigned(t.amount) + '</strong></li>';
      }).join("") + '</ul><p class="card-note"><a href="#/transactions">All transactions &rarr;</a></p></div>' +
      '<div class="card"><h2>Closest goal</h2><p class="goal-name">' + escapeHtml(topGoal.name) + '</p>' +
      '<p class="goal-nums">' + money(topGoal.saved) + ' of ' + money(topGoal.target) + ' — ' + pct(topGoal.saved, topGoal.target) + '%</p>' +
      '<div class="progress"><span style="width:' + pct(topGoal.saved, topGoal.target) + '%;background:' + topGoal.color + '"></span></div>' +
      '<p class="card-note">' + escapeHtml(topGoal.note) + ' <a href="#/goals">All goals &rarr;</a></p></div>' +
      '</section>';
  }

  function transactions(state, month) {
    var list = monthTransactions(state, month);
    var totals = monthTotals(state, month);
    var cats = ["All categories"].concat(state.categories.map(function (c) { return c.name; })).concat(["Income"]);
    return '<section class="page-head"><div><h1>Transactions</h1>' +
      '<p>Every dollar in and out for ' + monthLabel(month) + ' — ' + list.length + ' entries, ' +
      money(totals.income) + ' in and ' + money(totals.spent + totals.saved) + ' out.</p></div></section>' +

      '<section class="card"><h2>Add a transaction</h2>' +
      '<form id="addTx" class="form-row">' +
      '<label>Date<input type="date" name="date" value="' + month + '-28" required></label>' +
      '<label class="wide">Description<input type="text" name="desc" placeholder="e.g. GreenMart — weekly shop" required maxlength="80"></label>' +
      '<label>Category<select name="category">' +
      state.categories.map(function (c) { return '<option>' + c.name + '</option>'; }).join("") + '<option>Income</option></select></label>' +
      '<label>Amount ($) <input type="number" name="amount" step="0.01" min="0.01" placeholder="0.00" required></label>' +
      '<label>Direction<select name="direction"><option value="out">Money out</option><option value="in">Money in</option></select></label>' +
      '<label>Account<select name="account"><option>Joint checking</option><option>Joint debit</option><option>Cash</option></select></label>' +
      '<button class="btn primary" type="submit">Add it</button></form>' +
      '<p class="card-note">Saved in this browser only. Delete any entry with its Delete button — totals update at once.</p></section>' +

      '<section class="card"><h2>Filter</h2><div class="form-row filters">' +
      '<label class="wide">Search<input type="search" id="txSearch" placeholder="Search descriptions…"></label>' +
      '<label>Category<select id="txCat">' + cats.map(function (c) { return '<option>' + c + '</option>'; }).join("") + '</select></label>' +
      '<label>Show<select id="txKind"><option value="all">Money in &amp; out</option><option value="out">Money out only</option><option value="in">Money in only</option></select></label>' +
      '</div>' +
      '<div class="table-wrap"><table class="tx-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Account</th><th class="num">Amount</th><th></th></tr></thead>' +
      '<tbody id="txBody">' + list.map(txRow).join("") + '</tbody></table></div>' +
      '<p class="card-note" id="txCount">' + list.length + ' transactions shown.</p></section>';
  }

  function budgets(state, month) {
    var totals = monthTotals(state, month);
    var totalLimit = Object.keys(state.budgets).reduce(function (s, k) { return s + state.budgets[k]; }, 0);
    var totalSpent = state.categories.reduce(function (s, c) { return s + (totals.byCategory[c.name] || 0); }, 0);
    var needs = state.categories.filter(function (c) { return c.kind === "need"; });
    var wants = state.categories.filter(function (c) { return c.kind === "want"; });
    function kindSum(list) {
      return list.reduce(function (s, c) { return s + (totals.byCategory[c.name] || 0); }, 0);
    }
    return '<section class="page-head"><div><h1>Budgets</h1>' +
      '<p>A limit for every part of the household. ' + money(totalSpent) + ' spent against ' + money(totalLimit) +
      ' planned in ' + monthLabel(month) + ' — ' + money(Math.max(0, totalLimit - totalSpent)) + ' of the plan still unspent.</p></div></section>' +

      '<section class="card"><h2>Needs, wants &amp; saving — ' + monthLabel(month) + '</h2>' +
      barChart([
        { label: "Needs (home, food, bills, health, kids)", value: kindSum(needs), color: "#0f766e" },
        { label: "Wants (dining out, fun)", value: kindSum(wants), color: "#db2777" },
        { label: "Saving (emergency fund)", value: totals.saved, color: "#15803d" }
      ]) +
      '<p class="card-note">Needs take ' + pct(kindSum(needs), totals.spent + totals.saved) + '% of what left the accounts. ' +
      'The old 50 / 30 / 20 rule is a guide, not a law — this household runs closer to 70 / 5 / 25, and that is fine while rent is high.</p></section>' +

      '<section class="budget-grid">' + state.categories.map(function (c) {
        var spent = totals.byCategory[c.name] || 0;
        var limit = state.budgets[c.name] || 0;
        var p = limit ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
        var over = spent > limit;
        return '<article class="card budget-card"><div class="budget-top"><span class="dot" style="background:' + c.color + '"></span>' +
          '<h2>' + c.name + '</h2><span class="kind-tag">' + (c.kind === "need" ? "Need" : c.kind === "want" ? "Want" : "Saving") + '</span></div>' +
          '<p class="budget-nums"><strong>' + money(spent) + '</strong> of ' + money(limit) + ' <span class="' + (over ? "over" : "ok") + '">' +
          (over ? "over by " + money(spent - limit) : money(limit - spent) + " left") + '</span></p>' +
          '<div class="progress"><span style="width:' + p + '%;background:' + (over ? "#dc2626" : c.color) + '"></span></div>' +
          '<form class="budget-edit" data-budget-form="' + c.name + '">' +
          '<label>Monthly limit $<input type="number" name="limit" min="0" step="5" value="' + limit + '" required></label>' +
          '<button class="btn" type="submit">Save limit</button></form></article>';
      }).join("") + '</section>';
  }

  function goals(state) {
    var totalSaved = state.goals.reduce(function (s, g) { return s + g.saved; }, 0);
    var totalTarget = state.goals.reduce(function (s, g) { return s + g.target; }, 0);
    return '<section class="page-head"><div><h1>Savings goals</h1>' +
      '<p>' + money(totalSaved) + ' saved toward ' + money(totalTarget) + ' of goals — ' + pct(totalSaved, totalTarget) +
      '% of the way there. Small, regular moves beat one big one.</p></div></section>' +

      '<section class="goal-grid">' + state.goals.map(function (g) {
        var p = pct(g.saved, g.target);
        return '<article class="card goal-card"><h2>' + escapeHtml(g.name) + '</h2>' +
          '<p class="goal-note">' + escapeHtml(g.note) + '</p>' +
          '<p class="goal-nums"><strong>' + money(g.saved) + '</strong> of ' + money(g.target) + ' <span>' + p + '%</span></p>' +
          '<div class="progress tall"><span style="width:' + p + '%;background:' + g.color + '"></span></div>' +
          '<p class="goal-left">' + (g.saved >= g.target ? "Goal reached — well done." : money(g.target - g.saved) + " still to go.") + '</p>' +
          '<form class="form-row goal-add" data-goal-form="' + g.id + '">' +
          '<label>Add $<input type="number" name="amount" min="1" step="1" placeholder="50" required></label>' +
          '<button class="btn" type="submit">Add to goal</button></form></article>';
      }).join("") + '</section>' +

      '<section class="card"><h2>Start a new goal</h2>' +
      '<form id="addGoal" class="form-row">' +
      '<label class="wide">Goal name<input type="text" name="name" placeholder="e.g. New washing machine" required maxlength="60"></label>' +
      '<label>Target $<input type="number" name="target" min="1" step="1" placeholder="800" required></label>' +
      '<label>Already saved $<input type="number" name="saved" min="0" step="10" value="0"></label>' +
      '<button class="btn primary" type="submit">Create goal</button></form>' +
      '<p class="card-note">A goal with a number and a date gets saved; a wish without one does not. Give every goal a target before the month ends.</p></section>';
  }

  function reports(state, month) {
    var totals = monthTotals(state, month);
    var points = state.history.map(function (h) {
      return { label: monthShort(h.month), income: h.income, spent: h.spent };
    });
    points.push({ label: monthShort(month), income: totals.income, spent: totals.spent + totals.saved });
    var slices = state.categories.filter(function (c) { return c.name !== "Savings"; })
      .map(function (c) { return { label: c.name, value: totals.byCategory[c.name] || 0, color: c.color }; })
      .sort(function (a, b) { return b.value - a.value; });
    var biggest = monthTransactions(state, month)
      .filter(function (t) { return t.amount < 0 && t.category !== "Savings"; })
      .sort(function (a, b) { return a.amount - b.amount; }).slice(0, 5);
    var avgSpent = Math.round(points.reduce(function (s, p) { return s + p.spent; }, 0) / points.length);
    var best = points.slice().sort(function (a, b) { return (a.income - a.spent) - (b.income - b.spent); })[points.length - 1];
    return '<section class="page-head"><div><h1>Reports</h1>' +
      '<p>Six months of the household in numbers. Average monthly spending is ' + money(avgSpent) +
      '; the best saving month was ' + best.label + ' (' + money(best.income - best.spent) + ' kept).</p></div></section>' +

      '<section class="grid-2"><div class="card"><h2>Income vs spending — last 6 months</h2>' +
      trendChart(points) +
      '<p class="card-note">November counts the $400 emergency-fund transfer as money out of the spending accounts, because it is.</p></div>' +
      '<div class="card"><h2>Where November went</h2>' + barChart(slices) +
      '<p class="card-note">Housing alone is ' + pct(slices[0].value, totals.spent) + '% of spending. After rent, groceries are the lever that moves.</p></div></section>' +

      '<section class="grid-2"><div class="card"><h2>Biggest single expenses — ' + monthLabel(month) + '</h2><ol class="ranked">' +
      biggest.map(function (t, i) {
        return '<li><span class="rank">' + (i + 1) + '</span><span>' + escapeHtml(t.desc) + '<small>' + dateLabel(t.date) + ' · ' + escapeHtml(t.category) + '</small></span><strong>' + money(-t.amount) + '</strong></li>';
      }).join("") + '</ol></div>' +
      '<div class="card"><h2>Month by month</h2><table class="plain-table"><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Kept</th></tr></thead><tbody>' +
      points.map(function (p) {
        return '<tr><td>' + p.label + '</td><td class="num">' + money(p.income) + '</td><td class="num">' + money(p.spent) + '</td><td class="num ' + (p.income - p.spent >= 0 ? "in" : "out") + '">' + money(p.income - p.spent) + '</td></tr>';
      }).join("") + '</tbody></table>' +
      '<p class="card-note">Kept means income minus everything that left the accounts, saving included.</p></div></section>';
  }

  function bills(state) {
    var unpaid = state.bills.filter(function (b) { return !b.paid; });
    var paid = state.bills.filter(function (b) { return b.paid; });
    var unpaidTotal = unpaid.reduce(function (s, b) { return s + b.amount; }, 0);
    function billRow(b) {
      return '<li class="bill-row"><span class="bill-info"><strong>' + escapeHtml(b.name) + '</strong>' +
        '<small>due ' + dateLabel(b.due) + ' · ' + escapeHtml(b.cycle) + '</small></span>' +
        '<strong>' + money(b.amount) + '</strong>' +
        '<button type="button" class="btn ' + (b.paid ? "" : "primary") + '" data-bill-toggle="' + b.id + '">' +
        (b.paid ? "Mark unpaid" : "Mark paid") + '</button></li>';
    }
    return '<section class="page-head"><div><h1>Bills</h1>' +
      '<p>' + money(unpaidTotal) + ' still to pay across ' + unpaid.length + ' bills. ' +
      'Mark a bill paid the day the money leaves — never before.</p></div></section>' +

      '<section class="card"><h2>Add a bill</h2>' +
      '<form id="addBill" class="form-row">' +
      '<label class="wide">Bill name<input type="text" name="name" placeholder="e.g. City Power & Light" required maxlength="60"></label>' +
      '<label>Amount $<input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
      '<label>Due date<input type="date" name="due" value="2026-12-01" required></label>' +
      '<label>Cycle<select name="cycle"><option>Monthly</option><option>Quarterly</option><option>Yearly</option><option>One-off</option></select></label>' +
      '<button class="btn primary" type="submit">Add bill</button></form></section>' +

      '<section class="grid-2"><div class="card"><h2>Still to pay (' + unpaid.length + ')</h2>' +
      (unpaid.length ? '<ul class="bill-list">' + unpaid.sort(function (a, b) { return a.due.localeCompare(b.due); }).map(billRow).join("") + '</ul>'
        : '<p class="card-note">Nothing outstanding. Enjoy the quiet — it never lasts.</p>') + '</div>' +
      '<div class="card"><h2>Already paid (' + paid.length + ')</h2>' +
      (paid.length ? '<ul class="bill-list">' + paid.sort(function (a, b) { return b.due.localeCompare(a.due); }).map(billRow).join("") + '</ul>'
        : '<p class="card-note">No paid bills yet.</p>') + '</div></section>';
  }

  return {
    dashboard: dashboard,
    transactions: transactions,
    budgets: budgets,
    goals: goals,
    reports: reports,
    bills: bills,
    txRow: txRow
  };
})();
