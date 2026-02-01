export function toISODateInput(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("es-GT", { year: "numeric", month: "2-digit", day: "2-digit" });
}

export function parseOrderNumber(input) {
  if (!input) return null;
  const s = String(input).trim();

  // Si pega un link con ?order=58432
  try {
    if (s.startsWith("http")) {
      const u = new URL(s);
      const q = u.searchParams.get("order") || u.searchParams.get("pedido") || u.searchParams.get("order_number");
      if (q && /^\d+$/.test(q)) return Number(q);
    }
  } catch (_) {}

  // Si solo es número
  const onlyDigits = s.replace(/[^\d]/g, "");
  if (onlyDigits && /^\d+$/.test(onlyDigits)) return Number(onlyDigits);

  return null;
}

export function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
