import { supabase } from "./supabaseClient.js";
import { ORDER_STATUSES } from "./constants.js";
import { DEFAULT_CHANGED_BY } from "./config.js";
import { escapeHtml, formatDate, toISODateInput } from "./utils.js";
import { fillStatusSelect, renderHistory } from "./ui.js";

guard();

/* ================= LOGOUT ================= */
const btnLogout = document.getElementById("btnLogout");
btnLogout.addEventListener("click", () => {
  localStorage.removeItem("admin_authed");
  location.href = "admin-login.html";
});

/* ================= FORM CREATE ================= */
const f_order_number = document.getElementById("f_order_number");
const f_client_name = document.getElementById("f_client_name");
const f_client_phone = document.getElementById("f_client_phone");
const f_client_email = document.getElementById("f_client_email");
const f_eta = document.getElementById("f_eta");
const btnCreate = document.getElementById("btnCreate");
const createMsg = document.getElementById("createMsg");

/* ================= LIST ================= */
const search = document.getElementById("search");
const sort = document.getElementById("sort");
const btnReload = document.getElementById("btnReload");
const adminMsg = document.getElementById("adminMsg");
const tbody = document.getElementById("tbody");

/* ================= MODAL ================= */
const modal = document.getElementById("modal");
const m_close = document.getElementById("m_close");
const m_order_number = document.getElementById("m_order_number");
const m_status = document.getElementById("m_status");
const m_eta = document.getElementById("m_eta");
const m_comment = document.getElementById("m_comment");
const m_save = document.getElementById("m_save");
const m_delete = document.getElementById("m_delete");
const m_msg = document.getElementById("m_msg");
const m_history = document.getElementById("m_history");

let orders = [];
let selected = null;

/* ================= EVENTS ================= */
btnReload.addEventListener("click", load);
search.addEventListener("input", renderTable);
sort.addEventListener("change", renderTable);
btnCreate.addEventListener("click", createOrder);

m_close.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => e.target === modal && closeModal());
m_save.addEventListener("click", saveEdit);
m_delete.addEventListener("click", deleteOrder);

/* ================= INIT ================= */
fillStatusSelect(m_status, "CREADO");
load();

/* ================= LOAD ================= */
async function load() {
  showAdminMsg("Cargando...", false);

  const { data, error } = await supabase
    .from("orders")
    .select("id,order_number,client_name,client_phone,client_email,current_status,estimated_delivery_date,created_at")
    .order("created_at", { ascending: false });

  if (error) return showAdminMsg(`Error: ${error.message}`, true);

  orders = data || [];
  renderTable();
  showAdminMsg(`Listo. ${orders.length} pedidos.`, false);
}

/* ================= TABLE ================= */
function renderTable() {
  const q = (search.value || "").toLowerCase().trim();
  let list = [...orders];

  if (q) {
    list = list.filter((o) =>
      String(o.order_number).includes(q) ||
      String(o.client_name || "").toLowerCase().includes(q) ||
      String(o.client_phone || "").includes(q) ||
      String(o.client_email || "").toLowerCase().includes(q)
    );
  }

  if (sort.value === "created_asc")
    list.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  if (sort.value === "created_desc")
    list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  if (sort.value === "status")
    list.sort((a, b) => a.current_status.localeCompare(b.current_status));

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="px-4 py-6 text-slate-500">Sin resultados.</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map(o => `
    <tr class="border-t hover:bg-slate-50">
      <td class="px-4 py-3 font-semibold">#${escapeHtml(o.order_number)}</td>
      <td class="px-4 py-3">${escapeHtml(o.client_name || "—")}</td>
      <td class="px-4 py-3">${escapeHtml(o.client_phone || "—")}</td>
      <td class="px-4 py-3">${escapeHtml(o.client_email || "—")}</td>
      <td class="px-4 py-3">
        <span class="text-xs px-2 py-1 rounded-full border bg-slate-100">
          ${escapeHtml(o.current_status)}
        </span>
      </td>
      <td class="px-4 py-3 text-slate-600">${formatDate(o.created_at)}</td>
      <td class="px-4 py-3 text-right space-y-2">
        <button
          data-id="${o.id}"
          class="btnEdit w-full px-3 py-2 rounded-xl border bg-white hover:bg-slate-50 text-sm"
        >
          Editar
        </button>
        <button
          data-order="${o.order_number}"
          class="btnCopy w-full px-3 py-2 rounded-xl border bg-white hover:bg-slate-50 text-sm"
        >
          Copiar enlace
        </button>
      </td>
    </tr>
  `).join("");

  // EDITAR
  tbody.querySelectorAll(".btnEdit").forEach(btn => {
    btn.addEventListener("click", () => openEdit(btn.dataset.id));
  });

  // COPIAR ENLACE
  tbody.querySelectorAll(".btnCopy").forEach(btn => {
    btn.addEventListener("click", async () => {
      const order = btn.dataset.order;
      const link = `${location.origin}${location.pathname.replace("admin.html","index.html")}?order=${order}`;
      await navigator.clipboard.writeText(link);
      showAdminMsg(`Enlace copiado #${order} ✅`, false);
    });
  });
}


/* ================= CREATE ================= */
async function createOrder() {
  showCreateMsg("", false);

  const order_number = Number(f_order_number.value);
  const client_name = f_client_name.value.trim();
  const client_phone = f_client_phone.value.trim();
  const client_email = f_client_email.value.trim();
  const eta = f_eta.value || null;

  if (!order_number) return showCreateMsg("Número inválido.", true);
  if (!client_name) return showCreateMsg("Cliente requerido.", true);

  btnCreate.disabled = true;
  btnCreate.textContent = "Creando...";

  const { data, error } = await supabase
    .from("orders")
    .insert({
      order_number,
      client_name,
      client_phone,
      client_email,
      current_status: "CREADO",
      estimated_delivery_date: eta,
    })
    .select("id,order_number")
    .single();

  btnCreate.disabled = false;
  btnCreate.textContent = "Crear pedido";

  if (error) return showCreateMsg(`Error: ${error.message}`, true);

  await supabase.from("order_status_history").insert({
    order_id: data.id,
    status: "CREADO",
    comment: "Pedido creado",
    changed_by: DEFAULT_CHANGED_BY,
  });

  showCreateMsg(`Pedido #${data.order_number} creado ✅`, false);

  f_order_number.value = "";
  f_client_name.value = "";
  f_client_phone.value = "";
  f_client_email.value = "";
  f_eta.value = "";

  await load();
}

/* ================= EDIT ================= */
async function openEdit(id) {
  const { data, error } = await supabase
    .from("orders")
    .select(`
      id,order_number,current_status,estimated_delivery_date,
      order_status_history (id,status,comment,changed_by,created_at)
    `)
    .eq("id", id)
    .single();

  if (error) return showAdminMsg(`Error: ${error.message}`, true);

  selected = data;
  m_order_number.textContent = `#${data.order_number}`;
  fillStatusSelect(m_status, data.current_status);
  m_eta.value = toISODateInput(data.estimated_delivery_date);
  m_comment.value = "";
renderHistory(m_history, data.order_status_history || []);


  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeModal() {
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  selected = null;
}

/* ================= SAVE ================= */
async function saveEdit() {
  if (!selected) return;

  const status = m_status.value;
  const eta = m_eta.value || null;
  const comment = m_comment.value.trim();

  m_save.disabled = true;
  m_save.textContent = "Guardando...";

  await supabase
    .from("orders")
    .update({ current_status: status, estimated_delivery_date: eta })
    .eq("id", selected.id);

  await supabase.from("order_status_history").insert({
    order_id: selected.id,
    status,
    comment: comment || null,
    changed_by: DEFAULT_CHANGED_BY,
  });

  m_save.disabled = false;
  m_save.textContent = "Guardar";

  await load();
  await openEdit(selected.id);
  showModalMsg("Guardado ✅", false);
}

/* ================= DELETE ================= */
async function deleteOrder() {
  if (!selected || !confirm(`Eliminar pedido #${selected.order_number}?`)) return;

  await supabase.from("order_status_history").delete().eq("order_id", selected.id);
  await supabase.from("orders").delete().eq("id", selected.id);

  closeModal();
  await load();
  showAdminMsg("Pedido eliminado ✅", false);
}

/* ================= MESSAGES ================= */
function showCreateMsg(text, err) {
  createMsg.textContent = text;
  createMsg.className = `text-sm mt-2 ${err ? "text-red-600" : "text-green-600"}`;
}

function showAdminMsg(text, err) {
  adminMsg.textContent = text;
  adminMsg.className = `text-sm mt-3 ${err ? "text-red-600" : "text-slate-600"}`;
}

function showModalMsg(text, err) {
  m_msg.textContent = text;
  m_msg.className = `text-sm ${err ? "text-red-600" : "text-green-600"}`;
}

/* ================= GUARD ================= */
function guard() {
  if (localStorage.getItem("admin_authed") !== "1") {
    location.href = "admin-login.html";
  }
}
