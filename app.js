/**
 * ============================================================================
 * BAUHAUS CRAFT — SISTEMA INTERNO DE PRODUCCIÓN, INVENTARIO Y FINANZAS (v3)
 * Papelería Creativa: Madera · Vinil · Cartulinas · Encuadernados · Láminas · Displays
 * - 3 Propuestas Visuales en Vivo (1. Módulos | 2. Kanban | 3. Barra Lateral)
 * - Correlativo #001 + Apartado Anulados + Multi-Ítem (Por Cantidad vs Unificado)
 * - Cronómetro Exacto al Segundo + Descuento Automático de Inventario + Lista de Compras
 * - Videos/Fotos/Enlaces de Referencia + Pegado Mágico + Bauhaus-Bot (Voz y Texto)
 * - Finanzas Completas (Cajas, Transferencias, CxC Partida Doble, CxP Proveedores, Cierre)
 * ============================================================================
 */

const STORAGE_KEY = "BAUHAUS_CRAFT_DB_V1";
const SESSION_KEY = "BAUHAUS_CRAFT_SESSION_V1";
const DIRTY_FLAG_KEY = "BAUHAUS_CRAFT_DIRTY_V1";
const CLOUD_REV_KEY = "BAUHAUS_CRAFT_CLOUD_REV_V1";
const SYNC_META_KEY = "BAUHAUS_CRAFT_SYNC_META_V1";
const APP_VERSION_KEY = "BAUHAUS_CRAFT_APP_VERSION_V1";
const FORCED_VERSION_KEY = "BAUHAUS_CRAFT_FORCED_VERSION_V1";
const LAST_FORCE_LOGOUT_KEY = "BAUHAUS_CRAFT_LAST_FORCE_LOGOUT_V1";
const GAS_URL_KEY = "BAUHAUS_CRAFT_GAS_URL_V1";
const THEME_KEY = "BAUHAUS_CRAFT_THEME_V1";
const LAYOUT_KEY = "BAUHAUS_CRAFT_LAYOUT_V1";

const DEFAULT_GAS_API_URL = "https://script.google.com/macros/s/AKfycbxH-H18mdZ-Z2ESRX16imO_gZ6tYTDkMIIf-l01y7vtwUGwb_lv43XCkmcwnbSQFrxy/exec";
let GAS_API_URL = (localStorage.getItem(GAS_URL_KEY) || DEFAULT_GAS_API_URL || "").trim();
const CURRENT_APP_VERSION = "2026.12.10.v4.4";
const IDB_DB_NAME = "BauhausCraftStorage_V1";
const IDB_STORE_NAME = "kv";

const DEFAULT_FINANCE_CATEGORIES_EGRESO = [
  "Compra de Materiales",
  "Reposición Insumos y Consumibles",
  "Mantenimiento Máquinas",
  "Servicios / Local / Internet",
  "Empaque y Delivery",
  "Publicidad y Redes",
  "Pago Personal / Apoyo",
  "Retiro Socias",
  "Préstamos",
  "Pago a Proveedor / CxP",
  "Otro Gasto"
];

const DEFAULT_FINANCE_CATEGORIES_INGRESO = [
  "Venta Directa",
  "Diseño",
  "Cobro de Préstamo / CxC",
  "Aporte de Capital",
  "Otro Ingreso"
];

const DEFAULT_CATEGORIES = [
  "Madera y MDF",
  "Vinil Adhesivo y Textil",
  "Cartulinas y Papelería",
  "Encuadernados",
  "Láminas e Impresión",
  "Displays y Exhibidores",
  "Empaque y Otros"
];

const DEFAULT_THEMES = [
  "Personalizado",
  "Floral / Botánico",
  "Infantil / Cumpleaños",
  "Corporativo / Marca",
  "Escolar / Graduación",
  "Boda / Bautizo / Baby Shower",
  "Temporada / Festividad"
];

const DEFAULT_MATERIAL_UNITS = ["hoja", "pliego", "metro", "cm", "unidad", "pieza", "lámina", "paquete", "rollo", "ml"];
const CONSUMABLE_SUBCATEGORIES = [
  "Insumos consumibles",
  "Desgaste de herramientas/Equipos"
];

const DELIVERY_TIME_BLOCKS = [
  "Por acordar",
  "Mañana (8:00 AM - 12:00 PM)",
  "Tarde (1:00 PM - 6:00 PM)",
  "8:00 AM", "8:30 AM", "9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
  "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM", "2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM",
  "4:00 PM", "4:30 PM", "5:00 PM", "5:30 PM", "6:00 PM"
];

const COUNTRY_CODES = [
  { code: "58", label: "🇻🇪 +58 (Venezuela)" },
  { code: "1",  label: "🇺🇸 +1 (EE.UU. / Canadá)" },
  { code: "57", label: "🇨🇴 +57 (Colombia)" },
  { code: "507", label: "🇵🇦 +507 (Panamá)" },
  { code: "34", label: "🇪🇸 +34 (España)" },
  { code: "56", label: "🇨🇱 +56 (Chile)" },
  { code: "51", label: "🇵🇪 +51 (Perú)" },
  { code: "54", label: "🇦🇷 +54 (Argentina)" },
  { code: "52", label: "🇲🇽 +52 (México)" }
];

const DEFAULT_WA_TEMPLATES = {
  cotizacion: "✨ *BAUHAUS CRAFT — Cotización* 💜\nHola *{cliente}*, te enviamos la cotización de tu solicitud *#{codigo}*:\n\n🎨 *Detalle:*\n{items}\n\n📅 *Entrega estimada:* {entrega}\n💵 *Total:* {total} ({total_bs})\n\nQuedamos atentas a tu aprobación para iniciar tu diseño y producción.",
  confirmacion: "✨ *BAUHAUS CRAFT — Pedido Confirmado* 💜\nHola *{cliente}*, tu orden *#{codigo}* ya está registrada:\n\n🎨 *Trabajos:*\n{items}\n\n📅 *Entrega:* {entrega}\n💵 *Total:* {total} | ✅ *Abonado:* {abonado} | ⏳ *Resta:* {saldo}\n\n¡Gracias por confiar en Bauhaus Craft!",
  listo: "📦💜 *¡Tu pedido está LISTO! — BAUHAUS CRAFT*\nHola *{cliente}*, tu orden *#{codigo}* ({trabajo}) ya está lista para entrega.\n\n💵 *Saldo pendiente:* {saldo} ({saldo_bs})\nAvísanos cuando vengas a retirar o coordinemos entrega. ¡Te va a encantar!"
};

const ORDER_STATES = [
  { key: "cotizacion", label: "1. Cotización", color: "#7c3aed", badge: "badge--plum", icon: "fa-file-invoice" },
  { key: "cola",       label: "2. En Cola / Diseño", color: "#d97706", badge: "badge--warn", icon: "fa-palette" },
  { key: "produccion", label: "3. En Producción", color: "#0284c7", badge: "badge--info", icon: "fa-scissors" },
  { key: "revision",   label: "4. Revisión y Foto", color: "#92365e", badge: "badge--berry", icon: "fa-camera" },
  { key: "listo",      label: "5. Listo p/ Entregar", color: "#059669", badge: "badge--ok", icon: "fa-gift" },
  { key: "entregado",  label: "6. Entregado", color: "#475569", badge: "badge--muted", icon: "fa-check-double" },
  { key: "anulado",    label: "Anulado", color: "#dc2626", badge: "badge--danger", icon: "fa-ban" }
];

let appLayout = localStorage.getItem(LAYOUT_KEY) || "modules";
let db = null;
let currentUser = null;
let activeTab = "inicio";
let globalSearchQuery = "";
let globalDateFrom = "";
let globalDateTo = "";
let ordersViewMode = "cards"; // 'cards' | 'kanban' | 'table'
let ordersStateFilter = "activos";
let ordersCategoryFilter = "todas";
let ordersAssigneeFilter = "todos";
let myTrayFilter = "activos";
let materialsSubTab = "contable"; // 'contable' | 'consumibles' | 'alertas' | 'compras' | 'kardex'
let consumablesCatFilter = "todas"; // 'todas' | 'Insumos consumibles' | 'Desgaste de herramientas/Equipos'
let materialsSearchQuery = "";
let financesSubTab = "diario"; // 'diario' | 'cobrar' | 'pagar' | 'rentabilidad'
let ledgerSearchQuery = "";
let ledgerTypeFilter = "all"; // 'all' | 'ingreso' | 'egreso' | 'saldo_inicial' | 'transferencia'
let ledgerAccountFilter = "all";
let ledgerCategoryFilter = "all";
let ledgerClientFilter = "all";
let ledgerDateFrom = "";
let ledgerDateTo = "";
let ledgerWeekOnly = false;
let ledgerSortOrder = "desc";
let cxpSubFilter = "activas"; // 'activas' | 'pagadas' | 'todas'
let cxpSearchQuery = "";
let cxcManualFilter = "pendientes"; // 'pendientes' | 'cobradas' | 'todas'
let cxcSearchQuery = "";
let cloudSyncStatus = GAS_API_URL ? "online" : "local";
let lastCloudSyncTime = GAS_API_URL ? "Conectado" : "Modo local";
let lastKnownCloudRevision = Number(localStorage.getItem(CLOUD_REV_KEY) || "0") || 0;
let hasUnsyncedLocalChanges = Boolean(localStorage.getItem(DIRTY_FLAG_KEY));
let hasSyncedFromCloudOnce = false;
let cloudPushInFlight = false;
let cloudPushPending = false;
let cloudPushPendingReason = "Cola";
let cloudPushDebounceTimer = null;
let cloudRetryTimer = null;
let lastSyncedTabHashes = {};
let dirtyTabsSet = new Set();
let explicitDeletedIds = {};
let baseRecordDigests = {};
let forceFullCloudResetPending = false;
let lastLocalMutationTs = 0;
let lastManualLoginTs = 0;
let pendingLoginAbsorbForceLogout = false;
let isInitialCloudHydrating = false;
let lastCloudSyncError = "";
let localStorageQuotaDegraded = false;
let idbConnPromise = null;
let liveTickerInterval = null;
let cloudPollInterval = null;
let deferredInstallPrompt = null;
let voiceRecognizer = null;
let isBotListening = false;

// Estados temporales para modales
let tempOrderItems = [];
let tempOrderBom = [];
let tempOrderRefPhotos = [];
let tempOrderVideosLinks = [];
let tempTemplateBom = [];
let tempPaymentLines = [];
let tempFinMovePhoto = "";
let tempEditFinPhoto = "";
let tempTrfPhoto1 = "";
let tempTrfPhoto2 = "";
let tempPayCxpPhoto = "";
let tempManualCxcPhoto = "";

/* ============================================================================
   1. UTILIDADES GENERALES, TELÉFONOS, FECHAS Y CRONÓMETRO EXACTO AL SEGUNDO
   ============================================================================ */
function escapeHtml(str) {
  return String(str === undefined || str === null ? "" : str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function safeJsonParse(raw, fallback) {
  if (raw === undefined || raw === null || raw === "") return fallback;
  if (typeof raw === "object") return raw;
  try { return JSON.parse(String(raw)); } catch (e) { return fallback; }
}

function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }

function fmtUsd(n) {
  return "$" + (Number(n) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtBs(usd, rate) {
  const r = Number(rate || getActiveWorkshopRate() || 0);
  if (!r) return "Bs. 0,00";
  return "Bs. " + ((Number(usd) || 0) * r).toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatOrderCode(num) {
  const raw = String(num === undefined || num === null ? "" : num).trim();
  if (/^WEB-/i.test(raw)) return raw;
  const n = Math.max(1, parseInt(raw || "1", 10) || 1);
  return String(n).padStart(3, "0");
}

function getTodayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getLocalDateTimeISO() {
  const d = new Date();
  return `${getTodayISO()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
}

function cleanDateISO(raw, includeTime = false) {
  if (raw === undefined || raw === null || raw === "") return "";
  const str = String(raw).trim().replace(/^["']+|["']+$/g, "").trim();
  if (!str) return "";
  if (str.includes("T")) {
    const d = new Date(str);
    if (!isNaN(d.getTime())) {
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      if (!includeTime || str.includes("T04:00:00") || str.includes("T00:00:00")) {
        return `${yyyy}-${mm}-${dd}`;
      }
      const hh = String(d.getHours()).padStart(2, "0");
      const min = String(d.getMinutes()).padStart(2, "0");
      const sec = String(d.getSeconds()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd} ${hh}:${min}:${sec}`;
    }
    return str.split("T")[0];
  }
  return includeTime ? str.slice(0, 19) : str.slice(0, 10);
}

function formatShortDate(str) {
  if (!str) return "—";
  const cleaned = cleanDateISO(str, false);
  const d = String(cleaned).slice(0, 10).split("-");
  return d.length === 3 ? `${d[2]}/${d[1]}/${d[0].slice(-2)}` : cleaned;
}

function normalizePhoneWithCode(rawPhone, defaultCode = "58") {
  const raw = String(rawPhone || "").trim();
  if (!raw) return "";
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  const cc = String(defaultCode || (db && db.config && db.config.codigoPaisDefault) || "58").replace(/\D/g, "") || "58";
  if (raw.startsWith("+")) return digits;
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.startsWith(cc) && digits.length >= cc.length + 9) return digits;
  if (digits.startsWith("0")) return cc + digits.slice(1);
  if (digits.length === 10) return cc + digits;
  return digits;
}

function formatDisplayPhone(rawPhone) {
  const clean = normalizePhoneWithCode(rawPhone);
  if (!clean) return "";
  if (clean.startsWith("58") && clean.length === 12) {
    return `+58 ${clean.slice(2, 5)}-${clean.slice(5)}`;
  }
  return "+" + clean;
}

function getWorkCategories() {
  return (db && db.config && Array.isArray(db.config.categorias_trabajo) && db.config.categorias_trabajo.length)
    ? db.config.categorias_trabajo : DEFAULT_CATEGORIES;
}

function getWorkThemes() {
  return (db && db.config && Array.isArray(db.config.tematicas) && db.config.tematicas.length)
    ? db.config.tematicas : DEFAULT_THEMES;
}

function getMaterialUnits() {
  return (db && db.config && Array.isArray(db.config.unidades_material) && db.config.unidades_material.length)
    ? db.config.unidades_material : DEFAULT_MATERIAL_UNITS;
}

function getWhatsAppTemplates() {
  return { ...DEFAULT_WA_TEMPLATES, ...((db && db.config && db.config.wa_templates) || {}) };
}

function matchesGlobalDateRange(dateStr) {
  if (!globalDateFrom && !globalDateTo) return true;
  const d = String(dateStr || "").slice(0, 10);
  if (!d) return true;
  if (globalDateFrom && d < globalDateFrom) return false;
  if (globalDateTo && d > globalDateTo) return false;
  return true;
}

function applyGlobalDateFilter() {
  globalDateFrom = document.getElementById("global-date-from")?.value || "";
  globalDateTo = document.getElementById("global-date-to")?.value || "";
  renderApp();
}

function setGlobalDatePreset(preset) {
  const today = getTodayISO();
  if (preset === "hoy") {
    globalDateFrom = today;
    globalDateTo = today;
  } else if (preset === "semana") {
    const now = new Date();
    const day = now.getDay();
    const diffMon = day === 0 ? -6 : 1 - day;
    const mon = new Date(now.getTime() + diffMon * 86400000);
    const sun = new Date(mon.getTime() + 6 * 86400000);
    globalDateFrom = `${mon.getFullYear()}-${String(mon.getMonth() + 1).padStart(2, "0")}-${String(mon.getDate()).padStart(2, "0")}`;
    globalDateTo = `${sun.getFullYear()}-${String(sun.getMonth() + 1).padStart(2, "0")}-${String(sun.getDate()).padStart(2, "0")}`;
  } else if (preset === "mes") {
    globalDateFrom = today.slice(0, 7) + "-01";
    globalDateTo = today;
  } else {
    globalDateFrom = "";
    globalDateTo = "";
  }
  const fEl = document.getElementById("global-date-from");
  const tEl = document.getElementById("global-date-to");
  if (fEl) fEl.value = globalDateFrom;
  if (tEl) tEl.value = globalDateTo;
  renderApp();
}

function getOrderUrgency(o) {
  if (!o || o.estado === "entregado" || o.estado === "anulado" || !o.fecha_entrega) {
    return { level: "ok", cardClass: "", rowClass: "", badgeHtml: "" };
  }
  const today = getTodayISO();
  const dEnt = new Date(String(o.fecha_entrega).slice(0, 10) + "T12:00:00");
  const dHoy = new Date(today + "T12:00:00");
  const diffDays = Math.round((dEnt - dHoy) / 86400000);

  if (diffDays < 0) {
    return {
      level: "overdue",
      cardClass: "order-card--overdue",
      rowClass: "row-overdue",
      badgeHtml: `<span class="badge badge--danger badge--blink"><i class="fas fa-bell"></i> VENCIDA (${Math.abs(diffDays)}d)</span>`
    };
  }
  if (diffDays === 0) {
    return {
      level: "today",
      cardClass: "order-card--due-soon",
      rowClass: "row-due-soon",
      badgeHtml: `<span class="badge badge--warn badge--blink"><i class="fas fa-clock"></i> ENTREGA HOY</span>`
    };
  }
  if (diffDays === 1) {
    return {
      level: "soon",
      cardClass: "order-card--due-soon",
      rowClass: "row-due-soon",
      badgeHtml: `<span class="badge badge--warn"><i class="fas fa-hourglass-half"></i> MAÑANA</span>`
    };
  }
  return { level: "ok", cardClass: "", rowClass: "", badgeHtml: "" };
}

function formatDurationMin(totalMin) {
  const m = Math.max(0, Math.round(Number(totalMin) || 0));
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return h === 0 ? `${rem}m` : `${h}h ${String(rem).padStart(2, "0")}m`;
}

function formatExactSeconds(totalSec) {
  const s = Math.max(0, Math.floor(Number(totalSec) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}h ${m}m ${rem}s`;
  if (m > 0) return `${m}m ${rem}s`;
  return `${rem}s`;
}

function getOrderBaseSeconds(order) {
  if (!order) return 0;
  if (order.tiempo_real_seg !== undefined && order.tiempo_real_seg !== null && order.tiempo_real_seg !== "") {
    return Math.max(0, Math.floor(Number(order.tiempo_real_seg) || 0));
  }
  return Math.max(0, Math.round((Number(order.tiempo_real_min) || 0) * 60));
}

function getOrderLiveSeconds(order) {
  if (!order) return 0;
  const baseSec = getOrderBaseSeconds(order);
  if (order.inicio_activo_ts) {
    const startMs = Number(order.inicio_activo_ts) || 0;
    if (startMs > 0) return baseSec + Math.max(0, Math.floor((Date.now() - startMs) / 1000));
  }
  return baseSec;
}

function getOrderLiveMinutes(order) { return getOrderLiveSeconds(order) / 60; }

function pauseOrderTimerSilently(order) {
  if (!order || !order.inicio_activo_ts) return 0;
  const startMs = Number(order.inicio_activo_ts) || 0;
  const elapsedSec = startMs > 0 ? Math.max(0, Math.floor((Date.now() - startMs) / 1000)) : 0;
  const nextSec = getOrderBaseSeconds(order) + elapsedSec;
  order.tiempo_real_seg = nextSec;
  order.tiempo_real_min = round2(nextSec / 60);
  order.inicio_activo_ts = null;
  return elapsedSec;
}

function formatTimerClock(order) {
  const totalSec = getOrderLiveSeconds(order);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function isManager(user) { const u = user || currentUser; return Boolean(u && (u.rol === "admin" || u.rol === "jefe")); }
function isAdmin(user) { const u = user || currentUser; return Boolean(u && u.rol === "admin"); }
function getStateMeta(key) { return ORDER_STATES.find((s) => s.key === key) || ORDER_STATES[0]; }
function getUserById(uid) { return (db && db.usuarios || []).find((u) => u.id_usuario === uid) || null; }
function getMaterialById(mid) { return (db && db.materiales || []).find((m) => m.id_material === mid) || null; }
function getOrderById(oid) { return (db && db.ordenes || []).find((o) => o.id_orden === oid) || null; }

function getActiveWorkshopRate() {
  const cfg = (db && db.config) || {};
  const manual = Number(cfg.tasaManual) || 0;
  if (manual > 0) return manual;
  const eur = Number(cfg.tasaBcv) || 0;
  if (eur > 0) return eur;
  const usd = Number(cfg.tasaBcvUsd) || 0;
  if (usd > 0) return usd;
  return Number(cfg.tasaBinance) || 0;
}

function isManualWorkshopRateActive() {
  return Boolean(db && db.config && Number(db.config.tasaManual) > 0);
}

function getActiveRateLabel() {
  const cfg = (db && db.config) || {};
  if (Number(cfg.tasaManual) > 0) return "Manual";
  if (Number(cfg.tasaBcv) > 0) return "BCV €";
  if (Number(cfg.tasaBcvUsd) > 0) return "BCV $";
  return "BCV";
}

function getBankAccounts() {
  return (db && db.config && Array.isArray(db.config.bancos_cuentas) && db.config.bancos_cuentas.length)
    ? db.config.bancos_cuentas : getInitialDatabase().config.bancos_cuentas;
}

function findBankAccountById(accId) {
  const accs = getBankAccounts();
  return accs.find((a) => a.id === accId) || accs.find((a) => normalizeText(a.nombre) === normalizeText(accId)) || null;
}

function suggestMethodForBankAccount(accId) {
  const acc = findBankAccountById(accId);
  if (!acc) return "efectivo_usd";
  const nm = normalizeText(acc.nombre);
  if (acc.moneda === "VES") return nm.includes("pago movil") ? "pago_movil" : "transferencia";
  if (nm.includes("zelle")) return "zelle";
  if (nm.includes("binance") || nm.includes("usdt")) return "binance";
  return "efectivo_usd";
}

function extractTransferGroupId(m) {
  if (!m) return "";
  if (m.transfer_group_id) return String(m.transfer_group_id).trim();
  const match = String(m.referencia || "").match(/\[TRF:([A-Za-z0-9_-]+)\]/);
  return match ? match[1] : "";
}

function cleanDisplayReference(ref) {
  return String(ref || "").replace(/\s*\[TRF:[A-Za-z0-9_-]+\]/g, "").trim();
}

function isTransferMovement(m) {
  if (!m) return false;
  if (m.es_transferencia === true || String(m.es_transferencia).toLowerCase() === "true") return true;
  if (extractTransferGroupId(m)) return true;
  const cat = normalizeText(m.categoria || "");
  return cat.includes("transferencia entre cuentas") || cat === "transferencia interna" || cat.startsWith("transferencia");
}

function isInitialBalanceMovement(m) {
  if (!m) return false;
  if (m.es_saldo_inicial === true || String(m.es_saldo_inicial).toLowerCase() === "true") return true;
  const cat = normalizeText(m.categoria || "");
  return cat.startsWith("saldo inicial");
}

function isNonOperatingMovement(m) {
  return isTransferMovement(m) || isInitialBalanceMovement(m);
}

function getMovementPhotos(m) {
  if (!m) return [];
  const out = [];
  const raw1 = String(m.comprobante_foto || "").trim();
  if (raw1) {
    if (raw1.startsWith("[")) {
      const parsed = safeJsonParse(raw1, []);
      if (Array.isArray(parsed)) parsed.forEach((u) => { if (u && String(u).trim()) out.push(String(u).trim()); });
    } else {
      out.push(raw1);
    }
  }
  const raw2 = String(m.comprobante_foto_2 || "").trim();
  if (raw2 && !out.includes(raw2)) out.push(raw2);
  return out;
}

function encodeMovementPhotos(photosArr) {
  const clean = (Array.isArray(photosArr) ? photosArr : []).map((x) => String(x || "").trim()).filter(Boolean);
  if (!clean.length) return { comprobante_foto: "", comprobante_foto_2: "" };
  if (clean.length === 1) return { comprobante_foto: clean[0], comprobante_foto_2: "" };
  return { comprobante_foto: JSON.stringify(clean.slice(0, 2)), comprobante_foto_2: clean[1] };
}

function getFinanceCategories(tipo = "egreso") {
  const cfgCats = (db && db.config && db.config.finanzas_categorias) || {};
  const isIng = tipo === "ingreso";
  const base = isIng
    ? (Array.isArray(cfgCats.ingresos_extra) && cfgCats.ingresos_extra.length ? cfgCats.ingresos_extra : DEFAULT_FINANCE_CATEGORIES_INGRESO)
    : (Array.isArray(cfgCats.egresos) && cfgCats.egresos.length ? cfgCats.egresos : DEFAULT_FINANCE_CATEGORIES_EGRESO);
  return base.slice();
}

function ensureFinanceCategoriesConfig() {
  if (!db.config.finanzas_categorias || typeof db.config.finanzas_categorias !== "object") {
    db.config.finanzas_categorias = {
      egresos: [...DEFAULT_FINANCE_CATEGORIES_EGRESO],
      ingresos_extra: [...DEFAULT_FINANCE_CATEGORIES_INGRESO]
    };
  }
  if (!Array.isArray(db.config.finanzas_categorias.egresos) || !db.config.finanzas_categorias.egresos.length) {
    db.config.finanzas_categorias.egresos = [...DEFAULT_FINANCE_CATEGORIES_EGRESO];
  }
  if (!Array.isArray(db.config.finanzas_categorias.ingresos_extra) || !db.config.finanzas_categorias.ingresos_extra.length) {
    db.config.finanzas_categorias.ingresos_extra = [...DEFAULT_FINANCE_CATEGORIES_INGRESO];
  }
  return db.config.finanzas_categorias;
}

function getManualReceivables() {
  if (!db || !db.config) return [];
  if (!Array.isArray(db.config.cuentas_por_cobrar_manuales)) db.config.cuentas_por_cobrar_manuales = [];
  return db.config.cuentas_por_cobrar_manuales;
}

function getBalancesPorCuenta() {
  const cuentas = getBankAccounts();
  const balances = {};
  cuentas.forEach((c) => {
    balances[c.id] = Number(c.saldo_inicial || 0);
  });
  (db && db.finanzas || []).forEach((m) => {
    if (!m) return;
    let cid = m.cuenta_id || "";
    if (!cid || !(cid in balances)) {
      const matched = cuentas.find((c) => c.id === cid || normalizeText(c.nombre) === normalizeText(m.cuenta_nombre || ""));
      if (matched) cid = matched.id;
    }
    if (!cid || !(cid in balances)) return;
    const amt = Number(m.monto_usd) || 0;
    if (m.tipo === "ingreso") balances[cid] = round2(balances[cid] + amt);
    else if (m.tipo === "egreso") balances[cid] = round2(balances[cid] - amt);
  });
  let totalLiquido = 0;
  let totalNetoGlobal = 0;
  cuentas.forEach((c) => {
    const val = round2(balances[c.id] || 0);
    balances[c.id] = val;
    if (val > 0) totalLiquido += val;
    totalNetoGlobal += val;
  });
  return { balances, cuentas, totalLiquido: round2(totalLiquido), totalNetoGlobal: round2(totalNetoGlobal) };
}

function getAccountBalance(accId) {
  const info = getBalancesPorCuenta();
  return round2(info.balances[accId] || 0);
}

function getTotalPendingReceivables() {
  const ordPending = (db && db.ordenes || [])
    .filter((o) => o && o.estado !== "anulado" && Number(o.saldo_pendiente) > 0.01)
    .reduce((s, o) => s + (Number(o.saldo_pendiente) || 0), 0);
  const manPending = getManualReceivables()
    .filter((c) => c && c.estado !== "cobrada" && Number(c.saldo_pendiente) > 0.01)
    .reduce((s, c) => s + (Number(c.saldo_pendiente) || 0), 0);
  return round2(ordPending + manPending);
}

function showToast(msg, type = "ok") {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.className = `bc-toast toast--${type}`;
  el.classList.remove("hidden");
  clearTimeout(window.__bcToastTimer);
  window.__bcToastTimer = setTimeout(() => el.classList.add("hidden"), 3400);
}

function isAnyModalOpen() {
  const root = document.getElementById("modal-root");
  return Boolean(root && root.children.length > 0);
}
function closeModal() { const root = document.getElementById("modal-root"); if (root) root.innerHTML = ""; }
function openModalHtml(html) { const root = document.getElementById("modal-root"); if (root) root.innerHTML = html; }

function getUserInitials(name) {
  const p = String(name || "BC").trim().split(/\s+/);
  return ((p[0] || "B")[0] + (p[1] ? p[1][0] : "")).toUpperCase();
}

function normalizeText(str) {
  return String(str || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function getCleanDriveImageUrl(url) {
  if (!url) return "";
  if (url.startsWith("data:")) return url;
  const m = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m && m[1] && !url.includes("/preview")) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1200`;
  return url;
}

function compressImageFile(file, maxW = 1080, quality = 0.76) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        let w = img.width, h = img.height;
        if (w > maxW) { h = Math.round((h * maxW) / w); w = maxW; }
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        let dataUrl = canvas.toDataURL("image/jpeg", quality);
        if (!GAS_API_URL && dataUrl.length > 90000) dataUrl = canvas.toDataURL("image/jpeg", 0.55);
        resolve(dataUrl);
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function readVideoFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (file.size > 15 * 1024 * 1024) {
      reject(new Error("El video supera 15 MB. Sube un clip más corto o pega su enlace de TikTok/Drive."));
      return;
    }
    const r = new FileReader();
    r.onload = (ev) => resolve(ev.target.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

async function uploadMediaSmart(base64DataUrl, subfolder = "referencia", prefix = "media", ext = "jpg") {
  if (!GAS_API_URL) return { url: base64DataUrl, storedInDrive: false };
  try {
    const res = await callGasApi({
      action: "upload_media",
      base64: base64DataUrl,
      subfolder: subfolder,
      fileName: `${prefix}_${Date.now()}.${ext}`
    }, 35000);
    if (res && res.success && res.data && res.data.url) {
      return { url: res.data.url, storedInDrive: true, isVideo: Boolean(res.data.isVideo) };
    }
  } catch (e) {}
  return { url: base64DataUrl, storedInDrive: false };
}

/* ============================================================================
   2. BASE DE DATOS INICIAL LIMPIA (SIN DEMOS + PERFILES CON JESÚS)
   ============================================================================ */
function getInitialDatabase() {
  const today = getTodayISO();
  return {
    config: {
      empresa_nombre: "Bauhaus Craft",
      empresa_lema: "Papelería Creativa · Madera · Vinil · Encuadernados · Displays",
      codigoPaisDefault: "58",
      tasaManual: 0,
      tasaBcv: 0,
      tasaBcvUsd: 0,
      tasaBinance: 0,
      tasaFechaActualizacion: "",
      correlativoOrden: 1,
      porcentaje_consumibles: 5,
      ordenes_pct_consumibles: {},
      ordenes_cotizacion_meta: {},
      drivePhotosUrl: "",
      bitacora_lecturas: {},
      forzar_actualizacion_version: "",
      force_logout_all_event: null,
      categorias_trabajo: [...DEFAULT_CATEGORIES],
      tematicas: [...DEFAULT_THEMES],
      unidades_material: [...DEFAULT_MATERIAL_UNITS],
      finanzas_categorias: {
        egresos: [...DEFAULT_FINANCE_CATEGORIES_EGRESO],
        ingresos_extra: [...DEFAULT_FINANCE_CATEGORIES_INGRESO]
      },
      cuentas_por_cobrar_manuales: [],
      wa_templates: { ...DEFAULT_WA_TEMPLATES },
      bancos_cuentas: [
        { id: "CTA-EFEC-USD", nombre: "Caja Efectivo USD", moneda: "USD", saldo_inicial: 0.00 },
        { id: "CTA-PM-BS",    nombre: "Pago Móvil / Banco Bs", moneda: "VES", saldo_inicial: 0.00 },
        { id: "CTA-ZELLE",    nombre: "Zelle / Divisas Digital", moneda: "USD", saldo_inicial: 0.00 },
        { id: "CTA-BINANCE",  nombre: "Binance USDT", moneda: "USD", saldo_inicial: 0.00 }
      ]
    },
    usuarios: [
      { id_usuario: "USR-MOISES", nombre: "Moises Gonzalez", rol: "admin", rol_label: "Administrador", especialidad: "Administración del Sistema, Perfiles y Respaldos", pin: "240804", telefono: "", activo: true, fecha_ingreso: today },
      { id_usuario: "USR-ANTONELA", nombre: "Antonela García", rol: "jefe", rol_label: "Jefe / Dirección", especialidad: "Dirección Creativa, Órdenes, Inventario y Finanzas", pin: "123456", telefono: "", activo: true, fecha_ingreso: today },
      { id_usuario: "USR-MILENA", nombre: "Milena Rísquez", rol: "jefe", rol_label: "Jefe / Dirección", especialidad: "Dirección Operativa, Producción, Costos y Entregas", pin: "111111", telefono: "", activo: true, fecha_ingreso: today },
      { id_usuario: "USR-JESUS", nombre: "Jesús", rol: "jefe", rol_label: "Jefe / Dirección", especialidad: "Pruebas, Control Operativo, Inventario y Mejoras", pin: "333333", telefono: "", activo: true, fecha_ingreso: today },
      { id_usuario: "USR-VALENTINA", nombre: "Valentina", rol: "colaborador", rol_label: "Colaboradora Taller", especialidad: "Diseño, Corte, Armado y Producción Creativa", pin: "222222", telefono: "", activo: true, fecha_ingreso: today }
    ],
    clientes: [],
    materiales: [],
    movimientos_materiales: [],
    lista_compras: [],
    plantillas_productos: [],
    ordenes: [],
    bitacora: [],
    finanzas: [],
    cuentas_por_pagar: [],
    papelera_respaldo: []
  };
}

/* --- CAPA DE ALMACENAMIENTO BLINDADA (LOCALSTORAGE + INDEXEDDB ANTI-QUOTA) ---
   Evita errores QuotaExceededError cuando el navegador comparte los 5 MB de
   localStorage entre varias apps en el mismo dominio (ej: github.io). */
function idbOpen() {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  if (idbConnPromise) return idbConnPromise;
  idbConnPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_DB_NAME, 1);
      req.onupgradeneeded = (ev) => {
        const idb = ev.target.result;
        if (!idb.objectStoreNames.contains(IDB_STORE_NAME)) idb.createObjectStore(IDB_STORE_NAME);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch (e) {
      resolve(null);
    }
  });
  return idbConnPromise;
}

function idbSet(key, val) {
  return idbOpen().then((idb) => {
    if (!idb) return false;
    return new Promise((resolve) => {
      try {
        const tx = idb.transaction(IDB_STORE_NAME, "readwrite");
        tx.objectStore(IDB_STORE_NAME).put(val, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) { resolve(false); }
    });
  }).catch(() => false);
}

function idbGet(key) {
  return idbOpen().then((idb) => {
    if (!idb) return null;
    return new Promise((resolve) => {
      try {
        const tx = idb.transaction(IDB_STORE_NAME, "readonly");
        const req = tx.objectStore(IDB_STORE_NAME).get(key);
        req.onsuccess = () => resolve(req.result !== undefined ? req.result : null);
        req.onerror = () => resolve(null);
      } catch (e) { resolve(null); }
    });
  }).catch(() => null);
}

function idbDelete(key) {
  return idbOpen().then((idb) => {
    if (!idb) return false;
    return new Promise((resolve) => {
      try {
        const tx = idb.transaction(IDB_STORE_NAME, "readwrite");
        tx.objectStore(IDB_STORE_NAME).delete(key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) { resolve(false); }
    });
  }).catch(() => false);
}

function safeStorageSet(key, value) {
  const strVal = String(value === undefined || value === null ? "" : value);
  idbSet(key, strVal);
  try {
    localStorage.setItem(key, strVal);
    if (key === STORAGE_KEY) localStorageQuotaDegraded = false;
    return true;
  } catch (e) {
    // Si localStorage está lleno (ej. 5 MB compartidos con otra app en el mismo dominio),
    // liberamos primero la copia en caché de STORAGE_KEY para dejar espacio a metadatos pequeños
    // (sin afectar RAM, IndexedDB ni Google Sheets).
    if (key !== STORAGE_KEY) {
      try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.setItem(key, strVal);
        return true;
      } catch (e2) {}
    }
    localStorageQuotaDegraded = true;
    return false;
  }
}

function safeStorageRemove(key) {
  idbDelete(key);
  try { localStorage.removeItem(key); } catch (e) {}
}

function stripHeavyMediaForLocalCache(obj) {
  if (typeof obj === "string") {
    return (obj.length > 4000 && obj.startsWith("data:")) ? "" : obj;
  }
  if (!obj || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map(stripHeavyMediaForLocalCache);
  const out = {};
  Object.keys(obj).forEach((k) => {
    out[k] = stripHeavyMediaForLocalCache(obj[k]);
  });
  return out;
}

function buildSlimDbForLocalStorage(targetDb) {
  const slim = stripHeavyMediaForLocalCache(targetDb || db || {});
  if (Array.isArray(slim.papelera_respaldo) && slim.papelera_respaldo.length > 25) {
    slim.papelera_respaldo = slim.papelera_respaldo.slice(0, 25);
  }
  return slim;
}

function persistDbLocalSafe(targetDb = db) {
  if (!targetDb) return false;
  idbSet(STORAGE_KEY, targetDb);
  try {
    const json = JSON.stringify(buildSlimDbForLocalStorage(targetDb));
    localStorage.setItem(STORAGE_KEY, json);
    localStorageQuotaDegraded = false;
    return true;
  } catch (e) {
    // Si incluso la copia ligera no cabe en localStorage, la retiramos para que
    // no bloquee claves pequeñas y dejamos IndexedDB + Google Sheets como respaldo completo.
    try { localStorage.removeItem(STORAGE_KEY); } catch (e2) {}
    localStorageQuotaDegraded = true;
    return false;
  }
}

function getLocalStorageUsageReport() {
  let bauhausBytes = 0;
  let otherBytes = 0;
  let bauhausKeys = 0;
  let otherKeys = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      const v = localStorage.getItem(k) || "";
      const bytes = (k.length + v.length) * 2;
      if (k.startsWith("BAUHAUS_CRAFT_")) {
        bauhausBytes += bytes;
        bauhausKeys++;
      } else {
        otherBytes += bytes;
        otherKeys++;
      }
    }
  } catch (e) {}
  return {
    bauhausKb: Math.round(bauhausBytes / 1024),
    otherKb: Math.round(otherBytes / 1024),
    totalKb: Math.round((bauhausBytes + otherBytes) / 1024),
    bauhausKeys,
    otherKeys
  };
}

function clearBauhausLocalCacheOnly() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SYNC_META_KEY);
    localStorage.removeItem(CLOUD_REV_KEY);
  } catch (e) {}
  idbDelete(STORAGE_KEY);
  localStorageQuotaDegraded = false;
  showToast("Caché local de Bauhaus Craft liberado. Tus datos en Google Sheets siguen intactos.", "ok");
  openCloudSyncModal();
}

function loadSyncMeta() {
  const meta = safeJsonParse(localStorage.getItem(SYNC_META_KEY), null);
  if (!meta || typeof meta !== "object") {
    lastSyncedTabHashes = {};
    dirtyTabsSet = new Set();
    explicitDeletedIds = {};
    baseRecordDigests = {};
    hasSyncedFromCloudOnce = false;
    forceFullCloudResetPending = false;
    return;
  }
  lastSyncedTabHashes = meta.tabHashes && typeof meta.tabHashes === "object" ? meta.tabHashes : {};
  dirtyTabsSet = new Set(Array.isArray(meta.dirtyTabs) ? meta.dirtyTabs : []);
  explicitDeletedIds = meta.deletedIds && typeof meta.deletedIds === "object" ? meta.deletedIds : {};
  baseRecordDigests = meta.baseDigests && typeof meta.baseDigests === "object" ? meta.baseDigests : {};
  hasSyncedFromCloudOnce = Boolean(meta.hasSyncedOnce);
  forceFullCloudResetPending = Boolean(meta.forceFullReset);
}

function saveSyncMeta() {
  const payload = JSON.stringify({
    tabHashes: lastSyncedTabHashes || {},
    dirtyTabs: Array.from(dirtyTabsSet || []),
    deletedIds: explicitDeletedIds || {},
    baseDigests: baseRecordDigests || {},
    hasSyncedOnce: Boolean(hasSyncedFromCloudOnce),
    forceFullReset: Boolean(forceFullCloudResetPending)
  });
  safeStorageSet(SYNC_META_KEY, payload);
}

function recordExplicitDelete(tabKey, id) {
  const cleanId = String(id || "").trim();
  if (!tabKey || !cleanId) return;
  if (!explicitDeletedIds[tabKey]) explicitDeletedIds[tabKey] = [];
  if (!explicitDeletedIds[tabKey].includes(cleanId)) explicitDeletedIds[tabKey].push(cleanId);
  dirtyTabsSet.add(tabKey);
  saveSyncMeta();
}

function getNextSafeOrderCorrelativo() {
  let maxNum = 0;
  (db && db.ordenes || []).forEach((o) => {
    const raw = String(o && o.codigo_orden || "").trim();
    if (/^\d+$/.test(raw)) {
      const n = parseInt(raw, 10);
      if (n > maxNum) maxNum = n;
    }
  });
  const cfgNum = Math.max(1, parseInt(String((db && db.config && db.config.correlativoOrden) || 1), 10) || 1);
  return Math.max(cfgNum, maxNum + 1);
}

function loadDatabase() {
  loadSyncMeta();
  const saved = safeJsonParse(localStorage.getItem(STORAGE_KEY), null);
  const init = getInitialDatabase();
  if (!saved || typeof saved !== "object") {
    db = init;
    // En modo nube no persistimos una copia vacía antes de hidratar desde Google Sheets;
    // en modo 100% local (sin GAS_API_URL) sí la guardamos localmente.
    if (!GAS_API_URL) {
      persistDbLocalSafe(db);
    }
    return;
  }
  db = {
    config: { ...init.config, ...(saved.config || {}) },
    usuarios: Array.isArray(saved.usuarios) && saved.usuarios.length ? saved.usuarios : init.usuarios,
    clientes: Array.isArray(saved.clientes) ? saved.clientes : [],
    materiales: Array.isArray(saved.materiales) ? saved.materiales : [],
    movimientos_materiales: Array.isArray(saved.movimientos_materiales) ? saved.movimientos_materiales : [],
    lista_compras: Array.isArray(saved.lista_compras) ? saved.lista_compras : [],
    plantillas_productos: Array.isArray(saved.plantillas_productos) ? saved.plantillas_productos : [],
    ordenes: Array.isArray(saved.ordenes) ? saved.ordenes : [],
    bitacora: Array.isArray(saved.bitacora) ? saved.bitacora : [],
    finanzas: Array.isArray(saved.finanzas) ? saved.finanzas : [],
    cuentas_por_pagar: Array.isArray(saved.cuentas_por_pagar) ? saved.cuentas_por_pagar : [],
    papelera_respaldo: Array.isArray(saved.papelera_respaldo) ? saved.papelera_respaldo : []
  };
  if (!Array.isArray(db.config.bancos_cuentas) || !db.config.bancos_cuentas.length) db.config.bancos_cuentas = init.config.bancos_cuentas;
  if (!db.config.bitacora_lecturas || typeof db.config.bitacora_lecturas !== "object") db.config.bitacora_lecturas = {};
  if (!Array.isArray(db.config.categorias_trabajo) || !db.config.categorias_trabajo.length) db.config.categorias_trabajo = [...DEFAULT_CATEGORIES];
  if (!Array.isArray(db.config.tematicas) || !db.config.tematicas.length) db.config.tematicas = [...DEFAULT_THEMES];
  if (!Array.isArray(db.config.unidades_material) || !db.config.unidades_material.length) db.config.unidades_material = [...DEFAULT_MATERIAL_UNITS];
  if (!db.config.wa_templates) db.config.wa_templates = { ...DEFAULT_WA_TEMPLATES };
  db.ordenes.forEach((o) => normalizeOrder(o));
}

function normalizeOrder(o) {
  if (!o) return;
  if (o.codigo_orden !== undefined && o.codigo_orden !== null && String(o.codigo_orden).trim() !== "") {
    o.codigo_orden = formatOrderCode(o.codigo_orden);
  }
  if (o.tiempo_real_seg === undefined || o.tiempo_real_seg === null || o.tiempo_real_seg === "") {
    o.tiempo_real_seg = Math.max(0, Math.round((Number(o.tiempo_real_min) || 0) * 60));
  } else {
    o.tiempo_real_seg = Math.max(0, Math.floor(Number(o.tiempo_real_seg) || 0));
  }
  o.tiempo_real_min = round2(o.tiempo_real_seg / 60);
  o.fecha_ingreso = cleanDateISO(o.fecha_ingreso || getTodayISO(), false);
  o.fecha_toma_pedido = cleanDateISO(o.fecha_toma_pedido || o.fecha_ingreso || getTodayISO(), false);
  o.fecha_entrega = cleanDateISO(o.fecha_entrega || "", false);
  if (o.fecha_anulacion) o.fecha_anulacion = cleanDateISO(o.fecha_anulacion, true);
  if (o.ultima_actualizacion) o.ultima_actualizacion = cleanDateISO(o.ultima_actualizacion, true);
  if (!o.hora_entrega) o.hora_entrega = "Por acordar";
  if (!o.tematica) o.tematica = "";
  o.items = Array.isArray(o.items) ? o.items : safeJsonParse(o.items_json, []);
  if (o.items.length === 0 && o.titulo_trabajo) {
    o.items = [{ id: "IT-0", nombre: o.titulo_trabajo, por_cantidad: false, cantidad: Number(o.cantidad) || 1, precio_unit: Number(o.precio_venta) || 0, subtotal: Number(o.precio_venta) || 0 }];
  }
  o.materiales_usados = Array.isArray(o.materiales_usados) ? o.materiales_usados : safeJsonParse(o.materiales_json, []);
  o.fotos_referencia = Array.isArray(o.fotos_referencia) ? o.fotos_referencia : safeJsonParse(o.fotos_referencia_json, []);
  o.videos_enlaces = Array.isArray(o.videos_enlaces) ? o.videos_enlaces : safeJsonParse(o.videos_enlaces_json, []);
  o.fotos_finales = Array.isArray(o.fotos_finales) ? o.fotos_finales : safeJsonParse(o.fotos_finales_json, []);
  o.comprobantes = Array.isArray(o.comprobantes) ? o.comprobantes : safeJsonParse(o.comprobantes_json, []);
  o.tiempo_sesiones = Array.isArray(o.tiempo_sesiones) ? o.tiempo_sesiones : safeJsonParse(o.tiempo_sesiones_json, []);
  recalcOrderFinancials(o);
}

function getGlobalConsumablesPct() {
  const rawPct = db && db.config && db.config.porcentaje_consumibles !== undefined ? db.config.porcentaje_consumibles : 5;
  return Math.max(0, Math.min(100, round2(Number(rawPct) || 0)));
}

function getOrderConsumablesPct(o) {
  if (o && o.porcentaje_consumibles !== undefined && o.porcentaje_consumibles !== null && o.porcentaje_consumibles !== "") {
    return Math.max(0, Math.min(100, round2(Number(o.porcentaje_consumibles) || 0)));
  }
  const map = db && db.config && db.config.ordenes_pct_consumibles;
  if (o && o.id_orden && map && map[o.id_orden] !== undefined && map[o.id_orden] !== null && map[o.id_orden] !== "") {
    return Math.max(0, Math.min(100, round2(Number(map[o.id_orden]) || 0)));
  }
  return getGlobalConsumablesPct();
}

function setOrderConsumablesPctMap(orderId, pct) {
  if (!orderId || !db || !db.config) return;
  if (!db.config.ordenes_pct_consumibles || typeof db.config.ordenes_pct_consumibles !== "object") {
    db.config.ordenes_pct_consumibles = {};
  }
  db.config.ordenes_pct_consumibles[orderId] = Math.max(0, Math.min(100, round2(Number(pct) || 0)));
}

function isOrderStockDeductibleState(estado) {
  return ["produccion", "revision", "listo", "entregado"].includes(String(estado || ""));
}

function getOrderQuoteMeta(o) {
  const fallbackPct = getOrderConsumablesPct(o);
  const map = db && db.config && db.config.ordenes_cotizacion_meta;
  const saved = (o && o.id_orden && map && map[o.id_orden]) || null;
  const consModo = (o && o.consumibles_modo) || (saved && saved.cons_modo) || "pct";
  const consMonto = (o && o.consumibles_monto_fijo !== undefined && o.consumibles_monto_fijo !== "")
    ? round2(Number(o.consumibles_monto_fijo) || 0)
    : (saved && saved.cons_monto !== undefined ? round2(Number(saved.cons_monto) || 0) : 0);
  const ganModo = (o && o.ganancia_modo) || (saved && saved.gan_modo) || "";
  const ganValor = (o && o.ganancia_valor !== undefined && o.ganancia_valor !== "")
    ? round2(Number(o.ganancia_valor) || 0)
    : (saved && saved.gan_valor !== undefined ? round2(Number(saved.gan_valor) || 0) : null);
  return {
    cons_modo: consModo === "monto" ? "monto" : "pct",
    cons_pct: fallbackPct,
    cons_monto: Math.max(0, consMonto),
    gan_modo: ganModo === "monto" ? "monto" : (ganModo === "pct" ? "pct" : ""),
    gan_valor: ganValor
  };
}

function setOrderQuoteMeta(orderId, meta) {
  if (!orderId || !db || !db.config) return;
  if (!db.config.ordenes_cotizacion_meta || typeof db.config.ordenes_cotizacion_meta !== "object") {
    db.config.ordenes_cotizacion_meta = {};
  }
  db.config.ordenes_cotizacion_meta[orderId] = {
    cons_modo: meta.cons_modo === "monto" ? "monto" : "pct",
    cons_pct: Math.max(0, Math.min(100, round2(Number(meta.cons_pct) || 0))),
    cons_monto: Math.max(0, round2(Number(meta.cons_monto) || 0)),
    gan_modo: meta.gan_modo === "monto" ? "monto" : "pct",
    gan_valor: Math.max(0, round2(Number(meta.gan_valor) || 0))
  };
  setOrderConsumablesPctMap(orderId, db.config.ordenes_cotizacion_meta[orderId].cons_pct);
}

function recalcOrderFinancials(o) {
  if (!o) return;
  const matCost = (o.materiales_usados || []).reduce((acc, m) => {
    const qtyTotal = (Number(m.cantidad) || 0) + (Number(m.merma) || 0);
    m.subtotal = round2(qtyTotal * (Number(m.costo_unitario) || 0));
    return acc + m.subtotal;
  }, 0);
  const meta = getOrderQuoteMeta(o);
  o.costo_materiales = round2(matCost);
  o.consumibles_modo = meta.cons_modo;
  o.porcentaje_consumibles = meta.cons_pct;
  o.consumibles_monto_fijo = meta.cons_monto;
  o.fondo_consumibles = meta.cons_modo === "monto"
    ? Math.max(0, round2(meta.cons_monto))
    : round2(o.costo_materiales * (meta.cons_pct / 100));
  o.costo_total = round2(o.costo_materiales + o.fondo_consumibles);
  o.precio_venta = round2(o.precio_venta);
  o.monto_abonado = round2(o.monto_abonado);
  o.saldo_pendiente = o.estado === "anulado" ? 0 : Math.max(0, round2(o.precio_venta - o.monto_abonado));
  // Utilidad Neta = Venta - Materiales Directos - Fondo Insumos y Consumibles
  o.utilidad_estimada = round2(o.precio_venta - o.costo_materiales - o.fondo_consumibles);
}

function saveDatabase(triggerCloud = true, reason = "Actualización", opts = {}) {
  persistDbLocalSafe(db);
  if (triggerCloud) {
    lastLocalMutationTs = Date.now();
    const fullSerialized = serializeDbForSheets(db);
    if (Array.isArray(opts.tabs) && opts.tabs.length) {
      opts.tabs.forEach((t) => dirtyTabsSet.add(t));
    } else if (opts.forceFullReset) {
      Object.keys(fullSerialized).forEach((k) => dirtyTabsSet.add(k));
      forceFullCloudResetPending = true;
    } else {
      let detectedAny = false;
      Object.keys(fullSerialized).forEach((k) => {
        const h = quickStrHash(JSON.stringify(fullSerialized[k]));
        if (lastSyncedTabHashes[k] !== h) {
          dirtyTabsSet.add(k);
          detectedAny = true;
        }
      });
      if (!detectedAny && Object.keys(lastSyncedTabHashes).length === 0) {
        Object.keys(fullSerialized).forEach((k) => dirtyTabsSet.add(k));
      }
    }

    if (GAS_API_URL) {
      hasUnsyncedLocalChanges = true;
      safeStorageSet(DIRTY_FLAG_KEY, String(lastLocalMutationTs));
      saveSyncMeta();
      updateCloudSyncBadge("pending", "Pendiente de subir...");
      if (opts.immediate) {
        clearTimeout(cloudPushDebounceTimer);
        cloudPushDebounceTimer = null;
        return flushCloudPush(Boolean(opts.forceFullReset), reason);
      }
      queueCloudPush(reason);
    } else {
      saveSyncMeta();
    }
  }
  return Promise.resolve(true);
}

function archiveToRecycleBin(tipo, idEntidad, etiqueta, datosObj, motivo = "") {
  if (!db) return;
  if (!Array.isArray(db.papelera_respaldo)) db.papelera_respaldo = [];
  db.papelera_respaldo.unshift({
    id_eliminado: "DEL-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5).toUpperCase(),
    fecha_eliminacion: getLocalDateTimeISO(),
    tipo_entidad: tipo,
    id_entidad: String(idEntidad || ""),
    etiqueta: String(etiqueta || idEntidad || "Elemento"),
    eliminado_por: currentUser ? currentUser.nombre : "Sistema",
    motivo: motivo || "Eliminado desde Bauhaus Craft",
    datos: JSON.parse(JSON.stringify(datosObj || {}))
  });
  if (db.papelera_respaldo.length > 200) db.papelera_respaldo = db.papelera_respaldo.slice(0, 200);
  dirtyTabsSet.add("papelera_respaldo");
}

/* ============================================================================
   3. MOTOR TURBO DELTA SYNC 3-WAY + CONTROL REMOTO DE CACHÉ Y SESIONES
   ============================================================================ */
const SYNC_COLLECTION_SPECS = [
  { tab: "clientes",               dbKey: "clientes",               idKey: "id_cliente" },
  { tab: "ordenes",                dbKey: "ordenes",                idKey: "id_orden" },
  { tab: "materiales",             dbKey: "materiales",             idKey: "id_material" },
  { tab: "movimientos_materiales", dbKey: "movimientos_materiales", idKey: "id_mov_mat" },
  { tab: "lista_compras",          dbKey: "lista_compras",          idKey: "id_compra" },
  { tab: "plantillas_productos",   dbKey: "plantillas_productos",   idKey: "id_plantilla" },
  { tab: "cuentas_por_pagar",      dbKey: "cuentas_por_pagar",      idKey: "id_cxp" },
  { tab: "bitacora",               dbKey: "bitacora",               idKey: "id_mensaje" },
  { tab: "usuarios",               dbKey: "usuarios",               idKey: "id_usuario" },
  { tab: "finanzas",               dbKey: "finanzas",               idKey: "id_movimiento" },
  { tab: "papelera_respaldo",      dbKey: "papelera_respaldo",      idKey: "id_eliminado" }
];

async function callGasApi(payloadObj, timeoutMs = 28000) {
  if (!GAS_API_URL) throw new Error("URL de Google Apps Script no configurada.");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(GAS_API_URL, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payloadObj),
      signal: ctrl.signal
    });
    const text = await res.text();
    if (res.status === 401 || res.status === 403 || /^\s*<(!doctype\s+)?html/i.test(text)) {
      throw new Error("Google bloqueó el acceso (401/Login). En Apps Script ve a Implementar → Gestionar implementaciones → Editar (✏️), pon 'Ejecutar como: Yo' y 'Quién tiene acceso: Cualquier persona'.");
    }
    try {
      return JSON.parse(text);
    } catch (parseErr) {
      throw new Error("Respuesta no válida del servidor (verifica que la URL termine en /exec y hayas ejecutado setup()).");
    }
  } catch (err) {
    if (err && err.name === "AbortError") throw new Error("Tiempo de espera agotado al contactar Google Sheets.");
    if (String(err && err.message || "").toLowerCase().includes("failed to fetch")) {
      throw new Error("No se pudo conectar (CORS/Red). Verifica tu conexión y que en Apps Script 'Quién tiene acceso' sea 'Cualquier persona'.");
    }
    throw err;
  } finally { clearTimeout(timer); }
}

function serializeDbForSheets(targetDb = db) {
  const d = targetDb || getInitialDatabase();
  return {
    clientes: d.clientes || [],
    ordenes: (d.ordenes || []).map((o) => ({
      ...o,
      codigo_orden: formatOrderCode(o.codigo_orden),
      items_json: JSON.stringify(o.items || []),
      materiales_json: JSON.stringify(o.materiales_usados || []),
      fotos_referencia_json: JSON.stringify(o.fotos_referencia || []),
      videos_enlaces_json: JSON.stringify(o.videos_enlaces || []),
      fotos_finales_json: JSON.stringify(o.fotos_finales || []),
      comprobantes_json: JSON.stringify(o.comprobantes || []),
      tiempo_sesiones_json: JSON.stringify(o.tiempo_sesiones || [])
    })),
    materiales: d.materiales || [],
    movimientos_materiales: d.movimientos_materiales || [],
    lista_compras: d.lista_compras || [],
    plantillas_productos: (d.plantillas_productos || []).map((p) => ({
      ...p,
      materiales_base_json: JSON.stringify(p.materiales_base || [])
    })),
    cuentas_por_pagar: (d.cuentas_por_pagar || []).map((c) => ({
      ...c,
      abonos_json: JSON.stringify(c.abonos || [])
    })),
    bitacora: d.bitacora || [],
    usuarios: d.usuarios || [],
    finanzas: d.finanzas || [],
    config_sistema: [{ clave: "config", valor_json: JSON.stringify(d.config || {}), ultima_actualizacion: getLocalDateTimeISO() }],
    papelera_respaldo: (d.papelera_respaldo || []).map((p) => ({
      ...p,
      fecha_eliminacion: cleanDateISO(p.fecha_eliminacion, true),
      datos_json: typeof p.datos_json === "string" ? p.datos_json : JSON.stringify(p.datos || {})
    }))
  };
}

function parseRemoteConfigFromPayload(remote) {
  if (!remote || typeof remote !== "object") return null;
  if (Array.isArray(remote.config_sistema)) {
    const cfgRow = remote.config_sistema.find((r) => String(r && r.clave || "") === "config");
    if (cfgRow && cfgRow.valor_json) {
      return safeJsonParse(cfgRow.valor_json, null);
    }
  }
  if (remote.config && typeof remote.config === "object") return remote.config;
  return null;
}

function hasAnyCloudData(remote) {
  if (!remote || typeof remote !== "object") return false;
  return Boolean(
    (Array.isArray(remote.usuarios) && remote.usuarios.length > 0) ||
    (Array.isArray(remote.ordenes) && remote.ordenes.length > 0) ||
    (Array.isArray(remote.materiales) && remote.materiales.length > 0) ||
    (Array.isArray(remote.clientes) && remote.clientes.length > 0) ||
    (Array.isArray(remote.plantillas_productos) && remote.plantillas_productos.length > 0) ||
    (Array.isArray(remote.finanzas) && remote.finanzas.length > 0) ||
    (Array.isArray(remote.cuentas_por_pagar) && remote.cuentas_por_pagar.length > 0) ||
    (Array.isArray(remote.lista_compras) && remote.lista_compras.length > 0) ||
    (Array.isArray(remote.config_sistema) && remote.config_sistema.length > 0)
  );
}

function buildHydratedDbObject(remote, fallbackDb = null) {
  const init = getInitialDatabase();
  const base = fallbackDb ? JSON.parse(JSON.stringify(fallbackDb)) : init;
  if (!remote || typeof remote !== "object") return base;

  const parsedCfg = parseRemoteConfigFromPayload(remote);
  if (parsedCfg) {
    base.config = { ...init.config, ...parsedCfg };
    if (!Array.isArray(base.config.bancos_cuentas) || !base.config.bancos_cuentas.length) base.config.bancos_cuentas = init.config.bancos_cuentas;
    if (!base.config.bitacora_lecturas || typeof base.config.bitacora_lecturas !== "object") base.config.bitacora_lecturas = {};
    if (!Array.isArray(base.config.categorias_trabajo) || !base.config.categorias_trabajo.length) base.config.categorias_trabajo = [...DEFAULT_CATEGORIES];
    if (!Array.isArray(base.config.tematicas) || !base.config.tematicas.length) base.config.tematicas = [...DEFAULT_THEMES];
    if (!Array.isArray(base.config.unidades_material) || !base.config.unidades_material.length) base.config.unidades_material = [...DEFAULT_MATERIAL_UNITS];
    if (!base.config.finanzas_categorias || typeof base.config.finanzas_categorias !== "object") {
      base.config.finanzas_categorias = {
        egresos: [...DEFAULT_FINANCE_CATEGORIES_EGRESO],
        ingresos_extra: [...DEFAULT_FINANCE_CATEGORIES_INGRESO]
      };
    }
    if (!Array.isArray(base.config.cuentas_por_cobrar_manuales)) base.config.cuentas_por_cobrar_manuales = [];
    if (!base.config.ordenes_pct_consumibles || typeof base.config.ordenes_pct_consumibles !== "object") base.config.ordenes_pct_consumibles = {};
    if (!base.config.ordenes_cotizacion_meta || typeof base.config.ordenes_cotizacion_meta !== "object") base.config.ordenes_cotizacion_meta = {};
    if (!base.config.wa_templates) base.config.wa_templates = { ...DEFAULT_WA_TEMPLATES };
  }

  if (Array.isArray(remote.usuarios) && remote.usuarios.length) {
    base.usuarios = remote.usuarios.map((u) => ({
      ...u,
      pin: String(u.pin !== undefined && u.pin !== null && u.pin !== "" ? u.pin : "123456").trim(),
      telefono: String(u.telefono || "").trim(),
      fecha_ingreso: cleanDateISO(u.fecha_ingreso || "", false),
      activo: u.activo !== false && String(u.activo).toLowerCase() !== "false"
    }));
  }
  if (Array.isArray(remote.clientes)) {
    base.clientes = remote.clientes
      .filter((c) => c && (c.id_cliente || c.nombre))
      .map((c) => ({
        ...c,
        telefono: String(c.telefono || "").trim(),
        fecha_registro: cleanDateISO(c.fecha_registro || "", false)
      }));
  }
  if (Array.isArray(remote.materiales)) {
    base.materiales = remote.materiales
      .filter((m) => m && (m.id_material || m.nombre))
      .map((m) => {
        const invType = getMaterialInventoryType(m);
        return {
          ...m,
          codigo: String(m.codigo || "").trim(),
          tipo_inventario: invType,
          stock_actual: Number(m.stock_actual) || 0,
          stock_minimo: Number(m.stock_minimo) || 0,
          costo_unitario: Number(m.costo_unitario) || 0,
          ultima_actualizacion: cleanDateISO(m.ultima_actualizacion || "", false),
          activo: m.activo !== false && String(m.activo).toLowerCase() !== "false"
        };
      });
  }
  if (Array.isArray(remote.movimientos_materiales)) {
    base.movimientos_materiales = remote.movimientos_materiales
      .filter((mv) => mv && mv.id_mov_mat)
      .map((mv) => ({
        ...mv,
        fecha_hora: cleanDateISO(mv.fecha_hora || "", true),
        cantidad: Number(mv.cantidad) || 0,
        costo_unitario: Number(mv.costo_unitario) || 0,
        costo_total: Number(mv.costo_total) || 0,
        stock_resultante: Number(mv.stock_resultante) || 0,
        codigo_orden: mv.codigo_orden ? formatOrderCode(mv.codigo_orden) : ""
      }));
  }
  if (Array.isArray(remote.lista_compras)) {
    base.lista_compras = remote.lista_compras
      .filter((c) => c && (c.id_compra || c.nombre))
      .map((c) => ({
        ...c,
        cantidad: Number(c.cantidad) || 1,
        costo_estimado_unit: Number(c.costo_estimado_unit) || 0,
        costo_estimado_total: Number(c.costo_estimado_total) || 0,
        fecha_agregado: cleanDateISO(c.fecha_agregado || "", false),
        comprado: c.comprado === true || String(c.comprado).toLowerCase() === "true"
      }));
  }
  if (Array.isArray(remote.plantillas_productos)) {
    base.plantillas_productos = remote.plantillas_productos
      .filter((p) => p && (p.id_plantilla || p.nombre))
      .map((p) => ({
        ...p,
        por_cantidad: p.por_cantidad === true || String(p.por_cantidad).toLowerCase() === "true",
        precio_sugerido: Number(p.precio_sugerido) || 0,
        materiales_base: safeJsonParse(p.materiales_base_json, Array.isArray(p.materiales_base) ? p.materiales_base : []),
        activo: p.activo !== false && String(p.activo).toLowerCase() !== "false"
      }));
  }
  if (Array.isArray(remote.cuentas_por_pagar)) {
    base.cuentas_por_pagar = remote.cuentas_por_pagar
      .filter((c) => c && (c.id_cxp || c.proveedor))
      .map((c) => ({
        ...c,
        monto_total: Number(c.monto_total) || 0,
        monto_abonado: Number(c.monto_abonado) || 0,
        saldo_pendiente: Number(c.saldo_pendiente) || 0,
        fecha_registro: cleanDateISO(c.fecha_registro || "", false),
        fecha_vencimiento: cleanDateISO(c.fecha_vencimiento || "", false),
        abonos: safeJsonParse(c.abonos_json, Array.isArray(c.abonos) ? c.abonos : [])
      }));
  }
  if (Array.isArray(remote.ordenes)) {
    const pctMap = (base.config && base.config.ordenes_pct_consumibles) || {};
    const quoteMetaMap = (base.config && base.config.ordenes_cotizacion_meta) || {};
    const defaultPct = base.config && base.config.porcentaje_consumibles !== undefined ? Number(base.config.porcentaje_consumibles) : 5;
    base.ordenes = remote.ordenes
      .filter((o) => o && (o.id_orden || o.titulo_trabajo))
      .map((o) => {
        const qMeta = quoteMetaMap[o.id_orden] || null;
        const resolvedPct = (o.porcentaje_consumibles !== undefined && o.porcentaje_consumibles !== null && o.porcentaje_consumibles !== "")
          ? Number(o.porcentaje_consumibles)
          : (qMeta && qMeta.cons_pct !== undefined ? Number(qMeta.cons_pct) : (pctMap[o.id_orden] !== undefined ? Number(pctMap[o.id_orden]) : defaultPct));
        const clean = {
          ...o,
          codigo_orden: formatOrderCode(o.codigo_orden),
          telefono_cliente: String(o.telefono_cliente || "").trim(),
          precio_venta: Number(o.precio_venta) || 0,
          monto_abonado: Number(o.monto_abonado) || 0,
          saldo_pendiente: Number(o.saldo_pendiente) || 0,
          costo_materiales: Number(o.costo_materiales) || 0,
          consumibles_modo: o.consumibles_modo || (qMeta ? qMeta.cons_modo : "pct"),
          consumibles_monto_fijo: o.consumibles_monto_fijo !== undefined && o.consumibles_monto_fijo !== "" ? Number(o.consumibles_monto_fijo) : (qMeta ? Number(qMeta.cons_monto) || 0 : 0),
          porcentaje_consumibles: Math.max(0, Math.min(100, round2(resolvedPct || 0))),
          ganancia_modo: o.ganancia_modo || (qMeta ? qMeta.gan_modo : ""),
          ganancia_valor: o.ganancia_valor !== undefined && o.ganancia_valor !== "" ? Number(o.ganancia_valor) : (qMeta && qMeta.gan_valor !== undefined ? Number(qMeta.gan_valor) : ""),
          tiempo_real_min: Number(o.tiempo_real_min) || 0,
          tiempo_real_seg: o.tiempo_real_seg !== undefined && o.tiempo_real_seg !== "" ? Number(o.tiempo_real_seg) : Math.round((Number(o.tiempo_real_min) || 0) * 60),
          inicio_activo_ts: o.inicio_activo_ts ? Number(o.inicio_activo_ts) : null
        };
        normalizeOrder(clean);
        return clean;
      });
  }
  if (Array.isArray(remote.bitacora)) {
    base.bitacora = remote.bitacora
      .filter((b) => b && (b.id_mensaje || b.mensaje))
      .map((b) => ({
        ...b,
        codigo_orden: b.codigo_orden ? formatOrderCode(b.codigo_orden) : "",
        fecha_hora: cleanDateISO(b.fecha_hora || "", true)
      }));
  }
  if (Array.isArray(remote.finanzas)) {
    base.finanzas = remote.finanzas
      .filter((f) => f && f.id_movimiento)
      .map((f) => ({
        ...f,
        fecha_hora: cleanDateISO(f.fecha_hora || "", true),
        codigo_orden: f.codigo_orden ? formatOrderCode(f.codigo_orden) : "",
        monto_usd: Number(f.monto_usd) || 0,
        monto_bs: Number(f.monto_bs) || 0,
        tasa_bcv: Number(f.tasa_bcv) || 0,
        transfer_group_id: extractTransferGroupId(f),
        es_transferencia: isTransferMovement(f),
        es_saldo_inicial: isInitialBalanceMovement(f)
      }));
  }
  if (Array.isArray(remote.papelera_respaldo)) {
    base.papelera_respaldo = remote.papelera_respaldo
      .filter((p) => p && p.id_eliminado)
      .map((p) => ({
        ...p,
        fecha_eliminacion: cleanDateISO(p.fecha_eliminacion || "", true),
        datos: safeJsonParse(p.datos_json, p.datos || {})
      }));
  }
  return base;
}

function hydrateDbFromSheets(remote) {
  if (!remote || typeof remote !== "object" || !hasAnyCloudData(remote)) return;
  db = buildHydratedDbObject(remote, db);
  persistDbLocalSafe(db);
  updateTopbarRateLabel();
}

function quickStrHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16);
}

function digestRecordForSync(rec) {
  if (!rec || typeof rec !== "object") return quickStrHash(String(rec || ""));
  const copy = {};
  Object.keys(rec).sort().forEach((k) => {
    if (k === "ultima_actualizacion" || k === "items_json" || k === "materiales_json" || k === "fotos_referencia_json" || k === "videos_enlaces_json" || k === "fotos_finales_json" || k === "comprobantes_json" || k === "tiempo_sesiones_json" || k === "materiales_base_json" || k === "abonos_json" || k === "datos_json") return;
    copy[k] = rec[k];
  });
  return quickStrHash(JSON.stringify(copy));
}

function snapshotBaseDigestsFromDb(targetDb = db) {
  const out = {};
  SYNC_COLLECTION_SPECS.forEach(({ tab, dbKey, idKey }) => {
    const map = {};
    (Array.isArray(targetDb && targetDb[dbKey]) ? targetDb[dbKey] : []).forEach((item) => {
      const k = item && item[idKey] ? String(item[idKey]) : "";
      if (k) map[k] = digestRecordForSync(item);
    });
    out[tab] = map;
  });
  return out;
}

function smartMergeOrderConflict(serverOrd, localOrd) {
  const sTs = Date.parse(String(serverOrd.ultima_actualizacion || "").replace(" ", "T")) || 0;
  const lTs = Date.parse(String(localOrd.ultima_actualizacion || "").replace(" ", "T")) || 0;
  const base = lTs >= sTs ? { ...serverOrd, ...localOrd } : { ...localOrd, ...serverOrd };
  // Preservar siempre el tiempo acumulado mayor y unir galería multimedia para jamás perder fotos/videos
  const sSec = getOrderBaseSeconds(serverOrd);
  const lSec = getOrderBaseSeconds(localOrd);
  base.tiempo_real_seg = Math.max(sSec, lSec);
  base.tiempo_real_min = round2(base.tiempo_real_seg / 60);
  base.fotos_referencia = Array.from(new Set([...(serverOrd.fotos_referencia || []), ...(localOrd.fotos_referencia || [])]));
  base.fotos_finales = Array.from(new Set([...(serverOrd.fotos_finales || []), ...(localOrd.fotos_finales || [])]));
  const vidMap = new Map();
  [...(serverOrd.videos_enlaces || []), ...(localOrd.videos_enlaces || [])].forEach((v) => {
    if (v && v.url) vidMap.set(String(v.url), v);
  });
  base.videos_enlaces = Array.from(vidMap.values());
  normalizeOrder(base);
  return base;
}

function mergeCollection3Way(serverArr, localArr, baseMapObj, idKey, explicitDelArr, smartMergeFn = null) {
  const sList = Array.isArray(serverArr) ? serverArr : [];
  const lList = Array.isArray(localArr) ? localArr : [];
  const baseMap = baseMapObj && typeof baseMapObj === "object" ? baseMapObj : {};
  const hasBase = Object.keys(baseMap).length > 0;
  const delSet = new Set(Array.isArray(explicitDelArr) ? explicitDelArr.map(String) : []);

  const sMap = new Map();
  sList.forEach((it) => { const k = it && it[idKey] ? String(it[idKey]) : ""; if (k) sMap.set(k, it); });
  const lMap = new Map();
  lList.forEach((it) => { const k = it && it[idKey] ? String(it[idKey]) : ""; if (k) lMap.set(k, it); });

  const orderedKeys = [];
  const seen = new Set();
  lList.forEach((it) => { const k = it && it[idKey] ? String(it[idKey]) : ""; if (k && !seen.has(k)) { seen.add(k); orderedKeys.push(k); } });
  sList.forEach((it) => { const k = it && it[idKey] ? String(it[idKey]) : ""; if (k && !seen.has(k)) { seen.add(k); orderedKeys.push(k); } });

  const merged = [];
  orderedKeys.forEach((k) => {
    const sItem = sMap.get(k);
    const lItem = lMap.get(k);
    const baseSig = baseMap[k];

    if (sItem && lItem) {
      const sSig = digestRecordForSync(sItem);
      const lSig = digestRecordForSync(lItem);
      if (sSig === lSig) { merged.push(sItem); return; }
      if (hasBase && baseSig) {
        const localChanged = lSig !== baseSig;
        const serverChanged = sSig !== baseSig;
        if (!localChanged) { merged.push(sItem); return; }
        if (!serverChanged) { merged.push(lItem); return; }
      }
      merged.push(smartMergeFn ? smartMergeFn(sItem, lItem) : lItem);
    } else if (sItem && !lItem) {
      // Existe en servidor pero no en local: SOLO eliminar si fue eliminado explícitamente en este dispositivo.
      // Un dispositivo viejo/desactualizado JAMÁS borra registros nuevos creados en otro equipo.
      if (delSet.has(k)) return;
      merged.push(sItem);
    } else if (!sItem && lItem) {
      // Existe en local pero no en servidor: si estaba en nuestra base anterior sin cambios locales, otro dispositivo lo borró.
      if (hasBase && baseSig && digestRecordForSync(lItem) === baseSig) return;
      merged.push(lItem);
    }
  });
  return merged;
}

function mergeServerStateWithLocal(serverRemote) {
  const serverDb = buildHydratedDbObject(serverRemote, getInitialDatabase());
  const nextDb = JSON.parse(JSON.stringify(serverDb));

  if (forceFullCloudResetPending) {
    // Reset explícito confirmado por el usuario: conservar solo la unión de la papelera de respaldo
    const mergedPap = mergeCollection3Way(serverDb.papelera_respaldo, db.papelera_respaldo, {}, "id_eliminado", []);
    db.papelera_respaldo = mergedPap;
    return serverDb;
  }

  SYNC_COLLECTION_SPECS.forEach(({ tab, dbKey, idKey }) => {
    if (tab === "papelera_respaldo") {
      nextDb.papelera_respaldo = mergeCollection3Way(serverDb.papelera_respaldo, db.papelera_respaldo, {}, idKey, []);
      return;
    }
    if (!dirtyTabsSet.has(tab)) {
      // Este dispositivo NO modificó esta pestaña -> el servidor gana 100%
      nextDb[dbKey] = serverDb[dbKey];
      return;
    }
    nextDb[dbKey] = mergeCollection3Way(
      serverDb[dbKey],
      db[dbKey],
      baseRecordDigests[tab] || {},
      idKey,
      explicitDeletedIds[tab] || [],
      tab === "ordenes" ? smartMergeOrderConflict : null
    );
  });

  if (dirtyTabsSet.has("config_sistema")) {
    const sCfg = serverDb.config || {};
    const lCfg = db.config || {};
    const mergedReads = { ...(sCfg.bitacora_lecturas || {}) };
    Object.keys(lCfg.bitacora_lecturas || {}).forEach((uid) => {
      mergedReads[uid] = { ...(mergedReads[uid] || {}), ...(lCfg.bitacora_lecturas[uid] || {}) };
    });
    nextDb.config = {
      ...sCfg,
      ...lCfg,
      correlativoOrden: Math.max(Number(sCfg.correlativoOrden) || 1, Number(lCfg.correlativoOrden) || 1),
      forzar_actualizacion_version: lCfg.forzar_actualizacion_version || sCfg.forzar_actualizacion_version || "",
      force_logout_all_event: lCfg.force_logout_all_event || sCfg.force_logout_all_event || null,
      ordenes_pct_consumibles: { ...(sCfg.ordenes_pct_consumibles || {}), ...(lCfg.ordenes_pct_consumibles || {}) },
      ordenes_cotizacion_meta: { ...(sCfg.ordenes_cotizacion_meta || {}), ...(lCfg.ordenes_cotizacion_meta || {}) },
      bitacora_lecturas: mergedReads
    };
  } else {
    nextDb.config = serverDb.config;
  }

  db = nextDb;
  persistDbLocalSafe(db);
  return serverDb;
}

function queueCloudPush(reason = "Actualización") {
  if (!GAS_API_URL) return;
  clearTimeout(cloudPushDebounceTimer);
  cloudPushDebounceTimer = setTimeout(() => {
    cloudPushDebounceTimer = null;
    flushCloudPush(false, reason);
  }, 350);
}

function scheduleCloudRetry() {
  clearTimeout(cloudRetryTimer);
  if (!GAS_API_URL || !hasUnsyncedLocalChanges) return;
  cloudRetryTimer = setTimeout(() => {
    cloudRetryTimer = null;
    if (GAS_API_URL && hasUnsyncedLocalChanges && !cloudPushInFlight && navigator.onLine !== false) {
      flushCloudPush(false, "Reintento automático");
    }
  }, 15000);
}

async function flushCloudPush(forceFull = false, reason = "Actualización") {
  if (!GAS_API_URL) return true;
  if (cloudPushInFlight) {
    cloudPushPending = true;
    cloudPushPendingReason = reason || "Cola";
    return false;
  }
  clearTimeout(cloudRetryTimer);
  cloudRetryTimer = null;
  cloudPushInFlight = true;
  updateCloudSyncBadge("syncing", "Guardando en Sheets...");

  let syncedOk = false;
  try {
    let effectiveForce = Boolean(forceFull || forceFullCloudResetPending);
    for (let attempt = 0; attempt < 3; attempt++) {
      const fullSerialized = serializeDbForSheets(db);
      const deltaPayload = {};
      const changedTabs = [];

      Object.keys(fullSerialized).forEach((k) => {
        const h = quickStrHash(JSON.stringify(fullSerialized[k]));
        const tabIsDirty = dirtyTabsSet.has(k);
        const hashChanged = Object.keys(lastSyncedTabHashes).length > 0 && lastSyncedTabHashes[k] !== h;
        if (effectiveForce || tabIsDirty || hashChanged) {
          deltaPayload[k] = fullSerialized[k];
          changedTabs.push(k);
        }
      });

      if (!changedTabs.length && !effectiveForce) {
        hasUnsyncedLocalChanges = false;
        safeStorageRemove(DIRTY_FLAG_KEY);
        dirtyTabsSet.clear();
        explicitDeletedIds = {};
        forceFullCloudResetPending = false;
        saveSyncMeta();
        updateCloudSyncBadge("online", `Sheets · ${lastCloudSyncTime}`);
        syncedOk = true;
        break;
      }

      const res = await callGasApi({
        action: "push_state",
        payload: deltaPayload,
        partial: !effectiveForce,
        changedTabs,
        baseRevision: lastKnownCloudRevision,
        force: effectiveForce,
        reason: attempt > 0 ? `${reason} (fusionado)` : reason,
        actor: currentUser ? currentUser.nombre : "Sistema"
      }, 30000);

      if (!res || !res.success || !res.data) {
        throw new Error((res && res.error) || "Error en Google Sheets");
      }

      if (res.data.busy) {
        updateCloudSyncBadge("syncing", "Sheets ocupado, reintentando...");
        await new Promise((r) => setTimeout(r, 2500));
        continue;
      }

      if (res.data.conflict && res.data.serverState) {
        // Fusión inteligente 3-way: preserva lo que otros dispositivos guardaron y reintenta sin perder nada
        const serverDb = mergeServerStateWithLocal(res.data.serverState);
        lastKnownCloudRevision = Number(res.data.revision) || lastKnownCloudRevision;
        safeStorageSet(CLOUD_REV_KEY, String(lastKnownCloudRevision));
        const serverSer = serializeDbForSheets(serverDb);
        Object.keys(serverSer).forEach((k) => { lastSyncedTabHashes[k] = quickStrHash(JSON.stringify(serverSer[k])); });
        baseRecordDigests = snapshotBaseDigestsFromDb(serverDb);
        saveSyncMeta();
        if (currentUser && !isAnyModalOpen()) renderApp();
        continue;
      }

      lastKnownCloudRevision = Number(res.data.revision) || lastKnownCloudRevision;
      safeStorageSet(CLOUD_REV_KEY, String(lastKnownCloudRevision));
      Object.keys(fullSerialized).forEach((k) => { lastSyncedTabHashes[k] = quickStrHash(JSON.stringify(fullSerialized[k])); });
      baseRecordDigests = snapshotBaseDigestsFromDb(db);
      dirtyTabsSet.clear();
      explicitDeletedIds = {};
      forceFullCloudResetPending = false;
      hasSyncedFromCloudOnce = true;
      hasUnsyncedLocalChanges = false;
      safeStorageRemove(DIRTY_FLAG_KEY);
      saveSyncMeta();

      lastCloudSyncTime = new Date().toLocaleTimeString("es-VE", { hour: "2-digit", minute: "2-digit" });
      lastCloudSyncError = "";
      updateCloudSyncBadge("online", `Sheets · ${lastCloudSyncTime}`);
      syncedOk = true;
      break;
    }

    if (!syncedOk) {
      updateCloudSyncBadge("pending", "Reintentando subida...");
      scheduleCloudRetry();
    }
  } catch (err) {
    lastCloudSyncError = String(err && err.message ? err.message : err);
    updateCloudSyncBadge("error", "Error Nube (reintentando)");
    scheduleCloudRetry();
  } finally {
    cloudPushInFlight = false;
    if (cloudPushPending) {
      const nextReason = cloudPushPendingReason || "Cola";
      cloudPushPending = false;
      setTimeout(() => flushCloudPush(false, nextReason), 450);
    }
  }
  return syncedOk;
}

function checkRemoteForceLogoutBroadcast(remoteData, pullStartTs = 0) {
  try {
    const cfg = parseRemoteConfigFromPayload(remoteData);
    const ev = cfg && cfg.force_logout_all_event ? cfg.force_logout_all_event : null;
    const isFreshPostLoginPull = !pullStartTs || !lastManualLoginTs || pullStartTs >= lastManualLoginTs;
    if (!ev || !ev.id) {
      if (pendingLoginAbsorbForceLogout && isFreshPostLoginPull) pendingLoginAbsorbForceLogout = false;
      return false;
    }
    const evId = String(ev.id).trim();
    if (!evId) return false;
    const lastSeen = localStorage.getItem(LAST_FORCE_LOGOUT_KEY) || "";
    if (lastSeen === evId) {
      if (pendingLoginAbsorbForceLogout && isFreshPostLoginPull) pendingLoginAbsorbForceLogout = false;
      return false;
    }
    safeStorageSet(LAST_FORCE_LOGOUT_KEY, evId);
    if (!currentUser || !currentUser.id_usuario) return false;

    // 1) Quien emitió el cierre remoto queda exento
    if (String(ev.exempt_user_id || "") === String(currentUser.id_usuario)) {
      if (pendingLoginAbsorbForceLogout && isFreshPostLoginPull) pendingLoginAbsorbForceLogout = false;
      return false;
    }

    // 2) Si este equipo acaba de iniciar sesión manualmente, absorbe la señal vieja sin expulsarlo
    const startedBeforeManualLogin = Boolean(pullStartTs && lastManualLoginTs && pullStartTs < lastManualLoginTs);
    if (pendingLoginAbsorbForceLogout || startedBeforeManualLogin) {
      if (!startedBeforeManualLogin) pendingLoginAbsorbForceLogout = false;
      return false;
    }

    // 3) Si el evento es más antiguo que el último inicio de sesión manual, no expulsar
    const evTs = Number(ev.ts) || 0;
    if (evTs > 0 && lastManualLoginTs > evTs) return false;

    // Cerrar sesión localmente y purgar caché de app para que al volver a entrar tenga versión y datos 100% limpios
    logout();
    clearBrowserCachesOnly();
    Swal.fire({
      icon: "info",
      title: "Sesión actualizada por Administración",
      html: `<strong>${escapeHtml(ev.triggered_by_name || "Dirección")}</strong> solicitó reiniciar las sesiones activas para aplicar mejoras del sistema.<br/><br/>Vuelve a ingresar con tu PIN para cargar los datos más recientes.`,
      confirmButtonColor: "#542b5e",
      confirmButtonText: "Entendido"
    });
    return true;
  } catch (e) {
    return false;
  }
}

function checkRemoteForcedUpdate(remoteData) {
  try {
    const cfg = parseRemoteConfigFromPayload(remoteData);
    const remoteForcedVer = cfg && cfg.forzar_actualizacion_version ? String(cfg.forzar_actualizacion_version).trim() : "";
    if (!remoteForcedVer) return false;
    const localForcedVer = localStorage.getItem(FORCED_VERSION_KEY) || "";
    if (localForcedVer && remoteForcedVer !== localForcedVer) {
      safeStorageSet(FORCED_VERSION_KEY, remoteForcedVer);
      showToast("Actualización del sistema enviada desde Administración. Purgando caché...", "ok");
      setTimeout(() => forceAppRefresh(true), 600);
      return true;
    }
    safeStorageSet(FORCED_VERSION_KEY, remoteForcedVer);
    return false;
  } catch (e) {
    return false;
  }
}

async function pullFromCloud(silent = true, opts = {}) {
  if (!GAS_API_URL || cloudPushInFlight) return false;
  if (hasUnsyncedLocalChanges && !opts.ignoreDirty) {
    // Nunca dejar cambios locales pendientes trabados al recargar: disparar subida automática
    if (!cloudPushDebounceTimer) flushCloudPush(false, "Subida automática de pendientes");
    return false;
  }
  if (silent && !opts.bypassModalGuard && isAnyModalOpen()) return false;

  const pullStartTs = Date.now();
  try {
    const reqSinceRev = (!opts.forceRead && lastKnownCloudRevision > 0) ? lastKnownCloudRevision : undefined;
    const res = await callGasApi({ action: "sync_all", sinceRev: reqSinceRev }, 22000);
    if (!res || !res.success || !res.data) return false;

    if (res.data.unchanged || res.data.busy) {
      hasSyncedFromCloudOnce = true;
      saveSyncMeta();
      updateCloudSyncBadge("online", lastCloudSyncTime && lastCloudSyncTime !== "Conectado" ? `Sheets · ${lastCloudSyncTime}` : "Sheets Conectado");
      return true;
    }

    // Evaluar señales globales de control remoto ANTES de la guardia de modales
    if (checkRemoteForceLogoutBroadcast(res.data, pullStartTs)) return false;
    if (checkRemoteForcedUpdate(res.data)) return true;

    // Protección anti-sobrescritura si el usuario hizo cambios locales mientras esta lectura viajaba
    if (!opts.bypassModalGuard && (hasUnsyncedLocalChanges || cloudPushInFlight || cloudPushPending || lastLocalMutationTs > pullStartTs || (silent && isAnyModalOpen()))) {
      return false;
    }

    if (!hasAnyCloudData(res.data)) {
      const serverRev = Number(res.data.revision) || 0;
      if (serverRev === 0 && currentUser) {
        // Hoja 100% virgen recién creada con setup(): subir solo perfiles y configuración limpia (cero demos)
        await flushCloudPush(true, "Inicialización limpia Bauhaus Craft");
      }
      return true;
    }

    hydrateDbFromSheets(res.data);
    lastKnownCloudRevision = Number(res.data.revision) || 0;
    safeStorageSet(CLOUD_REV_KEY, String(lastKnownCloudRevision));
    const ser = serializeDbForSheets(db);
    Object.keys(ser).forEach((k) => { lastSyncedTabHashes[k] = quickStrHash(JSON.stringify(ser[k])); });
    baseRecordDigests = snapshotBaseDigestsFromDb(db);
    hasSyncedFromCloudOnce = true;
    saveSyncMeta();

    lastCloudSyncTime = new Date().toLocaleTimeString("es-VE", { hour: "2-digit", minute: "2-digit" });
    lastCloudSyncError = "";
    updateCloudSyncBadge("online", `Sheets · ${lastCloudSyncTime}`);

    if (currentUser) {
      const refreshedUser = (db.usuarios || []).find((u) => u.id_usuario === currentUser.id_usuario);
      if (refreshedUser && refreshedUser.activo === false) {
        logout();
        showToast("Tu perfil fue desactivado por Administración.", "warn");
        return false;
      }
      if (refreshedUser) {
        currentUser = refreshedUser;
        const lbl = document.getElementById("active-user-label");
        const sName = document.getElementById("sidebar-user-name");
        const sRole = document.getElementById("sidebar-user-role");
        if (lbl) lbl.textContent = currentUser.nombre;
        if (sName) sName.textContent = currentUser.nombre;
        if (sRole) sRole.textContent = currentUser.rol_label || currentUser.rol;
      }
      if (!isAnyModalOpen()) renderApp();
    } else {
      // Actualizar perfiles rápidos en la pantalla de login si llegó un nuevo usuario desde Sheets
      renderLoginScreen();
    }
    return true;
  } catch (err) {
    lastCloudSyncError = String(err && err.message ? err.message : err);
    if (!silent) showToast("Error leyendo Sheets: " + lastCloudSyncError, "error");
    return false;
  }
}

async function clearBrowserCachesOnly() {
  try {
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  } catch (e) {}
}

function checkAppVersionAndCache() {
  try {
    const localVer = localStorage.getItem(APP_VERSION_KEY);
    if (localVer !== CURRENT_APP_VERSION) {
      safeStorageSet(APP_VERSION_KEY, CURRENT_APP_VERSION);
      clearBrowserCachesOnly();
    }
  } catch (e) {}
}

async function forceAppRefresh(clearLocalDbCache = true) {
  try {
    if (GAS_API_URL && (hasUnsyncedLocalChanges || cloudPushInFlight || cloudPushPending || cloudPushDebounceTimer)) {
      showToast("Guardando últimos cambios en Google Sheets antes de recargar...", "ok");
      clearTimeout(cloudPushDebounceTimer);
      cloudPushDebounceTimer = null;
      await flushCloudPush(false, "Guardado previo a recarga");
    }
    if (clearLocalDbCache && GAS_API_URL && !hasUnsyncedLocalChanges) {
      safeStorageRemove(STORAGE_KEY);
      safeStorageRemove(CLOUD_REV_KEY);
      safeStorageRemove(SYNC_META_KEY);
    }
    await clearBrowserCachesOnly();
    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    }
  } catch (err) {}
  showToast("Caché depurado. Recargando Bauhaus Craft...", "ok");
  setTimeout(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("v", String(Date.now()));
    window.location.replace(url.toString());
  }, 400);
}

async function triggerRemoteUpdateForAll() {
  if (!isManager(currentUser)) {
    showToast("Solo Dirección o Administración puede enviar actualizaciones remotas.", "warn");
    return false;
  }
  if (!GAS_API_URL) {
    showToast("Conecta Google Sheets primero para enviar actualizaciones a otros dispositivos.", "warn");
    return false;
  }
  const res = await Swal.fire({
    icon: "question",
    title: "¿Actualizar y depurar caché en todos los equipos?",
    html: "Todos los teléfonos y PCs conectados purgarán su caché y recargarán automáticamente la versión más reciente (<strong>" + CURRENT_APP_VERSION + "</strong>) sin borrar ningún dato de Google Sheets.",
    showCancelButton: true,
    confirmButtonColor: "#542b5e",
    cancelButtonText: "Cancelar",
    confirmButtonText: "Sí, actualizar todos"
  });
  if (!res.isConfirmed) return false;

  const newVer = "FORCED_" + Date.now();
  db.config.forzar_actualizacion_version = newVer;
  safeStorageSet(FORCED_VERSION_KEY, newVer);
  showToast("Enviando orden de actualización y depuración de caché...", "ok");
  const ok = await saveDatabase(true, "Actualización remota para todos", { immediate: true, tabs: ["config_sistema"] });
  if (ok) {
    Swal.fire({
      icon: "success",
      title: "Actualización remota enviada",
      text: "Todos los dispositivos conectados depurarán su caché y recargarán automáticamente en los próximos segundos.",
      confirmButtonColor: "#542b5e"
    });
  } else {
    showToast("No se pudo enviar la orden a Sheets. Revisa tu conexión.", "error");
  }
  return ok;
}

async function forceLogoutAllOtherUsers() {
  if (!isManager(currentUser)) {
    showToast("Solo Dirección o Administración puede cerrar sesiones remotas.", "warn");
    return false;
  }
  if (!GAS_API_URL) {
    showToast("Conecta Google Sheets primero para cerrar sesiones remotas.", "warn");
    return false;
  }
  const othersCount = (db.usuarios || []).filter((u) => u && u.activo !== false && u.id_usuario !== currentUser.id_usuario).length;
  const res = await Swal.fire({
    icon: "warning",
    title: "¿Cerrar sesión a todos menos a ti?",
    html: `Se cerrará de forma remota la sesión de los demás perfiles (<strong>${othersCount} perfil(es)</strong>), incluso si dejaron la app abierta en segundo plano.<br/><br/>Tu sesión actual (<strong>${escapeHtml(currentUser.nombre)}</strong>) seguirá abierta e intacta. Al volver a ingresar con su PIN, todos cargarán versión y datos 100% limpios.`,
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonText: "Cancelar",
    confirmButtonText: "Sí, cerrar sesiones a todos"
  });
  if (!res.isConfirmed) return false;

  const nowTs = Date.now();
  const evId = "FORCE-LOGOUT-" + nowTs;
  db.config.force_logout_all_event = {
    id: evId,
    ts: nowTs,
    at: getLocalDateTimeISO(),
    triggered_by_id: currentUser.id_usuario,
    triggered_by_name: currentUser.nombre,
    exempt_user_id: currentUser.id_usuario
  };
  safeStorageSet(LAST_FORCE_LOGOUT_KEY, evId);
  showToast("Enviando cierre remoto de sesiones...", "ok");
  const ok = await saveDatabase(true, `Cierre remoto sesiones por ${currentUser.nombre}`, { immediate: true, tabs: ["config_sistema"] });
  if (ok) {
    Swal.fire({
      icon: "success",
      title: "Sesiones cerradas remotamente",
      html: `Se transmitió el cierre de sesión a todos los demás dispositivos.<br/><br/>Tu sesión (<strong>${escapeHtml(currentUser.nombre)}</strong>) continúa activa sin interrupciones.`,
      confirmButtonColor: "#542b5e"
    });
  } else {
    showToast("No se pudo enviar la señal a Sheets. Revisa tu conexión.", "error");
  }
  return ok;
}

function updateCloudSyncBadge(status, label) {
  cloudSyncStatus = status;
  const pill = document.getElementById("btn-sidebar-cloud-sync");
  const text = document.getElementById("cloud-sync-badge-label");
  const floatPill = document.getElementById("cloud-sync-floating-pill");
  if (pill) pill.className = "sidebar-sync-pill " + (status === "online" ? "status-online" : status === "pending" || status === "syncing" ? "status-pending" : status === "error" ? "status-error" : "");
  if (text) text.textContent = label;
  if (floatPill) {
    if (status === "pending" || status === "syncing" || status === "error") {
      floatPill.textContent = status === "error" ? "⚠️ Error nube (toca aquí)" : "☁️ Guardando en Sheets...";
      floatPill.classList.remove("hidden");
    } else floatPill.classList.add("hidden");
  }
}

async function syncNowManual() {
  if (!GAS_API_URL) { openCloudSyncModal(); return; }
  showToast("Sincronizando con Google Sheets...", "ok");
  if (hasUnsyncedLocalChanges) {
    const ok = await flushCloudPush(false, "Sync manual");
    if (ok) showToast("✅ Cambios guardados en Google Sheets.", "ok");
  } else {
    const ok = await pullFromCloud(false, { forceRead: true });
    if (ok) showToast("✅ Datos actualizados desde Google Sheets.", "ok");
  }
  fetchLiveBcvRate(true);
}

async function fetchLiveBcvRate(silent = true) {
  if (!db || !db.config) return false;
  const fetchJson = async (url, timeoutMs = 8000) => {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const r = await fetch(url, { cache: "no-cache", signal: ctrl.signal });
      if (!r.ok) return null;
      return await r.json();
    } catch (e) {
      return null;
    } finally {
      clearTimeout(t);
    }
  };

  try {
    const [eurData, usdData, parData] = await Promise.all([
      fetchJson("https://ve.dolarapi.com/v1/euros/oficial"),
      fetchJson("https://ve.dolarapi.com/v1/dolares/oficial"),
      fetchJson("https://ve.dolarapi.com/v1/dolares/paralelo")
    ]);

    let eurVal = Number(eurData && (eurData.promedio || eurData.venta)) || 0;
    let usdVal = Number(usdData && (usdData.promedio || usdData.venta)) || 0;
    const parVal = Number(parData && (parData.promedio || parData.venta)) || 0;

    if (eurVal <= 10) {
      const fbEur = await fetchJson("https://open.er-api.com/v6/latest/EUR");
      if (fbEur && fbEur.rates && Number(fbEur.rates.VES) > 10) eurVal = Number(fbEur.rates.VES);
    }
    if (usdVal <= 10) {
      const fbUsd = await fetchJson("https://open.er-api.com/v6/latest/USD");
      if (fbUsd && fbUsd.rates && Number(fbUsd.rates.VES) > 10) usdVal = Number(fbUsd.rates.VES);
    }

    let updated = false;
    if (eurVal > 10) { db.config.tasaBcv = round2(eurVal); updated = true; }
    if (usdVal > 10) { db.config.tasaBcvUsd = round2(usdVal); updated = true; }
    if (parVal > 10) { db.config.tasaBinance = round2(parVal); updated = true; }

    if (updated) {
      db.config.tasaFechaActualizacion = new Date().toLocaleString("es-VE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
      // JAMÁS sobreescribir db.config.tasaManual ni ensuciar la nube en refresco silencioso
      if (hasSyncedFromCloudOnce || !GAS_API_URL) {
        persistDbLocalSafe(db);
      }
      updateTopbarRateLabel();
      if (!silent) {
        const activeStr = isManualWorkshopRateActive()
          ? `Tasa Manual fija se mantiene en Bs. ${Number(db.config.tasaManual).toFixed(2)}`
          : `BCV €: Bs. ${Number(db.config.tasaBcv || 0).toFixed(2)} · BCV $: Bs. ${Number(db.config.tasaBcvUsd || 0).toFixed(2)}`;
        showToast(`Tasas referenciales actualizadas (${activeStr}).`, "ok");
      }
    } else if (!silent) {
      showToast("No se pudieron consultar las tasas online en este momento.", "warn");
    }
    return updated;
  } catch (e) {
    if (!silent) showToast("Error consultando tasas en vivo.", "warn");
    return false;
  }
}

function updateTopbarRateLabel() {
  const el = document.getElementById("topbar-bcv-label");
  if (!el || !db || !db.config) return;
  const activeRate = getActiveWorkshopRate();
  const isManual = isManualWorkshopRateActive();
  const btn = el.closest("button");
  const prefixEl = document.getElementById("topbar-rate-prefix");
  if (prefixEl) prefixEl.textContent = isManual ? "★ Manual:" : `${getActiveRateLabel()}:`;
  el.textContent = "Bs. " + Number(activeRate || 0).toFixed(2);
  if (btn) {
    btn.title = [
      isManual ? `★ Tasa Manual Fija: Bs. ${Number(db.config.tasaManual).toFixed(2)}` : "Sin tasa manual fija (usando BCV)",
      `BCV €: Bs. ${Number(db.config.tasaBcv || 0).toFixed(2)}`,
      `BCV $: Bs. ${Number(db.config.tasaBcvUsd || 0).toFixed(2)}`,
      `Binance/Par: Bs. ${Number(db.config.tasaBinance || 0).toFixed(2)}`,
      "(Clic para editar tasas)"
    ].join(" · ");
  }
}

/* ============================================================================
   4. TEMA, LAYOUTS (3 PROPUESTAS), LOGIN Y NAVEGACIÓN
   ============================================================================ */
function applyTheme(themeName) {
  const t = themeName || localStorage.getItem(THEME_KEY) || "light";
  document.documentElement.setAttribute("data-theme", t);
  safeStorageSet(THEME_KEY, t);
  const icon = document.getElementById("theme-icon");
  const sIcon = document.getElementById("sidebar-theme-icon");
  const sLabel = document.getElementById("sidebar-theme-label");
  if (icon) icon.className = t === "dark" ? "fas fa-sun" : "fas fa-moon";
  if (sIcon) sIcon.className = t === "dark" ? "fas fa-sun" : "fas fa-moon";
  if (sLabel) sLabel.textContent = t === "dark" ? "Claro" : "Oscuro";
}

function toggleTheme() {
  applyTheme((document.documentElement.getAttribute("data-theme") || "light") === "dark" ? "light" : "dark");
}

function applyAppLayout(mode) {
  const next = ["modules", "kanban", "sidebar"].includes(mode) ? mode : "modules";
  appLayout = next;
  document.documentElement.setAttribute("data-layout", next);
  safeStorageSet(LAYOUT_KEY, next);
  document.querySelectorAll("[data-layout-opt]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-layout-opt") === next);
  });
}

function setAppLayout(mode) {
  applyAppLayout(mode);
  ordersViewMode = mode === "kanban" ? "kanban" : (ordersViewMode === "kanban" ? "cards" : ordersViewMode);
  if (currentUser) { renderNavBars(); renderApp(); }
  const names = { modules: "Propuesta 1: Atelier Módulos", kanban: "Propuesta 2: Estudio Kanban", sidebar: "Propuesta 3: Barra Lateral" };
  showToast(`🎨 ${names[appLayout]}`, "ok");
}

function toggleSidebarMenu(forceState) {
  const sb = document.getElementById("bc-sidebar");
  const bd = document.getElementById("sidebar-mobile-backdrop");
  if (!sb) return;
  const open = typeof forceState === "boolean" ? forceState : !sb.classList.contains("mobile-open");
  sb.classList.toggle("mobile-open", open);
  if (bd) bd.classList.toggle("active", open);
}

function toggleSidebarCollapse() {
  const sb = document.getElementById("bc-sidebar");
  if (sb) sb.classList.toggle("collapsed");
}

function renderLoginScreen() {
  document.getElementById("login-view").classList.remove("hidden");
  document.getElementById("workspace").classList.add("hidden");
  document.getElementById("bc-bot-fab")?.classList.add("hidden");
  document.getElementById("bc-bot-window")?.classList.add("hidden");

  const activeUsers = (db.usuarios || []).filter((u) => u.activo !== false);
  const dl = document.getElementById("login-users-datalist");
  const quick = document.getElementById("login-quick-profiles");
  if (dl) dl.innerHTML = activeUsers.map((u) => `<option value="${escapeHtml(u.nombre)}"></option>`).join("");
  if (quick) {
    quick.innerHTML = activeUsers.map((u) => `
      <button type="button" class="quick-profile-chip" onclick="prefillLoginUserById('${escapeHtml(u.id_usuario)}')">
        <div class="quick-profile-avatar">${escapeHtml(getUserInitials(u.nombre))}</div>
        <div class="quick-profile-meta"><strong>${escapeHtml(u.nombre)}</strong><small>${escapeHtml(u.rol_label || u.rol)}</small></div>
      </button>
    `).join("");
  }
  const savedSess = safeJsonParse(localStorage.getItem(SESSION_KEY), null);
  const banner = document.getElementById("login-resume-banner");
  const rName = document.getElementById("login-resume-name");
  if (savedSess && savedSess.id_usuario) {
    const found = activeUsers.find((u) => u.id_usuario === savedSess.id_usuario);
    if (found && banner && rName) { rName.textContent = found.nombre; banner.classList.remove("hidden"); }
  } else if (banner) banner.classList.add("hidden");
}

function prefillLoginUserById(uid) {
  const u = getUserById(uid);
  if (u) prefillLoginUser(u.nombre);
}

function prefillLoginUser(name) {
  const inp = document.getElementById("login-username-input");
  const pin = document.getElementById("login-pin-input");
  if (inp) inp.value = name;
  if (pin) { pin.value = ""; pin.focus(); }
}

function toggleLoginPinVisibility() {
  const pin = document.getElementById("login-pin-input");
  const ic = document.getElementById("login-pin-eye-icon");
  const tx = document.getElementById("login-pin-eye-text");
  if (!pin) return;
  const isPwd = pin.type === "password";
  pin.type = isPwd ? "text" : "password";
  if (ic) ic.className = isPwd ? "fas fa-eye-slash" : "fas fa-eye";
  if (tx) tx.textContent = isPwd ? "Ocultar" : "Ver";
}

function handleManualLogin(e) {
  if (e) e.preventDefault();
  const normIn = normalizeText(document.getElementById("login-username-input")?.value || "");
  const rawPin = (document.getElementById("login-pin-input")?.value || "").trim();
  const remember = document.getElementById("login-remember-me")?.checked;
  const user = (db.usuarios || []).find((u) => u.activo !== false && (normalizeText(u.nombre) === normIn || normalizeText(u.nombre).startsWith(normIn)));
  if (!user) { Swal.fire({ icon: "error", title: "Usuario no encontrado", text: "Verifica el nombre o elige un perfil rápido." }); return; }
  if (String(user.pin || "").trim() !== rawPin) { Swal.fire({ icon: "error", title: "PIN incorrecto", text: `PIN incorrecto para ${user.nombre}.` }); return; }
  enterWorkspace(user, remember, true);
}

function resumePreviousSession() {
  const saved = safeJsonParse(localStorage.getItem(SESSION_KEY), null);
  const user = saved && (db.usuarios || []).find((u) => u.id_usuario === saved.id_usuario && u.activo !== false);
  if (user) enterWorkspace(user, true, false);
}

async function enterWorkspace(user, persist = true, isManualLogin = false) {
  currentUser = user;
  if (isManualLogin) {
    lastManualLoginTs = Date.now();
    pendingLoginAbsorbForceLogout = true;
  }
  if (persist) safeStorageSet(SESSION_KEY, JSON.stringify({ id_usuario: user.id_usuario, ts: Date.now() }));
  document.getElementById("login-view").classList.add("hidden");
  document.getElementById("workspace").classList.remove("hidden");
  document.getElementById("bc-bot-fab")?.classList.remove("hidden");

  document.getElementById("active-user-label").textContent = user.nombre;
  document.getElementById("sidebar-user-name").textContent = user.nombre;
  document.getElementById("sidebar-user-role").textContent = user.rol_label || user.rol;

  activeTab = isManager(user) ? "inicio" : "mi_bandeja";
  updateTopbarRateLabel();
  updateCloudSyncBadge(GAS_API_URL ? "online" : "local", GAS_API_URL ? "Sheets Conectado" : "Modo Local (Conectar)");

  renderNavBars();

  // Si es un dispositivo nuevo/limpio conectado a Sheets y no tiene datos locales sincronizados aún,
  // esperamos a descargar Google Sheets ANTES de habilitar la pantalla para evitar sobreescrituras con estado vacío.
  if (GAS_API_URL && !hasSyncedFromCloudOnce && !hasUnsyncedLocalChanges) {
    isInitialCloudHydrating = true;
    const screen = document.getElementById("screen");
    if (screen) {
      screen.innerHTML = `
        <div class="card" style="max-width:460px; margin:48px auto; text-align:center; padding:34px 24px;">
          <div style="font-size:34px; color:var(--text-accent); margin-bottom:12px;"><i class="fas fa-cloud-arrow-down fa-beat"></i></div>
          <h2 style="font-size:1.15rem; margin-bottom:6px; color:var(--text-brand);">Sincronizando Bauhaus Craft...</h2>
          <p style="font-size:13px; color:var(--text-muted);">Descargando inventario, clientes, órdenes y finanzas reales desde Google Sheets.</p>
        </div>
      `;
    }
    updateCloudSyncBadge("syncing", "Cargando datos...");
    await pullFromCloud(true, { forceRead: true, bypassModalGuard: true });
    isInitialCloudHydrating = false;
  }

  renderApp();
  startLiveTicker();

  if (GAS_API_URL) {
    if (hasUnsyncedLocalChanges) {
      // Nunca dejar cambios locales pendientes trabados al recargar: subir inmediatamente
      flushCloudPush(false, "Sincronización al iniciar");
    } else if (hasSyncedFromCloudOnce) {
      pullFromCloud(true);
    }
  }
  fetchLiveBcvRate(true);
}

function logout() {
  currentUser = null;
  safeStorageRemove(SESSION_KEY);
  clearInterval(liveTickerInterval);
  clearInterval(cloudPollInterval);
  clearTimeout(cloudRetryTimer);
  renderLoginScreen();
}

function getAllowedTabsForUser(user) {
  const myCount = (db.ordenes || []).filter((o) => o.responsable_id === user.id_usuario && o.estado !== "entregado" && o.estado !== "anulado").length;
  const activeOrders = (db.ordenes || []).filter((o) => o.estado !== "entregado" && o.estado !== "anulado").length;
  const lowStockCount = (db.materiales || []).filter((m) => m.activo !== false && Number(m.stock_actual) <= Number(m.stock_minimo)).length;

  const tabs = [];
  if (isManager(user)) {
    const hLabel = appLayout === "modules" ? "Módulos" : appLayout === "kanban" ? "Estudio" : "Inicio";
    const hIcon = appLayout === "modules" ? "fa-th-large" : appLayout === "kanban" ? "fa-columns" : "fa-house";
    tabs.push({ id: "inicio", label: hLabel, icon: hIcon, section: "Operación" });
  }
  tabs.push({ id: "mi_bandeja", label: "Mi Bandeja", icon: "fa-inbox", badge: myCount, section: "Operación" });
  if (isManager(user)) {
    tabs.push({ id: "ordenes", label: "Órdenes Taller", icon: "fa-clipboard-list", badge: activeOrders, section: "Operación" });
    tabs.push({ id: "catalogo", label: "Catálogo Trabajos", icon: "fa-tags", section: "Taller" });
  }
  tabs.push({ id: "materiales", label: "Inventario", icon: "fa-boxes-stacked", badge: lowStockCount, badgeWarn: lowStockCount > 0, section: "Taller" });
  if (isManager(user)) {
    tabs.push({ id: "finanzas", label: "Finanzas", icon: "fa-wallet", section: "Gestión" });
    tabs.push({ id: "clientes", label: "Clientes", icon: "fa-address-book", section: "Gestión" });
    tabs.push({ id: "equipo", label: "Equipo y Ajustes", icon: "fa-users-gear", section: "Gestión" });
  }
  return tabs;
}

function renderNavBars() {
  if (!currentUser) return;
  const tabs = getAllowedTabsForUser(currentUser);
  const sidebar = document.getElementById("bc-tabs-bar");
  const topTabs = document.getElementById("bc-top-tabs-bar");
  const mobNav = document.getElementById("mobile-bottom-nav");

  let lastSec = "";
  let sbHtml = "";
  tabs.forEach((t) => {
    if (t.section !== lastSec) {
      sbHtml += `<div class="sidebar-nav-section-label sidebar-text-hide">${escapeHtml(t.section)}</div>`;
      lastSec = t.section;
    }
    const badgeHtml = t.badge > 0 ? `<span class="sidebar-nav-badge ${t.badgeWarn ? "sidebar-nav-badge--warn" : ""}">${t.badge}</span>` : "";
    sbHtml += `
      <button type="button" class="sidebar-nav-btn ${activeTab === t.id ? "active" : ""}" onclick="navigateTab('${t.id}'); toggleSidebarMenu(false);" title="${escapeHtml(t.label)}">
        <i class="fas ${t.icon}"></i>
        <span class="sidebar-text-hide">${escapeHtml(t.label)}</span>
        ${badgeHtml}
      </button>
    `;
  });
  if (sidebar) sidebar.innerHTML = sbHtml;

  if (topTabs) {
    topTabs.innerHTML = tabs.map((t) => `
      <button type="button" class="top-tab-btn ${activeTab === t.id ? "active" : ""}" onclick="navigateTab('${t.id}')">
        <i class="fas ${t.icon}"></i>
        <span>${escapeHtml(t.label)}</span>
        ${t.badge > 0 ? `<span class="top-tab-badge">${t.badge}</span>` : ""}
      </button>
    `).join("");
  }

  if (mobNav) {
    mobNav.innerHTML = tabs.slice(0, 5).map((t) => `
      <button type="button" class="mobile-nav-item ${activeTab === t.id ? "active" : ""}" onclick="navigateTab('${t.id}')">
        <i class="fas ${t.icon}"></i>
        <span>${escapeHtml(t.label.split(" ")[0])}</span>
      </button>
    `).join("");
  }
}

function navigateTab(tabId) {
  if (!currentUser) return;
  if (tabId === "default") tabId = isManager(currentUser) ? "inicio" : "mi_bandeja";
  const allowed = getAllowedTabsForUser(currentUser).map((t) => t.id);
  activeTab = allowed.includes(tabId) ? tabId : allowed[0];
  renderNavBars();
  renderApp();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function handleGlobalSearch(val) {
  globalSearchQuery = String(val || "").trim();
  document.getElementById("clear-search-btn")?.classList.toggle("hidden", !globalSearchQuery);
  renderApp();
}

function clearGlobalSearch() {
  globalSearchQuery = "";
  const inp = document.getElementById("global-search-input");
  if (inp) inp.value = "";
  document.getElementById("clear-search-btn")?.classList.add("hidden");
  renderApp();
}

/* ============================================================================
   5. RENDER PRINCIPAL + ALERTAS + CRONÓMETROS EN VIVO
   ============================================================================ */
function startLiveTicker() {
  clearInterval(liveTickerInterval);
  liveTickerInterval = setInterval(() => {
    document.querySelectorAll("[data-live-timer-order]").forEach((el) => {
      const o = getOrderById(el.getAttribute("data-live-timer-order"));
      if (o && o.inicio_activo_ts) el.textContent = formatTimerClock(o);
    });
  }, 1000);
  clearInterval(cloudPollInterval);
  cloudPollInterval = setInterval(() => {
    if (!GAS_API_URL || !currentUser || document.hidden) return;
    if (hasUnsyncedLocalChanges && !cloudPushInFlight && !cloudPushDebounceTimer) {
      flushCloudPush(false, "Sync automático");
    } else {
      pullFromCloud(true);
    }
  }, 20000);
}

function getSystemAlerts() {
  const alerts = [];
  const today = getTodayISO();
  (db.materiales || []).filter((m) => m.activo !== false && Number(m.stock_actual) <= Number(m.stock_minimo)).forEach((m) => {
    alerts.push({
      color: "#d97706", bg: "rgba(245,158,11,0.16)", icon: "fa-box-open",
      title: `Stock bajo: ${m.nombre}`, desc: `Quedan ${m.stock_actual} ${m.unidad} (mín. ${m.stock_minimo}).`,
      action: () => { materialsSubTab = "alertas"; navigateTab("materiales"); }
    });
  });
  (db.ordenes || []).filter((o) => o.estado !== "entregado" && o.estado !== "anulado" && o.fecha_entrega && o.fecha_entrega <= today).forEach((o) => {
    const overdue = o.fecha_entrega < today;
    alerts.push({
      color: overdue ? "#dc2626" : "#92365e", bg: overdue ? "rgba(220,38,38,0.14)" : "rgba(146,54,94,0.14)", icon: "fa-clock",
      title: `${overdue ? "Vencida" : "Entrega HOY"}: #${o.codigo_orden}`,
      desc: `${o.titulo_trabajo} (${o.nombre_cliente}) · ${o.hora_entrega || ""}`,
      action: () => openOrderDetailModal(o.id_orden)
    });
  });
  const reads = (db.config && db.config.bitacora_lecturas && currentUser && db.config.bitacora_lecturas[currentUser.id_usuario]) || {};
  const unread = {};
  (db.bitacora || []).forEach((b) => {
    if (!b.orden_id || (currentUser && b.autor_id === currentUser.id_usuario)) return;
    const ts = Date.parse(String(b.fecha_hora || "").replace(" ", "T")) || 0;
    if (ts > (Number(reads[b.orden_id]) || 0)) {
      if (!unread[b.orden_id]) unread[b.orden_id] = { count: 0, last: b };
      unread[b.orden_id].count++; unread[b.orden_id].last = b;
    }
  });
  Object.keys(unread).forEach((oid) => {
    const o = getOrderById(oid);
    if (!o) return;
    alerts.push({
      color: "#0f766e", bg: "rgba(15,118,110,0.14)", icon: "fa-comments",
      title: `Bitácora #${o.codigo_orden} (${unread[oid].count} nuevo)`,
      desc: `${unread[oid].last.autor_nombre}: ${String(unread[oid].last.mensaje || "").slice(0, 60)}`,
      action: () => openBitacoraModal(oid)
    });
  });
  return alerts;
}

function updateNotificationBell() {
  const alerts = getSystemAlerts();
  const badge = document.getElementById("notif-bell-badge");
  if (badge) {
    badge.textContent = alerts.length > 9 ? "9+" : String(alerts.length);
    badge.classList.toggle("hidden", alerts.length === 0);
  }
}

window.__cachedAlerts = [];
function toggleNotificationsDropdown(e) {
  if (e) e.stopPropagation();
  const dd = document.getElementById("notif-dropdown");
  if (!dd) return;
  if (!dd.classList.contains("hidden")) { dd.classList.add("hidden"); return; }
  const alerts = getSystemAlerts();
  window.__cachedAlerts = alerts;
  dd.innerHTML = `
    <div class="notif-dropdown-header"><span><i class="fas fa-bell"></i> Alertas del Taller</span><span>${alerts.length}</span></div>
    <div class="notif-dropdown-list">
      ${alerts.length === 0
        ? `<div style="padding:20px; text-align:center; color:var(--text-muted); font-size:12.5px;">Todo al día en Bauhaus Craft.</div>`
        : alerts.map((a, idx) => `
          <div class="notif-item" onclick="triggerAlertAction(${idx})">
            <div class="notif-item-icon" style="background:${a.bg}; color:${a.color};"><i class="fas ${a.icon}"></i></div>
            <div style="flex:1; min-width:0;"><div style="font-size:12.5px; font-weight:700;">${escapeHtml(a.title)}</div><div style="font-size:11.5px; color:var(--text-muted);">${escapeHtml(a.desc)}</div></div>
          </div>
        `).join("")}
    </div>
  `;
  dd.classList.remove("hidden");
}

function triggerAlertAction(idx) {
  document.getElementById("notif-dropdown")?.classList.add("hidden");
  const item = window.__cachedAlerts[idx];
  if (item && typeof item.action === "function") item.action();
}

document.addEventListener("click", (e) => {
  const dd = document.getElementById("notif-dropdown");
  if (dd && !dd.classList.contains("hidden") && !e.target.closest(".notif-bell-wrapper")) dd.classList.add("hidden");
  const cp = document.getElementById("client-picker-dd");
  if (cp && !cp.classList.contains("hidden") && !e.target.closest(".client-picker-wrap")) cp.classList.add("hidden");
  document.querySelectorAll(".mat-picker-wrap .client-picker-dropdown:not(.hidden)").forEach((el) => {
    if (!e.target.closest(".mat-picker-wrap") || !el.closest(".mat-picker-wrap").contains(e.target)) {
      el.classList.add("hidden");
    }
  });
});

function renderApp() {
  if (!currentUser) return;
  renderNavBars();
  updateNotificationBell();
  const screen = document.getElementById("screen");
  if (!screen) return;

  switch (activeTab) {
    case "inicio":      screen.innerHTML = renderDashboardScreen(); break;
    case "mi_bandeja":  screen.innerHTML = renderMyTrayScreen(); break;
    case "ordenes":     screen.innerHTML = renderOrdersScreen(); break;
    case "catalogo":    screen.innerHTML = renderCatalogWorksScreen(); break;
    case "materiales":  screen.innerHTML = renderMaterialsScreen(); break;
    case "finanzas":    screen.innerHTML = renderFinancesScreen(); break;
    case "clientes":    screen.innerHTML = renderClientsScreen(); break;
    case "equipo":      screen.innerHTML = renderTeamScreen(); break;
    default:            screen.innerHTML = renderMyTrayScreen();
  }
}

/* ============================================================================
   6. INICIO / LAS 3 PROPUESTAS VISUALES (MÓDULOS · KANBAN · BARRA LATERAL)
   ============================================================================ */
function renderDashboardScreen() {
  if (appLayout === "modules") return renderModulesLauncherDashboard();
  if (appLayout === "kanban") return renderStudioKanbanDashboard();
  return renderExecutiveSidebarDashboard();
}

function getDateFilteredOrders() {
  return (db.ordenes || []).filter((o) => matchesGlobalDateRange(o.fecha_entrega || o.fecha_toma_pedido || o.fecha_ingreso));
}

function renderModulesLauncherDashboard() {
  const scoped = getDateFilteredOrders();
  const activeOrders = scoped.filter((o) => o.estado !== "entregado" && o.estado !== "anulado");
  const myActive = activeOrders.filter((o) => o.responsable_id === currentUser.id_usuario);
  const urgentOrders = activeOrders.filter((o) => ["overdue", "today", "soon"].includes(getOrderUrgency(o).level));
  const lowMaterials = db.materiales.filter((m) => m.activo !== false && Number(m.stock_actual) <= Number(m.stock_minimo));
  const pendingShop = (db.lista_compras || []).filter((c) => !c.comprado);
  const totalDisp = getBalancesPorCuenta().totalLiquido;
  const totalCobrar = getTotalPendingReceivables();
  const hasDemoOrders = db.ordenes.some((o) => String(o.id_orden || "").includes("DEMO"));

  const tiles = [
    { title: "Mi Bandeja de Trabajo", desc: "Tus pedidos asignados con cronómetro exacto al segundo, materiales y fotos/videos.", icon: "fa-inbox", bg: "linear-gradient(135deg,#b24474,#92365e)", badge: `${myActive.length} en mesa`, cta: "Abrir mi bandeja", onclick: "navigateTab('mi_bandeja')" },
    { title: "Órdenes y Producción", desc: "Cotizaciones, multi-trabajos, entregas por horario, reasignación y pedidos anulados.", icon: "fa-clipboard-list", bg: "linear-gradient(135deg,#6e3b7a,#542b5e)", badge: `${activeOrders.length} activas`, cta: "Ver órdenes", onclick: "navigateTab('ordenes')" },
    { title: "Catálogo de Trabajos", desc: "Define tipos de trabajo (Por Cantidad o Unificado), precios sugeridos y recetas base.", icon: "fa-tags", bg: "linear-gradient(135deg,#9333ea,#6b21a8)", badge: `${db.plantillas_productos.length} trabajos`, cta: "Gestionar catálogo", onclick: "navigateTab('catalogo')" },
    { title: "Control de Inventario", desc: "Materiales Directos (por pedido), Insumos y Consumibles (stock mínimo), salida manual y Kardex.", icon: "fa-boxes-stacked", bg: "linear-gradient(135deg,#a66aa8,#7b4680)", badge: lowMaterials.length ? `${lowMaterials.length} bajos` : `${db.materiales.length} ítems`, badgeWarn: lowMaterials.length > 0, cta: "Abrir inventario", onclick: "materialsSubTab='contable'; navigateTab('materiales')" },
    { title: "Lista de Compras", desc: "Lista de reposición automática de stock bajo, presupuesto USD/Bs y envío a WhatsApp.", icon: "fa-cart-shopping", bg: "linear-gradient(135deg,#f59e0b,#d97706)", badge: `${pendingShop.length} pendientes`, cta: "Ver compras", onclick: "materialsSubTab='compras'; navigateTab('materiales')" },
    { title: "Finanzas y Cuentas", desc: "Cajas USD/Bs, transferencias, cuentas por cobrar (Partida Doble) y cuentas por pagar.", icon: "fa-wallet", bg: "linear-gradient(135deg,#10b981,#047857)", badge: fmtUsd(totalDisp), cta: "Abrir finanzas", onclick: "navigateTab('finanzas')" },
    { title: "Clientes", desc: "Directorio alfabético con teléfono (+58), historial de pedidos y WhatsApp directo.", icon: "fa-address-book", bg: "linear-gradient(135deg,#0284c7,#0369a1)", badge: `${db.clientes.length} clientes`, cta: "Ver clientes", onclick: "navigateTab('clientes')" },
    { title: "Equipo, Mensajes y Nube", desc: "Perfiles con PIN, categorías y unidades editables, plantillas WhatsApp y Google Sheets.", icon: "fa-users-gear", bg: "linear-gradient(135deg,#475569,#1e293b)", badge: `${db.usuarios.length} perfiles`, cta: "Configurar", onclick: "navigateTab('equipo')" }
  ];

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title"><i class="fas fa-sparkles"></i> Atelier Bauhaus Craft — ¡Hola, ${escapeHtml(currentUser.nombre.split(" ")[0])}!</h1>
        <p class="page-subtitle">Centro de Módulos · ${globalDateFrom || globalDateTo ? `Filtro fechas: ${globalDateFrom || "Inicio"} → ${globalDateTo || "Hoy"}` : "Mostrando todas las fechas"}</p>
      </div>
      <div class="page-actions">
        <button type="button" class="btn btn--outline btn--sm" onclick="openWhatsAppTemplatesModal()"><i class="fab fa-whatsapp" style="color:#16a34a;"></i> Mensajes WA</button>
        <button type="button" class="btn btn--outline btn--sm" onclick="openCustomListsModal()"><i class="fas fa-sliders"></i> Categorías y Unidades</button>
        <button type="button" class="btn btn--berry" onclick="openOrderModal()"><i class="fas fa-plus-circle"></i> Nueva Orden</button>
      </div>
    </div>

    ${hasDemoOrders ? `
      <div class="alert-banner alert-banner--info">
        <div><strong><i class="fas fa-wand-magic-sparkles" style="color:var(--text-accent);"></i> Modo Borrador con Ejemplos:</strong> Cuando aprueben la app para uso real, borra los ejemplos en 1 clic (conservando perfiles e inventario).</div>
        <button type="button" class="btn btn--outline btn--sm" onclick="confirmResetDemoData()"><i class="fas fa-broom"></i> Poner en Cero</button>
      </div>
    ` : ""}

    ${urgentOrders.length > 0 ? `
      <div class="card" style="margin-bottom:16px; padding:14px 16px;">
        <div class="card-header" style="margin-bottom:10px;">
          <h2 class="card-title"><i class="fas fa-fire" style="color:#dc2626;"></i> Entregas Urgentes / Prontas (${urgentOrders.length})</h2>
          <span class="mono" style="font-size:12px; color:var(--text-muted);">Por cobrar total: <strong style="color:var(--text-accent);">${fmtUsd(totalCobrar)}</strong></span>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:10px;">
          ${urgentOrders.map((o) => {
            const urg = getOrderUrgency(o);
            return `
              <div class="${urg.rowClass}" style="padding:10px 12px; border-radius:12px; background:var(--bg-subtle); border:1.5px solid var(--border-subtle); display:flex; align-items:center; justify-content:space-between; gap:10px; cursor:pointer;" onclick="openOrderDetailModal('${o.id_orden}')">
                <div style="min-width:0;">
                  <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;"><span class="order-code-tag">#${escapeHtml(o.codigo_orden)}</span>${urg.badgeHtml}</div>
                  <div style="font-weight:700; font-size:13px; margin-top:4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(o.titulo_trabajo)}</div>
                  <div style="font-size:11px; color:var(--text-muted);">${escapeHtml(o.nombre_cliente)} · Entrega: <strong>${formatShortDate(o.fecha_entrega)}</strong> (${escapeHtml(o.hora_entrega || "Por acordar")})</div>
                </div>
                <div class="mono" style="font-weight:800; color:var(--text-brand); flex-shrink:0;">${fmtUsd(o.precio_venta)}</div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    ` : ""}

    <div class="modules-launcher-grid">
      ${tiles.map((t) => `
        <button type="button" class="module-tile" onclick="${t.onclick}">
          <div class="module-tile-top">
            <div class="module-tile-icon" style="background:${t.bg};"><i class="fas ${t.icon}"></i></div>
            <span class="badge ${t.badgeWarn ? "badge--warn badge--blink" : "badge--plum"}">${escapeHtml(t.badge)}</span>
          </div>
          <h3>${escapeHtml(t.title)}</h3>
          <p>${escapeHtml(t.desc)}</p>
          <div class="module-tile-footer"><span>${escapeHtml(t.cta)}</span><i class="fas fa-arrow-right"></i></div>
        </button>
      `).join("")}
    </div>
  `;
}

function renderStudioKanbanDashboard() {
  const scoped = getDateFilteredOrders();
  const activeOrders = scoped.filter((o) => o.estado !== "entregado" && o.estado !== "anulado");
  const lowMaterials = db.materiales.filter((m) => m.activo !== false && Number(m.stock_actual) <= Number(m.stock_minimo));
  const totalDisp = getBalancesPorCuenta().totalLiquido;
  const totalPending = getTotalPendingReceivables();

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title"><i class="fas fa-columns"></i> Estudio Kanban — Tablero en Vivo</h1>
        <p class="page-subtitle">Mueve pedidos adelante o atrás entre fases · Entregados y Anulados visibles al final</p>
      </div>
      <div class="page-actions">
        <button type="button" class="btn btn--outline btn--sm" onclick="openCustomListsModal()"><i class="fas fa-sliders"></i> Categorías y Unidades</button>
        <button type="button" class="btn btn--outline btn--sm" onclick="materialsSubTab='compras'; navigateTab('materiales')"><i class="fas fa-cart-shopping"></i> Compras (${(db.lista_compras || []).filter((c) => !c.comprado).length})</button>
        <button type="button" class="btn btn--berry" onclick="openOrderModal()"><i class="fas fa-plus-circle"></i> Nueva Orden</button>
      </div>
    </div>

    <div class="kpi-grid" style="margin-bottom:16px;">
      <div class="kpi-card" style="--kpi-accent:#542b5e; padding:12px 15px;"><div class="kpi-icon" style="width:40px; height:40px;"><i class="fas fa-scissors"></i></div><div><div class="kpi-label">En Taller</div><div class="kpi-value" style="font-size:1.2rem;">${activeOrders.length}</div></div></div>
      <div class="kpi-card" style="--kpi-accent:#059669; padding:12px 15px; cursor:pointer;" onclick="navigateTab('finanzas')"><div class="kpi-icon" style="width:40px; height:40px;"><i class="fas fa-vault"></i></div><div><div class="kpi-label">Cajas</div><div class="kpi-value" style="font-size:1.2rem;">${fmtUsd(totalDisp)}</div></div></div>
      <div class="kpi-card" style="--kpi-accent:#92365e; padding:12px 15px; cursor:pointer;" onclick="financesSubTab='cobrar'; navigateTab('finanzas')"><div class="kpi-icon" style="width:40px; height:40px;"><i class="fas fa-hand-holding-dollar"></i></div><div><div class="kpi-label">Por Cobrar</div><div class="kpi-value" style="font-size:1.2rem;">${fmtUsd(totalPending)}</div></div></div>
      <div class="kpi-card" style="--kpi-accent:#d97706; padding:12px 15px; cursor:pointer;" onclick="materialsSubTab='alertas'; navigateTab('materiales')"><div class="kpi-icon" style="width:40px; height:40px;"><i class="fas fa-triangle-exclamation"></i></div><div><div class="kpi-label">Stock Bajo</div><div class="kpi-value" style="font-size:1.2rem;">${lowMaterials.length}</div></div></div>
    </div>

    ${renderOrdersKanbanBoard(scoped)}
  `;
}

function renderOrdersKanbanBoard(ordersPool) {
  const stages = ORDER_STATES.filter((s) => s.key !== "entregado" && s.key !== "anulado");
  const delivered = ordersPool.filter((o) => o.estado === "entregado");
  const cancelled = ordersPool.filter((o) => o.estado === "anulado");

  return `
    <div class="kanban-board">
      ${stages.map((st, sIdx) => {
        const colOrders = ordersPool.filter((o) => o.estado === st.key);
        const isLastActive = st.key === "listo";
        return `
          <div class="kanban-col">
            <div class="kanban-col-head" style="border-top:3px solid ${st.color}; border-radius:16px 16px 0 0;">
              <span><i class="fas ${st.icon}" style="color:${st.color}; margin-right:6px;"></i>${escapeHtml(st.label)}</span>
              <span class="badge ${st.badge}">${colOrders.length}</span>
            </div>
            <div class="kanban-col-body">
              ${colOrders.length === 0
                ? `<div style="text-align:center; padding:22px 10px; font-size:12px; color:var(--text-muted);">Sin órdenes aquí</div>`
                : colOrders.map((o) => {
                  const urg = getOrderUrgency(o);
                  const isRunning = Boolean(o.inicio_activo_ts);
                  return `
                    <div class="kanban-card ${urg.cardClass} ${isRunning ? "order-card--running" : ""}">
                      <div style="display:flex; justify-content:space-between; align-items:center; gap:5px; flex-wrap:wrap;">
                        <span class="order-code-tag">#${escapeHtml(o.codigo_orden)}</span>
                        ${urg.badgeHtml}
                        ${o.prioridad === "alta" ? `<span class="badge badge--danger"><i class="fas fa-fire"></i></span>` : ""}
                      </div>
                      <div style="font-weight:800; font-size:13px; cursor:pointer; line-height:1.25;" onclick="openOrderDetailModal('${o.id_orden}')">${escapeHtml(o.titulo_trabajo)}</div>
                      <div style="font-size:11.5px; color:var(--text-muted);">
                        <div><i class="fas fa-user"></i> ${escapeHtml(o.nombre_cliente)}</div>
                        <div><i class="fas fa-user-pen"></i> ${escapeHtml(o.responsable_nombre || "Sin asignar")}</div>
                        <div><i class="fas fa-calendar-check"></i> ${formatShortDate(o.fecha_entrega)} · <strong>${escapeHtml(o.hora_entrega || "Por acordar")}</strong></div>
                      </div>
                      <div style="display:flex; justify-content:space-between; align-items:center; padding-top:6px; border-top:1px dashed var(--border-subtle);">
                        <span class="mono" style="font-weight:800; font-size:12.5px; color:var(--text-brand);">${fmtUsd(o.precio_venta)}</span>
                        <span class="timer-live-pill ${isRunning ? "is-running" : ""}" style="font-size:11px; padding:2px 8px;" data-live-timer-order="${o.id_orden}">${formatTimerClock(o)}</span>
                      </div>
                      <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
                        ${sIdx > 0 ? `<button type="button" class="btn btn--outline btn--xs" onclick="moveOrderStageStep('${o.id_orden}', -1)" title="Devolver a fase anterior"><i class="fas fa-arrow-left"></i></button>` : ""}
                        <button type="button" class="btn ${isRunning ? "btn--warning" : "btn--plum"} btn--xs" onclick="toggleOrderTimer('${o.id_orden}')" title="${isRunning ? "Pausar" : "Iniciar"}"><i class="fas ${isRunning ? "fa-pause" : "fa-play"}"></i></button>
                        <button type="button" class="btn btn--outline btn--xs" onclick="openOrderPhotosModal('${o.id_orden}')" title="Fotos / Videos"><i class="fas fa-camera"></i></button>
                        <button type="button" class="btn ${isLastActive ? "btn--berry" : "btn--success"} btn--xs" style="margin-left:auto;" onclick="${isLastActive ? `confirmDeliverOrder('${o.id_orden}')` : `moveOrderStageStep('${o.id_orden}', 1)`}">
                          ${isLastActive ? `<i class="fas fa-check-double"></i> Entregar` : `Avanzar <i class="fas fa-arrow-right"></i>`}
                        </button>
                      </div>
                    </div>
                  `;
                }).join("")}
            </div>
          </div>
        `;
      }).join("")}
    </div>

    <!-- CAJÓN DESPLEGABLE DE ENTREGADOS Y ANULADOS (NINGUNA ORDEN SE PIERDE) -->
    <details class="kanban-drawer-card">
      <summary>
        <span><i class="fas fa-check-double" style="color:#059669; margin-right:7px;"></i> 6. Entregados (${delivered.length}) &amp; <i class="fas fa-ban" style="color:#dc2626; margin:0 5px;"></i> Anulados (${cancelled.length})</span>
        <span style="font-size:11.5px; color:var(--text-muted);">Clic para desplegar</span>
      </summary>
      <div style="padding:14px; display:flex; flex-direction:column; gap:12px;">
        ${delivered.length > 0 ? `
          <div>
            <strong style="font-size:12.5px; color:#059669;">✅ Entregados (${delivered.length})</strong>
            <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); gap:8px; margin-top:6px;">
              ${delivered.map((o) => `
                <div style="padding:9px 11px; border-radius:10px; background:var(--bg-subtle); border:1px solid var(--border-subtle); display:flex; justify-content:space-between; align-items:center; gap:8px; cursor:pointer;" onclick="openOrderDetailModal('${o.id_orden}')">
                  <div style="min-width:0;"><span class="order-code-tag">#${escapeHtml(o.codigo_orden)}</span> <strong style="font-size:12.5px;">${escapeHtml(o.titulo_trabajo)}</strong><div style="font-size:11px; color:var(--text-muted);">${escapeHtml(o.nombre_cliente)} · ${formatShortDate(o.fecha_entrega)}</div></div>
                  <button type="button" class="btn btn--outline btn--xs" onclick="event.stopPropagation(); moveOrderStageStep('${o.id_orden}', -1)" title="Devolver a Listo p/ Entregar"><i class="fas fa-rotate-left"></i></button>
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}
        ${cancelled.length > 0 ? `
          <div>
            <strong style="font-size:12.5px; color:#dc2626;">🚫 Pedidos Anulados (${cancelled.length}) — Correlativo conservado</strong>
            <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); gap:8px; margin-top:6px;">
              ${cancelled.map((o) => `
                <div style="padding:9px 11px; border-radius:10px; background:rgba(220,38,38,0.08); border:1px solid rgba(220,38,38,0.28); cursor:pointer;" onclick="openOrderDetailModal('${o.id_orden}')">
                  <div><span class="order-code-tag">#${escapeHtml(o.codigo_orden)}</span> <strong style="font-size:12.5px;">${escapeHtml(o.titulo_trabajo)}</strong></div>
                  <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">Motivo: <strong>${escapeHtml(o.motivo_anulacion || "Sin especificar")}</strong></div>
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}
        ${delivered.length === 0 && cancelled.length === 0 ? `<div style="font-size:12.5px; color:var(--text-muted); text-align:center;">Sin órdenes entregadas ni anuladas en este rango.</div>` : ""}
      </div>
    </details>
  `;
}

function renderExecutiveSidebarDashboard() {
  const scoped = getDateFilteredOrders();
  const activeOrders = scoped.filter((o) => o.estado !== "entregado" && o.estado !== "anulado");
  const dueToday = activeOrders.filter((o) => o.fecha_entrega && o.fecha_entrega <= getTodayISO());
  const runningOrders = activeOrders.filter((o) => Boolean(o.inicio_activo_ts));
  const lowMaterials = db.materiales.filter((m) => m.activo !== false && Number(m.stock_actual) <= Number(m.stock_minimo));
  const totalPendingCobro = getTotalPendingReceivables();
  const totalDisponible = getBalancesPorCuenta().totalLiquido;
  const totalMatValor = db.materiales.filter((m) => m.activo !== false && getMaterialInventoryType(m) === "contable").reduce((s, m) => s + (Number(m.stock_actual) || 0) * (Number(m.costo_unitario) || 0), 0);

  const teamLoadHtml = db.usuarios.filter((u) => u.activo !== false).map((u) => {
    const mine = activeOrders.filter((o) => o.responsable_id === u.id_usuario);
    return `
      <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 12px; border-radius:12px; background:var(--bg-subtle); border:1px solid var(--border-subtle);">
        <div style="display:flex; align-items:center; gap:10px;">
          <div class="quick-profile-avatar" style="width:36px; height:36px; font-size:13px;">${escapeHtml(getUserInitials(u.nombre))}</div>
          <div><div style="font-weight:700; font-size:13.5px;">${escapeHtml(u.nombre)}</div><div style="font-size:11.5px; color:var(--text-muted);">${escapeHtml(u.rol_label || u.rol)}</div></div>
        </div>
        <span class="badge ${mine.length ? "badge--plum" : "badge--muted"}">${mine.length} orden${mine.length === 1 ? "" : "es"}</span>
      </div>
    `;
  }).join("");

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title"><i class="fas fa-sparkles"></i> ¡Hola, ${escapeHtml(currentUser.nombre.split(" ")[0])}!</h1>
        <p class="page-subtitle">Resumen de Bauhaus Craft · ${globalDateFrom || globalDateTo ? `${globalDateFrom || "Inicio"} → ${globalDateTo || "Hoy"}` : "Todas las fechas"}</p>
      </div>
      <div class="page-actions">
        <button type="button" class="btn btn--berry" onclick="openOrderModal()"><i class="fas fa-plus-circle"></i> Nueva Orden</button>
        <button type="button" class="btn btn--plum" onclick="openMaterialRestockModal()"><i class="fas fa-cart-plus"></i> Comprar Material</button>
        <button type="button" class="btn btn--outline btn--sm" onclick="openWhatsAppTemplatesModal()"><i class="fab fa-whatsapp" style="color:#16a34a;"></i> Mensajes WA</button>
      </div>
    </div>

    ${lowMaterials.length > 0 ? `
      <div class="alert-banner alert-banner--warn">
        <div><strong><i class="fas fa-triangle-exclamation" style="color:#d97706;"></i> Stock Bajo:</strong> Hay <strong>${lowMaterials.length} material(es)</strong> por debajo del mínimo.</div>
        <button type="button" class="btn btn--warning btn--sm" onclick="materialsSubTab='compras'; navigateTab('materiales');">Ver Lista de Compras</button>
      </div>
    ` : ""}

    <div class="kpi-grid">
      <div class="kpi-card" style="--kpi-accent:#542b5e; cursor:pointer;" onclick="navigateTab('ordenes')"><div class="kpi-icon"><i class="fas fa-clipboard-list"></i></div><div><div class="kpi-label">Órdenes Activas</div><div class="kpi-value">${activeOrders.length}</div><div class="kpi-sub">${dueToday.length} hoy/vencidas · ${runningOrders.length} activas</div></div></div>
      <div class="kpi-card" style="--kpi-accent:#059669; cursor:pointer;" onclick="navigateTab('finanzas')"><div class="kpi-icon"><i class="fas fa-vault"></i></div><div><div class="kpi-label">Disponibilidad Cajas</div><div class="kpi-value">${fmtUsd(totalDisponible)}</div><div class="kpi-sub">${fmtBs(totalDisponible)}</div></div></div>
      <div class="kpi-card" style="--kpi-accent:#92365e; cursor:pointer;" onclick="financesSubTab='cobrar'; navigateTab('finanzas')"><div class="kpi-icon"><i class="fas fa-hand-holding-dollar"></i></div><div><div class="kpi-label">Por Cobrar</div><div class="kpi-value">${fmtUsd(totalPendingCobro)}</div><div class="kpi-sub">Saldos de clientes</div></div></div>
      <div class="kpi-card" style="--kpi-accent:#a66aa8; cursor:pointer;" onclick="navigateTab('materiales')"><div class="kpi-icon"><i class="fas fa-boxes-stacked"></i></div><div><div class="kpi-label">Valor Inventario</div><div class="kpi-value">${fmtUsd(totalMatValor)}</div><div class="kpi-sub">${db.materiales.length} insumos</div></div></div>
    </div>

    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(320px,1fr)); gap:18px;">
      <div class="card">
        <div class="card-header"><h2 class="card-title"><i class="fas fa-clock"></i> Próximas Entregas</h2><button type="button" class="btn btn--outline btn--xs" onclick="navigateTab('ordenes')">Ver todas</button></div>
        <div style="display:flex; flex-direction:column; gap:9px;">
          ${activeOrders.length === 0 ? `<p style="color:var(--text-muted); font-size:13px; text-align:center; padding:20px 0;">Sin órdenes activas en este rango.</p>` :
            activeOrders.slice().sort((a, b) => String(a.fecha_entrega || "9999").localeCompare(String(b.fecha_entrega || "9999"))).slice(0, 6).map((o) => {
              const st = getStateMeta(o.estado);
              const urg = getOrderUrgency(o);
              const marginPct = o.precio_venta > 0 ? Math.round((o.utilidad_estimada / o.precio_venta) * 100) : 0;
              return `
                <div class="${urg.rowClass}" style="padding:11px 13px; border-radius:12px; background:var(--bg-subtle); border:1.5px solid var(--border-subtle); display:flex; align-items:center; justify-content:space-between; gap:10px; cursor:pointer;" onclick="openOrderDetailModal('${o.id_orden}')">
                  <div style="min-width:0;">
                    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;"><span class="order-code-tag">#${escapeHtml(o.codigo_orden)}</span><span class="badge ${st.badge}">${escapeHtml(st.label)}</span>${urg.badgeHtml}</div>
                    <div style="font-weight:700; font-size:13.5px; margin-top:4px;">${escapeHtml(o.titulo_trabajo)}</div>
                    <div style="font-size:11.5px; color:var(--text-muted);">${escapeHtml(o.nombre_cliente)} · Entrega: <strong>${formatShortDate(o.fecha_entrega)}</strong> (${escapeHtml(o.hora_entrega || "Por acordar")})</div>
                  </div>
                  <div style="text-align:right; flex-shrink:0;">
                    <div class="mono" style="font-weight:800; color:var(--text-brand);">${fmtUsd(o.precio_venta)}</div>
                    <div style="font-size:11px; color:#10b981; font-weight:700;">Margen ${marginPct}%</div>
                  </div>
                </div>
              `;
            }).join("")}
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h2 class="card-title"><i class="fas fa-users"></i> Carga por Equipo</h2><button type="button" class="btn btn--outline btn--xs" onclick="navigateTab('equipo')">Gestionar</button></div>
        <div style="display:flex; flex-direction:column; gap:8px;">${teamLoadHtml}</div>
      </div>
    </div>
  `;
}

/* ============================================================================
   7. MI BANDEJA Y ÓRDENES DEL TALLER (CON ANULADOS Y FILTROS)
   ============================================================================ */
function renderMyTrayScreen() {
  const q = normalizeText(globalSearchQuery);
  const myOrders = getDateFilteredOrders().filter((o) => {
    if (o.responsable_id !== currentUser.id_usuario || o.estado === "anulado") return false;
    if (myTrayFilter === "activos" && o.estado === "entregado") return false;
    if (myTrayFilter === "terminados" && o.estado !== "entregado" && o.estado !== "listo") return false;
    if (q && !normalizeText(`${o.codigo_orden} ${o.titulo_trabajo} ${o.nombre_cliente} ${o.categoria} ${o.tematica}`).includes(q)) return false;
    return true;
  }).sort((a, b) => (b.inicio_activo_ts ? 1 : 0) - (a.inicio_activo_ts ? 1 : 0) || String(a.fecha_entrega || "9999").localeCompare(String(b.fecha_entrega || "9999")));

  const activeCnt = db.ordenes.filter((o) => o.responsable_id === currentUser.id_usuario && o.estado !== "entregado" && o.estado !== "anulado").length;
  const doneCnt = db.ordenes.filter((o) => o.responsable_id === currentUser.id_usuario && (o.estado === "listo" || o.estado === "entregado")).length;

  return `
    <div class="page-header">
      <div><h1 class="page-title"><i class="fas fa-inbox"></i> Mi Bandeja de Trabajo</h1><p class="page-subtitle">Pedidos asignados a <strong>${escapeHtml(currentUser.nombre)}</strong></p></div>
      <div class="page-actions"><button type="button" class="btn btn--berry" onclick="openOrderModal()"><i class="fas fa-plus-circle"></i> Nueva Orden</button></div>
    </div>
    <div class="filter-bar">
      <button type="button" class="pill-tab ${myTrayFilter === "activos" ? "active" : ""}" onclick="myTrayFilter='activos'; renderApp();">Pendientes (${activeCnt})</button>
      <button type="button" class="pill-tab ${myTrayFilter === "terminados" ? "active" : ""}" onclick="myTrayFilter='terminados'; renderApp();">Listos / Entregados (${doneCnt})</button>
    </div>
    ${myOrders.length === 0
      ? `<div class="card" style="text-align:center; padding:40px 20px; color:var(--text-muted);">No tienes órdenes en esta vista.</div>`
      : `<div class="orders-grid">${myOrders.map((o) => renderOrderCard(o, true)).join("")}</div>`}
  `;
}

function renderOrdersScreen() {
  const q = normalizeText(globalSearchQuery);
  const scoped = getDateFilteredOrders();
  const filtered = scoped.filter((o) => {
    if (ordersStateFilter === "activos" && (o.estado === "entregado" || o.estado === "anulado")) return false;
    if (ordersStateFilter !== "activos" && ordersStateFilter !== "todas" && o.estado !== ordersStateFilter) return false;
    if (ordersCategoryFilter !== "todas" && o.categoria !== ordersCategoryFilter) return false;
    if (ordersAssigneeFilter !== "todos" && o.responsable_id !== ordersAssigneeFilter) return false;
    if (q && !normalizeText(`${o.codigo_orden} ${o.titulo_trabajo} ${o.nombre_cliente} ${o.telefono_cliente} ${o.categoria} ${o.tematica} ${o.responsable_nombre} ${o.descripcion}`).includes(q)) return false;
    return true;
  }).sort((a, b) => Number(b.codigo_orden || 0) - Number(a.codigo_orden || 0));

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title"><i class="fas fa-clipboard-list"></i> Órdenes y Producción</h1>
        <p class="page-subtitle">Control completo por fechas, estados, materiales automáticos y correlativos</p>
      </div>
      <div class="page-actions">
        <button type="button" class="btn btn--outline btn--sm" onclick="openCustomListsModal()"><i class="fas fa-sliders"></i> Categorías y Unidades</button>
        <div class="layout-switcher-pills">
          <button type="button" class="layout-pill-btn ${ordersViewMode === "cards" ? "active" : ""}" onclick="ordersViewMode='cards'; renderApp();"><i class="fas fa-grip"></i> Tarjetas</button>
          <button type="button" class="layout-pill-btn ${ordersViewMode === "kanban" ? "active" : ""}" onclick="ordersViewMode='kanban'; renderApp();"><i class="fas fa-columns"></i> Kanban</button>
          <button type="button" class="layout-pill-btn ${ordersViewMode === "table" ? "active" : ""}" onclick="ordersViewMode='table'; renderApp();"><i class="fas fa-table"></i> Tabla</button>
        </div>
        <button type="button" class="btn btn--berry" onclick="openOrderModal()"><i class="fas fa-plus-circle"></i> Nueva Orden</button>
      </div>
    </div>

    <div class="filter-bar">
      <button type="button" class="pill-tab ${ordersStateFilter === "activos" ? "active" : ""}" onclick="ordersStateFilter='activos'; renderApp();">Activos (${scoped.filter((o) => o.estado !== "entregado" && o.estado !== "anulado").length})</button>
      ${ORDER_STATES.map((s) => `<button type="button" class="pill-tab ${ordersStateFilter === s.key ? "active" : ""}" onclick="ordersStateFilter='${s.key}'; renderApp();">${s.key === "anulado" ? "🚫 " : ""}${escapeHtml(s.label)} (${scoped.filter((o) => o.estado === s.key).length})</button>`).join("")}
      <button type="button" class="pill-tab ${ordersStateFilter === "todas" ? "active" : ""}" onclick="ordersStateFilter='todas'; renderApp();">Todas (${scoped.length})</button>
    </div>

    <div class="filter-bar" style="margin-top:-6px;">
      <select class="form-select" style="width:auto; min-width:185px;" onchange="ordersCategoryFilter=this.value; renderApp();">
        <option value="todas">Todas las categorías</option>
        ${getWorkCategories().map((c) => `<option value="${escapeHtml(c)}" ${ordersCategoryFilter === c ? "selected" : ""}>${escapeHtml(c)}</option>`).join("")}
      </select>
      <select class="form-select" style="width:auto; min-width:185px;" onchange="ordersAssigneeFilter=this.value; renderApp();">
        <option value="todos">Todo el equipo</option>
        ${db.usuarios.filter((u) => u.activo !== false).map((u) => `<option value="${u.id_usuario}" ${ordersAssigneeFilter === u.id_usuario ? "selected" : ""}>${escapeHtml(u.nombre)}</option>`).join("")}
      </select>
    </div>

    ${ordersViewMode === "kanban"
      ? renderOrdersKanbanBoard(scoped.filter((o) => (ordersCategoryFilter === "todas" || o.categoria === ordersCategoryFilter) && (ordersAssigneeFilter === "todos" || o.responsable_id === ordersAssigneeFilter)))
      : filtered.length === 0
        ? `<div class="card" style="text-align:center; padding:38px 20px; color:var(--text-muted);">No hay órdenes que coincidan con el filtro actual.</div>`
        : ordersViewMode === "cards"
          ? `<div class="orders-grid">${filtered.map((o) => renderOrderCard(o, false)).join("")}</div>`
          : renderOrdersTable(filtered)}
  `;
}

function renderOrderCard(o, isTrayView = false) {
  const st = getStateMeta(o.estado);
  const urg = getOrderUrgency(o);
  const isRunning = Boolean(o.inicio_activo_ts);
  const isUnstarted = (o.estado === "cola" || o.estado === "produccion") && !isRunning && getOrderBaseSeconds(o) === 0;
  const matCount = (o.materiales_usados || []).length;
  const mediaCount = (o.fotos_referencia || []).length + (o.fotos_finales || []).length + (o.videos_enlaces || []).length;
  const showMoney = isManager(currentUser);
  const marginPct = o.precio_venta > 0 ? Math.round((o.utilidad_estimada / o.precio_venta) * 100) : 0;
  const borderClass = o.estado === "anulado" ? "" : (urg.cardClass || (isRunning ? "order-card--running" : isUnstarted ? "order-card--unstarted" : ""));

  return `
    <article class="order-card ${borderClass}" style="${o.estado === "anulado" ? "opacity:0.75; border-color:rgba(220,38,38,0.45);" : ""}">
      <div class="order-card-top">
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          <span class="order-code-tag">#${escapeHtml(o.codigo_orden)}</span>
          <span class="badge ${st.badge}"><i class="fas ${st.icon}"></i> ${escapeHtml(st.label)}</span>
          ${urg.badgeHtml}
          ${o.prioridad === "alta" && o.estado !== "anulado" ? `<span class="badge badge--danger"><i class="fas fa-fire"></i> Urgente</span>` : ""}
          ${isUnstarted && isTrayView ? `<span class="badge badge--warn">⚡ SIN INICIAR</span>` : ""}
        </div>
        ${o.estado !== "anulado" ? `
          <span class="timer-live-pill ${isRunning ? "is-running" : ""}" data-live-timer-order="${o.id_orden}">
            <i class="fas ${isRunning ? "fa-circle-play" : "fa-stopwatch"}"></i> ${formatTimerClock(o)}
          </span>
        ` : ""}
      </div>

      <div>
        <h3 class="order-card-title" style="cursor:pointer;" onclick="openOrderDetailModal('${o.id_orden}')">${escapeHtml(o.titulo_trabajo)}</h3>
        ${o.estado === "anulado" ? `<div style="font-size:12px; color:#dc2626; font-weight:700; margin-top:4px;">Motivo anulación: ${escapeHtml(o.motivo_anulacion || "No especificado")}</div>` : ""}
        <div class="order-meta-row" style="margin-top:5px;">
          <span><i class="fas fa-user" style="color:var(--bc-orchid);"></i> <strong>${escapeHtml(o.nombre_cliente)}</strong></span>
          <span><i class="fas fa-tag" style="color:var(--text-accent);"></i> ${escapeHtml(o.categoria)}</span>
          <span><i class="fas fa-calendar-plus"></i> Tomado: ${formatShortDate(o.fecha_toma_pedido)}</span>
          <span><i class="fas fa-calendar-check"></i> Entrega: <strong>${formatShortDate(o.fecha_entrega)}</strong> (${escapeHtml(o.hora_entrega || "Por acordar")})</span>
          <span><i class="fas fa-user-pen"></i> ${escapeHtml(o.responsable_nombre || "Sin asignar")}</span>
        </div>
      </div>

      ${showMoney ? `
        <div class="order-metrics-strip">
          <div class="order-metric-cell"><small>Venta (${(o.items || []).length} ítems)</small><strong>${fmtUsd(o.precio_venta)}</strong></div>
          <div class="order-metric-cell"><small>Materiales (${matCount})</small><strong style="color:#d97706;">${fmtUsd(o.costo_materiales)}</strong></div>
          <div class="order-metric-cell"><small>Utilidad (${marginPct}%)</small><strong style="color:#10b981;">${fmtUsd(o.utilidad_estimada)}</strong></div>
        </div>
      ` : `
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <span class="badge badge--plum"><i class="fas fa-boxes-stacked"></i> ${matCount} materiales</span>
          <span class="badge badge--muted"><i class="fas fa-photo-film"></i> ${mediaCount} archivos/links</span>
        </div>
      `}

      <div class="order-card-actions">
        ${o.estado !== "entregado" && o.estado !== "anulado" ? `
          <button type="button" class="btn ${isRunning ? "btn--warning" : "btn--plum"} btn--xs" onclick="toggleOrderTimer('${o.id_orden}')"><i class="fas ${isRunning ? "fa-pause" : "fa-play"}"></i> ${isRunning ? "Pausar" : "Iniciar"}</button>
          <button type="button" class="btn btn--outline btn--xs" onclick="openOrderMaterialsQuickModal('${o.id_orden}')"><i class="fas fa-boxes-stacked" style="color:var(--text-accent);"></i> Materiales</button>
          <button type="button" class="btn btn--outline btn--xs" onclick="openOrderPhotosModal('${o.id_orden}')"><i class="fas fa-photo-film" style="color:var(--bc-orchid);"></i> Ref/Fotos (${mediaCount})</button>
          <button type="button" class="btn btn--outline btn--xs" onclick="openBitacoraModal('${o.id_orden}')"><i class="fas fa-comments"></i> Bitácora</button>
          ${isManager(currentUser) ? `
            <button type="button" class="btn btn--outline btn--xs" onclick="openReassignOrderModal('${o.id_orden}')"><i class="fas fa-people-arrows"></i></button>
            ${o.saldo_pendiente > 0.01 ? `<button type="button" class="btn btn--success btn--xs" onclick="openOrderPaymentModal('${o.id_orden}')"><i class="fas fa-dollar-sign"></i> Cobrar (${fmtUsd(o.saldo_pendiente)})</button>` : ""}
            <button type="button" class="btn btn--outline btn--xs" onclick="openWhatsAppOrderModal('${o.id_orden}')" title="Enviar WhatsApp"><i class="fab fa-whatsapp" style="color:#16a34a;"></i></button>
            <button type="button" class="btn btn--outline btn--xs" onclick="openOrderModal('${o.id_orden}')" title="Editar"><i class="fas fa-pen"></i></button>
          ` : `
            <button type="button" class="btn btn--success btn--xs" onclick="moveOrderStageStep('${o.id_orden}', 1)"><i class="fas fa-forward"></i> Avanzar</button>
          `}
        ` : ""}
        <button type="button" class="btn btn--outline btn--xs" onclick="openOrderDetailModal('${o.id_orden}')"><i class="fas fa-eye"></i> Detalle</button>
      </div>
    </article>
  `;
}

function renderOrdersTable(orders) {
  return `
    <div class="card" style="padding:0; overflow:hidden;">
      <div class="table-wrap" style="border:none;">
        <table class="bc-table">
          <thead>
            <tr><th>#</th><th>Cliente &amp; Trabajo</th><th>Categoría</th><th>Responsable</th><th>Tomado / Entrega</th><th>Estado</th><th>Venta</th><th>Materiales</th><th>Saldo</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            ${orders.map((o) => {
              const st = getStateMeta(o.estado);
              const urg = getOrderUrgency(o);
              return `
                <tr>
                  <td><span class="order-code-tag">#${escapeHtml(o.codigo_orden)}</span></td>
                  <td><strong style="cursor:pointer;" onclick="openOrderDetailModal('${o.id_orden}')">${escapeHtml(o.titulo_trabajo)}</strong><div style="font-size:11.5px; color:var(--text-muted);">${escapeHtml(o.nombre_cliente)}</div></td>
                  <td>${escapeHtml(o.categoria)}</td>
                  <td>${escapeHtml(o.responsable_nombre || "—")}</td>
                  <td class="mono" style="font-size:11.5px;">
                    <div><strong>${formatShortDate(o.fecha_entrega)}</strong> · ${escapeHtml(o.hora_entrega || "")}</div>
                    <div style="color:var(--text-muted);">Tom: ${formatShortDate(o.fecha_toma_pedido)}</div>
                    ${urg.badgeHtml ? `<div style="margin-top:3px;">${urg.badgeHtml}</div>` : ""}
                  </td>
                  <td><span class="badge ${st.badge}">${escapeHtml(st.label)}</span></td>
                  <td class="mono" style="font-weight:700;">${fmtUsd(o.precio_venta)}</td>
                  <td class="mono" style="color:#d97706;">${fmtUsd(o.costo_materiales)}</td>
                  <td class="mono" style="color:${o.saldo_pendiente > 0 ? "#dc2626" : "#10b981"}; font-weight:700;">${fmtUsd(o.saldo_pendiente)}</td>
                  <td>
                    <div style="display:flex; gap:5px;">
                      <button type="button" class="btn btn--outline btn--xs" onclick="openOrderDetailModal('${o.id_orden}')"><i class="fas fa-eye"></i></button>
                      <button type="button" class="btn btn--outline btn--xs" onclick="openOrderModal('${o.id_orden}')"><i class="fas fa-pen"></i></button>
                      <button type="button" class="btn btn--outline btn--xs" onclick="openWhatsAppOrderModal('${o.id_orden}')"><i class="fab fa-whatsapp" style="color:#16a34a;"></i></button>
                    </div>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* ============================================================================
   8. NUEVA / EDITAR ORDEN: SELECTOR CLIENTE ALFABÉTICO, MULTI-ÍTEM, HORARIOS,
      DESCUENTO AUTOMÁTICO DE MATERIALES, VIDEOS/LINKS Y PEGADO MÁGICO
   ============================================================================ */
function openOrderModal(orderId = null, prefillObj = null) {
  const existing = orderId ? getOrderById(orderId) : null;
  tempOrderItems = existing ? JSON.parse(JSON.stringify(existing.items || [])) : (prefillObj && prefillObj.items ? prefillObj.items : []);
  tempOrderBom = existing ? JSON.parse(JSON.stringify(existing.materiales_usados || [])) : [];
  tempOrderRefPhotos = existing ? [...(existing.fotos_referencia || [])] : [];
  tempOrderVideosLinks = existing ? JSON.parse(JSON.stringify(existing.videos_enlaces || [])) : [];

  const nextCode = existing ? existing.codigo_orden : formatOrderCode(db.config.correlativoOrden || 1);
  const activeUsers = db.usuarios.filter((u) => u.activo !== false);
  const defClient = existing ? existing.nombre_cliente : (prefillObj ? prefillObj.cliente || "" : "");
  const defPhone = existing ? existing.telefono_cliente : (prefillObj ? prefillObj.telefono || "" : "");
  const defTitle = existing ? existing.titulo_trabajo : (prefillObj ? prefillObj.titulo || "" : "");
  const defTheme = existing ? (existing.tematica || "") : (prefillObj ? prefillObj.tematica || "" : "");
  const defDelivDate = existing ? existing.fecha_entrega : (prefillObj && prefillObj.fecha_entrega ? prefillObj.fecha_entrega : getTodayISO());
  const defDelivHour = existing ? (existing.hora_entrega || "Por acordar") : (prefillObj && prefillObj.hora_entrega ? prefillObj.hora_entrega : "Por acordar");
  const defDesc = existing ? existing.descripcion : (prefillObj ? prefillObj.descripcion || "" : "");
  const defPrice = existing ? existing.precio_venta : (tempOrderItems.reduce((s, it) => s + Number(it.subtotal || 0), 0));

  // Valores iniciales de la Calculadora de Cotización
  const initMeta = existing ? getOrderQuoteMeta(existing) : null;
  const initConsMode = initMeta && initMeta.cons_modo === "monto" ? "monto" : "pct";
  const initConsPct = existing ? getOrderConsumablesPct(existing) : getGlobalConsumablesPct();
  const initConsMonto = initMeta ? round2(initMeta.cons_monto || 0) : 0;
  let initGanMode = initMeta && initMeta.gan_modo ? initMeta.gan_modo : "pct";
  let initGanVal = initMeta && initMeta.gan_valor !== null && initMeta.gan_valor !== undefined ? initMeta.gan_valor : "";
  if (existing && (initGanVal === "" || initGanVal === null)) {
    // Inferir ganancia en monto para que editar una orden vieja refleje su precio exacto sin alterarlo
    initGanMode = "monto";
    const baseCostEx = round2((Number(existing.costo_materiales) || 0) + (Number(existing.fondo_consumibles) || 0));
    initGanVal = Math.max(0, round2((Number(existing.precio_venta) || 0) - baseCostEx));
  }

  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--lg">
        <div class="modal-header">
          <h3><i class="fas ${existing ? "fa-pen-to-square" : "fa-plus-circle"}"></i> ${existing ? `Editar Orden #${escapeHtml(existing.codigo_orden)}` : `Nueva Orden #${escapeHtml(nextCode)}`}</h3>
          <button type="button" class="modal-close-btn" onclick="closeModal()">×</button>
        </div>

        <form id="order-form" class="modal-body" onsubmit="saveOrderFromModal(event, '${existing ? existing.id_orden : ""}', false)">
          ${!existing ? `
            <details class="mat-bom-box" style="padding:10px 14px;">
              <summary style="cursor:pointer; font-weight:800; font-size:12.5px; color:var(--text-brand); list-style:none; display:flex; align-items:center; justify-content:space-between;">
                <span><i class="fas fa-wand-magic-sparkles" style="color:var(--text-accent);"></i> ✨ Pegado Mágico (pega un mensaje de WhatsApp para auto-rellenar)</span>
                <span style="font-size:11px; color:var(--text-muted);">Abrir</span>
              </summary>
              <div style="margin-top:10px; display:flex; gap:8px; flex-wrap:wrap;">
                <textarea id="magic-paste-input" class="form-textarea" style="min-height:60px; flex:1;" placeholder="Ej: Hola soy María 0414-5551234, quiero 1 display acrílico y 15 etiquetas temática floral para mañana a las 3:00 PM"></textarea>
                <button type="button" class="btn btn--berry btn--sm" onclick="applyMagicPasteToOrderModal()" style="align-self:flex-end;"><i class="fas fa-bolt"></i> Extraer Datos</button>
              </div>
            </details>
          ` : ""}

          <!-- CLIENTE (SELECTOR DESPLEGABLE ALFABÉTICO REAL) + TELÉFONO +58 -->
          <div class="form-grid">
            <div class="form-field">
              <label>N° de Orden (Correlativo editable)</label>
              <input id="ord-codigo" class="form-input mono" required placeholder="Ej: 001 o 645" value="${escapeHtml(nextCode)}" />
            </div>

            <div class="form-field">
              <label>Cliente * (Lista alfabética o escribe uno nuevo)</label>
              <div class="client-picker-wrap">
                <input id="ord-cliente" class="form-input" autocomplete="off" required placeholder="Toca para ver clientes A-Z o escribir..." value="${escapeHtml(defClient)}" onfocus="renderClientPickerDropdown(this.value)" oninput="renderClientPickerDropdown(this.value)" />
                <div id="client-picker-dd" class="client-picker-dropdown hidden"></div>
              </div>
            </div>

            <div class="form-field">
              <label>Teléfono / WhatsApp (Código país + número)</label>
              <div class="inline-add-field">
                <select id="ord-phone-cc" class="form-select" style="width:128px; flex:none;">
                  ${COUNTRY_CODES.map((c) => `<option value="${c.code}" ${c.code === (db.config.codigoPaisDefault || "58") ? "selected" : ""}>${c.label}</option>`).join("")}
                </select>
                <input id="ord-telefono" class="form-input" placeholder="Ej: 0414-5551234" value="${escapeHtml(defPhone)}" />
              </div>
            </div>

            <!-- CATEGORÍA DESPLEGABLE CON BOTÓN + RÁPIDO -->
            <div class="form-field">
              <label>Categoría Principal</label>
              <div class="inline-add-field">
                <select id="ord-categoria" class="form-select">
                  ${(() => {
                    const cats = [...getWorkCategories()];
                    if (existing && existing.categoria && !cats.includes(existing.categoria)) cats.unshift(existing.categoria);
                    return cats.map((c) => `<option value="${escapeHtml(c)}" ${(existing && existing.categoria === c) ? "selected" : ""}>${escapeHtml(c)}</option>`).join("");
                  })()}
                </select>
                <button type="button" class="btn btn--outline btn--sm" onclick="quickAddInlineConfigItem('categorias_trabajo', 'ord-categoria', 'Nueva categoría')" title="Agregar categoría">+</button>
              </div>
            </div>

            <div class="form-field">
              <label>Asignado a (Bandeja)</label>
              <select id="ord-responsable" class="form-select">
                ${activeUsers.map((u) => `<option value="${u.id_usuario}" ${(existing ? existing.responsable_id : currentUser.id_usuario) === u.id_usuario ? "selected" : ""}>${escapeHtml(u.nombre)} (${escapeHtml(u.rol_label || u.rol)})</option>`).join("")}
              </select>
            </div>

            <div class="form-field">
              <label>Estado de la Orden</label>
              <select id="ord-estado" class="form-select" onchange="updateOrderQuoteCalculator(false)">
                ${ORDER_STATES.filter((s) => s.key !== "anulado").map((s) => `<option value="${s.key}" ${(existing ? existing.estado : "cotizacion") === s.key ? "selected" : ""}>${escapeHtml(s.label)}</option>`).join("")}
              </select>
            </div>

            <!-- FECHAS Y BLOQUE HORARIO DE ENTREGA -->
            <div class="form-field">
              <label>Fecha en que se tomó el pedido</label>
              <input id="ord-toma-fecha" type="date" class="form-input mono" value="${escapeHtml(existing ? String(existing.fecha_toma_pedido || existing.fecha_ingreso).slice(0, 10) : getTodayISO())}" />
            </div>

            <div class="form-field">
              <label>Fecha de Entrega</label>
              <input id="ord-entrega" type="date" class="form-input mono" value="${escapeHtml(defDelivDate)}" />
            </div>

            <div class="form-field">
              <label>Hora / Bloque de Entrega</label>
              <select id="ord-hora-entrega" class="form-select">
                ${DELIVERY_TIME_BLOCKS.map((h) => `<option value="${escapeHtml(h)}" ${defDelivHour === h ? "selected" : ""}>${escapeHtml(h)}</option>`).join("")}
              </select>
            </div>

            <div class="form-field">
              <label>Prioridad</label>
              <select id="ord-prioridad" class="form-select">
                <option value="normal" ${(!existing || existing.prioridad !== "alta") ? "selected" : ""}>Normal</option>
                <option value="alta" ${(existing && existing.prioridad === "alta") ? "selected" : ""}>🔥 Alta / Urgente</option>
              </select>
            </div>
          </div>

          <!-- MULTI-ÍTEM: TRABAJOS DEL PEDIDO (POR CANTIDAD VS UNIFICADO) -->
          <div class="mat-bom-box">
            <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
              <div>
                <strong style="font-size:13.5px; color:var(--text-brand);"><i class="fas fa-tags"></i> Trabajos Incluidos en esta Orden (1 o varios)</strong>
                <div style="font-size:11.5px; color:var(--text-muted);">Ej: 1 Display (Unificado) + 15 Trípticos (Por Cantidad). Agregar del catálogo precarga materiales base.</div>
              </div>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <select id="ord-add-catalog-select" class="form-select" style="width:auto; padding:6px 10px; font-size:12px;" onchange="addCatalogWorkToOrderModal(this.value); this.value='';">
                  <option value="">+ Agregar del Catálogo...</option>
                  ${db.plantillas_productos.filter((p) => p.activo !== false).map((p) => `<option value="${p.id_plantilla}">${escapeHtml(p.nombre)} · ${p.por_cantidad ? `Por ${p.unidad_etiqueta || "und"}` : "Unificado"} (${fmtUsd(p.precio_sugerido)})</option>`).join("")}
                </select>
                <button type="button" class="btn btn--plum btn--xs" onclick="addFreeWorkItemToOrderModal()"><i class="fas fa-plus"></i> Trabajo Libre</button>
              </div>
            </div>
            <div id="ord-items-rows"></div>
            <div class="form-field" style="margin-top:4px;">
              <label>Título / Resumen de la Orden *</label>
              <input id="ord-titulo" class="form-input" required placeholder="Se genera automático con tus trabajos o escríbelo libremente" value="${escapeHtml(defTitle)}" />
            </div>
          </div>

          <!-- PRECIO DE VENTA + ABONO INICIAL (SIN OTROS COSTOS NI TIEMPO ESTIMADO) -->
          <div class="form-grid">
            <div class="form-field">
              <label>Precio de Venta Total ($ USD)</label>
              <input id="ord-precio" type="number" min="0" step="0.01" class="form-input mono" value="${round2(defPrice)}" oninput="updateOrderQuoteCalculator(false)" />
            </div>
            ${!existing ? `
              <div class="form-field">
                <label>¿Abonó el cliente? Monto Abonado ($ USD)</label>
                <div class="inline-add-field">
                  <input id="ord-abono-inicial" type="number" min="0" step="0.01" class="form-input mono" value="0" style="width:115px; flex:none;" />
                  <select id="ord-abono-cuenta" class="form-select">
                    ${getBankAccounts().map((a) => `<option value="${a.id}">${escapeHtml(a.nombre)} (${a.moneda})</option>`).join("")}
                  </select>
                </div>
              </div>
            ` : `<div></div>`}
            <div class="form-field form-field--full">
              <label>Descripción / Detalles del Arte / Medidas</label>
              <textarea id="ord-descripcion" class="form-textarea" placeholder="Colores, nombres exactos, medidas en cm, acabados...">${escapeHtml(defDesc)}</textarea>
            </div>
          </div>

          <!-- CALCULADORA DE COTIZACIÓN (4 PASOS DE ARRIBA HACIA ABAJO · DESCUENTA SOLO EN PRODUCCIÓN) -->
          <div id="ord-quote-calc-box" class="quote-calc-box">
            <div class="quote-calc-header">
              <div>
                <strong style="font-size:14px; color:var(--text-brand);"><i class="fas fa-calculator" style="color:var(--text-accent);"></i> Calculadora de Cotización y Materiales</strong>
                <div style="font-size:11.5px; color:var(--text-muted);">Arma tus costos paso a paso y el sistema rellena automáticamente el <strong>Precio de Venta Total</strong> arriba.</div>
              </div>
              <span class="badge badge--plum" style="font-size:10.5px;">4 Pasos Automáticos</span>
            </div>

            <!-- PASO 1: MATERIALES DIRECTOS -->
            <div class="quote-step-card">
              <div class="quote-step-head">
                <div class="quote-step-title">
                  <span class="quote-step-num">1</span>
                  <div>
                    <strong>Materiales Directos</strong>
                    <div style="font-size:11px; color:var(--text-muted);">Cartulinas, papel fotográfico, viniles, MDF (se descuentan solo al pasar a Producción).</div>
                  </div>
                </div>
                <button type="button" class="btn btn--plum btn--xs" onclick="addBomRowToOrderModal()"><i class="fas fa-plus"></i> Agregar Material</button>
              </div>
              <div id="ord-bom-rows"></div>
              <div class="quote-step-subtotal">
                <span>Subtotal Materiales Directos:</span>
                <strong id="qc-mat-subtotal" class="mono" style="color:#d97706;">$0.00</strong>
              </div>
            </div>

            <!-- PASO 2: INSUMOS Y DESGASTE -->
            <div class="quote-step-card">
              <div class="quote-step-head">
                <div class="quote-step-title">
                  <span class="quote-step-num">2</span>
                  <div>
                    <strong>% Insumos y Desgaste</strong>
                    <div style="font-size:11px; color:var(--text-muted);">Cubre insumos consumibles (silicón, tintas, pega) y desgaste de herramientas/equipos (cuchillas, tapetes).</div>
                  </div>
                </div>
                <div class="quote-mode-pills">
                  <input type="hidden" id="ord-cons-mode" value="${initConsMode}" />
                  <button type="button" id="qc-cons-mode-pct" class="quote-mode-pill ${initConsMode === "pct" ? "active" : ""}" onclick="setQuoteConsMode('pct')">% Insumos y Desgaste</button>
                  <button type="button" id="qc-cons-mode-monto" class="quote-mode-pill ${initConsMode === "monto" ? "active" : ""}" onclick="setQuoteConsMode('monto')">$ Monto Fijo</button>
                </div>
              </div>
              <div class="quote-step-inline">
                <div id="qc-cons-pct-wrap" class="quote-inline-input ${initConsMode === "pct" ? "" : "hidden"}">
                  <label style="font-size:12px; font-weight:700;">% Insumos y Desgaste:</label>
                  <input id="ord-pct-consumibles" type="number" min="0" max="100" step="0.5" class="form-input mono" style="width:92px; padding:6px 9px; font-weight:800;" value="${initConsPct}" oninput="updateOrderQuoteCalculator(true)" />
                  <span style="font-size:12px; color:var(--text-muted);">% s/ Materiales Directos</span>
                </div>
                <div id="qc-cons-monto-wrap" class="quote-inline-input ${initConsMode === "monto" ? "" : "hidden"}">
                  <label style="font-size:12px; font-weight:700;">Monto Fijo ($ USD):</label>
                  <input id="ord-cons-monto-fijo" type="number" min="0" step="0.01" class="form-input mono" style="width:110px; padding:6px 9px; font-weight:800;" value="${initConsMonto > 0 ? initConsMonto.toFixed(2) : ""}" placeholder="0.00" oninput="updateOrderQuoteCalculator(true)" />
                </div>
                <div class="mono" style="margin-left:auto; text-align:right; font-size:12.5px;">
                  <span style="color:var(--text-muted);">Insumos y Desgaste:</span> <strong id="qc-cons-subtotal" style="color:#0284c7;">+$0.00</strong>
                </div>
              </div>
              <div class="quote-step-subtotal quote-step-subtotal--cost">
                <span><i class="fas fa-receipt"></i> Costo Total de Producción (Mat. Directos + Insumos y Desgaste):</span>
                <strong id="qc-total-cost" class="mono">$0.00</strong>
              </div>
            </div>

            <!-- PASO 3: MARGEN DE GANANCIA (% O MONTO) -->
            <div class="quote-step-card">
              <div class="quote-step-head">
                <div class="quote-step-title">
                  <span class="quote-step-num">3</span>
                  <div>
                    <strong>Margen de Ganancia</strong>
                    <div style="font-size:11px; color:var(--text-muted);">Define cuánto deseas ganar sobre este trabajo (en % sobre el Costo Total o en $ fijos).</div>
                  </div>
                </div>
                <div class="quote-mode-pills">
                  <input type="hidden" id="ord-ganancia-mode" value="${initGanMode}" />
                  <button type="button" id="qc-gan-mode-pct" class="quote-mode-pill ${initGanMode === "pct" ? "active" : ""}" onclick="setQuoteGanMode('pct')">% Ganancia</button>
                  <button type="button" id="qc-gan-mode-monto" class="quote-mode-pill ${initGanMode === "monto" ? "active" : ""}" onclick="setQuoteGanMode('monto')">$ Monto Fijo</button>
                </div>
              </div>
              <div class="quote-step-inline">
                <div class="quote-inline-input">
                  <label id="qc-gan-label" style="font-size:12px; font-weight:700;">${initGanMode === "monto" ? "Ganancia Fija ($ USD):" : "Porcentaje de Ganancia (%):"}</label>
                  <input id="ord-ganancia-valor" type="number" min="0" step="${initGanMode === "monto" ? "0.01" : "1"}" class="form-input mono" style="width:110px; padding:6px 9px; font-weight:800;" value="${initGanVal !== "" && initGanVal !== null ? initGanVal : ""}" placeholder="${initGanMode === "monto" ? "Ej: 15.00" : "Ej: 100"}" oninput="updateOrderQuoteCalculator(true)" />
                  <span id="qc-gan-unit" style="font-size:12px; color:var(--text-muted);">${initGanMode === "monto" ? "USD netos" : "% sobre Costo Total"}</span>
                </div>
                <div class="mono" style="margin-left:auto; text-align:right; font-size:12.5px;">
                  <span style="color:var(--text-muted);">Ganancia:</span> <strong id="qc-gan-usd" style="color:#059669;">+$0.00</strong>
                </div>
              </div>
            </div>

            <!-- PASO 4: RESULTADO AUTOMÁTICO (PRECIO FINAL) -->
            <div class="quote-result-card">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
                <span style="font-size:12px; font-weight:800; color:var(--text-brand);"><span class="quote-step-num quote-step-num--result">4</span> Resultado Automático de Cotización</span>
                <span id="qc-sync-status" style="font-size:11px; font-weight:700;"></span>
              </div>
              <div class="quote-result-grid">
                <div class="quote-result-cell">
                  <small>Costo Total (Gasto)</small>
                  <strong id="qc-res-cost" class="mono" style="color:#d97706;">$0.00</strong>
                  <span id="qc-res-cost-sub" style="font-size:10.5px; color:var(--text-muted);">Mat $0 + Ins $0</span>
                </div>
                <div class="quote-result-cell">
                  <small>Ganancia Neta</small>
                  <strong id="qc-res-profit" class="mono" style="color:#059669;">$0.00</strong>
                  <span id="qc-res-margin-sub" style="font-size:10.5px; color:var(--text-muted);">0% sobre venta</span>
                </div>
                <div class="quote-result-cell quote-result-cell--final">
                  <small>Precio de Venta Total</small>
                  <strong id="qc-res-price" class="mono" style="color:var(--text-brand); font-size:1.2rem;">$0.00</strong>
                  <span id="qc-res-price-bs" class="mono" style="font-size:10.5px; color:#0284c7;">Bs. 0,00</span>
                </div>
              </div>
              <div id="qc-stock-policy-banner" class="quote-stock-banner"></div>
            </div>
          </div>

          <!-- FOTOS + VIDEOS + ENLACES (TIKTOK / IG / DRIVE) -->
          <div class="mat-bom-box">
            <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
              <strong style="font-size:13px; color:var(--text-brand);"><i class="fas fa-photo-film"></i> Referencias: Fotos, Videos y Enlaces (TikTok / IG / Drive)</strong>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <label class="btn btn--outline btn--xs" style="cursor:pointer;">
                  <i class="fas fa-image"></i> Foto
                  <input type="file" accept="image/*" multiple style="display:none;" onchange="handleTempOrderMediaUpload(this, 'image')" />
                </label>
                <label class="btn btn--outline btn--xs" style="cursor:pointer;">
                  <i class="fas fa-video"></i> Video
                  <input type="file" accept="video/*" style="display:none;" onchange="handleTempOrderMediaUpload(this, 'video')" />
                </label>
                <button type="button" class="btn btn--outline btn--xs" onclick="addReferenceLinkPrompt()"><i class="fas fa-link"></i> Enlace TikTok/IG</button>
              </div>
            </div>
            <div id="ord-ref-media-list" class="order-thumbs-strip"></div>
          </div>
        </form>

        <div class="modal-footer" style="justify-content:space-between;">
          <button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${!existing ? `<button type="button" class="btn btn--plum" onclick="saveOrderFromModal(null, '', true)"><i class="fas fa-bolt"></i> Guardar y Pasar a Producción</button>` : ""}
            <button type="submit" form="order-form" class="btn btn--berry"><i class="fas fa-save"></i> Guardar Orden</button>
          </div>
        </div>
      </div>
    </div>
  `);

  renderOrderModalItemsRows();
  renderOrderModalBomRows();
  renderTempOrderMediaPreview();
  updateOrderQuoteCalculator(false);
}

function renderClientPickerDropdown(filterText = "") {
  const dd = document.getElementById("client-picker-dd");
  if (!dd) return;
  const q = normalizeText(filterText);
  const sorted = (db.clientes || [])
    .slice()
    .sort((a, b) => String(a.nombre || "").localeCompare(String(b.nombre || ""), "es"))
    .filter((c) => !q || normalizeText(`${c.nombre} ${c.telefono}`).includes(q));

  let html = sorted.map((c) => `
    <div class="client-picker-item" onclick="selectClientFromDropdown('${c.id_cliente}')">
      <div><strong>${escapeHtml(c.nombre)}</strong><div style="font-size:11px; color:var(--text-muted);">${escapeHtml(c.direccion || "")}</div></div>
      <span class="mono" style="font-size:11.5px; color:var(--text-brand);">${escapeHtml(c.telefono || "")}</span>
    </div>
  `).join("");

  if (filterText.trim() && !sorted.some((c) => normalizeText(c.nombre) === q)) {
    html += `
      <div class="client-picker-item" style="background:var(--bc-lilac-bg); font-weight:700; color:var(--text-accent);" onclick="document.getElementById('client-picker-dd').classList.add('hidden');">
        <span><i class="fas fa-user-plus"></i> Usar nuevo cliente: "${escapeHtml(filterText.trim())}"</span>
      </div>
    `;
  }
  if (!html) html = `<div style="padding:12px; font-size:12px; color:var(--text-muted); text-align:center;">Sin clientes guardados todavía. Escribe el nombre para crearlo.</div>`;

  dd.innerHTML = html;
  dd.classList.remove("hidden");
}

function selectClientFromDropdown(cid) {
  const c = (db.clientes || []).find((x) => x.id_cliente === cid);
  if (!c) return;
  const nameEl = document.getElementById("ord-cliente");
  const telEl = document.getElementById("ord-telefono");
  if (nameEl) nameEl.value = c.nombre;
  if (telEl) telEl.value = c.telefono || "";
  document.getElementById("client-picker-dd")?.classList.add("hidden");
}

function quickAddInlineConfigItem(configKey, selectId, labelTitle) {
  Swal.fire({
    title: labelTitle,
    input: "text",
    inputPlaceholder: "Escribe el nombre...",
    showCancelButton: true,
    confirmButtonText: "Agregar",
    confirmButtonColor: "#92365e",
    cancelButtonText: "Cancelar"
  }).then((res) => {
    if (!res.isConfirmed || !res.value || !res.value.trim()) return;
    const val = res.value.trim();
    if (!Array.isArray(db.config[configKey])) db.config[configKey] = [];
    if (!db.config[configKey].some((x) => normalizeText(x) === normalizeText(val))) {
      db.config[configKey].push(val);
      saveDatabase(true, `Agregar ${val}`);
    }
    const sel = document.getElementById(selectId);
    if (sel) {
      const opt = document.createElement("option");
      opt.value = val; opt.textContent = val; opt.selected = true;
      sel.appendChild(opt);
    }
    showToast(`Agregado: "${val}"`, "ok");
  });
}

function addCatalogWorkToOrderModal(tplId) {
  if (!tplId) return;
  const tpl = db.plantillas_productos.find((p) => p.id_plantilla === tplId);
  if (!tpl) return;
  tempOrderItems.push({
    id: "IT-" + Date.now(),
    plantilla_id: tpl.id_plantilla,
    nombre: tpl.nombre,
    por_cantidad: Boolean(tpl.por_cantidad),
    unidad_etiqueta: tpl.unidad_etiqueta || "und",
    cantidad: 1,
    precio_unit: Number(tpl.precio_sugerido) || 0,
    subtotal: Number(tpl.precio_sugerido) || 0
  });
  // Precargar sus materiales base al BOM
  (tpl.materiales_base || []).forEach((b) => {
    const mat = getMaterialById(b.material_id);
    if (!mat) return;
    const ex = tempOrderBom.find((r) => r.material_id === mat.id_material);
    if (ex) {
      ex.cantidad = round2((Number(ex.cantidad) || 0) + (Number(b.cantidad) || 1));
    } else {
      tempOrderBom.push({
        material_id: mat.id_material, nombre: mat.nombre, unidad: mat.unidad,
        cantidad: Number(b.cantidad) || 1, merma: 0, costo_unitario: Number(mat.costo_unitario) || 0,
        subtotal: round2((Number(b.cantidad) || 1) * (Number(mat.costo_unitario) || 0)), descontado_qty: 0
      });
    }
  });
  syncOrderTitleAndPriceFromItems();
  renderOrderModalItemsRows();
  renderOrderModalBomRows();
  updateOrderQuoteCalculator(false);
}

function addFreeWorkItemToOrderModal() {
  tempOrderItems.push({
    id: "IT-" + Date.now(),
    nombre: "",
    por_cantidad: false,
    unidad_etiqueta: "und",
    cantidad: 1,
    precio_unit: 0,
    subtotal: 0
  });
  renderOrderModalItemsRows();
}

function renderOrderModalItemsRows() {
  const box = document.getElementById("ord-items-rows");
  if (!box) return;
  if (!tempOrderItems.length) {
    box.innerHTML = `<div style="font-size:12px; color:var(--text-muted); text-align:center; padding:6px;">Elige uno o varios trabajos del Catálogo arriba o pulsa "+ Trabajo Libre".</div>`;
    return;
  }
  box.innerHTML = tempOrderItems.map((it, i) => `
    <div class="order-item-row" style="margin-top:6px;">
      <div>
        <input class="form-input" style="padding:6px 8px; font-size:12.5px;" placeholder="Nombre del trabajo..." value="${escapeHtml(it.nombre)}" oninput="tempOrderItems[${i}].nombre=this.value; syncOrderTitleAndPriceFromItems(false);" />
        <label style="font-size:10.5px; color:var(--text-muted); display:inline-flex; align-items:center; gap:5px; margin-top:3px; cursor:pointer;">
          <input type="checkbox" ${it.por_cantidad ? "checked" : ""} onchange="tempOrderItems[${i}].por_cantidad=this.checked; if(!this.checked) tempOrderItems[${i}].cantidad=1; syncOrderTitleAndPriceFromItems(); renderOrderModalItemsRows();" />
          Por cantidad (${it.por_cantidad ? "Cant. × Precio Unit." : "Trabajo unificado"})
        </label>
      </div>
      <input type="number" min="1" step="1" class="form-input mono" style="padding:6px 8px; font-size:12.5px;" ${!it.por_cantidad ? "disabled" : ""} value="${it.por_cantidad ? it.cantidad : 1}" oninput="updateOrderItemFieldInline(${i}, 'cantidad', this.value)" title="Cantidad" />
      <input type="number" min="0" step="0.01" class="form-input mono" style="padding:6px 8px; font-size:12.5px;" value="${it.precio_unit}" oninput="updateOrderItemFieldInline(${i}, 'precio_unit', this.value)" title="Precio $" />
      <div id="ord-item-sub-${i}" class="mono item-sub-hide-sm" style="font-weight:800; font-size:12.5px; color:var(--text-brand); text-align:right;">${fmtUsd((it.por_cantidad ? it.cantidad : 1) * (Number(it.precio_unit) || 0))}</div>
      <button type="button" class="btn btn--danger btn--xs" style="padding:6px;" onclick="tempOrderItems.splice(${i},1); syncOrderTitleAndPriceFromItems(); renderOrderModalItemsRows();"><i class="fas fa-trash"></i></button>
    </div>
  `).join("");
}

function updateOrderItemFieldInline(idx, field, rawVal) {
  const it = tempOrderItems[idx];
  if (!it) return;
  if (field === "cantidad") it.cantidad = Math.max(1, Number(rawVal) || 1);
  else if (field === "precio_unit") it.precio_unit = Math.max(0, Number(rawVal) || 0);
  syncOrderTitleAndPriceFromItems(true);
  const subEl = document.getElementById(`ord-item-sub-${idx}`);
  if (subEl) subEl.textContent = fmtUsd((it.por_cantidad ? it.cantidad : 1) * (Number(it.precio_unit) || 0));
}

function syncOrderTitleAndPriceFromItems(updatePrice = true) {
  let total = 0;
  const labels = [];
  tempOrderItems.forEach((it) => {
    const qty = it.por_cantidad ? Math.max(1, Number(it.cantidad) || 1) : 1;
    it.subtotal = round2(qty * (Number(it.precio_unit) || 0));
    total += it.subtotal;
    if (it.nombre && it.nombre.trim()) {
      labels.push(it.por_cantidad && qty > 1 ? `${qty}× ${it.nombre.trim()}` : it.nombre.trim());
    }
  });
  if (updatePrice) {
    const pEl = document.getElementById("ord-precio");
    if (pEl && tempOrderItems.length > 0) pEl.value = round2(total);
  }
  const tEl = document.getElementById("ord-titulo");
  if (tEl && labels.length > 0) tEl.value = labels.join(" + ");
  updateOrderQuoteCalculator(false);
}

function getMaterialInventoryType(m) {
  if (!m) return "contable";
  if (m.tipo_inventario === "consumible") return "consumible";
  const cat = normalizeText(m.categoria || "");
  if (cat.includes("consumible") || cat.includes("desgaste") || cat.includes("herramienta")) return "consumible";
  return "contable";
}

function getConsumableSubcategory(m) {
  const cat = normalizeText((m && m.categoria) || "");
  if (cat.includes("desgaste") || cat.includes("herramienta") || cat.includes("equipo")) {
    return "Desgaste de herramientas/Equipos";
  }
  return "Insumos consumibles";
}

function getConsumablesReserveStats() {
  const pct = getGlobalConsumablesPct();
  const validOrders = (db && db.ordenes || []).filter((o) => o && o.estado !== "anulado");
  const totalDirectMaterials = round2(validOrders.reduce((s, o) => s + (Number(o.costo_materiales) || 0), 0));
  const accrued = round2(validOrders.reduce((s, o) => {
    const oMat = Number(o.costo_materiales) || 0;
    const oPct = getOrderConsumablesPct(o);
    const oFund = o.fondo_consumibles !== undefined && o.fondo_consumibles !== null && o.fondo_consumibles !== ""
      ? Number(o.fondo_consumibles)
      : round2(oMat * (oPct / 100));
    return s + (Number(oFund) || 0);
  }, 0));
  const spent = round2((db && db.finanzas || []).filter((f) => {
    if (!f || f.tipo !== "egreso" || isNonOperatingMovement(f)) return false;
    const cat = normalizeText(f.categoria || "");
    return cat.includes("consumible") || cat.includes("insumo");
  }).reduce((s, f) => s + (Number(f.monto_usd) || 0), 0));
  const available = round2(accrued - spent);
  return { pct, totalDirectMaterials, accrued, spent, available };
}

function getActiveMaterialsSorted(invTypeFilter = "all") {
  return (db && Array.isArray(db.materiales) ? db.materiales : [])
    .filter((m) => {
      if (!m || m.activo === false) return false;
      if (invTypeFilter === "contable" && getMaterialInventoryType(m) !== "contable") return false;
      if (invTypeFilter === "consumible" && getMaterialInventoryType(m) !== "consumible") return false;
      return true;
    })
    .slice()
    .sort((a, b) => String(a.nombre || "").localeCompare(String(b.nombre || ""), "es", { sensitivity: "base" }));
}

function formatMaterialPickerLabel(m) {
  if (!m) return "";
  return `${m.codigo ? `[${m.codigo}] ` : ""}${m.nombre}`;
}

function filterMaterialsByCodeOrName(list, rawQuery) {
  const q = normalizeText(rawQuery);
  if (!q) return list;
  const tokens = q.split(/\s+/).filter(Boolean);
  return list.filter((m) => {
    const hay = normalizeText(`${m.codigo || ""} ${m.nombre || ""} ${m.presentacion_compra || ""} ${m.ubicacion || ""} ${m.proveedor || ""}`);
    return tokens.every((tk) => hay.includes(tk));
  });
}

function renderOrderModalBomRows() {
  const box = document.getElementById("ord-bom-rows");
  if (!box) return;
  if (!tempOrderBom.length) {
    box.innerHTML = `<div style="font-size:12px; color:var(--text-muted); text-align:center; padding:6px;">Sin materiales agregados todavía. Pulsa <strong>"+ Agregar Material"</strong> y busca por código o nombre.</div>`;
    return;
  }
  box.innerHTML = `
    <div class="mat-bom-head">
      <span>Material (busca por código o nombre)</span>
      <span>Cant.</span>
      <span>Merma</span>
      <span class="bom-subtotal-hide-sm" style="text-align:right;">Subtotal</span>
      <span></span>
    </div>
  ` + tempOrderBom.map((row, idx) => {
    const m = row.material_id ? getMaterialById(row.material_id) : null;
    const displayLabel = m ? formatMaterialPickerLabel(m) : (row.nombre || "");
    const sub = round2(((Number(row.cantidad) || 0) + (Number(row.merma) || 0)) * (Number(row.costo_unitario) || 0));
    return `
      <div class="mat-bom-row">
        <div class="client-picker-wrap mat-picker-wrap">
          <input
            id="bom-mat-input-${idx}"
            class="form-input"
            style="padding:6px 10px; font-size:12.5px;"
            autocomplete="off"
            placeholder="Escribe código o nombre del material..."
            value="${escapeHtml(displayLabel)}"
            onfocus="openBomMaterialPicker(${idx}, '')"
            oninput="openBomMaterialPicker(${idx}, this.value)"
          />
          <div id="bom-mat-dd-${idx}" class="client-picker-dropdown hidden"></div>
        </div>
        <input type="number" min="0" step="0.05" class="form-input mono" style="padding:6px 8px; font-size:12.5px;" value="${row.cantidad}" oninput="updateTempBomItem(${idx}, 'cantidad', this.value)" title="Cantidad" />
        <input type="number" min="0" step="0.05" class="form-input mono" style="padding:6px 8px; font-size:12.5px;" value="${row.merma || 0}" oninput="updateTempBomItem(${idx}, 'merma', this.value)" title="Merma" />
        <div id="bom-sub-${idx}" class="mono bom-subtotal-hide-sm" style="font-weight:800; font-size:12.5px; color:var(--text-brand); text-align:right;">${fmtUsd(sub)}</div>
        <button type="button" class="btn btn--danger btn--xs" style="padding:6px;" onclick="removeTempBomItem(${idx})"><i class="fas fa-trash"></i></button>
      </div>
    `;
  }).join("");
}

function openBomMaterialPicker(idx, queryText = "") {
  document.querySelectorAll(".mat-picker-wrap .client-picker-dropdown:not(.hidden)").forEach((el) => {
    if (el.id !== `bom-mat-dd-${idx}`) el.classList.add("hidden");
  });
  const dd = document.getElementById(`bom-mat-dd-${idx}`);
  if (!dd) return;
  const activeMats = getActiveMaterialsSorted("contable");
  const matches = filterMaterialsByCodeOrName(activeMats, queryText);
  if (!matches.length) {
    dd.innerHTML = `<div style="padding:12px; font-size:12px; color:var(--text-muted); text-align:center;">Sin materiales que coincidan con "${escapeHtml(queryText)}".</div>`;
  } else {
    dd.innerHTML = matches.map((m) => `
      <div class="client-picker-item" onclick="selectBomMaterialFromPicker(${idx}, '${escapeHtml(m.id_material)}')">
        <div style="min-width:0;">
          <strong>${escapeHtml(m.nombre)}</strong>
          <div style="font-size:11px; color:var(--text-muted);">
            ${m.codigo ? `<span class="mono" style="font-weight:700; color:var(--text-brand);">${escapeHtml(m.codigo)}</span> · ` : ""}Stock: <strong style="color:${Number(m.stock_actual) <= Number(m.stock_minimo) ? "#dc2626" : "#10b981"};">${m.stock_actual} ${escapeHtml(m.unidad)}</strong>
          </div>
        </div>
        <span class="mono" style="font-size:11.5px; font-weight:700; color:var(--text-accent); flex-shrink:0;">${fmtUsd(m.costo_unitario)}</span>
      </div>
    `).join("");
  }
  dd.classList.remove("hidden");
}

function selectBomMaterialFromPicker(idx, matId) {
  const row = tempOrderBom[idx];
  const m = getMaterialById(matId);
  if (!row || !m) return;
  row.material_id = m.id_material;
  row.nombre = m.nombre;
  row.unidad = m.unidad;
  row.costo_unitario = Number(m.costo_unitario) || 0;
  row.subtotal = round2(((Number(row.cantidad) || 0) + (Number(row.merma) || 0)) * row.costo_unitario);
  const inp = document.getElementById(`bom-mat-input-${idx}`);
  if (inp) inp.value = formatMaterialPickerLabel(m);
  const subEl = document.getElementById(`bom-sub-${idx}`);
  if (subEl) subEl.textContent = fmtUsd(row.subtotal);
  document.getElementById(`bom-mat-dd-${idx}`)?.classList.add("hidden");
  updateOrderModalMarginPreview();
}

function addBomRowToOrderModal() {
  const activeMats = getActiveMaterialsSorted("contable");
  if (!activeMats.length) { showToast("Agrega primero ítems en Materiales Directos.", "warn"); return; }
  tempOrderBom.push({
    material_id: "", nombre: "", unidad: "",
    cantidad: 1, merma: 0, costo_unitario: 0,
    subtotal: 0, descontado_qty: 0
  });
  const newIdx = tempOrderBom.length - 1;
  renderOrderModalBomRows();
  updateOrderModalMarginPreview();
  const inp = document.getElementById(`bom-mat-input-${newIdx}`);
  if (inp) {
    inp.focus();
    openBomMaterialPicker(newIdx, "");
  }
}

function updateTempBomItem(idx, field, val) {
  const row = tempOrderBom[idx];
  if (!row) return;
  if (field === "material_id") {
    selectBomMaterialFromPicker(idx, val);
    return;
  }
  row[field] = Math.max(0, Number(val) || 0);
  row.subtotal = round2(((Number(row.cantidad) || 0) + (Number(row.merma) || 0)) * (Number(row.costo_unitario) || 0));
  const subEl = document.getElementById(`bom-sub-${idx}`);
  if (subEl) subEl.textContent = fmtUsd(row.subtotal);
  updateOrderModalMarginPreview();
}

function removeTempBomItem(idx) {
  tempOrderBom.splice(idx, 1);
  renderOrderModalBomRows();
  updateOrderModalMarginPreview();
}

function setQuoteConsMode(mode) {
  const next = mode === "monto" ? "monto" : "pct";
  const inp = document.getElementById("ord-cons-mode");
  if (inp) inp.value = next;
  document.getElementById("qc-cons-mode-pct")?.classList.toggle("active", next === "pct");
  document.getElementById("qc-cons-mode-monto")?.classList.toggle("active", next === "monto");
  document.getElementById("qc-cons-pct-wrap")?.classList.toggle("hidden", next !== "pct");
  document.getElementById("qc-cons-monto-wrap")?.classList.toggle("hidden", next !== "monto");
  updateOrderQuoteCalculator(true);
}

function setQuoteGanMode(mode) {
  const next = mode === "monto" ? "monto" : "pct";
  const inp = document.getElementById("ord-ganancia-mode");
  if (inp) inp.value = next;
  document.getElementById("qc-gan-mode-pct")?.classList.toggle("active", next === "pct");
  document.getElementById("qc-gan-mode-monto")?.classList.toggle("active", next === "monto");
  const lbl = document.getElementById("qc-gan-label");
  const unit = document.getElementById("qc-gan-unit");
  const valInp = document.getElementById("ord-ganancia-valor");
  if (lbl) lbl.textContent = next === "monto" ? "Ganancia Fija ($ USD):" : "Porcentaje de Ganancia (%):";
  if (unit) unit.textContent = next === "monto" ? "USD netos" : "% sobre Costo Total";
  if (valInp) {
    valInp.step = next === "monto" ? "0.01" : "1";
    valInp.placeholder = next === "monto" ? "Ej: 15.00" : "Ej: 100";
  }
  updateOrderQuoteCalculator(true);
}

function updateOrderQuoteCalculator(syncToPrice = true) {
  const box = document.getElementById("ord-quote-calc-box");
  if (!box) {
    // Fallback para el modal compacto de Materiales Rápidos (openOrderMaterialsQuickModal)
    const el = document.getElementById("ord-margin-preview");
    if (!el) return;
    const precio = Number(document.getElementById("ord-precio")?.value || 0);
    const costoMat = round2(tempOrderBom.reduce((s, r) => s + (((Number(r.cantidad) || 0) + (Number(r.merma) || 0)) * (Number(r.costo_unitario) || 0)), 0));
    const pctEl = document.getElementById("ord-pct-consumibles");
    const consPct = pctEl ? Math.max(0, Math.min(100, round2(Number(pctEl.value) || 0))) : getGlobalConsumablesPct();
    const consRes = round2(costoMat * (consPct / 100));
    const util = round2(precio - costoMat - consRes);
    const pct = precio > 0 ? Math.round((util / precio) * 100) : 0;
    el.innerHTML = `Mat. Directos: <span style="color:#d97706;">${fmtUsd(costoMat)}</span> · % Insumos y Desgaste (${consPct}%): <span style="color:#0284c7;">−${fmtUsd(consRes)}</span> · Utilidad Neta: <span style="color:${util >= 0 ? "#10b981" : "#dc2626"};">${fmtUsd(util)} (${pct}%)</span>`;
    return;
  }

  // 1. Materiales Directos
  const matCost = round2(tempOrderBom.reduce((s, r) => s + (((Number(r.cantidad) || 0) + (Number(r.merma) || 0)) * (Number(r.costo_unitario) || 0)), 0));

  // 2. Insumos / Consumibles (% sobre Materiales Directos o $ Monto Fijo)
  const consMode = document.getElementById("ord-cons-mode")?.value === "monto" ? "monto" : "pct";
  const consPct = Math.max(0, Math.min(100, round2(Number(document.getElementById("ord-pct-consumibles")?.value) || 0)));
  const consFixed = Math.max(0, round2(Number(document.getElementById("ord-cons-monto-fijo")?.value) || 0));
  const consCost = consMode === "monto" ? consFixed : round2(matCost * (consPct / 100));
  const totalCost = round2(matCost + consCost);

  // 3. Margen de Ganancia (% sobre Costo Total o $ Monto Fijo)
  const ganMode = document.getElementById("ord-ganancia-mode")?.value === "monto" ? "monto" : "pct";
  const ganRawStr = String(document.getElementById("ord-ganancia-valor")?.value || "").trim();
  const ganVal = Math.max(0, round2(Number(ganRawStr) || 0));
  const ganUsd = ganMode === "monto" ? ganVal : round2(totalCost * (ganVal / 100));

  // 4. Resultado Automático (Precio Final)
  const calcPrice = round2(totalCost + ganUsd);
  const priceInput = document.getElementById("ord-precio");
  const hasCalcData = totalCost > 0 || ganUsd > 0;

  if (syncToPrice && priceInput && hasCalcData) {
    priceInput.value = calcPrice.toFixed(2);
  }

  const currentPrice = round2(Number(priceInput?.value || 0));
  const displayPrice = syncToPrice && hasCalcData ? calcPrice : currentPrice;
  const displayProfit = round2(displayPrice - totalCost);
  const marginOverSale = displayPrice > 0 ? Math.round((displayProfit / displayPrice) * 100) : 0;

  const setTxt = (id, txt) => { const n = document.getElementById(id); if (n) n.textContent = txt; };
  setTxt("qc-mat-subtotal", fmtUsd(matCost));
  setTxt("qc-cons-subtotal", `+${fmtUsd(consCost)}`);
  setTxt("qc-total-cost", fmtUsd(totalCost));
  setTxt("qc-gan-usd", `+${fmtUsd(ganUsd)}`);
  setTxt("qc-res-cost", fmtUsd(totalCost));
  setTxt("qc-res-cost-sub", `Mat. ${fmtUsd(matCost)} + Ins. ${fmtUsd(consCost)}`);
  const profEl = document.getElementById("qc-res-profit");
  if (profEl) {
    profEl.textContent = `${displayProfit >= 0 ? "+" : "-"}${fmtUsd(Math.abs(displayProfit))}`;
    profEl.style.color = displayProfit >= 0 ? "#059669" : "#dc2626";
  }
  setTxt("qc-res-margin-sub", `${marginOverSale}% sobre venta`);
  setTxt("qc-res-price", fmtUsd(displayPrice));
  setTxt("qc-res-price-bs", fmtBs(displayPrice));

  const syncEl = document.getElementById("qc-sync-status");
  if (syncEl) {
    if (hasCalcData && Math.abs(currentPrice - calcPrice) > 0.01) {
      syncEl.innerHTML = `<button type="button" class="btn btn--plum btn--xs" onclick="applyCalculatedPriceToOrder(${calcPrice.toFixed(2)})"><i class="fas fa-arrow-up"></i> Aplicar ${fmtUsd(calcPrice)} arriba</button>`;
    } else if (hasCalcData) {
      syncEl.innerHTML = `<span style="color:#059669;"><i class="fas fa-check-circle"></i> Precio de Venta actualizado arriba</span>`;
    } else {
      syncEl.innerHTML = `<span style="color:var(--text-muted);">Agrega materiales o ganancia para calcular</span>`;
    }
  }

  const estadoVal = document.getElementById("ord-estado")?.value || "cotizacion";
  const banner = document.getElementById("qc-stock-policy-banner");
  if (banner) {
    if (isOrderStockDeductibleState(estadoVal)) {
      banner.className = "quote-stock-banner quote-stock-banner--prod";
      banner.innerHTML = `<i class="fas fa-box-open"></i> <span><strong>En Producción:</strong> al guardar, estos Materiales Directos se descontarán automáticamente del inventario.</span>`;
    } else {
      banner.className = "quote-stock-banner quote-stock-banner--quote";
      banner.innerHTML = `<i class="fas fa-calculator"></i> <span><strong>Modo Cotización / Diseño:</strong> el inventario <strong>NO</strong> se descuenta todavía. Se descontará automáticamente al pasar la orden a <strong>3. En Producción</strong>.</span>`;
    }
  }
}

function applyCalculatedPriceToOrder(val) {
  const pEl = document.getElementById("ord-precio");
  if (pEl && Number(val) >= 0) {
    pEl.value = round2(val).toFixed(2);
    updateOrderQuoteCalculator(false);
    showToast(`Precio de Venta actualizado a ${fmtUsd(val)}.`, "ok");
  }
}

function updateOrderModalMarginPreview() {
  updateOrderQuoteCalculator(true);
}

async function handleTempOrderMediaUpload(input, type) {
  const files = Array.from(input.files || []);
  if (!files.length) return;
  showToast(`Cargando ${type === "video" ? "video" : "foto(s)"}...`, "ok");
  for (const f of files) {
    try {
      if (type === "video") {
        const b64 = await readVideoFileAsDataUrl(f);
        const ext = (f.name.split(".").pop() || "mp4").toLowerCase();
        const up = await uploadMediaSmart(b64, "referencia", "vid", ext);
        tempOrderVideosLinks.push({ tipo: "video", url: up.url, titulo: f.name });
      } else {
        const b64 = await compressImageFile(f);
        const up = await uploadMediaSmart(b64, "referencia", "ref", "jpg");
        tempOrderRefPhotos.push(up.url);
      }
    } catch (err) {
      showToast(err.message || "Error cargando archivo.", "error");
    }
  }
  input.value = "";
  renderTempOrderMediaPreview();
}

function addReferenceLinkPrompt() {
  Swal.fire({
    title: "Agregar Enlace de Referencia",
    input: "url",
    inputLabel: "Pega enlace de TikTok, Instagram Reel, Pinterest o Drive",
    inputPlaceholder: "https://www.tiktok.com/@...",
    showCancelButton: true,
    confirmButtonText: "Agregar",
    confirmButtonColor: "#92365e",
    cancelButtonText: "Cancelar"
  }).then((res) => {
    if (!res.isConfirmed || !res.value) return;
    const url = res.value.trim();
    const host = url.includes("tiktok") ? "TikTok" : url.includes("instagram") ? "Instagram" : url.includes("pinterest") ? "Pinterest" : "Enlace Ref.";
    tempOrderVideosLinks.push({ tipo: "link", url, titulo: host });
    renderTempOrderMediaPreview();
  });
}

function renderTempOrderMediaPreview() {
  const box = document.getElementById("ord-ref-media-list");
  if (!box) return;
  if (!tempOrderRefPhotos.length && !tempOrderVideosLinks.length) {
    box.innerHTML = `<span style="font-size:12px; color:var(--text-muted);">Sin fotos, videos ni enlaces de referencia adjuntos.</span>`;
    return;
  }
  const photosHtml = tempOrderRefPhotos.map((u, i) => `
    <div style="position:relative;">
      <img src="${escapeHtml(getCleanDriveImageUrl(u))}" class="order-thumb-mini" style="width:62px; height:62px;" onclick="openLightbox('${escapeHtml(getCleanDriveImageUrl(u))}', 'Referencia')" />
      <button type="button" onclick="tempOrderRefPhotos.splice(${i},1); renderTempOrderMediaPreview();" style="position:absolute; top:-6px; right:-6px; width:20px; height:20px; border-radius:50%; border:none; background:#dc2626; color:#fff; cursor:pointer;">×</button>
    </div>
  `).join("");

  const vidHtml = tempOrderVideosLinks.map((v, i) => `
    <div style="display:inline-flex; align-items:center; gap:6px; padding:6px 10px; border-radius:10px; background:var(--bg-card); border:1px solid var(--border-color); font-size:12px;">
      <i class="fas ${v.tipo === "video" ? "fa-video" : "fa-link"}" style="color:var(--text-accent);"></i>
      <a href="${escapeHtml(v.url)}" target="_blank" style="color:var(--text-brand); font-weight:700; text-decoration:none;">${escapeHtml(v.titulo || "Referencia")}</a>
      <button type="button" onclick="tempOrderVideosLinks.splice(${i},1); renderTempOrderMediaPreview();" style="border:none; background:none; color:#dc2626; font-weight:800; cursor:pointer;">×</button>
    </div>
  `).join("");
  box.innerHTML = photosHtml + vidHtml;
}

/**
 * Descuento automático inteligente por delta (v4.4):
 * - SOLO descuenta inventario cuando la orden está en Producción o posterior
 *   (produccion, revision, listo, entregado). En Cotización / En Cola / Anulado NO descuenta.
 * - Al pasar una cotización a Producción -> descuenta todo su BOM de golpe.
 * - Al editar materiales en Producción -> ajusta solo la diferencia (delta).
 * - Al devolver de Producción a Cotización/Cola o anular -> devuelve al stock solo lo descontado.
 */
function syncOrderStockAutomatically(order, prevBom = []) {
  const prevMap = {};
  (prevBom || []).forEach((m) => {
    const qty = round2(m.descontado_qty !== undefined && m.descontado_qty !== null
      ? Number(m.descontado_qty)
      : ((Number(m.cantidad) || 0) + (Number(m.merma) || 0)));
    if (qty > 0) prevMap[m.material_id] = round2((prevMap[m.material_id] || 0) + qty);
  });

  const shouldDeduct = isOrderStockDeductibleState(order && order.estado);
  const nextMap = {};
  (order.materiales_usados || []).forEach((m) => {
    const qty = shouldDeduct ? round2((Number(m.cantidad) || 0) + (Number(m.merma) || 0)) : 0;
    if (qty > 0) nextMap[m.material_id] = round2((nextMap[m.material_id] || 0) + qty);
    m.descontado_qty = qty;
  });

  let deductedCount = 0;
  let returnedCount = 0;
  const allMatIds = new Set([...Object.keys(prevMap), ...Object.keys(nextMap)]);
  allMatIds.forEach((mid) => {
    const delta = round2((nextMap[mid] || 0) - (prevMap[mid] || 0));
    if (Math.abs(delta) < 0.001) return;
    const mat = getMaterialById(mid);
    if (!mat) return;
    mat.stock_actual = Math.max(0, round2((Number(mat.stock_actual) || 0) - delta));
    mat.ultima_actualizacion = getTodayISO();
    if (delta > 0) deductedCount++;
    else returnedCount++;
    db.movimientos_materiales.unshift({
      id_mov_mat: "MM-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5).toUpperCase(),
      fecha_hora: getLocalDateTimeISO(),
      material_id: mat.id_material,
      material_nombre: mat.nombre,
      tipo: delta > 0 ? "consumo_orden" : "devolucion_orden",
      cantidad: -delta,
      unidad: mat.unidad,
      costo_unitario: Number(mat.costo_unitario) || 0,
      costo_total: round2(Math.abs(delta) * (Number(mat.costo_unitario) || 0)),
      orden_id: order.id_orden,
      codigo_orden: order.codigo_orden,
      motivo: delta > 0 ? `Consumo automático Orden #${order.codigo_orden} (Producción)` : `Devolución al inventario Orden #${order.codigo_orden}`,
      usuario_nombre: currentUser ? currentUser.nombre : "Sistema",
      stock_resultante: mat.stock_actual
    });
  });
  return { deductedCount, returnedCount, shouldDeduct };
}

function saveOrderFromModal(e, existingId, forceProduction = false) {
  if (e) e.preventDefault();
  const clienteNombre = (document.getElementById("ord-cliente")?.value || "").trim();
  if (!clienteNombre) { showToast("Ingresa el nombre del cliente.", "warn"); return; }
  const cc = document.getElementById("ord-phone-cc")?.value || "58";
  const rawTel = (document.getElementById("ord-telefono")?.value || "").trim();
  const telefono = rawTel ? formatDisplayPhone(normalizePhoneWithCode(rawTel, cc)) : "";
  const titulo = (document.getElementById("ord-titulo")?.value || "").trim() || (tempOrderItems.map((i) => i.nombre).filter(Boolean).join(" + ")) || "Pedido Personalizado";
  const categoria = document.getElementById("ord-categoria").value;
  const tematica = document.getElementById("ord-tematica")?.value || "";
  const respId = document.getElementById("ord-responsable").value;
  const respUser = getUserById(respId);
  const estado = forceProduction ? "produccion" : document.getElementById("ord-estado").value;
  const fechaToma = document.getElementById("ord-toma-fecha")?.value || getTodayISO();
  const fechaEntrega = document.getElementById("ord-entrega")?.value || getTodayISO();
  const horaEntrega = document.getElementById("ord-hora-entrega")?.value || "Por acordar";
  const prioridad = document.getElementById("ord-prioridad").value;
  const precio = round2(document.getElementById("ord-precio").value);
  const consMode = document.getElementById("ord-cons-mode")?.value === "monto" ? "monto" : "pct";
  const pctConsumiblesEl = document.getElementById("ord-pct-consumibles");
  const pctConsumibles = pctConsumiblesEl
    ? Math.max(0, Math.min(100, round2(Number(pctConsumiblesEl.value) || 0)))
    : getGlobalConsumablesPct();
  const consMontoFijo = Math.max(0, round2(Number(document.getElementById("ord-cons-monto-fijo")?.value) || 0));
  const ganMode = document.getElementById("ord-ganancia-mode")?.value === "monto" ? "monto" : "pct";
  const ganValor = Math.max(0, round2(Number(document.getElementById("ord-ganancia-valor")?.value) || 0));
  const descripcion = (document.getElementById("ord-descripcion")?.value || "").trim();
  const abonoInicial = existingId ? 0 : round2(document.getElementById("ord-abono-inicial")?.value || 0);

  let cli = db.clientes.find((c) => normalizeText(c.nombre) === normalizeText(clienteNombre));
  if (!cli) {
    cli = { id_cliente: "CLI-" + Date.now(), nombre: clienteNombre, telefono, direccion: "", fecha_registro: getTodayISO() };
    db.clientes.push(cli);
  } else if (telefono && !cli.telefono) {
    cli.telefono = telefono;
  }

  let order = existingId ? getOrderById(existingId) : null;
  const prevBom = order ? JSON.parse(JSON.stringify(order.materiales_usados || [])) : [];
  const validBom = tempOrderBom.filter((r) => r && r.material_id);

  const rawCodeInput = (document.getElementById("ord-codigo")?.value || "").trim().replace(/^#/, "");
  let resolvedCode = order ? order.codigo_orden : formatOrderCode(getNextSafeOrderCorrelativo());
  if (rawCodeInput) {
    resolvedCode = formatOrderCode(rawCodeInput);
    const dup = db.ordenes.find((o) => o.id_orden !== (order ? order.id_orden : "") && String(o.codigo_orden || "").toUpperCase() === resolvedCode.toUpperCase());
    if (dup) {
      showToast(`Ya existe la orden #${resolvedCode}. Elige otro número.`, "warn");
      return;
    }
  }
  if (/^\d+$/.test(resolvedCode)) {
    const codeNum = parseInt(resolvedCode, 10);
    if (codeNum >= (Number(db.config.correlativoOrden) || 1)) {
      db.config.correlativoOrden = codeNum + 1;
    }
  }

  if (order) {
    Object.assign(order, {
      codigo_orden: resolvedCode,
      cliente_id: cli.id_cliente, nombre_cliente: clienteNombre, telefono_cliente: telefono,
      titulo_trabajo: titulo, categoria, tematica: order.tematica || "", responsable_id: respId,
      responsable_nombre: respUser ? respUser.nombre : "", estado,
      fecha_toma_pedido: fechaToma, fecha_entrega: fechaEntrega, hora_entrega: horaEntrega,
      prioridad, precio_venta: precio, descripcion,
      consumibles_modo: consMode,
      porcentaje_consumibles: pctConsumibles,
      consumibles_monto_fijo: consMontoFijo,
      ganancia_modo: ganMode,
      ganancia_valor: ganValor,
      items: JSON.parse(JSON.stringify(tempOrderItems)),
      materiales_usados: JSON.parse(JSON.stringify(validBom)),
      fotos_referencia: [...tempOrderRefPhotos],
      videos_enlaces: JSON.parse(JSON.stringify(tempOrderVideosLinks)),
      ultima_actualizacion: getLocalDateTimeISO()
    });
  } else {
    order = {
      id_orden: "ORD-" + Date.now(),
      codigo_orden: resolvedCode,
      cliente_id: cli.id_cliente, nombre_cliente: clienteNombre, telefono_cliente: telefono,
      titulo_trabajo: titulo, categoria, tematica: "", descripcion,
      items: JSON.parse(JSON.stringify(tempOrderItems)),
      fecha_ingreso: fechaToma, fecha_toma_pedido: fechaToma, fecha_entrega: fechaEntrega, hora_entrega: horaEntrega,
      prioridad, estado, responsable_id: respId, responsable_nombre: respUser ? respUser.nombre : "",
      precio_venta: precio, monto_abonado: abonoInicial, saldo_pendiente: Math.max(0, round2(precio - abonoInicial)),
      costo_materiales: 0, consumibles_modo: consMode, porcentaje_consumibles: pctConsumibles, consumibles_monto_fijo: consMontoFijo, fondo_consumibles: 0, ganancia_modo: ganMode, ganancia_valor: ganValor, utilidad_estimada: 0, tiempo_real_min: 0, tiempo_real_seg: 0, inicio_activo_ts: null,
      materiales_usados: JSON.parse(JSON.stringify(validBom)),
      fotos_referencia: [...tempOrderRefPhotos],
      videos_enlaces: JSON.parse(JSON.stringify(tempOrderVideosLinks)),
      fotos_finales: [], comprobantes: [], tiempo_sesiones: [], notas: "", ultima_actualizacion: getLocalDateTimeISO()
    };
    db.ordenes.unshift(order);

    if (abonoInicial > 0) {
      const accId = document.getElementById("ord-abono-cuenta")?.value;
      const acc = getBankAccounts().find((a) => a.id === accId) || getBankAccounts()[0];
      const rateNow = getActiveWorkshopRate();
      db.finanzas.unshift({
        id_movimiento: "FIN-" + Date.now(), fecha_hora: getLocalDateTimeISO(), tipo: "ingreso",
        categoria: "Abono de Pedido", concepto: `Abono inicial Orden #${order.codigo_orden} — ${clienteNombre}`,
        orden_id: order.id_orden, codigo_orden: order.codigo_orden,
        monto_usd: abonoInicial, monto_bs: acc.moneda === "VES" ? round2(abonoInicial * rateNow) : 0,
        tasa_bcv: rateNow, metodo_pago: suggestMethodForBankAccount(acc.id),
        cuenta_id: acc.id, cuenta_nombre: acc.nombre, referencia: "Abono al crear orden", comprobante_foto: "", registrado_por: currentUser.nombre
      });
    }
    addBitacoraSystemEntry(order, "creacion", `Orden #${order.codigo_orden} creada (${getStateMeta(estado).label}) y asignada a ${order.responsable_nombre}.`);
  }

  setOrderQuoteMeta(order.id_orden, {
    cons_modo: consMode,
    cons_pct: pctConsumibles,
    cons_monto: consMontoFijo,
    gan_modo: ganMode,
    gan_valor: ganValor
  });
  const stockRes = syncOrderStockAutomatically(order, prevBom);
  recalcOrderFinancials(order);
  saveDatabase(true, existingId ? `Edición #${order.codigo_orden}` : `Nueva orden #${order.codigo_orden}`);
  closeModal();
  renderApp();
  const stockNote = validBom.length > 0
    ? (stockRes.shouldDeduct
      ? (stockRes.deductedCount > 0 ? " · Inventario descontado" : "")
      : " · Sin descontar inventario (modo cotización)")
    : "";
  showToast((existingId ? `Orden #${order.codigo_orden} actualizada` : `Orden #${order.codigo_orden} creada`) + stockNote + ".", "ok");
}

/* --- PEGADO MÁGICO & BAUHAUS-BOT (VOZ Y TEXTO) --- */
function parseOrderTextSmart(rawText) {
  const txt = String(rawText || "").trim();
  const out = { cliente: "", telefono: "", titulo: "", tematica: "", fecha_entrega: getTodayISO(), hora_entrega: "Por acordar", descripcion: txt, precio: 0, abono: 0, items: [] };

  // Teléfono
  const phoneMatch = txt.match(/(?:\+?\d{2,3}[\s-]?)?0?4\d{2}[\s-]?\d{7}/);
  if (phoneMatch) out.telefono = phoneMatch[0].trim();

  // Cliente ("para María", "soy Carlos", "cliente Ana")
  const cliMatch = txt.match(/(?:pedido\s+para|cliente|soy|de\s+parte\s+de)\s+([A-ZÁÉÍÓÚÑa-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑa-záéíóúñ]+)?)/i);
  if (cliMatch) out.cliente = cliMatch[1].replace(/\b(y|con|para|de|el|la)\b.*$/i, "").trim();

  // Abono y Precio ("abona 15$", "adelanto $15", "$35", "35$", "35 usd")
  const abonoMatch = txt.match(/(?:abona(?:do)?|abono|adelanto|pago\s+inicial)\s*(?:de)?\s*\$?\s*(\d+(?:[.,]\d+)?)\s*(?:\$|usd|dolares)?/i);
  if (abonoMatch) out.abono = round2(String(abonoMatch[1]).replace(",", "."));

  const cleanedForPrice = abonoMatch ? txt.replace(abonoMatch[0], " ") : txt;
  const priceMatch = cleanedForPrice.match(/(?:\$\s*(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s*(?:\$|usd|dolares))/i);
  if (priceMatch) out.precio = round2(String(priceMatch[1] || priceMatch[2]).replace(",", "."));

  // Fecha ("mañana", "hoy", dd/mm)
  const low = normalizeText(txt);
  if (low.includes("manana")) {
    out.fecha_entrega = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  } else if (low.includes("pasado")) {
    out.fecha_entrega = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
  }

  // Bloque horario ("3 pm", "10 am", "en la mañana", "en la tarde")
  const hrMatch = txt.match(/\b(\d{1,2})(?::(00|30))?\s*(am|pm|de la mañana|de la tarde)\b/i);
  if (hrMatch) {
    const h = parseInt(hrMatch[1], 10);
    const m = hrMatch[2] || "00";
    const ap = /pm|tarde/i.test(hrMatch[3]) ? "PM" : "AM";
    const candidate = `${h}:${m} ${ap}`;
    if (DELIVERY_TIME_BLOCKS.includes(candidate)) out.hora_entrega = candidate;
  } else if (low.includes("en la manana")) {
    out.hora_entrega = "Mañana (8:00 AM - 12:00 PM)";
  } else if (low.includes("tarde")) {
    out.hora_entrega = "Tarde (1:00 PM - 6:00 PM)";
  }

  // Temática detectada
  const foundTheme = getWorkThemes().find((t) => t.split("/").some((part) => low.includes(normalizeText(part).trim())));
  if (foundTheme) out.tematica = foundTheme;

  // Coincidencias con Catálogo de Trabajos
  (db.plantillas_productos || []).forEach((p) => {
    const keyWord = normalizeText(p.nombre).split(/\s+/)[0];
    if (keyWord.length >= 4 && low.includes(keyWord)) {
      const qtyRx = new RegExp(`(\\d+)\\s*(?:x\\s*)?${keyWord}`, "i");
      const qm = normalizeText(txt).match(qtyRx);
      const qty = qm ? Math.max(1, parseInt(qm[1], 10)) : 1;
      out.items.push({
        id: "IT-" + Date.now() + Math.random().toString(36).slice(2, 4),
        plantilla_id: p.id_plantilla, nombre: p.nombre, por_cantidad: Boolean(p.por_cantidad || qty > 1),
        cantidad: qty, precio_unit: Number(p.precio_sugerido) || 0, subtotal: round2(qty * (Number(p.precio_sugerido) || 0))
      });
    }
  });
  out.titulo = out.items.length ? out.items.map((i) => (i.cantidad > 1 ? `${i.cantidad}× ${i.nombre}` : i.nombre)).join(" + ") : txt.slice(0, 60);
  return out;
}

function applyMagicPasteToOrderModal() {
  const raw = document.getElementById("magic-paste-input")?.value || "";
  if (!raw.trim()) { showToast("Pega primero un mensaje para extraer datos.", "warn"); return; }
  const p = parseOrderTextSmart(raw);
  const set = (id, v) => { const el = document.getElementById(id); if (el && v) el.value = v; };
  set("ord-cliente", p.cliente);
  set("ord-telefono", p.telefono);
  set("ord-titulo", p.titulo);
  set("ord-tematica", p.tematica);
  set("ord-entrega", p.fecha_entrega);
  set("ord-hora-entrega", p.hora_entrega);
  set("ord-descripcion", p.descripcion);
  if (p.items.length) {
    tempOrderItems = p.items;
    syncOrderTitleAndPriceFromItems();
    renderOrderModalItemsRows();
  }
  if (p.precio > 0) set("ord-precio", p.precio);
  if (p.abono > 0) set("ord-abono-inicial", p.abono);
  updateOrderModalMarginPreview();
  showToast("✨ Datos extraídos del mensaje.", "ok");
}

function toggleBauhausBot(forceState) {
  const win = document.getElementById("bc-bot-window");
  if (!win) return;
  const open = typeof forceState === "boolean" ? forceState : win.classList.contains("hidden");
  win.classList.toggle("hidden", !open);
  if (open) document.getElementById("bc-bot-input")?.focus();
}

function toggleBotVoiceDictation() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const btn = document.getElementById("bc-bot-mic-btn");
  if (!SR) { showToast("Tu navegador no soporta dictado por voz. Usa Chrome/Edge o pega el texto.", "warn"); return; }
  if (isBotListening && voiceRecognizer) { voiceRecognizer.stop(); return; }
  voiceRecognizer = new SR();
  voiceRecognizer.lang = "es-VE";
  voiceRecognizer.interimResults = false;
  voiceRecognizer.onstart = () => { isBotListening = true; btn?.classList.add("mic-btn-listening"); showToast("🎙️ Escuchando... dicta el pedido", "ok"); };
  voiceRecognizer.onend = () => { isBotListening = false; btn?.classList.remove("mic-btn-listening"); };
  voiceRecognizer.onresult = (ev) => {
    const transcript = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : "";
    const inp = document.getElementById("bc-bot-input");
    if (inp) inp.value = transcript;
    processBauhausBotText();
  };
  voiceRecognizer.onerror = () => { isBotListening = false; btn?.classList.remove("mic-btn-listening"); showToast("No se pudo capturar el audio.", "warn"); };
  voiceRecognizer.start();
}

function processBauhausBotText() {
  const txt = (document.getElementById("bc-bot-input")?.value || "").trim();
  if (!txt) return;
  const parsed = parseOrderTextSmart(txt);
  const resBox = document.getElementById("bc-bot-result");
  window.__botLastParsed = parsed;
  if (resBox) {
    resBox.innerHTML = `
      <div style="background:var(--bg-subtle); border:1px solid var(--border-color); padding:10px; border-radius:12px;">
        <div style="font-weight:800; color:var(--text-brand); margin-bottom:4px;">✨ Pedido detectado:</div>
        <div><strong>Cliente:</strong> ${escapeHtml(parsed.cliente || "Por completar")} ${parsed.telefono ? `(${escapeHtml(parsed.telefono)})` : ""}</div>
        <div><strong>Trabajo:</strong> ${escapeHtml(parsed.titulo)}</div>
        <div><strong>Entrega:</strong> ${formatShortDate(parsed.fecha_entrega)} · ${escapeHtml(parsed.hora_entrega)}</div>
        <button type="button" class="btn btn--berry btn--xs" style="margin-top:8px; width:100%; justify-content:center;" onclick="toggleBauhausBot(false); openOrderModal(null, window.__botLastParsed);">
          <i class="fas fa-arrow-up-right-from-square"></i> Abrir en Nueva Orden Pre-llenada
        </button>
      </div>
    `;
  }
}

/* ============================================================================
   9. ACCIONES EN ÓRDENES: CRONÓMETRO EXACTO, MOVER/DEVOLVER, ENTREGAR, ANULAR
   ============================================================================ */
function toggleOrderTimer(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  if (o.inicio_activo_ts) {
    const elapsedSec = pauseOrderTimerSilently(o);
    if (elapsedSec >= 5) {
      if (!Array.isArray(o.tiempo_sesiones)) o.tiempo_sesiones = [];
      o.tiempo_sesiones.push({ usuario: currentUser.nombre, fecha: getLocalDateTimeISO(), segundos: elapsedSec, minutos: round2(elapsedSec / 60) });
      addBitacoraSystemEntry(o, "tiempo", `Cronómetro pausado (+${formatExactSeconds(elapsedSec)} · Total: ${formatTimerClock(o)}).`);
    }
    showToast(`⏱️ Pausado (+${formatExactSeconds(elapsedSec)} · Total: ${formatTimerClock(o)})`, "ok");
  } else {
    o.inicio_activo_ts = Date.now();
    if (o.estado === "cotizacion" || o.estado === "cola") {
      const prevBom = JSON.parse(JSON.stringify(o.materiales_usados || []));
      o.estado = "produccion";
      const sr = syncOrderStockAutomatically(o, prevBom);
      if (sr.deductedCount > 0) addBitacoraSystemEntry(o, "materiales", `Inventario descontado automáticamente (${sr.deductedCount} material/es) al iniciar Producción.`);
    }
    addBitacoraSystemEntry(o, "tiempo", `${currentUser.nombre} inició el trabajo (${formatTimerClock(o)}).`);
    showToast(`▶️ Cronómetro iniciado en #${o.codigo_orden}`, "ok");
  }
  o.ultima_actualizacion = getLocalDateTimeISO();
  saveDatabase(true, `Tiempo #${o.codigo_orden}`);
  renderApp();
}

function moveOrderStageStep(orderId, delta) {
  const o = getOrderById(orderId);
  if (!o || o.estado === "anulado") return;
  const flow = ORDER_STATES.filter((s) => s.key !== "anulado");
  const idx = flow.findIndex((s) => s.key === o.estado);
  const next = flow[Math.max(0, Math.min(flow.length - 1, idx + delta))];
  if (!next || next.key === o.estado) return;

  if (["revision", "listo", "entregado"].includes(next.key) && o.inicio_activo_ts) pauseOrderTimerSilently(o);
  const prevBom = JSON.parse(JSON.stringify(o.materiales_usados || []));
  o.estado = next.key;
  const sr = syncOrderStockAutomatically(o, prevBom);
  o.ultima_actualizacion = getLocalDateTimeISO();
  addBitacoraSystemEntry(o, "estado", `${delta < 0 ? "Devuelta" : "Avanzada"} a ${next.label}.${sr.deductedCount > 0 ? ` (${sr.deductedCount} material/es descontados del inventario)` : sr.returnedCount > 0 ? ` (${sr.returnedCount} material/es devueltos al inventario)` : ""}`);
  saveDatabase(true, `Estado #${o.codigo_orden}`);
  renderApp();
  const extra = sr.deductedCount > 0 ? " · 📦 Inventario descontado" : sr.returnedCount > 0 ? " · ↩️ Stock devuelto" : "";
  showToast(`Orden #${o.codigo_orden} → ${next.label}${extra}`, "ok");
}

function confirmDeliverOrder(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  const warnSaldo = o.saldo_pendiente > 0.01 ? `<p style="color:#dc2626; font-weight:700; margin-top:6px;">⚠️ Esta orden tiene un saldo pendiente de ${fmtUsd(o.saldo_pendiente)}.</p>` : "";
  Swal.fire({
    icon: "question",
    title: `¿Entregar Orden #${o.codigo_orden}?`,
    html: `<p>${escapeHtml(o.titulo_trabajo)} — <strong>${escapeHtml(o.nombre_cliente)}</strong></p>${warnSaldo}<p style="font-size:12px; color:#666; margin-top:6px;">Pasará al historial de <strong>6. Entregados</strong>.</p>`,
    showCancelButton: true,
    showDenyButton: o.saldo_pendiente > 0.01,
    confirmButtonText: "✅ Confirmar Entrega",
    denyButtonText: "💵 Cobrar Saldo Primero",
    confirmButtonColor: "#059669",
    denyButtonColor: "#542b5e",
    cancelButtonText: "Cancelar"
  }).then((res) => {
    if (res.isDenied) { openOrderPaymentModal(orderId); return; }
    if (!res.isConfirmed) return;
    if (o.inicio_activo_ts) pauseOrderTimerSilently(o);
    const prevBom = JSON.parse(JSON.stringify(o.materiales_usados || []));
    o.estado = "entregado";
    syncOrderStockAutomatically(o, prevBom);
    o.ultima_actualizacion = getLocalDateTimeISO();
    addBitacoraSystemEntry(o, "entrega", `Orden #${o.codigo_orden} entregada al cliente por ${currentUser.nombre}.`);
    saveDatabase(true, `Entrega #${o.codigo_orden}`);
    closeModal();
    renderApp();
    showToast(`✅ Orden #${o.codigo_orden} marcada como Entregada.`, "ok");
  });
}

function openCancelOrderModal(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  Swal.fire({
    icon: "warning",
    title: `Anular Pedido #${o.codigo_orden}`,
    html: `
      <div style="text-align:left; font-size:13px;">
        <p style="margin-bottom:8px;">El número <strong>#${escapeHtml(o.codigo_orden)}</strong> se conservará en el apartado <strong>🚫 Anulados</strong> para auditoría (no se reutiliza).</p>
        <label style="font-weight:700; display:block; margin-bottom:4px;">Motivo de anulación *:</label>
        <input id="sw-cancel-reason" class="swal2-input" placeholder="Ej: Cliente canceló / No aprobó presupuesto" style="margin:0 0 10px; width:100%;" />
        <label style="display:flex; align-items:center; gap:7px; font-weight:700; cursor:pointer;">
          <input type="checkbox" id="sw-cancel-return-mat" checked style="width:16px; height:16px;" /> Devolver al inventario los materiales no usados
        </label>
      </div>
    `,
    showCancelButton: true,
    confirmButtonText: "🚫 Confirmar Anulación",
    confirmButtonColor: "#dc2626",
    cancelButtonText: "Volver",
    preConfirm: () => {
      const r = document.getElementById("sw-cancel-reason")?.value.trim();
      if (!r) { Swal.showValidationMessage("Indica el motivo de la anulación"); return false; }
      return { reason: r, returnMat: Boolean(document.getElementById("sw-cancel-return-mat")?.checked) };
    }
  }).then((res) => {
    if (!res.isConfirmed || !res.value) return;
    if (o.inicio_activo_ts) pauseOrderTimerSilently(o);
    if (res.value.returnMat && (o.materiales_usados || []).length) {
      const prevBom = JSON.parse(JSON.stringify(o.materiales_usados));
      o.materiales_usados = [];
      syncOrderStockAutomatically(o, prevBom);
    }
    o.estado = "anulado";
    o.motivo_anulacion = res.value.reason;
    o.fecha_anulacion = getLocalDateTimeISO();
    o.anulado_por = currentUser.nombre;
    o.ultima_actualizacion = getLocalDateTimeISO();
    recalcOrderFinancials(o);
    addBitacoraSystemEntry(o, "anulacion", `Pedido ANULADO por ${currentUser.nombre}. Motivo: ${res.value.reason}`);
    saveDatabase(true, `Anular #${o.codigo_orden}`);
    closeModal();
    renderApp();
    showToast(`🚫 Orden #${o.codigo_orden} movida a Anulados (correlativo conservado).`, "warn");
  });
}

function openReassignOrderModal(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  const activeUsers = db.usuarios.filter((u) => u.activo !== false);
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--sm">
        <div class="modal-header"><h3><i class="fas fa-people-arrows"></i> Reasignar Orden #${escapeHtml(o.codigo_orden)}</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="reassign-form" class="modal-body" onsubmit="confirmReassignOrder(event, '${o.id_orden}')">
          <div class="form-field"><label>Nuevo Responsable *</label><select id="reas-user" class="form-select">${activeUsers.map((u) => `<option value="${u.id_usuario}" ${u.id_usuario === o.responsable_id ? "selected" : ""}>${escapeHtml(u.nombre)}</option>`).join("")}</select></div>
          <div class="form-field"><label>Estado</label><select id="reas-state" class="form-select">${ORDER_STATES.filter((s) => s.key !== "anulado").map((s) => `<option value="${s.key}" ${s.key === o.estado ? "selected" : ""}>${escapeHtml(s.label)}</option>`).join("")}</select></div>
          <div class="form-field"><label>Nota (opcional)</label><input id="reas-note" class="form-input" placeholder="Ej: Diseño aprobado, pasa a corte..." /></div>
        </form>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="submit" form="reassign-form" class="btn btn--berry">Confirmar</button></div>
      </div>
    </div>
  `);
}

function confirmReassignOrder(e, orderId) {
  e.preventDefault();
  const o = getOrderById(orderId);
  if (!o) return;
  const newUid = document.getElementById("reas-user").value;
  const newU = getUserById(newUid);
  if (o.inicio_activo_ts && o.responsable_id !== newUid) pauseOrderTimerSilently(o);
  const oldName = o.responsable_nombre || "Sin asignar";
  o.responsable_id = newUid;
  o.responsable_nombre = newU ? newU.nombre : "";
  const prevBom = JSON.parse(JSON.stringify(o.materiales_usados || []));
  o.estado = document.getElementById("reas-state").value;
  const sr = syncOrderStockAutomatically(o, prevBom);
  o.ultima_actualizacion = getLocalDateTimeISO();
  const note = document.getElementById("reas-note").value.trim();
  addBitacoraSystemEntry(o, "reasignacion", `Reasignada de ${oldName} → ${o.responsable_nombre}.${note ? ` ${note}` : ""}${sr.deductedCount > 0 ? ` (${sr.deductedCount} material/es descontados)` : ""}`);
  saveDatabase(true, `Reasignación #${o.codigo_orden}`);
  closeModal();
  renderApp();
  showToast(`Orden #${o.codigo_orden} asignada a ${o.responsable_nombre}.`, "ok");
}

function openOrderMaterialsQuickModal(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  tempOrderBom = JSON.parse(JSON.stringify(o.materiales_usados || []));
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--lg">
        <div class="modal-header"><h3><i class="fas fa-boxes-stacked"></i> Materiales Usados — Orden #${escapeHtml(o.codigo_orden)}</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <div class="modal-body">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <div><strong>${escapeHtml(o.titulo_trabajo)}</strong><div style="font-size:12px; color:var(--text-muted);">${isOrderStockDeductibleState(o.estado) ? "En Producción: cada cambio ajusta automáticamente el stock en Control de Inventario." : "Modo Cotización / Diseño: el stock se descontará automáticamente al pasar la orden a 3. En Producción."}</div></div>
            <button type="button" class="btn btn--plum btn--sm" onclick="addBomRowToOrderModal()"><i class="fas fa-plus"></i> Agregar Material</button>
          </div>
          <div id="ord-bom-rows"></div>
          <input type="hidden" id="ord-precio" value="${o.precio_venta}" />
          ${isManager(currentUser) ? `
            <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; padding-top:8px; border-top:1px dashed var(--border-color);">
              <label style="display:inline-flex; align-items:center; gap:7px; font-size:12px; font-weight:700; color:var(--text-secondary);">
                <i class="fas fa-bottle-droplet" style="color:#0284c7;"></i>
                <span>% Insumos y Desgaste (s/ Mat. Directos):</span>
                <input id="ord-pct-consumibles" type="number" min="0" max="100" step="0.5" class="form-input mono" style="width:76px; padding:4px 8px; font-size:12.5px; font-weight:800;" value="${getOrderConsumablesPct(o)}" oninput="updateOrderModalMarginPreview()" />
                <span>%</span>
              </label>
              <div id="ord-margin-preview" class="mono" style="text-align:right; font-weight:800; font-size:12.5px;"></div>
            </div>
          ` : ""}
        </div>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="button" class="btn btn--berry" onclick="saveQuickBomForOrder('${o.id_orden}')"><i class="fas fa-save"></i> Guardar y Descontar</button></div>
      </div>
    </div>
  `);
  renderOrderModalBomRows();
  updateOrderModalMarginPreview();
}

function saveQuickBomForOrder(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  const prevBom = JSON.parse(JSON.stringify(o.materiales_usados || []));
  o.materiales_usados = JSON.parse(JSON.stringify(tempOrderBom.filter((r) => r && r.material_id)));
  const pctEl = document.getElementById("ord-pct-consumibles");
  if (pctEl) {
    const nextPct = Math.max(0, Math.min(100, round2(Number(pctEl.value) || 0)));
    o.porcentaje_consumibles = nextPct;
    setOrderConsumablesPctMap(o.id_orden, nextPct);
  }
  const sr = syncOrderStockAutomatically(o, prevBom);
  recalcOrderFinancials(o);
  o.ultima_actualizacion = getLocalDateTimeISO();
  addBitacoraSystemEntry(o, "materiales", `${currentUser.nombre} actualizó materiales (${o.materiales_usados.length} ítems · ${fmtUsd(o.costo_materiales)}).`);
  saveDatabase(true, `Materiales #${o.codigo_orden}`);
  closeModal();
  renderApp();
  showToast(sr.shouldDeduct ? `Materiales de #${o.codigo_orden} guardados y descontados.` : `Materiales de #${o.codigo_orden} guardados (se descontarán al pasar a Producción).`, "ok");
}

function openOrderPhotosModal(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  const refs = o.fotos_referencia || [];
  const vids = o.videos_enlaces || [];
  const finals = o.fotos_finales || [];

  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box">
        <div class="modal-header"><h3><i class="fas fa-photo-film"></i> Galería Multimedia — Orden #${escapeHtml(o.codigo_orden)}</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <div class="modal-body">
          <div class="mat-bom-box">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <strong style="color:var(--text-brand);"><i class="fas fa-image"></i> 1. Referencias (Fotos, Videos y TikTok/IG)</strong>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <label class="btn btn--plum btn--xs" style="cursor:pointer;"><i class="fas fa-image"></i> Foto<input type="file" accept="image/*" multiple style="display:none;" onchange="uploadMediaDirectToOrder('${o.id_orden}', 'referencia', 'image', this)" /></label>
                <label class="btn btn--outline btn--xs" style="cursor:pointer;"><i class="fas fa-video"></i> Video<input type="file" accept="video/*" style="display:none;" onchange="uploadMediaDirectToOrder('${o.id_orden}', 'referencia', 'video', this)" /></label>
                <button type="button" class="btn btn--outline btn--xs" onclick="addLinkDirectToOrder('${o.id_orden}')"><i class="fas fa-link"></i> Enlace</button>
              </div>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px;">
              ${refs.map((u, idx) => `
                <div style="position:relative;">
                  <img src="${escapeHtml(getCleanDriveImageUrl(u))}" style="width:90px; height:90px; object-fit:cover; border-radius:11px; border:1.5px solid var(--border-color); cursor:pointer;" onclick="openLightbox('${escapeHtml(getCleanDriveImageUrl(u))}', 'Referencia #${escapeHtml(o.codigo_orden)}')" />
                  <button type="button" onclick="deleteMediaFromOrder('${o.id_orden}','referencia',${idx})" style="position:absolute; top:-6px; right:-6px; width:22px; height:22px; border-radius:50%; border:none; background:#dc2626; color:#fff; cursor:pointer;">×</button>
                </div>
              `).join("")}
              ${vids.map((v, idx) => v.tipo === "video" && v.url.startsWith("data:video") ? `
                <div style="position:relative;">
                  <video src="${escapeHtml(v.url)}" controls style="width:160px; height:96px; border-radius:11px; background:#000;"></video>
                  <button type="button" onclick="deleteMediaFromOrder('${o.id_orden}','video',${idx})" style="position:absolute; top:-6px; right:-6px; width:22px; height:22px; border-radius:50%; border:none; background:#dc2626; color:#fff; cursor:pointer;">×</button>
                </div>
              ` : `
                <div style="display:inline-flex; align-items:center; gap:7px; padding:8px 12px; border-radius:10px; background:var(--bg-card); border:1px solid var(--border-color);">
                  <i class="fas ${v.tipo === "video" ? "fa-video" : "fa-link"}" style="color:var(--text-accent);"></i>
                  <a href="${escapeHtml(v.url)}" target="_blank" style="color:var(--text-brand); font-weight:700; font-size:12.5px; text-decoration:none;">${escapeHtml(v.titulo || "Abrir referencia")}</a>
                  <button type="button" onclick="deleteMediaFromOrder('${o.id_orden}','video',${idx})" style="border:none; background:none; color:#dc2626; cursor:pointer;">×</button>
                </div>
              `).join("")}
              ${!refs.length && !vids.length ? `<span style="font-size:12px; color:var(--text-muted);">Sin referencias cargadas.</span>` : ""}
            </div>
          </div>

          <div class="mat-bom-box" style="border-color:rgba(5,150,105,0.35);">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <strong style="color:#10b981;"><i class="fas fa-camera"></i> 2. Fotos del Producto Final</strong>
              <label class="btn btn--success btn--xs" style="cursor:pointer;"><i class="fas fa-camera"></i> Subir Foto Final<input type="file" accept="image/*" multiple style="display:none;" onchange="uploadMediaDirectToOrder('${o.id_orden}', 'final', 'image', this)" /></label>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px;">
              ${finals.length === 0 ? `<span style="font-size:12px; color:var(--text-muted);">Sin foto final todavía.</span>` : finals.map((u, idx) => `
                <div style="position:relative;">
                  <img src="${escapeHtml(getCleanDriveImageUrl(u))}" style="width:90px; height:90px; object-fit:cover; border-radius:11px; border:2px solid #059669; cursor:pointer;" onclick="openLightbox('${escapeHtml(getCleanDriveImageUrl(u))}', 'Producto Final #${escapeHtml(o.codigo_orden)}')" />
                  <button type="button" onclick="deleteMediaFromOrder('${o.id_orden}','final',${idx})" style="position:absolute; top:-6px; right:-6px; width:22px; height:22px; border-radius:50%; border:none; background:#dc2626; color:#fff; cursor:pointer;">×</button>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
        <div class="modal-footer"><button type="button" class="btn btn--plum" onclick="closeModal()">Cerrar</button></div>
      </div>
    </div>
  `);
}

async function uploadMediaDirectToOrder(orderId, folder, mediaType, input) {
  const o = getOrderById(orderId);
  const files = Array.from(input.files || []);
  if (!o || !files.length) return;
  showToast("Subiendo archivo(s)...", "ok");
  for (const f of files) {
    try {
      if (mediaType === "video") {
        const b64 = await readVideoFileAsDataUrl(f);
        const up = await uploadMediaSmart(b64, "referencia", `${o.codigo_orden}_vid`, (f.name.split(".").pop() || "mp4").toLowerCase());
        if (!Array.isArray(o.videos_enlaces)) o.videos_enlaces = [];
        o.videos_enlaces.push({ tipo: "video", url: up.url, titulo: f.name });
      } else {
        const b64 = await compressImageFile(f);
        const up = await uploadMediaSmart(b64, folder, `${o.codigo_orden}_${folder}`, "jpg");
        if (folder === "final") { if (!Array.isArray(o.fotos_finales)) o.fotos_finales = []; o.fotos_finales.push(up.url); }
        else { if (!Array.isArray(o.fotos_referencia)) o.fotos_referencia = []; o.fotos_referencia.push(up.url); }
      }
    } catch (err) { showToast(err.message || "Error al subir.", "error"); }
  }
  saveDatabase(true, `Multimedia #${o.codigo_orden}`);
  openOrderPhotosModal(orderId);
  renderApp();
}

function addLinkDirectToOrder(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  Swal.fire({ title: "Enlace de Video / Referencia", input: "url", inputPlaceholder: "https://www.tiktok.com/...", showCancelButton: true, confirmButtonColor: "#92365e", confirmButtonText: "Guardar" }).then((r) => {
    if (!r.isConfirmed || !r.value) return;
    if (!Array.isArray(o.videos_enlaces)) o.videos_enlaces = [];
    const u = r.value.trim();
    o.videos_enlaces.push({ tipo: "link", url: u, titulo: u.includes("tiktok") ? "Video TikTok" : u.includes("instagram") ? "Reel Instagram" : "Enlace Ref." });
    saveDatabase(true, `Enlace #${o.codigo_orden}`);
    openOrderPhotosModal(orderId);
    renderApp();
  });
}

function deleteMediaFromOrder(orderId, kind, idx) {
  const o = getOrderById(orderId);
  if (!o) return;
  if (kind === "final") o.fotos_finales.splice(idx, 1);
  else if (kind === "video") o.videos_enlaces.splice(idx, 1);
  else o.fotos_referencia.splice(idx, 1);
  saveDatabase(true, `Eliminar multimedia #${o.codigo_orden}`);
  openOrderPhotosModal(orderId);
  renderApp();
}

function openLightbox(url, caption = "", galleryUrls = null, startIndex = 0) {
  const list = Array.isArray(galleryUrls) && galleryUrls.length
    ? galleryUrls.map((u) => getCleanDriveImageUrl(u)).filter(Boolean)
    : [getCleanDriveImageUrl(url)].filter(Boolean);
  if (!list.length) return;
  let idx = Math.max(0, Math.min(list.length - 1, Number(startIndex) || 0));
  if (list.length === 1) {
    Swal.fire({ imageUrl: list[0], imageAlt: caption, title: caption, confirmButtonText: "Cerrar", confirmButtonColor: "#542b5e", width: "auto" });
    return;
  }
  const renderSwalGallery = () => {
    Swal.fire({
      title: `${caption || "Comprobante"} (${idx + 1}/${list.length})`,
      html: `
        <div style="display:flex; flex-direction:column; align-items:center; gap:10px;">
          <img src="${escapeHtml(list[idx])}" alt="${escapeHtml(caption)}" style="max-width:100%; max-height:65vh; border-radius:10px; border:1px solid rgba(148,163,184,0.35);" />
          <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
            ${list.map((_, i) => `<button type="button" class="btn ${i === idx ? "btn--berry" : "btn--outline"} btn--xs" onclick="Swal.close(); openLightbox('', '${escapeHtml(caption).replace(/'/g, "\\'")}', ${JSON.stringify(list).replace(/"/g, "&quot;")}, ${i});">Foto ${i + 1}</button>`).join("")}
          </div>
        </div>
      `,
      confirmButtonText: "Cerrar",
      confirmButtonColor: "#542b5e",
      width: "min(760px, 94vw)"
    });
  };
  renderSwalGallery();
}

function openOrderDetailModal(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  const st = getStateMeta(o.estado);
  const showMoney = isManager(currentUser);
  const marginPct = o.precio_venta > 0 ? Math.round((o.utilidad_estimada / o.precio_venta) * 100) : 0;

  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--lg">
        <div class="modal-header">
          <h3><i class="fas fa-clipboard-check"></i> Orden #${escapeHtml(o.codigo_orden)} — ${escapeHtml(o.titulo_trabajo)}</h3>
          <button type="button" class="modal-close-btn" onclick="closeModal()">×</button>
        </div>
        <div class="modal-body">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
              <span class="badge ${st.badge}"><i class="fas ${st.icon}"></i> ${escapeHtml(st.label)}</span>
              <span class="badge badge--plum">${escapeHtml(o.categoria)}</span>
              <span class="badge badge--info"><i class="fas fa-stopwatch"></i> ${formatTimerClock(o)}</span>
            </div>
            ${o.estado !== "anulado" ? `
              <select class="form-select" style="width:auto; padding:6px 10px; font-size:12px;" onchange="changeOrderStateDirect('${o.id_orden}', this.value)">
                ${ORDER_STATES.filter((s) => s.key !== "anulado").map((s) => `<option value="${s.key}" ${s.key === o.estado ? "selected" : ""}>Fase: ${escapeHtml(s.label)}</option>`).join("")}
              </select>
            ` : ""}
          </div>

          ${o.estado === "anulado" ? `
            <div class="alert-banner alert-banner--warn" style="margin-bottom:0; border-color:#dc2626;">
              <div><strong style="color:#dc2626;">🚫 PEDIDO ANULADO:</strong> ${escapeHtml(o.motivo_anulacion || "")} <small>(Por ${escapeHtml(o.anulado_por || "—")} · ${escapeHtml(o.fecha_anulacion || "")})</small></div>
            </div>
          ` : ""}

          <div class="card" style="background:var(--bg-subtle); padding:14px;">
            <div class="form-grid">
              <div><small style="color:var(--text-muted);">Cliente</small><div style="font-weight:700;">${escapeHtml(o.nombre_cliente)} ${o.telefono_cliente ? `· ${escapeHtml(o.telefono_cliente)}` : ""}</div></div>
              <div><small style="color:var(--text-muted);">Fechas</small><div class="mono" style="font-size:12.5px;">Tomado: ${formatShortDate(o.fecha_toma_pedido)} · Entrega: <strong>${formatShortDate(o.fecha_entrega)} (${escapeHtml(o.hora_entrega || "Por acordar")})</strong></div></div>
              <div class="form-field--full"><small style="color:var(--text-muted);">Detalles</small><div style="font-size:13px;">${escapeHtml(o.descripcion || "Sin detalles adicionales.")}</div></div>
            </div>
          </div>

          ${(o.items || []).length > 0 ? `
            <div class="table-wrap"><table class="bc-table">
              <thead><tr><th>Trabajo / Ítem</th><th>Modalidad</th><th>Cant.</th>${showMoney ? `<th>P. Unit</th><th>Subtotal</th>` : ""}</tr></thead>
              <tbody>
                ${o.items.map((it) => `<tr><td><strong>${escapeHtml(it.nombre)}</strong></td><td>${it.por_cantidad ? "Por Cantidad" : "Unificado"}</td><td class="mono">${it.por_cantidad ? it.cantidad : 1}</td>${showMoney ? `<td class="mono">${fmtUsd(it.precio_unit)}</td><td class="mono" style="font-weight:700;">${fmtUsd(it.subtotal)}</td>` : ""}</tr>`).join("")}
              </tbody>
            </table></div>
          ` : ""}

          ${showMoney ? `
            <div class="kpi-grid kpi-grid--5" style="margin-bottom:0;">
              <div class="kpi-card" style="--kpi-accent:#542b5e; padding:11px;"><div><div class="kpi-label">Venta Total</div><div class="kpi-value" style="font-size:1.05rem;">${fmtUsd(o.precio_venta)}</div><div class="kpi-sub">${fmtBs(o.precio_venta)}</div></div></div>
              <div class="kpi-card" style="--kpi-accent:#d97706; padding:11px;"><div><div class="kpi-label">Mat. Directos</div><div class="kpi-value" style="font-size:1.05rem;">${fmtUsd(o.costo_materiales)}</div><div class="kpi-sub">${(o.materiales_usados || []).length} ítems</div></div></div>
              <div class="kpi-card" style="--kpi-accent:#0284c7; padding:11px;"><div><div class="kpi-label">Insumos y Desgaste (${o.consumibles_modo === "monto" ? "Fijo" : `${getOrderConsumablesPct(o)}%`})</div><div class="kpi-value" style="font-size:1.05rem; color:#0284c7;">−${fmtUsd(o.fondo_consumibles || 0)}</div><div class="kpi-sub">${o.consumibles_modo === "monto" ? "Monto fijo" : "s/ Mat. Directos"}</div></div></div>
              <div class="kpi-card" style="--kpi-accent:#059669; padding:11px;"><div><div class="kpi-label">Utilidad Neta (${marginPct}%)</div><div class="kpi-value" style="font-size:1.05rem; color:#10b981;">${fmtUsd(o.utilidad_estimada)}</div><div class="kpi-sub">Venta − Mat − Fondo</div></div></div>
              <div class="kpi-card" style="--kpi-accent:${o.saldo_pendiente > 0 ? "#dc2626" : "#059669"}; padding:11px;"><div><div class="kpi-label">Saldo Pendiente</div><div class="kpi-value" style="font-size:1.05rem;">${fmtUsd(o.saldo_pendiente)}</div><div class="kpi-sub">Abonado: ${fmtUsd(o.monto_abonado)}</div></div></div>
            </div>
          ` : ""}
        </div>

        <div class="modal-footer" style="justify-content:space-between;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn--outline btn--sm" onclick="openOrderPhotosModal('${o.id_orden}')"><i class="fas fa-photo-film"></i> Fotos/Videos</button>
            <button type="button" class="btn btn--outline btn--sm" onclick="openBitacoraModal('${o.id_orden}')"><i class="fas fa-comments"></i> Bitácora</button>
            ${showMoney ? `
              <button type="button" class="btn btn--outline btn--sm" onclick="openWhatsAppOrderModal('${o.id_orden}')"><i class="fab fa-whatsapp" style="color:#16a34a;"></i> WhatsApp</button>
              <button type="button" class="btn btn--outline btn--sm" onclick="printOrderBudgetPdf('${o.id_orden}')"><i class="fas fa-file-pdf" style="color:#dc2626;"></i> PDF</button>
              ${o.estado !== "anulado" ? `<button type="button" class="btn btn--warning btn--sm" onclick="openCancelOrderModal('${o.id_orden}')"><i class="fas fa-ban"></i> Anular</button>` : ""}
              <button type="button" class="btn btn--danger btn--sm" onclick="deleteOrderPermanently('${o.id_orden}')" title="Eliminar orden (respaldada en Papelera)"><i class="fas fa-trash"></i> Eliminar</button>
            ` : ""}
          </div>
          <div style="display:flex; gap:8px;">
            ${showMoney && o.estado !== "anulado" && o.saldo_pendiente > 0.01 ? `<button type="button" class="btn btn--success btn--sm" onclick="openOrderPaymentModal('${o.id_orden}')"><i class="fas fa-dollar-sign"></i> Cobrar</button>` : ""}
            <button type="button" class="btn btn--plum btn--sm" onclick="closeModal()">Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  `);
}

function deleteOrderPermanently(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  const hasMat = Array.isArray(o.materiales_usados) && o.materiales_usados.length > 0;
  Swal.fire({
    icon: "warning",
    title: `¿Eliminar Orden #${o.codigo_orden}?`,
    html: `
      <div style="text-align:left; font-size:13px;">
        <p style="margin-bottom:8px;">Se eliminará <strong>#${escapeHtml(o.codigo_orden)} — ${escapeHtml(o.titulo_trabajo)}</strong> (${escapeHtml(o.nombre_cliente)}). Quedará copia recuperable en la Papelera.</p>
        ${hasMat ? `<label style="display:flex; align-items:center; gap:7px; font-weight:700; cursor:pointer;"><input type="checkbox" id="sw-del-ord-retmat" checked style="width:16px; height:16px;" /> Devolver al inventario los materiales descontados</label>` : ""}
      </div>
    `,
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonText: "Cancelar",
    confirmButtonText: "Sí, eliminar orden"
  }).then((res) => {
    if (!res.isConfirmed) return;
    if (o.inicio_activo_ts) pauseOrderTimerSilently(o);
    if (hasMat && document.getElementById("sw-del-ord-retmat")?.checked) {
      const prevBom = JSON.parse(JSON.stringify(o.materiales_usados));
      o.materiales_usados = [];
      syncOrderStockAutomatically(o, prevBom);
    }
    archiveToRecycleBin("orden", o.id_orden, `#${o.codigo_orden} — ${o.titulo_trabajo} (${o.nombre_cliente})`, o, "Orden eliminada por Dirección/Admin");
    recordExplicitDelete("ordenes", o.id_orden);
    db.ordenes = db.ordenes.filter((x) => x.id_orden !== orderId);
    saveDatabase(true, `Eliminar orden #${o.codigo_orden}`, { immediate: true });
    closeModal();
    renderApp();
    showToast(`Orden #${o.codigo_orden} eliminada (respaldada en Papelera).`, "warn");
  });
}

function changeOrderStateDirect(orderId, newState) {
  const o = getOrderById(orderId);
  if (!o) return;
  if (["revision", "listo", "entregado"].includes(newState) && o.inicio_activo_ts) pauseOrderTimerSilently(o);
  const prevBom = JSON.parse(JSON.stringify(o.materiales_usados || []));
  o.estado = newState;
  const sr = syncOrderStockAutomatically(o, prevBom);
  o.ultima_actualizacion = getLocalDateTimeISO();
  addBitacoraSystemEntry(o, "estado", `Estado cambiado a ${getStateMeta(newState).label}.${sr.deductedCount > 0 ? ` (${sr.deductedCount} material/es descontados del inventario)` : sr.returnedCount > 0 ? ` (${sr.returnedCount} material/es devueltos al inventario)` : ""}`);
  saveDatabase(true, `Estado #${o.codigo_orden}`);
  openOrderDetailModal(orderId);
  renderApp();
  if (sr.deductedCount > 0) showToast(`📦 Inventario descontado automáticamente (${sr.deductedCount} material/es).`, "ok");
  else if (sr.returnedCount > 0) showToast(`↩️ Materiales devueltos al inventario (${sr.returnedCount} material/es).`, "ok");
}

/* ============================================================================
   10. CATÁLOGO DE TRABAJOS (POR CANTIDAD VS UNIFICADO + BORRAR DEMOS)
   ============================================================================ */
function renderCatalogWorksScreen() {
  const list = db.plantillas_productos.filter((p) => p.activo !== false);
  const hasDemoCatalog = list.some((p) => String(p.id_plantilla || "").includes("DEMO"));
  return `
    <div class="page-header">
      <div>
        <h1 class="page-title"><i class="fas fa-tags"></i> Catálogo de Trabajos y Productos</h1>
        <p class="page-subtitle">Define si cada trabajo es <strong>Por Cantidad</strong> (trípticos, etiquetas, cajas) o <strong>Unificado</strong> (topper, agenda, display) con sus materiales base</p>
      </div>
      <div class="page-actions">
        ${hasDemoCatalog ? `<button type="button" class="btn btn--outline btn--sm" onclick="clearDemoCatalogWorks()"><i class="fas fa-broom"></i> Quitar Ejemplos de Prueba</button>` : ""}
        <button type="button" class="btn btn--outline btn--sm" onclick="openCustomListsModal()"><i class="fas fa-sliders"></i> Categorías y Unidades</button>
        <button type="button" class="btn btn--berry" onclick="openProductTemplateModal()"><i class="fas fa-plus-circle"></i> Nuevo Trabajo</button>
      </div>
    </div>

    ${list.length === 0
      ? `<div class="card" style="text-align:center; padding:40px 20px; color:var(--text-muted);">Tu catálogo está vacío. Pulsa <strong>"+ Nuevo Trabajo"</strong> para agregar los productos reales de Bauhaus Craft.</div>`
      : `<div class="orders-grid">
          ${list.map((p) => {
            const bomCost = round2((p.materiales_base || []).reduce((s, b) => {
              const m = getMaterialById(b.material_id);
              return s + (m ? (Number(b.cantidad) || 0) * (Number(m.costo_unitario) || 0) : 0);
            }, 0));
            return `
              <div class="order-card">
                <div class="order-card-top">
                  <span class="badge badge--plum">${escapeHtml(p.categoria)}</span>
                  <span class="badge ${p.por_cantidad ? "badge--info" : "badge--berry"}">${p.por_cantidad ? `Por Cantidad (${escapeHtml(p.unidad_etiqueta || "und")})` : "Trabajo Unificado"}</span>
                </div>
                <h3 class="order-card-title">${escapeHtml(p.nombre)}</h3>
                <p style="font-size:12.5px; color:var(--text-secondary);">${escapeHtml(p.descripcion_base || "")}</p>
                <div class="order-metrics-strip">
                  <div class="order-metric-cell"><small>Precio Base</small><strong>${fmtUsd(p.precio_sugerido)}</strong></div>
                  <div class="order-metric-cell"><small>Materiales</small><strong style="color:#d97706;">${fmtUsd(bomCost)}</strong></div>
                  <div class="order-metric-cell"><small>Margen</small><strong style="color:#10b981;">${fmtUsd(round2(p.precio_sugerido - bomCost))}</strong></div>
                </div>
                <div class="order-card-actions">
                  <button type="button" class="btn btn--outline btn--xs" onclick="openProductTemplateModal('${p.id_plantilla}')"><i class="fas fa-pen"></i> Editar</button>
                  <button type="button" class="btn btn--danger btn--xs" onclick="deleteProductTemplate('${p.id_plantilla}')"><i class="fas fa-trash"></i> Quitar</button>
                </div>
              </div>
            `;
          }).join("")}
         </div>`}
  `;
}

function clearDemoCatalogWorks() {
  db.plantillas_productos.forEach((p) => {
    if (String(p.id_plantilla || "").includes("DEMO")) recordExplicitDelete("plantillas_productos", p.id_plantilla);
  });
  db.plantillas_productos = db.plantillas_productos.filter((p) => !String(p.id_plantilla || "").includes("DEMO"));
  saveDatabase(true, "Limpiar trabajos demo del catálogo", { immediate: true });
  renderApp();
  showToast("Ejemplos de prueba retirados del catálogo.", "ok");
}

function openProductTemplateModal(tplId = null) {
  const tpl = tplId ? db.plantillas_productos.find((p) => p.id_plantilla === tplId) : null;
  tempTemplateBom = tpl ? JSON.parse(JSON.stringify(tpl.materiales_base || [])) : [];
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--lg">
        <div class="modal-header"><h3><i class="fas fa-tags"></i> ${tpl ? "Editar Trabajo del Catálogo" : "Nuevo Trabajo en Catálogo"}</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="tpl-prod-form" class="modal-body" onsubmit="saveProductTemplateModal(event, '${tpl ? tpl.id_plantilla : ""}')">
          <div class="form-grid">
            <div class="form-field"><label>Nombre del Trabajo *</label><input id="tp-nombre" class="form-input" required value="${escapeHtml(tpl ? tpl.nombre : "")}" placeholder="Ej: Tríptico / Display MDF / Topper 3D" /></div>
            <div class="form-field"><label>Categoría</label><select id="tp-cat" class="form-select">${getWorkCategories().map((c) => `<option value="${escapeHtml(c)}" ${(tpl && tpl.categoria === c) ? "selected" : ""}>${escapeHtml(c)}</option>`).join("")}</select></div>
            <div class="form-field">
              <label>¿Cómo se cobra / contabiliza?</label>
              <select id="tp-por-cant" class="form-select">
                <option value="false" ${(!tpl || !tpl.por_cantidad) ? "selected" : ""}>Trabajo Unificado (ej. 1 Topper, 1 Agenda)</option>
                <option value="true" ${(tpl && tpl.por_cantidad) ? "selected" : ""}>Por Cantidad (ej. Trípticos, Etiquetas, Cajas)</option>
              </select>
            </div>
            <div class="form-field"><label>Nombre de Unidad (si es por cantidad)</label><input id="tp-unid-lbl" class="form-input" value="${escapeHtml(tpl ? (tpl.unidad_etiqueta || "unidad") : "unidad")}" placeholder="Ej: tríptico / caja / etiqueta" /></div>
            <div class="form-field"><label>Precio Sugerido ($ USD)</label><input id="tp-precio" type="number" min="0" step="0.01" class="form-input mono" value="${tpl ? tpl.precio_sugerido : 10}" /></div>
            <div class="form-field"><label>Medidas Referenciales</label><input id="tp-medidas" class="form-input" value="${escapeHtml(tpl ? (tpl.medidas_default || "") : "")}" placeholder="Ej: 15 × 21 cm" /></div>
            <div class="form-field form-field--full"><label>Descripción Base</label><textarea id="tp-desc" class="form-textarea">${escapeHtml(tpl ? (tpl.descripcion_base || "") : "")}</textarea></div>
          </div>
          <div class="mat-bom-box">
            <div style="display:flex; justify-content:space-between; align-items:center;"><strong style="color:var(--text-brand);">Materiales Base (opcional)</strong><button type="button" class="btn btn--plum btn--xs" onclick="addTemplateBomRow()"><i class="fas fa-plus"></i> Agregar Insumo</button></div>
            <div id="tpl-bom-rows"></div>
          </div>
        </form>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="submit" form="tpl-prod-form" class="btn btn--berry"><i class="fas fa-save"></i> Guardar Trabajo</button></div>
      </div>
    </div>
  `);
  renderTemplateBomRows();
}

function renderTemplateBomRows() {
  const box = document.getElementById("tpl-bom-rows");
  if (!box) return;
  box.innerHTML = !tempTemplateBom.length ? `<div style="font-size:12px; color:var(--text-muted);">Sin insumos base.</div>` : tempTemplateBom.map((r, i) => {
    const m = r.material_id ? getMaterialById(r.material_id) : null;
    const label = m ? formatMaterialPickerLabel(m) : "";
    return `
      <div style="display:grid; grid-template-columns:1fr 100px 34px; gap:8px; margin-top:6px;">
        <div class="client-picker-wrap mat-picker-wrap">
          <input id="tpl-mat-input-${i}" class="form-input" style="padding:6px 10px; font-size:12.5px;" autocomplete="off" placeholder="Escribe código o nombre del insumo..." value="${escapeHtml(label)}" onfocus="openTemplateMaterialPicker(${i}, '')" oninput="openTemplateMaterialPicker(${i}, this.value)" />
          <div id="tpl-mat-dd-${i}" class="client-picker-dropdown hidden"></div>
        </div>
        <input type="number" min="0.05" step="0.05" class="form-input mono" style="padding:6px 8px;" value="${r.cantidad}" oninput="tempTemplateBom[${i}].cantidad=Number(this.value)||0;" />
        <button type="button" class="btn btn--danger btn--xs" onclick="tempTemplateBom.splice(${i},1); renderTemplateBomRows();"><i class="fas fa-trash"></i></button>
      </div>
    `;
  }).join("");
}

function openTemplateMaterialPicker(idx, queryText = "") {
  document.querySelectorAll(".mat-picker-wrap .client-picker-dropdown:not(.hidden)").forEach((el) => {
    if (el.id !== `tpl-mat-dd-${idx}`) el.classList.add("hidden");
  });
  const dd = document.getElementById(`tpl-mat-dd-${idx}`);
  if (!dd) return;
  const matches = filterMaterialsByCodeOrName(getActiveMaterialsSorted("contable"), queryText);
  dd.innerHTML = !matches.length
    ? `<div style="padding:10px; font-size:12px; color:var(--text-muted); text-align:center;">Sin coincidencias.</div>`
    : matches.map((m) => `
      <div class="client-picker-item" onclick="selectTemplateMaterialFromPicker(${idx}, '${escapeHtml(m.id_material)}')">
        <div><strong>${escapeHtml(m.nombre)}</strong><div style="font-size:11px; color:var(--text-muted);">${m.codigo ? `<span class="mono">${escapeHtml(m.codigo)}</span> · ` : ""}${escapeHtml(m.unidad)}</div></div>
        <span class="mono" style="font-size:11.5px; color:var(--text-brand);">${fmtUsd(m.costo_unitario)}</span>
      </div>
    `).join("");
  dd.classList.remove("hidden");
}

function selectTemplateMaterialFromPicker(idx, matId) {
  const m = getMaterialById(matId);
  if (!m || !tempTemplateBom[idx]) return;
  tempTemplateBom[idx].material_id = m.id_material;
  const inp = document.getElementById(`tpl-mat-input-${idx}`);
  if (inp) inp.value = formatMaterialPickerLabel(m);
  document.getElementById(`tpl-mat-dd-${idx}`)?.classList.add("hidden");
}

function addTemplateBomRow() {
  const mats = getActiveMaterialsSorted("contable");
  if (!mats.length) { showToast("Agrega primero ítems en Materiales Directos.", "warn"); return; }
  tempTemplateBom.push({ material_id: "", cantidad: 1 });
  const newIdx = tempTemplateBom.length - 1;
  renderTemplateBomRows();
  const inp = document.getElementById(`tpl-mat-input-${newIdx}`);
  if (inp) { inp.focus(); openTemplateMaterialPicker(newIdx, ""); }
}

function saveProductTemplateModal(e, tplId) {
  e.preventDefault();
  const obj = {
    nombre: document.getElementById("tp-nombre").value.trim(),
    categoria: document.getElementById("tp-cat").value,
    por_cantidad: document.getElementById("tp-por-cant").value === "true",
    unidad_etiqueta: document.getElementById("tp-unid-lbl").value.trim() || "unidad",
    precio_sugerido: round2(document.getElementById("tp-precio").value),
    medidas_default: document.getElementById("tp-medidas").value.trim(),
    descripcion_base: document.getElementById("tp-desc").value.trim(),
    materiales_base: JSON.parse(JSON.stringify(tempTemplateBom.filter((r) => r && r.material_id))),
    activo: true
  };
  if (tplId) {
    const ex = db.plantillas_productos.find((p) => p.id_plantilla === tplId);
    if (ex) Object.assign(ex, obj);
  } else {
    db.plantillas_productos.unshift({ id_plantilla: "TPL-" + Date.now(), ...obj });
  }
  saveDatabase(true, `Catálogo ${obj.nombre}`);
  closeModal();
  renderApp();
  showToast(`"${obj.nombre}" guardado en el Catálogo.`, "ok");
}

function deleteProductTemplate(tplId) {
  const p = db.plantillas_productos.find((x) => x.id_plantilla === tplId);
  if (!p) return;
  archiveToRecycleBin("trabajo_catalogo", p.id_plantilla, p.nombre, p);
  recordExplicitDelete("plantillas_productos", p.id_plantilla);
  db.plantillas_productos = db.plantillas_productos.filter((x) => x.id_plantilla !== tplId);
  saveDatabase(true, `Eliminar trabajo ${p.nombre}`);
  renderApp();
  showToast("Trabajo retirado del catálogo (respaldado en Papelera).", "warn");
}

/* ============================================================================
   11. CONTROL DE INVENTARIO + LISTA DE COMPRAS + KARDEX + CONFIGURADOR LISTAS
   ============================================================================ */
function getFilteredSortedMaterials() {
  const effectiveTab = materialsSubTab === "catalogo" ? "contable" : materialsSubTab;
  let list = [];
  if (effectiveTab === "contable") {
    list = getActiveMaterialsSorted("contable");
  } else if (effectiveTab === "consumibles") {
    list = getActiveMaterialsSorted("consumible");
    if (consumablesCatFilter !== "todas") {
      list = list.filter((m) => getConsumableSubcategory(m) === consumablesCatFilter);
    }
  } else if (effectiveTab === "alertas") {
    list = getActiveMaterialsSorted("all").filter((m) => Number(m.stock_actual) <= Number(m.stock_minimo));
  } else {
    list = getActiveMaterialsSorted("all");
  }
  const combinedQuery = (materialsSearchQuery || globalSearchQuery || "").trim();
  if (combinedQuery) {
    list = filterMaterialsByCodeOrName(list, combinedQuery);
  }
  return list;
}

function renderMaterialsTableRowsHtml(filteredMats) {
  const effectiveTab = materialsSubTab === "catalogo" ? "contable" : materialsSubTab;
  const isConsumableView = effectiveTab === "consumibles";
  const isAlertsView = effectiveTab === "alertas";
  const showMoneyCols = isManager(currentUser) && !isConsumableView;
  const colSpan = showMoneyCols ? 7 : 5;
  if (!filteredMats.length) {
    const qTxt = (materialsSearchQuery || globalSearchQuery || "").trim();
    const emptyMsg = qTxt
      ? `No se encontraron productos para "<strong>${escapeHtml(qTxt)}</strong>".`
      : isConsumableView
        ? `Aún no has cargado Insumos y Consumibles (silicón, tintas, pega, pinturas). Pulsa <strong>"+ Nuevo Insumo"</strong> para empezar.`
        : isAlertsView
          ? `¡Excelente! No tienes productos por debajo del stock mínimo.`
          : `Tu inventario de Materiales Directos está vacío. Pulsa <strong>"+ Nuevo Material"</strong> para agregar tus materiales.`;
    return `<tr><td colspan="${colSpan}" style="text-align:center; padding:28px; color:var(--text-muted);">${emptyMsg}</td></tr>`;
  }
  return filteredMats.map((m) => {
    const isLow = Number(m.stock_actual) <= Number(m.stock_minimo);
    const invType = getMaterialInventoryType(m);
    const subCat = invType === "consumible" ? getConsumableSubcategory(m) : "";
    const isToolWear = subCat === "Desgaste de herramientas/Equipos";
    const typePill = isAlertsView
      ? `<span class="badge ${invType === "consumible" ? (isToolWear ? "badge--warn" : "badge--info") : "badge--plum"}" style="margin-left:6px; font-size:10px;">${invType === "consumible" ? escapeHtml(subCat) : "Material Directo"}</span>`
      : isConsumableView
        ? `<span class="badge ${isToolWear ? "badge--warn" : "badge--info"}" style="margin-left:6px; font-size:10px;"><i class="fas ${isToolWear ? "fa-screwdriver-wrench" : "fa-bottle-droplet"}"></i> ${escapeHtml(subCat)}</span>`
        : "";
    return `
      <tr>
        <td>
          <strong>${escapeHtml(m.nombre)}</strong>${typePill}
          <div style="font-size:11px; color:var(--text-muted);">${m.codigo ? `<span class="mono" style="font-weight:700; color:var(--text-brand);">${escapeHtml(m.codigo)}</span>` : ""} ${m.presentacion_compra ? `${m.codigo ? "· " : ""}${escapeHtml(m.presentacion_compra)}` : ""}${isConsumableView && Number(m.costo_unitario) > 0 ? ` · Ref: ${fmtUsd(m.costo_unitario)}` : ""}</div>
        </td>
        <td class="mono" style="font-weight:800; color:${isLow ? "#dc2626" : "#10b981"};">${m.stock_actual} ${escapeHtml(m.unidad)}</td>
        <td class="mono" style="color:var(--text-muted);">${m.stock_minimo}</td>
        ${showMoneyCols ? `<td class="mono">${fmtUsd(m.costo_unitario)}</td><td class="mono">${fmtUsd(round2(m.stock_actual * m.costo_unitario))}</td>` : ""}
        <td style="font-size:12px;">${escapeHtml(m.ubicacion || "—")}</td>
        <td>
          <div style="display:flex; gap:5px; flex-wrap:nowrap;">
            <button type="button" class="btn btn--berry btn--xs" onclick="openMaterialExitModal('${m.id_material}')" title="Salida Manual / Descontar sin orden"><i class="fas fa-minus"></i></button>
            <button type="button" class="btn btn--warning btn--xs" onclick="addMaterialToShoppingList('${m.id_material}')" title="Agregar a Lista de Compras"><i class="fas fa-cart-plus"></i></button>
            ${isManager(currentUser) ? `
              <button type="button" class="btn btn--success btn--xs" onclick="openMaterialRestockModal('${m.id_material}')" title="Entrada / Compra"><i class="fas fa-plus"></i></button>
              <button type="button" class="btn btn--outline btn--xs" onclick="openMaterialModal('${m.id_material}')" title="Editar"><i class="fas fa-pen"></i></button>
            ` : ""}
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function handleMaterialsSearchInput(val) {
  materialsSearchQuery = String(val || "");
  const clearBtn = document.getElementById("materials-search-clear");
  if (clearBtn) clearBtn.classList.toggle("hidden", !materialsSearchQuery.trim());
  const tbody = document.getElementById("materials-table-tbody");
  if (tbody) tbody.innerHTML = renderMaterialsTableRowsHtml(getFilteredSortedMaterials());
}

function clearMaterialsSearch() {
  materialsSearchQuery = "";
  const inp = document.getElementById("materials-search-input");
  if (inp) { inp.value = ""; inp.focus(); }
  handleMaterialsSearchInput("");
}

function openConsumablesReservePercentModal() {
  const stats = getConsumablesReserveStats();
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--sm">
        <div class="modal-header">
          <h3><i class="fas fa-bottle-droplet"></i> % Insumos y Desgaste — Fondo de Reposición</h3>
          <button type="button" class="modal-close-btn" onclick="closeModal()">×</button>
        </div>
        <form id="cons-pct-form" class="modal-body" onsubmit="saveConsumablesReservePercentModal(event)">
          <div style="font-size:12.5px; color:var(--text-secondary); line-height:1.5; background:var(--bg-subtle); padding:11px 13px; border-radius:11px;">
            <div><strong>Base de cálculo:</strong> Se aplica únicamente sobre los <strong>Materiales Directos</strong> usados en cada orden (cartulinas, papel, vinil, MDF) y cubre tanto <strong>Insumos consumibles</strong> como <strong>Desgaste de herramientas/Equipos</strong>.</div>
            <div style="margin-top:5px;"><strong>Utilidad Neta de Orden:</strong> <code style="font-weight:800;">Venta − Mat. Directos − Insumos y Desgaste</code></div>
            <div style="margin-top:5px; font-size:11.5px; color:var(--text-muted);">También puedes ajustar <strong>% Insumos y Desgaste</strong> (o poner monto fijo $) dentro de cada orden al cotizar.</div>
          </div>
          <div class="form-field">
            <label>% Insumos y Desgaste por defecto (sobre Materiales Directos) *</label>
            <input id="cfg-cons-pct-input" type="number" min="0" max="100" step="0.5" required class="form-input mono" style="font-size:1.15rem; font-weight:800;" value="${stats.pct}" />
          </div>
          <label style="display:flex; align-items:flex-start; gap:8px; font-size:12.5px; cursor:pointer; padding:9px 11px; border-radius:10px; background:var(--bg-subtle);">
            <input type="checkbox" id="cfg-cons-apply-existing" style="width:16px; height:16px; margin-top:2px;" />
            <span><strong>Aplicar también a todas las órdenes ya registradas</strong><br/><small style="color:var(--text-muted);">Si lo dejas desmarcado, solo cambia el porcentaje por defecto para nuevas órdenes (conservando el % personalizado de órdenes anteriores).</small></span>
          </label>
        </form>
        <div class="modal-footer">
          <button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button>
          <button type="submit" form="cons-pct-form" class="btn btn--berry"><i class="fas fa-save"></i> Guardar %</button>
        </div>
      </div>
    </div>
  `);
}

function saveConsumablesReservePercentModal(e) {
  e.preventDefault();
  const val = Math.max(0, Math.min(100, round2(Number(document.getElementById("cfg-cons-pct-input")?.value) || 0)));
  const applyAll = Boolean(document.getElementById("cfg-cons-apply-existing")?.checked);
  db.config.porcentaje_consumibles = val;
  if (applyAll) {
    (db.ordenes || []).forEach((o) => {
      o.porcentaje_consumibles = val;
      setOrderConsumablesPctMap(o.id_orden, val);
      recalcOrderFinancials(o);
    });
  } else {
    (db.ordenes || []).forEach((o) => recalcOrderFinancials(o));
  }
  saveDatabase(true, `Porcentaje fondo consumibles -> ${val}%`);
  closeModal();
  renderApp();
  showToast(`Fondo de consumibles configurado en ${val}% sobre Materiales Directos${applyAll ? " (aplicado a todas las órdenes)" : ""}.`, "ok");
}

function renderMaterialsScreen() {
  if (materialsSubTab === "catalogo") materialsSubTab = "contable";
  const contableMats = getActiveMaterialsSorted("contable");
  const consumableMats = getActiveMaterialsSorted("consumible");
  const lowList = getActiveMaterialsSorted("all").filter((m) => Number(m.stock_actual) <= Number(m.stock_minimo));
  const shopPending = (db.lista_compras || []).filter((c) => !c.comprado);
  const contableCapitalUsd = round2(contableMats.reduce((s, m) => s + (Number(m.stock_actual) || 0) * (Number(m.costo_unitario) || 0), 0));
  const consStats = getConsumablesReserveStats();
  const filteredMats = getFilteredSortedMaterials();
  const isConsumableView = materialsSubTab === "consumibles";
  const showMoneyCols = isManager(currentUser) && !isConsumableView;

  return `
    <div class="page-header">
      <div><h1 class="page-title"><i class="fas fa-boxes-stacked"></i> Control de Inventario (A–Z)</h1><p class="page-subtitle">1. Materiales Directos (por pedido) + 2. Insumos y Consumibles (stock mínimo) · Salida manual sin orden y Kardex</p></div>
      <div class="page-actions">
        <button type="button" class="btn btn--outline btn--sm" onclick="openMaterialExitModal()"><i class="fas fa-minus-circle" style="color:#92365e;"></i> Salida Manual</button>
        ${isManager(currentUser) ? `
          <button type="button" class="btn btn--plum btn--sm" onclick="openMaterialRestockModal()"><i class="fas fa-cart-plus"></i> Comprar / Reponer</button>
          <button type="button" class="btn btn--berry btn--sm" onclick="openMaterialModal(null, '${isConsumableView ? "consumible" : "contable"}')"><i class="fas fa-plus-circle"></i> ${isConsumableView ? "Nuevo Insumo" : "Nuevo Material"}</button>
        ` : ""}
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card" style="--kpi-accent:#542b5e; cursor:pointer;" onclick="materialsSubTab='contable'; renderApp();"><div class="kpi-icon"><i class="fas fa-boxes-stacked"></i></div><div><div class="kpi-label">Materiales Directos (${contableMats.length})</div><div class="kpi-value">${isManager(currentUser) ? fmtUsd(contableCapitalUsd) : `${contableMats.length} ítems`}</div><div class="kpi-sub">${isManager(currentUser) ? `Capital en materiales · ${fmtBs(contableCapitalUsd)}` : "Descuento por pedido"}</div></div></div>
      <div class="kpi-card" style="--kpi-accent:#0284c7; cursor:pointer;" onclick="materialsSubTab='consumibles'; renderApp();"><div class="kpi-icon"><i class="fas fa-bottle-droplet"></i></div><div><div class="kpi-label">Insumos y Consumibles (${consumableMats.length})</div><div class="kpi-value">${isManager(currentUser) ? fmtUsd(consStats.available) : `${consumableMats.length} ítems`}</div><div class="kpi-sub">${isManager(currentUser) ? `% Insumos y Desgaste ${consStats.pct}% (${fmtUsd(consStats.accrued)} − ${fmtUsd(consStats.spent)})` : "Control por stock mínimo"}</div></div></div>
      <div class="kpi-card" style="--kpi-accent:#d97706; cursor:pointer;" onclick="materialsSubTab='alertas'; renderApp();"><div class="kpi-icon"><i class="fas fa-triangle-exclamation"></i></div><div><div class="kpi-label">Stock Bajo</div><div class="kpi-value">${lowList.length}</div><div class="kpi-sub">Alertas de reposición</div></div></div>
      <div class="kpi-card" style="--kpi-accent:#f59e0b; cursor:pointer;" onclick="materialsSubTab='compras'; renderApp();"><div class="kpi-icon"><i class="fas fa-cart-shopping"></i></div><div><div class="kpi-label">Lista de Compras</div><div class="kpi-value">${shopPending.length}</div><div class="kpi-sub">Pendientes por comprar</div></div></div>
    </div>

    <div class="filter-bar">
      <button type="button" class="pill-tab ${materialsSubTab === "contable" ? "active" : ""}" onclick="materialsSubTab='contable'; renderApp();"><i class="fas fa-boxes-stacked"></i> Materiales Directos (${contableMats.length})</button>
      <button type="button" class="pill-tab ${materialsSubTab === "consumibles" ? "active" : ""}" onclick="materialsSubTab='consumibles'; renderApp();"><i class="fas fa-bottle-droplet"></i> Insumos y Consumibles (${consumableMats.length})</button>
      <button type="button" class="pill-tab ${materialsSubTab === "alertas" ? "active" : ""}" onclick="materialsSubTab='alertas'; renderApp();">Stock Bajo (${lowList.length})</button>
      <button type="button" class="pill-tab ${materialsSubTab === "compras" ? "active" : ""}" onclick="materialsSubTab='compras'; renderApp();"><i class="fas fa-cart-shopping"></i> Compras (${shopPending.length})</button>
      <button type="button" class="pill-tab ${materialsSubTab === "kardex" ? "active" : ""}" onclick="materialsSubTab='kardex'; renderApp();">Kardex (${db.movimientos_materiales.length})</button>
      ${(materialsSubTab === "contable" || materialsSubTab === "consumibles" || materialsSubTab === "alertas") ? `
        <div class="inv-search-box">
          <i class="fas fa-search search-icon"></i>
          <input
            type="search"
            id="materials-search-input"
            class="inv-search-input"
            autocomplete="off"
            spellcheck="false"
            placeholder="Buscar producto por código o nombre..."
            value="${escapeHtml(materialsSearchQuery)}"
            oninput="handleMaterialsSearchInput(this.value)"
          />
          <button type="button" id="materials-search-clear" class="inv-search-clear ${materialsSearchQuery.trim() ? "" : "hidden"}" onclick="clearMaterialsSearch()" title="Limpiar búsqueda">
            <i class="fas fa-times-circle"></i>
          </button>
        </div>
      ` : ""}
    </div>

    ${isConsumableView ? (() => {
      const countCons = consumableMats.filter((m) => getConsumableSubcategory(m) === "Insumos consumibles").length;
      const countWear = consumableMats.filter((m) => getConsumableSubcategory(m) === "Desgaste de herramientas/Equipos").length;
      return `
      <div class="alert-banner alert-banner--info" style="margin-bottom:10px;">
        <div style="font-size:12.5px; line-height:1.45;">
          <strong><i class="fas fa-bottle-droplet" style="color:#0284c7;"></i> Insumos y Consumibles (Control por Stock Mínimo):</strong>
          Agrupado en <strong>Insumos consumibles</strong> (silicón, tintas, pega, pinturas) y <strong>Desgaste de herramientas/Equipos</strong> (cuchillas, tapetes, brocas, repuestos). Usa el botón <strong>➖</strong> cuando se agote o desgaste una unidad.
          ${isManager(currentUser) ? `<div style="margin-top:4px;"><strong>Fondo % Insumos y Desgaste (${consStats.pct}% por defecto sobre Mat. Directos · editable en cada orden):</strong> Base Mat. Dir. <span class="mono">${fmtUsd(consStats.totalDirectMaterials)}</span> · Apartado <span class="mono">${fmtUsd(consStats.accrued)}</span> · Gastado <span class="mono">${fmtUsd(consStats.spent)}</span> · Disponible <strong class="mono" style="color:${consStats.available >= 0 ? "#059669" : "#dc2626"};">${fmtUsd(consStats.available)}</strong></div>` : ""}
        </div>
        ${isManager(currentUser) ? `<button type="button" class="btn btn--outline btn--sm" onclick="openConsumablesReservePercentModal()"><i class="fas fa-percent"></i> Ajustar ${consStats.pct}%</button>` : ""}
      </div>
      <div class="filter-bar" style="margin-bottom:12px;">
        <button type="button" class="pill-tab ${consumablesCatFilter === "todas" ? "active" : ""}" onclick="consumablesCatFilter='todas'; renderApp();">Todos los Insumos (${consumableMats.length})</button>
        <button type="button" class="pill-tab ${consumablesCatFilter === "Insumos consumibles" ? "active" : ""}" onclick="consumablesCatFilter='Insumos consumibles'; renderApp();"><i class="fas fa-bottle-droplet"></i> Insumos consumibles (${countCons})</button>
        <button type="button" class="pill-tab ${consumablesCatFilter === "Desgaste de herramientas/Equipos" ? "active" : ""}" onclick="consumablesCatFilter='Desgaste de herramientas/Equipos'; renderApp();"><i class="fas fa-screwdriver-wrench"></i> Desgaste de herramientas/Equipos (${countWear})</button>
      </div>
    `; })() : ""}

    ${materialsSubTab === "kardex" ? renderMaterialsKardexTable() : materialsSubTab === "compras" ? renderShoppingListTab() : `
      <div class="card" style="padding:0; overflow:hidden;"><div class="table-wrap" style="border:none;"><table class="bc-table">
        <thead><tr><th>${isConsumableView ? "Insumo / Consumible (A–Z)" : "Material Directo (A–Z)"}</th><th>Stock</th><th>Mínimo</th>${showMoneyCols ? `<th>Costo Unit.</th><th>Valor</th>` : ""}<th>Ubicación</th><th>Acciones</th></tr></thead>
        <tbody id="materials-table-tbody">
          ${renderMaterialsTableRowsHtml(filteredMats)}
        </tbody>
      </table></div></div>
    `}
  `;
}

function renderShoppingListTab() {
  const list = db.lista_compras || [];
  const pending = list.filter((x) => !x.comprado);
  const bought = list.filter((x) => x.comprado);
  const estTotal = round2(pending.reduce((s, x) => s + (Number(x.costo_estimado_total) || 0), 0));
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title"><i class="fas fa-cart-shopping" style="color:#d97706;"></i> Lista de Compras (${pending.length} pendientes)</h2>
          <div style="font-size:12px; color:var(--text-muted);">Estimado: <strong class="mono" style="color:var(--text-brand);">${fmtUsd(estTotal)}</strong> (${fmtBs(estTotal)})</div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn--warning btn--sm" onclick="autoPopulateShoppingListFromLowStock()"><i class="fas fa-bolt"></i> Traer Stock Bajo</button>
          <button type="button" class="btn btn--plum btn--sm" onclick="openAddCustomShoppingItemModal()"><i class="fas fa-plus"></i> Agregar Ítem</button>
          <button type="button" class="btn btn--success btn--sm" onclick="shareShoppingListWhatsApp()"><i class="fab fa-whatsapp"></i> Enviar / Copiar Lista</button>
        </div>
      </div>
      ${!list.length ? `<p style="text-align:center; padding:26px; color:var(--text-muted); font-size:13px;">Lista vacía. Pulsa "Traer Stock Bajo" o "+ Agregar Ítem".</p>` : `
        <div class="table-wrap"><table class="bc-table">
          <thead><tr><th>Material / Ítem</th><th>Cantidad</th><th>Est. Total</th><th>Proveedor</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>
            ${[...pending, ...bought].map((c) => `
              <tr style="${c.comprado ? "opacity:0.55;" : ""}">
                <td><strong style="${c.comprado ? "text-decoration:line-through;" : ""}">${escapeHtml(c.nombre)}</strong><div style="font-size:11px; color:var(--text-muted);">${escapeHtml(c.notas || "")}</div></td>
                <td class="mono">${c.cantidad} ${escapeHtml(c.unidad || "und")}</td>
                <td class="mono" style="font-weight:700; color:var(--text-brand);">${fmtUsd(c.costo_estimado_total)}</td>
                <td style="font-size:12px;">${escapeHtml(c.proveedor || "—")}</td>
                <td><span class="badge ${c.comprado ? "badge--ok" : (c.prioridad === "alta" ? "badge--danger" : "badge--warn")}">${c.comprado ? "Comprado" : "Pendiente"}</span></td>
                <td><div style="display:flex; gap:5px;">
                  ${!c.comprado ? `<button type="button" class="btn btn--success btn--xs" onclick="markShoppingItemPurchasedAndRestock('${c.id_compra}')"><i class="fas fa-check"></i> Comprado</button>` : ""}
                  <button type="button" class="btn btn--danger btn--xs" onclick="deleteShoppingItem('${c.id_compra}')"><i class="fas fa-trash"></i></button>
                </div></td>
              </tr>
            `).join("")}
          </tbody>
        </table></div>
      `}
    </div>
  `;
}

function addMaterialToShoppingList(matId) {
  const m = getMaterialById(matId);
  if (!m) return;
  if (!Array.isArray(db.lista_compras)) db.lista_compras = [];
  if (db.lista_compras.some((c) => c.material_id === matId && !c.comprado)) { showToast(`"${m.nombre}" ya está en la Lista de Compras.`, "warn"); return; }
  const qty = Math.max(1, round2((Number(m.stock_minimo) || 5) * 2 - (Number(m.stock_actual) || 0)));
  db.lista_compras.unshift({ id_compra: "CMP-" + Date.now(), material_id: m.id_material, nombre: m.nombre, categoria: m.categoria, unidad: m.unidad, cantidad: qty, costo_estimado_unit: Number(m.costo_unitario) || 0, costo_estimado_total: round2(qty * (Number(m.costo_unitario) || 0)), proveedor: m.proveedor || "", prioridad: Number(m.stock_actual) <= Number(m.stock_minimo) ? "alta" : "normal", comprado: false, notas: "", fecha_agregado: getTodayISO() });
  saveDatabase(true, `Lista compras +${m.nombre}`);
  renderApp();
  showToast(`🛒 "${m.nombre}" enviado a Lista de Compras.`, "ok");
}

function autoPopulateShoppingListFromLowStock() {
  if (!Array.isArray(db.lista_compras)) db.lista_compras = [];
  let added = 0;
  db.materiales.filter((m) => m.activo !== false && Number(m.stock_actual) <= Number(m.stock_minimo)).forEach((m) => {
    if (db.lista_compras.some((c) => c.material_id === m.id_material && !c.comprado)) return;
    const qty = Math.max(1, round2((Number(m.stock_minimo) || 5) * 2 - (Number(m.stock_actual) || 0)));
    db.lista_compras.unshift({ id_compra: "CMP-" + Date.now() + added, material_id: m.id_material, nombre: m.nombre, categoria: m.categoria, unidad: m.unidad, cantidad: qty, costo_estimado_unit: Number(m.costo_unitario) || 0, costo_estimado_total: round2(qty * (Number(m.costo_unitario) || 0)), proveedor: m.proveedor || "", prioridad: "alta", comprado: false, notas: `Stock actual: ${m.stock_actual}`, fecha_agregado: getTodayISO() });
    added++;
  });
  saveDatabase(true, "Traer stock bajo a lista de compras");
  renderApp();
  showToast(added ? `⚡ ${added} material(es) agregados.` : "Todo el stock bajo ya está en la lista.", "ok");
}

function openAddCustomShoppingItemModal() {
  const mats = getActiveMaterialsSorted();
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--sm">
        <div class="modal-header"><h3><i class="fas fa-cart-plus"></i> Agregar a Lista de Compras</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="shop-item-form" class="modal-body" onsubmit="saveCustomShoppingItem(event)">
          <div class="form-field"><label>Material de inventario (opcional)</label><select id="sh-mat-pick" class="form-select" onchange="prefillShoppingModalFromMat(this.value)"><option value="">— Ítem libre —</option>${mats.map((m) => `<option value="${m.id_material}">${escapeHtml(m.nombre)}</option>`).join("")}</select></div>
          <div class="form-field"><label>Nombre *</label><input id="sh-nombre" class="form-input" required placeholder="Ej: Silicón en barra" /></div>
          <div class="form-grid">
            <div class="form-field"><label>Cantidad *</label><input id="sh-qty" type="number" min="0.1" step="0.1" required class="form-input mono" value="1" /></div>
            <div class="form-field"><label>Unidad</label><select id="sh-unit" class="form-select">${getMaterialUnits().map((u) => `<option value="${escapeHtml(u)}">${escapeHtml(u)}</option>`).join("")}</select></div>
            <div class="form-field"><label>Costo Est. Unit. ($)</label><input id="sh-cost" type="number" min="0" step="0.01" class="form-input mono" value="0" /></div>
            <div class="form-field"><label>Prioridad</label><select id="sh-prio" class="form-select"><option value="normal">Normal</option><option value="alta">🔥 Urgente</option></select></div>
          </div>
          <div class="form-field"><label>Proveedor</label><input id="sh-prov" class="form-input" /></div>
        </form>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="submit" form="shop-item-form" class="btn btn--berry">Agregar</button></div>
      </div>
    </div>
  `);
}

function prefillShoppingModalFromMat(matId) {
  const m = getMaterialById(matId);
  if (!m) return;
  document.getElementById("sh-nombre").value = m.nombre;
  document.getElementById("sh-unit").value = m.unidad;
  document.getElementById("sh-cost").value = m.costo_unitario || 0;
  document.getElementById("sh-prov").value = m.proveedor || "";
}

function saveCustomShoppingItem(e) {
  e.preventDefault();
  if (!Array.isArray(db.lista_compras)) db.lista_compras = [];
  const matId = document.getElementById("sh-mat-pick").value || "";
  const qty = Number(document.getElementById("sh-qty").value) || 1;
  const unitCost = round2(document.getElementById("sh-cost").value);
  db.lista_compras.unshift({ id_compra: "CMP-" + Date.now(), material_id: matId, nombre: document.getElementById("sh-nombre").value.trim(), categoria: "Reposición", unidad: document.getElementById("sh-unit").value, cantidad: qty, costo_estimado_unit: unitCost, costo_estimado_total: round2(qty * unitCost), proveedor: document.getElementById("sh-prov").value.trim(), prioridad: document.getElementById("sh-prio").value, comprado: false, notas: "", fecha_agregado: getTodayISO() });
  saveDatabase(true, "Nuevo ítem lista compras");
  closeModal();
  renderApp();
}

function markShoppingItemPurchasedAndRestock(compraId) {
  const item = (db.lista_compras || []).find((c) => c.id_compra === compraId);
  if (!item) return;
  Swal.fire({
    title: `Confirmar compra: ${item.nombre}`,
    html: `<div style="text-align:left; font-size:13px;"><label style="font-weight:700;">Monto real pagado ($ USD):</label><input id="sw-buy-tot" type="number" min="0" step="0.01" value="${item.costo_estimado_total || 0}" class="swal2-input" style="margin:6px 0 10px; width:100%;" /><label style="display:flex; gap:7px; font-weight:700;"><input type="checkbox" id="sw-buy-fin" checked style="width:16px; height:16px;" /> Registrar egreso en Finanzas</label></div>`,
    showCancelButton: true, confirmButtonText: "✅ Sumar Stock", confirmButtonColor: "#059669"
  }).then((res) => {
    if (!res.isConfirmed) return;
    const paid = round2(document.getElementById("sw-buy-tot")?.value || item.costo_estimado_total || 0);
    item.comprado = true; item.costo_estimado_total = paid;
    if (item.material_id) {
      const m = getMaterialById(item.material_id);
      if (m) {
        m.stock_actual = round2((Number(m.stock_actual) || 0) + (Number(item.cantidad) || 0));
        if (paid > 0 && item.cantidad > 0) m.costo_unitario = Math.round((paid / item.cantidad) * 1000) / 1000;
        db.movimientos_materiales.unshift({ id_mov_mat: "MM-" + Date.now(), fecha_hora: getLocalDateTimeISO(), material_id: m.id_material, material_nombre: m.nombre, tipo: "compra", cantidad: Number(item.cantidad) || 0, unidad: m.unidad, costo_unitario: m.costo_unitario, costo_total: paid, orden_id: "", codigo_orden: "", motivo: "Lista de Compras", usuario_nombre: currentUser.nombre, stock_resultante: m.stock_actual });
      }
    }
    if (document.getElementById("sw-buy-fin")?.checked && paid > 0 && isManager(currentUser)) {
      const acc = getBankAccounts()[0];
      const boughtMat = item.material_id ? getMaterialById(item.material_id) : null;
      const finCat = boughtMat && getMaterialInventoryType(boughtMat) === "consumible" ? "Reposición Insumos y Consumibles" : "Compra de Materiales";
      const rateNow = getActiveWorkshopRate();
      db.finanzas.unshift({ id_movimiento: "FIN-" + Date.now(), fecha_hora: getLocalDateTimeISO(), tipo: "egreso", categoria: finCat, concepto: `Compra: ${item.cantidad} ${item.unidad} ${item.nombre}`, orden_id: "", codigo_orden: "", monto_usd: paid, monto_bs: round2(paid * rateNow), tasa_bcv: rateNow, metodo_pago: acc.moneda === "VES" ? "pago_movil" : "efectivo_usd", cuenta_id: acc.id, cuenta_nombre: acc.nombre, referencia: item.proveedor || "Lista Compras", comprobante_foto: "", registrado_por: currentUser.nombre });
    }
    saveDatabase(true, `Compra ${item.nombre}`);
    renderApp();
    showToast(`✅ "${item.nombre}" sumado al inventario.`, "ok");
  });
}

function deleteShoppingItem(id) {
  recordExplicitDelete("lista_compras", id);
  db.lista_compras = (db.lista_compras || []).filter((c) => c.id_compra !== id);
  saveDatabase(true, "Quitar ítem lista compras");
  renderApp();
}

function shareShoppingListWhatsApp() {
  const pending = (db.lista_compras || []).filter((c) => !c.comprado);
  if (!pending.length) { showToast("No hay ítems pendientes.", "warn"); return; }
  const total = round2(pending.reduce((s, c) => s + (Number(c.costo_estimado_total) || 0), 0));
  const txt = [`🛒 *LISTA DE COMPRAS — BAUHAUS CRAFT* 💜`, `Fecha: ${formatShortDate(getTodayISO())}`, ``, ...pending.map((c, i) => `${i + 1}. ${c.prioridad === "alta" ? "🔴 " : "• "}*${c.nombre}* — ${c.cantidad} ${c.unidad}${c.costo_estimado_total > 0 ? ` (~${fmtUsd(c.costo_estimado_total)})` : ""}`), ``, `💵 *Estimado:* ${fmtUsd(total)} (${fmtBs(total)})`].join("\n");
  copyTextToClipboard(txt);
  window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, "_blank");
}

function renderMaterialsKardexTable() {
  const rows = db.movimientos_materiales.filter((mv) => matchesGlobalDateRange(mv.fecha_hora)).slice(0, 120);
  return `
    <div class="card" style="padding:0; overflow:hidden;"><div class="table-wrap" style="border:none;"><table class="bc-table">
      <thead><tr><th>Fecha</th><th>Material</th><th>Tipo</th><th>Cantidad</th><th>Costo</th><th>Motivo / Orden</th><th>Stock Final</th></tr></thead>
      <tbody>
        ${!rows.length ? `<tr><td colspan="7" style="text-align:center; padding:26px; color:var(--text-muted);">Sin movimientos en este rango.</td></tr>` : rows.map((mv) => `
          <tr>
            <td class="mono" style="font-size:11.5px;">${escapeHtml(mv.fecha_hora)}</td>
            <td><strong>${escapeHtml(mv.material_nombre)}</strong></td>
            <td><span class="badge ${mv.cantidad >= 0 ? "badge--ok" : mv.tipo === "salida_manual" ? "badge--warn" : "badge--berry"}">${mv.tipo === "compra" ? "Compra" : mv.tipo === "devolucion_orden" ? "Devolución" : mv.tipo === "consumo_orden" ? "Uso Orden" : mv.tipo === "salida_manual" ? "Salida Manual" : mv.tipo === "ajuste" ? "Ajuste" : "Merma"}</span></td>
            <td class="mono" style="font-weight:800; color:${mv.cantidad >= 0 ? "#10b981" : "#dc2626"};">${mv.cantidad > 0 ? "+" : ""}${mv.cantidad} ${escapeHtml(mv.unidad)}</td>
            <td class="mono">${fmtUsd(mv.costo_total)}</td>
            <td style="font-size:12px;">${mv.codigo_orden ? `<span class="order-code-tag">#${escapeHtml(mv.codigo_orden)}</span> ` : ""}${escapeHtml(mv.motivo)}</td>
            <td class="mono">${mv.stock_resultante} ${escapeHtml(mv.unidad)}</td>
          </tr>
        `).join("")}
      </tbody>
    </table></div></div>
  `;
}

function openMaterialModal(matId = null, defaultInvType = null) {
  const m = matId ? getMaterialById(matId) : null;
  const invType = m ? getMaterialInventoryType(m) : (defaultInvType === "consumible" ? "consumible" : "contable");
  const consSubCat = m ? getConsumableSubcategory(m) : (consumablesCatFilter !== "todas" && invType === "consumible" ? consumablesCatFilter : "Insumos consumibles");
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box">
        <div class="modal-header"><h3><i class="fas ${invType === "consumible" ? "fa-bottle-droplet" : "fa-boxes-stacked"}"></i> ${m ? "Editar Producto" : (invType === "consumible" ? "Nuevo Insumo / Consumible" : "Nuevo Material Directo")}</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="mat-form" class="modal-body" onsubmit="saveMaterialFromModal(event, '${m ? m.id_material : ""}')">
          <div class="form-grid">
            <div class="form-field form-field--full">
              <label>Tipo de Inventario *</label>
              <select id="mat-inv-type" class="form-select" onchange="toggleMaterialTypeModalHint()">
                <option value="contable" ${invType === "contable" ? "selected" : ""}>📦 1. Materiales Directos (Descuento por pedido / aparece en órdenes)</option>
                <option value="consumible" ${invType === "consumible" ? "selected" : ""}>🧴 2. Insumos y Consumibles (Control por stock mínimo, no aparece en factura)</option>
              </select>
            </div>
            <div id="mat-cons-subcat-wrap" class="form-field form-field--full ${invType === "consumible" ? "" : "hidden"}">
              <label>Categoría de Insumos *</label>
              <select id="mat-cons-subcat" class="form-select">
                <option value="Insumos consumibles" ${consSubCat === "Insumos consumibles" ? "selected" : ""}>🧴 Insumos consumibles (Silicón, tintas, pega, pinturas)</option>
                <option value="Desgaste de herramientas/Equipos" ${consSubCat === "Desgaste de herramientas/Equipos" ? "selected" : ""}>🛠️ Desgaste de herramientas/Equipos (Cuchillas, tapetes, brocas, repuestos)</option>
              </select>
            </div>
            <div class="form-field form-field--full"><label>Nombre del Producto *</label><input id="mat-nombre" class="form-input" required placeholder="Ej: Cartulina Opalina 200g / Silicón líquido / Cuchilla Cameo" value="${escapeHtml(m ? m.nombre : "")}" /></div>
            <div class="form-field"><label>Código</label><input id="mat-codigo" class="form-input mono" placeholder="Ej: PF-200 / CONS-SIL" value="${escapeHtml(m ? m.codigo : "")}" /></div>
            <div class="form-field"><label>Unidad</label><select id="mat-unidad" class="form-select">${getMaterialUnits().map((u) => `<option value="${escapeHtml(u)}" ${(m && m.unidad === u) ? "selected" : ""}>${escapeHtml(u)}</option>`).join("")}</select></div>
            <div class="form-field"><label>Stock Actual</label><input id="mat-stock" type="number" min="0" step="0.05" class="form-input mono" value="${m ? m.stock_actual : 0}" /></div>
            <div class="form-field"><label>Stock Mínimo (Alerta)</label><input id="mat-min" type="number" min="0" step="0.05" class="form-input mono" value="${m ? m.stock_minimo : 5}" /></div>
          </div>
          <div id="mat-cost-box" class="mat-bom-box">
            <strong style="color:var(--text-brand); font-size:12.5px;"><i class="fas fa-calculator"></i> Calculadora de Costo Unitario <span id="mat-cost-opt-tag" style="font-weight:600; font-size:11px; color:var(--text-muted);">${invType === "consumible" ? "(Referencia opcional para consumibles)" : ""}</span></strong>
            <div class="form-grid form-grid--3">
              <div class="form-field"><label>Costo Paquete/Rollo ($)</label><input id="calc-pack-cost" type="number" min="0" step="0.01" class="form-input mono" oninput="calcUnitMaterialCost()" /></div>
              <div class="form-field"><label>Trae (hojas/m/und)</label><input id="calc-pack-qty" type="number" min="0.01" step="0.01" class="form-input mono" oninput="calcUnitMaterialCost()" /></div>
              <div class="form-field"><label>Costo Unitario ($)</label><input id="mat-costo" type="number" min="0" step="0.001" class="form-input mono" value="${m ? m.costo_unitario : 0}" /></div>
            </div>
          </div>
          <div class="form-grid">
            <div class="form-field"><label>Presentación</label><input id="mat-pres" class="form-input" value="${escapeHtml(m ? m.presentacion_compra : "")}" /></div>
            <div class="form-field"><label>Proveedor</label><input id="mat-prov" class="form-input" value="${escapeHtml(m ? m.proveedor : "")}" /></div>
            <div class="form-field"><label>Ubicación</label><input id="mat-ubic" class="form-input" value="${escapeHtml(m ? m.ubicacion : "")}" /></div>
            <div class="form-field"><label>Notas</label><input id="mat-notas" class="form-input" value="${escapeHtml(m ? m.notas : "")}" /></div>
          </div>
        </form>
        <div class="modal-footer" style="justify-content:space-between;">
          <div>${m ? `<button type="button" class="btn btn--danger btn--sm" onclick="deleteMaterialWithRecycle('${m.id_material}')"><i class="fas fa-trash"></i></button>` : ""}</div>
          <div style="display:flex; gap:8px;"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="submit" form="mat-form" class="btn btn--berry">Guardar</button></div>
        </div>
      </div>
    </div>
  `);
}

function toggleMaterialTypeModalHint() {
  const t = document.getElementById("mat-inv-type")?.value || "contable";
  const tag = document.getElementById("mat-cost-opt-tag");
  if (tag) tag.textContent = t === "consumible" ? "(Referencia opcional para consumibles)" : "";
  const subWrap = document.getElementById("mat-cons-subcat-wrap");
  if (subWrap) subWrap.classList.toggle("hidden", t !== "consumible");
}

function calcUnitMaterialCost() {
  const c = Number(document.getElementById("calc-pack-cost")?.value || 0);
  const q = Number(document.getElementById("calc-pack-qty")?.value || 0);
  if (c > 0 && q > 0) document.getElementById("mat-costo").value = (c / q).toFixed(3);
}

function saveMaterialFromModal(e, matId) {
  e.preventDefault();
  const existingMat = matId ? getMaterialById(matId) : null;
  const invType = document.getElementById("mat-inv-type")?.value === "consumible" ? "consumible" : "contable";
  const consSubCat = document.getElementById("mat-cons-subcat")?.value || "Insumos consumibles";
  const resolvedCat = invType === "consumible"
    ? (CONSUMABLE_SUBCATEGORIES.includes(consSubCat) ? consSubCat : "Insumos consumibles")
    : "Materiales Directos";
  const data = {
    nombre: document.getElementById("mat-nombre").value.trim(),
    codigo: document.getElementById("mat-codigo").value.trim().toUpperCase(),
    tipo_inventario: invType,
    categoria: resolvedCat,
    unidad: document.getElementById("mat-unidad").value,
    stock_actual: Number(document.getElementById("mat-stock").value) || 0,
    stock_minimo: Number(document.getElementById("mat-min").value) || 0,
    costo_unitario: Number(document.getElementById("mat-costo").value) || 0,
    presentacion_compra: document.getElementById("mat-pres").value.trim(),
    proveedor: document.getElementById("mat-prov").value.trim(),
    ubicacion: document.getElementById("mat-ubic").value.trim(),
    notas: document.getElementById("mat-notas").value.trim(),
    activo: true,
    ultima_actualizacion: getTodayISO()
  };
  if (matId) Object.assign(existingMat || {}, data);
  else db.materiales.unshift({ id_material: "MAT-" + Date.now(), ...data });
  saveDatabase(true, `Material ${data.nombre}`);
  closeModal();
  renderApp();
}

function deleteMaterialWithRecycle(matId) {
  const m = getMaterialById(matId);
  if (!m) return;
  archiveToRecycleBin("material", m.id_material, m.nombre, m);
  recordExplicitDelete("materiales", m.id_material);
  db.materiales = db.materiales.filter((x) => x.id_material !== matId);
  saveDatabase(true, `Eliminar material ${m.nombre}`);
  closeModal();
  renderApp();
}

function openMaterialRestockModal(preselectId = "") {
  const mats = getActiveMaterialsSorted();
  if (!mats.length) {
    showToast("Agrega primero un material en Inventario antes de registrar compras.", "warn");
    openMaterialModal();
    return;
  }
  const accs = getBankAccounts();
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--sm">
        <div class="modal-header"><h3><i class="fas fa-cart-plus"></i> Comprar / Reponer Material</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="restock-form" class="modal-body" onsubmit="confirmMaterialRestock(event)">
          <div class="form-field"><label>Material (A–Z) *</label><select id="res-mat" class="form-select">${mats.map((m) => `<option value="${m.id_material}" ${m.id_material === preselectId ? "selected" : ""}>${escapeHtml(formatMaterialPickerLabel(m))} (${m.stock_actual} ${m.unidad})</option>`).join("")}</select></div>
          <div class="form-grid">
            <div class="form-field"><label>Cantidad *</label><input id="res-qty" type="number" min="0.05" step="0.05" required class="form-input mono" /></div>
            <div class="form-field"><label>Total Pagado ($) *</label><input id="res-total" type="number" min="0" step="0.01" required class="form-input mono" /></div>
          </div>
          <label style="display:flex; gap:7px; font-size:12.5px; font-weight:700;"><input type="checkbox" id="res-to-finance" checked style="width:16px; height:16px;" /> Registrar gasto en Finanzas</label>
          <div class="form-field"><label>Cuenta</label><select id="res-account" class="form-select">${accs.map((a) => `<option value="${a.id}">${escapeHtml(a.nombre)} (${a.moneda})</option>`).join("")}</select></div>
          <div class="form-field"><label>Nota / Proveedor</label><input id="res-note" class="form-input" /></div>
        </form>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="submit" form="restock-form" class="btn btn--success">Confirmar</button></div>
      </div>
    </div>
  `);
}

function confirmMaterialRestock(e) {
  e.preventDefault();
  const mat = getMaterialById(document.getElementById("res-mat").value);
  const qty = Number(document.getElementById("res-qty").value) || 0;
  const tot = round2(document.getElementById("res-total").value);
  if (!mat || qty <= 0) return;
  const uCost = tot > 0 ? Math.round((tot / qty) * 1000) / 1000 : mat.costo_unitario;
  mat.stock_actual = round2((Number(mat.stock_actual) || 0) + qty);
  if (uCost > 0) mat.costo_unitario = uCost;
  db.movimientos_materiales.unshift({ id_mov_mat: "MM-" + Date.now(), fecha_hora: getLocalDateTimeISO(), material_id: mat.id_material, material_nombre: mat.nombre, tipo: "compra", cantidad: qty, unidad: mat.unidad, costo_unitario: uCost, costo_total: tot, orden_id: "", codigo_orden: "", motivo: document.getElementById("res-note").value.trim() || "Reposición", usuario_nombre: currentUser.nombre, stock_resultante: mat.stock_actual });
  if (document.getElementById("res-to-finance")?.checked && tot > 0) {
    const acc = getBankAccounts().find((a) => a.id === document.getElementById("res-account").value) || getBankAccounts()[0];
    const finCat = getMaterialInventoryType(mat) === "consumible" ? "Reposición Insumos y Consumibles" : "Compra de Materiales";
    const rateNow = getActiveWorkshopRate();
    db.finanzas.unshift({ id_movimiento: "FIN-" + Date.now(), fecha_hora: getLocalDateTimeISO(), tipo: "egreso", categoria: finCat, concepto: `Compra ${qty} ${mat.unidad} ${mat.nombre}`, orden_id: "", codigo_orden: "", monto_usd: tot, monto_bs: round2(tot * rateNow), tasa_bcv: rateNow, metodo_pago: acc.moneda === "VES" ? "pago_movil" : "efectivo_usd", cuenta_id: acc.id, cuenta_nombre: acc.nombre, referencia: document.getElementById("res-note").value.trim() || "Compra", comprobante_foto: "", registrado_por: currentUser.nombre });
  }
  saveDatabase(true, `Compra ${mat.nombre}`);
  closeModal();
  renderApp();
  showToast(`+${qty} ${mat.unidad} agregados a ${mat.nombre}.`, "ok");
}

function openMaterialExitModal(preselectId = "") {
  const mats = getActiveMaterialsSorted("all");
  if (!mats.length) {
    showToast("No hay materiales en el inventario todavía.", "warn");
    return;
  }
  const selectedMat = (preselectId && getMaterialById(preselectId)) || mats[0];
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--sm">
        <div class="modal-header"><h3><i class="fas fa-minus-circle"></i> Salida Manual / Movimiento de Stock</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="mat-exit-form" class="modal-body" onsubmit="confirmMaterialExitModal(event)">
          <div class="form-field">
            <label>Material Directo / Insumo (A–Z) *</label>
            <select id="exit-mat-id" class="form-select" onchange="updateMaterialExitPreview()">
              ${mats.map((m) => `<option value="${m.id_material}" ${m.id_material === selectedMat.id_material ? "selected" : ""}>${getMaterialInventoryType(m) === "consumible" ? "🧴 " : "📦 "}${escapeHtml(formatMaterialPickerLabel(m))} (${m.stock_actual} ${escapeHtml(m.unidad)})</option>`).join("")}
            </select>
          </div>
          <div class="form-grid">
            <div class="form-field">
              <label>Tipo de Movimiento</label>
              <select id="exit-move-type" class="form-select" onchange="updateMaterialExitPreview()">
                <option value="salida_manual">📤 Salida Manual (sin orden)</option>
                <option value="merma">📉 Merma / Daño / Desperdicio</option>
                <option value="ajuste">🔄 Ajuste Exacto (Fijar stock)</option>
              </select>
            </div>
            <div class="form-field">
              <label id="exit-qty-label">Cantidad a descontar *</label>
              <input id="exit-qty" type="number" min="0" step="0.05" required class="form-input mono" value="1" oninput="updateMaterialExitPreview()" />
            </div>
          </div>
          <div id="exit-stock-preview" style="padding:10px 12px; border-radius:10px; background:var(--bg-subtle); font-size:12.5px; border:1px solid var(--border-subtle);"></div>
          <div class="form-field">
            <label>Motivo / Observación</label>
            <input id="exit-reason" class="form-input" placeholder="Ej: Se acabó unidad / Uso taller / Venta directa / Muestra" />
          </div>
        </form>
        <div class="modal-footer">
          <button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button>
          <button type="submit" form="mat-exit-form" class="btn btn--berry"><i class="fas fa-check"></i> Registrar Movimiento</button>
        </div>
      </div>
    </div>
  `);
  updateMaterialExitPreview();
}

function updateMaterialExitPreview() {
  const mat = getMaterialById(document.getElementById("exit-mat-id")?.value);
  const type = document.getElementById("exit-move-type")?.value || "salida_manual";
  const qty = Math.max(0, Number(document.getElementById("exit-qty")?.value || 0));
  const lbl = document.getElementById("exit-qty-label");
  const prev = document.getElementById("exit-stock-preview");
  if (!mat || !prev) return;
  if (lbl) lbl.textContent = type === "ajuste" ? `Nuevo stock exacto (${mat.unidad}) *` : `Cantidad a descontar (${mat.unidad}) *`;
  const cur = Number(mat.stock_actual) || 0;
  const next = type === "ajuste" ? round2(qty) : Math.max(0, round2(cur - qty));
  const willBeLow = next <= Number(mat.stock_minimo || 0);
  prev.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
      <span>Stock actual: <strong class="mono">${cur} ${escapeHtml(mat.unidad)}</strong></span>
      <span>→ Quedará en: <strong class="mono" style="color:${willBeLow ? "#dc2626" : "#10b981"};">${next} ${escapeHtml(mat.unidad)}</strong></span>
    </div>
    ${willBeLow ? `<div style="margin-top:5px; font-size:11.5px; color:#d97706; font-weight:700;"><i class="fas fa-triangle-exclamation"></i> Quedará en Stock Bajo (mínimo: ${mat.stock_minimo} ${escapeHtml(mat.unidad)}).</div>` : ""}
  `;
}

function confirmMaterialExitModal(e) {
  e.preventDefault();
  const mat = getMaterialById(document.getElementById("exit-mat-id")?.value);
  const type = document.getElementById("exit-move-type")?.value || "salida_manual";
  const rawVal = Number(document.getElementById("exit-qty")?.value || 0);
  if (!mat) return;
  if (type !== "ajuste" && rawVal <= 0) { showToast("Indica una cantidad mayor a 0.", "warn"); return; }
  if (type === "ajuste" && rawVal < 0) { showToast("El stock no puede ser negativo.", "warn"); return; }

  const cur = Number(mat.stock_actual) || 0;
  const next = type === "ajuste" ? round2(rawVal) : Math.max(0, round2(cur - rawVal));
  const delta = round2(next - cur);
  if (Math.abs(delta) < 0.0001) { showToast("El stock no cambió.", "warn"); return; }

  const defaultReason = type === "ajuste" ? "Ajuste manual de conteo" : type === "merma" ? "Merma / Desperdicio" : "Salida manual sin orden";
  const reason = (document.getElementById("exit-reason")?.value || "").trim() || defaultReason;

  mat.stock_actual = next;
  mat.ultima_actualizacion = getTodayISO();
  db.movimientos_materiales.unshift({
    id_mov_mat: "MM-" + Date.now(),
    fecha_hora: getLocalDateTimeISO(),
    material_id: mat.id_material,
    material_nombre: mat.nombre,
    tipo: type,
    cantidad: delta,
    unidad: mat.unidad,
    costo_unitario: Number(mat.costo_unitario) || 0,
    costo_total: round2(Math.abs(delta) * (Number(mat.costo_unitario) || 0)),
    orden_id: "",
    codigo_orden: "",
    motivo: reason,
    usuario_nombre: currentUser ? currentUser.nombre : "Sistema",
    stock_resultante: mat.stock_actual
  });

  saveDatabase(true, `${type === "ajuste" ? "Ajuste" : "Salida"} ${mat.nombre}`);
  closeModal();
  renderApp();

  if (mat.stock_actual <= Number(mat.stock_minimo || 0)) {
    showToast(`⚠️ ${mat.nombre} quedó en ${mat.stock_actual} ${mat.unidad} (Stock Bajo · listo para reponer).`, "warn");
  } else {
    showToast(`✅ Movimiento registrado: ${mat.nombre} → ${mat.stock_actual} ${mat.unidad}.`, "ok");
  }
}

function openMaterialAdjustModal(matId) {
  openMaterialExitModal(matId);
}

function openCustomListsModal() {
  const cats = getWorkCategories(), units = getMaterialUnits();
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--lg">
        <div class="modal-header"><h3><i class="fas fa-sliders"></i> Categorías de Trabajos y Unidades Editables</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <div class="modal-body">
          ${[
            { key: "categorias_trabajo", title: "Categorías / Tipos de Trabajo (Órdenes y Catálogo)", list: cats, badge: "badge--plum", inp: "cfg-new-cat", ph: "Ej: Sublimación / Acrílico Láser" },
            { key: "unidades_material", title: "Unidades de Medida (Inventario)", list: units, badge: "badge--info", inp: "cfg-new-unit", ph: "Ej: caja / docena / par" }
          ].map((sec) => `
            <div class="mat-bom-box">
              <strong style="color:var(--text-brand);">${sec.title} (${sec.list.length})</strong>
              <div style="display:flex; flex-wrap:wrap; gap:6px;">
                ${sec.list.map((v, i) => `<span class="badge ${sec.badge}" style="padding:5px 10px;">${escapeHtml(v)} <button type="button" onclick="removeCustomListItem('${sec.key}', ${i})" style="border:none; background:none; color:inherit; font-weight:800; cursor:pointer; margin-left:4px;">×</button></span>`).join("")}
              </div>
              <div style="display:flex; gap:8px;">
                <input id="${sec.inp}" class="form-input" placeholder="${sec.ph}" />
                <button type="button" class="btn btn--plum btn--sm" onclick="addCustomListItem('${sec.key}', '${sec.inp}')"><i class="fas fa-plus"></i> Agregar</button>
              </div>
            </div>
          `).join("")}
        </div>
        <div class="modal-footer"><button type="button" class="btn btn--plum" onclick="closeModal(); renderApp();">Listo</button></div>
      </div>
    </div>
  `);
}

function addCustomListItem(key, inputId) {
  const val = (document.getElementById(inputId)?.value || "").trim();
  if (!val) return;
  if (!Array.isArray(db.config[key])) db.config[key] = [];
  if (db.config[key].some((x) => normalizeText(x) === normalizeText(val))) { showToast("Ya existe.", "warn"); return; }
  db.config[key].push(val);
  saveDatabase(true, `Editar lista ${key}`);
  openCustomListsModal();
}

function removeCustomListItem(key, idx) {
  if (!Array.isArray(db.config[key]) || db.config[key].length <= 1) { showToast("Deja al menos 1 elemento.", "warn"); return; }
  db.config[key].splice(idx, 1);
  saveDatabase(true, `Quitar de ${key}`);
  openCustomListsModal();
}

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
            ${m.codigo_orden ? ` · <span class="order-code-tag" style="padding:1px 6px; font-size:10px;">#${escapeHtml(m.codigo_orden)}</span>` : ""}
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
              <td><span class="order-code-tag">#${escapeHtml(o.codigo_orden)}</span></td>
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
            return `<tr><td><span class="order-code-tag">#${escapeHtml(o.codigo_orden)}</span></td><td><strong>${escapeHtml(o.titulo_trabajo)}</strong></td><td class="mono">${formatTimerClock(o)}</td><td class="mono">${fmtUsd(o.precio_venta)}</td><td class="mono" style="color:#d97706;">${fmtUsd(o.costo_materiales)}</td><td class="mono" style="color:#0284c7;">−${fmtUsd(oFund)} <small style="color:var(--text-muted);">(${oTag})</small></td><td class="mono" style="color:#059669; font-weight:800;">${fmtUsd(o.utilidad_estimada)}</td><td><span class="badge ${m >= 50 ? "badge--ok" : "badge--warn"}">${m}%</span></td></tr>`;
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
        const assigned = db.ordenes.filter((o) => o.responsable_id === u.id_usuario && o.estado !== "anulado");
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
              <span class="mono" style="font-size:11.5px; color:var(--text-muted);">PIN: ${isAdmin(currentUser) ? escapeHtml(u.pin) : "••••••"}</span>
              <button type="button" class="btn btn--outline btn--xs" onclick="openUserModal('${u.id_usuario}')"><i class="fas fa-pen"></i> Editar</button>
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
        <form id="usr-form" class="modal-body" onsubmit="saveUserModal(event, '${u ? u.id_usuario : ""}')">
          <div class="form-field"><label>Nombre *</label><input id="u-nom" class="form-input" required value="${escapeHtml(u ? u.nombre : "")}" /></div>
          <div class="form-grid">
            <div class="form-field"><label>Rol</label><select id="u-rol" class="form-select"><option value="colaborador" ${(!u || u.rol === "colaborador") ? "selected" : ""}>Colaborador Taller</option><option value="jefe" ${(u && u.rol === "jefe") ? "selected" : ""}>Jefe / Dirección</option>${isAdmin(currentUser) ? `<option value="admin" ${(u && u.rol === "admin") ? "selected" : ""}>Administrador</option>` : ""}</select></div>
            <div class="form-field"><label>PIN *</label><input id="u-pin" class="form-input mono" required value="${escapeHtml(u ? u.pin : "")}" /></div>
          </div>
          <div class="form-field"><label>Cargo Visible</label><input id="u-label" class="form-input" value="${escapeHtml(u ? (u.rol_label || "") : "Colaborador Taller")}" /></div>
          <div class="form-field"><label>Especialidad</label><input id="u-esp" class="form-input" value="${escapeHtml(u ? (u.especialidad || "") : "")}" /></div>
          <label style="display:flex; gap:8px; font-size:13px; font-weight:700;"><input type="checkbox" id="u-activo" ${(!u || u.activo !== false) ? "checked" : ""} style="width:16px; height:16px;" /> Perfil activo</label>
        </form>
        <div class="modal-footer" style="justify-content:space-between;">
          <div>${(u && u.id_usuario !== currentUser.id_usuario && isAdmin(currentUser)) ? `<button type="button" class="btn btn--danger btn--sm" onclick="deleteUserProfile('${u.id_usuario}')"><i class="fas fa-trash"></i></button>` : ""}</div>
          <div style="display:flex; gap:8px;"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="submit" form="usr-form" class="btn btn--berry">Guardar</button></div>
        </div>
      </div>
    </div>
  `);
}

function saveUserModal(e, uid) {
  e.preventDefault();
  const rol = document.getElementById("u-rol").value;
  const obj = { nombre: document.getElementById("u-nom").value.trim(), rol, rol_label: document.getElementById("u-label").value.trim() || rol, pin: document.getElementById("u-pin").value.trim(), especialidad: document.getElementById("u-esp").value.trim(), activo: Boolean(document.getElementById("u-activo").checked) };
  if (uid) { Object.assign(getUserById(uid) || {}, obj); if (currentUser && currentUser.id_usuario === uid) Object.assign(currentUser, obj); }
  else db.usuarios.push({ id_usuario: "USR-" + Date.now(), telefono: "", fecha_ingreso: getTodayISO(), ...obj });
  saveDatabase(true, `Perfil ${obj.nombre}`);
  closeModal();
  renderApp();
}

function deleteUserProfile(uid) {
  const u = getUserById(uid);
  if (!u) return;
  archiveToRecycleBin("usuario", u.id_usuario, u.nombre, u);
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
          <div class="form-field"><label>Cambiar mi PIN personal</label><input id="my-new-pin" type="password" inputmode="numeric" required class="form-input mono" placeholder="Nuevo PIN (4 a 6 dígitos)" /></div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="submit" class="btn btn--plum btn--sm"><i class="fas fa-key"></i> Actualizar PIN</button>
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

function saveMyPinChange(e) {
  e.preventDefault();
  const np = document.getElementById("my-new-pin").value.trim();
  if (np.length < 4) { showToast("Usa mínimo 4 dígitos.", "warn"); return; }
  const u = getUserById(currentUser.id_usuario);
  if (u) u.pin = np;
  currentUser.pin = np;
  saveDatabase(true, "Cambio PIN");
  closeModal();
  showToast("PIN actualizado.", "ok");
}

/* ============================================================================
   14. BITÁCORA + PLANTILLAS WHATSAPP EDITABLES + PDF + NUBE / CORRELATIVO
   ============================================================================ */
function addBitacoraSystemEntry(order, tipo, mensaje) {
  db.bitacora.push({ id_mensaje: "BIT-" + Date.now() + Math.random().toString(36).slice(2, 4), orden_id: order.id_orden, codigo_orden: order.codigo_orden, autor_id: currentUser ? currentUser.id_usuario : "SYS", autor_nombre: currentUser ? currentUser.nombre : "Sistema", autor_rol: currentUser ? currentUser.rol : "sys", tipo_evento: tipo, mensaje, foto_adjunta_url: "", fecha_hora: getLocalDateTimeISO() });
}

function openBitacoraModal(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  if (!db.config.bitacora_lecturas) db.config.bitacora_lecturas = {};
  if (!db.config.bitacora_lecturas[currentUser.id_usuario]) db.config.bitacora_lecturas[currentUser.id_usuario] = {};
  db.config.bitacora_lecturas[currentUser.id_usuario][orderId] = Date.now();
  persistDbLocalSafe(db);
  updateNotificationBell();

  const msgs = (db.bitacora || []).filter((b) => b.orden_id === orderId);
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box">
        <div class="modal-header"><h3><i class="fas fa-comments"></i> Bitácora — Orden #${escapeHtml(o.codigo_orden)}</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <div class="modal-body" style="max-height:55dvh;">
          ${!msgs.length ? `<div style="text-align:center; padding:20px; color:var(--text-muted);">Sin notas todavía.</div>` : msgs.map((m) => `
            <div style="padding:10px 12px; border-radius:11px; background:var(--bg-subtle); border:1px solid var(--border-subtle);">
              <div style="display:flex; justify-content:space-between; font-size:11px; color:var(--text-muted);"><strong>${escapeHtml(m.autor_nombre)}</strong><span class="mono">${escapeHtml(m.fecha_hora)}</span></div>
              <div style="font-size:13px; margin-top:3px;">${escapeHtml(m.mensaje)}</div>
            </div>
          `).join("")}
        </div>
        <form class="modal-footer" style="justify-content:stretch;" onsubmit="sendBitacoraMessage(event, '${o.id_orden}')">
          <input id="bit-msg-input" class="form-input" style="flex:1;" required placeholder="Escribir nota o avance..." />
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

function renderWaTemplateForOrder(o, tplKey) {
  const tpls = getWhatsAppTemplates();
  const raw = tpls[tplKey] || tpls.cotizacion;
  const itemsList = (o.items && o.items.length)
    ? o.items.map((it) => `• ${it.por_cantidad && it.cantidad > 1 ? `${it.cantidad}× ` : ""}${it.nombre} (${fmtUsd(it.subtotal)})`).join("\n")
    : `• ${o.titulo_trabajo}`;
  return raw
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
    .replace(/\{estado\}/g, getStateMeta(o.estado).label);
}

function openWhatsAppOrderModal(orderId) {
  const o = getOrderById(orderId);
  if (!o) return;
  const defKey = o.estado === "cotizacion" ? "cotizacion" : o.estado === "listo" ? "listo" : "confirmacion";
  const initialMsg = renderWaTemplateForOrder(o, defKey);
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box">
        <div class="modal-header"><h3><i class="fab fa-whatsapp"></i> Enviar WhatsApp — Orden #${escapeHtml(o.codigo_orden)}</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <div class="modal-body">
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            <button type="button" class="pill-tab ${defKey === "cotizacion" ? "active" : ""}" onclick="switchWaOrderPreview('${o.id_orden}', 'cotizacion', this)">Cotización</button>
            <button type="button" class="pill-tab ${defKey === "confirmacion" ? "active" : ""}" onclick="switchWaOrderPreview('${o.id_orden}', 'confirmacion', this)">Pedido Confirmado</button>
            <button type="button" class="pill-tab ${defKey === "listo" ? "active" : ""}" onclick="switchWaOrderPreview('${o.id_orden}', 'listo', this)">Listo p/ Retirar</button>
            <button type="button" class="btn btn--outline btn--xs" style="margin-left:auto;" onclick="openWhatsAppTemplatesModal()"><i class="fas fa-pen"></i> Editar Plantillas</button>
          </div>
          <div class="form-field">
            <label>Teléfono del Cliente (Código país + número)</label>
            <div class="inline-add-field">
              <select id="wa-send-cc" class="form-select" style="width:130px; flex:none;">${COUNTRY_CODES.map((c) => `<option value="${c.code}" ${c.code === (db.config.codigoPaisDefault || "58") ? "selected" : ""}>${c.label}</option>`).join("")}</select>
              <input id="wa-send-phone" class="form-input mono" value="${escapeHtml(o.telefono_cliente || "")}" placeholder="0414-5551234" />
            </div>
          </div>
          <div class="form-field">
            <label>Mensaje (puedes editarlo antes de enviar)</label>
            <textarea id="wa-send-text" class="form-textarea" style="min-height:175px;">${escapeHtml(initialMsg)}</textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn--outline" onclick="copyTextToClipboard(document.getElementById('wa-send-text').value)"><i class="fas fa-copy"></i> Copiar</button>
          <button type="button" class="btn btn--success" onclick="launchWhatsAppFromModal()"><i class="fab fa-whatsapp"></i> Abrir en WhatsApp</button>
        </div>
      </div>
    </div>
  `);
}

function switchWaOrderPreview(orderId, tplKey, btn) {
  const o = getOrderById(orderId);
  if (!o) return;
  const ta = document.getElementById("wa-send-text");
  if (ta) ta.value = renderWaTemplateForOrder(o, tplKey);
  if (btn && btn.parentElement) {
    btn.parentElement.querySelectorAll(".pill-tab").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  }
}

function launchWhatsAppFromModal() {
  const cc = document.getElementById("wa-send-cc")?.value || "58";
  const phone = normalizePhoneWithCode(document.getElementById("wa-send-phone")?.value || "", cc);
  const text = document.getElementById("wa-send-text")?.value || "";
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
            Variables disponibles: <code>{cliente}</code> <code>{codigo}</code> <code>{trabajo}</code> <code>{items}</code> <code>{entrega}</code> <code>{total}</code> <code>{total_bs}</code> <code>{abonado}</code> <code>{saldo}</code> <code>{saldo_bs}</code>
          </div>
          <div class="form-field"><label>Código de País por Defecto</label><select id="wat-cc" class="form-select">${COUNTRY_CODES.map((c) => `<option value="${c.code}" ${c.code === (db.config.codigoPaisDefault || "58") ? "selected" : ""}>${c.label}</option>`).join("")}</select></div>
          <div class="form-field"><label>1. Plantilla Cotización</label><textarea id="wat-cot" class="form-textarea" style="min-height:110px;">${escapeHtml(t.cotizacion)}</textarea></div>
          <div class="form-field"><label>2. Plantilla Confirmación de Pedido</label><textarea id="wat-conf" class="form-textarea" style="min-height:110px;">${escapeHtml(t.confirmacion)}</textarea></div>
          <div class="form-field"><label>3. Plantilla Pedido Listo / Retiro</label><textarea id="wat-listo" class="form-textarea" style="min-height:100px;">${escapeHtml(t.listo)}</textarea></div>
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
    confirmacion: document.getElementById("wat-conf").value,
    listo: document.getElementById("wat-listo").value
  };
  saveDatabase(true, "Plantillas WhatsApp");
  closeModal();
  showToast("Plantillas de WhatsApp guardadas.", "ok");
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
  if (GAS_API_URL) callGasApi({ action: "save_order_pdf", html, fileName: `${o.nombre_cliente}_Orden_${o.codigo_orden}`, orderDate: o.fecha_toma_pedido }).catch(() => {});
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
        <div class="modal-header"><h3><i class="fas fa-cloud"></i> Google Sheets, Caché Remota, Correlativo y Respaldos</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <div class="modal-body">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            ${syncStatusHtml}
            <span class="mono" style="font-size:11.5px; color:var(--text-muted);">Versión ${CURRENT_APP_VERSION}</span>
          </div>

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
            <strong style="color:var(--text-brand);"><i class="fas fa-link"></i> URL Google Apps Script (Code.gs)</strong>
            <input id="gas-url-input" class="form-input mono" style="font-size:12px;" placeholder="https://script.google.com/macros/s/.../exec" value="${escapeHtml(GAS_API_URL)}" />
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
  const raw = (document.getElementById("gas-url-input")?.value || "").trim();
  if (!raw) { GAS_API_URL = ""; safeStorageRemove(GAS_URL_KEY); updateCloudSyncBadge("local", "Modo Borrador"); openCloudSyncModal(); return; }
  if (!raw.includes("script.google.com/macros/s/") || !raw.endsWith("/exec")) {
    Swal.fire({ icon: "warning", title: "URL incompleta", text: "La URL debe ser la de Aplicación Web de Google Apps Script terminada en /exec.", confirmButtonColor: "#542b5e" });
    return;
  }
  GAS_API_URL = raw; safeStorageSet(GAS_URL_KEY, raw);
  updateCloudSyncBadge("syncing", "Conectando...");
  try {
    const res = await callGasApi({ action: "ping" }, 15000);
    if (res && res.success) {
      updateCloudSyncBadge("online", "Sheets Conectado");
      showToast("✅ ¡Conectado a Google Sheets y Drive!", "ok");
      await pullFromCloud(false);
      openCloudSyncModal();
    } else {
      throw new Error((res && res.error) || "Respuesta inválida del script");
    }
  } catch (err) {
    updateCloudSyncBadge("error", "Error Nube");
    Swal.fire({
      icon: "error",
      title: "No se pudo conectar a Google Sheets",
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
  if (entry.tipo_entidad === "material") db.materiales.unshift(d);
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
  if (savedSess && savedSess.id_usuario) {
    const found = (db.usuarios || []).find((u) => u.id_usuario === savedSess.id_usuario && u.activo !== false);
    if (found) { enterWorkspace(found, true, false); return; }
  }
  renderLoginScreen();
  // En la pantalla de login, actualizar silenciosamente usuarios y config desde la nube
  // (así nuevos perfiles como Jesús o cambios de PIN aparecen al instante en cualquier equipo).
  if (GAS_API_URL && !hasUnsyncedLocalChanges) {
    pullFromCloud(true, { forceRead: !hasSyncedFromCloudOnce, bypassModalGuard: true });
  }
});
