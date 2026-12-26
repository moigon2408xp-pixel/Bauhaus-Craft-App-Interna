/**
 * ============================================================================
 * BAUHAUS CRAFT — MÓDULOS EXTENDIDOS (FINANZAS, CLIENTES, EQUIPO, BITÁCORA,
 * WHATSAPP PROPUESTA, NUBE Y ARRANQUE PWA) — Cargado inmediatamente tras app.js
 * ============================================================================
 */

/* ============================================================================
   12. FINANZAS COMPLETAS — SISTEMA CONTABLE ESTILO RENACER (v4.2)
   - Multi-tasa: Tasa Manual Fija + BCV € + BCV $ + Paralelo/Binance
   - Calculadora en vivo Bs → $ en todos los formularios financieros
   - Saldos Líquidos Globales por Cuenta + Saldo Inicial (sin inflar ingresos)
   - Libro Diario con búsqueda viva, filtros múltiples, Desktop + Tarjetas Móvil
   - Edición y Eliminación con reconciliación automática de Órdenes / CxC / CxP
   - Matriz Editable de Categorías + Combobox buscable con creación en vivo
   - Transferencias entre Cuentas con monto diferencial y hasta 2 fotos soporte
   - Cuentas por Cobrar (Órdenes + Préstamos/Migradas) y Cuentas por Pagar
   - Informes Ejecutivos por Categoría, Rentabilidad, Extracto PDF y CSV
   ============================================================================ */

/* --- CALCULADORA EN VIVO BOLÍVARES (Bs.) → DÓLARES ($) --- */
function parseFlexibleBsExpression(raw) {
  let s = String(raw || "").trim();
  if (!s) return 0;
  s = s.replace(/bs\.?|ves|\s+/gi, "");
  // Permitir sumas y restas simples: "12000+3500" o "15.420,50+800,25"
  const tokens = s.match(/[+-]?[^+-]+/g);
  if (!tokens) return 0;
  let total = 0;
  for (const tok of tokens) {
    let sign = 1;
    let part = tok;
    if (part.startsWith("-")) { sign = -1; part = part.slice(1); }
    else if (part.startsWith("+")) { part = part.slice(1); }
    part = part.replace(/[^0-9.,]/g, "");
    if (!part) continue;
    const hasComma = part.includes(",");
    const hasDot = part.includes(".");
    if (hasComma && hasDot) {
      if (part.lastIndexOf(",") > part.lastIndexOf(".")) {
        part = part.replace(/\./g, "").replace(",", ".");
      } else {
        part = part.replace(/,/g, "");
      }
    } else if (hasComma) {
      const idx = part.lastIndexOf(",");
      const decimals = part.length - idx - 1;
      part = decimals === 3 && part.split(",").length > 2 ? part.replace(/,/g, "") : part.replace(",", ".");
    } else if (hasDot) {
      const parts = part.split(".");
      if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3 && parts[0].length <= 3)) {
        part = part.replace(/\./g, "");
      }
    }
    const n = parseFloat(part);
    if (Number.isFinite(n)) total += sign * n;
  }
  return Math.max(0, round2(total));
}

function renderBsToUsdCalculatorWidget(prefix, targetUsdInputId, targetConceptInputId = "") {
  const cfg = (db && db.config) || {};
  const activeRate = getActiveWorkshopRate();
  const manual = Number(cfg.tasaManual) || 0;
  const eur = Number(cfg.tasaBcv) || 0;
  const usd = Number(cfg.tasaBcvUsd) || 0;
  const bin = Number(cfg.tasaBinance) || 0;
  return `
    <div id="bs-calc-panel-${prefix}" class="bs-calc-panel hidden">
      <div class="bs-calc-header">
        <span class="bs-calc-title"><i class="fas fa-calculator"></i> Calculadora Bolívares (Bs.) → Dólares ($)</span>
        <div class="bs-calc-chips">
          ${manual > 0 ? `<button type="button" class="bs-calc-rate-chip bs-calc-rate-chip--manual" onclick="setBsCalcRate('${prefix}', ${manual}, '${targetUsdInputId}')">★ Manual ${manual.toFixed(2)}</button>` : ""}
          ${eur > 0 ? `<button type="button" class="bs-calc-rate-chip" onclick="setBsCalcRate('${prefix}', ${eur}, '${targetUsdInputId}')">BCV € ${eur.toFixed(2)}</button>` : ""}
          ${usd > 0 ? `<button type="button" class="bs-calc-rate-chip" onclick="setBsCalcRate('${prefix}', ${usd}, '${targetUsdInputId}')">BCV $ ${usd.toFixed(2)}</button>` : ""}
          ${bin > 0 ? `<button type="button" class="bs-calc-rate-chip" onclick="setBsCalcRate('${prefix}', ${bin}, '${targetUsdInputId}')">Binance ${bin.toFixed(2)}</button>` : ""}
        </div>
      </div>
      <div class="form-grid" style="margin-top:8px;">
        <div class="form-field">
          <label>Monto en Bolívares (acepta + y comas)</label>
          <input type="text" id="bs-calc-bs-${prefix}" class="form-input mono" placeholder="Ej: 15.420,50 o 12000+3500" oninput="recalcBsToUsd('${prefix}', '${targetUsdInputId}')" />
        </div>
        <div class="form-field">
          <label>Tasa aplicada (Bs / $)</label>
          <input type="number" step="0.01" min="0.01" id="bs-calc-rate-${prefix}" class="form-input mono" value="${activeRate > 0 ? activeRate.toFixed(2) : ""}" placeholder="Ej: 65.00" oninput="recalcBsToUsd('${prefix}', '${targetUsdInputId}')" />
        </div>
      </div>
      <div class="bs-calc-result-row">
        <div>
          <span style="font-size:11.5px; color:var(--text-muted); font-weight:700;">Equivalente USD:</span>
          <span id="bs-calc-res-${prefix}" class="bs-calc-result-val">$0.00</span>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          ${targetConceptInputId ? `<button type="button" class="btn btn--outline btn--xs" onclick="appendBsCalcNoteToConcept('${prefix}', '${targetConceptInputId}')" title="Agrega referencia (Bs. X @ Y) al concepto/nota"><i class="fas fa-note-sticky"></i> + Nota Bs</button>` : ""}
          <button type="button" class="btn btn--outline btn--xs" onclick="toggleBsUsdCalc('${prefix}')">Ocultar</button>
        </div>
      </div>
    </div>
  `;
}

function toggleBsUsdCalc(prefix) {
  const panel = document.getElementById(`bs-calc-panel-${prefix}`);
  if (!panel) return;
  const willShow = panel.classList.contains("hidden");
  panel.classList.toggle("hidden", !willShow);
  if (willShow) {
    const inp = document.getElementById(`bs-calc-bs-${prefix}`);
    if (inp) setTimeout(() => inp.focus(), 50);
  }
}

function setBsCalcRate(prefix, rateVal, targetUsdInputId) {
  const rInp = document.getElementById(`bs-calc-rate-${prefix}`);
  if (rInp && Number(rateVal) > 0) {
    rInp.value = Number(rateVal).toFixed(2);
    recalcBsToUsd(prefix, targetUsdInputId);
  }
}

function recalcBsToUsd(prefix, targetUsdInputId) {
  const bsRaw = document.getElementById(`bs-calc-bs-${prefix}`)?.value || "";
  const rate = Number(document.getElementById(`bs-calc-rate-${prefix}`)?.value || 0);
  const bsVal = parseFlexibleBsExpression(bsRaw);
  const usdVal = bsVal > 0 && rate > 0 ? round2(bsVal / rate) : 0;
  const resEl = document.getElementById(`bs-calc-res-${prefix}`);
  if (resEl) resEl.textContent = fmtUsd(usdVal);
  const target = document.getElementById(targetUsdInputId);
  if (target && usdVal > 0) {
    target.value = usdVal.toFixed(2);
    target.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

function appendBsCalcNoteToConcept(prefix, targetConceptInputId) {
  const bsRaw = document.getElementById(`bs-calc-bs-${prefix}`)?.value || "";
  const rate = Number(document.getElementById(`bs-calc-rate-${prefix}`)?.value || 0);
  const bsVal = parseFlexibleBsExpression(bsRaw);
  if (bsVal <= 0 || rate <= 0) { showToast("Ingresa un monto en Bs y una tasa válida primero.", "warn"); return; }
  const target = document.getElementById(targetConceptInputId);
  if (!target) return;
  const note = `(Bs. ${bsVal.toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} @ ${rate.toFixed(2)})`;
  const cur = String(target.value || "").trim();
  target.value = cur ? `${cur} ${note}` : note;
  target.dispatchEvent(new Event("input", { bubbles: true }));
  showToast("Nota en Bolívares agregada.", "ok");
}

/* --- RECONCILIACIÓN AUTOMÁTICA DE SALDOS (ÓRDENES / CXC MANUAL / CXP) --- */
function reconcileOrderBalanceFromLedger(orderId) {
  if (!orderId) return false;
  const o = getOrderById(orderId);
  if (!o) return false;
  const totalPaid = round2((db.finanzas || [])
    .filter((m) => m && m.orden_id === orderId && m.tipo === "ingreso" && !isTransferMovement(m))
    .reduce((s, m) => s + (Number(m.monto_usd) || 0), 0));
  o.monto_abonado = totalPaid;
  o.ultima_actualizacion = getLocalDateTimeISO();
  recalcOrderFinancials(o);
  return true;
}

function reconcileManualCxcFromLedger(cxcId) {
  if (!cxcId) return false;
  const cxc = getManualReceivables().find((c) => c.id_cxc === cxcId);
  if (!cxc) return false;
  const totalCollected = round2((db.finanzas || [])
    .filter((m) => m && m.orden_id === cxcId && m.tipo === "ingreso" && !isTransferMovement(m))
    .reduce((s, m) => s + (Number(m.monto_usd) || 0), 0));
  cxc.monto_abonado = totalCollected;
  cxc.saldo_pendiente = Math.max(0, round2((Number(cxc.monto_total) || 0) - totalCollected));
  cxc.estado = cxc.saldo_pendiente <= 0.01 ? "cobrada" : "activa";
  return true;
}

function reconcileCxpFromLedger(cxpId) {
  if (!cxpId) return false;
  const cxp = (db.cuentas_por_pagar || []).find((c) => c.id_cxp === cxpId);
  if (!cxp) return false;
  const totalPaid = round2((db.finanzas || [])
    .filter((m) => m && m.orden_id === cxpId && m.tipo === "egreso" && !isTransferMovement(m))
    .reduce((s, m) => s + (Number(m.monto_usd) || 0), 0));
  cxp.monto_abonado = totalPaid;
  cxp.saldo_pendiente = Math.max(0, round2((Number(cxp.monto_total) || 0) - totalPaid));
  cxp.estado = cxp.saldo_pendiente <= 0.01 ? "pagada" : (totalPaid > 0 ? "parcial" : "pendiente");
  return true;
}

/* --- MOTOR DE FILTRADO, BÚSQUEDA VIVA, DESKTOP + MÓVIL Y EXTRACTOS DEL LIBRO DIARIO --- */
function getLedgerWeekRange() {
  const now = new Date();
  const day = now.getDay();
  const diffMon = day === 0 ? -6 : 1 - day;
  const mon = new Date(now.getTime() + diffMon * 86400000);
  const sun = new Date(mon.getTime() + 6 * 86400000);
  const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return { from: fmt(mon), to: fmt(sun) };
}

function getLedgerFilteredMovements() {
  let list = (db && Array.isArray(db.finanzas) ? db.finanzas : []).slice();
  const effFrom = ledgerWeekOnly ? getLedgerWeekRange().from : (ledgerDateFrom || globalDateFrom || "");
  const effTo = ledgerWeekOnly ? getLedgerWeekRange().to : (ledgerDateTo || globalDateTo || "");

  if (effFrom || effTo) {
    list = list.filter((m) => {
      const d = String(m.fecha_hora || "").slice(0, 10);
      if (!d) return true;
      if (effFrom && d < effFrom) return false;
      if (effTo && d > effTo) return false;
      return true;
    });
  }

  if (ledgerTypeFilter === "ingreso") {
    list = list.filter((m) => m.tipo === "ingreso" && !isNonOperatingMovement(m));
  } else if (ledgerTypeFilter === "egreso") {
    list = list.filter((m) => m.tipo === "egreso" && !isNonOperatingMovement(m));
  } else if (ledgerTypeFilter === "saldo_inicial") {
    list = list.filter((m) => isInitialBalanceMovement(m));
  } else if (ledgerTypeFilter === "transferencia") {
    list = list.filter((m) => isTransferMovement(m));
  }

  if (ledgerAccountFilter !== "all") {
    const accObj = findBankAccountById(ledgerAccountFilter);
    list = list.filter((m) => m.cuenta_id === ledgerAccountFilter || (accObj && normalizeText(m.cuenta_nombre) === normalizeText(accObj.nombre)));
  }

  if (ledgerCategoryFilter !== "all") {
    list = list.filter((m) => normalizeText(m.categoria || "") === normalizeText(ledgerCategoryFilter));
  }

  if (ledgerClientFilter !== "all") {
    const cli = (db.clientes || []).find((c) => c.id_cliente === ledgerClientFilter);
    const cliNorm = cli ? normalizeText(cli.nombre) : "";
    const cliOrderIds = new Set((db.ordenes || []).filter((o) => o.cliente_id === ledgerClientFilter || (cliNorm && normalizeText(o.nombre_cliente) === cliNorm)).map((o) => o.id_orden));
    list = list.filter((m) => (m.orden_id && cliOrderIds.has(m.orden_id)) || (cliNorm && normalizeText(m.concepto || "").includes(cliNorm)));
  }

  const q = normalizeText(ledgerSearchQuery || globalSearchQuery || "");
  if (q) {
    list = list.filter((m) => normalizeText(`${m.fecha_hora} ${m.categoria} ${m.concepto} ${m.cuenta_nombre} ${cleanDisplayReference(m.referencia)} ${m.codigo_orden} ${m.registrado_por} ${m.monto_usd}`).includes(q));
  }

  list.sort((a, b) => {
    const da = String(a.fecha_hora || "");
    const dbStr = String(b.fecha_hora || "");
    if (da !== dbStr) return ledgerSortOrder === "asc" ? da.localeCompare(dbStr) : dbStr.localeCompare(da);
    return ledgerSortOrder === "asc"
      ? String(a.id_movimiento || "").localeCompare(String(b.id_movimiento || ""))
      : String(b.id_movimiento || "").localeCompare(String(a.id_movimiento || ""));
  });

  return list;
}

function toggleLedgerWeekFilter() {
  ledgerWeekOnly = !ledgerWeekOnly;
  if (ledgerWeekOnly) {
    const wk = getLedgerWeekRange();
    ledgerDateFrom = wk.from;
    ledgerDateTo = wk.to;
  } else {
    ledgerDateFrom = "";
    ledgerDateTo = "";
  }
  renderApp();
}

function toggleLedgerSortOrder() {
  ledgerSortOrder = ledgerSortOrder === "desc" ? "asc" : "desc";
  renderApp();
}

function resetLedgerFilters() {
  ledgerSearchQuery = "";
  ledgerTypeFilter = "all";
  ledgerAccountFilter = "all";
  ledgerCategoryFilter = "all";
  ledgerClientFilter = "all";
  ledgerDateFrom = "";
  ledgerDateTo = "";
  ledgerWeekOnly = false;
  ledgerSortOrder = "desc";
  renderApp();
}

function filterLedgerByAccount(accId) {
  financesSubTab = "diario";
  ledgerAccountFilter = ledgerAccountFilter === accId ? "all" : accId;
  renderApp();
}

function buildLedgerFilteredSummaryHtml(rows) {
  const ing = round2(rows.filter((m) => m.tipo === "ingreso" && !isNonOperatingMovement(m)).reduce((s, m) => s + (Number(m.monto_usd) || 0), 0));
  const egr = round2(rows.filter((m) => m.tipo === "egreso" && !isNonOperatingMovement(m)).reduce((s, m) => s + (Number(m.monto_usd) || 0), 0));
  const trfCount = rows.filter((m) => isTransferMovement(m)).length;
  const initSum = round2(rows.filter((m) => isInitialBalanceMovement(m)).reduce((s, m) => s + (m.tipo === "ingreso" ? 1 : -1) * (Number(m.monto_usd) || 0), 0));
  const neto = round2(ing - egr);
  return `
    <div class="ledger-summary-banner">
      <div class="ledger-summary-metrics">
        <span><strong>${rows.length}</strong> mov.</span>
        <span style="color:#059669;">Ing. Operativos: <strong class="mono">+${fmtUsd(ing)}</strong></span>
        <span style="color:#dc2626;">Egr. Operativos: <strong class="mono">-${fmtUsd(egr)}</strong></span>
        <span style="color:var(--text-brand);">Neto Operativo: <strong class="mono">${neto >= 0 ? "+" : "-"}${fmtUsd(Math.abs(neto))}</strong> <small>(${fmtBs(Math.abs(neto))})</small></span>
        ${initSum !== 0 ? `<span style="color:#0284c7;">Saldos Iniciales: <strong class="mono">${fmtUsd(initSum)}</strong></span>` : ""}
        ${trfCount > 0 ? `<span style="color:#7c3aed;">Transferencias: <strong>${trfCount}</strong></span>` : ""}
      </div>
      <div class="ledger-summary-lock-note"><i class="fas fa-lock"></i> Saldos de cuentas arriba siempre muestran el acumulado real global.</div>
    </div>
  `;
}

function buildLedgerDesktopRowsHtml(rows) {
  if (!rows.length) {
    return `<tr><td colspan="7" style="text-align:center; padding:28px; color:var(--text-muted);">No hay movimientos que coincidan con los filtros actuales.</td></tr>`;
  }
  const rate = getActiveWorkshopRate();
  return rows.map((m) => {
    const isIng = m.tipo === "ingreso";
    const isTrf = isTransferMovement(m);
    const isInit = isInitialBalanceMovement(m);
    const acc = findBankAccountById(m.cuenta_id);
    const accName = acc ? acc.nombre : (m.cuenta_nombre || m.cuenta_id || "Caja");
    const accCur = acc ? acc.moneda : "USD";
    const photos = getMovementPhotos(m);
    const cleanRef = cleanDisplayReference(m.referencia);
    const badgeHtml = isTrf
      ? `<span class="badge badge--transfer"><i class="fas fa-right-left"></i> ${isIng ? "TRF ENTRADA" : "TRF SALIDA"}</span>`
      : isInit
        ? `<span class="badge badge--info"><i class="fas fa-flag-checkered"></i> SALDO INICIAL</span>`
        : `<span class="badge ${isIng ? "badge--ok" : "badge--danger"}"><i class="fas ${isIng ? "fa-arrow-down" : "fa-arrow-up"}"></i> ${isIng ? "Ingreso" : "Egreso"}</span>`;
    const amtColor = isTrf || isInit ? "#0284c7" : (isIng ? "#059669" : "#dc2626");
    const photoBtn = photos.length
      ? `<button type="button" class="btn btn--outline btn--xs" onclick="openLightbox('', 'Comprobante ${escapeHtml(m.id_movimiento)}', ${JSON.stringify(photos).replace(/"/g, "&quot;")}, 0)" title="Ver ${photos.length} foto(s) comprobante"><i class="fas fa-camera"></i>${photos.length > 1 ? ` <b>${photos.length}</b>` : ""}</button>`
      : "";
    return `
      <tr>
        <td class="mono" style="font-size:11.5px; white-space:nowrap;">${escapeHtml(m.fecha_hora || "")}</td>
        <td style="white-space:nowrap;">${badgeHtml}</td>
        <td>
          <div style="font-weight:700; font-size:13px;">${escapeHtml(m.concepto || "")}</div>
          <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">
            <span style="font-weight:700; color:var(--text-secondary);">${escapeHtml(m.categoria || "General")}</span>
            ${m.codigo_orden ? ` · ${renderOrderCodeLinkHtml(m.orden_id, m.codigo_orden, { style: "padding:1px 6px; font-size:10px;" })}` : ""}
            ${cleanRef ? ` · Ref: ${escapeHtml(cleanRef)}` : ""}
            ${m.registrado_por ? ` · ${escapeHtml(m.registrado_por)}` : ""}
          </div>
        </td>
        <td style="white-space:nowrap;">
          <span class="bank-badge ${accCur === "VES" ? "bank-badge--ves" : "bank-badge--usd"}">
            <i class="fas ${accCur === "VES" ? "fa-mobile-screen" : "fa-dollar-sign"}"></i> ${escapeHtml(accName)}
          </span>
        </td>
        <td class="mono" style="text-align:right; white-space:nowrap;">
          <div style="font-weight:800; font-size:13.5px; color:${amtColor};">${isIng ? "+" : "-"}${fmtUsd(m.monto_usd)}</div>
          <div style="font-size:10.5px; color:var(--text-muted);">${fmtBs(m.monto_usd, m.tasa_bcv > 0 ? m.tasa_bcv : rate)}</div>
        </td>
        <td style="white-space:nowrap;">${photoBtn || `<span style="color:var(--text-muted); font-size:11px;">—</span>`}</td>
        <td style="white-space:nowrap;">
          <div style="display:flex; gap:5px;">
            <button type="button" class="btn btn--outline btn--xs" onclick="openEditFinanceMovementModal('${escapeHtml(m.id_movimiento)}')" title="Editar movimiento"><i class="fas fa-pen"></i></button>
            <button type="button" class="btn btn--danger btn--xs" onclick="deleteFinanceMove('${escapeHtml(m.id_movimiento)}')" title="Eliminar movimiento"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function buildLedgerMobileCardsHtml(rows) {
  if (!rows.length) {
    return `<div class="card" style="text-align:center; padding:26px; color:var(--text-muted);">No hay movimientos con los filtros actuales.</div>`;
  }
  const rate = getActiveWorkshopRate();
  return rows.map((m) => {
    const isIng = m.tipo === "ingreso";
    const isTrf = isTransferMovement(m);
    const isInit = isInitialBalanceMovement(m);
    const acc = findBankAccountById(m.cuenta_id);
    const accName = acc ? acc.nombre : (m.cuenta_nombre || m.cuenta_id || "Caja");
    const accCur = acc ? acc.moneda : "USD";
    const photos = getMovementPhotos(m);
    const cleanRef = cleanDisplayReference(m.referencia);
    const amtColor = isTrf || isInit ? "#0284c7" : (isIng ? "#059669" : "#dc2626");
    const badgeHtml = isTrf
      ? `<span class="badge badge--transfer"><i class="fas fa-right-left"></i> ${isIng ? "TRF +" : "TRF −"}</span>`
      : isInit
        ? `<span class="badge badge--info">SALDO INI</span>`
        : `<span class="badge ${isIng ? "badge--ok" : "badge--danger"}">${isIng ? "Ingreso" : "Egreso"}</span>`;
    return `
      <div class="ledger-mobile-card">
        <div class="ledger-mobile-top">
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            ${badgeHtml}
            <span class="bank-badge ${accCur === "VES" ? "bank-badge--ves" : "bank-badge--usd"}">${escapeHtml(accName)}</span>
          </div>
          <div class="mono" style="text-align:right;">
            <div style="font-weight:800; font-size:15px; color:${amtColor};">${isIng ? "+" : "-"}${fmtUsd(m.monto_usd)}</div>
            <div style="font-size:10.5px; color:var(--text-muted);">${fmtBs(m.monto_usd, m.tasa_bcv > 0 ? m.tasa_bcv : rate)}</div>
          </div>
        </div>
        <div style="font-weight:700; font-size:13.5px; margin-top:6px;">${escapeHtml(m.concepto || "")}</div>
        <div style="font-size:11.5px; color:var(--text-muted); margin-top:3px;">
          <strong>${escapeHtml(m.categoria || "General")}</strong>${cleanRef ? ` · Ref: ${escapeHtml(cleanRef)}` : ""}${m.codigo_orden ? ` · #${escapeHtml(m.codigo_orden)}` : ""}
        </div>
        <div class="ledger-mobile-foot">
          <span class="mono" style="font-size:11px; color:var(--text-muted);">${escapeHtml(m.fecha_hora || "")} · ${escapeHtml(m.registrado_por || "")}</span>
          <div style="display:flex; gap:5px;">
            ${photos.length ? `<button type="button" class="btn btn--outline btn--xs" onclick="openLightbox('', 'Comprobante', ${JSON.stringify(photos).replace(/"/g, "&quot;")}, 0)"><i class="fas fa-camera"></i>${photos.length > 1 ? ` ${photos.length}` : ""}</button>` : ""}
            <button type="button" class="btn btn--outline btn--xs" onclick="openEditFinanceMovementModal('${escapeHtml(m.id_movimiento)}')"><i class="fas fa-pen"></i></button>
            <button type="button" class="btn btn--danger btn--xs" onclick="deleteFinanceMove('${escapeHtml(m.id_movimiento)}')"><i class="fas fa-trash"></i></button>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function onLedgerSearchInput(val) {
  ledgerSearchQuery = String(val || "");
  const clr = document.getElementById("ledger-search-clear");
  if (clr) clr.classList.toggle("hidden", !ledgerSearchQuery.trim());
  const rows = getLedgerFilteredMovements();
  const sumEl = document.getElementById("ledger-filtered-summary");
  const tbody = document.getElementById("ledger-desktop-tbody");
  const mob = document.getElementById("ledger-mobile-list");
  if (sumEl) sumEl.innerHTML = buildLedgerFilteredSummaryHtml(rows);
  if (tbody) tbody.innerHTML = buildLedgerDesktopRowsHtml(rows);
  if (mob) mob.innerHTML = buildLedgerMobileCardsHtml(rows);
}

function clearLedgerSearch() {
  ledgerSearchQuery = "";
  const inp = document.getElementById("ledger-search-input");
  if (inp) { inp.value = ""; inp.focus(); }
  onLedgerSearchInput("");
}

function printFilteredLedgerExtract() {
  const rows = getLedgerFilteredMovements();
  const rate = getActiveWorkshopRate();
  const labels = [];
  if (ledgerTypeFilter !== "all") labels.push(`Tipo: ${ledgerTypeFilter.toUpperCase()}`);
  if (ledgerAccountFilter !== "all") {
    const ba = findBankAccountById(ledgerAccountFilter);
    labels.push(`Cuenta: ${ba ? ba.nombre : ledgerAccountFilter}`);
  }
  if (ledgerCategoryFilter !== "all") labels.push(`Categoría: ${ledgerCategoryFilter}`);
  if (ledgerClientFilter !== "all") {
    const cl = (db.clientes || []).find((c) => c.id_cliente === ledgerClientFilter);
    labels.push(`Cliente: ${cl ? cl.nombre : ledgerClientFilter}`);
  }
  const fFrom = ledgerWeekOnly ? getLedgerWeekRange().from : (ledgerDateFrom || globalDateFrom);
  const fTo = ledgerWeekOnly ? getLedgerWeekRange().to : (ledgerDateTo || globalDateTo);
  if (fFrom || fTo) labels.push(`Fechas: ${fFrom || "Inicio"} al ${fTo || "Hoy"}`);
  if (ledgerSearchQuery.trim()) labels.push(`Búsqueda: "${ledgerSearchQuery.trim()}"`);

  const sumIng = round2(rows.filter((m) => m.tipo === "ingreso" && !isNonOperatingMovement(m)).reduce((s, m) => s + (Number(m.monto_usd) || 0), 0));
  const sumEgr = round2(rows.filter((m) => m.tipo === "egreso" && !isNonOperatingMovement(m)).reduce((s, m) => s + (Number(m.monto_usd) || 0), 0));
  const netVal = round2(sumIng - sumEgr);
  const logoAbs = new URL("./logo_bauhaus.jpg", window.location.href).href;

  const html = `<!doctype html><html lang="es"><head><meta charset="UTF-8" /><title>Extracto Libro Diario — Bauhaus Craft</title>
    <style>
      body{font-family:'Segoe UI',Arial,sans-serif;color:#26172b;margin:20px;font-size:12.5px}
      .top{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #542b5e;padding-bottom:10px;margin-bottom:12px;gap:12px}
      .brand{display:flex;align-items:center;gap:12px}
      .brand img{width:52px;height:52px;border-radius:12px;object-fit:cover;border:2px solid #a66aa8}
      .filters,.summary{background:#f9f6fb;border:1px solid #d9c4e2;border-radius:8px;padding:8px 12px;margin-bottom:10px;font-size:12px}
      .summary{display:flex;gap:16px;flex-wrap:wrap}
      table{width:100%;border-collapse:collapse}
      th,td{border:1px solid #d9c4e2;padding:6px 8px;text-align:left;vertical-align:top}
      th{background:#542b5e;color:#fff;font-size:11px;text-transform:uppercase}
      @media print{.no-print{display:none!important}body{margin:10px}}
    </style></head><body>
    <div class="top">
      <div class="brand"><img src="${logoAbs}" /><div><div style="font-size:17px;font-weight:900;color:#542b5e;">BAUHAUS CRAFT — EXTRACTO DE LIBRO DIARIO</div><div style="font-size:11px;color:#7c6883;">Generado el ${escapeHtml(getLocalDateTimeISO())} · Tasa ${escapeHtml(getActiveRateLabel())}: Bs. ${rate.toFixed(2)}</div></div></div>
      <div class="no-print"><button type="button" onclick="window.print()" style="padding:7px 14px;font-weight:800;background:#542b5e;color:#fff;border:none;border-radius:8px;cursor:pointer;">Imprimir / PDF</button></div>
    </div>
    <div class="filters"><strong>Filtro aplicado:</strong> ${escapeHtml(labels.length ? labels.join(" · ") : "Todos los movimientos registrados")}</div>
    <div class="summary">
      <span><strong>Movimientos:</strong> ${rows.length}</span>
      <span><strong>Ingresos Operativos:</strong> <strong style="color:#059669;">+${fmtUsd(sumIng)}</strong></span>
      <span><strong>Egresos Operativos:</strong> <strong style="color:#dc2626;">-${fmtUsd(sumEgr)}</strong></span>
      <span><strong>Balance Neto:</strong> <strong>${netVal >= 0 ? "+" : "-"}${fmtUsd(Math.abs(netVal))}</strong> (${fmtBs(Math.abs(netVal))})</span>
    </div>
    <table><thead><tr><th>Fecha</th><th>Tipo</th><th>Concepto / Categoría</th><th>Cuenta</th><th style="text-align:right;">Monto ($)</th></tr></thead><tbody>
      ${rows.length ? rows.map((m) => {
        const isIng = m.tipo === "ingreso";
        const isTrf = isTransferMovement(m);
        const isInit = isInitialBalanceMovement(m);
        const acc = findBankAccountById(m.cuenta_id);
        const tipoTxt = isTrf ? (isIng ? "TRF +" : "TRF -") : isInit ? "SALDO INI" : (isIng ? "INGRESO" : "EGRESO");
        const color = isTrf || isInit ? "#0284c7" : (isIng ? "#059669" : "#dc2626");
        const ref = cleanDisplayReference(m.referencia);
        return `<tr><td style="white-space:nowrap;">${escapeHtml(m.fecha_hora)}</td><td style="font-weight:700;white-space:nowrap;">${tipoTxt}</td><td><strong>${escapeHtml(m.concepto)}</strong><div style="font-size:11px;color:#64748b;">${escapeHtml(m.categoria || "General")}${ref ? ` · Ref: ${escapeHtml(ref)}` : ""}</div></td><td style="white-space:nowrap;">${escapeHtml(acc ? acc.nombre : (m.cuenta_nombre || m.cuenta_id))}</td><td style="text-align:right;font-family:monospace;font-weight:800;color:${color};white-space:nowrap;">${isIng ? "+" : "-"}${fmtUsd(m.monto_usd)}</td></tr>`;
      }).join("") : `<tr><td colspan="5" style="text-align:center;padding:18px;color:#64748b;">Sin movimientos.</td></tr>`}
    </tbody></table>
    <script>window.onload=function(){setTimeout(function(){window.print();},320);};</script>
    </body></html>`;
  const win = window.open("", "_blank");
  if (!win) { showToast("Permite las ventanas emergentes para imprimir o guardar el PDF.", "warn"); return; }
  win.document.write(html);
  win.document.close();
}

function exportFilteredLedgerCsv() {
  const rows = getLedgerFilteredMovements();
  const esc = (v) => `"${String(v === undefined || v === null ? "" : v).replace(/"/g, '""')}"`;
  const header = ["Fecha_Hora", "Tipo", "Clasificacion", "Categoria", "Concepto", "Cuenta", "Monto_USD", "Monto_Bs", "Tasa", "Referencia", "Orden", "Registrado_Por"];
  const lines = [header.map(esc).join(",")];
  rows.forEach((m) => {
    const acc = findBankAccountById(m.cuenta_id);
    const clasif = isTransferMovement(m) ? "Transferencia" : isInitialBalanceMovement(m) ? "Saldo Inicial" : "Operativo";
    lines.push([
      m.fecha_hora, m.tipo, clasif, m.categoria, m.concepto,
      acc ? acc.nombre : (m.cuenta_nombre || m.cuenta_id),
      Number(m.monto_usd || 0).toFixed(2),
      Number(m.monto_bs || 0).toFixed(2),
      Number(m.tasa_bcv || getActiveWorkshopRate() || 0).toFixed(2),
      cleanDisplayReference(m.referencia),
      m.codigo_orden || "",
      m.registrado_por || ""
    ].map(esc).join(","));
  });
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `BauhausCraft_LibroDiario_${getTodayISO()}.csv`;
  a.click();
  showToast(`CSV exportado (${rows.length} movimientos).`, "ok");
}

/* --- PANTALLA PRINCIPAL DE FINANZAS (5 KPIs + CAJAS GLOBALES + 4 PESTAÑAS) --- */
function renderFinancesScreen() {
  const balInfo = getBalancesPorCuenta();
  const accounts = balInfo.cuentas;
  const totalDisp = balInfo.totalLiquido;
  const rate = getActiveWorkshopRate();
  const isManual = isManualWorkshopRateActive();

  const scopedPeriodMovs = (db.finanzas || []).filter((m) => matchesGlobalDateRange(m.fecha_hora));
  const ingOp = round2(scopedPeriodMovs.filter((m) => m.tipo === "ingreso" && !isNonOperatingMovement(m)).reduce((s, m) => s + (Number(m.monto_usd) || 0), 0));
  const egrOp = round2(scopedPeriodMovs.filter((m) => m.tipo === "egreso" && !isNonOperatingMovement(m)).reduce((s, m) => s + (Number(m.monto_usd) || 0), 0));

  const pendingOrders = (db.ordenes || []).filter((o) => o.estado !== "anulado" && Number(o.saldo_pendiente) > 0.01);
  const manualPending = getManualReceivables().filter((c) => c.estado !== "cobrada" && Number(c.saldo_pendiente) > 0.01);
  const totalCobrar = getTotalPendingReceivables();
  const cxcCount = pendingOrders.length + manualPending.length;

  const cxpPending = (db.cuentas_por_pagar || []).filter((c) => Number(c.saldo_pendiente) > 0.01);
  const totalPagar = round2(cxpPending.reduce((s, c) => s + (Number(c.saldo_pendiente) || 0), 0));

  const filteredLedgerRows = getLedgerFilteredMovements();

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title"><i class="fas fa-wallet"></i> Finanzas, Contabilidad y Cajas</h1>
        <p class="page-subtitle">
          ${isManual ? `★ Tasa Manual Fija: <strong>Bs. ${rate.toFixed(2)}</strong>` : `Tasa ${escapeHtml(getActiveRateLabel())}: <strong>Bs. ${rate.toFixed(2)}</strong>`}
          ${Number(db.config.tasaBcvUsd) > 0 ? ` · BCV $: Bs. ${Number(db.config.tasaBcvUsd).toFixed(2)}` : ""}
          ${Number(db.config.tasaBcv) > 0 ? ` · BCV €: Bs. ${Number(db.config.tasaBcv).toFixed(2)}` : ""}
          ${Number(db.config.tasaBinance) > 0 ? ` · Binance: Bs. ${Number(db.config.tasaBinance).toFixed(2)}` : ""}
        </p>
      </div>
      <div class="page-actions">
        <button type="button" class="btn btn--outline btn--sm" onclick="openRatesModal()"><i class="fas fa-coins" style="color:#d97706;"></i> Tasas</button>
        <button type="button" class="btn btn--outline btn--sm" onclick="openManageAccountsModal()"><i class="fas fa-building-columns"></i> Cuentas / Saldo Ini.</button>
        <button type="button" class="btn btn--outline btn--sm" onclick="openManageFinanceCategoriesModal()"><i class="fas fa-tags"></i> Categorías</button>
        <button type="button" class="btn btn--outline btn--sm" onclick="openAccountTransferModal()"><i class="fas fa-right-left"></i> Transferir</button>
        <button type="button" class="btn btn--success btn--sm" onclick="openFinanceMoveModal('ingreso')"><i class="fas fa-plus"></i> Ingreso Extra</button>
        <button type="button" class="btn btn--berry btn--sm" onclick="openFinanceMoveModal('egreso')"><i class="fas fa-minus"></i> Registrar Gasto</button>
      </div>
    </div>

    <!-- 5 KPIs EJECUTIVOS (EXACTO RENACER) -->
    <div class="kpi-grid kpi-grid--5">
      <div class="kpi-card" style="--kpi-accent:#059669;">
        <div class="kpi-icon"><i class="fas fa-arrow-trend-up"></i></div>
        <div>
          <div class="kpi-label">Ingresos Operativos</div>
          <div class="kpi-value" style="color:#059669;">+${fmtUsd(ingOp)}</div>
          <div class="kpi-sub">${fmtBs(ingOp)} · excl. trf/arranque</div>
        </div>
      </div>
      <div class="kpi-card" style="--kpi-accent:#dc2626;">
        <div class="kpi-icon"><i class="fas fa-arrow-trend-down"></i></div>
        <div>
          <div class="kpi-label">Egresos Operativos</div>
          <div class="kpi-value" style="color:#dc2626;">-${fmtUsd(egrOp)}</div>
          <div class="kpi-sub">${fmtBs(egrOp)} · excl. transferencias</div>
        </div>
      </div>
      <div class="kpi-card" style="--kpi-accent:#d97706; cursor:pointer;" onclick="financesSubTab='cobrar'; renderApp();">
        <div class="kpi-icon"><i class="fas fa-hand-holding-dollar"></i></div>
        <div>
          <div class="kpi-label">Cuentas por Cobrar (${cxcCount})</div>
          <div class="kpi-value">${fmtUsd(totalCobrar)}</div>
          <div class="kpi-sub">${pendingOrders.length} órd. + ${manualPending.length} manuales</div>
        </div>
      </div>
      <div class="kpi-card" style="--kpi-accent:#92365e; cursor:pointer;" onclick="financesSubTab='pagar'; renderApp();">
        <div class="kpi-icon"><i class="fas fa-file-invoice-dollar"></i></div>
        <div>
          <div class="kpi-label">Cuentas por Pagar (${cxpPending.length})</div>
          <div class="kpi-value">${fmtUsd(totalPagar)}</div>
          <div class="kpi-sub">${fmtBs(totalPagar)}</div>
        </div>
      </div>
      <div class="kpi-card" style="--kpi-accent:#542b5e;">
        <div class="kpi-icon"><i class="fas fa-vault"></i></div>
        <div>
          <div class="kpi-label">Disponibilidad Líquida Real</div>
          <div class="kpi-value" style="color:var(--text-brand);">${fmtUsd(totalDisp)}</div>
          <div class="kpi-sub">${fmtBs(totalDisp)} · saldo real global</div>
        </div>
      </div>
    </div>

    <!-- FRANJA DE SALDOS LÍQUIDOS REALES POR CUENTA / CAJA (SIEMPRE GLOBAL ACUMULADO) -->
    <div class="card" style="padding:14px 16px; margin-bottom:16px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
        <div>
          <strong style="font-size:13.5px; color:var(--text-brand);"><i class="fas fa-building-columns"></i> Saldos Líquidos por Cuenta y Caja (Acumulado Real)</strong>
          <div style="font-size:11.5px; color:var(--text-muted);">Toca una cuenta para filtrar sus movimientos en el Libro Diario</div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn--outline btn--xs" onclick="openManageAccountsModal()"><i class="fas fa-sliders"></i> Gestionar / Saldo Inicial</button>
          <button type="button" class="btn btn--outline btn--xs" onclick="printFilteredLedgerExtract()"><i class="fas fa-print"></i> Imprimir / PDF</button>
          <button type="button" class="btn btn--outline btn--xs" onclick="exportFilteredLedgerCsv()"><i class="fas fa-file-csv"></i> CSV</button>
        </div>
      </div>
      <div class="bank-strip-grid">
        ${accounts.map((a) => {
          const b = balInfo.balances[a.id] || 0;
          const isSelected = ledgerAccountFilter === a.id && financesSubTab === "diario";
          return `
            <button type="button" class="bank-strip-card ${isSelected ? "is-selected" : ""}" onclick="filterLedgerByAccount('${escapeHtml(a.id)}')">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <span style="font-weight:800; font-size:12.5px; text-align:left;">${escapeHtml(a.nombre)}</span>
                <span class="badge ${a.moneda === "VES" ? "badge--info" : "badge--ok"}" style="font-size:10px;">${escapeHtml(a.moneda)}</span>
              </div>
              <div class="mono" style="font-size:1.15rem; font-weight:800; margin-top:5px; color:${b < 0 ? "#dc2626" : "var(--text-main)"};">${fmtUsd(b)}</div>
              <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">${a.moneda === "VES" ? fmtBs(b) : `≈ ${fmtBs(b)}`}</div>
            </button>
          `;
        }).join("")}
      </div>
    </div>

    <!-- PESTAÑAS DEL MÓDULO FINANCIERO -->
    <div class="filter-bar">
      <button type="button" class="pill-tab ${financesSubTab === "diario" ? "active" : ""}" onclick="financesSubTab='diario'; renderApp();"><i class="fas fa-book"></i> Libro Diario (${filteredLedgerRows.length})</button>
      <button type="button" class="pill-tab ${financesSubTab === "cobrar" ? "active" : ""}" onclick="financesSubTab='cobrar'; renderApp();"><i class="fas fa-hand-holding-dollar"></i> Por Cobrar (${cxcCount} · ${fmtUsd(totalCobrar)})</button>
      <button type="button" class="pill-tab ${financesSubTab === "pagar" ? "active" : ""}" onclick="financesSubTab='pagar'; renderApp();"><i class="fas fa-file-invoice-dollar"></i> Por Pagar (${cxpPending.length} · ${fmtUsd(totalPagar)})</button>
      <button type="button" class="pill-tab ${financesSubTab === "rentabilidad" ? "active" : ""}" onclick="financesSubTab='rentabilidad'; renderApp();"><i class="fas fa-chart-pie"></i> Informes y Rentabilidad</button>
    </div>

    ${financesSubTab === "diario"
      ? renderLedgerSubTab(filteredLedgerRows)
      : financesSubTab === "cobrar"
        ? renderCuentasPorCobrarTab()
        : financesSubTab === "pagar"
          ? renderCuentasPorPagarTab()
          : renderProfitabilityReport()}
  `;
}

function renderLedgerSubTab(filteredRows) {
  const accs = getBankAccounts();
  const allCatsSet = new Set([...getFinanceCategories("egreso"), ...getFinanceCategories("ingreso")]);
  (db.finanzas || []).forEach((m) => { if (m && m.categoria) allCatsSet.add(m.categoria); });
  const allCats = Array.from(allCatsSet).sort((a, b) => a.localeCompare(b, "es"));
  const clientsSorted = (db.clientes || []).slice().sort((a, b) => String(a.nombre || "").localeCompare(String(b.nombre || ""), "es"));
  const hasActiveFilters = Boolean(ledgerSearchQuery || ledgerTypeFilter !== "all" || ledgerAccountFilter !== "all" || ledgerCategoryFilter !== "all" || ledgerClientFilter !== "all" || ledgerDateFrom || ledgerDateTo || ledgerWeekOnly);

  return `
    <!-- BARRA DE BÚSQUEDA VIVA + FILTROS MULTI-CRITERIO -->
    <div class="card" style="padding:14px 16px; margin-bottom:14px;">
      <div class="ledger-filters-grid">
        <div class="inv-search-box" style="max-width:none; margin-left:0; flex:1; min-width:220px;">
          <i class="fas fa-search search-icon"></i>
          <input
            type="search"
            id="ledger-search-input"
            class="inv-search-input"
            autocomplete="off"
            spellcheck="false"
            placeholder="Buscar concepto, referencia, #orden, categoría..."
            value="${escapeHtml(ledgerSearchQuery)}"
            oninput="onLedgerSearchInput(this.value)"
          />
          <button type="button" id="ledger-search-clear" class="inv-search-clear ${ledgerSearchQuery.trim() ? "" : "hidden"}" onclick="clearLedgerSearch()" title="Limpiar búsqueda">
            <i class="fas fa-times-circle"></i>
          </button>
        </div>

        <select class="form-select ledger-filter-select" onchange="ledgerTypeFilter=this.value; renderApp();" title="Filtrar por tipo">
          <option value="all" ${ledgerTypeFilter === "all" ? "selected" : ""}>Tipo: Todos</option>
          <option value="ingreso" ${ledgerTypeFilter === "ingreso" ? "selected" : ""}>Ingresos Operativos</option>
          <option value="egreso" ${ledgerTypeFilter === "egreso" ? "selected" : ""}>Egresos Operativos</option>
          <option value="saldo_inicial" ${ledgerTypeFilter === "saldo_inicial" ? "selected" : ""}>Saldos Iniciales</option>
          <option value="transferencia" ${ledgerTypeFilter === "transferencia" ? "selected" : ""}>Transferencias</option>
        </select>

        <select class="form-select ledger-filter-select" onchange="ledgerAccountFilter=this.value; renderApp();" title="Filtrar por cuenta/caja">
          <option value="all" ${ledgerAccountFilter === "all" ? "selected" : ""}>Cuenta: Todas</option>
          ${accs.map((a) => `<option value="${escapeHtml(a.id)}" ${ledgerAccountFilter === a.id ? "selected" : ""}>${escapeHtml(a.nombre)} (${a.moneda})</option>`).join("")}
        </select>

        <select class="form-select ledger-filter-select" onchange="ledgerCategoryFilter=this.value; renderApp();" title="Filtrar por categoría">
          <option value="all" ${ledgerCategoryFilter === "all" ? "selected" : ""}>Categoría: Todas</option>
          ${allCats.map((c) => `<option value="${escapeHtml(c)}" ${ledgerCategoryFilter === c ? "selected" : ""}>${escapeHtml(c)}</option>`).join("")}
        </select>

        <select class="form-select ledger-filter-select" onchange="ledgerClientFilter=this.value; renderApp();" title="Filtrar por cliente">
          <option value="all" ${ledgerClientFilter === "all" ? "selected" : ""}>Cliente: Todos</option>
          ${clientsSorted.map((c) => `<option value="${escapeHtml(c.id_cliente)}" ${ledgerClientFilter === c.id_cliente ? "selected" : ""}>${escapeHtml(c.nombre)}</option>`).join("")}
        </select>
      </div>

      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-top:10px;">
        <div class="date-pill-box">
          <span>DESDE</span>
          <input type="date" value="${escapeHtml(ledgerDateFrom)}" onchange="ledgerWeekOnly=false; ledgerDateFrom=this.value; renderApp();" />
        </div>
        <div class="date-pill-box">
          <span>HASTA</span>
          <input type="date" value="${escapeHtml(ledgerDateTo)}" onchange="ledgerWeekOnly=false; ledgerDateTo=this.value; renderApp();" />
        </div>
        <button type="button" class="btn ${ledgerWeekOnly ? "btn--plum" : "btn--outline"} btn--xs" onclick="toggleLedgerWeekFilter()"><i class="fas fa-calendar-week"></i> Semana Actual</button>
        <button type="button" class="btn btn--outline btn--xs" onclick="toggleLedgerSortOrder()" title="Cambiar orden cronológico"><i class="fas ${ledgerSortOrder === "desc" ? "fa-arrow-down-wide-short" : "fa-arrow-up-short-wide"}"></i> Fecha ${ledgerSortOrder === "desc" ? "↓ Recientes" : "↑ Antiguos"}</button>
        ${hasActiveFilters ? `<button type="button" class="btn btn--danger btn--xs" onclick="resetLedgerFilters()"><i class="fas fa-filter-circle-xmark"></i> Limpiar Filtros</button>` : ""}
      </div>
    </div>

    <!-- RESUMEN FILTRADO EN VIVO -->
    <div id="ledger-filtered-summary">${buildLedgerFilteredSummaryHtml(filteredRows)}</div>

    <!-- TABLA DESKTOP -->
    <div class="card ledger-desktop-wrap" style="padding:0; overflow:hidden;">
      <div class="table-wrap" style="border:none;">
        <table class="bc-table">
          <thead><tr><th>Fecha</th><th>Tipo</th><th>Concepto / Categoría</th><th>Cuenta</th><th style="text-align:right;">Monto</th><th>Soporte</th><th>Acciones</th></tr></thead>
          <tbody id="ledger-desktop-tbody">${buildLedgerDesktopRowsHtml(filteredRows)}</tbody>
        </table>
      </div>
    </div>

    <!-- TARJETAS MÓVILES (CERO SCROLL HORIZONTAL EN TELÉFONOS) -->
    <div id="ledger-mobile-list" class="ledger-mobile-list">${buildLedgerMobileCardsHtml(filteredRows)}</div>
  `;
}

/* --- MATRIZ EDITABLE DE CATEGORÍAS FINANCIERAS --- */
function openManageFinanceCategoriesModal() {
  const matrix = ensureFinanceCategoriesConfig();
  const renderBucket = (bucket, title, icon, accent) => `
    <div class="mat-bom-box">
      <strong style="color:${accent}; font-size:13px;"><i class="fas ${icon}"></i> ${title} (${matrix[bucket].length})</strong>
      <div style="display:flex; flex-direction:column; gap:6px; max-height:38dvh; overflow:auto;">
        ${matrix[bucket].map((cat, idx) => `
          <div class="cat-matrix-row">
            <span style="font-weight:700; font-size:12.5px; word-break:break-word;">${escapeHtml(cat)}</span>
            <div style="display:flex; gap:5px; flex-shrink:0;">
              <button type="button" class="btn btn--outline btn--xs" onclick="renameFinanceCategoryItem('${bucket}', ${idx})" title="Renombrar"><i class="fas fa-pen"></i></button>
              ${matrix[bucket].length > 1 ? `<button type="button" class="btn btn--danger btn--xs" onclick="deleteFinanceCategoryItem('${bucket}', ${idx})" title="Eliminar"><i class="fas fa-trash"></i></button>` : ""}
            </div>
          </div>
        `).join("")}
      </div>
      <div style="display:flex; gap:6px; margin-top:4px;">
        <input id="new-fin-cat-${bucket}" class="form-input" placeholder="Nueva categoría..." onkeydown="if(event.key==='Enter'){ event.preventDefault(); addFinanceCategoryItem('${bucket}'); }" />
        <button type="button" class="btn btn--plum btn--sm" onclick="addFinanceCategoryItem('${bucket}')"><i class="fas fa-plus"></i> Agregar</button>
      </div>
    </div>
  `;

  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--lg">
        <div class="modal-header"><h3><i class="fas fa-tags"></i> Matriz de Categorías Financieras</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <div class="modal-body">
          <p style="font-size:12.5px; color:var(--text-muted); margin:0;">Personaliza las categorías de Egresos e Ingresos Extra. Al renombrar una categoría también se actualizan los movimientos históricos que la usen.</p>
          <div class="form-grid">
            ${renderBucket("egresos", "Categorías de Gastos / Egresos", "fa-arrow-trend-down", "#dc2626")}
            ${renderBucket("ingresos_extra", "Categorías de Ingresos Extra", "fa-arrow-trend-up", "#059669")}
          </div>
        </div>
        <div class="modal-footer"><button type="button" class="btn btn--plum" onclick="closeModal(); renderApp();">Listo</button></div>
      </div>
    </div>
  `);
}

function addFinanceCategoryItem(bucket) {
  const inp = document.getElementById(`new-fin-cat-${bucket}`);
  const val = String(inp?.value || "").trim();
  if (!val) return;
  const matrix = ensureFinanceCategoriesConfig();
  if (matrix[bucket].some((c) => normalizeText(c) === normalizeText(val))) {
    showToast("Esa categoría ya existe.", "warn");
    return;
  }
  matrix[bucket].push(val);
  saveDatabase(true, `Nueva categoría financiera: ${val}`);
  openManageFinanceCategoriesModal();
  showToast(`Categoría "${val}" agregada.`, "ok");
}

function renameFinanceCategoryItem(bucket, idx) {
  const matrix = ensureFinanceCategoriesConfig();
  const oldName = matrix[bucket][idx];
  if (!oldName) return;
  Swal.fire({
    title: "Renombrar Categoría",
    input: "text",
    inputValue: oldName,
    showCancelButton: true,
    confirmButtonColor: "#542b5e",
    cancelButtonText: "Cancelar",
    confirmButtonText: "Guardar Nombre"
  }).then((res) => {
    if (!res.isConfirmed) return;
    const next = String(res.value || "").trim();
    if (!next || next === oldName) return;
    matrix[bucket][idx] = next;
    (db.finanzas || []).forEach((m) => {
      if (normalizeText(m.categoria) === normalizeText(oldName)) m.categoria = next;
    });
    saveDatabase(true, `Renombrar categoría ${oldName} -> ${next}`);
    openManageFinanceCategoriesModal();
    renderApp();
    showToast(`Categoría actualizada a "${next}".`, "ok");
  });
}

function deleteFinanceCategoryItem(bucket, idx) {
  const matrix = ensureFinanceCategoriesConfig();
  if (matrix[bucket].length <= 1) { showToast("Deja al menos 1 categoría.", "warn"); return; }
  const removed = matrix[bucket].splice(idx, 1)[0];
  saveDatabase(true, `Quitar categoría financiera: ${removed}`);
  openManageFinanceCategoriesModal();
  showToast(`Categoría "${removed}" quitada.`, "ok");
}

/* --- COMBOBOX BUSCABLE DE CATEGORÍAS --- */
function filterFinCatCombobox(tipo, query) {
  const dd = document.getElementById("fm-cat-dropdown");
  if (!dd) return;
  const cats = getFinanceCategories(tipo);
  const qNorm = normalizeText(query);
  const matches = qNorm ? cats.filter((c) => normalizeText(c).includes(qNorm)) : cats;
  const exactExists = cats.some((c) => normalizeText(c) === qNorm);
  let html = matches.map((c) => `
    <div class="fin-cat-option" onmousedown="event.preventDefault(); selectFinCatOption('${escapeHtml(c).replace(/'/g, "\\'")}')">
      <i class="fas fa-tag" style="color:var(--text-accent); font-size:11px;"></i> ${escapeHtml(c)}
    </div>
  `).join("");
  if (String(query || "").trim() && !exactExists) {
    const cleanQ = String(query).trim();
    html += `
      <div class="fin-cat-option fin-cat-option--create" onmousedown="event.preventDefault(); createFinCatFromCombobox('${tipo}', '${escapeHtml(cleanQ).replace(/'/g, "\\'")}')">
        <i class="fas fa-plus-circle"></i> + Crear categoría "<strong>${escapeHtml(cleanQ)}</strong>"
      </div>
    `;
  }
  dd.innerHTML = html || `<div style="padding:10px; font-size:12px; color:var(--text-muted);">Escribe para buscar o crear...</div>`;
  dd.classList.remove("hidden");
}

function selectFinCatOption(catName) {
  const inp = document.getElementById("fm-cat-input");
  if (inp) inp.value = catName;
  document.getElementById("fm-cat-dropdown")?.classList.add("hidden");
}

function createFinCatFromCombobox(tipo, newName) {
  const clean = String(newName || "").trim();
  if (!clean) return;
  const matrix = ensureFinanceCategoriesConfig();
  const bucket = tipo === "ingreso" ? "ingresos_extra" : "egresos";
  if (!matrix[bucket].some((c) => normalizeText(c) === normalizeText(clean))) {
    matrix[bucket].push(clean);
    saveDatabase(true, `Nueva categoría financiera: ${clean}`);
  }
  selectFinCatOption(clean);
  showToast(`Categoría "${clean}" creada y seleccionada.`, "ok");
}

function closeAllFinCatDropdowns() {
  document.getElementById("fm-cat-dropdown")?.classList.add("hidden");
}

/* --- NUEVO MOVIMIENTO FINANCIERO (CON COMBOBOX, CALC BS→$, SALDO INICIAL Y FOTO) --- */
function openFinanceMoveModal(tipo = "egreso") {
  const isIng = tipo === "ingreso";
  const cats = getFinanceCategories(tipo);
  const accs = getBankAccounts();
  tempFinMovePhoto = "";
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box">
        <div class="modal-header">
          <h3><i class="fas ${isIng ? "fa-circle-plus" : "fa-circle-minus"}"></i> Registrar ${isIng ? "Ingreso Extra" : "Gasto / Egreso"}</h3>
          <button type="button" class="modal-close-btn" onclick="closeModal()">×</button>
        </div>
        <form id="fin-move-form" class="modal-body" onsubmit="saveFinanceMoveModal(event, '${tipo}')">
          <div class="form-grid">
            <div class="form-field">
              <label style="display:flex; justify-content:space-between; align-items:center;">
                <span>Categoría *</span>
                <button type="button" class="btn btn--outline btn--xs" onclick="openManageFinanceCategoriesModal()" style="padding:2px 7px; font-size:10.5px;">Editar lista</button>
              </label>
              <div class="fin-cat-combobox">
                <input
                  type="text"
                  id="fm-cat-input"
                  class="form-input"
                  autocomplete="off"
                  required
                  value="${escapeHtml(cats[0] || "")}"
                  placeholder="Busca o crea categoría..."
                  onfocus="filterFinCatCombobox('${tipo}', '')"
                  oninput="filterFinCatCombobox('${tipo}', this.value)"
                  onblur="setTimeout(closeAllFinCatDropdowns, 180)"
                />
                <div id="fm-cat-dropdown" class="fin-cat-dropdown hidden"></div>
              </div>
            </div>
            <div class="form-field">
              <label>Fecha *</label>
              <input id="fm-fecha" type="date" class="form-input mono" value="${getTodayISO()}" required />
            </div>
          </div>

          <div class="form-field">
            <label>Concepto / Detalle *</label>
            <input id="fm-concepto" class="form-input" required placeholder="${isIng ? "Ej: Venta directa de toppers / Diseño logo" : "Ej: Compra de cartulinas / Servicio internet"}" />
          </div>

          <div class="form-grid">
            <div class="form-field">
              <label>Cuenta / Caja *</label>
              <select id="fm-cuenta" class="form-select">${accs.map((a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.nombre)} (${a.moneda})</option>`).join("")}</select>
            </div>
            <div class="form-field">
              <label style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <span>Monto ($ USD) *</span>
                <button type="button" class="btn btn--outline btn--xs bs-calc-toggle-btn" onclick="toggleBsUsdCalc('newfin')"><i class="fas fa-calculator"></i> Calc. Bs → $</button>
              </label>
              <input id="fm-monto" type="number" min="0.01" step="0.01" required class="form-input mono" placeholder="0.00" />
            </div>
          </div>

          ${renderBsToUsdCalculatorWidget("newfin", "fm-monto", "fm-concepto")}

          <div class="form-field">
            <label>Referencia / Comprobante N° (Opcional)</label>
            <input id="fm-ref" class="form-input" placeholder="Ej: Pago Móvil #4829 / Efectivo" />
          </div>

          ${isIng ? `
            <label style="display:flex; align-items:flex-start; gap:8px; padding:10px 12px; border-radius:10px; background:var(--bg-subtle); border:1px solid var(--border-subtle); font-size:12.5px; cursor:pointer;">
              <input type="checkbox" id="fm-es-saldo-inicial" style="width:17px; height:17px; margin-top:1px;" />
              <span><strong>Marcar como Saldo Inicial / Arranque de Cuenta</strong><br/><small style="color:var(--text-muted);">Suma al saldo real de la caja SIN inflar los Ingresos Operativos del período.</small></span>
            </label>
          ` : ""}

          <div class="mat-bom-box" style="padding:11px;">
            <div style="font-size:12px; font-weight:800; color:var(--text-brand); margin-bottom:6px;"><i class="fas fa-camera"></i> Comprobante Fotográfico (Opcional · Se guarda en Drive)</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <label class="btn btn--plum btn--xs" style="cursor:pointer;"><i class="fas fa-camera"></i> Tomar Foto <input type="file" accept="image/*" capture="environment" style="display:none;" onchange="handleFinMovePhotoUpload(this)" /></label>
              <label class="btn btn--outline btn--xs" style="cursor:pointer;"><i class="fas fa-images"></i> Galería / Capture <input type="file" accept="image/*" style="display:none;" onchange="handleFinMovePhotoUpload(this)" /></label>
            </div>
            <div id="fm-photo-preview" style="margin-top:8px;"></div>
          </div>
        </form>
        <div class="modal-footer">
          <button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button>
          <button type="submit" form="fin-move-form" class="btn ${isIng ? "btn--success" : "btn--berry"}"><i class="fas fa-check"></i> Guardar ${isIng ? "Ingreso" : "Gasto"}</button>
        </div>
      </div>
    </div>
  `);
}

async function handleFinMovePhotoUpload(input) {
  const f = input.files && input.files[0];
  if (!f) return;
  const prev = document.getElementById("fm-photo-preview");
  if (prev) prev.innerHTML = `<span style="font-size:12px; color:var(--text-muted);"><i class="fas fa-spinner fa-spin"></i> Comprimiendo y subiendo a Drive...</span>`;
  try {
    const compressed = await compressImageFile(f);
    const up = await uploadMediaSmart(compressed, "comprobante", "fin", "jpg");
    tempFinMovePhoto = up.url;
    if (prev) {
      prev.innerHTML = `
        <div style="display:flex; align-items:center; gap:10px;">
          <img src="${escapeHtml(getCleanDriveImageUrl(up.url))}" style="width:58px; height:58px; object-fit:cover; border-radius:8px; border:1px solid var(--border-color); cursor:pointer;" onclick="openLightbox('${escapeHtml(getCleanDriveImageUrl(up.url))}', 'Comprobante')" />
          <button type="button" class="btn btn--danger btn--xs" onclick="clearFinMovePhoto()"><i class="fas fa-trash"></i> Quitar</button>
        </div>
      `;
    }
    showToast("Comprobante cargado.", "ok");
  } catch (err) {
    if (prev) prev.innerHTML = "";
    showToast("Error cargando foto.", "error");
  }
}

function clearFinMovePhoto() {
  tempFinMovePhoto = "";
  const prev = document.getElementById("fm-photo-preview");
  if (prev) prev.innerHTML = "";
}

function saveFinanceMoveModal(e, tipo) {
  e.preventDefault();
  const acc = findBankAccountById(document.getElementById("fm-cuenta")?.value) || getBankAccounts()[0];
  const amt = round2(document.getElementById("fm-monto")?.value || 0);
  if (amt <= 0) { showToast("Ingresa un monto válido mayor a 0.", "warn"); return; }
  const isSaldoIni = Boolean(tipo === "ingreso" && document.getElementById("fm-es-saldo-inicial")?.checked);
  const rawCat = String(document.getElementById("fm-cat-input")?.value || "").trim();
  const cat = isSaldoIni ? "Saldo Inicial / Arranque de Cuenta" : (rawCat || (tipo === "ingreso" ? "Otro Ingreso" : "Otro Gasto"));
  const dateStr = document.getElementById("fm-fecha")?.value || getTodayISO();
  const timeNow = getLocalDateTimeISO().slice(11, 16) || "00:00";
  const rate = getActiveWorkshopRate();

  db.finanzas.unshift({
    id_movimiento: "FIN-" + Date.now(),
    fecha_hora: `${dateStr} ${timeNow}`,
    tipo,
    categoria: cat,
    concepto: String(document.getElementById("fm-concepto")?.value || "").trim(),
    orden_id: "",
    codigo_orden: "",
    monto_usd: amt,
    monto_bs: acc.moneda === "VES" ? round2(amt * rate) : 0,
    tasa_bcv: rate,
    metodo_pago: suggestMethodForBankAccount(acc.id),
    cuenta_id: acc.id,
    cuenta_nombre: acc.nombre,
    referencia: String(document.getElementById("fm-ref")?.value || "").trim(),
    comprobante_foto: tempFinMovePhoto || "",
    comprobante_foto_2: "",
    es_saldo_inicial: isSaldoIni,
    es_transferencia: false,
    transfer_group_id: "",
    registrado_por: currentUser ? currentUser.nombre : "Sistema"
  });
  tempFinMovePhoto = "";
  saveDatabase(true, `Finanzas ${tipo}: ${cat}`);
  closeModal();
  renderApp();
  showToast(`${tipo === "ingreso" ? "Ingreso" : "Gasto"} de ${fmtUsd(amt)} registrado.`, "ok");
}

/* --- EDITAR MOVIMIENTO FINANCIERO (CON RECONCILIACIÓN AUTOMÁTICA DE SALDOS) --- */
function openEditFinanceMovementModal(movId) {
  const m = (db.finanzas || []).find((x) => x.id_movimiento === movId);
  if (!m) return;
  const accs = getBankAccounts();
  const photos = getMovementPhotos(m);
  tempEditFinPhoto = photos[0] || "";
  const datePart = String(m.fecha_hora || getTodayISO()).slice(0, 10);
  const timePart = String(m.fecha_hora || "").slice(11, 16) || "12:00";
  const cleanRef = cleanDisplayReference(m.referencia);
  const isTrf = isTransferMovement(m);
  const isInit = isInitialBalanceMovement(m);

  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box">
        <div class="modal-header">
          <h3><i class="fas fa-pen-to-square"></i> Editar Movimiento — ${escapeHtml(m.id_movimiento)}</h3>
          <button type="button" class="modal-close-btn" onclick="closeModal()">×</button>
        </div>
        <form id="edit-fin-form" class="modal-body" onsubmit="saveEditedFinanceMovement(event, '${escapeHtml(m.id_movimiento)}')">
          ${isTrf ? `<div class="alert-banner alert-banner--info" style="margin-bottom:4px; font-size:12px;"><i class="fas fa-right-left"></i> Este movimiento forma parte de una transferencia interna entre cuentas.</div>` : ""}
          ${m.orden_id ? `<div class="alert-banner alert-banner--info" style="margin-bottom:4px; font-size:12px;"><i class="fas fa-link"></i> Vinculado a <strong>${m.codigo_orden ? `Orden #${escapeHtml(m.codigo_orden)}` : escapeHtml(m.orden_id)}</strong>. Al cambiar el monto se recalculará el saldo automáticamente.</div>` : ""}
          <div class="form-grid">
            <div class="form-field"><label>Fecha *</label><input id="ef-fecha" type="date" class="form-input mono" value="${escapeHtml(datePart)}" required /></div>
            <div class="form-field"><label>Hora</label><input id="ef-hora" type="time" class="form-input mono" value="${escapeHtml(timePart)}" /></div>
            <div class="form-field">
              <label>Tipo *</label>
              <select id="ef-tipo" class="form-select">
                <option value="ingreso" ${m.tipo === "ingreso" ? "selected" : ""}>Ingreso (+)</option>
                <option value="egreso" ${m.tipo === "egreso" ? "selected" : ""}>Egreso (−)</option>
              </select>
            </div>
            <div class="form-field"><label>Categoría *</label><input id="ef-cat" class="form-input" value="${escapeHtml(m.categoria || "")}" required /></div>
          </div>

          <div class="form-field"><label>Concepto *</label><input id="ef-concepto" class="form-input" value="${escapeHtml(m.concepto || "")}" required /></div>

          <div class="form-grid">
            <div class="form-field">
              <label>Cuenta / Caja *</label>
              <select id="ef-cuenta" class="form-select">
                ${accs.map((a) => `<option value="${escapeHtml(a.id)}" ${a.id === m.cuenta_id ? "selected" : ""}>${escapeHtml(a.nombre)} (${a.moneda})</option>`).join("")}
              </select>
            </div>
            <div class="form-field">
              <label style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <span>Monto ($ USD) *</span>
                <button type="button" class="btn btn--outline btn--xs bs-calc-toggle-btn" onclick="toggleBsUsdCalc('editfin')"><i class="fas fa-calculator"></i> Calc. Bs → $</button>
              </label>
              <input id="ef-monto" type="number" min="0.01" step="0.01" class="form-input mono" value="${Number(m.monto_usd || 0).toFixed(2)}" required />
            </div>
          </div>

          ${renderBsToUsdCalculatorWidget("editfin", "ef-monto", "ef-concepto")}

          <div class="form-field"><label>Referencia</label><input id="ef-ref" class="form-input" value="${escapeHtml(cleanRef)}" /></div>

          ${!isTrf ? `
            <label style="display:flex; align-items:center; gap:8px; font-size:12.5px; font-weight:700; cursor:pointer;">
              <input type="checkbox" id="ef-saldo-ini" ${isInit ? "checked" : ""} style="width:16px; height:16px;" />
              Es Saldo Inicial / Arranque de Cuenta (no suma a Ingresos Operativos)
            </label>
          ` : ""}

          <div class="mat-bom-box" style="padding:11px;">
            <div style="font-size:12px; font-weight:800; color:var(--text-brand); margin-bottom:6px;"><i class="fas fa-camera"></i> Comprobante Fotográfico</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <label class="btn btn--plum btn--xs" style="cursor:pointer;"><i class="fas fa-camera"></i> Tomar Foto <input type="file" accept="image/*" capture="environment" style="display:none;" onchange="handleEditFinPhotoUpload(this)" /></label>
              <label class="btn btn--outline btn--xs" style="cursor:pointer;"><i class="fas fa-images"></i> Galería <input type="file" accept="image/*" style="display:none;" onchange="handleEditFinPhotoUpload(this)" /></label>
            </div>
            <div id="ef-photo-preview" style="margin-top:8px;">
              ${tempEditFinPhoto ? `<div style="display:flex; align-items:center; gap:10px;"><img src="${escapeHtml(getCleanDriveImageUrl(tempEditFinPhoto))}" style="width:58px; height:58px; object-fit:cover; border-radius:8px; border:1px solid var(--border-color); cursor:pointer;" onclick="openLightbox('${escapeHtml(getCleanDriveImageUrl(tempEditFinPhoto))}', 'Comprobante')" /><button type="button" class="btn btn--danger btn--xs" onclick="clearEditFinPhoto()"><i class="fas fa-trash"></i> Quitar</button></div>` : `<span style="font-size:11.5px; color:var(--text-muted);">Sin foto adjunta.</span>`}
            </div>
          </div>
        </form>
        <div class="modal-footer">
          <button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button>
          <button type="submit" form="edit-fin-form" class="btn btn--berry"><i class="fas fa-save"></i> Guardar Cambios</button>
        </div>
      </div>
    </div>
  `);
}

async function handleEditFinPhotoUpload(input) {
  const f = input.files && input.files[0];
  if (!f) return;
  const prev = document.getElementById("ef-photo-preview");
  if (prev) prev.innerHTML = `<span style="font-size:12px; color:var(--text-muted);"><i class="fas fa-spinner fa-spin"></i> Subiendo...</span>`;
  try {
    const up = await uploadMediaSmart(await compressImageFile(f), "comprobante", "fin_edit", "jpg");
    tempEditFinPhoto = up.url;
    if (prev) {
      prev.innerHTML = `<div style="display:flex; align-items:center; gap:10px;"><img src="${escapeHtml(getCleanDriveImageUrl(up.url))}" style="width:58px; height:58px; object-fit:cover; border-radius:8px; border:1px solid var(--border-color);" /><button type="button" class="btn btn--danger btn--xs" onclick="clearEditFinPhoto()"><i class="fas fa-trash"></i> Quitar</button></div>`;
    }
    showToast("Foto actualizada.", "ok");
  } catch (e) {
    showToast("Error subiendo foto.", "error");
  }
}

function clearEditFinPhoto() {
  tempEditFinPhoto = "";
  const prev = document.getElementById("ef-photo-preview");
  if (prev) prev.innerHTML = `<span style="font-size:11.5px; color:var(--text-muted);">Sin foto adjunta.</span>`;
}

function saveEditedFinanceMovement(e, movId) {
  e.preventDefault();
  const m = (db.finanzas || []).find((x) => x.id_movimiento === movId);
  if (!m) return;
  const amt = round2(document.getElementById("ef-monto")?.value || 0);
  if (amt <= 0) { showToast("Monto inválido.", "warn"); return; }

  const acc = findBankAccountById(document.getElementById("ef-cuenta")?.value) || getBankAccounts()[0];
  const datePart = document.getElementById("ef-fecha")?.value || getTodayISO();
  const timePart = document.getElementById("ef-hora")?.value || "12:00";
  const rate = Number(m.tasa_bcv) > 0 ? Number(m.tasa_bcv) : getActiveWorkshopRate();
  const trfGroupId = extractTransferGroupId(m);
  const userRef = String(document.getElementById("ef-ref")?.value || "").trim();
  const finalRef = trfGroupId ? `${userRef ? userRef + " " : ""}[TRF:${trfGroupId}]` : userRef;
  const isSaldoIni = Boolean(document.getElementById("ef-saldo-ini")?.checked);
  let nextCat = String(document.getElementById("ef-cat")?.value || "").trim() || m.categoria;
  if (isSaldoIni && !normalizeText(nextCat).startsWith("saldo inicial")) nextCat = "Saldo Inicial / Arranque de Cuenta";

  m.fecha_hora = `${datePart} ${timePart}`;
  m.tipo = document.getElementById("ef-tipo")?.value || m.tipo;
  m.categoria = nextCat;
  m.concepto = String(document.getElementById("ef-concepto")?.value || "").trim() || m.concepto;
  m.cuenta_id = acc.id;
  m.cuenta_nombre = acc.nombre;
  m.metodo_pago = suggestMethodForBankAccount(acc.id);
  m.monto_usd = amt;
  m.monto_bs = acc.moneda === "VES" ? round2(amt * rate) : 0;
  m.tasa_bcv = rate;
  m.referencia = finalRef;
  m.es_saldo_inicial = isSaldoIni;

  const existingPhotos = getMovementPhotos(m);
  const nextPhotos = tempEditFinPhoto ? [tempEditFinPhoto, ...(existingPhotos[1] && existingPhotos[1] !== tempEditFinPhoto ? [existingPhotos[1]] : [])] : [];
  const encoded = encodeMovementPhotos(nextPhotos);
  m.comprobante_foto = encoded.comprobante_foto;
  m.comprobante_foto_2 = encoded.comprobante_foto_2;

  if (m.orden_id) {
    reconcileOrderBalanceFromLedger(m.orden_id);
    reconcileManualCxcFromLedger(m.orden_id);
    reconcileCxpFromLedger(m.orden_id);
  }

  tempEditFinPhoto = "";
  saveDatabase(true, `Editar movimiento ${m.id_movimiento}`);
  closeModal();
  renderApp();
  showToast("Movimiento actualizado y saldos reconciliados.", "ok");
}

function deleteFinanceMove(id) {
  const m = (db.finanzas || []).find((x) => x.id_movimiento === id);
  if (!m) return;
  const trfGroupId = extractTransferGroupId(m);
  const pairedLegs = trfGroupId ? (db.finanzas || []).filter((x) => extractTransferGroupId(x) === trfGroupId) : [m];
  const isPaired = pairedLegs.length > 1;
  const linkedTxt = m.orden_id ? " El saldo vinculado se recalculará automáticamente." : "";

  Swal.fire({
    icon: "warning",
    title: isPaired ? "¿Eliminar transferencia completa?" : "¿Eliminar este movimiento?",
    text: isPaired
      ? `Se eliminarán ambos lados (entrada y salida) de esta transferencia (${fmtUsd(m.monto_usd)}). Quedará respaldada en Papelera.`
      : `"${m.concepto}" (${fmtUsd(m.monto_usd)}).${linkedTxt} Quedará respaldado en Papelera.`,
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonText: "Cancelar",
    confirmButtonText: "Sí, eliminar"
  }).then((res) => {
    if (!res.isConfirmed) return;
    if (isPaired) {
      archiveToRecycleBin("transferencia", trfGroupId, `Transferencia: ${m.concepto} (${fmtUsd(m.monto_usd)})`, { legs: pairedLegs }, "Eliminación de transferencia emparejada");
      pairedLegs.forEach((leg) => recordExplicitDelete("finanzas", leg.id_movimiento));
      const idsToDrop = new Set(pairedLegs.map((l) => l.id_movimiento));
      db.finanzas = db.finanzas.filter((x) => !idsToDrop.has(x.id_movimiento));
    } else {
      archiveToRecycleBin("finanza", m.id_movimiento, `${m.concepto} (${fmtUsd(m.monto_usd)})`, m, "Eliminación de movimiento");
      recordExplicitDelete("finanzas", m.id_movimiento);
      db.finanzas = db.finanzas.filter((x) => x.id_movimiento !== id);
      if (m.orden_id) {
        reconcileOrderBalanceFromLedger(m.orden_id);
        reconcileManualCxcFromLedger(m.orden_id);
        reconcileCxpFromLedger(m.orden_id);
      }
    }
    saveDatabase(true, isPaired ? "Eliminar transferencia" : "Eliminar movimiento");
    renderApp();
    showToast(isPaired ? "Transferencia completa eliminada (recuperable en Papelera)." : "Movimiento eliminado y saldos actualizados.", "ok");
  });
}
const deleteFinanceMovement = deleteFinanceMove;

/* --- TRANSFERENCIA ENTRE CUENTAS (DIFERENCIAL DE MONTO + HASTA 2 FOTOS SOPORTE) --- */
function openAccountTransferModal() {
  const accs = getBankAccounts();
  if (accs.length < 2) { showToast("Necesitas al menos 2 cuentas para transferir.", "warn"); return; }
  const balInfo = getBalancesPorCuenta();
  tempTrfPhoto1 = "";
  tempTrfPhoto2 = "";

  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box">
        <div class="modal-header"><h3><i class="fas fa-right-left"></i> Transferencia entre Cuentas / Cajas</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="trf-form" class="modal-body" onsubmit="confirmAccountTransfer(event)">
          <div style="font-size:12px; color:var(--text-muted); background:var(--bg-subtle); padding:9px 12px; border-radius:10px;">
            <i class="fas fa-info-circle" style="color:var(--text-accent);"></i> Las transferencias internas ajustan tus saldos reales <strong>sin inflar</strong> Ingresos ni Egresos Operativos.
          </div>
          <div class="form-grid">
            <div class="form-field">
              <label>Cuenta Origen (Sale dinero) *</label>
              <select id="trf-from" class="form-select">${accs.map((a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.nombre)} (${fmtUsd(balInfo.balances[a.id])})</option>`).join("")}</select>
            </div>
            <div class="form-field">
              <label>Cuenta Destino (Entra dinero) *</label>
              <select id="trf-to" class="form-select">${accs.map((a, i) => `<option value="${escapeHtml(a.id)}" ${i === 1 ? "selected" : ""}>${escapeHtml(a.nombre)} (${fmtUsd(balInfo.balances[a.id])})</option>`).join("")}</select>
            </div>
          </div>

          <div class="form-grid">
            <div class="form-field">
              <label style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <span>Monto que sale ($ USD) *</span>
                <button type="button" class="btn btn--outline btn--xs bs-calc-toggle-btn" onclick="toggleBsUsdCalc('trf')"><i class="fas fa-calculator"></i> Calc. Bs → $</button>
              </label>
              <input id="trf-amt" type="number" min="0.01" step="0.01" required class="form-input mono" placeholder="0.00" oninput="updateTransferBsPreview()" />
              <div id="trf-bs-preview" style="font-size:11.5px; color:var(--text-muted); margin-top:3px;">≈ Bs. 0,00</div>
            </div>
            <div class="form-field">
              <label>Fecha *</label>
              <input id="trf-fecha" type="date" class="form-input mono" value="${getTodayISO()}" required />
            </div>
          </div>

          ${renderBsToUsdCalculatorWidget("trf", "trf-amt", "trf-note")}

          <label style="display:flex; align-items:center; gap:8px; font-size:12.5px; font-weight:700; cursor:pointer;">
            <input type="checkbox" id="trf-diff-toggle" onchange="toggleTransferDiffInput()" style="width:16px; height:16px;" />
            ¿Entró un monto distinto en la cuenta destino (diferencial de tasa o comisión)?
          </label>
          <div id="trf-diff-box" class="form-field hidden">
            <label>Monto real que ENTRA en la cuenta destino ($ USD) *</label>
            <input id="trf-amt-in" type="number" min="0.01" step="0.01" class="form-input mono" placeholder="Ej: 98.50" />
          </div>

          <div class="form-grid">
            <div class="form-field"><label>Concepto / Nota</label><input id="trf-note" class="form-input" placeholder="Ej: Cambio de Bs a divisas / Depósito" /></div>
            <div class="form-field"><label>Referencia (Opcional)</label><input id="trf-ref" class="form-input" placeholder="Ej: Pago móvil #9921" /></div>
          </div>

          <!-- HASTA 2 FOTOS SOPORTE OPCIONALES (EJ: CAPTURE + BILLETES) -->
          <div class="mat-bom-box" style="padding:11px;">
            <div style="font-size:12px; font-weight:800; color:var(--text-brand); margin-bottom:8px;"><i class="fas fa-images"></i> Fotos Soporte (Hasta 2 opcionales · Capture + Efectivo)</div>
            <div class="form-grid">
              <div class="trf-photo-slot">
                <div style="font-size:11.5px; font-weight:700; margin-bottom:5px;">Foto Soporte #1</div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <label class="btn btn--plum btn--xs" style="cursor:pointer;"><i class="fas fa-camera"></i> Cámara <input type="file" accept="image/*" capture="environment" style="display:none;" onchange="handleTrfPhotoUpload(1, this)" /></label>
                  <label class="btn btn--outline btn--xs" style="cursor:pointer;"><i class="fas fa-image"></i> Galería <input type="file" accept="image/*" style="display:none;" onchange="handleTrfPhotoUpload(1, this)" /></label>
                </div>
                <div id="trf-photo-prev-1" style="margin-top:6px;"></div>
              </div>
              <div class="trf-photo-slot">
                <div style="font-size:11.5px; font-weight:700; margin-bottom:5px;">Foto Soporte #2</div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <label class="btn btn--plum btn--xs" style="cursor:pointer;"><i class="fas fa-camera"></i> Cámara <input type="file" accept="image/*" capture="environment" style="display:none;" onchange="handleTrfPhotoUpload(2, this)" /></label>
                  <label class="btn btn--outline btn--xs" style="cursor:pointer;"><i class="fas fa-image"></i> Galería <input type="file" accept="image/*" style="display:none;" onchange="handleTrfPhotoUpload(2, this)" /></label>
                </div>
                <div id="trf-photo-prev-2" style="margin-top:6px;"></div>
              </div>
            </div>
          </div>
        </form>
        <div class="modal-footer">
          <button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button>
          <button type="submit" form="trf-form" class="btn btn--plum"><i class="fas fa-right-left"></i> Ejecutar Transferencia</button>
        </div>
      </div>
    </div>
  `);
}
const openTransferBetweenAccountsModal = openAccountTransferModal;

function updateTransferBsPreview() {
  const amt = Number(document.getElementById("trf-amt")?.value || 0);
  const el = document.getElementById("trf-bs-preview");
  if (el) el.textContent = `≈ ${fmtBs(amt)} (a ${getActiveRateLabel()} Bs. ${getActiveWorkshopRate().toFixed(2)})`;
}

function toggleTransferDiffInput() {
  const checked = Boolean(document.getElementById("trf-diff-toggle")?.checked);
  const box = document.getElementById("trf-diff-box");
  if (box) box.classList.toggle("hidden", !checked);
  if (checked) {
    const outAmt = document.getElementById("trf-amt")?.value || "";
    const inInp = document.getElementById("trf-amt-in");
    if (inInp && !inInp.value) inInp.value = outAmt;
  }
}

async function handleTrfPhotoUpload(slot, input) {
  const f = input.files && input.files[0];
  if (!f) return;
  const prev = document.getElementById(`trf-photo-prev-${slot}`);
  if (prev) prev.innerHTML = `<span style="font-size:11px; color:var(--text-muted);"><i class="fas fa-spinner fa-spin"></i> Subiendo...</span>`;
  try {
    const up = await uploadMediaSmart(await compressImageFile(f), "comprobante", `trf_${slot}`, "jpg");
    if (slot === 1) tempTrfPhoto1 = up.url;
    else tempTrfPhoto2 = up.url;
    if (prev) {
      prev.innerHTML = `<div style="display:flex; align-items:center; gap:8px;"><img src="${escapeHtml(getCleanDriveImageUrl(up.url))}" style="width:48px; height:48px; object-fit:cover; border-radius:7px; border:1px solid var(--border-color);" /><button type="button" class="btn btn--danger btn--xs" onclick="clearTrfPhoto(${slot})"><i class="fas fa-times"></i></button></div>`;
    }
    showToast(`Foto soporte #${slot} lista.`, "ok");
  } catch (e) {
    if (prev) prev.innerHTML = "";
    showToast("Error subiendo foto.", "error");
  }
}

function clearTrfPhoto(slot) {
  if (slot === 1) tempTrfPhoto1 = "";
  else tempTrfPhoto2 = "";
  const prev = document.getElementById(`trf-photo-prev-${slot}`);
  if (prev) prev.innerHTML = "";
}

function confirmAccountTransfer(e) {
  e.preventDefault();
  const fromId = document.getElementById("trf-from")?.value;
  const toId = document.getElementById("trf-to")?.value;
  const amtOut = round2(document.getElementById("trf-amt")?.value || 0);
  const hasDiff = Boolean(document.getElementById("trf-diff-toggle")?.checked);
  const amtIn = hasDiff ? round2(document.getElementById("trf-amt-in")?.value || 0) : amtOut;

  if (!fromId || !toId || fromId === toId) { showToast("Elige dos cuentas distintas.", "warn"); return; }
  if (amtOut <= 0 || amtIn <= 0) { showToast("Ingresa montos válidos mayores a 0.", "warn"); return; }
  const accFrom = findBankAccountById(fromId);
  const accTo = findBankAccountById(toId);
  if (!accFrom || !accTo) { showToast("Selecciona dos cuentas válidas.", "warn"); return; }

  const note = String(document.getElementById("trf-note")?.value || "").trim() || "Transferencia interna";
  const userRef = String(document.getElementById("trf-ref")?.value || "").trim();
  const ts = Date.now();
  const trfGroupId = "TRF-" + ts;
  const refEncoded = `${userRef ? userRef + " " : ""}[TRF:${trfGroupId}]`;
  const dateStr = document.getElementById("trf-fecha")?.value || getTodayISO();
  const timeNow = getLocalDateTimeISO().slice(11, 16) || "12:00";
  const nowStr = `${dateStr} ${timeNow}`;
  const rate = getActiveWorkshopRate();
  const photosEnc = encodeMovementPhotos([tempTrfPhoto1, tempTrfPhoto2]);
  const diffLabel = hasDiff && Math.abs(amtIn - amtOut) > 0.005 ? ` (sale ${fmtUsd(amtOut)} → entra ${fmtUsd(amtIn)})` : "";

  db.finanzas.unshift(
    {
      id_movimiento: `FIN-${ts}B`, fecha_hora: nowStr, tipo: "ingreso",
      categoria: "Transferencia entre Cuentas", concepto: `Recibido de ${accFrom.nombre}: ${note}${diffLabel}`,
      orden_id: "", codigo_orden: "", monto_usd: amtIn,
      monto_bs: accTo.moneda === "VES" ? round2(amtIn * rate) : 0, tasa_bcv: rate,
      metodo_pago: "transferencia", cuenta_id: accTo.id, cuenta_nombre: accTo.nombre,
      referencia: refEncoded, comprobante_foto: photosEnc.comprobante_foto, comprobante_foto_2: photosEnc.comprobante_foto_2,
      es_transferencia: true, es_saldo_inicial: false, transfer_group_id: trfGroupId,
      registrado_por: currentUser ? currentUser.nombre : "Sistema"
    },
    {
      id_movimiento: `FIN-${ts}A`, fecha_hora: nowStr, tipo: "egreso",
      categoria: "Transferencia entre Cuentas", concepto: `Enviado a ${accTo.nombre}: ${note}${diffLabel}`,
      orden_id: "", codigo_orden: "", monto_usd: amtOut,
      monto_bs: accFrom.moneda === "VES" ? round2(amtOut * rate) : 0, tasa_bcv: rate,
      metodo_pago: "transferencia", cuenta_id: accFrom.id, cuenta_nombre: accFrom.nombre,
      referencia: refEncoded, comprobante_foto: photosEnc.comprobante_foto, comprobante_foto_2: photosEnc.comprobante_foto_2,
      es_transferencia: true, es_saldo_inicial: false, transfer_group_id: trfGroupId,
      registrado_por: currentUser ? currentUser.nombre : "Sistema"
    }
  );
  tempTrfPhoto1 = "";
  tempTrfPhoto2 = "";
  saveDatabase(true, `Transferencia ${accFrom.nombre} -> ${accTo.nombre}`);
  closeModal();
  renderApp();
  showToast(`Transferencia registrada (${fmtUsd(amtOut)} → ${fmtUsd(amtIn)}).`, "ok");
}

/* --- GESTIÓN DINÁMICA DE CUENTAS BANCARIAS Y CAJAS (SUMAR / RESTAR / SALDO INICIAL / AGREGAR / QUITAR) --- */
function openManageAccountsModal() {
  const balInfo = getBalancesPorCuenta();
  const accs = balInfo.cuentas;
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--lg">
        <div class="modal-header"><h3><i class="fas fa-building-columns"></i> Gestionar Cuentas, Cajas y Saldo Inicial</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <div class="modal-body">
          <div style="font-size:12.5px; color:var(--text-muted); background:var(--bg-subtle); padding:10px 12px; border-radius:10px;">
            Disponibilidad Líquida Total: <strong class="mono" style="color:var(--text-brand);">${fmtUsd(balInfo.totalLiquido)}</strong> (${fmtBs(balInfo.totalLiquido)}). Usa <strong>+ Sumar</strong> para cargar saldo inicial sin inflar ingresos operativos.
          </div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${accs.map((a) => {
              const bal = balInfo.balances[a.id] || 0;
              return `
                <div class="bank-manage-row">
                  <div>
                    <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
                      <strong>${escapeHtml(a.nombre)}</strong>
                      <span class="badge ${a.moneda === "VES" ? "badge--info" : "badge--ok"}" style="font-size:10px;">${escapeHtml(a.moneda)}</span>
                    </div>
                    <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">
                      Saldo Real: <strong class="mono" style="color:${bal < 0 ? "#dc2626" : "var(--text-main)"};">${fmtUsd(bal)}</strong> (${fmtBs(bal)})
                    </div>
                  </div>
                  <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <button type="button" class="btn btn--success btn--xs" onclick="adjustBankAccountBalancePrompt('${escapeHtml(a.id)}', 'ingreso')" title="Sumar saldo o cargar saldo inicial"><i class="fas fa-plus"></i> Sumar</button>
                    <button type="button" class="btn btn--warning btn--xs" onclick="adjustBankAccountBalancePrompt('${escapeHtml(a.id)}', 'egreso')" title="Restar o ajustar salida"><i class="fas fa-minus"></i> Restar</button>
                    ${accs.length > 1 ? `<button type="button" class="btn btn--danger btn--xs" onclick="removeBankAccount('${escapeHtml(a.id)}')" title="Quitar cuenta"><i class="fas fa-trash"></i></button>` : ""}
                  </div>
                </div>
              `;
            }).join("")}
          </div>

          <form onsubmit="addBankAccountModal(event)" class="mat-bom-box" style="margin-top:6px;">
            <strong style="color:var(--text-brand); font-size:13px;"><i class="fas fa-plus-circle"></i> Agregar Nueva Cuenta o Caja</strong>
            <div class="form-grid form-grid--3">
              <div class="form-field"><label>Nombre *</label><input id="new-acc-name" class="form-input" required placeholder="Ej: Banesco Pago Móvil" /></div>
              <div class="form-field"><label>Moneda</label><select id="new-acc-cur" class="form-select"><option value="USD">USD ($)</option><option value="VES">VES (Bs.)</option></select></div>
              <div class="form-field"><label>Saldo Inicial ($)</label><input id="new-acc-init" type="number" min="0" step="0.01" class="form-input mono" value="0" /></div>
            </div>
            <button type="submit" class="btn btn--plum btn--sm" style="align-self:flex-start;"><i class="fas fa-plus"></i> Agregar Cuenta</button>
          </form>
        </div>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="closeModal()">Cerrar</button></div>
      </div>
    </div>
  `);
}
const openManageBankAccountsModal = openManageAccountsModal;

function adjustBankAccountBalancePrompt(accId, tipo = "ingreso") {
  const acc = findBankAccountById(accId);
  if (!acc) return;
  const isSum = tipo === "ingreso";
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) openManageAccountsModal()">
      <div class="modal-box modal-box--sm">
        <div class="modal-header">
          <h3><i class="fas ${isSum ? "fa-plus-circle" : "fa-minus-circle"}"></i> ${isSum ? "Sumar Saldo" : "Restar / Ajustar"} — ${escapeHtml(acc.nombre)}</h3>
          <button type="button" class="modal-close-btn" onclick="openManageAccountsModal()">×</button>
        </div>
        <form id="adj-acc-form" class="modal-body" onsubmit="saveAccountBalanceAdjustment(event, '${escapeHtml(acc.id)}', '${tipo}')">
          <div style="padding:10px 12px; border-radius:10px; background:var(--bg-subtle); font-size:12.5px;">
            Saldo actual en <strong>${escapeHtml(acc.nombre)}</strong>: <strong class="mono">${fmtUsd(getAccountBalance(acc.id))}</strong>
          </div>
          <div class="form-field">
            <label style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <span>Monto a ${isSum ? "sumar" : "restar"} ($ USD) *</span>
              <button type="button" class="btn btn--outline btn--xs bs-calc-toggle-btn" onclick="toggleBsUsdCalc('adjacc')"><i class="fas fa-calculator"></i> Calc. Bs → $</button>
            </label>
            <input id="adj-acc-amt" type="number" min="0.01" step="0.01" required class="form-input mono" placeholder="0.00" />
          </div>
          ${renderBsToUsdCalculatorWidget("adjacc", "adj-acc-amt", "adj-acc-note")}
          <div class="form-field">
            <label>Motivo / Nota</label>
            <input id="adj-acc-note" class="form-input" value="${isSum ? `Saldo inicial / arranque — ${acc.nombre}` : `Ajuste de salida — ${acc.nombre}`}" required />
          </div>
          ${isSum ? `
            <label style="display:flex; align-items:flex-start; gap:8px; font-size:12.5px; cursor:pointer; background:var(--bg-subtle); padding:9px 11px; border-radius:9px;">
              <input type="checkbox" id="adj-acc-is-init" checked style="width:16px; height:16px; margin-top:2px;" />
              <span><strong>Es Saldo Inicial / Arranque de Cuenta</strong><br/><small style="color:var(--text-muted);">No infla los Ingresos Operativos ni la rentabilidad del período.</small></span>
            </label>
          ` : ""}
        </form>
        <div class="modal-footer">
          <button type="button" class="btn btn--outline" onclick="openManageAccountsModal()">Volver</button>
          <button type="submit" form="adj-acc-form" class="btn ${isSum ? "btn--success" : "btn--warning"}"><i class="fas fa-check"></i> Aplicar Ajuste</button>
        </div>
      </div>
    </div>
  `);
}

function saveAccountBalanceAdjustment(e, accId, tipo) {
  e.preventDefault();
  const acc = findBankAccountById(accId);
  if (!acc) return;
  const amt = round2(document.getElementById("adj-acc-amt")?.value || 0);
  if (amt <= 0) { showToast("Ingresa un monto válido.", "warn"); return; }
  const isInit = Boolean(tipo === "ingreso" && document.getElementById("adj-acc-is-init")?.checked);
  const note = String(document.getElementById("adj-acc-note")?.value || "").trim() || (isInit ? `Saldo inicial — ${acc.nombre}` : `Ajuste — ${acc.nombre}`);
  const rate = getActiveWorkshopRate();

  db.finanzas.unshift({
    id_movimiento: "FIN-" + Date.now(),
    fecha_hora: getLocalDateTimeISO(),
    tipo,
    categoria: isInit ? "Saldo Inicial / Arranque de Cuenta" : (tipo === "ingreso" ? "Ajuste de Caja (+)" : "Ajuste de Caja (−)"),
    concepto: note,
    orden_id: "",
    codigo_orden: "",
    monto_usd: amt,
    monto_bs: acc.moneda === "VES" ? round2(amt * rate) : 0,
    tasa_bcv: rate,
    metodo_pago: suggestMethodForBankAccount(acc.id),
    cuenta_id: acc.id,
    cuenta_nombre: acc.nombre,
    referencia: isInit ? "Arranque" : "Ajuste Manual",
    comprobante_foto: "",
    comprobante_foto_2: "",
    es_saldo_inicial: isInit,
    es_transferencia: false,
    transfer_group_id: "",
    registrado_por: currentUser ? currentUser.nombre : "Sistema"
  });
  saveDatabase(true, `Ajuste saldo ${acc.nombre}`);
  openManageAccountsModal();
  renderApp();
  showToast(`Saldo de ${acc.nombre} actualizado (${tipo === "ingreso" ? "+" : "-"}${fmtUsd(amt)}).`, "ok");
}

function addBankAccountModal(e) {
  e.preventDefault();
  const name = String(document.getElementById("new-acc-name")?.value || "").trim();
  const cur = document.getElementById("new-acc-cur")?.value || "USD";
  const initBal = round2(document.getElementById("new-acc-init")?.value || 0);
  if (!name) return;
  const newAcc = { id: "CTA-" + Date.now(), nombre: name, moneda: cur, saldo_inicial: 0 };
  db.config.bancos_cuentas.push(newAcc);
  if (initBal > 0) {
    const rate = getActiveWorkshopRate();
    db.finanzas.unshift({
      id_movimiento: "FIN-" + Date.now(),
      fecha_hora: getLocalDateTimeISO(),
      tipo: "ingreso",
      categoria: "Saldo Inicial / Arranque de Cuenta",
      concepto: `Saldo inicial de apertura — ${name}`,
      orden_id: "",
      codigo_orden: "",
      monto_usd: initBal,
      monto_bs: cur === "VES" ? round2(initBal * rate) : 0,
      tasa_bcv: rate,
      metodo_pago: suggestMethodForBankAccount(newAcc.id),
      cuenta_id: newAcc.id,
      cuenta_nombre: newAcc.nombre,
      referencia: "Apertura",
      comprobante_foto: "",
      comprobante_foto_2: "",
      es_saldo_inicial: true,
      es_transferencia: false,
      transfer_group_id: "",
      registrado_por: currentUser ? currentUser.nombre : "Sistema"
    });
  }
  saveDatabase(true, `Nueva cuenta: ${name}`);
  openManageAccountsModal();
  renderApp();
  showToast(`Cuenta "${name}" agregada.`, "ok");
}

function removeBankAccount(id) {
  const acc = findBankAccountById(id);
  if (!acc || getBankAccounts().length <= 1) return;
  Swal.fire({
    icon: "warning",
    title: `¿Quitar cuenta "${acc.nombre}"?`,
    text: "Los movimientos históricos en el Libro Diario se conservarán y la cuenta quedará respaldada en Papelera.",
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonText: "Cancelar",
    confirmButtonText: "Sí, quitar"
  }).then((res) => {
    if (!res.isConfirmed) return;
    archiveToRecycleBin("cuenta_bancaria", acc.id, `${acc.nombre} (${acc.moneda})`, acc, "Eliminación de cuenta bancaria/caja");
    db.config.bancos_cuentas = db.config.bancos_cuentas.filter((a) => a.id !== id);
    saveDatabase(true, `Quitar cuenta ${acc.nombre}`);
    openManageAccountsModal();
    renderApp();
    showToast(`Cuenta "${acc.nombre}" retirada.`, "ok");
  });
}

/* --- MODAL MULTI-TASA (TASA MANUAL PRINCIPAL FIJA + BCV € + BCV $ + BINANCE/PARALELO) --- */
function openRatesModal() {
  const cfg = (db && db.config) || {};
  const manual = Number(cfg.tasaManual) || 0;
  const eur = Number(cfg.tasaBcv) || 0;
  const usd = Number(cfg.tasaBcvUsd) || 0;
  const bin = Number(cfg.tasaBinance) || 0;

  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box">
        <div class="modal-header">
          <h3><i class="fas fa-coins"></i> Control de Tasas de Cambio (Manual / BCV / Binance)</h3>
          <button type="button" class="modal-close-btn" onclick="closeModal()">×</button>
        </div>
        <form id="rates-form" class="modal-body" onsubmit="saveRatesModal(event)">
          <div class="mat-bom-box" style="border-color:rgba(217,119,6,0.45); background:rgba(245,158,11,0.08);">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
              <strong style="color:#b45309; font-size:13.5px;"><i class="fas fa-star"></i> Tasa Manual Principal del Taller (Fija)</strong>
              <span class="badge ${manual > 0 ? "badge--warn" : "badge--muted"}">${manual > 0 ? "ACTIVA" : "Usando BCV automático"}</span>
            </div>
            <p style="font-size:12px; color:var(--text-secondary); margin:0;">
              Si defines una tasa aquí, se mantiene fija en toda la app y <strong>nunca</strong> se sobrescribe al actualizar las tasas referenciales. Déjala en <strong>0</strong> para usar BCV automáticamente.
            </p>
            <input id="rate-manual-input" type="number" min="0" step="0.01" class="form-input mono" style="font-size:1.15rem; font-weight:800;" value="${manual > 0 ? manual.toFixed(2) : ""}" placeholder="0 = Usar BCV automático" />
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              ${eur > 0 ? `<button type="button" class="btn btn--outline btn--xs" onclick="copyRefRateToManual('rate-bcv-eur')">Usar BCV € (${eur.toFixed(2)})</button>` : ""}
              ${usd > 0 ? `<button type="button" class="btn btn--outline btn--xs" onclick="copyRefRateToManual('rate-bcv-usd')">Usar BCV $ (${usd.toFixed(2)})</button>` : ""}
              ${bin > 0 ? `<button type="button" class="btn btn--outline btn--xs" onclick="copyRefRateToManual('rate-binance')">Usar Binance (${bin.toFixed(2)})</button>` : ""}
              <button type="button" class="btn btn--outline btn--xs" onclick="document.getElementById('rate-manual-input').value='';">Sin fija (Usar BCV)</button>
            </div>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <strong style="font-size:13px; color:var(--text-brand);">Tasas Referenciales en Vivo</strong>
            <button type="button" class="btn btn--plum btn--xs" onclick="refreshRatesFromModal()"><i class="fas fa-sync-alt"></i> Consultar Online Ahora</button>
          </div>

          <div class="form-grid form-grid--3">
            <div class="form-field">
              <label>BCV Euro (€)</label>
              <input id="rate-bcv-eur" type="number" min="0" step="0.01" class="form-input mono" value="${eur > 0 ? eur.toFixed(2) : ""}" placeholder="0.00" />
            </div>
            <div class="form-field">
              <label>BCV Dólar ($)</label>
              <input id="rate-bcv-usd" type="number" min="0" step="0.01" class="form-input mono" value="${usd > 0 ? usd.toFixed(2) : ""}" placeholder="0.00" />
            </div>
            <div class="form-field">
              <label>Binance / Paralelo</label>
              <input id="rate-binance" type="number" min="0" step="0.01" class="form-input mono" value="${bin > 0 ? bin.toFixed(2) : ""}" placeholder="0.00" />
            </div>
          </div>

          ${cfg.tasaFechaActualizacion ? `<div style="font-size:11.5px; color:var(--text-muted);">Última consulta online: <strong class="mono">${escapeHtml(cfg.tasaFechaActualizacion)}</strong></div>` : ""}
        </form>
        <div class="modal-footer">
          <button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button>
          <button type="submit" form="rates-form" class="btn btn--berry"><i class="fas fa-save"></i> Guardar Tasas</button>
        </div>
      </div>
    </div>
  `);
}

function copyRefRateToManual(sourceId) {
  const src = document.getElementById(sourceId);
  const dst = document.getElementById("rate-manual-input");
  if (src && dst && Number(src.value) > 0) dst.value = Number(src.value).toFixed(2);
}

async function refreshRatesFromModal() {
  showToast("Consultando tasas BCV € / BCV $ / Paralelo...", "ok");
  await fetchLiveBcvRate(false);
  openRatesModal();
}

function saveRatesModal(e) {
  e.preventDefault();
  const manual = Math.max(0, round2(document.getElementById("rate-manual-input")?.value || 0));
  const eur = Math.max(0, round2(document.getElementById("rate-bcv-eur")?.value || 0));
  const usd = Math.max(0, round2(document.getElementById("rate-bcv-usd")?.value || 0));
  const bin = Math.max(0, round2(document.getElementById("rate-binance")?.value || 0));

  db.config.tasaManual = manual;
  if (eur > 0) db.config.tasaBcv = eur;
  if (usd > 0) db.config.tasaBcvUsd = usd;
  if (bin > 0) db.config.tasaBinance = bin;
  db.config.tasaFechaActualizacion = new Date().toLocaleString("es-VE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

  saveDatabase(true, manual > 0 ? `Tasa manual -> ${manual}` : "Actualizar tasas referenciales");
  updateTopbarRateLabel();
  closeModal();
  renderApp();
  showToast(manual > 0 ? `★ Tasa Manual fijada en Bs. ${manual.toFixed(2)}.` : `Tasas guardadas · Activa: ${getActiveRateLabel()} Bs. ${getActiveWorkshopRate().toFixed(2)}.`, "ok");
}

/* --- COBRO DE ÓRDENES (PARTIDA DOBLE USD + BS + CALC BS→$ + COMPROBANTE) --- */
function openOrderPaymentModal(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  const accs = getBankAccounts();
  tempPaymentLines = [{ cuenta_id: accs[0].id, monto_usd: round2(o.saldo_pendiente), referencia: "", comprobante_foto: "" }];
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box">
        <div class="modal-header"><h3><i class="fas fa-hand-holding-dollar"></i> Cobrar / Abonar — Orden #${escapeHtml(o.codigo_orden)}</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <div class="modal-body">
          <div style="display:flex; justify-content:space-between; align-items:center; padding:12px; border-radius:12px; background:var(--bg-subtle); gap:10px;">
            <div><strong>${escapeHtml(o.nombre_cliente)}</strong><div style="font-size:12px; color:var(--text-muted);">${escapeHtml(o.titulo_trabajo)}</div></div>
            <div style="text-align:right;">
              <small style="color:var(--text-muted);">Saldo Pendiente</small>
              <div class="mono" style="font-size:1.25rem; font-weight:800; color:#dc2626;">${fmtUsd(o.saldo_pendiente)}</div>
              <div class="mono" style="font-size:11px; color:#0284c7;">≈ ${fmtBs(o.saldo_pendiente)}</div>
            </div>
          </div>
          <div id="payment-lines-container" style="display:flex; flex-direction:column; gap:10px;"></div>
          <button type="button" class="btn btn--outline btn--sm" onclick="addPaymentSplitLine('${o.id_orden}')" style="align-self:flex-start;"><i class="fas fa-plus"></i> Partida Doble (USD + Bs)</button>
          <div id="payment-split-summary" class="mono" style="text-align:right; font-weight:800;"></div>
        </div>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="button" class="btn btn--success" onclick="confirmOrderPayment('${o.id_orden}')"><i class="fas fa-check"></i> Confirmar Cobro</button></div>
      </div>
    </div>
  `);
  renderPaymentLinesUI(o.saldo_pendiente);
}

function renderPaymentLinesUI(saldoTotal) {
  const box = document.getElementById("payment-lines-container");
  if (!box) return;
  const accs = getBankAccounts();
  box.innerHTML = tempPaymentLines.map((line, i) => {
    const acc = accs.find((a) => a.id === line.cuenta_id) || accs[0];
    return `
      <div class="mat-bom-box" style="padding:11px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="color:var(--text-brand); font-size:12px;">Pago #${i + 1}</strong>
          <div style="display:flex; gap:6px; align-items:center;">
            <button type="button" class="btn btn--outline btn--xs bs-calc-toggle-btn" onclick="toggleBsUsdCalc('ordpay${i}')"><i class="fas fa-calculator"></i> Calc. Bs → $</button>
            ${tempPaymentLines.length > 1 ? `<button type="button" class="btn btn--danger btn--xs" onclick="tempPaymentLines.splice(${i},1); renderPaymentLinesUI(${saldoTotal});">Quitar</button>` : ""}
          </div>
        </div>
        <div class="form-grid">
          <div class="form-field"><label>Cuenta</label><select class="form-select" onchange="tempPaymentLines[${i}].cuenta_id=this.value; renderPaymentLinesUI(${saldoTotal});">${accs.map((a) => `<option value="${escapeHtml(a.id)}" ${a.id === line.cuenta_id ? "selected" : ""}>${escapeHtml(a.nombre)} (${a.moneda})</option>`).join("")}</select></div>
          <div class="form-field"><label>Monto $ ${acc.moneda === "VES" ? `(${fmtBs(line.monto_usd)})` : ""}</label><input id="ord-pay-amt-${i}" type="number" min="0" step="0.01" class="form-input mono" value="${line.monto_usd}" oninput="tempPaymentLines[${i}].monto_usd=Number(this.value)||0; updatePaymentSplitTotal(${saldoTotal});" /></div>
          <div class="form-field"><label>Referencia</label><input id="ord-pay-ref-${i}" class="form-input" value="${escapeHtml(line.referencia)}" oninput="tempPaymentLines[${i}].referencia=this.value;" /></div>
          <div class="form-field"><label>Comprobante</label><input type="file" accept="image/*" class="form-input" style="padding:6px;" onchange="uploadPaymentLineProof(${i}, this)" /></div>
        </div>
        ${renderBsToUsdCalculatorWidget(`ordpay${i}`, `ord-pay-amt-${i}`, `ord-pay-ref-${i}`)}
      </div>
    `;
  }).join("");
  updatePaymentSplitTotal(saldoTotal);
}

function addPaymentSplitLine(orderId) {
  const o = getOrderById(orderId);
  const accs = getBankAccounts();
  const used = tempPaymentLines.reduce((s, l) => s + (Number(l.monto_usd) || 0), 0);
  const rem = Math.max(0, round2((o ? o.saldo_pendiente : 0) - used));
  const nextAcc = accs.find((a) => a.id !== tempPaymentLines[0].cuenta_id) || accs[0];
  tempPaymentLines.push({ cuenta_id: nextAcc.id, monto_usd: rem, referencia: "", comprobante_foto: "" });
  renderPaymentLinesUI(o ? o.saldo_pendiente : 0);
}

function updatePaymentSplitTotal(saldoTotal) {
  const el = document.getElementById("payment-split-summary");
  if (!el) return;
  const tot = round2(tempPaymentLines.reduce((s, l) => s + (Number(l.monto_usd) || 0), 0));
  el.innerHTML = `Total a cobrar: <span style="color:#10b981;">${fmtUsd(tot)}</span> · Resta: ${fmtUsd(Math.max(0, round2(saldoTotal - tot)))}`;
}

async function uploadPaymentLineProof(idx, input) {
  const f = input.files && input.files[0];
  if (!f) return;
  const up = await uploadMediaSmart(await compressImageFile(f), "comprobante", "pago", "jpg");
  tempPaymentLines[idx].comprobante_foto = up.url;
  showToast("Comprobante listo.", "ok");
}

function confirmOrderPayment(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  const valid = tempPaymentLines.filter((l) => Number(l.monto_usd) > 0);
  if (!valid.length) return;
  const rate = getActiveWorkshopRate();
  let totalPaid = 0;
  valid.forEach((l, idx) => {
    const amt = round2(l.monto_usd);
    const acc = findBankAccountById(l.cuenta_id) || getBankAccounts()[0];
    totalPaid += amt;
    db.finanzas.unshift({
      id_movimiento: "FIN-" + (Date.now() + idx) + Math.random().toString(36).slice(2, 4),
      fecha_hora: getLocalDateTimeISO(),
      tipo: "ingreso",
      categoria: totalPaid >= o.saldo_pendiente ? "Liquidación de Pedido" : "Abono de Pedido",
      concepto: `Pago Orden #${o.codigo_orden} — ${o.nombre_cliente}`,
      orden_id: o.id_orden,
      codigo_orden: o.codigo_orden,
      monto_usd: amt,
      monto_bs: acc.moneda === "VES" ? round2(amt * rate) : 0,
      tasa_bcv: rate,
      metodo_pago: suggestMethodForBankAccount(acc.id),
      cuenta_id: acc.id,
      cuenta_nombre: acc.nombre,
      referencia: l.referencia || "Pago",
      comprobante_foto: l.comprobante_foto || "",
      comprobante_foto_2: "",
      es_transferencia: false,
      es_saldo_inicial: false,
      transfer_group_id: "",
      registrado_por: currentUser ? currentUser.nombre : "Sistema"
    });
  });
  o.monto_abonado = round2((Number(o.monto_abonado) || 0) + totalPaid);
  o.ultima_actualizacion = getLocalDateTimeISO();
  recalcOrderFinancials(o);
  addBitacoraSystemEntry(o, "pago", `${currentUser.nombre} cobró ${fmtUsd(totalPaid)}. Saldo: ${fmtUsd(o.saldo_pendiente)}.`);
  saveDatabase(true, `Cobro #${o.codigo_orden}`);
  closeModal();
  renderApp();
  showToast(`Cobro de ${fmtUsd(totalPaid)} registrado.`, "ok");
}

/* --- CUENTAS POR COBRAR (ÓRDENES + PRÉSTAMOS / CUENTAS MIGRADAS INDEPENDIENTES) --- */
function renderCuentasPorCobrarTab() {
  const q = normalizeText(cxcSearchQuery || globalSearchQuery || "");
  const pendingOrders = (db.ordenes || [])
    .filter((o) => o.estado !== "anulado" && Number(o.saldo_pendiente) > 0.01)
    .filter((o) => !q || normalizeText(`${o.codigo_orden} ${o.nombre_cliente} ${o.titulo_trabajo} ${o.telefono_cliente}`).includes(q));
  const ordSum = round2(pendingOrders.reduce((s, o) => s + (Number(o.saldo_pendiente) || 0), 0));

  return `
    <div class="card" style="padding:12px 16px; margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
      <div class="inv-search-box" style="max-width:380px; margin-left:0; flex:1;">
        <i class="fas fa-search search-icon"></i>
        <input type="search" id="cxc-search-input" class="inv-search-input" placeholder="Buscar cliente, deudor, #orden o concepto..." value="${escapeHtml(cxcSearchQuery)}" oninput="onCxcSearchInput(this.value)" />
        <button type="button" id="cxc-search-clear" class="inv-search-clear ${cxcSearchQuery.trim() ? "" : "hidden"}" onclick="clearCxcSearch()"><i class="fas fa-times-circle"></i></button>
      </div>
      <button type="button" class="btn btn--berry btn--sm" onclick="openNewManualReceivableModal()"><i class="fas fa-plus-circle"></i> + Préstamo / Cuenta por Cobrar</button>
    </div>

    <!-- SECCIÓN 1: ÓRDENES CON SALDO PENDIENTE -->
    <div class="card" style="padding:0; overflow:hidden; margin-bottom:16px;">
      <div class="card-header" style="padding:14px 16px; margin:0; border-bottom:1px solid var(--border-subtle);">
        <h2 class="card-title"><i class="fas fa-clipboard-list"></i> Órdenes de Taller con Saldo Pendiente (${pendingOrders.length})</h2>
        <span class="mono" style="font-weight:800; color:#dc2626;">${fmtUsd(ordSum)} <small style="color:var(--text-muted);">(${fmtBs(ordSum)})</small></span>
      </div>
      <div class="table-wrap" style="border:none;"><table class="bc-table">
        <thead><tr><th>#</th><th>Cliente</th><th>Trabajo</th><th>Total</th><th>Abonado</th><th>Saldo</th><th>Acciones</th></tr></thead>
        <tbody>
          ${!pendingOrders.length ? `<tr><td colspan="7" style="text-align:center; padding:24px; color:#10b981; font-weight:700;">¡Cero saldos pendientes en órdenes!</td></tr>` : pendingOrders.map((o) => `
            <tr>
              <td>${renderOrderCodeLinkHtml(o.id_orden, o.codigo_orden)}</td>
              <td><strong>${escapeHtml(o.nombre_cliente)}</strong><div style="font-size:11px; color:var(--text-muted);">${escapeHtml(o.telefono_cliente || "")}</div></td>
              <td>${escapeHtml(o.titulo_trabajo)}</td>
              <td class="mono">${fmtUsd(o.precio_venta)}</td>
              <td class="mono" style="color:#10b981;">${fmtUsd(o.monto_abonado)}</td>
              <td class="mono"><div style="color:#dc2626; font-weight:800;">${fmtUsd(o.saldo_pendiente)}</div><div style="font-size:10.5px; color:#0284c7;">${fmtBs(o.saldo_pendiente)}</div></td>
              <td><div style="display:flex; gap:6px;"><button type="button" class="btn btn--success btn--xs" onclick="openOrderPaymentModal('${o.id_orden}')"><i class="fas fa-dollar-sign"></i> Cobrar</button><button type="button" class="btn btn--outline btn--xs" onclick="openWhatsAppOrderModal('${o.id_orden}')"><i class="fab fa-whatsapp" style="color:#16a34a;"></i></button></div></td>
            </tr>
          `).join("")}
        </tbody>
      </table></div>
    </div>

    <!-- SECCIÓN 2: PRÉSTAMOS Y CUENTAS POR COBRAR INDEPENDIENTES -->
    ${renderManualReceivablesSectionHtml()}
  `;
}

function onCxcSearchInput(val) {
  cxcSearchQuery = String(val || "");
  renderApp();
  const inp = document.getElementById("cxc-search-input");
  if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
}

function clearCxcSearch() {
  cxcSearchQuery = "";
  renderApp();
}

function formatManualCxcTypeLabel(tipo) {
  if (tipo === "prestamo") return { label: "PRÉSTAMO OTORGADO", badge: "badge--plum", icon: "fa-hand-holding-dollar" };
  if (tipo === "otro") return { label: "SALDO POR COBRAR", badge: "badge--info", icon: "fa-file-invoice-dollar" };
  return { label: "MIGRACIÓN / CUENTA VIEJA", badge: "badge--warn", icon: "fa-clock-rotate-left" };
}

function renderManualReceivablesSectionHtml() {
  const q = normalizeText(cxcSearchQuery || globalSearchQuery || "");
  let list = getManualReceivables().slice();
  const pendCount = list.filter((c) => c.estado !== "cobrada" && Number(c.saldo_pendiente) > 0.01).length;
  const doneCount = list.length - pendCount;

  if (cxcManualFilter === "pendientes") list = list.filter((c) => c.estado !== "cobrada" && Number(c.saldo_pendiente) > 0.01);
  else if (cxcManualFilter === "cobradas") list = list.filter((c) => c.estado === "cobrada" || Number(c.saldo_pendiente) <= 0.01);
  if (q) list = list.filter((c) => normalizeText(`${c.deudor} ${c.concepto} ${c.tipo} ${c.telefono}`).includes(q));

  const pendSum = round2(list.filter((c) => c.estado !== "cobrada" && Number(c.saldo_pendiente) > 0.01).reduce((s, c) => s + (Number(c.saldo_pendiente) || 0), 0));

  return `
    <div class="card" style="padding:0; overflow:hidden; border-color:rgba(217,119,6,0.38);">
      <div class="card-header" style="padding:14px 16px; margin:0; border-bottom:1px solid var(--border-subtle); flex-wrap:wrap; gap:10px;">
        <div>
          <span style="font-size:10.5px; font-weight:800; color:#d97706; text-transform:uppercase; letter-spacing:0.5px;">INDEPENDIENTES DE ÓRDENES</span>
          <h2 class="card-title"><i class="fas fa-hand-holding-usd" style="color:#d97706;"></i> Préstamos y Cuentas por Cobrar Migradas (${list.length})</h2>
        </div>
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          <button type="button" class="pill-tab ${cxcManualFilter === "pendientes" ? "active" : ""}" onclick="cxcManualFilter='pendientes'; renderApp();">Pendientes (${pendCount})</button>
          <button type="button" class="pill-tab ${cxcManualFilter === "cobradas" ? "active" : ""}" onclick="cxcManualFilter='cobradas'; renderApp();">Cobradas (${doneCount})</button>
          <button type="button" class="pill-tab ${cxcManualFilter === "todas" ? "active" : ""}" onclick="cxcManualFilter='todas'; renderApp();">Todas</button>
          <span class="mono" style="font-weight:800; color:#dc2626; margin-left:6px;">${fmtUsd(pendSum)}</span>
        </div>
      </div>
      <div class="table-wrap" style="border:none;"><table class="bc-table">
        <thead><tr><th>Deudor / Tipo</th><th>Concepto / Fecha</th><th>Total</th><th>Cobrado</th><th>Saldo</th><th>Estado</th><th>Acciones</th></tr></thead>
        <tbody>
          ${!list.length ? `<tr><td colspan="7" style="text-align:center; padding:24px; color:var(--text-muted);">No hay préstamos ni cuentas independientes aquí. Pulsa <strong>+ Préstamo / Cuenta por Cobrar</strong> para registrar deudas anteriores o préstamos otorgados.</td></tr>` : list.map((c) => {
            const tInfo = formatManualCxcTypeLabel(c.tipo);
            const isDone = c.estado === "cobrada" || Number(c.saldo_pendiente) <= 0.01;
            return `
              <tr>
                <td>
                  <strong>${escapeHtml(c.deudor)}</strong>
                  <div style="margin-top:3px;"><span class="badge ${tInfo.badge}" style="font-size:9.5px;"><i class="fas ${tInfo.icon}"></i> ${tInfo.label}</span></div>
                </td>
                <td>
                  <div style="font-weight:700;">${escapeHtml(c.concepto)}</div>
                  <div style="font-size:11px; color:var(--text-muted);">${formatShortDate(c.fecha_registro)}${c.telefono ? ` · <i class="fas fa-phone"></i> ${escapeHtml(c.telefono)}` : ""}</div>
                </td>
                <td class="mono">${fmtUsd(c.monto_total)}</td>
                <td class="mono" style="color:#059669;">${fmtUsd(c.monto_abonado)}</td>
                <td class="mono">${isDone ? `<span style="color:#059669; font-weight:800;">$0.00</span>` : `<div style="color:#dc2626; font-weight:800;">${fmtUsd(c.saldo_pendiente)}</div><div style="font-size:10.5px; color:#0284c7;">${fmtBs(c.saldo_pendiente)}</div>`}</td>
                <td><span class="badge ${isDone ? "badge--ok" : "badge--warn"}">${isDone ? "Cobrada" : "Pendiente"}</span></td>
                <td>
                  <div style="display:flex; gap:5px; flex-wrap:nowrap;">
                    ${!isDone ? `<button type="button" class="btn btn--success btn--xs" onclick="openCollectManualReceivableModal('${escapeHtml(c.id_cxc)}')"><i class="fas fa-dollar-sign"></i> Cobrar</button><button type="button" class="btn btn--outline btn--xs" onclick="sendManualReceivableWhatsApp('${escapeHtml(c.id_cxc)}')" title="Recordar por WhatsApp"><i class="fab fa-whatsapp" style="color:#16a34a;"></i></button>` : ""}
                    <button type="button" class="btn btn--outline btn--xs" onclick="openEditManualReceivableModal('${escapeHtml(c.id_cxc)}')" title="Editar"><i class="fas fa-pen"></i></button>
                    <button type="button" class="btn btn--danger btn--xs" onclick="deleteManualReceivable('${escapeHtml(c.id_cxc)}')" title="Eliminar"><i class="fas fa-trash"></i></button>
                  </div>
                </td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table></div>
    </div>
  `;
}

function openNewManualReceivableModal() {
  const accs = getBankAccounts();
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box">
        <div class="modal-header"><h3><i class="fas fa-hand-holding-usd"></i> Nuevo Préstamo / Cuenta por Cobrar</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="cxc-man-form" class="modal-body" onsubmit="saveNewManualReceivable(event)">
          <div class="form-grid">
            <div class="form-field"><label>Deudor / Persona / Cliente *</label><input id="cxc-man-debtor" class="form-input" required placeholder="Ej: María Pérez / Proveedor" /></div>
            <div class="form-field">
              <label>Tipo *</label>
              <select id="cxc-man-type" class="form-select">
                <option value="prestamo">Préstamo Otorgado</option>
                <option value="migracion">Cuenta Vieja Migrada</option>
                <option value="otro">Otro Saldo por Cobrar</option>
              </select>
            </div>
            <div class="form-field"><label>Teléfono / WhatsApp</label><input id="cxc-man-phone" class="form-input" placeholder="0414-5551234" /></div>
            <div class="form-field"><label>Fecha</label><input id="cxc-man-date" type="date" class="form-input mono" value="${getTodayISO()}" /></div>
          </div>
          <div class="form-field"><label>Concepto *</label><input id="cxc-man-concept" class="form-input" required placeholder="Ej: Préstamo personal / Saldo pendiente pedido anterior" /></div>
          <div class="form-field">
            <label style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <span>Monto Total ($ USD) *</span>
              <button type="button" class="btn btn--outline btn--xs bs-calc-toggle-btn" onclick="toggleBsUsdCalc('newcxc')"><i class="fas fa-calculator"></i> Calc. Bs → $</button>
            </label>
            <input id="cxc-man-total" type="number" min="0.01" step="0.01" required class="form-input mono" placeholder="0.00" />
          </div>
          ${renderBsToUsdCalculatorWidget("newcxc", "cxc-man-total", "cxc-man-concept")}
          <label style="display:flex; align-items:flex-start; gap:8px; padding:10px 12px; border-radius:10px; background:var(--bg-subtle); font-size:12.5px; cursor:pointer;">
            <input type="checkbox" id="cxc-man-deduct" onchange="document.getElementById('cxc-man-deduct-box').classList.toggle('hidden', !this.checked)" style="width:16px; height:16px; margin-top:2px;" />
            <span><strong>¿Descontar este dinero de Caja/Banco hoy?</strong><br/><small style="color:var(--text-muted);">Actívalo si estás entregando dinero hoy (ej: préstamo). Déjalo apagado si es una deuda vieja migrada.</small></span>
          </label>
          <div id="cxc-man-deduct-box" class="form-field hidden">
            <label>Cuenta Origen de la Salida</label>
            <select id="cxc-man-acc" class="form-select">${accs.map((a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.nombre)} (${a.moneda})</option>`).join("")}</select>
          </div>
        </form>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="submit" form="cxc-man-form" class="btn btn--berry"><i class="fas fa-save"></i> Guardar</button></div>
      </div>
    </div>
  `);
}

function saveNewManualReceivable(e) {
  e.preventDefault();
  const deudor = String(document.getElementById("cxc-man-debtor")?.value || "").trim();
  const tipo = document.getElementById("cxc-man-type")?.value || "prestamo";
  const telefono = String(document.getElementById("cxc-man-phone")?.value || "").trim();
  const fecha = document.getElementById("cxc-man-date")?.value || getTodayISO();
  const concepto = String(document.getElementById("cxc-man-concept")?.value || "").trim();
  const total = round2(document.getElementById("cxc-man-total")?.value || 0);
  if (!deudor || !concepto || total <= 0) { showToast("Completa deudor, concepto y monto.", "warn"); return; }

  const idCxc = "CXC-" + Date.now();
  const list = getManualReceivables();
  list.unshift({
    id_cxc: idCxc, deudor, tipo, telefono, fecha_registro: fecha, concepto,
    monto_total: total, monto_abonado: 0, saldo_pendiente: total, estado: "activa", historial_abonos: []
  });

  if (document.getElementById("cxc-man-deduct")?.checked) {
    const acc = findBankAccountById(document.getElementById("cxc-man-acc")?.value) || getBankAccounts()[0];
    const rate = getActiveWorkshopRate();
    db.finanzas.unshift({
      id_movimiento: "FIN-" + Date.now(),
      fecha_hora: `${fecha} ${getLocalDateTimeISO().slice(11, 16)}`,
      tipo: "egreso",
      categoria: "Préstamos",
      concepto: `Préstamo otorgado a ${deudor} — ${concepto}`,
      orden_id: idCxc,
      codigo_orden: "",
      monto_usd: total,
      monto_bs: acc.moneda === "VES" ? round2(total * rate) : 0,
      tasa_bcv: rate,
      metodo_pago: suggestMethodForBankAccount(acc.id),
      cuenta_id: acc.id,
      cuenta_nombre: acc.nombre,
      referencia: "Préstamo",
      comprobante_foto: "",
      comprobante_foto_2: "",
      es_transferencia: false,
      es_saldo_inicial: false,
      transfer_group_id: "",
      registrado_por: currentUser ? currentUser.nombre : "Sistema"
    });
  }
  saveDatabase(true, `Nueva CxC manual: ${deudor}`);
  closeModal();
  renderApp();
  showToast(`Cuenta por cobrar registrada para ${deudor}.`, "ok");
}

function openCollectManualReceivableModal(cxcId) {
  const cxc = getManualReceivables().find((c) => c.id_cxc === cxcId);
  if (!cxc) return;
  tempManualCxcPhoto = "";
  const accs = getBankAccounts();
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box">
        <div class="modal-header"><h3><i class="fas fa-hand-holding-dollar"></i> Cobrar / Abonar — ${escapeHtml(cxc.deudor)}</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="collect-cxc-form" class="modal-body" onsubmit="saveManualReceivableCobro(event, '${escapeHtml(cxc.id_cxc)}')">
          <div style="padding:11px 13px; border-radius:11px; background:rgba(245,158,11,0.1); border:1px solid rgba(245,158,11,0.35); font-size:13px;">
            <div><strong>Deudor:</strong> ${escapeHtml(cxc.deudor)}</div>
            <div><strong>Concepto:</strong> ${escapeHtml(cxc.concepto)}</div>
            <div style="margin-top:4px;"><strong>Saldo Pendiente:</strong> <span class="mono" style="font-size:1.15rem; font-weight:800; color:#dc2626;">${fmtUsd(cxc.saldo_pendiente)}</span> <small style="color:#0284c7;">(${fmtBs(cxc.saldo_pendiente)})</small></div>
          </div>
          <div class="form-grid">
            <div class="form-field">
              <label style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <span>Monto Cobrado ($ USD) *</span>
                <button type="button" class="btn btn--outline btn--xs bs-calc-toggle-btn" onclick="toggleBsUsdCalc('cxccol')"><i class="fas fa-calculator"></i> Calc. Bs → $</button>
              </label>
              <input id="collect-cxc-man-amount" type="number" min="0.01" max="${Number(cxc.saldo_pendiente).toFixed(2)}" step="0.01" class="form-input mono" value="${Number(cxc.saldo_pendiente).toFixed(2)}" required />
            </div>
            <div class="form-field">
              <label>Cuenta / Caja Destino *</label>
              <select id="collect-cxc-man-account" class="form-select">${accs.map((a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.nombre)} (${a.moneda})</option>`).join("")}</select>
            </div>
          </div>
          ${renderBsToUsdCalculatorWidget("cxccol", "collect-cxc-man-amount", "collect-cxc-man-ref")}
          <div class="form-field"><label>Referencia / Nota (Opcional)</label><input id="collect-cxc-man-ref" class="form-input" placeholder="Ej: Pago móvil #4821 / Efectivo" /></div>
          <div class="mat-bom-box" style="padding:10px;">
            <div style="font-size:12px; font-weight:800; color:var(--text-brand); margin-bottom:6px;"><i class="fas fa-camera"></i> Comprobante Fotográfico (Opcional)</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <label class="btn btn--plum btn--xs" style="cursor:pointer;"><i class="fas fa-camera"></i> Foto <input type="file" accept="image/*" capture="environment" style="display:none;" onchange="handleManualCxcPhotoUpload(this)" /></label>
              <label class="btn btn--outline btn--xs" style="cursor:pointer;"><i class="fas fa-images"></i> Galería <input type="file" accept="image/*" style="display:none;" onchange="handleManualCxcPhotoUpload(this)" /></label>
            </div>
            <div id="collect-cxc-man-photo-preview" style="margin-top:6px;"></div>
          </div>
        </form>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="submit" form="collect-cxc-form" class="btn btn--success"><i class="fas fa-check-circle"></i> Confirmar Cobro e Ingresar a Caja</button></div>
      </div>
    </div>
  `);
}

async function handleManualCxcPhotoUpload(input) {
  const f = input.files && input.files[0];
  if (!f) return;
  const prev = document.getElementById("collect-cxc-man-photo-preview");
  if (prev) prev.innerHTML = `<span style="font-size:11.5px; color:var(--text-muted);"><i class="fas fa-spinner fa-spin"></i> Subiendo...</span>`;
  try {
    const up = await uploadMediaSmart(await compressImageFile(f), "comprobante", "cxc", "jpg");
    tempManualCxcPhoto = up.url;
    if (prev) prev.innerHTML = `<div style="display:flex; align-items:center; gap:8px;"><img src="${escapeHtml(getCleanDriveImageUrl(up.url))}" style="width:52px; height:52px; object-fit:cover; border-radius:7px;" /><button type="button" class="btn btn--danger btn--xs" onclick="clearManualCxcPhoto()"><i class="fas fa-times"></i></button></div>`;
    showToast("Comprobante cargado.", "ok");
  } catch (e) { if (prev) prev.innerHTML = ""; }
}

function clearManualCxcPhoto() {
  tempManualCxcPhoto = "";
  const prev = document.getElementById("collect-cxc-man-photo-preview");
  if (prev) prev.innerHTML = "";
}

function saveManualReceivableCobro(e, cxcId) {
  e.preventDefault();
  const cxc = getManualReceivables().find((c) => c.id_cxc === cxcId);
  if (!cxc) return;
  const rawAmt = round2(document.getElementById("collect-cxc-man-amount")?.value || 0);
  if (rawAmt <= 0) { showToast("Ingresa un monto válido.", "warn"); return; }
  const amount = Math.min(round2(cxc.saldo_pendiente) || rawAmt, rawAmt);
  const acc = findBankAccountById(document.getElementById("collect-cxc-man-account")?.value) || getBankAccounts()[0];
  const ref = String(document.getElementById("collect-cxc-man-ref")?.value || "").trim();
  const rate = getActiveWorkshopRate();
  const photoUrl = tempManualCxcPhoto && tempManualCxcPhoto.startsWith("http") ? tempManualCxcPhoto : "";

  cxc.monto_abonado = round2((Number(cxc.monto_abonado) || 0) + amount);
  cxc.saldo_pendiente = Math.max(0, round2((Number(cxc.saldo_pendiente) || 0) - amount));
  if (cxc.saldo_pendiente <= 0.01) { cxc.saldo_pendiente = 0; cxc.estado = "cobrada"; }
  if (!Array.isArray(cxc.historial_abonos)) cxc.historial_abonos = [];
  cxc.historial_abonos.push({ fecha: getTodayISO(), monto: amount, cuenta: acc.nombre, referencia: ref, comprobante_foto: photoUrl, registrado_por: currentUser ? currentUser.nombre : "Sistema" });

  db.finanzas.unshift({
    id_movimiento: "FIN-" + Date.now(),
    fecha_hora: getLocalDateTimeISO(),
    tipo: "ingreso",
    categoria: cxc.tipo === "prestamo" ? "Cobro de Préstamo / CxC" : "Cobro de Cuenta Migrada",
    concepto: `Cobro a ${cxc.deudor} — ${cxc.concepto}`,
    orden_id: cxc.id_cxc,
    codigo_orden: "",
    monto_usd: amount,
    monto_bs: acc.moneda === "VES" ? round2(amount * rate) : 0,
    tasa_bcv: rate,
    metodo_pago: suggestMethodForBankAccount(acc.id),
    cuenta_id: acc.id,
    cuenta_nombre: acc.nombre,
    referencia: ref || "Cobro CxC",
    comprobante_foto: tempManualCxcPhoto || "",
    comprobante_foto_2: "",
    es_transferencia: false,
    es_saldo_inicial: false,
    transfer_group_id: "",
    registrado_por: currentUser ? currentUser.nombre : "Sistema"
  });

  tempManualCxcPhoto = "";
  saveDatabase(true, `Cobro CxC manual: ${cxc.deudor}`);
  closeModal();
  renderApp();
  showToast(`Cobro de ${fmtUsd(amount)} ingresado a ${acc.nombre}.`, "ok");
}

function openEditManualReceivableModal(cxcId) {
  const cxc = getManualReceivables().find((c) => c.id_cxc === cxcId);
  if (!cxc) return;
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--sm">
        <div class="modal-header"><h3><i class="fas fa-pen-to-square"></i> Editar Cuenta por Cobrar</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="edit-cxc-form" class="modal-body" onsubmit="saveEditedManualReceivable(event, '${escapeHtml(cxc.id_cxc)}')">
          <div class="form-grid">
            <div class="form-field"><label>Deudor *</label><input id="edit-cxc-debtor" class="form-input" value="${escapeHtml(cxc.deudor)}" required /></div>
            <div class="form-field"><label>Tipo</label><select id="edit-cxc-type" class="form-select"><option value="prestamo" ${cxc.tipo === "prestamo" ? "selected" : ""}>Préstamo Otorgado</option><option value="migracion" ${cxc.tipo === "migracion" ? "selected" : ""}>Cuenta Vieja Migrada</option><option value="otro" ${cxc.tipo === "otro" ? "selected" : ""}>Otro Saldo</option></select></div>
            <div class="form-field"><label>Teléfono</label><input id="edit-cxc-phone" class="form-input" value="${escapeHtml(cxc.telefono || "")}" /></div>
            <div class="form-field"><label>Fecha</label><input id="edit-cxc-date" type="date" class="form-input mono" value="${escapeHtml(cxc.fecha_registro || getTodayISO())}" /></div>
          </div>
          <div class="form-field"><label>Concepto *</label><input id="edit-cxc-concept" class="form-input" value="${escapeHtml(cxc.concepto)}" required /></div>
          <div class="form-grid">
            <div class="form-field"><label>Monto Total ($) *</label><input id="edit-cxc-total" type="number" step="0.01" min="0.01" class="form-input mono" value="${Number(cxc.monto_total || 0).toFixed(2)}" required /></div>
            <div class="form-field"><label>Cobrado ($)</label><input id="edit-cxc-paid" type="number" step="0.01" min="0" class="form-input mono" value="${Number(cxc.monto_abonado || 0).toFixed(2)}" /></div>
          </div>
        </form>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="submit" form="edit-cxc-form" class="btn btn--berry"><i class="fas fa-save"></i> Guardar</button></div>
      </div>
    </div>
  `);
}

function saveEditedManualReceivable(e, cxcId) {
  e.preventDefault();
  const cxc = getManualReceivables().find((c) => c.id_cxc === cxcId);
  if (!cxc) return;
  const total = round2(document.getElementById("edit-cxc-total")?.value || 0);
  const paid = Math.max(0, round2(document.getElementById("edit-cxc-paid")?.value || 0));
  cxc.deudor = String(document.getElementById("edit-cxc-debtor")?.value || "").trim() || cxc.deudor;
  cxc.tipo = document.getElementById("edit-cxc-type")?.value || cxc.tipo;
  cxc.telefono = String(document.getElementById("edit-cxc-phone")?.value || "").trim();
  cxc.fecha_registro = document.getElementById("edit-cxc-date")?.value || cxc.fecha_registro;
  cxc.concepto = String(document.getElementById("edit-cxc-concept")?.value || "").trim() || cxc.concepto;
  cxc.monto_total = total;
  cxc.monto_abonado = paid;
  cxc.saldo_pendiente = Math.max(0, round2(total - paid));
  cxc.estado = cxc.saldo_pendiente <= 0.01 ? "cobrada" : "activa";
  saveDatabase(true, `Editar CxC manual: ${cxc.deudor}`);
  closeModal();
  renderApp();
  showToast("Cuenta por cobrar actualizada.", "ok");
}

function deleteManualReceivable(cxcId) {
  const list = getManualReceivables();
  const cxc = list.find((c) => c.id_cxc === cxcId);
  if (!cxc) return;
  const linkedMovs = (db.finanzas || []).filter((m) => m.orden_id === cxcId);
  Swal.fire({
    icon: "warning",
    title: `¿Eliminar cuenta por cobrar de "${cxc.deudor}"?`,
    text: `${cxc.concepto} (${fmtUsd(cxc.monto_total)}).${linkedMovs.length ? ` También se quitarán ${linkedMovs.length} movimiento(s) asociados.` : ""} Quedará respaldada en Papelera.`,
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonText: "Cancelar",
    confirmButtonText: "Sí, eliminar"
  }).then((res) => {
    if (!res.isConfirmed) return;
    archiveToRecycleBin("cuenta_por_cobrar_manual", cxc.id_cxc, `${cxc.deudor} — ${cxc.concepto}`, { cxc, linkedMovs }, "Eliminación de CxC manual");
    db.config.cuentas_por_cobrar_manuales = list.filter((c) => c.id_cxc !== cxcId);
    if (linkedMovs.length) {
      linkedMovs.forEach((lm) => recordExplicitDelete("finanzas", lm.id_movimiento));
      db.finanzas = db.finanzas.filter((m) => m.orden_id !== cxcId);
    }
    saveDatabase(true, `Eliminar CxC manual: ${cxc.deudor}`);
    renderApp();
    showToast("Cuenta por cobrar eliminada (recuperable en Papelera).", "ok");
  });
}

function sendManualReceivableWhatsApp(cxcId) {
  const cxc = getManualReceivables().find((c) => c.id_cxc === cxcId);
  if (!cxc) return;
  const msg = `✨ Hola *${cxc.deudor}*, te escribimos de *Bauhaus Craft* 💜. Recordatorio amable de saldo pendiente por "${cxc.concepto}": *${fmtUsd(cxc.saldo_pendiente)}* (${fmtBs(cxc.saldo_pendiente)}). ¡Quedamos atentas!`;
  const phone = normalizePhoneWithCode(cxc.telefono || "");
  window.open(phone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
}

/* --- CUENTAS POR PAGAR (PROVEEDORES / PRÉSTAMOS — ACTIVA / PAGADA / BUSCADOR / FOTOS SOPORTE) --- */
function renderCuentasPorPagarTab() {
  const allList = (db.cuentas_por_pagar || []).slice();
  const activas = allList.filter((c) => Number(c.saldo_pendiente) > 0.01);
  const pagadas = allList.filter((c) => Number(c.saldo_pendiente) <= 0.01);
  const sumPend = round2(activas.reduce((s, c) => s + (Number(c.saldo_pendiente) || 0), 0));
  const sumPaid = round2(allList.reduce((s, c) => s + (Number(c.monto_abonado) || 0), 0));

  let list = cxpSubFilter === "activas" ? activas : cxpSubFilter === "pagadas" ? pagadas : allList;
  const q = normalizeText(cxpSearchQuery || globalSearchQuery || "");
  if (q) list = list.filter((c) => normalizeText(`${c.proveedor} ${c.concepto} ${c.estado}`).includes(q));

  return `
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:12px; margin-bottom:14px;">
      <div class="card" style="padding:12px 16px;"><small style="color:var(--text-muted); font-weight:700;">DEUDA ACTIVA POR PAGAR</small><div class="mono" style="font-size:1.3rem; font-weight:800; color:#dc2626;">${fmtUsd(sumPend)}</div><div style="font-size:11px; color:var(--text-muted);">${fmtBs(sumPend)} · ${activas.length} activa(s)</div></div>
      <div class="card" style="padding:12px 16px;"><small style="color:var(--text-muted); font-weight:700;">TOTAL ABONADO HISTÓRICO</small><div class="mono" style="font-size:1.3rem; font-weight:800; color:#059669;">${fmtUsd(sumPaid)}</div><div style="font-size:11px; color:var(--text-muted);">${pagadas.length} saldada(s)</div></div>
    </div>

    <div class="card" style="padding:0; overflow:hidden;">
      <div class="card-header" style="padding:14px 16px; margin:0; border-bottom:1px solid var(--border-subtle); flex-wrap:wrap; gap:10px;">
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          <button type="button" class="pill-tab ${cxpSubFilter === "activas" ? "active" : ""}" onclick="cxpSubFilter='activas'; renderApp();">Activas (${activas.length})</button>
          <button type="button" class="pill-tab ${cxpSubFilter === "pagadas" ? "active" : ""}" onclick="cxpSubFilter='pagadas'; renderApp();">Pagadas (${pagadas.length})</button>
          <button type="button" class="pill-tab ${cxpSubFilter === "todas" ? "active" : ""}" onclick="cxpSubFilter='todas'; renderApp();">Todas (${allList.length})</button>
        </div>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; flex:1; justify-content:flex-end;">
          <div class="inv-search-box" style="max-width:280px; margin-left:0;">
            <i class="fas fa-search search-icon"></i>
            <input type="search" id="cxp-search-input" class="inv-search-input" placeholder="Buscar proveedor o concepto..." value="${escapeHtml(cxpSearchQuery)}" oninput="onCxpSearchInput(this.value)" />
            <button type="button" id="cxp-search-clear" class="inv-search-clear ${cxpSearchQuery.trim() ? "" : "hidden"}" onclick="clearCxpSearch()"><i class="fas fa-times-circle"></i></button>
          </div>
          <button type="button" class="btn btn--berry btn--sm" onclick="openNewCxpModal()"><i class="fas fa-plus"></i> Nueva Cuenta por Pagar</button>
        </div>
      </div>

      ${!list.length ? `<p style="text-align:center; padding:26px; color:var(--text-muted); font-size:13px;">No hay cuentas por pagar en esta vista.</p>` : `
        <div class="table-wrap" style="border:none;"><table class="bc-table">
          <thead><tr><th>Proveedor / Acreedor</th><th>Concepto</th><th>Total</th><th>Abonado</th><th>Saldo</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>
            ${list.map((c) => {
              const isPaid = Number(c.saldo_pendiente) <= 0.01;
              const abonosCount = Array.isArray(c.abonos) ? c.abonos.length : 0;
              return `
                <tr>
                  <td><strong>${escapeHtml(c.proveedor)}</strong><div style="font-size:11px; color:var(--text-muted);">Vence: ${formatShortDate(c.fecha_vencimiento)}</div></td>
                  <td>${escapeHtml(c.concepto)}${abonosCount ? `<div style="font-size:11px; color:var(--text-accent);">${abonosCount} abono(s) registrado(s)</div>` : ""}</td>
                  <td class="mono">${fmtUsd(c.monto_total)}</td>
                  <td class="mono" style="color:#059669;">${fmtUsd(c.monto_abonado)}</td>
                  <td class="mono">${isPaid ? `<span style="color:#059669; font-weight:800;">$0.00</span>` : `<div style="color:#dc2626; font-weight:800;">${fmtUsd(c.saldo_pendiente)}</div><div style="font-size:10.5px; color:#0284c7;">${fmtBs(c.saldo_pendiente)}</div>`}</td>
                  <td><span class="badge ${isPaid ? "badge--ok" : "badge--warn"}">${isPaid ? "Pagada" : "Pendiente"}</span></td>
                  <td>
                    <div style="display:flex; gap:5px; flex-wrap:nowrap;">
                      ${!isPaid ? `<button type="button" class="btn btn--success btn--xs" onclick="openPayCxpModal('${escapeHtml(c.id_cxp)}')"><i class="fas fa-dollar-sign"></i> Abonar</button>` : ""}
                      ${abonosCount ? `<button type="button" class="btn btn--outline btn--xs" onclick="openCxpHistoryModal('${escapeHtml(c.id_cxp)}')" title="Ver historial y comprobantes"><i class="fas fa-receipt"></i></button>` : ""}
                      <button type="button" class="btn btn--danger btn--xs" onclick="deleteCxp('${escapeHtml(c.id_cxp)}')" title="Eliminar"><i class="fas fa-trash"></i></button>
                    </div>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table></div>
      `}
    </div>
  `;
}

function onCxpSearchInput(val) {
  cxpSearchQuery = String(val || "");
  renderApp();
  const inp = document.getElementById("cxp-search-input");
  if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
}

function clearCxpSearch() {
  cxpSearchQuery = "";
  renderApp();
}

function openNewCxpModal() {
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box">
        <div class="modal-header"><h3><i class="fas fa-file-invoice-dollar"></i> Nueva Cuenta por Pagar / Préstamo</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="cxp-form" class="modal-body" onsubmit="saveNewCxp(event)">
          <div class="form-field"><label>Proveedor / Acreedor *</label><input id="cxp-prov" class="form-input" required placeholder="Ej: Maderas del Zulia / Importadora Vinil / Préstamo" /></div>
          <div class="form-field"><label>Concepto *</label><input id="cxp-conc" class="form-input" required placeholder="Ej: Factura 5 láminas MDF + viniles" /></div>
          <div class="form-grid">
            <div class="form-field">
              <label style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <span>Monto Total ($ USD) *</span>
                <button type="button" class="btn btn--outline btn--xs bs-calc-toggle-btn" onclick="toggleBsUsdCalc('newcxp')"><i class="fas fa-calculator"></i> Calc. Bs → $</button>
              </label>
              <input id="cxp-tot" type="number" min="0.01" step="0.01" required class="form-input mono" />
            </div>
            <div class="form-field"><label>Fecha Vencimiento</label><input id="cxp-vence" type="date" class="form-input mono" value="${getTodayISO()}" /></div>
          </div>
          ${renderBsToUsdCalculatorWidget("newcxp", "cxp-tot", "cxp-conc")}
        </form>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="submit" form="cxp-form" class="btn btn--berry"><i class="fas fa-save"></i> Guardar</button></div>
      </div>
    </div>
  `);
}

function saveNewCxp(e) {
  e.preventDefault();
  if (!Array.isArray(db.cuentas_por_pagar)) db.cuentas_por_pagar = [];
  const tot = round2(document.getElementById("cxp-tot")?.value || 0);
  if (tot <= 0) { showToast("Monto inválido.", "warn"); return; }
  db.cuentas_por_pagar.unshift({
    id_cxp: "CXP-" + Date.now(),
    proveedor: String(document.getElementById("cxp-prov")?.value || "").trim(),
    concepto: String(document.getElementById("cxp-conc")?.value || "").trim(),
    monto_total: tot,
    monto_abonado: 0,
    saldo_pendiente: tot,
    estado: "pendiente",
    fecha_registro: getTodayISO(),
    fecha_vencimiento: document.getElementById("cxp-vence")?.value || getTodayISO(),
    abonos: []
  });
  saveDatabase(true, "Nueva CxP");
  closeModal();
  renderApp();
  showToast("Cuenta por pagar registrada.", "ok");
}

function openPayCxpModal(cxpId) {
  const c = (db.cuentas_por_pagar || []).find((x) => x.id_cxp === cxpId);
  if (!c) return;
  const accs = getBankAccounts();
  tempPayCxpPhoto = "";
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box">
        <div class="modal-header"><h3><i class="fas fa-hand-holding-dollar"></i> Abonar a Deuda — ${escapeHtml(c.proveedor)}</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="pay-cxp-form" class="modal-body" onsubmit="savePayCxpAbono(event, '${escapeHtml(c.id_cxp)}')">
          <div style="padding:11px 13px; border-radius:11px; background:rgba(220,38,38,0.08); border:1px solid rgba(220,38,38,0.28); font-size:13px;">
            <div><strong>Proveedor / Acreedor:</strong> ${escapeHtml(c.proveedor)}</div>
            <div><strong>Concepto:</strong> ${escapeHtml(c.concepto)}</div>
            <div style="margin-top:4px;"><strong>Saldo Pendiente:</strong> <span class="mono" style="font-size:1.15rem; font-weight:800; color:#dc2626;">${fmtUsd(c.saldo_pendiente)}</span> <small style="color:#0284c7;">(${fmtBs(c.saldo_pendiente)})</small></div>
          </div>

          <div class="form-grid">
            <div class="form-field">
              <label style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <span>Monto a Abonar ($ USD) *</span>
                <button type="button" class="btn btn--outline btn--xs bs-calc-toggle-btn" onclick="toggleBsUsdCalc('paycxp')"><i class="fas fa-calculator"></i> Calc. Bs → $</button>
              </label>
              <input id="pay-cxp-amount" type="number" min="0.01" max="${Number(c.saldo_pendiente).toFixed(2)}" step="0.01" required class="form-input mono" value="${Number(c.saldo_pendiente).toFixed(2)}" />
            </div>
            <div class="form-field">
              <label>Cuenta / Caja Origen *</label>
              <select id="pay-cxp-account" class="form-select">${accs.map((a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.nombre)} (${a.moneda})</option>`).join("")}</select>
            </div>
          </div>

          ${renderBsToUsdCalculatorWidget("paycxp", "pay-cxp-amount", "pay-cxp-ref")}

          <div class="form-field"><label>Referencia / N° Recibo (Opcional)</label><input id="pay-cxp-ref" class="form-input" placeholder="Ej: Pago Móvil #9332 / Recibo #204" /></div>

          <div class="mat-bom-box" style="padding:10px;">
            <div style="font-size:12px; font-weight:800; color:var(--text-brand); margin-bottom:6px;"><i class="fas fa-camera"></i> Comprobante Fotográfico del Pago (Opcional)</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <label class="btn btn--plum btn--xs" style="cursor:pointer;"><i class="fas fa-camera"></i> Tomar Foto <input type="file" accept="image/*" capture="environment" style="display:none;" onchange="handlePayCxpPhotoUpload(this)" /></label>
              <label class="btn btn--outline btn--xs" style="cursor:pointer;"><i class="fas fa-images"></i> Galería / Capture <input type="file" accept="image/*" style="display:none;" onchange="handlePayCxpPhotoUpload(this)" /></label>
            </div>
            <div id="pay-cxp-photo-preview" style="margin-top:6px;"></div>
          </div>
        </form>
        <div class="modal-footer">
          <button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button>
          <button type="submit" form="pay-cxp-form" class="btn btn--success"><i class="fas fa-check-circle"></i> Confirmar Abono y Registrar Egreso</button>
        </div>
      </div>
    </div>
  `);
}
const payCxpModal = openPayCxpModal;

async function handlePayCxpPhotoUpload(input) {
  const f = input.files && input.files[0];
  if (!f) return;
  const prev = document.getElementById("pay-cxp-photo-preview");
  if (prev) prev.innerHTML = `<span style="font-size:11.5px; color:var(--text-muted);"><i class="fas fa-spinner fa-spin"></i> Subiendo...</span>`;
  try {
    const up = await uploadMediaSmart(await compressImageFile(f), "comprobante", "cxp", "jpg");
    tempPayCxpPhoto = up.url;
    if (prev) prev.innerHTML = `<div style="display:flex; align-items:center; gap:8px;"><img src="${escapeHtml(getCleanDriveImageUrl(up.url))}" style="width:52px; height:52px; object-fit:cover; border-radius:7px;" /><button type="button" class="btn btn--danger btn--xs" onclick="clearPayCxpPhoto()"><i class="fas fa-times"></i></button></div>`;
    showToast("Comprobante cargado.", "ok");
  } catch (e) { if (prev) prev.innerHTML = ""; }
}

function clearPayCxpPhoto() {
  tempPayCxpPhoto = "";
  const prev = document.getElementById("pay-cxp-photo-preview");
  if (prev) prev.innerHTML = "";
}

function savePayCxpAbono(e, cxpId) {
  e.preventDefault();
  const c = (db.cuentas_por_pagar || []).find((x) => x.id_cxp === cxpId);
  if (!c) return;
  const amt = round2(document.getElementById("pay-cxp-amount")?.value || 0);
  if (amt <= 0) { showToast("Monto inválido.", "warn"); return; }
  const acc = findBankAccountById(document.getElementById("pay-cxp-account")?.value) || getBankAccounts()[0];
  const ref = String(document.getElementById("pay-cxp-ref")?.value || "").trim();
  const rate = getActiveWorkshopRate();

  c.monto_abonado = round2((Number(c.monto_abonado) || 0) + amt);
  c.saldo_pendiente = Math.max(0, round2(c.monto_total - c.monto_abonado));
  c.estado = c.saldo_pendiente <= 0.01 ? "pagada" : "parcial";
  if (!Array.isArray(c.abonos)) c.abonos = [];
  c.abonos.push({ fecha: getTodayISO(), monto: amt, cuenta: acc.nombre, referencia: ref, comprobante_foto: tempPayCxpPhoto || "", registrado_por: currentUser ? currentUser.nombre : "Sistema" });

  db.finanzas.unshift({
    id_movimiento: "FIN-" + Date.now(),
    fecha_hora: getLocalDateTimeISO(),
    tipo: "egreso",
    categoria: "Pago a Proveedor / CxP",
    concepto: `Abono CxP — ${c.proveedor} (${c.concepto})`,
    orden_id: c.id_cxp,
    codigo_orden: "",
    monto_usd: amt,
    monto_bs: acc.moneda === "VES" ? round2(amt * rate) : 0,
    tasa_bcv: rate,
    metodo_pago: suggestMethodForBankAccount(acc.id),
    cuenta_id: acc.id,
    cuenta_nombre: acc.nombre,
    referencia: ref || "Pago Proveedor",
    comprobante_foto: tempPayCxpPhoto || "",
    comprobante_foto_2: "",
    es_transferencia: false,
    es_saldo_inicial: false,
    transfer_group_id: "",
    registrado_por: currentUser ? currentUser.nombre : "Sistema"
  });
  tempPayCxpPhoto = "";
  saveDatabase(true, `Pago CxP ${c.proveedor}`);
  closeModal();
  renderApp();
  showToast(`Abono de ${fmtUsd(amt)} asentado en Libro Diario.`, "ok");
}

function openCxpHistoryModal(cxpId) {
  const c = (db.cuentas_por_pagar || []).find((x) => x.id_cxp === cxpId);
  if (!c) return;
  const abonos = Array.isArray(c.abonos) ? c.abonos : [];
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--sm">
        <div class="modal-header"><h3><i class="fas fa-receipt"></i> Historial de Abonos — ${escapeHtml(c.proveedor)}</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <div class="modal-body">
          <div style="font-size:12.5px; color:var(--text-muted);">${escapeHtml(c.concepto)} · Total ${fmtUsd(c.monto_total)} · Saldo <strong>${fmtUsd(c.saldo_pendiente)}</strong></div>
          ${!abonos.length ? `<p style="text-align:center; padding:18px; color:var(--text-muted);">Sin abonos registrados.</p>` : abonos.map((ab) => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:9px 11px; border-radius:10px; background:var(--bg-subtle); gap:8px;">
              <div>
                <div class="mono" style="font-weight:800; color:#059669;">${fmtUsd(ab.monto)}</div>
                <div style="font-size:11px; color:var(--text-muted);">${formatShortDate(ab.fecha)} · ${escapeHtml(ab.cuenta || "")}${ab.referencia ? ` · Ref: ${escapeHtml(ab.referencia)}` : ""}</div>
              </div>
              ${ab.comprobante_foto ? `<button type="button" class="btn btn--outline btn--xs" onclick="openLightbox('${escapeHtml(getCleanDriveImageUrl(ab.comprobante_foto))}', 'Comprobante Abono')"><i class="fas fa-camera"></i></button>` : ""}
            </div>
          `).join("")}
        </div>
        <div class="modal-footer"><button type="button" class="btn btn--plum" onclick="closeModal()">Cerrar</button></div>
      </div>
    </div>
  `);
  if (isCloudflareBackendUrl()) refreshCloudStorageInfoPanel();
}

function deleteCxp(cxpId) {
  const c = (db.cuentas_por_pagar || []).find((x) => x.id_cxp === cxpId);
  if (!c) return;
  const linkedMovs = (db.finanzas || []).filter((m) => m.orden_id === cxpId);
  Swal.fire({
    icon: "warning",
    title: `¿Eliminar deuda "${c.proveedor}"?`,
    text: `${c.concepto} (${fmtUsd(c.monto_total)}).${linkedMovs.length ? ` También se eliminarán ${linkedMovs.length} egreso(s) asociados en el Libro Diario.` : ""} Quedará respaldada en Papelera.`,
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonText: "Cancelar",
    confirmButtonText: "Sí, eliminar"
  }).then((res) => {
    if (!res.isConfirmed) return;
    archiveToRecycleBin("cxp", c.id_cxp, `${c.proveedor}: ${c.concepto}`, { cxp: c, linkedMovs }, "Eliminación de CxP");
    recordExplicitDelete("cuentas_por_pagar", c.id_cxp);
    db.cuentas_por_pagar = db.cuentas_por_pagar.filter((x) => x.id_cxp !== cxpId);
    if (linkedMovs.length) {
      linkedMovs.forEach((lm) => recordExplicitDelete("finanzas", lm.id_movimiento));
      db.finanzas = db.finanzas.filter((m) => m.orden_id !== cxpId);
    }
    saveDatabase(true, `Eliminar CxP ${c.proveedor}`);
    renderApp();
    showToast("Deuda eliminada (recuperable en Papelera).", "ok");
  });
}

/* --- INFORMES EJECUTIVOS POR CATEGORÍA + FONDO CONSUMIBLES + RENTABILIDAD POR ORDEN --- */
function renderProfitabilityReport() {
  const movs = (db.finanzas || []).filter((m) => matchesGlobalDateRange(m.fecha_hora) && !isNonOperatingMovement(m));
  const ingOp = round2(movs.filter((m) => m.tipo === "ingreso").reduce((s, m) => s + (Number(m.monto_usd) || 0), 0));
  const egrOp = round2(movs.filter((m) => m.tipo === "egreso").reduce((s, m) => s + (Number(m.monto_usd) || 0), 0));
  const netOp = round2(ingOp - egrOp);
  const consStats = getConsumablesReserveStats();

  const groupByCat = (tipo) => {
    const map = {};
    movs.filter((m) => m.tipo === tipo).forEach((m) => {
      const k = m.categoria || "General";
      map[k] = round2((map[k] || 0) + (Number(m.monto_usd) || 0));
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  };
  const ingCats = groupByCat("ingreso");
  const egrCats = groupByCat("egreso");

  const ords = getDateFilteredOrders().filter((o) => o.estado !== "anulado");
  const totVenta = round2(ords.reduce((s, o) => s + Number(o.precio_venta || 0), 0));
  const totMat = round2(ords.reduce((s, o) => s + Number(o.costo_materiales || 0), 0));
  const totFondo = round2(ords.reduce((s, o) => s + Number(o.fondo_consumibles || 0), 0));
  const totUtil = round2(totVenta - totMat - totFondo);
  const avgM = totVenta > 0 ? Math.round((totUtil / totVenta) * 100) : 0;

  return `
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(185px,1fr)); gap:12px; margin-bottom:14px;">
      <div class="card" style="padding:12px 16px;"><small style="color:var(--text-muted); font-weight:700;">INGRESOS OPERATIVOS</small><div class="mono" style="font-size:1.25rem; font-weight:800; color:#059669;">+${fmtUsd(ingOp)}</div><div style="font-size:11px; color:var(--text-muted);">${fmtBs(ingOp)}</div></div>
      <div class="card" style="padding:12px 16px;"><small style="color:var(--text-muted); font-weight:700;">EGRESOS OPERATIVOS</small><div class="mono" style="font-size:1.25rem; font-weight:800; color:#dc2626;">-${fmtUsd(egrOp)}</div><div style="font-size:11px; color:var(--text-muted);">${fmtBs(egrOp)}</div></div>
      <div class="card" style="padding:12px 16px;"><small style="color:var(--text-muted); font-weight:700;">BALANCE OPERATIVO NETO</small><div class="mono" style="font-size:1.25rem; font-weight:800; color:${netOp >= 0 ? "var(--text-brand)" : "#dc2626"};">${netOp >= 0 ? "+" : "-"}${fmtUsd(Math.abs(netOp))}</div><div style="font-size:11px; color:var(--text-muted);">${fmtBs(Math.abs(netOp))}</div></div>
      <div class="card" style="padding:12px 16px; cursor:pointer;" onclick="openConsumablesReservePercentModal()"><small style="color:var(--text-muted); font-weight:700;">% INSUMOS Y DESGASTE (${consStats.pct}% s/ Mat.)</small><div class="mono" style="font-size:1.25rem; font-weight:800; color:#0284c7;">${fmtUsd(consStats.available)}</div><div style="font-size:11px; color:var(--text-muted);">Apart. ${fmtUsd(consStats.accrued)} · Gast. ${fmtUsd(consStats.spent)} · clic p/ editar</div></div>
    </div>

    <div class="form-grid" style="margin-bottom:16px;">
      <div class="card" style="padding:14px 16px;">
        <h3 style="font-size:14px; font-weight:800; color:#059669; margin-bottom:10px;"><i class="fas fa-arrow-trend-up"></i> Ingresos Operativos por Categoría</h3>
        ${!ingCats.length ? `<div style="font-size:12.5px; color:var(--text-muted);">Sin ingresos operativos en este rango.</div>` : ingCats.map(([cat, val]) => {
          const pct = ingOp > 0 ? Math.round((val / ingOp) * 100) : 0;
          return `<div style="margin-bottom:8px;"><div style="display:flex; justify-content:space-between; font-size:12.5px; margin-bottom:3px;"><span>${escapeHtml(cat)}</span><span class="mono"><strong>${fmtUsd(val)}</strong> (${pct}%)</span></div><div class="cat-bar-track"><div class="cat-bar-fill cat-bar-fill--ok" style="width:${pct}%;"></div></div></div>`;
        }).join("")}
      </div>
      <div class="card" style="padding:14px 16px;">
        <h3 style="font-size:14px; font-weight:800; color:#dc2626; margin-bottom:10px;"><i class="fas fa-arrow-trend-down"></i> Egresos Operativos por Categoría</h3>
        ${!egrCats.length ? `<div style="font-size:12.5px; color:var(--text-muted);">Sin egresos operativos en este rango.</div>` : egrCats.map(([cat, val]) => {
          const pct = egrOp > 0 ? Math.round((val / egrOp) * 100) : 0;
          return `<div style="margin-bottom:8px;"><div style="display:flex; justify-content:space-between; font-size:12.5px; margin-bottom:3px;"><span>${escapeHtml(cat)}</span><span class="mono"><strong>${fmtUsd(val)}</strong> (${pct}%)</span></div><div class="cat-bar-track"><div class="cat-bar-fill cat-bar-fill--danger" style="width:${pct}%;"></div></div></div>`;
        }).join("")}
      </div>
    </div>

    <div class="card" style="padding:0; overflow:hidden;">
      <div class="card-header" style="padding:14px 16px; margin:0; border-bottom:1px solid var(--border-subtle); flex-wrap:wrap; gap:8px;">
        <h2 class="card-title"><i class="fas fa-chart-line"></i> Rentabilidad por Orden (${ords.length})</h2>
        <div class="mono" style="font-size:12px; display:flex; gap:12px; flex-wrap:wrap;">
          <span>Ventas: <strong>${fmtUsd(totVenta)}</strong></span>
          <span style="color:#d97706;">Mat. Directos: <strong>${fmtUsd(totMat)}</strong></span>
          <span style="color:#0284c7;">Insumos y Desgaste: <strong>−${fmtUsd(totFondo)}</strong></span>
          <span style="color:#059669;">Utilidad Neta: <strong>${fmtUsd(totUtil)} (${avgM}%)</strong></span>
        </div>
      </div>
      <div class="table-wrap" style="border:none;"><table class="bc-table">
        <thead><tr><th>#</th><th>Trabajo</th><th>Tiempo</th><th>Venta</th><th>Mat. Directos</th><th>Insumos y Desgaste</th><th>Utilidad Neta</th><th>Margen</th></tr></thead>
        <tbody>
          ${!ords.length ? `<tr><td colspan="8" style="text-align:center; padding:22px; color:var(--text-muted);">Sin órdenes en este rango.</td></tr>` : ords.map((o) => {
            const m = o.precio_venta > 0 ? Math.round((o.utilidad_estimada / o.precio_venta) * 100) : 0;
            const oPct = getOrderConsumablesPct(o);
            const oFund = Number(o.fondo_consumibles || 0);
            const oTag = o.consumibles_modo === "monto" ? "Fijo" : `${oPct}%`;
            return `<tr><td>${renderOrderCodeLinkHtml(o.id_orden, o.codigo_orden)}</td><td><strong>${escapeHtml(o.titulo_trabajo)}</strong></td><td class="mono">${formatTimerClock(o)}</td><td class="mono">${fmtUsd(o.precio_venta)}</td><td class="mono" style="color:#d97706;">${fmtUsd(o.costo_materiales)}</td><td class="mono" style="color:#0284c7;">−${fmtUsd(oFund)} <small style="color:var(--text-muted);">(${oTag})</small></td><td class="mono" style="color:#059669; font-weight:800;">${fmtUsd(o.utilidad_estimada)}</td><td><span class="badge ${m >= 50 ? "badge--ok" : "badge--warn"}">${m}%</span></td></tr>`;
          }).join("")}
        </tbody>
      </table></div>
    </div>
  `;
}

/* ============================================================================
   13. CLIENTES SIMPLIFICADOS (NOMBRE, TELÉFONO +58, DIRECCIÓN) + EQUIPO
   ============================================================================ */
function renderClientsScreen() {
  const q = normalizeText(globalSearchQuery);
  const list = db.clientes.slice().sort((a, b) => String(a.nombre || "").localeCompare(String(b.nombre || ""), "es"))
    .filter((c) => !q || normalizeText(`${c.nombre} ${c.telefono} ${c.direccion}`).includes(q));
  return `
    <div class="page-header">
      <div><h1 class="page-title"><i class="fas fa-address-book"></i> Directorio de Clientes (A–Z)</h1><p class="page-subtitle">Nombre, teléfono WhatsApp (+58), dirección opcional e historial</p></div>
      <div class="page-actions"><button type="button" class="btn btn--berry" onclick="openClientModal()"><i class="fas fa-user-plus"></i> Nuevo Cliente</button></div>
    </div>
    <div class="card" style="padding:0; overflow:hidden;"><div class="table-wrap" style="border:none;"><table class="bc-table">
      <thead><tr><th>Cliente</th><th>Teléfono / WhatsApp</th><th>Dirección</th><th>Pedidos</th><th>Saldo</th><th>Acciones</th></tr></thead>
      <tbody>
        ${!list.length ? `<tr><td colspan="6" style="text-align:center; padding:26px; color:var(--text-muted);">Sin clientes registrados.</td></tr>` : list.map((c) => {
          const ords = db.ordenes.filter((o) => o.estado !== "anulado" && (o.cliente_id === c.id_cliente || normalizeText(o.nombre_cliente) === normalizeText(c.nombre)));
          const sal = round2(ords.reduce((s, o) => s + Number(o.saldo_pendiente || 0), 0));
          const waNum = normalizePhoneWithCode(c.telefono);
          return `
            <tr>
              <td><strong>${escapeHtml(c.nombre)}</strong></td>
              <td class="mono">${escapeHtml(c.telefono || "—")}</td>
              <td style="font-size:12.5px; color:var(--text-muted);">${escapeHtml(c.direccion || "—")}</td>
              <td class="mono">${ords.length}</td>
              <td class="mono" style="color:${sal > 0 ? "#dc2626" : "#10b981"}; font-weight:700;">${fmtUsd(sal)}</td>
              <td><div style="display:flex; gap:5px;">
                ${waNum ? `<a href="https://wa.me/${waNum}" target="_blank" class="btn btn--outline btn--xs"><i class="fab fa-whatsapp" style="color:#16a34a;"></i></a>` : ""}
                <button type="button" class="btn btn--outline btn--xs" onclick="openClientModal('${c.id_cliente}')" title="Editar"><i class="fas fa-pen"></i></button>
                <button type="button" class="btn btn--danger btn--xs" onclick="deleteClientWithRecycle('${c.id_cliente}')" title="Eliminar"><i class="fas fa-trash"></i></button>
              </div></td>
            </tr>
          `;
        }).join("")}
      </tbody>
    </table></div></div>
  `;
}

function openClientModal(cid = null) {
  const c = cid ? db.clientes.find((x) => x.id_cliente === cid) : null;
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--sm">
        <div class="modal-header"><h3><i class="fas fa-user"></i> ${c ? "Editar Cliente" : "Nuevo Cliente"}</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="cli-form" class="modal-body" onsubmit="saveClientModal(event, '${c ? c.id_cliente : ""}')">
          <div class="form-field"><label>Nombre de la Persona *</label><input id="cl-nom" class="form-input" required value="${escapeHtml(c ? c.nombre : "")}" /></div>
          <div class="form-field">
            <label>Teléfono / WhatsApp *</label>
            <div class="inline-add-field">
              <select id="cl-cc" class="form-select" style="width:128px; flex:none;">${COUNTRY_CODES.map((x) => `<option value="${x.code}" ${x.code === (db.config.codigoPaisDefault || "58") ? "selected" : ""}>${x.label}</option>`).join("")}</select>
              <input id="cl-tel" class="form-input" required placeholder="Ej: 0414-5551234" value="${escapeHtml(c ? c.telefono : "")}" />
            </div>
          </div>
          <div class="form-field"><label>Dirección / Zona (Opcional)</label><input id="cl-dir" class="form-input" placeholder="Ej: Zona Norte / Maracaibo" value="${escapeHtml(c ? (c.direccion || "") : "")}" /></div>
        </form>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="submit" form="cli-form" class="btn btn--berry">Guardar</button></div>
      </div>
    </div>
  `);
}

function saveClientModal(e, cid) {
  e.preventDefault();
  const cc = document.getElementById("cl-cc")?.value || "58";
  const obj = {
    nombre: document.getElementById("cl-nom").value.trim(),
    telefono: formatDisplayPhone(normalizePhoneWithCode(document.getElementById("cl-tel").value.trim(), cc)),
    direccion: document.getElementById("cl-dir").value.trim()
  };
  if (cid) Object.assign(db.clientes.find((x) => x.id_cliente === cid) || {}, obj);
  else db.clientes.push({ id_cliente: "CLI-" + Date.now(), fecha_registro: getTodayISO(), ...obj });
  saveDatabase(true, `Cliente ${obj.nombre}`);
  closeModal();
  renderApp();
}

function deleteClientWithRecycle(cid) {
  const c = (db.clientes || []).find((x) => x.id_cliente === cid);
  if (!c) return;
  Swal.fire({
    icon: "warning",
    title: `¿Eliminar a ${c.nombre}?`,
    text: "Se eliminará del directorio de clientes (quedará copia recuperable en la Papelera).",
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonText: "Cancelar",
    confirmButtonText: "Sí, eliminar"
  }).then((res) => {
    if (!res.isConfirmed) return;
    archiveToRecycleBin("cliente", c.id_cliente, c.nombre, c);
    recordExplicitDelete("clientes", c.id_cliente);
    db.clientes = db.clientes.filter((x) => x.id_cliente !== cid);
    saveDatabase(true, `Eliminar cliente ${c.nombre}`);
    renderApp();
    showToast(`Cliente "${c.nombre}" eliminado (respaldado en Papelera).`, "warn");
  });
}

function renderTeamScreen() {
  return `
    <div class="page-header">
      <div><h1 class="page-title"><i class="fas fa-users-gear"></i> Equipo y Ajustes del Sistema</h1><p class="page-subtitle">Perfiles, categorías y unidades, mensajes WhatsApp, correlativo y nube</p></div>
      <div class="page-actions">
        <button type="button" class="btn btn--outline btn--sm" onclick="openConsumablesReservePercentModal()"><i class="fas fa-bottle-droplet" style="color:#0284c7;"></i> % Insumos y Desgaste (${getGlobalConsumablesPct()}%)</button>
        <button type="button" class="btn btn--outline btn--sm" onclick="openWhatsAppTemplatesModal()"><i class="fab fa-whatsapp" style="color:#16a34a;"></i> Mensajes WhatsApp</button>
        <button type="button" class="btn btn--outline btn--sm" onclick="openCustomListsModal()"><i class="fas fa-sliders"></i> Categorías y Unidades</button>
        <button type="button" class="btn btn--outline btn--sm" onclick="openCloudSyncModal()"><i class="fas fa-cloud"></i> Sheets / Correlativo</button>
        <button type="button" class="btn btn--berry" onclick="openUserModal()"><i class="fas fa-user-plus"></i> Nuevo Perfil</button>
      </div>
    </div>
    <div class="orders-grid">
      ${db.usuarios.map((u) => {
        const assigned = db.ordenes.filter((o) => isOrderAssignedToUser(o, u.id_usuario) && o.estado !== "anulado");
        const minsTot = assigned.reduce((s, o) => s + getOrderLiveMinutes(o), 0);
        return `
          <div class="order-card" style="${u.activo === false ? "opacity:0.6;" : ""}">
            <div style="display:flex; align-items:center; gap:12px;">
              <div class="quick-profile-avatar" style="width:46px; height:46px; font-size:16px;">${escapeHtml(getUserInitials(u.nombre))}</div>
              <div style="flex:1;"><h3>${escapeHtml(u.nombre)}</h3><span class="badge ${u.rol === "admin" ? "badge--berry" : u.rol === "jefe" ? "badge--plum" : "badge--info"}">${escapeHtml(u.rol_label || u.rol)}</span></div>
            </div>
            <div style="font-size:12px; color:var(--text-secondary);">${escapeHtml(u.especialidad || "")}</div>
            <div class="order-metrics-strip">
              <div class="order-metric-cell"><small>Activas</small><strong>${assigned.filter((o) => o.estado !== "entregado").length}</strong></div>
              <div class="order-metric-cell"><small>Entregadas</small><strong>${assigned.filter((o) => o.estado === "entregado").length}</strong></div>
              <div class="order-metric-cell"><small>Tiempo</small><strong>${formatDurationMin(minsTot)}</strong></div>
            </div>
            <div class="order-card-actions" style="justify-content:space-between;">
              <span class="mono" style="font-size:11.5px; color:var(--text-muted);">${u.has_pin !== false ? '<i class="fas fa-shield-halved" style="color:#059669;"></i> PIN cifrado' : "Sin PIN"}</span>
              <button type="button" class="btn btn--outline btn--xs" onclick="openUserModal('${escapeHtml(u.id_usuario)}')"><i class="fas fa-pen"></i> Editar</button>
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

function openUserModal(uid = null) {
  const u = uid ? getUserById(uid) : null;
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--sm">
        <div class="modal-header"><h3><i class="fas fa-user-shield"></i> ${u ? "Editar Perfil" : "Nuevo Perfil"}</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="usr-form" class="modal-body" onsubmit="saveUserModal(event, '${escapeHtml(u ? u.id_usuario : "")}')">
          <div class="form-field"><label>Nombre *</label><input id="u-nom" class="form-input" required value="${escapeHtml(u ? u.nombre : "")}" /></div>
          <div class="form-grid">
            <div class="form-field"><label>Rol</label><select id="u-rol" class="form-select"><option value="colaborador" ${(!u || u.rol === "colaborador") ? "selected" : ""}>Colaborador Taller</option><option value="jefe" ${(u && u.rol === "jefe") ? "selected" : ""}>Jefe / Dirección</option>${isAdmin(currentUser) ? `<option value="admin" ${(u && u.rol === "admin") ? "selected" : ""}>Administrador</option>` : ""}</select></div>
            <div class="form-field"><label>${u ? "Nuevo PIN (opcional)" : "PIN *"}</label><input id="u-pin" type="password" inputmode="numeric" autocomplete="new-password" class="form-input mono" ${u ? "" : 'required minlength="4"'} value="" placeholder="${u ? "Dejar vacío para conservar" : "Mín. 4 dígitos"}" /></div>
          </div>
          <div class="form-field"><label>Cargo Visible</label><input id="u-label" class="form-input" value="${escapeHtml(u ? (u.rol_label || "") : "Colaborador Taller")}" /></div>
          <div class="form-field"><label>Especialidad</label><input id="u-esp" class="form-input" value="${escapeHtml(u ? (u.especialidad || "") : "")}" /></div>
          <label style="display:flex; gap:8px; font-size:13px; font-weight:700;"><input type="checkbox" id="u-activo" ${(!u || u.activo !== false) ? "checked" : ""} style="width:16px; height:16px;" /> Perfil activo</label>
        </form>
        <div class="modal-footer" style="justify-content:space-between;">
          <div>${(u && u.id_usuario !== currentUser.id_usuario && isAdmin(currentUser)) ? `<button type="button" class="btn btn--danger btn--sm" onclick="deleteUserProfile('${escapeHtml(u.id_usuario)}')"><i class="fas fa-trash"></i></button>` : ""}</div>
          <div style="display:flex; gap:8px;"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="submit" form="usr-form" class="btn btn--berry">Guardar</button></div>
        </div>
      </div>
    </div>
  `);
}

function saveUserModal(e, uid) {
  e.preventDefault();
  const rol = document.getElementById("u-rol").value;
  const enteredPin = document.getElementById("u-pin").value.trim();
  if (!uid && enteredPin.length < 4) {
    showToast("El PIN para un perfil nuevo debe tener mínimo 4 dígitos.", "warn");
    return;
  }
  if (enteredPin && enteredPin.length < 4) {
    showToast("El nuevo PIN debe tener mínimo 4 dígitos.", "warn");
    return;
  }
  const obj = {
    nombre: document.getElementById("u-nom").value.trim(),
    rol,
    rol_label: document.getElementById("u-label").value.trim() || rol,
    especialidad: document.getElementById("u-esp").value.trim(),
    activo: Boolean(document.getElementById("u-activo").checked),
    has_pin: true
  };
  if (enteredPin) obj.pin = enteredPin;
  else if (uid) obj.pin = "";

  if (uid) {
    Object.assign(getUserById(uid) || {}, obj);
    if (currentUser && currentUser.id_usuario === uid) Object.assign(currentUser, { ...obj, pin: "" });
  } else {
    db.usuarios.push({ id_usuario: "USR-" + Date.now(), telefono: "", fecha_ingreso: getTodayISO(), ...obj });
  }
  saveDatabase(true, `Perfil ${obj.nombre}`, { immediate: Boolean(enteredPin), tabs: ["usuarios"] });
  closeModal();
  renderApp();
}

function deleteUserProfile(uid) {
  const u = getUserById(uid);
  if (!u) return;
  archiveToRecycleBin("usuario", u.id_usuario, u.nombre, { ...u, pin: "" });
  recordExplicitDelete("usuarios", u.id_usuario);
  db.usuarios = db.usuarios.filter((x) => x.id_usuario !== uid);
  saveDatabase(true, `Eliminar perfil ${u.nombre}`);
  closeModal();
  renderApp();
}

function openProfileModal() {
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--sm">
        <div class="modal-header"><h3><i class="fas fa-user-circle"></i> ${escapeHtml(currentUser.nombre)}</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="my-pin-form" class="modal-body" onsubmit="saveMyPinChange(event)">
          <div style="font-size:13px; color:var(--text-secondary);">Rol: <strong>${escapeHtml(currentUser.rol_label || currentUser.rol)}</strong></div>
          <div class="form-field"><label>PIN actual</label><input id="my-curr-pin" type="password" inputmode="numeric" autocomplete="current-password" required class="form-input mono" placeholder="Tu PIN actual" /></div>
          <div class="form-field"><label>Cambiar mi PIN personal</label><input id="my-new-pin" type="password" inputmode="numeric" autocomplete="new-password" required minlength="4" class="form-input mono" placeholder="Nuevo PIN (4 a 6 dígitos)" /></div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="submit" class="btn btn--plum btn--sm"><i class="fas fa-key"></i> Actualizar PIN</button>
            <button type="button" class="btn btn--outline btn--sm" onclick="requestBrowserNotificationPermission(event)"><i class="fas fa-bell" style="color:#92365e;"></i> ${typeof Notification !== "undefined" && Notification.permission === "granted" ? "Probar Notificación" : "Activar Alertas en Dispositivo"}</button>
            ${isManager(currentUser) ? `<button type="button" class="btn btn--outline btn--sm" onclick="openWhatsAppTemplatesModal()"><i class="fab fa-whatsapp" style="color:#16a34a;"></i> Plantillas WhatsApp</button>` : ""}
            <button type="button" class="btn btn--outline btn--sm" onclick="closeModal(); forceAppRefresh(true);" title="Limpia caché vieja de este navegador y recarga la versión más reciente desde la nube"><i class="fas fa-broom"></i> Depurar Caché y Recargar</button>
          </div>
          <div style="font-size:11px; color:var(--text-muted); padding-top:4px;">Versión instalada: <strong class="mono">${CURRENT_APP_VERSION}</strong> · Rev. Nube: <strong class="mono">R${lastKnownCloudRevision || 0}</strong></div>
        </form>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="closeModal()">Cerrar</button></div>
      </div>
    </div>
  `);
}

async function saveMyPinChange(e) {
  e.preventDefault();
  const currPin = (document.getElementById("my-curr-pin")?.value || "").trim();
  const np = (document.getElementById("my-new-pin")?.value || "").trim();
  if (np.length < 4) { showToast("Usa mínimo 4 dígitos.", "warn"); return; }
  try {
    const res = await callGasApi({ action: "auth_change_pin", currentPin: currPin, newPin: np }, 15000);
    if (!res || !res.success) throw new Error((res && res.error) || "No se pudo actualizar el PIN.");
    closeModal();
    showToast("🔒 PIN actualizado y cifrado en el servidor.", "ok");
  } catch (err) {
    showToast((err && err.message) || "No se pudo actualizar el PIN.", "error");
  }
}

/* ============================================================================
   14. BITÁCORA + PLANTILLAS WHATSAPP (CON PROPUESTA E IMAGEN) + PDF + NUBE
   ============================================================================ */
function addBitacoraSystemEntry(order, tipo, mensaje, fotoUrl = "") {
  const entry = {
    id_mensaje: "BIT-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
    orden_id: order.id_orden,
    codigo_orden: order.codigo_orden,
    autor_id: currentUser ? currentUser.id_usuario : "SYS",
    autor_nombre: currentUser ? currentUser.nombre : "Sistema",
    autor_rol: currentUser ? currentUser.rol : "sys",
    tipo_evento: tipo,
    mensaje,
    foto_adjunta_url: fotoUrl || "",
    fecha_hora: getLocalDateTimeISO()
  };
  db.bitacora.push(entry);
  if (knownBitacoraIdsSet instanceof Set) knownBitacoraIdsSet.add(entry.id_mensaje);
  return entry;
}

function openBitacoraModal(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  markBitacoraOrderRead(orderId);

  const msgs = (db.bitacora || []).filter((b) => b.orden_id === orderId);
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box">
        <div class="modal-header">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <h3><i class="fas fa-comments"></i> Bitácora — Orden #${escapeHtml(o.codigo_orden)}</h3>
            <button type="button" class="btn btn--outline btn--xs" style="background:rgba(255,255,255,0.16); color:#fff; border-color:rgba(255,255,255,0.35);" onclick="openOrderDetailModal('${o.id_orden}')"><i class="fas fa-eye"></i> Ver Orden</button>
          </div>
          <button type="button" class="modal-close-btn" onclick="closeModal()">×</button>
        </div>
        <div class="modal-body" style="max-height:55dvh;">
          ${!msgs.length ? `<div style="text-align:center; padding:20px; color:var(--text-muted);">Sin notas todavía.</div>` : msgs.map((m) => {
            const meta = getBitacoraEventMeta(m.tipo_evento);
            const photoUrl = m.foto_adjunta_url ? getCleanDriveImageUrl(m.foto_adjunta_url) : "";
            return `
              <div style="padding:10px 12px; border-radius:11px; background:var(--bg-subtle); border:1px solid var(--border-subtle); border-left:3px solid ${meta.color};">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; font-size:11px; color:var(--text-muted);">
                  <span style="display:inline-flex; align-items:center; gap:6px;">
                    <span style="display:inline-flex; align-items:center; gap:4px; padding:1px 7px; border-radius:999px; background:${meta.bg}; color:${meta.color}; font-weight:700; font-size:10px;"><i class="fas ${meta.icon}"></i> ${escapeHtml(meta.label)}</span>
                    <strong style="color:var(--text-primary);">${escapeHtml(m.autor_nombre)}</strong>
                  </span>
                  <span class="mono">${escapeHtml(m.fecha_hora)}</span>
                </div>
                <div style="font-size:13px; margin-top:4px; line-height:1.4;">${escapeHtml(m.mensaje)}</div>
                ${photoUrl ? `<div style="margin-top:6px;"><img src="${escapeHtml(photoUrl)}" alt="Adjunto bitácora" style="width:76px; height:76px; object-fit:cover; border-radius:9px; border:1.5px solid var(--border-color); cursor:pointer;" onclick="openLightbox('${escapeHtml(photoUrl)}', 'Adjunto #${escapeHtml(o.codigo_orden)}')" /></div>` : ""}
              </div>
            `;
          }).join("")}
        </div>
        <form class="modal-footer" style="justify-content:stretch;" onsubmit="sendBitacoraMessage(event, '${o.id_orden}')">
          <input id="bit-msg-input" class="form-input" style="flex:1;" required placeholder="Escribir nota o avance (notifica al equipo)..." />
          <button type="submit" class="btn btn--berry"><i class="fas fa-paper-plane"></i></button>
        </form>
      </div>
    </div>
  `);
}

function sendBitacoraMessage(e, orderId) {
  e.preventDefault();
  const o = getOrderById(orderId);
  const txt = document.getElementById("bit-msg-input")?.value.trim();
  if (!o || !txt) return;
  addBitacoraSystemEntry(o, "nota", txt);
  saveDatabase(true, `Bitácora #${o.codigo_orden}`);
  openBitacoraModal(orderId);
}

function getClientShareableDriveUrl(url) {
  const s = String(url || "").trim();
  if (!s || s.startsWith("data:")) return "";
  const m = s.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || s.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m && m[1]) return `https://drive.google.com/file/d/${m[1]}/view`;
  return s;
}

let tempWaReadySelectedUrls = [];
let tempWaReadySendPhoto = false;
let tempWaReadyIncludeLink = false;
let tempWaReadyUploading = false;
const tempWaMediaCache = new Map();

function inferWaImageMimeFromUrl(url, fallback = "image/jpeg") {
  const s = String(url || "").toLowerCase().split("?")[0];
  if (s.endsWith(".png")) return "image/png";
  if (s.endsWith(".webp")) return "image/webp";
  if (s.endsWith(".gif")) return "image/gif";
  return fallback;
}

function dataUrlToBlob(dataUrl) {
  const parts = String(dataUrl || "").split(",");
  const mimeMatch = (parts[0] || "").match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
  const binary = atob(parts[1] || "");
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

function blobToPngBlob(blob) {
  return new Promise((resolve, reject) => {
    if (!blob) { reject(new Error("Sin imagen para convertir.")); return; }
    if (blob.type === "image/png") { resolve(blob); return; }
    const objUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        canvas.getContext("2d").drawImage(img, 0, 0);
        canvas.toBlob((png) => {
          URL.revokeObjectURL(objUrl);
          if (png) resolve(png);
          else reject(new Error("No se pudo convertir imagen a PNG."));
        }, "image/png");
      } catch (err) {
        URL.revokeObjectURL(objUrl);
        reject(err);
      }
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objUrl);
      reject(err);
    };
    img.src = objUrl;
  });
}

function dataUrlToPngBlob(dataUrl) {
  return blobToPngBlob(dataUrlToBlob(dataUrl));
}

function prefetchWaImageAsset(rawUrl, fileNameHint = "foto_bauhaus.jpg") {
  const key = String(rawUrl || "").trim();
  if (!key) return Promise.resolve(null);
  const existing = tempWaMediaCache.get(key);
  if (existing) {
    if (fileNameHint && !existing.fileName) existing.fileName = fileNameHint;
    if (existing.ready) return Promise.resolve(existing);
    if (existing.promise) return existing.promise;
  }

  if (key.startsWith("data:")) {
    try {
      const blob = dataUrlToBlob(key);
      const entry = { url: key, blob, pngBlob: null, fileName: fileNameHint, ready: true, corsOk: true, promise: null };
      tempWaMediaCache.set(key, entry);
      blobToPngBlob(blob).then((png) => { entry.pngBlob = png; }).catch(() => {});
      return Promise.resolve(entry);
    } catch (e) {
      return Promise.resolve(null);
    }
  }

  const entry = { url: key, blob: null, pngBlob: null, fileName: fileNameHint, ready: false, corsOk: false, promise: null };
  const fetchUrl = getCleanDriveImageUrl(key);
  entry.promise = (async () => {
    try {
      const res = await fetch(fetchUrl, { mode: "cors" });
      if (!res.ok) throw new Error("http_" + res.status);
      const rawBlob = await res.blob();
      const mime = rawBlob.type && rawBlob.type.startsWith("image/") ? rawBlob.type : inferWaImageMimeFromUrl(fetchUrl);
      const blob = rawBlob.type === mime ? rawBlob : new Blob([rawBlob], { type: mime });
      entry.blob = blob;
      entry.corsOk = true;
      entry.ready = true;
      try { entry.pngBlob = await blobToPngBlob(blob); } catch (e) {}
    } catch (err) {
      entry.ready = true;
      entry.corsOk = false;
    }
    return entry;
  })();
  tempWaMediaCache.set(key, entry);
  return entry.promise;
}

function buildShareFileFromWaEntry(entry, fallbackName = "Foto_Bauhaus.jpg") {
  if (!entry || !entry.blob) return null;
  const mime = entry.blob.type && entry.blob.type.startsWith("image/") ? entry.blob.type : "image/jpeg";
  const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
  const rawName = entry.fileName || fallbackName;
  const safeName = /\.(jpe?g|png|webp|gif)$/i.test(rawName) ? rawName : `${rawName}.${ext}`;
  return new File([entry.blob], safeName, { type: mime });
}

function buildWaReadyLinksBlock(urls) {
  const shareUrls = (Array.isArray(urls) ? urls : [urls])
    .map((u) => getClientShareableDriveUrl(u))
    .filter(Boolean);
  if (!shareUrls.length) return "";
  if (shareUrls.length === 1) return `📸 *Ver foto de tu pedido terminado:* ${shareUrls[0]}`;
  return `📸 *Ver fotos de tu pedido terminado:*\n${shareUrls.map((u, idx) => `• Foto ${idx + 1}: ${u}`).join("\n")}`;
}

function stripWaReadyLinksBlock(text) {
  return String(text || "")
    .replace(/\n{0,2}📸 \*Ver fotos? de tu pedido terminado:\*[\s\S]*$/m, "")
    .trimEnd();
}

function renderWaTemplateForOrder(o, tplKey, opts = {}) {
  const tpls = getWhatsAppTemplates();
  const raw = tpls[tplKey] || tpls.cotizacion;
  const itemsList = (o.items && o.items.length)
    ? o.items.map((it) => `• ${it.por_cantidad && it.cantidad > 1 ? `${it.cantidad}× ` : ""}${it.nombre} (${fmtUsd(it.subtotal)})`).join("\n")
    : `• ${o.titulo_trabajo}`;
  const shareUrl = opts.includeLink && opts.driveUrl ? getClientShareableDriveUrl(opts.driveUrl) : "";
  const propLinkBlock = shareUrl ? `🖼️ *Ver propuesta de diseño:* ${shareUrl}\n\n` : "";
  const finalLinkText = (tplKey === "listo" && opts.includeLink)
    ? buildWaReadyLinksBlock(opts.finalPhotoUrls || opts.finalPhotoUrl || [])
    : "";
  const hasFinalPlaceholder = raw.includes("{foto_final_link}");
  let out = raw
    .replace(/\{cliente\}/g, o.nombre_cliente || "")
    .replace(/\{codigo\}/g, o.codigo_orden || "")
    .replace(/\{trabajo\}/g, o.titulo_trabajo || "")
    .replace(/\{items\}/g, itemsList)
    .replace(/\{entrega\}/g, `${formatShortDate(o.fecha_entrega)} (${o.hora_entrega || "Por acordar"})`)
    .replace(/\{total\}/g, fmtUsd(o.precio_venta))
    .replace(/\{total_bs\}/g, fmtBs(o.precio_venta))
    .replace(/\{abonado\}/g, fmtUsd(o.monto_abonado))
    .replace(/\{saldo\}/g, fmtUsd(o.saldo_pendiente))
    .replace(/\{saldo_bs\}/g, fmtBs(o.saldo_pendiente))
    .replace(/\{estado\}/g, getStateMeta(o.estado).label)
    .replace(/\{propuesta_link\}/g, propLinkBlock)
    .replace(/\{foto_final_link\}/g, finalLinkText ? `${finalLinkText}\n\n` : "");
  if (finalLinkText && !hasFinalPlaceholder && !out.includes(finalLinkText)) {
    out = `${out.trimEnd()}\n\n${finalLinkText}`;
  }
  return out;
}

function openWhatsAppOrderModal(orderId, initialTab = null) {
  const o = getOrderById(orderId);
  if (!o) return;
  tempWaProposalDataUrl = "";
  tempWaProposalFile = null;
  tempWaProposalDriveUrl = "";
  tempWaProposalFileName = "";
  const finalPhotos = (o.fotos_finales || []).filter(Boolean);
  tempWaReadySelectedUrls = finalPhotos.length > 0 ? [finalPhotos[finalPhotos.length - 1]] : [];
  tempWaReadySendPhoto = finalPhotos.length > 0;
  tempWaReadyIncludeLink = false;
  tempWaReadyUploading = false;
  const defKey = initialTab || (o.estado === "cotizacion" ? "cotizacion" : o.estado === "listo" ? "listo" : "confirmacion");
  tempWaActiveTab = defKey;
  const initialMsg = renderWaTemplateForOrder(o, defKey, {
    includeLink: defKey === "listo" && tempWaReadySendPhoto && tempWaReadyIncludeLink,
    finalPhotoUrls: tempWaReadySelectedUrls
  });
  const existingPhotos = [...(o.fotos_referencia || []), ...(o.fotos_finales || [])].filter(Boolean);

  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--lg">
        <div class="modal-header"><h3><i class="fab fa-whatsapp"></i> Enviar WhatsApp — Orden #${escapeHtml(o.codigo_orden)}</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <div class="modal-body">
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            <button type="button" class="pill-tab ${defKey === "cotizacion" ? "active" : ""}" onclick="switchWaOrderPreview('${o.id_orden}', 'cotizacion', this)">Cotización</button>
            <button type="button" class="pill-tab ${defKey === "propuesta" ? "active" : ""}" onclick="switchWaOrderPreview('${o.id_orden}', 'propuesta', this)"><i class="fas fa-palette"></i> PROPUESTA</button>
            <button type="button" class="pill-tab ${defKey === "confirmacion" ? "active" : ""}" onclick="switchWaOrderPreview('${o.id_orden}', 'confirmacion', this)">Pedido Confirmado</button>
            <button type="button" id="wa-tab-listo-btn" class="pill-tab ${defKey === "listo" ? "active" : ""}" onclick="switchWaOrderPreview('${o.id_orden}', 'listo', this)">Listo p/ Retirar${finalPhotos.length > 0 ? `<span class="wa-tab-photo-dot" title="${finalPhotos.length} foto(s) del pedido terminado"><i class="fas fa-camera"></i></span>` : ""}</button>
            <button type="button" class="btn btn--outline btn--xs" style="margin-left:auto;" onclick="openWhatsAppTemplatesModal()"><i class="fas fa-pen"></i> Editar Plantillas</button>
          </div>

          <div class="form-field">
            <label>Teléfono del Cliente (Código país + número)</label>
            <div class="inline-add-field">
              <select id="wa-send-cc" class="form-select" style="width:130px; flex:none;">${COUNTRY_CODES.map((c) => `<option value="${c.code}" ${c.code === (db.config.codigoPaisDefault || "58") ? "selected" : ""}>${c.label}</option>`).join("")}</select>
              <input id="wa-send-phone" class="form-input mono" value="${escapeHtml(o.telefono_cliente || "")}" placeholder="0414-5551234" />
            </div>
          </div>

          <!-- BLOQUE IMAGEN DE PROPUESTA DE DISEÑO -->
          <div id="wa-proposal-panel" class="wa-proposal-box ${defKey === "propuesta" ? "" : "hidden"}">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <strong style="color:var(--text-brand); font-size:13px;"><i class="fas fa-image" style="color:#a21caf;"></i> Imagen de Propuesta de Diseño</strong>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <label class="btn btn--berry btn--xs" style="cursor:pointer;">
                  <i class="fas fa-upload"></i> Subir Propuesta
                  <input type="file" accept="image/*" style="display:none;" onchange="handleWaProposalImageUpload('${o.id_orden}', this)" />
                </label>
                <label class="btn btn--outline btn--xs" style="cursor:pointer;">
                  <i class="fas fa-camera"></i> Cámara
                  <input type="file" accept="image/*" capture="environment" style="display:none;" onchange="handleWaProposalImageUpload('${o.id_orden}', this)" />
                </label>
              </div>
            </div>

            <div id="wa-proposal-preview" class="wa-proposal-preview-empty">
              <i class="fas fa-palette" style="font-size:18px; color:#a21caf; opacity:0.7;"></i>
              <span>Adjunta aquí la imagen de la propuesta de diseño para enviarla directamente al cliente por WhatsApp.</span>
            </div>

            ${existingPhotos.length > 0 ? `
              <div>
                <div style="font-size:11px; color:var(--text-muted); font-weight:700; margin-bottom:5px;">O selecciona una foto ya guardada en esta orden:</div>
                <div class="wa-proposal-thumbs">
                  ${existingPhotos.slice(0, 8).map((u, idx) => `
                    <img src="${escapeHtml(getCleanDriveImageUrl(u))}" alt="Foto orden ${idx + 1}" class="wa-proposal-thumb" onclick="selectExistingPhotoForWaProposal('${o.id_orden}', ${idx})" title="Usar esta imagen como propuesta" />
                  `).join("")}
                </div>
              </div>
            ` : ""}

            <div style="display:flex; flex-direction:column; gap:5px; font-size:12px; color:var(--text-secondary);">
              <label style="display:flex; align-items:center; gap:7px; cursor:pointer; font-weight:600;">
                <input type="checkbox" id="wa-prop-save-order" checked style="width:15px; height:15px;" />
                Guardar propuesta en la galería de la orden y avisar en Bitácora
              </label>
              <label style="display:flex; align-items:center; gap:7px; cursor:pointer; font-weight:600;">
                <input type="checkbox" id="wa-prop-include-link" style="width:15px; height:15px;" onchange="refreshWaProposalMessageText('${o.id_orden}')" />
                Incluir enlace HD de la imagen dentro del texto del mensaje
              </label>
            </div>
          </div>

          <!-- BLOQUE FOTO DEL PEDIDO TERMINADO (LISTO P/ RETIRAR — OPCIONAL) -->
          <div id="wa-ready-photo-panel" class="wa-ready-photo-box ${defKey === "listo" ? "" : "hidden"}"></div>

          <div class="form-field">
            <label>Mensaje (puedes editarlo antes de enviar)</label>
            <textarea id="wa-send-text" class="form-textarea" style="min-height:155px;">${escapeHtml(initialMsg)}</textarea>
          </div>
        </div>
        <div id="wa-modal-footer" class="modal-footer" style="justify-content:space-between; flex-wrap:wrap; gap:8px;">
          ${renderWaModalFooterButtons(o.id_orden, defKey)}
        </div>
      </div>
    </div>
  `);

  renderWaReadyPhotoPanel(o.id_orden);
  if (finalPhotos.length > 0) {
    prefetchWaReadySelectedPhotos(o.id_orden);
  }
}

function renderWaModalFooterButtons(orderId, tplKey) {
  if (tplKey === "propuesta") {
    return `
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn btn--outline btn--sm" onclick="copyTextToClipboard(document.getElementById('wa-send-text').value)"><i class="fas fa-copy"></i> Texto</button>
        <button type="button" class="btn btn--outline btn--sm" onclick="copyWaProposalImageToClipboard()"><i class="fas fa-image"></i> Copiar Imagen</button>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn btn--outline btn--sm" onclick="launchWhatsAppFromModal('${orderId}', true)" title="Abre el chat del cliente directamente en wa.me"><i class="fab fa-whatsapp" style="color:#16a34a;"></i> Solo Chat WA</button>
        <button type="button" class="btn btn--success" onclick="sendWhatsAppProposalDirect('${orderId}')"><i class="fas fa-paper-plane"></i> Enviar Propuesta (Imagen + Mensaje)</button>
      </div>
    `;
  }
  if (tplKey === "listo" && tempWaReadySendPhoto && tempWaReadySelectedUrls.length > 0) {
    const countSuffix = tempWaReadySelectedUrls.length > 1 ? ` (${tempWaReadySelectedUrls.length})` : "";
    return `
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn btn--outline btn--sm" onclick="copyTextToClipboard(document.getElementById('wa-send-text').value)"><i class="fas fa-copy"></i> Texto</button>
        <button type="button" class="btn btn--outline btn--sm" onclick="copyWaReadyPhotoToClipboard('${orderId}')"><i class="fas fa-image"></i> Copiar Foto</button>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn btn--outline btn--sm" onclick="launchWhatsAppFromModal('${orderId}', false)" title="Abre el chat del cliente solo con el mensaje de texto"><i class="fab fa-whatsapp" style="color:#16a34a;"></i> Solo Texto WA</button>
        <button type="button" class="btn btn--success" onclick="sendWhatsAppReadyWithPhoto('${orderId}')"><i class="fab fa-whatsapp"></i> Enviar con Foto${countSuffix}</button>
      </div>
    `;
  }
  return `
    <button type="button" class="btn btn--outline" onclick="copyTextToClipboard(document.getElementById('wa-send-text').value)"><i class="fas fa-copy"></i> Copiar</button>
    <button type="button" class="btn btn--success" onclick="launchWhatsAppFromModal('${orderId}', false)"><i class="fab fa-whatsapp"></i> Abrir en WhatsApp</button>
  `;
}

function prefetchWaReadySelectedPhotos(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  const targets = tempWaReadySelectedUrls.filter(Boolean);
  if (!targets.length) return;
  Promise.all(targets.map((u, idx) =>
    prefetchWaImageAsset(u, `Pedido_Listo_Orden_${o.codigo_orden}${targets.length > 1 ? `_${idx + 1}` : ""}.jpg`)
  )).then(() => {
    if (document.getElementById("wa-ready-photo-panel")) {
      renderWaReadyPhotoPanel(orderId);
    }
  }).catch(() => {});
}

function updateWaReadyTextLinkPreservingEdits(orderId) {
  const ta = document.getElementById("wa-send-text");
  if (!ta || tempWaActiveTab !== "listo") return;
  const baseText = stripWaReadyLinksBlock(ta.value);
  if (tempWaReadySendPhoto && tempWaReadyIncludeLink && tempWaReadySelectedUrls.length > 0) {
    const block = buildWaReadyLinksBlock(tempWaReadySelectedUrls);
    ta.value = block ? `${baseText}\n\n${block}` : baseText;
  } else {
    ta.value = baseText;
  }
}

function renderWaReadyPhotoPanel(orderId) {
  const panel = document.getElementById("wa-ready-photo-panel");
  const o = getOrderById(orderId);
  if (!panel || !o) return;

  const finalPhotos = (o.fotos_finales || []).filter(Boolean);
  tempWaReadySelectedUrls = tempWaReadySelectedUrls.filter((u) => finalPhotos.includes(u));
  if (finalPhotos.length === 0) {
    tempWaReadySendPhoto = false;
  } else if (tempWaReadySendPhoto && tempWaReadySelectedUrls.length === 0) {
    tempWaReadySelectedUrls = [finalPhotos[finalPhotos.length - 1]];
  }

  const tabBtn = document.getElementById("wa-tab-listo-btn");
  if (tabBtn) {
    tabBtn.innerHTML = `Listo p/ Retirar${finalPhotos.length > 0 ? `<span class="wa-tab-photo-dot" title="${finalPhotos.length} foto(s) del pedido terminado"><i class="fas fa-camera"></i></span>` : ""}`;
  }

  const primaryUrl = tempWaReadySelectedUrls[0] || finalPhotos[finalPhotos.length - 1] || "";
  const primaryIdx = primaryUrl ? Math.max(0, finalPhotos.indexOf(primaryUrl)) : 0;
  const primaryCleanUrl = primaryUrl ? getCleanDriveImageUrl(primaryUrl) : "";
  const primaryCache = primaryUrl ? tempWaMediaCache.get(primaryUrl) : null;
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
  const allSelected = finalPhotos.length > 1 && tempWaReadySelectedUrls.length === finalPhotos.length;

  let statusBadgeHtml = "";
  if (tempWaReadyUploading) {
    statusBadgeHtml = `<span class="badge badge--info"><i class="fas fa-spinner fa-spin"></i> Guardando foto final...</span>`;
  } else if (!tempWaReadySendPhoto) {
    statusBadgeHtml = `<span class="badge badge--muted"><i class="fas fa-comment-dots"></i> Solo texto · No se enviará la foto</span>`;
  } else if (primaryCache && primaryCache.blob) {
    statusBadgeHtml = `<span class="badge badge--ok"><i class="fas fa-check-circle"></i> Foto lista para enviar${tempWaReadySelectedUrls.length > 1 ? ` (${tempWaReadySelectedUrls.length} seleccionadas)` : ""}</span>`;
  } else if (primaryCache && primaryCache.ready && !primaryCache.corsOk) {
    statusBadgeHtml = `<span class="badge badge--plum"><i class="fas fa-link"></i> Se enviará con enlace HD en el mensaje</span>`;
  } else {
    statusBadgeHtml = `<span class="badge badge--info"><i class="fas fa-spinner fa-spin"></i> Preparando imagen...</span>`;
  }

  panel.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
      <label class="wa-ready-toggle-label">
        <input type="checkbox" id="wa-ready-send-toggle" ${tempWaReadySendPhoto && finalPhotos.length > 0 ? "checked" : ""} ${finalPhotos.length === 0 ? "disabled" : ""} onchange="toggleWaReadySendPhoto('${o.id_orden}', this.checked)" />
        <span><i class="fas fa-camera" style="color:#059669;"></i> Foto del Pedido Terminado</span>
        <span class="badge ${tempWaReadySendPhoto && finalPhotos.length > 0 ? "badge--ok" : "badge--muted"}" style="font-size:10px;">
          ${finalPhotos.length === 0 ? "Sin foto" : (tempWaReadySendPhoto ? "Opcional · Se enviará" : "Opcional · Solo texto")}
        </span>
      </label>
      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        <label class="btn btn--outline btn--xs" style="cursor:pointer;" title="Subir foto del producto terminado">
          <i class="fas fa-upload"></i> ${finalPhotos.length > 0 ? "+ Foto" : "Subir Foto"}
          <input type="file" accept="image/*" style="display:none;" onchange="handleWaReadyFinalPhotoUpload('${o.id_orden}', this)" />
        </label>
        <label class="btn btn--outline btn--xs" style="cursor:pointer;" title="Tomar foto con cámara">
          <i class="fas fa-camera"></i>
          <input type="file" accept="image/*" capture="environment" style="display:none;" onchange="handleWaReadyFinalPhotoUpload('${o.id_orden}', this)" />
        </label>
      </div>
    </div>

    ${finalPhotos.length === 0 ? `
      <div class="wa-ready-empty">
        <i class="fas fa-image" style="font-size:17px; color:#059669; opacity:0.7;"></i>
        <span>Esta orden todavía no tiene foto de producto final subida. Puedes enviar solo el aviso o subir la foto aquí mismo (se guardará en la orden).</span>
      </div>
    ` : `
      <div class="wa-ready-preview-card ${tempWaReadySendPhoto ? "" : "is-skipped"}">
        <img src="${escapeHtml(primaryCleanUrl)}" alt="Foto producto final #${escapeHtml(o.codigo_orden)}" onclick="openWaReadyPhotoLightbox('${o.id_orden}', ${primaryIdx})" title="Toca para ampliar" />
        <div style="flex:1; min-width:0; display:flex; flex-direction:column; gap:5px;">
          <div style="font-weight:700; font-size:12.5px; color:var(--text-brand);">
            ${tempWaReadySelectedUrls.length > 1 ? `${tempWaReadySelectedUrls.length} fotos del producto final` : "Foto del producto terminado"}
          </div>
          <div>${statusBadgeHtml}</div>
          <div style="font-size:11px; color:var(--text-muted); line-height:1.35;">
            ${tempWaReadySendPhoto
              ? (isMobile
                  ? "Al pulsar <strong>Enviar con Foto</strong> se adjuntará la foto con el mensaje. Desmarca arriba si prefieres solo texto."
                  : "En PC copia la foto y abre el chat del cliente (solo pega con Ctrl+V). Desmarca arriba si prefieres solo texto.")
              : "Foto desactivada para este envío. Marca la casilla de arriba si decides enviarla."}
          </div>
        </div>
      </div>

      ${finalPhotos.length > 1 ? `
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:5px; flex-wrap:wrap;">
            <span style="font-size:11px; color:var(--text-muted); font-weight:700;">Fotos finales de esta orden (${finalPhotos.length}) — toca para elegir:</span>
            <button type="button" class="btn btn--outline btn--xs" style="padding:2px 8px; font-size:10.5px;" onclick="toggleWaReadySelectAllPhotos('${o.id_orden}')">
              ${allSelected ? "Dejar solo 1" : `Seleccionar todas (${finalPhotos.length})`}
            </button>
          </div>
          <div class="wa-ready-thumbs">
            ${finalPhotos.map((u, idx) => {
              const isSel = tempWaReadySendPhoto && tempWaReadySelectedUrls.includes(u);
              return `
                <button type="button" class="wa-ready-thumb-btn ${isSel ? "is-selected" : ""}" onclick="toggleWaReadyFinalPhotoSelection('${o.id_orden}', ${idx})" title="${isSel ? "Quitar de este envío" : "Seleccionar para enviar"}">
                  <img src="${escapeHtml(getCleanDriveImageUrl(u))}" alt="Foto final ${idx + 1}" />
                  <span class="wa-ready-thumb-check"><i class="fas ${isSel ? "fa-check" : "fa-plus"}"></i></span>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      ` : ""}

      ${tempWaReadySendPhoto ? `
        <label style="display:flex; align-items:center; gap:7px; cursor:pointer; font-weight:600; font-size:11.5px; color:var(--text-secondary);">
          <input type="checkbox" id="wa-ready-include-link" ${tempWaReadyIncludeLink ? "checked" : ""} style="width:14px; height:14px;" onchange="toggleWaReadyIncludeLink('${o.id_orden}', this.checked)" />
          Incluir también enlace HD de la foto dentro del texto del mensaje
        </label>
      ` : ""}
    `}
  `;
}

function openWaReadyPhotoLightbox(orderId, startIdx = 0) {
  const o = getOrderById(orderId);
  if (!o) return;
  const finals = (o.fotos_finales || []).filter(Boolean);
  if (!finals.length) return;
  openLightbox(finals[startIdx] || finals[0], `Producto Final #${o.codigo_orden}`, finals, startIdx);
}

function toggleWaReadySendPhoto(orderId, checked) {
  const o = getOrderById(orderId);
  if (!o) return;
  const finals = (o.fotos_finales || []).filter(Boolean);
  tempWaReadySendPhoto = Boolean(checked) && finals.length > 0;
  if (tempWaReadySendPhoto && tempWaReadySelectedUrls.length === 0 && finals.length > 0) {
    tempWaReadySelectedUrls = [finals[finals.length - 1]];
  }
  renderWaReadyPhotoPanel(orderId);
  updateWaReadyTextLinkPreservingEdits(orderId);
  const footer = document.getElementById("wa-modal-footer");
  if (footer && tempWaActiveTab === "listo") footer.innerHTML = renderWaModalFooterButtons(orderId, "listo");
  if (tempWaReadySendPhoto) prefetchWaReadySelectedPhotos(orderId);
}

function toggleWaReadyFinalPhotoSelection(orderId, idx) {
  const o = getOrderById(orderId);
  if (!o) return;
  const finals = (o.fotos_finales || []).filter(Boolean);
  const u = finals[idx];
  if (!u) return;
  if (!tempWaReadySendPhoto) {
    tempWaReadySendPhoto = true;
    tempWaReadySelectedUrls = [u];
  } else if (tempWaReadySelectedUrls.includes(u)) {
    tempWaReadySelectedUrls = tempWaReadySelectedUrls.filter((x) => x !== u);
    if (tempWaReadySelectedUrls.length === 0) tempWaReadySendPhoto = false;
  } else {
    tempWaReadySelectedUrls = [...tempWaReadySelectedUrls, u];
  }
  renderWaReadyPhotoPanel(orderId);
  updateWaReadyTextLinkPreservingEdits(orderId);
  const footer = document.getElementById("wa-modal-footer");
  if (footer && tempWaActiveTab === "listo") footer.innerHTML = renderWaModalFooterButtons(orderId, "listo");
  if (tempWaReadySendPhoto) prefetchWaReadySelectedPhotos(orderId);
}

function toggleWaReadySelectAllPhotos(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  const finals = (o.fotos_finales || []).filter(Boolean);
  if (!finals.length) return;
  if (tempWaReadySendPhoto && tempWaReadySelectedUrls.length === finals.length) {
    tempWaReadySelectedUrls = [finals[finals.length - 1]];
  } else {
    tempWaReadySendPhoto = true;
    tempWaReadySelectedUrls = [...finals];
  }
  renderWaReadyPhotoPanel(orderId);
  updateWaReadyTextLinkPreservingEdits(orderId);
  const footer = document.getElementById("wa-modal-footer");
  if (footer && tempWaActiveTab === "listo") footer.innerHTML = renderWaModalFooterButtons(orderId, "listo");
  if (tempWaReadySendPhoto) prefetchWaReadySelectedPhotos(orderId);
}

function toggleWaReadyIncludeLink(orderId, checked) {
  tempWaReadyIncludeLink = Boolean(checked);
  updateWaReadyTextLinkPreservingEdits(orderId);
}

async function handleWaReadyFinalPhotoUpload(orderId, input) {
  const o = getOrderById(orderId);
  const f = input && input.files && input.files[0];
  if (!o || !f) return;
  try {
    tempWaReadyUploading = true;
    renderWaReadyPhotoPanel(orderId);
    const b64 = await compressImageFile(f, 1280, 0.84);
    const localBlob = dataUrlToBlob(b64);
    const ordMeta = { codigoOrden: o.codigo_orden, clienteNombre: o.nombre_cliente };
    const up = await uploadMediaSmart(b64, "final", `${o.codigo_orden}_final`, "jpg", ordMeta);
    const finalUrl = (up && up.url) ? up.url : b64;
    if (!Array.isArray(o.fotos_finales)) o.fotos_finales = [];
    if (!o.fotos_finales.includes(finalUrl)) o.fotos_finales.push(finalUrl);

    const entry = {
      url: finalUrl,
      blob: localBlob,
      pngBlob: null,
      fileName: `Pedido_Listo_Orden_${o.codigo_orden}.jpg`,
      ready: true,
      corsOk: true,
      promise: null
    };
    tempWaMediaCache.set(finalUrl, entry);
    blobToPngBlob(localBlob).then((png) => { entry.pngBlob = png; }).catch(() => {});

    tempWaReadySendPhoto = true;
    if (!tempWaReadySelectedUrls.includes(finalUrl)) {
      tempWaReadySelectedUrls = tempWaReadySelectedUrls.length === 0 ? [finalUrl] : [...tempWaReadySelectedUrls, finalUrl];
    }
    o.ultima_actualizacion = getLocalDateTimeISO();
    addBitacoraSystemEntry(
      o,
      "media",
      `${currentUser ? currentUser.nombre : "Equipo"} subió 1 foto de producto final a la orden #${o.codigo_orden}.`,
      finalUrl.startsWith("data:") ? "" : finalUrl
    );
    saveDatabase(true, `Foto Final #${o.codigo_orden}`);
    renderApp();
    tempWaReadyUploading = false;
    renderWaReadyPhotoPanel(orderId);
    updateWaReadyTextLinkPreservingEdits(orderId);
    const footer = document.getElementById("wa-modal-footer");
    if (footer && tempWaActiveTab === "listo") footer.innerHTML = renderWaModalFooterButtons(orderId, "listo");
    showToast("📸 Foto del pedido terminado guardada y lista para enviar.", "ok");
  } catch (err) {
    tempWaReadyUploading = false;
    renderWaReadyPhotoPanel(orderId);
    showToast("No se pudo subir la foto del producto final.", "error");
  } finally {
    if (input) input.value = "";
  }
}

async function copyWaReadyPhotoToClipboard(orderId) {
  const o = getOrderById(orderId);
  const url = tempWaReadySelectedUrls[0];
  if (!o || !url) {
    showToast("Selecciona primero una foto del pedido terminado.", "warn");
    return false;
  }
  try {
    const entry = await prefetchWaImageAsset(url, `Pedido_Listo_Orden_${o.codigo_orden}.jpg`);
    if (entry && entry.blob && navigator.clipboard && typeof window.ClipboardItem !== "undefined") {
      const pngBlob = entry.pngBlob || await blobToPngBlob(entry.blob);
      entry.pngBlob = pngBlob;
      await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob })]);
      showToast("📋 ¡Foto copiada! Pégala directo en WhatsApp con Ctrl+V.", "ok");
      return true;
    }
  } catch (e) {}
  showToast("Tu navegador no permite copiar la foto al portapapeles; usa 'Enviar con Foto'.", "warn");
  return false;
}

async function sendWhatsAppReadyWithPhoto(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  const cc = document.getElementById("wa-send-cc")?.value || "58";
  const phone = normalizePhoneWithCode(document.getElementById("wa-send-phone")?.value || "", cc);
  let text = document.getElementById("wa-send-text")?.value || "";

  if (!tempWaReadySendPhoto || tempWaReadySelectedUrls.length === 0) {
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, "_blank");
    return;
  }

  const selectedUrls = [...tempWaReadySelectedUrls];
  const entries = await Promise.all(selectedUrls.map((u, idx) =>
    prefetchWaImageAsset(u, `Pedido_Listo_Orden_${o.codigo_orden}${selectedUrls.length > 1 ? `_${idx + 1}` : ""}.jpg`)
  ));
  const filesToShare = entries
    .map((entry, idx) => buildShareFileFromWaEntry(entry, `Pedido_Listo_Orden_${o.codigo_orden}${selectedUrls.length > 1 ? `_${idx + 1}` : ""}.jpg`))
    .filter(Boolean);

  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");

  // 1) MÓVIL (Android / iPhone): Web Share Level 2 envía la(s) FOTO(S) REAL(ES) + MENSAJE directo a WhatsApp
  if (isMobile && filesToShare.length > 0 && navigator.canShare) {
    let shareFiles = [];
    try {
      if (navigator.canShare({ files: filesToShare })) shareFiles = filesToShare;
      else if (navigator.canShare({ files: [filesToShare[0]] })) shareFiles = [filesToShare[0]];
    } catch (e) {}
    if (shareFiles.length > 0) {
      try {
        try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(() => {}); } catch (e) {}
        await navigator.share({
          files: shareFiles,
          title: `Pedido Listo — Orden #${o.codigo_orden}`,
          text
        });
        showToast(
          shareFiles.length > 1
            ? `📸 ${shareFiles.length} fotos y aviso listos (el texto también quedó copiado por si necesitas pegarlo).`
            : "📸 Foto y aviso listos (el texto también quedó copiado por si necesitas pegarlo).",
          "ok"
        );
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
        if (err && err.name === "NotAllowedError") {
          showToast("Foto preparada en memoria. Toca 'Enviar con Foto' nuevamente para abrir WhatsApp.", "warn");
          return;
        }
      }
    }
  }

  // 2) PC / ESCRITORIO: Copia la foto real al portapapeles y abre el chat EXACTO del cliente en WhatsApp
  const primaryEntry = entries.find((e) => e && e.blob);
  let copiedImg = false;
  if (primaryEntry) {
    try {
      if (navigator.clipboard && typeof window.ClipboardItem !== "undefined") {
        const pngBlob = primaryEntry.pngBlob || await blobToPngBlob(primaryEntry.blob);
        primaryEntry.pngBlob = pngBlob;
        await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob })]);
        copiedImg = true;
      }
    } catch (e) {}
  }

  if (!copiedImg) {
    const linkBlock = buildWaReadyLinksBlock(selectedUrls);
    if (linkBlock && !text.includes(linkBlock)) {
      text = `${text.trimEnd()}\n\n${linkBlock}`;
    }
  }

  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, "_blank");
  if (copiedImg) {
    const extraNote = selectedUrls.length > 1
      ? `<p style="font-size:12px; margin-top:6px; color:#64748b;">En PC se copió la foto principal. Si deseas enviar las ${selectedUrls.length} fotos a la vez, también puedes activar la casilla de enlaces HD.</p>`
      : "";
    Swal.fire({
      icon: "success",
      title: "¡Foto copiada y chat abierto!",
      html: `<p style="font-size:13.5px;">Abrimos el chat de <strong>${escapeHtml(o.nombre_cliente)}</strong> con el mensaje de <strong>Pedido Listo</strong>.</p><p style="font-size:13.5px; margin-top:8px; color:#059669;"><strong>Solo presiona <kbd>Ctrl + V</kbd> en WhatsApp para pegar la foto del pedido terminado y enviar.</strong></p>${extraNote}`,
      confirmButtonColor: "#542b5e",
      confirmButtonText: "Entendido"
    });
  } else {
    showToast("💬 Chat de WhatsApp abierto con la foto del pedido terminado.", "ok");
  }
}

function renderWaProposalPreview(orderId, isUploading = false) {
  const box = document.getElementById("wa-proposal-preview");
  if (!box) return;
  const imgSrc = tempWaProposalDataUrl || (tempWaProposalDriveUrl ? getCleanDriveImageUrl(tempWaProposalDriveUrl) : "");
  if (!imgSrc) {
    box.className = "wa-proposal-preview-empty";
    box.innerHTML = `<i class="fas fa-palette" style="font-size:18px; color:#a21caf; opacity:0.7;"></i><span>Adjunta aquí la imagen de la propuesta de diseño para enviarla directamente al cliente por WhatsApp.</span>`;
    return;
  }
  const cachedEntry = tempWaProposalDriveUrl ? tempWaMediaCache.get(tempWaProposalDriveUrl) : null;
  const canSendDirect = Boolean(tempWaProposalDataUrl || (cachedEntry && cachedEntry.blob));
  const statusBadge = isUploading
    ? `<span class="badge badge--info"><i class="fas fa-spinner fa-spin"></i> Subiendo respaldo a la nube...</span>`
    : canSendDirect
      ? `<span class="badge badge--ok"><i class="fas fa-check-circle"></i> Imagen lista para enviar directo${tempWaProposalDriveUrl && !tempWaProposalDriveUrl.startsWith("data:") ? " · Respaldada en la nube" : ""}</span>`
      : `<span class="badge badge--plum"><i class="fas fa-link"></i> Foto de la orden seleccionada (se enviará enlace HD al cliente)</span>`;
  box.className = "wa-proposal-preview-filled";
  box.innerHTML = `
    <img src="${escapeHtml(imgSrc)}" alt="Propuesta de diseño" onclick="openLightbox('${escapeHtml(imgSrc)}', 'Propuesta de Diseño')" />
    <div style="flex:1; min-width:0; display:flex; flex-direction:column; gap:5px;">
      <div style="font-weight:700; font-size:12.5px; color:var(--text-brand);">${escapeHtml(tempWaProposalFileName || "Propuesta de diseño")}</div>
      <div>${statusBadge}</div>
      <div style="font-size:11px; color:var(--text-muted); line-height:1.35;">
        ${canSendDirect
          ? "En teléfono abre WhatsApp con la imagen y texto listos. En PC copia la imagen y abre el chat del cliente (solo pega con Ctrl+V)."
          : "Puedes subir la imagen desde tu galería si deseas adjuntar el archivo directo."}
      </div>
    </div>
    <button type="button" class="btn btn--danger btn--xs" onclick="clearWaProposalImage('${orderId}')" title="Quitar imagen"><i class="fas fa-times"></i></button>
  `;
}

async function handleWaProposalImageUpload(orderId, input) {
  const o = getOrderById(orderId);
  const f = input && input.files && input.files[0];
  if (!o || !f) return;
  try {
    const b64 = await compressImageFile(f, 1280, 0.84);
    tempWaProposalDataUrl = b64;
    tempWaProposalFile = f;
    tempWaProposalFileName = `Propuesta_Orden_${o.codigo_orden}.jpg`;
    tempWaProposalDriveUrl = "";
    renderWaProposalPreview(orderId, Boolean(GAS_API_URL));

    if (GAS_API_URL) {
      const ordMeta = { codigoOrden: o.codigo_orden, clienteNombre: o.nombre_cliente };
      const up = await uploadMediaSmart(b64, "referencia", `propuesta_${o.codigo_orden}`, "jpg", ordMeta);
      tempWaProposalDriveUrl = up && up.url ? up.url : b64;
    } else {
      tempWaProposalDriveUrl = b64;
    }
    renderWaProposalPreview(orderId, false);
    refreshWaProposalMessageText(orderId);
  } catch (err) {
    showToast("No se pudo procesar la imagen de propuesta.", "error");
  }
}

function selectExistingPhotoForWaProposal(orderId, idx) {
  const o = getOrderById(orderId);
  if (!o) return;
  const existingPhotos = [...(o.fotos_referencia || []), ...(o.fotos_finales || [])].filter(Boolean);
  const u = existingPhotos[idx];
  if (!u) return;
  tempWaProposalDriveUrl = u;
  tempWaProposalDataUrl = u.startsWith("data:") ? u : "";
  tempWaProposalFile = null;
  tempWaProposalFileName = `Foto_Orden_${o.codigo_orden}_${idx + 1}.jpg`;
  renderWaProposalPreview(orderId, false);
  refreshWaProposalMessageText(orderId);
  if (!tempWaProposalDataUrl) {
    prefetchWaImageAsset(u, tempWaProposalFileName).then((entry) => {
      if (tempWaProposalDriveUrl !== u) return;
      const incLinkEl = document.getElementById("wa-prop-include-link");
      if (incLinkEl && (!entry || !entry.blob)) incLinkEl.checked = true;
      renderWaProposalPreview(orderId, false);
      refreshWaProposalMessageText(orderId);
    }).catch(() => {});
  }
}

function clearWaProposalImage(orderId) {
  tempWaProposalDataUrl = "";
  tempWaProposalFile = null;
  tempWaProposalDriveUrl = "";
  tempWaProposalFileName = "";
  renderWaProposalPreview(orderId, false);
  refreshWaProposalMessageText(orderId);
}

function refreshWaProposalMessageText(orderId) {
  const o = getOrderById(orderId);
  const ta = document.getElementById("wa-send-text");
  if (!o || !ta || tempWaActiveTab !== "propuesta") return;
  const includeLink = Boolean(document.getElementById("wa-prop-include-link")?.checked);
  ta.value = renderWaTemplateForOrder(o, "propuesta", { includeLink, driveUrl: tempWaProposalDriveUrl });
}

function switchWaOrderPreview(orderId, tplKey, btn) {
  const o = getOrderById(orderId);
  if (!o) return;
  tempWaActiveTab = tplKey;
  const propPanel = document.getElementById("wa-proposal-panel");
  if (propPanel) propPanel.classList.toggle("hidden", tplKey !== "propuesta");
  const readyPanel = document.getElementById("wa-ready-photo-panel");
  if (readyPanel) readyPanel.classList.toggle("hidden", tplKey !== "listo");
  if (tplKey === "listo") {
    renderWaReadyPhotoPanel(orderId);
    if (tempWaReadySendPhoto && tempWaReadySelectedUrls.length > 0) {
      prefetchWaReadySelectedPhotos(orderId);
    }
  }
  const ta = document.getElementById("wa-send-text");
  if (ta) {
    const includePropLink = tplKey === "propuesta" && Boolean(document.getElementById("wa-prop-include-link")?.checked);
    const includeReadyLink = tplKey === "listo" && tempWaReadySendPhoto && tempWaReadyIncludeLink;
    ta.value = renderWaTemplateForOrder(o, tplKey, {
      includeLink: includePropLink || includeReadyLink,
      driveUrl: tempWaProposalDriveUrl,
      finalPhotoUrls: tempWaReadySelectedUrls
    });
  }
  const footer = document.getElementById("wa-modal-footer");
  if (footer) footer.innerHTML = renderWaModalFooterButtons(orderId, tplKey);
  if (btn && btn.parentElement) {
    btn.parentElement.querySelectorAll(".pill-tab").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  }
}

async function copyWaProposalImageToClipboard() {
  let pngBlob = null;
  try {
    if (tempWaProposalDataUrl) {
      pngBlob = await dataUrlToPngBlob(tempWaProposalDataUrl);
    } else if (tempWaProposalDriveUrl) {
      const entry = await prefetchWaImageAsset(tempWaProposalDriveUrl, tempWaProposalFileName || "Propuesta.jpg");
      if (entry && entry.blob) {
        pngBlob = entry.pngBlob || await blobToPngBlob(entry.blob);
        entry.pngBlob = pngBlob;
      }
    }
  } catch (e) {}
  if (!pngBlob) {
    showToast("Primero sube o selecciona una imagen de propuesta.", "warn");
    return false;
  }
  try {
    if (navigator.clipboard && typeof window.ClipboardItem !== "undefined") {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob })]);
      showToast("📋 ¡Imagen copiada! Pégala directo en WhatsApp con Ctrl+V.", "ok");
      return true;
    }
  } catch (e) {}
  showToast("Tu navegador no permite copiar imágenes al portapapeles; usa el botón Enviar Propuesta.", "warn");
  return false;
}

function recordProposalSentToOrder(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  const shouldSave = Boolean(document.getElementById("wa-prop-save-order")?.checked);
  const photoToStore = tempWaProposalDriveUrl || tempWaProposalDataUrl;
  if (shouldSave && photoToStore) {
    if (!Array.isArray(o.fotos_referencia)) o.fotos_referencia = [];
    if (!o.fotos_referencia.includes(photoToStore)) {
      o.fotos_referencia.push(photoToStore);
    }
    addBitacoraSystemEntry(
      o,
      "propuesta",
      `${currentUser ? currentUser.nombre : "Equipo"} envió PROPUESTA de diseño al cliente (${o.nombre_cliente}) por WhatsApp.`,
      tempWaProposalDriveUrl && !tempWaProposalDriveUrl.startsWith("data:") ? tempWaProposalDriveUrl : ""
    );
    o.ultima_actualizacion = getLocalDateTimeISO();
    saveDatabase(true, `Propuesta #${o.codigo_orden}`);
    renderApp();
  }
}

async function sendWhatsAppProposalDirect(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  const cc = document.getElementById("wa-send-cc")?.value || "58";
  const phone = normalizePhoneWithCode(document.getElementById("wa-send-phone")?.value || "", cc);
  let text = document.getElementById("wa-send-text")?.value || "";

  if (!tempWaProposalDataUrl && !tempWaProposalDriveUrl) {
    showToast("Adjunta primero la imagen de la propuesta de diseño (botón Subir Propuesta).", "warn");
    return;
  }

  recordProposalSentToOrder(orderId);

  let blobToUse = null;
  let cachedEntry = null;
  if (tempWaProposalDataUrl) {
    blobToUse = dataUrlToBlob(tempWaProposalDataUrl);
  } else if (tempWaProposalDriveUrl) {
    cachedEntry = await prefetchWaImageAsset(tempWaProposalDriveUrl, tempWaProposalFileName || `Propuesta_Orden_${o.codigo_orden}.jpg`);
    if (cachedEntry && cachedEntry.blob) blobToUse = cachedEntry.blob;
  }

  // 1) MÓVIL (Android / iPhone): Web Share Level 2 envía la IMAGEN REAL + MENSAJE directo a WhatsApp
  if (blobToUse) {
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
    try {
      const imgFile = new File([blobToUse], tempWaProposalFileName || `Propuesta_Orden_${o.codigo_orden}.jpg`, { type: blobToUse.type || "image/jpeg" });
      if (isMobile && navigator.canShare && navigator.canShare({ files: [imgFile] })) {
        try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(() => {}); } catch (e) {}
        await navigator.share({
          files: [imgFile],
          title: `Propuesta de Diseño — Orden #${o.codigo_orden}`,
          text
        });
        showToast("🎨 Propuesta enviada (el texto también quedó copiado por si necesitas pegarlo).", "ok");
        return;
      }
    } catch (err) {
      if (err && err.name === "AbortError") return;
      if (err && err.name === "NotAllowedError") {
        showToast("Imagen cargada en memoria. Toca 'Enviar Propuesta' una vez más para abrir WhatsApp.", "warn");
        return;
      }
    }

    // 2) PC / ESCRITORIO: Copia la imagen real al portapapeles y abre el chat EXACTO del cliente en WhatsApp
    let copiedImg = false;
    try {
      if (navigator.clipboard && typeof window.ClipboardItem !== "undefined") {
        const pngBlob = (cachedEntry && cachedEntry.pngBlob) || await blobToPngBlob(blobToUse);
        if (cachedEntry) cachedEntry.pngBlob = pngBlob;
        await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob })]);
        copiedImg = true;
      }
    } catch (e) {}

    if (!copiedImg && tempWaProposalDriveUrl && !tempWaProposalDriveUrl.startsWith("data:")) {
      const shareUrl = getClientShareableDriveUrl(tempWaProposalDriveUrl);
      if (shareUrl && !text.includes(shareUrl)) {
        text = `${text}\n\n🖼️ *Ver propuesta de diseño:* ${shareUrl}`;
      }
    }
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, "_blank");
    if (copiedImg) {
      Swal.fire({
        icon: "success",
        title: "¡Imagen copiada y chat abierto!",
        html: `<p style="font-size:13.5px;">Abrimos el chat de <strong>${escapeHtml(o.nombre_cliente)}</strong> con el mensaje de <strong>PROPUESTA</strong> listo.</p><p style="font-size:13.5px; margin-top:8px; color:#542b5e;"><strong>Solo presiona <kbd>Ctrl + V</kbd> en WhatsApp para pegar la imagen y enviar.</strong></p>`,
        confirmButtonColor: "#542b5e",
        confirmButtonText: "Entendido"
      });
    } else {
      showToast("💬 Chat de WhatsApp abierto con tu propuesta.", "ok");
    }
    return;
  }

  // 3) RESPUESTA ALTERNA (sin acceso directo al binario): incluir enlace público HD y abrir chat del cliente
  const shareUrl = getClientShareableDriveUrl(tempWaProposalDriveUrl);
  if (shareUrl && !text.includes(shareUrl)) {
    text = `${text}\n\n🖼️ *Ver propuesta de diseño:* ${shareUrl}`;
  }
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, "_blank");
  showToast("💬 Chat del cliente abierto con el enlace HD de la propuesta.", "ok");
}

function launchWhatsAppFromModal(orderId, isProposalFallback = false) {
  const cc = document.getElementById("wa-send-cc")?.value || "58";
  const phone = normalizePhoneWithCode(document.getElementById("wa-send-phone")?.value || "", cc);
  let text = document.getElementById("wa-send-text")?.value || "";
  if (isProposalFallback && orderId) {
    recordProposalSentToOrder(orderId);
    const shareUrl = getClientShareableDriveUrl(tempWaProposalDriveUrl);
    if (shareUrl && !text.includes(shareUrl)) {
      text = `${text}\n\n🖼️ *Ver propuesta de diseño:* ${shareUrl}`;
    }
  }
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, "_blank");
}

function openWhatsAppTemplatesModal() {
  const t = getWhatsAppTemplates();
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--lg">
        <div class="modal-header"><h3><i class="fab fa-whatsapp"></i> Personalizar Mensajes Predeterminados de WhatsApp</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="wa-tpl-form" class="modal-body" onsubmit="saveWhatsAppTemplatesModal(event)">
          <div style="font-size:12px; color:var(--text-muted); background:var(--bg-subtle); padding:10px; border-radius:10px;">
            Variables disponibles: <code>{cliente}</code> <code>{codigo}</code> <code>{trabajo}</code> <code>{items}</code> <code>{entrega}</code> <code>{total}</code> <code>{total_bs}</code> <code>{abonado}</code> <code>{saldo}</code> <code>{saldo_bs}</code> <code>{propuesta_link}</code> <code>{foto_final_link}</code>
          </div>
          <div class="form-field"><label>Código de País por Defecto</label><select id="wat-cc" class="form-select">${COUNTRY_CODES.map((c) => `<option value="${c.code}" ${c.code === (db.config.codigoPaisDefault || "58") ? "selected" : ""}>${c.label}</option>`).join("")}</select></div>
          <div class="form-field"><label>1. Plantilla Cotización</label><textarea id="wat-cot" class="form-textarea" style="min-height:105px;">${escapeHtml(t.cotizacion)}</textarea></div>
          <div class="form-field"><label>2. Plantilla PROPUESTA (Propuesta de Diseño con Imagen)</label><textarea id="wat-prop" class="form-textarea" style="min-height:105px;">${escapeHtml(t.propuesta)}</textarea></div>
          <div class="form-field"><label>3. Plantilla Confirmación de Pedido</label><textarea id="wat-conf" class="form-textarea" style="min-height:105px;">${escapeHtml(t.confirmacion)}</textarea></div>
          <div class="form-field"><label>4. Plantilla Pedido Listo / Retiro</label><textarea id="wat-listo" class="form-textarea" style="min-height:95px;">${escapeHtml(t.listo)}</textarea></div>
        </form>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="submit" form="wa-tpl-form" class="btn btn--berry"><i class="fas fa-save"></i> Guardar Plantillas</button></div>
      </div>
    </div>
  `);
}

function saveWhatsAppTemplatesModal(e) {
  e.preventDefault();
  db.config.codigoPaisDefault = document.getElementById("wat-cc").value;
  db.config.wa_templates = {
    cotizacion: document.getElementById("wat-cot").value,
    propuesta: document.getElementById("wat-prop").value,
    confirmacion: document.getElementById("wat-conf").value,
    listo: document.getElementById("wat-listo").value
  };
  saveDatabase(true, "Plantillas WhatsApp");
  closeModal();
  showToast("Plantillas de WhatsApp guardadas (incluyendo PROPUESTA).", "ok");
}

function printOrderBudgetPdf(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  const logoAbs = new URL("./logo_bauhaus.jpg", window.location.href).href;
  const html = `<!doctype html><html lang="es"><head><meta charset="UTF-8" /><title>Bauhaus Craft — Orden #${escapeHtml(o.codigo_orden)}</title><style>body{font-family:'Segoe UI',Arial,sans-serif;color:#26172b;padding:28px;max-width:780px;margin:0 auto}.head{display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid #542b5e;padding-bottom:14px;margin-bottom:18px}.brand{display:flex;align-items:center;gap:14px}.brand img{width:68px;height:68px;border-radius:14px;object-fit:cover;border:2px solid #a66aa8}.code{background:#f7f1fa;border:1.5px solid #a66aa8;color:#542b5e;padding:8px 14px;border-radius:10px;font-weight:800}.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;background:#f9f6fb;padding:12px;border-radius:10px;margin-bottom:16px;font-size:13px}table{width:100%;border-collapse:collapse;font-size:13px}th{background:#542b5e;color:#fff;padding:8px 10px;text-align:left}td{padding:8px 10px;border-bottom:1px solid #e3d2ea}.tot{margin-top:16px;text-align:right;font-size:14px}.big{font-size:18px;font-weight:800;color:#92365e}</style></head><body><div class="head"><div class="brand"><img src="${logoAbs}" /><div><h1 style="margin:0;color:#542b5e;font-size:21px;">BAUHAUS CRAFT</h1><div style="font-size:12px;color:#7c6883;">Papelería Creativa · Madera · Vinil · Cartulinas · Encuadernados · Displays</div></div></div><div class="code">ORDEN #${escapeHtml(o.codigo_orden)}</div></div><div class="grid"><div><strong>Cliente:</strong> ${escapeHtml(o.nombre_cliente)}</div><div><strong>Teléfono:</strong> ${escapeHtml(o.telefono_cliente || "—")}</div><div><strong>Tomado:</strong> ${formatShortDate(o.fecha_toma_pedido)}</div><div><strong>Entrega:</strong> ${formatShortDate(o.fecha_entrega)} (${escapeHtml(o.hora_entrega || "")})</div></div><table><thead><tr><th>Trabajo</th><th>Cant.</th><th style="text-align:right;">Subtotal USD</th></tr></thead><tbody>${(o.items || []).map((it) => `<tr><td><strong>${escapeHtml(it.nombre)}</strong></td><td>${it.por_cantidad ? it.cantidad : 1}</td><td style="text-align:right;">${fmtUsd(it.subtotal)}</td></tr>`).join("")}</tbody></table>${o.descripcion ? `<p style="font-size:12.5px;margin-top:10px;"><strong>Detalles:</strong> ${escapeHtml(o.descripcion)}</p>` : ""}<div class="tot"><div>Total: <strong>${fmtUsd(o.precio_venta)}</strong> (${fmtBs(o.precio_venta)})</div><div>Abonado: <strong>${fmtUsd(o.monto_abonado)}</strong></div><div class="big">Saldo Pendiente: ${fmtUsd(o.saldo_pendiente)} (${fmtBs(o.saldo_pendiente)})</div></div></body></html>`;
  const w = window.open("", "_blank");
  if (!w) return;
  w.document.write(html);
  w.document.close();
  setTimeout(() => w.print(), 350);
  if (GAS_API_URL) callGasApi({ action: "save_order_pdf", html, orderId: o.id_orden, codigoOrden: o.codigo_orden, clienteNombre: o.nombre_cliente, fileName: `${o.nombre_cliente}_Orden_${o.codigo_orden}`, orderDate: o.fecha_toma_pedido }).catch(() => {});
}

function isCloudflareBackendUrl(url = GAS_API_URL) {
  return String(url || "").toLowerCase().includes("workers.dev");
}

function getBauhausAuthToken() {
  try {
    return (sessionStorage.getItem(AUTH_TOKEN_KEY) || localStorage.getItem(AUTH_TOKEN_KEY) || "").trim();
  } catch (e) {
    return "";
  }
}

function setBauhausAuthToken(token, persist = true) {
  const clean = String(token || "").trim();
  try {
    if (!clean) {
      clearBauhausAuthToken();
      return;
    }
    sessionStorage.setItem(AUTH_TOKEN_KEY, clean);
    if (persist) {
      safeStorageSet(AUTH_TOKEN_KEY, clean);
    } else {
      safeStorageRemove(AUTH_TOKEN_KEY);
    }
  } catch (e) {}
}

function clearBauhausAuthToken() {
  try { sessionStorage.removeItem(AUTH_TOKEN_KEY); } catch (e) {}
  safeStorageRemove(AUTH_TOKEN_KEY);
}

let authExpiredPromptOpen = false;
function handleExpiredAuthSession(reasonMsg) {
  clearBauhausAuthToken();
  const prevUserName = currentUser ? currentUser.nombre : "";
  safeStorageRemove(SESSION_KEY);
  currentUser = null;
  knownBitacoraIdsSet = null;
  clearInterval(liveTickerInterval);
  clearInterval(cloudPollInterval);
  clearTimeout(cloudRetryTimer);
  dismissLiveActivityBanner();
  renderLoginScreen();
  if (prevUserName) prefillLoginUser(prevUserName);
  loadPublicLoginProfiles();

  if (!authExpiredPromptOpen) {
    authExpiredPromptOpen = true;
    const msg = hasUnsyncedLocalChanges
      ? "Tu sesión expiró. Tus borradores y cambios locales están protegidos en este equipo; vuelve a ingresar tu PIN para sincronizar."
      : (reasonMsg || "Tu sesión expiró o requiere verificación de seguridad. Vuelve a ingresar con tu PIN.");
    Swal.fire({
      icon: "info",
      title: "Sesión cerrada por seguridad",
      text: msg,
      confirmButtonColor: "#542b5e",
      confirmButtonText: "Iniciar sesión"
    }).finally(() => { authExpiredPromptOpen = false; });
  }
}

async function loadPublicLoginProfiles() {
  if (!GAS_API_URL || !isCloudflareBackendUrl(GAS_API_URL)) return;
  try {
    const res = await callGasApi({ action: "get_login_profiles" }, 12000);
    if (res && res.success && res.data && Array.isArray(res.data.profiles) && res.data.profiles.length > 0) {
      window.__publicLoginProfiles = res.data.profiles.map((p) => ({
        ...p,
        pin: "",
        has_pin: true,
        activo: true
      }));
      if (!currentUser) renderLoginScreen();
    }
  } catch (e) {}
}

function getBauhausDeviceId() {
  const key = "BAUHAUS_CRAFT_DEVICE_ID_V1";
  try {
    let id = localStorage.getItem(key);
    if (!id) {
      const ua = navigator.userAgent || "";
      const plat = /iPhone|iPad/i.test(ua) ? "iOS" : (/Android/i.test(ua) ? "Android" : (/Windows/i.test(ua) ? "Windows" : "Web"));
      id = `${plat}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      localStorage.setItem(key, id);
    }
    return id;
  } catch (e) {
    return "Web-Client";
  }
}

function reportBauhausDeviceSession(user, isManualLogin = false) {
  if (!user || !user.id_usuario || !isCloudflareBackendUrl(GAS_API_URL)) return;
  try {
    const tokKey = "BAUHAUS_CRAFT_SESSION_TOKEN_V1";
    let tok = sessionStorage.getItem(tokKey);
    if (!tok || isManualLogin) {
      tok = `BC-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem(tokKey, tok);
    }
    callGasApi({
      action: "claim_user_session",
      userId: user.id_usuario,
      userName: user.nombre || "",
      userRol: user.rol || "",
      sessionToken: tok,
      deviceId: getBauhausDeviceId(),
      appVersion: CURRENT_APP_VERSION
    }, 10000).catch(() => {});
  } catch (e) {}
}

async function uploadMediaBinaryToCloudflare(file, opts = {}) {
  if (!GAS_API_URL || !isCloudflareBackendUrl(GAS_API_URL)) return null;
  const isVid = String(file.type || "").toLowerCase().startsWith("video/");
  const maxBytes = isVid ? 50 * 1024 * 1024 : 15 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error(`El archivo supera el límite permitido (${isVid ? "50 MB" : "15 MB"}).`);
  }
  const token = getBauhausAuthToken();
  if (!token) {
    handleExpiredAuthSession("Inicia sesión con tu PIN para subir archivos.");
    throw new Error("Sesión requerida para subir archivos.");
  }
  const base = GAS_API_URL.replace(/\/+$/, "");
  const fd = new FormData();
  const ext = opts.ext || (file.name && file.name.includes(".") ? file.name.split(".").pop().toLowerCase() : "bin");
  const fileName = `${opts.prefix || "media"}_${Date.now()}.${ext}`;
  fd.append("file", file, fileName);
  fd.append("fileName", fileName);
  fd.append("mimeType", file.type || (ext === "jpg" || ext === "jpeg" ? "image/jpeg" : "video/mp4"));
  if (opts.subfolder) fd.append("subfolder", opts.subfolder);
  if (opts.codigoOrden) fd.append("codigoOrden", String(opts.codigoOrden));
  if (opts.clienteNombre) fd.append("clienteNombre", String(opts.clienteNombre));
  if (opts.orderFolder) fd.append("orderFolder", String(opts.orderFolder));
  const res = await fetch(`${base}/api/upload`, {
    method: "POST",
    headers: { "Authorization": `Bearer ${token}` },
    body: fd
  });
  let json = null;
  try { json = await res.json(); } catch (e) {}
  if (res.status === 401) {
    handleExpiredAuthSession((json && json.error) || "Tu sesión expiró.");
    throw new Error((json && json.error) || "Sesión expirada.");
  }
  if (res.ok && json && json.success && json.data && json.data.url) {
    return { url: json.data.url, storedInDrive: true, isVideo: Boolean(json.data.isVideo) };
  }
  throw new Error((json && json.error) || `Error subiendo archivo (HTTP ${res.status})`);
}

async function refreshCloudStorageInfoPanel() {
  const el = document.getElementById("bc-cf-storage-panel");
  if (!el || !GAS_API_URL || !isCloudflareBackendUrl(GAS_API_URL)) return;
  try {
    const res = await callGasApi({ action: "get_drive_info" }, 12000);
    const d = res && res.success && res.data ? res.data : null;
    if (!d) return;
    const pct = Math.min(100, Number(d.storageUsedPct) || 0);
    const barColor = pct >= 85 ? "#dc2626" : (pct >= 65 ? "#d97706" : "#16a34a");
    el.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; font-size:12px;">
        <strong><i class="fas fa-bolt" style="color:#92365e;"></i> Nube Cloudflare D1 + R2 (10 GB Gratis)</strong>
        <span class="mono" style="font-weight:700; color:${barColor};">${Number(d.storageUsedGb || 0).toFixed(3)} GB / ${d.storageLimitGb || 10} GB (${pct.toFixed(2)}%)</span>
      </div>
      <div style="height:7px; background:var(--border-subtle); border-radius:99px; overflow:hidden; margin:6px 0;">
        <div style="height:100%; width:${Math.max(pct, d.mediaFilesCount > 0 ? 1.5 : 0)}%; background:${barColor}; border-radius:99px;"></div>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; font-size:11.5px; color:var(--text-muted);">
        <span>📁 ${d.orderFoldersCount || 0} carpetas · 🖼️ ${d.mediaFilesCount || 0} archivos · 📄 ${d.pdfFilesCount || 0} PDFs · 🛡️ ${d.backupsCount || 0} respaldos</span>
        <a href="${escapeHtml(d.rootFolderUrl || (GAS_API_URL.replace(/\/+$/, "") + "/explorer"))}" target="_blank" rel="noopener" class="btn btn--plum btn--xs" style="text-decoration:none;"><i class="fas fa-folder-open"></i> Explorador Visual</a>
      </div>
    `;
  } catch (e) {
    el.innerHTML = `<span style="font-size:11.5px; color:var(--text-muted);">Cloudflare R2 activo · <a href="${escapeHtml(GAS_API_URL.replace(/\/+$/, "") + "/explorer")}" target="_blank" rel="noopener">Abrir Explorador Visual</a></span>`;
  }
}

function openCloudSyncModal() {
  const recycleCount = (db.papelera_respaldo || []).length;
  const storageRep = getLocalStorageUsageReport();
  const syncStatusHtml = !GAS_API_URL
    ? `<span class="badge badge--muted">Modo Local (sin Google Sheets)</span>`
    : lastCloudSyncError
      ? `<span class="badge badge--danger"><i class="fas fa-triangle-exclamation"></i> Error: ${escapeHtml(lastCloudSyncError.slice(0, 80))}</span>`
      : hasUnsyncedLocalChanges
        ? `<span class="badge badge--warn"><i class="fas fa-clock"></i> Cambios pendientes por subir (${dirtyTabsSet.size} pestaña/s)</span>`
        : `<span class="badge badge--ok"><i class="fas fa-check-circle"></i> Sincronizado · Rev. R${lastKnownCloudRevision || 0} · ${escapeHtml(lastCloudSyncTime)}</span>`;

  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--lg">
        <div class="modal-header"><h3><i class="fas fa-cloud"></i> ${isCloudflareBackendUrl() ? "Nube Cloudflare D1 + R2" : "Google Sheets"}, Caché Remota, Correlativo y Respaldos</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <div class="modal-body">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            ${syncStatusHtml}
            <span class="mono" style="font-size:11.5px; color:var(--text-muted);">Versión ${CURRENT_APP_VERSION}</span>
          </div>
          ${isCloudflareBackendUrl() ? `<div id="bc-cf-storage-panel" class="mat-bom-box" style="margin-bottom:0; border-color:rgba(146,54,94,0.32);"><span style="font-size:12px; color:var(--text-muted);"><i class="fas fa-spinner fa-spin"></i> Consultando almacenamiento en Cloudflare R2...</span></div>` : ""}

          ${(localStorageQuotaDegraded || storageRep.totalKb > 3500) ? `
            <div class="alert-banner alert-banner--info" style="margin-bottom:0;">
              <div style="font-size:12px; line-height:1.45;">
                <strong><i class="fas fa-hard-drive" style="color:#0284c7;"></i> Protección IndexedDB Activa (Google Sheets tiene espacio libre):</strong><br/>
                El límite de 5 MB de <code>localStorage</code> del navegador está casi lleno (Bauhaus: <strong>${storageRep.bauhausKb} KB</strong>${storageRep.otherKb > 0 ? ` · Otras apps en este mismo dominio: <strong>${storageRep.otherKb} KB</strong>` : ""}). Bauhaus Craft usa respaldo automático en <strong>IndexedDB</strong> y sigue sincronizando con Google Sheets sin interrupciones.
              </div>
              <button type="button" class="btn btn--outline btn--xs" onclick="clearBauhausLocalCacheOnly()">Liberar Caché Local</button>
            </div>
          ` : `
            <div style="font-size:11.5px; color:var(--text-muted); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
              <span><i class="fas fa-database"></i> Caché navegador: Bauhaus <strong>${storageRep.bauhausKb} KB</strong>${storageRep.otherKb > 0 ? ` · Otras apps del dominio: <strong>${storageRep.otherKb} KB</strong>` : ""} · Respaldo IndexedDB activo</span>
            </div>
          `}

          <div class="mat-bom-box">
            <strong style="color:var(--text-brand);"><i class="fas fa-link"></i> URL del Servidor Nube (Cloudflare Worker o Apps Script)</strong>
            <input id="gas-url-input" class="form-input mono" style="font-size:12px;" placeholder="https://bauhaus-api.bauhauscraft1.workers.dev" value="${escapeHtml(GAS_API_URL)}" />
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn--berry btn--sm" onclick="saveAndTestGasUrl()"><i class="fas fa-plug"></i> Guardar y Conectar</button>
              ${GAS_API_URL ? `
                <button type="button" class="btn btn--plum btn--sm" onclick="manualPushAllFromModal()"><i class="fas fa-cloud-arrow-up"></i> Subir Todo</button>
                <button type="button" class="btn btn--outline btn--sm" onclick="pullFromCloud(false, { forceRead: true })"><i class="fas fa-cloud-arrow-down"></i> Descargar de Nube</button>
              ` : ""}
              <button type="button" class="btn btn--outline btn--sm" onclick="closeModal(); forceAppRefresh(true);"><i class="fas fa-broom"></i> Depurar Caché (Este Equipo)</button>
            </div>
          </div>

          ${isManager(currentUser) ? `
            <div class="mat-bom-box" style="border-color:rgba(146,54,94,0.38); background:var(--bc-lilac-bg);">
              <strong style="color:var(--text-brand);"><i class="fas fa-satellite-dish"></i> Despliegue Remoto y Control de Sesiones Activas</strong>
              <div style="font-size:12px; color:var(--text-secondary); line-height:1.45;">
                Cuando subas una actualización, puedes ordenar a todos los teléfonos y PCs abiertos que <strong>depuren su caché y recarguen</strong> la versión <strong>${CURRENT_APP_VERSION}</strong>, o cerrarles la sesión remotamente (sin cerrar la tuya) para que entren con todo limpio.
              </div>
              <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:4px;">
                <button type="button" class="btn btn--plum btn--sm" onclick="closeModal(); triggerRemoteUpdateForAll();"><i class="fas fa-arrows-rotate"></i> Forzar Actualización y Depurar Caché en Todos</button>
                <button type="button" class="btn btn--danger btn--sm" onclick="closeModal(); forceLogoutAllOtherUsers();"><i class="fas fa-user-slash"></i> Cerrar Sesión a Todos (Menos a Mí)</button>
              </div>
            </div>
          ` : ""}

          <div class="mat-bom-box">
            <strong style="color:var(--text-brand);"><i class="fas fa-hashtag"></i> Siguiente Número Correlativo de Orden</strong>
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
              <input id="cfg-correlativo-next" type="number" min="1" step="1" class="form-input mono" style="width:130px;" value="${Number(db.config.correlativoOrden || 1)}" />
              <button type="button" class="btn btn--plum btn--sm" onclick="saveCorrelativoSetting()">Actualizar (Próxima: #${formatOrderCode(db.config.correlativoOrden || 1)})</button>
            </div>
          </div>

          <div class="form-grid">
            <div class="card" style="padding:12px;">
              <strong style="font-size:13px;"><i class="fas fa-shield-halved"></i> Respaldos y JSON</strong>
              <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:8px;">
                ${GAS_API_URL ? `<button type="button" class="btn btn--plum btn--xs" onclick="openCloudBackupsModal()"><i class="fas fa-clock-rotate-left"></i> Respaldos Nube</button>` : ""}
                <button type="button" class="btn btn--outline btn--xs" onclick="exportLocalJsonBackup()">Exportar JSON</button>
                <label class="btn btn--outline btn--xs" style="cursor:pointer;">Importar JSON<input type="file" accept=".json" style="display:none;" onchange="importLocalJsonBackup(this)" /></label>
              </div>
            </div>
            <div class="card" style="padding:12px;">
              <strong style="font-size:13px;"><i class="fas fa-trash-arrow-up"></i> Papelera (${recycleCount})</strong>
              <div style="margin-top:8px;"><button type="button" class="btn btn--warning btn--xs" onclick="openRecycleBinModal()">Abrir Papelera</button></div>
            </div>
          </div>

          ${isManager(currentUser) ? `
            <div class="mat-bom-box" style="border-color:rgba(220,38,38,0.35);">
              <strong style="color:#dc2626;"><i class="fas fa-broom"></i> Opciones de Reset Limpio (Arrancar desde Cero)</strong>
              <div style="font-size:12px; color:var(--text-secondary); line-height:1.45;">
                Los cambios se guardan de forma permanente en este dispositivo y en Google Sheets para todo el equipo.
              </div>
              <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:4px;">
                <button type="button" class="btn btn--warning btn--sm" onclick="confirmResetDemoData()"><i class="fas fa-rotate-left"></i> Reiniciar Operaciones (#001 · Conserva Inventario)</button>
                <button type="button" class="btn btn--danger btn--sm" onclick="confirmFullFactoryReset()"><i class="fas fa-trash-can"></i> Reset Total en Cero (Borra también Inventario y Catálogo)</button>
              </div>
            </div>
          ` : ""}
        </div>
        <div class="modal-footer"><button type="button" class="btn btn--plum" onclick="closeModal()">Cerrar</button></div>
      </div>
    </div>
  `);
  if (isCloudflareBackendUrl()) refreshCloudStorageInfoPanel();
}

async function manualPushAllFromModal() {
  showToast("Subiendo respaldo completo a Google Sheets...", "ok");
  const ok = await flushCloudPush(true, "Subida completa manual");
  if (ok) {
    showToast("✅ Todos los datos se guardaron en Google Sheets.", "ok");
    openCloudSyncModal();
  } else {
    showToast("No se pudo subir a Sheets: " + (lastCloudSyncError || "Error de conexión"), "error");
  }
}

async function openCloudBackupsModal() {
  if (!GAS_API_URL) { showToast("Conecta Google Sheets primero.", "warn"); return; }
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--lg">
        <div class="modal-header"><h3><i class="fas fa-clock-rotate-left"></i> Respaldos Automáticos en la Nube</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <div class="modal-body" id="cloud-backups-body">
          <div style="text-align:center; padding:26px; color:var(--text-muted);"><i class="fas fa-spinner fa-spin"></i> Consultando respaldos en Google Sheets / Drive...</div>
        </div>
        <div class="modal-footer" style="justify-content:space-between;">
          <button type="button" class="btn btn--berry btn--sm" onclick="createCloudBackupNow()"><i class="fas fa-plus"></i> Crear Respaldo Ahora</button>
          <button type="button" class="btn btn--outline" onclick="openCloudSyncModal()">Volver</button>
        </div>
      </div>
    </div>
  `);
  try {
    const res = await callGasApi({ action: "list_backups" }, 22000);
    const list = (res && res.success && res.data && Array.isArray(res.data.backups)) ? res.data.backups : [];
    const box = document.getElementById("cloud-backups-body");
    if (!box) return;
    if (!list.length) {
      box.innerHTML = `<p style="text-align:center; padding:24px; color:var(--text-muted);">No hay respaldos en la nube todavía. Pulsa "Crear Respaldo Ahora".</p>`;
      return;
    }
    box.innerHTML = `
      <div style="font-size:12px; color:var(--text-muted); margin-bottom:6px;">Se guardan automáticamente copias en Google Drive y en la hoja <code>Respaldos_Nube</code>.</div>
      <div style="display:flex; flex-direction:column; gap:8px; max-height:52dvh; overflow:auto;">
        ${list.slice(0, 30).map((b) => `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:10px 12px; border-radius:11px; background:var(--bg-subtle); border:1px solid var(--border-subtle);">
            <div style="min-width:0;">
              <div style="font-weight:800; font-size:12.5px;"><span class="badge badge--plum">R${Number(b.revision) || 0}</span> ${escapeHtml(b.motivo || b.id_respaldo)}</div>
              <div class="mono" style="font-size:11px; color:var(--text-muted); margin-top:2px;">${escapeHtml(cleanDateISO(b.fecha_hora, true))} · ${escapeHtml(b.autor || "Sistema")} · ${escapeHtml(b.resumen || "")}</div>
            </div>
            ${b.recuperable ? `<button type="button" class="btn btn--outline btn--xs" onclick="restoreCloudBackupFromUi('${escapeHtml(b.id_respaldo)}')">Restaurar</button>` : ""}
          </div>
        `).join("")}
      </div>
    `;
  } catch (err) {
    const box = document.getElementById("cloud-backups-body");
    if (box) box.innerHTML = `<p style="color:#dc2626; padding:16px;">Error consultando respaldos: ${escapeHtml(err.message || String(err))}</p>`;
  }
}

async function createCloudBackupNow() {
  if (!GAS_API_URL) return;
  showToast("Creando respaldo en Google Drive...", "ok");
  try {
    if (hasUnsyncedLocalChanges) await flushCloudPush(false, "Previo a respaldo manual");
    const res = await callGasApi({ action: "create_backup", reason: "Respaldo manual", actor: currentUser ? currentUser.nombre : "Admin" }, 28000);
    if (res && res.success) {
      showToast("✅ Respaldo creado en Google Drive.", "ok");
      openCloudBackupsModal();
    } else throw new Error((res && res.error) || "Error creando respaldo");
  } catch (err) {
    showToast("Error: " + (err.message || err), "error");
  }
}

async function restoreCloudBackupFromUi(backupId) {
  const conf = await Swal.fire({
    icon: "warning",
    title: "¿Restaurar este respaldo?",
    text: `Se restaurará el estado guardado en ${backupId} (antes se crea automáticamente un respaldo de seguridad del estado actual).`,
    showCancelButton: true,
    confirmButtonColor: "#542b5e",
    cancelButtonText: "Cancelar",
    confirmButtonText: "Sí, restaurar"
  });
  if (!conf.isConfirmed) return;
  showToast("Restaurando respaldo en Google Sheets...", "ok");
  try {
    const res = await callGasApi({ action: "restore_backup", backupId, actor: currentUser ? currentUser.nombre : "Admin" }, 30000);
    if (res && res.success && res.data && res.data.serverState) {
      hydrateDbFromSheets(res.data.serverState);
      lastKnownCloudRevision = Number(res.data.revision) || lastKnownCloudRevision;
      safeStorageSet(CLOUD_REV_KEY, String(lastKnownCloudRevision));
      const ser = serializeDbForSheets(db);
      Object.keys(ser).forEach((k) => { lastSyncedTabHashes[k] = quickStrHash(JSON.stringify(ser[k])); });
      baseRecordDigests = snapshotBaseDigestsFromDb(db);
      dirtyTabsSet.clear();
      explicitDeletedIds = {};
      hasUnsyncedLocalChanges = false;
      safeStorageRemove(DIRTY_FLAG_KEY);
      saveSyncMeta();
      closeModal();
      renderApp();
      showToast("✅ Respaldo restaurado con éxito.", "ok");
    } else throw new Error((res && res.error) || "No se pudo restaurar");
  } catch (err) {
    Swal.fire({ icon: "error", title: "Error al restaurar", text: err.message || String(err), confirmButtonColor: "#542b5e" });
  }
}

function saveCorrelativoSetting() {
  const n = Math.max(1, parseInt(document.getElementById("cfg-correlativo-next")?.value, 10) || 1);
  db.config.correlativoOrden = n;
  saveDatabase(true, `Correlativo -> ${formatOrderCode(n)}`);
  openCloudSyncModal();
  showToast(`Próxima orden será #${formatOrderCode(n)}.`, "ok");
}

async function saveAndTestGasUrl() {
  const raw = (document.getElementById("gas-url-input")?.value || "").trim().replace(/\/+$/, "");
  if (!raw) { GAS_API_URL = ""; safeStorageRemove(GAS_URL_KEY); updateCloudSyncBadge("local", "Modo Borrador"); openCloudSyncModal(); return; }
  const isValidGas = raw.includes("script.google.com/macros/s/") && raw.endsWith("/exec");
  const isValidCloud = /^https:\/\/[a-z0-9.-]+/i.test(raw) && (raw.includes("workers.dev") || !raw.includes("script.google.com"));
  if (!isValidGas && !isValidCloud) {
    Swal.fire({ icon: "warning", title: "URL inválida", text: "Ingresa la URL de tu servidor Cloudflare (https://...workers.dev) o Google Apps Script terminada en /exec.", confirmButtonColor: "#542b5e" });
    return;
  }
  GAS_API_URL = raw; safeStorageSet(GAS_URL_KEY, raw);
  updateCloudSyncBadge("syncing", "Conectando...");
  try {
    const res = await callGasApi({ action: "ping" }, 15000);
    if (res && res.success) {
      updateCloudSyncBadge("online", isCloudflareBackendUrl(raw) ? "Nube Cloudflare" : "Sheets Conectado");
      showToast(isCloudflareBackendUrl(raw) ? "✅ ¡Conectado a Cloudflare D1 + R2!" : "✅ ¡Conectado a Google Sheets y Drive!", "ok");
      await pullFromCloud(false);
      openCloudSyncModal();
    } else {
      throw new Error((res && res.error) || "Respuesta inválida del servidor");
    }
  } catch (err) {
    updateCloudSyncBadge("error", "Error Nube");
    Swal.fire({
      icon: "error",
      title: "No se pudo conectar al servidor nube",
      html: `<p style="font-size:13px; text-align:left; line-height:1.5;">${escapeHtml(err.message || String(err))}</p>`,
      confirmButtonColor: "#542b5e"
    });
  }
}

function openRecycleBinModal() {
  const list = db.papelera_respaldo || [];
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box">
        <div class="modal-header"><h3><i class="fas fa-trash-arrow-up"></i> Papelera de Recuperación</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <div class="modal-body">
          ${!list.length ? `<p style="text-align:center; padding:24px; color:var(--text-muted);">Papelera vacía.</p>` : list.map((item) => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:9px 12px; border-radius:10px; background:var(--bg-subtle);">
              <div><span class="badge badge--plum">${escapeHtml(item.tipo_entidad)}</span> <strong>${escapeHtml(item.etiqueta)}</strong><div style="font-size:11px; color:var(--text-muted);">${escapeHtml(item.eliminado_por)} · ${escapeHtml(item.fecha_eliminacion)}</div></div>
              <button type="button" class="btn btn--success btn--xs" onclick="restoreFromRecycleBin('${item.id_eliminado}')">Restaurar</button>
            </div>
          `).join("")}
        </div>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="openCloudSyncModal()">Volver</button></div>
      </div>
    </div>
  `);
}

function restoreFromRecycleBin(delId) {
  const idx = (db.papelera_respaldo || []).findIndex((x) => x.id_eliminado === delId);
  if (idx === -1) return;
  const entry = db.papelera_respaldo[idx];
  const d = entry.datos || {};
  if (entry.tipo_entidad === "material") {
    db.materiales.unshift(d);
    if (d && d.id_material && typeof setMaterialLifecycleMeta === "function") setMaterialLifecycleMeta(d.id_material, d);
  }
  else if (entry.tipo_entidad === "trabajo_catalogo") db.plantillas_productos.unshift(d);
  else if (entry.tipo_entidad === "finanza") {
    db.finanzas.unshift(d);
    if (d.orden_id) {
      reconcileOrderBalanceFromLedger(d.orden_id);
      reconcileManualCxcFromLedger(d.orden_id);
      reconcileCxpFromLedger(d.orden_id);
    }
  } else if (entry.tipo_entidad === "transferencia" && Array.isArray(d.legs)) {
    d.legs.forEach((leg) => db.finanzas.unshift(leg));
  } else if (entry.tipo_entidad === "cxp") {
    const cxpObj = d.cxp || d;
    db.cuentas_por_pagar.unshift(cxpObj);
    if (Array.isArray(d.linkedMovs)) d.linkedMovs.forEach((lm) => db.finanzas.unshift(lm));
  } else if (entry.tipo_entidad === "cuenta_por_cobrar_manual") {
    const cxcObj = d.cxc || d;
    getManualReceivables().unshift(cxcObj);
    if (Array.isArray(d.linkedMovs)) d.linkedMovs.forEach((lm) => db.finanzas.unshift(lm));
  } else if (entry.tipo_entidad === "cuenta_bancaria") {
    if (!db.config.bancos_cuentas.some((a) => a.id === d.id)) db.config.bancos_cuentas.push(d);
  } else if (entry.tipo_entidad === "usuario") db.usuarios.push(d);
  else if (entry.tipo_entidad === "cliente") db.clientes.push(d);
  else if (entry.tipo_entidad === "orden") { normalizeOrder(d); db.ordenes.unshift(d); }
  db.papelera_respaldo.splice(idx, 1);
  saveDatabase(true, `Restaurar ${entry.etiqueta}`, { immediate: true });
  openRecycleBinModal();
  renderApp();
}

function confirmResetDemoData() {
  Swal.fire({
    icon: "question",
    title: "¿Reiniciar operaciones en #001?",
    html: "Se limpiarán <strong>órdenes, clientes, finanzas, cuentas por pagar, compras, bitácora y Kardex</strong>, y las cajas volverán a <strong>$0.00</strong>.<br/><br/>Se <strong>conservan</strong> los perfiles, tu inventario de materiales y el catálogo de trabajos.",
    showCancelButton: true,
    confirmButtonColor: "#92365e",
    cancelButtonText: "Cancelar",
    confirmButtonText: "Sí, reiniciar operaciones"
  }).then(async (res) => {
    if (!res.isConfirmed) return;
    db.ordenes = []; db.clientes = []; db.finanzas = []; db.cuentas_por_pagar = [];
    db.bitacora = []; db.movimientos_materiales = []; db.lista_compras = [];
    db.config.cuentas_por_cobrar_manuales = [];
    db.config.ordenes_pct_consumibles = {};
    db.config.ordenes_cotizacion_meta = {};
    db.config.correlativoOrden = 1;
    db.config.bancos_cuentas.forEach((a) => { a.saldo_inicial = 0; });
    showToast("Guardando reinicio en la nube...", "ok");
    const ok = await saveDatabase(true, "Reinicio de operaciones (#001)", { immediate: true, forceFullReset: true });
    closeModal();
    renderApp();
    if (ok) showToast("✅ ¡Listo! Operaciones en cero desde Orden #001 (sincronizado en Google Sheets).", "ok");
    else showToast("Guardado local listo; se terminará de subir a Sheets al recuperar conexión.", "warn");
  });
}

function confirmFullFactoryReset() {
  Swal.fire({
    icon: "warning",
    title: "⚠️ Reset Total Limpio (Todo en Cero)",
    html: "Esta acción dejará la app <strong>100% vacía</strong> (local y en Google Sheets):<br/><br/>• Borra <strong>inventario de materiales</strong> y <strong>catálogo de trabajos</strong><br/>• Borra <strong>órdenes, clientes, finanzas, CxP, compras y Kardex</strong><br/>• Reinicia correlativo en <strong>#001</strong> y saldos en <strong>$0.00</strong><br/>• <strong>Conserva</strong> perfiles del equipo, categorías y plantillas WhatsApp<br/><br/><small>Se crea automáticamente un respaldo en Google Drive antes de limpiar.</small>",
    input: "text",
    inputPlaceholder: "Escribe CERO para confirmar",
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonText: "Cancelar",
    confirmButtonText: "Sí, vaciar todo",
    preConfirm: (val) => {
      if (String(val || "").trim().toUpperCase() !== "CERO") {
        Swal.showValidationMessage("Escribe la palabra CERO para confirmar el borrado total.");
        return false;
      }
      return true;
    }
  }).then(async (res) => {
    if (!res.isConfirmed) return;
    db.ordenes = [];
    db.clientes = [];
    db.materiales = [];
    db.plantillas_productos = [];
    db.finanzas = [];
    db.cuentas_por_pagar = [];
    db.bitacora = [];
    db.movimientos_materiales = [];
    db.lista_compras = [];
    db.config.cuentas_por_cobrar_manuales = [];
    db.config.ordenes_pct_consumibles = {};
    db.config.ordenes_cotizacion_meta = {};
    db.config.materiales_ciclo_meta = {};
    db.config.correlativoOrden = 1;
    db.config.bancos_cuentas.forEach((a) => { a.saldo_inicial = 0; });
    showToast("Aplicando Reset Total en Google Sheets...", "ok");
    const ok = await saveDatabase(true, "Reset Total Limpio (Todo en cero)", { immediate: true, forceFullReset: true });
    closeModal();
    renderApp();
    if (ok) {
      Swal.fire({
        icon: "success",
        title: "App 100% limpia y guardada en la nube",
        text: "Ya pueden comenzar a cargar desde cero inventario, catálogo, clientes y órdenes desde la #001 sin perder cambios.",
        confirmButtonColor: "#542b5e"
      });
    } else {
      showToast("Reset guardado localmente; se sincronizará con Sheets apenas haya conexión.", "warn");
    }
  });
}

function exportLocalJsonBackup() {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `BauhausCraft_Backup_${getTodayISO()}.json`;
  a.click();
}

function importLocalJsonBackup(input) {
  const f = input.files && input.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = (ev) => {
    try {
      const parsed = JSON.parse(ev.target.result);
      if (!parsed || !Array.isArray(parsed.usuarios)) throw new Error();
      db = parsed; saveDatabase(true, "Importar JSON", { immediate: true, forceFullReset: true }); closeModal(); renderApp(); showToast("Respaldo restaurado y sincronizado.", "ok");
    } catch { showToast("Archivo JSON inválido.", "error"); }
  };
  r.readAsText(f);
}

function copyTextToClipboard(txt) {
  navigator.clipboard.writeText(txt).then(() => showToast("Copiado al portapapeles.", "ok")).catch(() => {});
}

/* ============================================================================
   16. CATÁLOGO RÁPIDO DESDE ORDEN + MATERIAL OCASIONAL (v5.1)
   ============================================================================ */
function refreshOrderCatalogSelectDropdown() {
  const sel = document.getElementById("ord-add-catalog-select");
  if (!sel) return;
  const activeTpls = (db.plantillas_productos || []).filter((p) => p && p.activo !== false);
  sel.innerHTML = `<option value="">+ Agregar del Catálogo...</option>` +
    activeTpls.map((p) =>
      `<option value="${p.id_plantilla}">${escapeHtml(p.nombre)} · ${p.por_cantidad ? `Por ${escapeHtml(p.unidad_etiqueta || "und")}` : "Unificado"} (${fmtUsd(p.precio_sugerido)})</option>`
    ).join("");
}

function openQuickSaveTemplateFromOrderModal(itemIdx = -1) {
  const item = (typeof itemIdx === "number" && itemIdx >= 0 && Array.isArray(tempOrderItems)) ? tempOrderItems[itemIdx] : null;
  const titleInput = (document.getElementById("ord-titulo")?.value || "").trim();
  const catInput = document.getElementById("ord-categoria")?.value || getWorkCategories()[0] || "Cartulinas y Papelería";
  const priceInput = Number(document.getElementById("ord-precio")?.value || 0) || 0;
  const descInput = (document.getElementById("ord-descripcion")?.value || "").trim();

  const preName = item ? String(item.nombre || "").trim() : titleInput;
  const prePorCant = item ? Boolean(item.por_cantidad) : false;
  const preUnit = item ? (item.unidad_etiqueta || "unidad") : "unidad";
  const prePrice = item ? (Number(item.precio_unit) || 0) : priceInput;

  const fixedBomMaterials = (Array.isArray(tempOrderBom) ? tempOrderBom : [])
    .filter((r) => r && r.material_id && !isTempOrderMaterialRow(r))
    .map((r) => ({ material_id: r.material_id, cantidad: Math.max(0.05, Number(r.cantidad) || 1) }));

  Swal.fire({
    title: "⭐ Guardar Trabajo en el Catálogo",
    width: 520,
    html: `
      <div style="text-align:left; font-size:13px; display:flex; flex-direction:column; gap:10px;">
        <div style="padding:8px 10px; border-radius:9px; background:#f7f1fa; border:1px solid #d8b4fe; font-size:12px; color:#542b5e;">
          Se guardará al instante en tu <strong>Catálogo de Trabajos</strong> sin cerrar ni perder la orden que estás llenando.
        </div>
        <div>
          <label style="font-size:11.5px; font-weight:700; display:block; margin-bottom:3px; color:#542b5e;">Nombre del Trabajo *</label>
          <input id="qtp-nombre" class="form-input" style="width:100%;" placeholder="Ej: 1 hoja de stickers / Topper 3D" value="${escapeHtml(preName)}" />
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div>
            <label style="font-size:11.5px; font-weight:700; display:block; margin-bottom:3px; color:#542b5e;">Categoría</label>
            <select id="qtp-cat" class="form-select" style="width:100%;">
              ${getWorkCategories().map((c) => `<option value="${escapeHtml(c)}" ${c === catInput ? "selected" : ""}>${escapeHtml(c)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label style="font-size:11.5px; font-weight:700; display:block; margin-bottom:3px; color:#542b5e;">Precio Sugerido ($ USD)</label>
            <input id="qtp-precio" type="number" min="0" step="0.01" class="form-input mono" style="width:100%;" value="${round2(prePrice)}" />
          </div>
        </div>
        <div style="display:grid; grid-template-columns:1.25fr 1fr; gap:8px;">
          <div>
            <label style="font-size:11.5px; font-weight:700; display:block; margin-bottom:3px; color:#542b5e;">¿Cómo se cobra?</label>
            <select id="qtp-por-cant" class="form-select" style="width:100%;">
              <option value="false" ${!prePorCant ? "selected" : ""}>Trabajo Unificado</option>
              <option value="true" ${prePorCant ? "selected" : ""}>Por Cantidad (Cant. × Precio)</option>
            </select>
          </div>
          <div>
            <label style="font-size:11.5px; font-weight:700; display:block; margin-bottom:3px; color:#542b5e;">Unidad (si es por cant.)</label>
            <input id="qtp-unid" class="form-input" style="width:100%;" value="${escapeHtml(preUnit)}" placeholder="hoja / sticker / caja" />
          </div>
        </div>
        <div>
          <label style="font-size:11.5px; font-weight:700; display:block; margin-bottom:3px; color:#542b5e;">Medidas Referenciales (opcional)</label>
          <input id="qtp-medidas" class="form-input" style="width:100%;" placeholder="Ej: Hoja carta 21 × 28 cm / 5 × 5 cm" />
        </div>
        <div>
          <label style="font-size:11.5px; font-weight:700; display:block; margin-bottom:3px; color:#542b5e;">Descripción Base (opcional)</label>
          <textarea id="qtp-desc" class="form-textarea" style="width:100%; min-height:58px;" placeholder="Material, acabado, corte...">${escapeHtml(descInput)}</textarea>
        </div>
        ${fixedBomMaterials.length > 0 ? `
          <label style="display:flex; align-items:center; gap:7px; font-size:12px; font-weight:700; color:#542b5e; cursor:pointer; background:#fdf4ff; padding:8px 10px; border-radius:8px; border:1px solid #e9d5ff;">
            <input type="checkbox" id="qtp-include-bom" checked style="width:16px; height:16px;" />
            Guardar también los ${fixedBomMaterials.length} material(es) de inventario de esta orden como base
          </label>
        ` : ""}
      </div>
    `,
    showCancelButton: true,
    confirmButtonColor: "#92365e",
    cancelButtonText: "Cancelar",
    confirmButtonText: "⭐ Guardar en Catálogo",
    preConfirm: () => {
      const nombre = (document.getElementById("qtp-nombre")?.value || "").trim();
      if (!nombre) { Swal.showValidationMessage("Escribe el nombre del trabajo."); return false; }
      return {
        nombre,
        categoria: document.getElementById("qtp-cat")?.value || catInput,
        por_cantidad: document.getElementById("qtp-por-cant")?.value === "true",
        unidad_etiqueta: (document.getElementById("qtp-unid")?.value || "").trim() || "unidad",
        precio_sugerido: Math.max(0, round2(document.getElementById("qtp-precio")?.value || 0)),
        medidas_default: (document.getElementById("qtp-medidas")?.value || "").trim(),
        descripcion_base: (document.getElementById("qtp-desc")?.value || "").trim(),
        includeBom: Boolean(document.getElementById("qtp-include-bom")?.checked)
      };
    }
  }).then((res) => {
    if (!res.isConfirmed || !res.value) return;
    const v = res.value;
    if (!Array.isArray(db.plantillas_productos)) db.plantillas_productos = [];
    const existingTpl = db.plantillas_productos.find((p) => p && normalizeText(p.nombre) === normalizeText(v.nombre));
    const tplObj = {
      nombre: v.nombre,
      categoria: v.categoria,
      por_cantidad: v.por_cantidad,
      unidad_etiqueta: v.unidad_etiqueta,
      precio_sugerido: v.precio_sugerido,
      medidas_default: v.medidas_default,
      descripcion_base: v.descripcion_base,
      materiales_base: v.includeBom ? JSON.parse(JSON.stringify(fixedBomMaterials)) : (existingTpl ? (existingTpl.materiales_base || []) : []),
      activo: true
    };
    let savedTpl;
    if (existingTpl) {
      Object.assign(existingTpl, tplObj);
      savedTpl = existingTpl;
    } else {
      savedTpl = { id_plantilla: "TPL-" + Date.now(), ...tplObj };
      db.plantillas_productos.unshift(savedTpl);
    }

    // Vincularlo al ítem actual de la orden (o agregarlo si la orden aún no tenía ítems en la lista)
    if (item) {
      item.plantilla_id = savedTpl.id_plantilla;
      item.nombre = savedTpl.nombre;
      item.por_cantidad = savedTpl.por_cantidad;
      item.unidad_etiqueta = savedTpl.unidad_etiqueta;
      if (!(Number(item.precio_unit) > 0) && savedTpl.precio_sugerido > 0) {
        item.precio_unit = savedTpl.precio_sugerido;
      }
      syncOrderTitleAndPriceFromItems(true);
      renderOrderModalItemsRows();
    } else if (!tempOrderItems.length) {
      tempOrderItems.push({
        id: "IT-" + Date.now(),
        plantilla_id: savedTpl.id_plantilla,
        nombre: savedTpl.nombre,
        por_cantidad: savedTpl.por_cantidad,
        unidad_etiqueta: savedTpl.unidad_etiqueta,
        cantidad: 1,
        precio_unit: savedTpl.precio_sugerido,
        subtotal: savedTpl.precio_sugerido
      });
      syncOrderTitleAndPriceFromItems(true);
      renderOrderModalItemsRows();
    }

    refreshOrderCatalogSelectDropdown();
    saveDatabase(true, `Catálogo ${savedTpl.nombre}`, { tabs: ["plantillas_productos"] });
    showToast(`⭐ "${savedTpl.nombre}" guardado en el Catálogo y listo para futuras órdenes.`, "ok");
  });
}

function upsertOccasionalMaterialRecord(info = {}) {
  if (!db) return null;
  if (!Array.isArray(db.materiales)) db.materiales = [];
  const cleanName = String(info.nombre || "").trim();
  if (!cleanName) return null;

  const normTarget = normalizeText(cleanName);
  const cleanUnit = String(info.unidad || "unidad").trim() || "unidad";
  const rawPrice = Number(info.costo_unitario);
  const hasPrice = Number.isFinite(rawPrice) && rawPrice > 0;
  const priceVal = hasPrice ? Math.round(rawPrice * 1000) / 1000 : 0;
  const ordCode = info.codigo_orden ? formatOrderCode(info.codigo_orden) : "";
  const clientName = String(info.cliente || "").trim();
  const provider = String(info.proveedor || "").trim();
  const today = getTodayISO();

  let existing = db.materiales.find((m) =>
    m && m.activo !== false && getMaterialInventoryType(m) === "ocasional" && normalizeText(m.nombre) === normTarget
  );

  const ordLabel = ordCode ? `Orden #${ordCode}${clientName ? ` (${clientName})` : ""}` : "";

  if (existing) {
    existing.nombre = cleanName;
    if (cleanUnit) existing.unidad = cleanUnit;
    if (hasPrice) existing.costo_unitario = priceVal;
    if (provider) existing.proveedor = provider;
    if (ordCode) existing.ubicacion = `Orden #${ordCode}`;
    if (info.notas !== undefined) existing.notas = String(info.notas || "").trim();
    else if (ordLabel) existing.notas = `Último uso: ${ordLabel}`;
    existing.ultima_actualizacion = today;
    existing.tipo_inventario = "ocasional";
    existing.categoria = "Material Ocasional";
    existing.stock_actual = 0;
    existing.stock_minimo = 0;
    return existing;
  }

  const created = {
    id_material: "MAT-OCA-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5).toUpperCase(),
    codigo: "",
    nombre: cleanName,
    categoria: "Material Ocasional",
    tipo_inventario: "ocasional",
    unidad: cleanUnit,
    stock_actual: 0,
    stock_minimo: 0,
    costo_unitario: priceVal,
    presentacion_compra: "",
    proveedor: provider,
    ubicacion: ordCode ? `Orden #${ordCode}` : "",
    foto_url: "",
    activo: true,
    notas: info.notas !== undefined ? String(info.notas || "").trim() : (ordLabel ? `Usado en ${ordLabel}` : "Material ocasional"),
    ultima_actualizacion: today
  };
  db.materiales.unshift(created);
  return created;
}

function syncOccasionalMaterialsFromOrder(order) {
  if (!db || !order || order.estado === "anulado") return 0;
  let touched = 0;
  (order.materiales_usados || []).forEach((r) => {
    if (!isTempOrderMaterialRow(r)) return;
    const cleanName = String(r.nombre || "").trim();
    if (!cleanName) return;
    upsertOccasionalMaterialRecord({
      nombre: cleanName,
      unidad: r.unidad || "unidad",
      costo_unitario: Number(r.costo_unitario) || 0,
      codigo_orden: order.codigo_orden || "",
      cliente: order.nombre_cliente || ""
    });
    touched++;
  });
  return touched;
}

function backfillOccasionalMaterialsFromOrders(silent = true) {
  if (!db || !Array.isArray(db.ordenes)) return 0;
  let added = 0;
  // Recorrer de más antigua a más reciente para que prevalezca el último precio
  const ordered = db.ordenes.slice().reverse();
  ordered.forEach((o) => {
    if (!o || o.estado === "anulado") return;
    (o.materiales_usados || []).forEach((r) => {
      if (!isTempOrderMaterialRow(r)) return;
      const cleanName = String(r.nombre || "").trim();
      if (!cleanName) return;
      const already = (db.materiales || []).some((m) =>
        m && m.activo !== false && getMaterialInventoryType(m) === "ocasional" && normalizeText(m.nombre) === normalizeText(cleanName)
      );
      if (!already) {
        upsertOccasionalMaterialRecord({
          nombre: cleanName,
          unidad: r.unidad || "unidad",
          costo_unitario: Number(r.costo_unitario) || 0,
          codigo_orden: o.codigo_orden || "",
          cliente: o.nombre_cliente || ""
        });
        added++;
      }
    });
  });
  if (added > 0 && !silent) {
    saveDatabase(true, `Sincronizar ${added} material(es) ocasional(es)`, { tabs: ["materiales"] });
  }
  return added;
}

function applyOccasionalSuggestionToBomRow(idx, typedName) {
  const row = tempOrderBom[idx];
  if (!row) return;
  const clean = String(typedName || "").trim();
  if (!clean) return;
  const match = getActiveMaterialsSorted("ocasional").find((m) => normalizeText(m.nombre) === normalizeText(clean));
  if (!match) return;
  let changed = false;
  if (match.unidad && row.unidad !== match.unidad) { row.unidad = match.unidad; changed = true; }
  if (Number(match.costo_unitario) > 0 && !(Number(row.costo_unitario) > 0)) {
    row.costo_unitario = Number(match.costo_unitario);
    changed = true;
  }
  if (changed) {
    row.subtotal = round2(((Number(row.cantidad) || 0) + (Number(row.merma) || 0)) * (Number(row.costo_unitario) || 0));
    renderOrderModalBomRows();
    updateOrderModalMarginPreview();
  }
}

function selectOccasionalMaterialIntoBomRow(idx, matId) {
  const row = tempOrderBom[idx];
  const m = getMaterialById(matId);
  if (!row || !m) return;
  row.material_id = "";
  row.es_temporal = true;
  if (!row.temp_id) row.temp_id = `TMPMAT-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
  row.nombre = m.nombre;
  row.unidad = m.unidad || "unidad";
  row.costo_unitario = Math.max(0, Number(m.costo_unitario) || 0);
  row.descontado_qty = 0;
  row.subtotal = round2(((Number(row.cantidad) || 0) + (Number(row.merma) || 0)) * row.costo_unitario);
  renderOrderModalBomRows();
  updateOrderModalMarginPreview();
}

function getFilteredOccasionalMaterials() {
  let list = getActiveMaterialsSorted("ocasional");
  const q = (materialsSearchQuery || globalSearchQuery || "").trim();
  if (q) {
    list = filterMaterialsByCodeOrName(list, q);
  }
  return list;
}

function renderOccasionalMaterialsRowsHtml(list) {
  const showPrice = isManager(currentUser);
  const colSpan = showPrice ? 5 : 4;
  if (!list.length) {
    const q = (materialsSearchQuery || globalSearchQuery || "").trim();
    return `<tr><td colspan="${colSpan}" style="text-align:center; padding:28px; color:var(--text-muted);">${q
      ? `No se encontró ningún Material Ocasional para "<strong>${escapeHtml(q)}</strong>".`
      : `Aún no tienes <strong>Materiales Ocasionales</strong> registrados. Cada vez que agregues un <strong>"+ Material Ocasional"</strong> dentro de una orden, aparecerá aquí automáticamente con su último precio de compra.`
    }</td></tr>`;
  }
  return list.map((m) => {
    const ordMatch = String(m.ubicacion || "").match(/#([A-Za-z0-9-]+)/);
    const ordObj = ordMatch ? (db.ordenes || []).find((o) => String(o.codigo_orden || "").toUpperCase() === ordMatch[1].toUpperCase()) : null;
    const ordChip = ordObj
      ? renderOrderCodeLinkHtml(ordObj.id_orden, ordObj.codigo_orden, { style: "padding:1px 6px; font-size:10.5px;" })
      : (m.ubicacion ? `<span class="badge badge--muted" style="font-size:10.5px;">${escapeHtml(m.ubicacion)}</span>` : "");
    return `
      <tr>
        <td>
          <strong>${escapeHtml(m.nombre)}</strong>
          <span class="badge badge--warn" style="margin-left:6px; font-size:9.5px;"><i class="fas fa-sparkles"></i> Ocasional</span>
          ${m.notas ? `<div style="font-size:11px; color:var(--text-muted); margin-top:2px;">${escapeHtml(m.notas)}</div>` : ""}
        </td>
        <td><span class="badge badge--muted">${escapeHtml(m.unidad || "unidad")}</span></td>
        ${showPrice ? `
          <td class="mono">
            <strong style="color:var(--text-brand); font-size:13.5px;">${fmtUsd(m.costo_unitario)}</strong>
            <div style="font-size:10.5px; color:var(--text-muted);">${fmtBs(m.costo_unitario)}</div>
          </td>
        ` : ""}
        <td>
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <span class="mono" style="font-size:11.5px;">${m.ultima_actualizacion ? formatShortDate(m.ultima_actualizacion) : "—"}</span>
            ${ordChip}
          </div>
          ${m.proveedor ? `<div style="font-size:11px; color:var(--text-muted); margin-top:2px;"><i class="fas fa-store"></i> ${escapeHtml(m.proveedor)}</div>` : ""}
        </td>
        <td>
          <div style="display:flex; gap:5px; flex-wrap:nowrap;">
            ${isManager(currentUser) ? `
              <button type="button" class="btn btn--outline btn--xs" onclick="openOccasionalMaterialModal('${escapeHtml(m.id_material)}')" title="Editar nombre, unidad o último precio"><i class="fas fa-pen"></i></button>
              <button type="button" class="btn btn--plum btn--xs" onclick="promoteOccasionalToFixedMaterial('${escapeHtml(m.id_material)}')" title="Pasar a Materiales Directos (inventario fijo)"><i class="fas fa-box-open"></i></button>
              <button type="button" class="btn btn--danger btn--xs" onclick="deleteOccasionalMaterial('${escapeHtml(m.id_material)}')" title="Eliminar del historial"><i class="fas fa-trash"></i></button>
            ` : `<span style="font-size:11px; color:var(--text-muted);">Solo consulta</span>`}
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function renderOccasionalMaterialsTab() {
  backfillOccasionalMaterialsFromOrders(true);
  const list = getFilteredOccasionalMaterials();
  const showPrice = isManager(currentUser);
  return `
    <div class="alert-banner alert-banner--info" style="margin-bottom:12px; border-color:rgba(245,158,11,0.45); background:rgba(245,158,11,0.08);">
      <div style="font-size:12.5px; line-height:1.45;">
        <strong><i class="fas fa-sparkles" style="color:#d97706;"></i> Material Ocasional (Historial Automático de Compras):</strong>
        Todos los materiales puntuales que agregues en tus órdenes se guardan aquí automáticamente con su <strong>último precio de compra</strong> para que tengas referencia en futuras cotizaciones (sin ensuciar tu inventario fijo ni generar falsas alertas de stock bajo).
      </div>
      ${isManager(currentUser) ? `<button type="button" class="btn btn--warning btn--sm" onclick="openOccasionalMaterialModal()"><i class="fas fa-plus"></i> Agregar Ocasional</button>` : ""}
    </div>
    <div class="card" style="padding:0; overflow:hidden;">
      <div class="table-wrap" style="border:none;">
        <table class="bc-table">
          <thead>
            <tr>
              <th>Material Ocasional (A–Z)</th>
              <th>Unidad</th>
              ${showPrice ? `<th>Último Precio</th>` : ""}
              <th>Última Compra / Uso</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody id="occasional-materials-tbody">
            ${renderOccasionalMaterialsRowsHtml(list)}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function openOccasionalMaterialModal(matId = null) {
  const m = matId ? getMaterialById(matId) : null;
  const units = getMaterialUnits();
  const curUnit = (m && m.unidad) || "unidad";
  const unitOptions = units.includes(curUnit) ? units : [curUnit, ...units];
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--sm">
        <div class="modal-header"><h3><i class="fas fa-sparkles"></i> ${m ? "Editar Material Ocasional" : "Nuevo Material Ocasional"}</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="occasional-mat-form" class="modal-body" onsubmit="saveOccasionalMaterialModal(event, '${m ? escapeHtml(m.id_material) : ""}')">
          <div class="form-field"><label>Nombre del Material *</label><input id="om-nombre" class="form-input" required value="${escapeHtml(m ? m.nombre : "")}" placeholder="Ej: Bambalina roja pequeña" /></div>
          <div class="form-grid">
            <div class="form-field"><label>Último Precio ($ USD)</label><input id="om-precio" type="number" min="0" step="0.01" class="form-input mono" value="${m ? round2(m.costo_unitario) : 0}" /></div>
            <div class="form-field"><label>Unidad</label><select id="om-unidad" class="form-select">${unitOptions.map((u) => `<option value="${escapeHtml(u)}" ${u === curUnit ? "selected" : ""}>${escapeHtml(u)}</option>`).join("")}</select></div>
          </div>
          <div class="form-field"><label>Proveedor / Tienda (opcional)</label><input id="om-prov" class="form-input" value="${escapeHtml(m ? (m.proveedor || "") : "")}" placeholder="Ej: Papelería Centro" /></div>
          <div class="form-field"><label>Notas / Referencia (opcional)</label><input id="om-notas" class="form-input" value="${escapeHtml(m ? (m.notas || "") : "")}" placeholder="Ej: Paquete de 6 unidades" /></div>
        </form>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="submit" form="occasional-mat-form" class="btn btn--berry"><i class="fas fa-save"></i> Guardar</button></div>
      </div>
    </div>
  `);
}

function saveOccasionalMaterialModal(e, matId) {
  e.preventDefault();
  const nombre = (document.getElementById("om-nombre")?.value || "").trim();
  if (!nombre) return;
  const precio = Math.max(0, round2(document.getElementById("om-precio")?.value || 0));
  const unidad = document.getElementById("om-unidad")?.value || "unidad";
  const proveedor = (document.getElementById("om-prov")?.value || "").trim();
  const notas = (document.getElementById("om-notas")?.value || "").trim();

  if (matId) {
    const m = getMaterialById(matId);
    if (m) {
      m.nombre = nombre;
      m.costo_unitario = precio;
      m.unidad = unidad;
      m.proveedor = proveedor;
      m.notas = notas;
      m.tipo_inventario = "ocasional";
      m.categoria = "Material Ocasional";
      m.ultima_actualizacion = getTodayISO();
    }
  } else {
    upsertOccasionalMaterialRecord({ nombre, unidad, costo_unitario: precio, proveedor, notas });
  }
  saveDatabase(true, `Material Ocasional ${nombre}`, { tabs: ["materiales"] });
  closeModal();
  renderApp();
  showToast(`Material ocasional "${nombre}" guardado (${fmtUsd(precio)}).`, "ok");
}

function promoteOccasionalToFixedMaterial(matId) {
  const m = getMaterialById(matId);
  if (!m) return;
  Swal.fire({
    icon: "question",
    title: `¿Pasar "${m.nombre}" a Materiales Directos?`,
    text: "Empezará a llevar control de stock actual, stock mínimo y descuento automático en producción.",
    showCancelButton: true,
    confirmButtonColor: "#542b5e",
    cancelButtonText: "Cancelar",
    confirmButtonText: "Sí, pasar a inventario fijo"
  }).then((res) => {
    if (!res.isConfirmed) return;
    m.tipo_inventario = "contable";
    m.categoria = getWorkCategories()[0] || "Cartulinas y Papelería";
    m.ultima_actualizacion = getTodayISO();
    saveDatabase(true, `Pasar a fijo ${m.nombre}`, { tabs: ["materiales"] });
    materialsSubTab = "contable";
    renderApp();
    showToast(`"${m.nombre}" pasó a Materiales Directos. Puedes ajustar su stock cuando gustes.`, "ok");
  });
}

function deleteOccasionalMaterial(matId) {
  const m = getMaterialById(matId);
  if (!m) return;
  Swal.fire({
    icon: "warning",
    title: `¿Eliminar "${m.nombre}" de Material Ocasional?`,
    text: "Se respaldará en la Papelera por si necesitas recuperarlo.",
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonText: "Cancelar",
    confirmButtonText: "Sí, eliminar"
  }).then((res) => {
    if (!res.isConfirmed) return;
    archiveToRecycleBin("material", m.id_material, m.nombre, m);
    recordExplicitDelete("materiales", m.id_material);
    db.materiales = (db.materiales || []).filter((x) => x.id_material !== matId);
    saveDatabase(true, `Eliminar ocasional ${m.nombre}`, { tabs: ["materiales", "papelera_respaldo"] });
    renderApp();
    showToast(`"${m.nombre}" retirado de Material Ocasional.`, "warn");
  });
}

/* ============================================================================
   15. ARRANQUE PWA
   ============================================================================ */
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredInstallPrompt = e; });

async function triggerPwaInstall() {
  if (deferredInstallPrompt) { deferredInstallPrompt.prompt(); await deferredInstallPrompt.userChoice; deferredInstallPrompt = null; }
  else Swal.fire({ icon: "info", title: "Instalar Bauhaus Craft", html: "En Chrome/Edge pulsa <strong>Instalar aplicación</strong> en la barra de direcciones. En iPhone pulsa <em>Compartir → Agregar a pantalla de inicio</em>.", confirmButtonColor: "#542b5e" });
}

window.addEventListener("beforeunload", (e) => {
  if (GAS_API_URL && (hasUnsyncedLocalChanges || cloudPushInFlight || cloudPushDebounceTimer)) {
    if (cloudPushDebounceTimer) {
      clearTimeout(cloudPushDebounceTimer);
      cloudPushDebounceTimer = null;
      flushCloudPush(false, "Guardado al salir");
    }
    e.preventDefault();
    e.returnValue = "Hay cambios guardándose en Google Sheets. Espera un segundo antes de cerrar.";
    return e.returnValue;
  }
});

document.addEventListener("visibilitychange", () => {
  if (!GAS_API_URL) return;
  if (document.hidden) {
    if (hasUnsyncedLocalChanges || cloudPushDebounceTimer) {
      clearTimeout(cloudPushDebounceTimer);
      cloudPushDebounceTimer = null;
      flushCloudPush(false, "Guardado en segundo plano");
    }
  } else if (currentUser) {
    if (hasUnsyncedLocalChanges && !cloudPushInFlight) {
      flushCloudPush(false, "Retomar subida");
    } else {
      pullFromCloud(true);
    }
  }
});

window.addEventListener("online", () => {
  if (!GAS_API_URL) return;
  if (hasUnsyncedLocalChanges && !cloudPushInFlight) {
    showToast("Conexión restablecida. Subiendo cambios pendientes a Sheets...", "ok");
    flushCloudPush(false, "Reconexión online");
  } else if (currentUser) {
    pullFromCloud(true);
  }
});

document.addEventListener("DOMContentLoaded", async () => {
  checkAppVersionAndCache();
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").then((reg) => {
      try { reg.update(); } catch (e) {}
    }).catch(() => {});
    navigator.serviceWorker.addEventListener("message", (ev) => {
      if (ev.data && ev.data.action === "open_order_bitacora" && ev.data.orderId && currentUser) {
        if (getOrderById(ev.data.orderId)) openBitacoraModal(ev.data.orderId);
      }
    });
  }
  applyTheme();
  applyAppLayout(appLayout);
  loadDatabase();

  // Si localStorage estaba lleno (por otra app compartiendo dominio), recuperar copia completa desde IndexedDB
  const hadLocalDb = Boolean(localStorage.getItem(STORAGE_KEY));
  if (!hadLocalDb) {
    const idbDb = await idbGet(STORAGE_KEY);
    if (idbDb && typeof idbDb === "object" && Array.isArray(idbDb.usuarios)) {
      const init = getInitialDatabase();
      db = {
        ...init,
        ...idbDb,
        usuarios: idbDb.usuarios.map((u) => ({ ...u, pin: "", has_pin: u && u.has_pin !== undefined ? Boolean(u.has_pin) : true })),
        config: { ...init.config, ...(idbDb.config || {}) }
      };
      (db.ordenes || []).forEach((o) => normalizeOrder(o));
    }
    const idbRev = await idbGet(CLOUD_REV_KEY);
    if (idbRev && !lastKnownCloudRevision) lastKnownCloudRevision = Number(idbRev) || 0;
    const idbDirty = await idbGet(DIRTY_FLAG_KEY);
    if (idbDirty && !hasUnsyncedLocalChanges) hasUnsyncedLocalChanges = true;
    const idbMetaRaw = await idbGet(SYNC_META_KEY);
    if (idbMetaRaw && !hasSyncedFromCloudOnce) {
      const meta = safeJsonParse(idbMetaRaw, null);
      if (meta && typeof meta === "object") {
        lastSyncedTabHashes = meta.tabHashes || {};
        dirtyTabsSet = new Set(Array.isArray(meta.dirtyTabs) ? meta.dirtyTabs : []);
        explicitDeletedIds = meta.deletedIds || {};
        baseRecordDigests = meta.baseDigests || {};
        hasSyncedFromCloudOnce = Boolean(meta.hasSyncedOnce);
        forceFullCloudResetPending = Boolean(meta.forceFullReset);
      }
    }
  }

  let savedSess = safeJsonParse(localStorage.getItem(SESSION_KEY), null);
  if (!savedSess) {
    const idbSess = await idbGet(SESSION_KEY);
    savedSess = safeJsonParse(idbSess, null);
  }
  if (!getBauhausAuthToken()) {
    const idbTok = await idbGet(AUTH_TOKEN_KEY);
    if (typeof idbTok === "string" && idbTok.trim()) {
      try { sessionStorage.setItem(AUTH_TOKEN_KEY, idbTok.trim()); } catch (e) {}
    }
  }
  const hasAuthToken = Boolean(getBauhausAuthToken());
  if (savedSess && savedSess.id_usuario && (!isCloudflareBackendUrl(GAS_API_URL) || hasAuthToken)) {
    const found = (db.usuarios || []).find((u) => u.id_usuario === savedSess.id_usuario && u.activo !== false);
    if (found) { enterWorkspace(found, true, false); return; }
  }
  renderLoginScreen();
  if (savedSess && savedSess.id_usuario && isCloudflareBackendUrl(GAS_API_URL) && !hasAuthToken) {
    const prevU = (db.usuarios || []).find((u) => u.id_usuario === savedSess.id_usuario);
    if (prevU) prefillLoginUser(prevU.nombre);
    showToast("🔒 Seguridad v5.2.0 activa: ingresa tu PIN una vez para iniciar sesión segura.", "info");
  }
  // En pantalla de login, cargar únicamente perfiles públicos mínimos (sin PINs ni datos privados)
  loadPublicLoginProfiles();
});
