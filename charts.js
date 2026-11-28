/* Hearth Ledger — charts drawn as inline SVG, no library, no network.
   Every chart is built from the numbers it is given, so it always matches
   the tables beside it. */

function donutChart(slices, size) {
  var total = slices.reduce(function (sum, s) { return sum + s.value; }, 0);
  var r = 62, cx = 80, cy = 80, circ = 2 * Math.PI * r;
  var offset = 0;
  var rings = slices.filter(function (s) { return s.value > 0; }).map(function (s) {
    var frac = total ? s.value / total : 0;
    var dash = frac * circ;
    var gap = circ - dash;
    var out = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + s.color +
      '" stroke-width="26" stroke-dasharray="' + dash.toFixed(1) + " " + gap.toFixed(1) +
      '" stroke-dashoffset="' + (-offset).toFixed(1) + '"/>';
    offset += dash;
    return out;
  }).join("");
  var center = total
    ? '<text x="80" y="76" text-anchor="middle" class="donut-total">' + moneyShort(total) + '</text>' +
      '<text x="80" y="94" text-anchor="middle" class="donut-label">spent</text>'
    : '<text x="80" y="86" text-anchor="middle" class="donut-label">No spending</text>';
  return '<svg class="donut" viewBox="0 0 160 160" width="' + size + '" height="' + size +
    '" role="img" aria-label="Spending by category, ' + money(total) + ' in total">' +
    '<circle cx="80" cy="80" r="62" fill="none" stroke="#e9e2d4" stroke-width="26"/>' +
    rings + center + '</svg>';
}

function barChart(rows, maxValue) {
  var max = maxValue || Math.max.apply(null, rows.map(function (r) { return r.value; }).concat([1]));
  var bars = rows.map(function (r) {
    var w = Math.max(2, Math.round((r.value / max) * 100));
    return '<div class="bar-row"><span class="bar-name">' + escapeHtml(r.label) + '</span>' +
      '<span class="bar-track"><span class="bar-fill" style="width:' + w + '%;background:' + r.color + '"></span></span>' +
      '<span class="bar-value">' + money(r.value) + '</span></div>';
  }).join("");
  return '<div class="bars">' + bars + '</div>';
}

function trendChart(points) {
  var max = Math.max.apply(null, points.map(function (p) { return Math.max(p.income, p.spent); }).concat([1]));
  var cols = points.map(function (p) {
    var hIn = Math.max(4, Math.round((p.income / max) * 120));
    var hOut = Math.max(4, Math.round((p.spent / max) * 120));
    return '<div class="trend-col"><div class="trend-bars">' +
      '<span class="trend-bar in" style="height:' + hIn + 'px" title="Income ' + money(p.income) + '"></span>' +
      '<span class="trend-bar out" style="height:' + hOut + 'px" title="Spent ' + money(p.spent) + '"></span></div>' +
      '<span class="trend-month">' + escapeHtml(p.label) + '</span>' +
      '<span class="trend-saved">saved ' + money(p.income - p.spent) + '</span></div>';
  }).join("");
  return '<div class="trend">' + cols + '</div>' +
    '<p class="legend"><span class="swatch in"></span> Income &nbsp; <span class="swatch out"></span> Spent</p>';
}
