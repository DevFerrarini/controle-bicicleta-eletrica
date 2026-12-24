(() => {
  const cfg = {
    supabaseUrl: "https://ishvcrpfjaytbnhrosct.supabase.co",
    supabaseAnonKey: "sb_publishable_DhyFu8nlHCi5YdmNz3eFCw_bs7nmBB9"
  };
  const list = document.querySelector("#installments");
  const message = document.querySelector("#message");
  const status = document.querySelector("#sync-status");
  const count = document.querySelector("#paid-count");
  const percent = document.querySelector("#progress-percent");
  const bar = document.querySelector("#progress-bar");
  const passphraseInput = document.querySelector("#receipt-passphrase");
  const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const fmtDate = (iso) => new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

  async function api(path, options = {}) {
    const response = await fetch(`${cfg.supabaseUrl}/rest/v1/${path}`, {
      ...options,
      headers: {
        apikey: cfg.supabaseAnonKey,
        "Content-Type": "application/json",
        ...(options.headers || {})
      }
    });
    if (!response.ok) throw new Error(`Falha ao sincronizar (${response.status}).`);
    return response.status === 204 ? null : response.json();
  }

  function storagePath(path) {
    return path.split("/").map(encodeURIComponent).join("/");
  }

  async function storageObject(path, options = {}) {
    const response = await fetch(`${cfg.supabaseUrl}/storage/v1/object/pix-receipts/${storagePath(path)}`, {
      ...options,
      headers: { apikey: cfg.supabaseAnonKey, ...(options.headers || {}) }
    });
    if (!response.ok) throw new Error(`Falha no comprovante (${response.status}).`);
    return response;
  }

  async function deriveReceiptKey(passphrase, salt) {
    const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 250000, hash: "SHA-256" },
      material,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  async function encryptReceipt(file, passphrase) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveReceiptKey(passphrase, salt);
    const encrypted = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, await file.arrayBuffer()));
    const payload = new Uint8Array(29 + encrypted.length);
    payload[0] = 1;
    payload.set(salt, 1);
    payload.set(iv, 17);
    payload.set(encrypted, 29);
    return payload;
  }

  async function decryptReceipt(payload, passphrase, type) {
    const bytes = new Uint8Array(payload);
    if (bytes.length < 30 || bytes[0] !== 1) throw new Error("Este arquivo de comprovante n\u00e3o foi reconhecido.");
    const salt = bytes.slice(1, 17);
    const iv = bytes.slice(17, 29);
    const key = await deriveReceiptKey(passphrase, salt);
    const clear = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, bytes.slice(29));
    return new Blob([clear], { type: type || "application/octet-stream" });
  }

  function setMessage(text, isError = false) {
    message.textContent = text;
    message.classList.toggle("is-error", isError);
  }

  function receiptActions(row) {
    const actions = document.createElement("div");
    actions.className = "receipt-actions";
    if (row.receipt_path) {
      const open = document.createElement("button");
      open.type = "button";
      open.className = "receipt-button secondary";
      open.textContent = "Abrir comprovante Pix";
      open.addEventListener("click", () => void openReceipt(row));
      actions.append(open);
    }

    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg";
    input.className = "receipt-file-input";
    input.setAttribute("aria-label", `Selecionar comprovante Pix da parcela ${row.id}`);
    const upload = document.createElement("button");
    upload.type = "button";
    upload.className = "receipt-button";
    upload.textContent = row.receipt_path ? "Trocar comprovante" : "Anexar comprovante Pix";
    upload.addEventListener("click", () => input.click());
    input.addEventListener("change", () => {
      const file = input.files?.[0];
      if (file) void uploadReceipt(row, file);
      input.value = "";
    });
    actions.append(input, upload);
    return actions;
  }

  function paint(rows) {
    const paid = rows.filter((row) => row.paid).length;
    const done = Math.round((paid / 27) * 100);
    count.textContent = String(paid);
    percent.textContent = `${done}%`;
    bar.style.width = `${done}%`;
    list.replaceChildren(...rows.map((row) => {
      const card = document.createElement("div");
      card.className = `installment-card${row.paid ? " is-paid" : ""}`;
      const label = document.createElement("label");
      label.className = "row";
      const number = document.createElement("span"); number.className = "num"; number.textContent = String(row.id).padStart(2, "0");
      const main = document.createElement("span"); main.className = "row-main";
      const title = document.createElement("b"); title.textContent = `Parcela ${row.id}`;
      const due = document.createElement("small"); due.textContent = `Vence em ${fmtDate(row.due_date)}`;
      main.append(title, due);
      const amount = document.createElement("span"); amount.className = "amount"; amount.textContent = brl.format(185.19);
      const wrap = document.createElement("span"); wrap.className = "check-wrap";
      const checkbox = document.createElement("input"); checkbox.type = "checkbox"; checkbox.checked = row.paid; checkbox.setAttribute("aria-label", `Marcar parcela ${row.id} como ${row.paid ? "n\u00e3o paga" : "paga"}`);
      const visual = document.createElement("span"); visual.className = "check";
      checkbox.addEventListener("change", () => update(row, checkbox.checked, checkbox));
      wrap.append(checkbox, visual); label.append(number, main, amount, wrap); card.append(label);
      if (row.paid) card.append(receiptActions(row));
      return card;
    }));
  }

  async function refresh() {
    const rows = await api("bike_installments?select=id,due_date,paid,paid_at,receipt_path,receipt_type,receipt_name&order=id.asc");
    if (!Array.isArray(rows) || rows.length !== 27) throw new Error("As parcelas ainda n\u00e3o foram inicializadas. Confira o SQL do projeto.");
    paint(rows); status.textContent = "sincronizado"; setMessage("");
  }

  async function update(row, paid, checkbox) {
    checkbox.disabled = true; setMessage("Salvando...");
    try {
      await api(`bike_installments?id=eq.${row.id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ paid, paid_at: paid ? new Date().toISOString() : null }) });
      await refresh();
    } catch (error) {
      checkbox.checked = !paid; setMessage(error.message || "N\u00e3o foi poss\u00edvel salvar.", true);
    } finally { checkbox.disabled = false; }
  }

  async function uploadReceipt(row, file) {
    const passphrase = passphraseInput.value;
    const allowed = ["application/pdf", "image/png", "image/jpeg"];
    if (passphrase.length < 12) { setMessage("Digite o c\u00f3digo privado com 12 ou mais caracteres.", true); passphraseInput.focus(); return; }
    if (!allowed.includes(file.type)) { setMessage("Escolha um comprovante em PDF, PNG ou JPG.", true); return; }
    if (file.size > 5 * 1024 * 1024) { setMessage("O arquivo precisa ter no m\u00e1ximo 5 MB.", true); return; }
    try {
      setMessage("Cifrando e enviando o comprovante...");
      const encrypted = await encryptReceipt(file, passphrase);
      const path = `${row.id}/${crypto.randomUUID()}.enc`;
      await storageObject(path, { method: "POST", headers: { "Content-Type": "application/octet-stream", "x-upsert": "false" }, body: encrypted });
      await api(`bike_installments?id=eq.${row.id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ receipt_path: path, receipt_type: file.type, receipt_name: `comprovante-pix-parcela-${row.id}.${file.type === "application/pdf" ? "pdf" : file.type === "image/png" ? "png" : "jpg"}` }) });
      await refresh();
      setMessage("Comprovante enviado e cifrado.");
    } catch (error) { setMessage(error.message || "N\u00e3o foi poss\u00edvel enviar o comprovante.", true); }
  }

  async function openReceipt(row) {
    const passphrase = passphraseInput.value;
    if (passphrase.length < 12) { setMessage("Digite o mesmo c\u00f3digo privado usado no envio (12 ou mais caracteres).", true); passphraseInput.focus(); return; }
    try {
      setMessage("Abrindo comprovante...");
      const response = await storageObject(row.receipt_path);
      const blob = await decryptReceipt(await response.arrayBuffer(), passphrase, row.receipt_type);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url; link.download = row.receipt_name || `comprovante-pix-parcela-${row.id}`; link.rel = "noopener";
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      setMessage("Comprovante baixado.");
    } catch { setMessage("N\u00e3o foi poss\u00edvel abrir. Confira o c\u00f3digo privado e tente novamente.", true); }
  }

  refresh().catch((error) => { status.textContent = "sem conex\u00e3o"; setMessage(error.message || "Confira a conex\u00e3o com o Supabase.", true); });
  window.setInterval(() => refresh().catch(() => { status.textContent = "tentando reconectar"; }), 15000);
})();

