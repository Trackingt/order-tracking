import { ORDER_STATUSES, STATUS_META } from "./constants.js";
import { escapeHtml, formatDate } from "./utils.js";

export function calcProgressPercent(current_status) {
  const idx = ORDER_STATUSES.indexOf(current_status);
  if (idx < 0) return 0;
  return ((idx + 1) / ORDER_STATUSES.length) * 100;
}

export function renderHistory(container, historyRows) {
  if (!container) return;
  if (!historyRows || historyRows.length === 0) {
    container.innerHTML = `<div class="text-sm text-slate-500">Sin historial.</div>`;
    return;
  }

  const sorted = [...historyRows].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  container.innerHTML = sorted
    .map((r) => {
      const meta = STATUS_META[r.status] || { label: r.status, desc: "" };
      return `
        <div class="border rounded-2xl p-4 bg-white">
          <div class="flex items-start justify-between gap-3">
            <div>
              <div class="font-bold">${escapeHtml(meta.label)}</div>
              <div class="text-xs text-slate-500 mt-0.5">${escapeHtml(formatDate(r.created_at))} · ${escapeHtml(r.changed_by || "—")}</div>
            </div>
            <div class="text-xs px-2 py-1 rounded-full bg-slate-100 border">${escapeHtml(r.status)}</div>
          </div>
          ${
            r.comment
              ? `<div class="mt-2 text-sm text-slate-700">${escapeHtml(r.comment)}</div>`
              : `<div class="mt-2 text-sm text-slate-400">Sin comentario</div>`
          }
        </div>
      `;
    })
    .join("");
}

export function fillStatusSelect(selectEl, current) {
  selectEl.innerHTML = ORDER_STATUSES.map((s) => `<option value="${s}" ${s === current ? "selected" : ""}>${s}</option>`).join("");
}
