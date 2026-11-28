/* Hearth Ledger — small formatting helpers, one job each. */

function money(amount) {
  var sign = amount < 0 ? "-" : "";
  var abs = Math.abs(amount);
  return sign + "$" + abs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function moneyShort(amount) {
  if (Math.abs(amount) >= 1000) return "$" + (amount / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  return "$" + Math.round(amount);
}

function moneySigned(amount) {
  return (amount < 0 ? "-" : "+") + money(Math.abs(amount)).slice(0);
}

function monthLabel(month) {
  var parts = month.split("-");
  var names = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
  return names[parseInt(parts[1], 10) - 1] + " " + parts[0];
}

function monthShort(month) {
  return monthLabel(month).slice(0, 3) + " " + month.slice(0, 4);
}

function dateLabel(iso) {
  var parts = iso.split("-");
  var names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return names[parseInt(parts[1], 10) - 1] + " " + parseInt(parts[2], 10);
}

function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
