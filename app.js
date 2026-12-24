(() => {
  const cfg = window.APP_CONFIG || {};
  const list = document.querySelector("#installments");
  const message = document.querySelector("#message");
  const status = document.querySelector("#sync-status");
  const count = document.querySelector("#paid-count");
  const percent = document.querySelector("#progress-percent");
  const bar = document.querySelector("#progress-bar");
  const validConfig = cfg.supabaseUrl?.startsWith("https://") && cfg.supabaseAnonKey && !cfg.supabaseAnonKey.startsWith("COLE_");
  const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const fmtDate = (iso) => new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

  async function api(path, options = {}) {
    const response = await fetch(`${cfg.supabaseUrl}/rest/v1/${path}`, {
      ...options,
      headers: {
        apikey: cfg.supabaseAnonKey,
        Authorization: `Bearer ${cfg.supabaseAnonKey}`,
        "Content-Type": "application/json",
        ...(options.headers || {})
      }
    });
    if (!response.ok) throw new Error(`Falha ao sincronizar (${response.status}).`);
    return response.status === 204 ? null : response.json();
  }

  function paint(rows) {
    const paid = rows.filter((row) => row.paid).length;
    const done = Math.round((paid / 27) * 100);
    count.textContent = String(paid);
    percent.textContent = `${done}%`;
    bar.style.width = `${done}%`;
    list.replaceChildren(...rows.map((row) => {
      const label = document.createElement("label");
      label.className = `row${row.paid ? " is-paid" : ""}`;
      const number = document.createElement("span"); number.className = "num"; number.textContent = String(row.id).padStart(2, "0");
      const main = document.createElement("span"); main.className = "row-main";
      const title = document.createElement("b"); title.textContent = `Parcela ${row.id}`;
      const due = document.createElement("small"); due.textContent = `Vence em ${fmtDate(row.due_date)}`;
      main.append(title, due);
      const amount = document.createElement("span"); amount.className = "amount"; amount.textContent = brl.format(185.19);
      const wrap = document.createElement("span"); wrap.className = "check-wrap";
      const checkbox = document.createElement("input"); checkbox.type = "checkbox"; checkbox.checked = row.paid; checkbox.setAttribute("aria-label", `Marcar parcela ${row.id} como ${row.paid ? "n�o paga" : "paga"}`);
      const visual = document.createElement("span"); visual.className = "check";
      checkbox.addEventListener("change", () => update(row.id, checkbox.checked, checkbox));
      wrap.append(checkbox, visual); label.append(number, main, amount, wrap); return label;
    }));
  }

  async function refresh() {
    const rows = await api("bike_installments?select=id,due_date,paid,paid_at&order=id.asc");
    if (!Array.isArray(rows) || rows.length !== 27) throw new Error("As parcelas ainda n�o foram inicializadas. Confira o passo do SQL no README.");
    paint(rows); status.textContent = "sincronizado"; message.textContent = "";
  }

  async function update(id, paid, checkbox) {
    checkbox.disabled = true; message.textContent = "Salvando.";
    try {
      await api(`bike_installments?id=eq.${id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ paid, paid_at: paid ? new Date().toISOString() : null }) });
      await refresh();
    } catch (error) {
      checkbox.checked = !paid; message.textContent = error.message || "N�o foi poss�vel salvar.";
    } finally { checkbox.disabled = false; }
  }

  if (!validConfig) {
    status.textContent = "configura��o pendente";
    message.textContent = "Conecte este site ao Supabase seguindo o README para ativar a sincroniza��o.";
    list.innerHTML = '<div class="empty">As parcelas aparecer�o aqui depois da configura��o do banco.</div>';
    return;
  }
  refresh().catch((error) => { status.textContent = "sem conex�o"; message.textContent = error.message || "Confira a conex�o com o Supabase."; });
  window.setInterval(() => refresh().catch(() => { status.textContent = "tentando reconectar"; }), 15000);
})();

