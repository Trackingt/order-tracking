import { supabase } from "./supabaseClient.js";
import { parseOrderNumber, formatDate } from "./utils.js";
import { STATUS_META } from "./constants.js";

const q = document.getElementById("q");
const btnSearch = document.getElementById("btnSearch");
const msg = document.getElementById("msg");

const result = document.getElementById("result");
const orderNumber = document.getElementById("orderNumber");
const clientName = document.getElementById("clientName");
const createdAt = document.getElementById("createdAt");
const eta = document.getElementById("eta");

const statusLabel = document.getElementById("statusLabel");
const statusDesc = document.getElementById("statusDesc");

const progressBar = document.getElementById("progressBar");
const dot0 = document.getElementById("dot0");
const dotMid = document.getElementById("dotMid");

const btnCopyLink = document.getElementById("btnCopyLink");

// ================== EVENTS ==================
btnSearch.addEventListener("click", search);

q.addEventListener("keydown", (e) => {
  if (e.key === "Enter") search();
});

if (btnCopyLink) {
  btnCopyLink.addEventListener("click", async () => {
    const num = orderNumber.textContent.replace("#", "").trim();
    const url = `${location.origin}${location.pathname}?order=${encodeURIComponent(num)}`;
    await navigator.clipboard.writeText(url);
    showMsg("Enlace copiado ✅", false);
  });
}


window.onload = () => {
  try {
    const url = new URL(window.location.href);
    const n = url.searchParams.get("order");

    if (n) {
      q.value = n;
      search();
    }
  } catch (e) {
    console.warn("No se pudo leer el parámetro order", e);
  }
};


// ================== SEARCH ==================
async function search() {
  showMsg("", false);
  result.classList.add("hidden");

  const n = parseOrderNumber(q.value);
  if (!n) return showMsg("Escribe un número de pedido válido.", true);

  btnSearch.disabled = true;
  btnSearch.textContent = "Buscando...";

  const { data, error } = await supabase
    .from("orders")
    .select(`
      id,
      order_number,
      client_name,
      current_status,
      estimated_delivery_date,
      created_at
    `)
    .eq("order_number", n)
    .maybeSingle();

  btnSearch.disabled = false;
  btnSearch.textContent = "Buscar";

  if (error) return showMsg(`Error: ${error.message}`, true);
  if (!data) return showMsg("No encontré ese pedido. Verifica el número.", true);

  paint(data);
}

// ================== RENDER ==================
function paint(order) {
  result.classList.remove("hidden");

  orderNumber.textContent = `#${order.order_number}`;
  clientName.textContent = order.client_name || "—";
  createdAt.textContent = formatDate(order.created_at);
  eta.textContent = order.estimated_delivery_date
    ? formatDate(order.estimated_delivery_date)
    : "—";

  const meta = STATUS_META[order.current_status] || {
    label: order.current_status,
    desc: "",
  };

  statusLabel.textContent = meta.label;
  statusDesc.textContent = meta.desc;

  // ===== PROGRESS BAR =====
  let pct = 0;
  if (order.current_status === "CREADO") pct = 33;
  if (order.current_status === "PRODUCCION") pct = 66;
  if (order.current_status === "LISTO") pct = 100;

  progressBar.style.width = `${pct}%`;

  // ===== DOTS =====
  dot0.className = baseDot(
    ["CREADO", "PRODUCCION", "LISTO"].includes(order.current_status)
  );

  dotMid.className = baseDot(
    ["PRODUCCION", "LISTO"].includes(order.current_status)
  );
}

// ================== HELPERS ==================
function baseDot(active) {
  return (
    "w-7 h-7 rounded-full border-4 border-white shadow-sm flex items-center justify-center " +
    (active ? "bg-green-500" : "bg-slate-300")
  );
}

function showMsg(text, isErr) {
  msg.textContent = text;
  msg.className =
    "mt-3 text-sm " + (isErr ? "text-red-600" : "text-green-600");
}
