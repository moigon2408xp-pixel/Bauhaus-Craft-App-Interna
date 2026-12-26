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
const AUTH_TOKEN_KEY = "BAUHAUS_CRAFT_AUTH_TOKEN_V1";
const DIRTY_FLAG_KEY = "BAUHAUS_CRAFT_DIRTY_V1";
const CLOUD_REV_KEY = "BAUHAUS_CRAFT_CLOUD_REV_V1";
const SYNC_META_KEY = "BAUHAUS_CRAFT_SYNC_META_V1";
const APP_VERSION_KEY = "BAUHAUS_CRAFT_APP_VERSION_V1";
const FORCED_VERSION_KEY = "BAUHAUS_CRAFT_FORCED_VERSION_V1";
const LAST_FORCE_LOGOUT_KEY = "BAUHAUS_CRAFT_LAST_FORCE_LOGOUT_V1";
const GAS_URL_KEY = "BAUHAUS_CRAFT_GAS_URL_V1";
const THEME_KEY = "BAUHAUS_CRAFT_THEME_V1";
const LAYOUT_KEY = "BAUHAUS_CRAFT_LAYOUT_V1";
const NOTIF_SOUND_KEY = "BAUHAUS_CRAFT_NOTIF_SOUND_V1";
const NOTIF_READS_KEY = "BAUHAUS_CRAFT_NOTIF_READS_V1";

const LEGACY_GAS_API_URL = "https://script.google.com/macros/s/AKfycbxH-H18mdZ-Z2ESRX16imO_gZ6tYTDkMIIf-l01y7vtwUGwb_lv43XCkmcwnbSQFrxy/exec";
const DEFAULT_GAS_API_URL = "https://bauhaus-api.bauhauscraft1.workers.dev";
let GAS_API_URL = (() => {
  const stored = (localStorage.getItem(GAS_URL_KEY) || "").trim();
  if (!stored || stored === LEGACY_GAS_API_URL || stored.includes("AKfycbxH-H18mdZ-Z2ESRX16imO_gZ6tYTDkMIIf")) {
    try { localStorage.setItem(GAS_URL_KEY, DEFAULT_GAS_API_URL); } catch (e) {}
    return DEFAULT_GAS_API_URL;
  }
  return stored;
})();
const CURRENT_APP_VERSION = "2026.12.25.v5.2.0";
let pendingAutoAppRefreshVersion = "";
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
  propuesta: "🎨✨ *PROPUESTA DE DISEÑO — BAUHAUS CRAFT* 💜\nHola *{cliente}*, te enviamos la propuesta de diseño de tu pedido *#{codigo}* ({trabajo}) para tu revisión:\n\n{propuesta_link}Por favor revísala con detalle (nombres, colores, medidas y ortografía) y confírmanos si la apruebas o deseas algún ajuste antes de pasar a producción. 💜",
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
let consumablesLifecycleFilter = "todos"; // 'todos' | 'con_ciclo' | 'vigente' | 'por_vencer' | 'vencido'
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
let notifSoundEnabled = localStorage.getItem(NOTIF_SOUND_KEY) !== "off";
let knownBitacoraIdsSet = null;
let liveActivityBannerTimer = null;
let backgroundPollTickCounter = 0;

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
let tempWaActiveTab = "cotizacion";
let tempWaProposalDataUrl = "";
let tempWaProposalFile = null;
let tempWaProposalDriveUrl = "";
let tempWaProposalFileName = "";

/* ============================================================================
   1. UTILIDADES GENERALES, TELÉFONOS, FECHAS Y CRONÓMETRO EXACTO AL SEGUNDO
   ============================================================================ */
function escapeHtml(str) {
  return String(str === undefined || str === null ? "" : str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function safeHttpUrl(raw) {
  const s = String(raw || "").trim();
  if (/^(https?:\/\/|\/media\/|blob:|data:image\/|data:video\/)/i.test(s)) return s;
  return "#";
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

function normalizeOrderCodeCompare(code) {
  const s = String(code || "").trim().replace(/^#/, "");
  if (!s) return "";
  if (/^\d+$/.test(s)) return String(parseInt(s, 10));
  return s.toUpperCase();
}

function extractOrderCodeFromMovement(mv) {
  if (!mv) return "";
  if (mv.codigo_orden && String(mv.codigo_orden).trim()) return formatOrderCode(mv.codigo_orden);
  const m = String(mv.motivo || "").match(/orden\s*#\s*([A-Za-z0-9-]+)/i);
  return m && m[1] ? formatOrderCode(m[1]) : "";
}

function findOrderFromReference(orderId = "", orderCode = "") {
  const cleanId = String(orderId || "").trim();
  const cleanCode = normalizeOrderCodeCompare(orderCode);
  let order = cleanId ? getOrderById(cleanId) : null;
  if (!order && cleanCode) {
    order = (db && db.ordenes || []).find((o) => normalizeOrderCodeCompare(o && o.codigo_orden) === cleanCode) || null;
  }
  if (order) return { order, archivedEntry: null };

  const archivedEntry = (db && db.papelera_respaldo || []).find((p) => {
    if (!p || p.tipo_entidad !== "orden") return false;
    if (cleanId && String(p.id_entidad || "") === cleanId) return true;
    const dCode = normalizeOrderCodeCompare(p.datos && p.datos.codigo_orden);
    if (cleanCode && dCode && dCode === cleanCode) return true;
    return false;
  }) || null;
  return { order: null, archivedEntry };
}

function renderOrderCodeLinkHtml(orderId, orderCode, opts = {}) {
  const code = formatOrderCode(orderCode || "");
  if (!code) return "";
  const safeId = escapeHtml(String(orderId || "")).replace(/'/g, "&#39;");
  const safeCode = escapeHtml(code).replace(/'/g, "&#39;");
  const safeMatId = escapeHtml(String(opts.materialId || "")).replace(/'/g, "&#39;");
  const fromKardexFlag = opts.fromKardex ? "true" : "false";
  const extraStyle = opts.style ? ` style="${opts.style}"` : "";
  return `<button type="button" class="order-code-tag order-code-tag--link"${extraStyle} onclick="event.stopPropagation(); openOrderFromReference('${safeId}', '${safeCode}', '${safeMatId}', ${fromKardexFlag})" title="Abrir Orden #${safeCode} y ver sus materiales y movimientos">#${escapeHtml(code)} <i class="fas fa-arrow-up-right-from-square order-code-link-ico"></i></button>`;
}

function openOrderFromReference(orderId = "", orderCode = "", highlightMaterialId = "", fromKardex = false) {
  const { order, archivedEntry } = findOrderFromReference(orderId, orderCode);
  if (order) {
    openOrderDetailModal(order.id_orden, {
      highlightMaterialId: String(highlightMaterialId || ""),
      fromKardex: Boolean(fromKardex)
    });
    return;
  }
  if (archivedEntry) {
    const d = archivedEntry.datos || {};
    const mats = Array.isArray(d.materiales_usados) ? d.materiales_usados : [];
    const matsHtml = mats.length
      ? `<div style="margin-top:8px; padding:8px 10px; border-radius:8px; background:#f8fafc; border:1px solid #e2e8f0; font-size:12px;">
           <strong>Materiales registrados en esa orden:</strong>
           <ul style="margin:5px 0 0 16px; padding:0;">${mats.map((m) => `<li>${escapeHtml(m.nombre || m.material_id)}: ${m.cantidad}${Number(m.merma) > 0 ? ` (+${m.merma} merma)` : ""} ${escapeHtml(m.unidad || "")}</li>`).join("")}</ul>
         </div>`
      : "";
    Swal.fire({
      icon: "info",
      title: `Orden #${escapeHtml(d.codigo_orden || orderCode)} está en Papelera`,
      html: `
        <div style="text-align:left; font-size:13px; line-height:1.45;">
          <div><strong>Trabajo:</strong> ${escapeHtml(d.titulo_trabajo || archivedEntry.etiqueta || "—")}</div>
          <div><strong>Cliente:</strong> ${escapeHtml(d.nombre_cliente || "—")}</div>
          <div><strong>Eliminada:</strong> ${escapeHtml(archivedEntry.fecha_eliminacion || "—")} por ${escapeHtml(archivedEntry.eliminado_por || "—")}</div>
          ${matsHtml}
        </div>
      `,
      showCancelButton: isManager(currentUser),
      confirmButtonText: isManager(currentUser) ? "Abrir Papelera" : "Entendido",
      cancelButtonText: "Cerrar",
      confirmButtonColor: "#542b5e"
    }).then((res) => {
      if (res.isConfirmed && isManager(currentUser) && typeof openRecycleBinModal === "function") {
        openRecycleBinModal();
      }
    });
    return;
  }
  showToast(`No se encontró la Orden #${orderCode || orderId} en los registros actuales.`, "warn");
}

function goToOrderInOrdersTab(orderId) {
  const o = getOrderById(orderId);
  if (!o) {
    showToast("La orden ya no está disponible.", "warn");
    return;
  }
  closeModal();
  const orderDate = o.fecha_entrega || o.fecha_toma_pedido || o.fecha_ingreso;
  if (!matchesGlobalDateRange(orderDate)) {
    globalDateFrom = "";
    globalDateTo = "";
    const fEl = document.getElementById("global-date-from");
    const tEl = document.getElementById("global-date-to");
    if (fEl) fEl.value = "";
    if (tEl) tEl.value = "";
  }
  if (globalSearchQuery) {
    globalSearchQuery = "";
    const gInp = document.getElementById("global-search-input");
    if (gInp) gInp.value = "";
    const cBtn = document.getElementById("clear-search-btn");
    if (cBtn) cBtn.classList.add("hidden");
  }
  if (isManager(currentUser)) {
    ordersCategoryFilter = "todas";
    ordersAssigneeFilter = "todos";
    if (o.estado === "entregado" || o.estado === "anulado") {
      ordersStateFilter = o.estado;
      if (ordersViewMode === "kanban") ordersViewMode = "cards";
    } else if (ordersStateFilter !== "activos" && ordersStateFilter !== "todas" && ordersStateFilter !== o.estado) {
      ordersStateFilter = "activos";
    }
    navigateTab("ordenes");
  } else {
    myTrayFilter = (o.estado === "listo" || o.estado === "entregado") ? "terminados" : "activos";
    navigateTab("mi_bandeja");
  }
  setTimeout(() => {
    const el = document.querySelector(`[data-order-id="${o.id_orden}"]`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.remove("order-card--flash-highlight");
      void el.offsetWidth;
      el.classList.add("order-card--flash-highlight");
      setTimeout(() => el.classList.remove("order-card--flash-highlight"), 2800);
    }
  }, 80);
}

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
function closeModal() {
  const root = document.getElementById("modal-root");
  if (root) root.innerHTML = "";
  if (pendingAutoAppRefreshVersion) {
    pendingAutoAppRefreshVersion = "";
    setTimeout(() => { if (!isAnyModalOpen()) forceAppRefresh(true, { fromDeferredRemote: true }); }, 900);
  }
}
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

async function uploadMediaSmart(base64OrFile, subfolder = "referencia", prefix = "media", ext = "jpg", extraMeta = null) {
  if (!GAS_API_URL) return { url: typeof base64OrFile === "string" ? base64OrFile : "", storedInDrive: false };
  if (typeof File !== "undefined" && (base64OrFile instanceof File || base64OrFile instanceof Blob)) {
    if (typeof uploadMediaBinaryToCloudflare === "function" && GAS_API_URL.includes("workers.dev")) {
      const binRes = await uploadMediaBinaryToCloudflare(base64OrFile, { subfolder, prefix, ext, ...(extraMeta || {}) });
      if (binRes && binRes.url) return binRes;
    }
    const b64 = await readVideoFileAsDataUrl(base64OrFile);
    return uploadMediaSmart(b64, subfolder, prefix, ext, extraMeta);
  }
  try {
    const res = await callGasApi({
      action: "upload_media",
      base64: base64OrFile,
      subfolder: subfolder,
      fileName: `${prefix}_${Date.now()}.${ext}`,
      ...(extraMeta || {})
    }, 35000);
    if (res && res.success && res.data && res.data.url) {
      return { url: res.data.url, storedInDrive: true, isVideo: Boolean(res.data.isVideo) };
    }
  } catch (e) {}
  return { url: base64OrFile, storedInDrive: false };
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
      materiales_ciclo_meta: {},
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
      { id_usuario: "USR-MOISES", nombre: "Moises Gonzalez", rol: "admin", rol_label: "Administrador", especialidad: "Administración del Sistema, Perfiles y Respaldos", pin: "", has_pin: true, telefono: "", activo: true, fecha_ingreso: today },
      { id_usuario: "USR-ANTONELA", nombre: "Antonela García", rol: "jefe", rol_label: "Jefe / Dirección", especialidad: "Dirección Creativa, Órdenes, Inventario y Finanzas", pin: "", has_pin: true, telefono: "", activo: true, fecha_ingreso: today },
      { id_usuario: "USR-MILENA", nombre: "Milena Rísquez", rol: "jefe", rol_label: "Jefe / Dirección", especialidad: "Dirección Operativa, Producción, Costos y Entregas", pin: "", has_pin: true, telefono: "", activo: true, fecha_ingreso: today },
      { id_usuario: "USR-JESUS", nombre: "Jesús", rol: "jefe", rol_label: "Jefe / Dirección", especialidad: "Pruebas, Control Operativo, Inventario y Mejoras", pin: "", has_pin: true, telefono: "", activo: true, fecha_ingreso: today },
      { id_usuario: "USR-VALENTINA", nombre: "Valentina", rol: "colaborador", rol_label: "Colaboradora Taller", especialidad: "Diseño, Corte, Armado y Producción Creativa", pin: "", has_pin: true, telefono: "", activo: true, fecha_ingreso: today }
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
    usuarios: (Array.isArray(saved.usuarios) && saved.usuarios.length ? saved.usuarios : init.usuarios).map((u) => ({
      ...u,
      pin: "",
      has_pin: u && u.has_pin !== undefined ? Boolean(u.has_pin) : true
    })),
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
  if (!db.config.materiales_ciclo_meta || typeof db.config.materiales_ciclo_meta !== "object") db.config.materiales_ciclo_meta = {};
  db.materiales.forEach((m) => applyLifecycleFieldsToMaterial(m, db.config.materiales_ciclo_meta));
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
  o.responsables_ids = getOrderAssigneeIds(o);
  if (o.responsables_ids.length) {
    o.responsable_id = o.responsables_ids.join(",");
    if (!o.responsable_nombre) o.responsable_nombre = formatOrderAssigneesLabel(o);
  }
  recalcOrderFinancials(o);
}

function getOrderAssigneeIds(o) {
  if (!o) return [];
  const rawList = Array.isArray(o.responsables_ids) && o.responsables_ids.length
    ? o.responsables_ids
    : String(o.responsable_id || "").split(",");
  const seen = new Set();
  const out = [];
  rawList.forEach((id) => {
    const clean = String(id || "").trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  });
  return out;
}

function isOrderAssignedToUser(o, userId) {
  if (!o || !userId) return false;
  return getOrderAssigneeIds(o).includes(String(userId).trim());
}

function formatOrderAssigneesLabel(o) {
  const ids = getOrderAssigneeIds(o);
  if (!ids.length) return (o && o.responsable_nombre) || "Sin asignar";
  const names = ids.map((id) => {
    const u = getUserById(id);
    return u ? u.nombre : "";
  }).filter(Boolean);
  if (names.length) return names.join(" + ");
  return (o && o.responsable_nombre) || "Sin asignar";
}

function applyOrderAssignees(o, idsList) {
  if (!o) return;
  const seen = new Set();
  const cleanIds = [];
  (Array.isArray(idsList) ? idsList : [idsList]).forEach((id) => {
    const s = String(id || "").trim();
    if (s && !seen.has(s)) {
      seen.add(s);
      cleanIds.push(s);
    }
  });
  o.responsables_ids = cleanIds;
  o.responsable_id = cleanIds.join(",");
  o.responsable_nombre = formatOrderAssigneesLabel({ responsables_ids: cleanIds, responsable_id: o.responsable_id, responsable_nombre: o.responsable_nombre });
}

function isOrderPendingInTray(o) {
  return Boolean(o && !["listo", "entregado", "anulado"].includes(o.estado));
}

function renderAssigneePickerChips(inputName, selectedIds, badgeId) {
  const activeUsers = (db.usuarios || []).filter((u) => u.activo !== false);
  const selSet = new Set((selectedIds || []).map((x) => String(x)));
  const count = selSet.size;
  return `
    <div class="team-picker-wrap">
      <div class="team-picker-grid">
        ${activeUsers.map((u) => {
          const checked = selSet.has(String(u.id_usuario));
          return `
            <label class="team-chip ${checked ? "is-selected" : ""}">
              <input type="checkbox" name="${escapeHtml(inputName)}" value="${escapeHtml(u.id_usuario)}" ${checked ? "checked" : ""} onchange="syncTeamPickerVisual(this, '${escapeHtml(badgeId)}')" />
              <span class="team-chip-avatar">${escapeHtml(getUserInitials(u.nombre))}</span>
              <span class="team-chip-meta">
                <strong>${escapeHtml(u.nombre)}</strong>
                <small>${escapeHtml(u.rol_label || u.rol)}</small>
              </span>
              <i class="fas fa-check team-chip-check"></i>
            </label>
          `;
        }).join("")}
      </div>
      <div id="${escapeHtml(badgeId)}" class="team-picker-status">
        ${count > 1
          ? `<span class="badge badge--berry"><i class="fas fa-users"></i> Trabajo en equipo (${count} personas)</span>`
          : count === 1
            ? `<span style="font-size:11.5px; color:var(--text-muted);"><i class="fas fa-user-check"></i> 1 persona asignada · Toca más perfiles para trabajar en equipo</span>`
            : `<span style="font-size:11.5px; color:#d97706;"><i class="fas fa-exclamation-triangle"></i> Selecciona al menos 1 responsable</span>`}
      </div>
    </div>
  `;
}

function syncTeamPickerVisual(checkbox, badgeId) {
  const wrap = checkbox && checkbox.closest(".team-picker-wrap");
  if (!wrap) return;
  const label = checkbox.closest(".team-chip");
  if (label) label.classList.toggle("is-selected", Boolean(checkbox.checked));
  const checkedCount = wrap.querySelectorAll('input[type="checkbox"]:checked').length;
  const badgeEl = badgeId ? document.getElementById(badgeId) : wrap.querySelector(".team-picker-status");
  if (badgeEl) {
    badgeEl.innerHTML = checkedCount > 1
      ? `<span class="badge badge--berry"><i class="fas fa-users"></i> Trabajo en equipo (${checkedCount} personas)</span>`
      : checkedCount === 1
        ? `<span style="font-size:11.5px; color:var(--text-muted);"><i class="fas fa-user-check"></i> 1 persona asignada · Toca más perfiles para trabajar en equipo</span>`
        : `<span style="font-size:11.5px; color:#d97706;"><i class="fas fa-exclamation-triangle"></i> Selecciona al menos 1 responsable</span>`;
  }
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
  if (!GAS_API_URL) throw new Error("URL del servidor nube no configurada.");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  const isCf = GAS_API_URL.toLowerCase().includes("workers.dev");
  const action = String((payloadObj && payloadObj.action) || "");
  const isPublicAction = action === "ping" || action === "get_login_profiles" || action === "auth_login";
  const token = !isPublicAction && typeof getBauhausAuthToken === "function" ? getBauhausAuthToken() : "";
  const reqBody = token ? { ...payloadObj, authToken: token } : payloadObj;
  const headers = { "Content-Type": isCf ? "application/json" : "text/plain;charset=utf-8" };
  if (isCf && token) headers["Authorization"] = `Bearer ${token}`;

  try {
    const res = await fetch(GAS_API_URL, {
      method: "POST",
      redirect: "follow",
      headers,
      body: JSON.stringify(reqBody),
      signal: ctrl.signal
    });
    const text = await res.text();
    let parsed = null;
    try { parsed = JSON.parse(text); } catch (e) {}

    if (res.status === 401 && isCf) {
      if (action !== "auth_login" && typeof handleExpiredAuthSession === "function") {
        handleExpiredAuthSession((parsed && parsed.error) || "Tu sesión expiró.");
      }
      const err = new Error((parsed && parsed.error) || "Sesión expirada o credenciales inválidas.");
      err.status = 401;
      err.code = (parsed && parsed.code) || "AUTH_REQUIRED";
      throw err;
    }
    if (res.status === 429) {
      const err = new Error((parsed && parsed.error) || "Demasiados intentos fallidos. Espera unos minutos.");
      err.status = 429;
      err.retryAfter = parsed && parsed.retryAfter;
      throw err;
    }
    if (res.status === 403 && isCf) {
      const err = new Error((parsed && parsed.error) || "No tienes permisos para realizar esta acción.");
      err.status = 403;
      throw err;
    }
    if ((res.status === 413 || res.status === 415) && isCf) {
      const err = new Error((parsed && parsed.error) || "Archivo rechazado por tipo o tamaño no permitido.");
      err.status = res.status;
      throw err;
    }
    if (!isCf && (res.status === 401 || res.status === 403 || /^\s*<(!doctype\s+)?html/i.test(text))) {
      throw new Error("Google bloqueó el acceso (401/Login). Verifica permisos de Apps Script.");
    }
    if (!parsed) {
      throw new Error("Respuesta no válida del servidor.");
    }
    return parsed;
  } catch (err) {
    if (err && err.name === "AbortError") throw new Error("Tiempo de espera agotado al contactar el servidor.");
    if (String(err && err.message || "").toLowerCase().includes("failed to fetch")) {
      throw new Error("No se pudo conectar (CORS/Red). Verifica tu conexión a internet.");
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
    if (!base.config.materiales_ciclo_meta || typeof base.config.materiales_ciclo_meta !== "object") base.config.materiales_ciclo_meta = {};
    if (!base.config.wa_templates) base.config.wa_templates = { ...DEFAULT_WA_TEMPLATES };
  }

  if (Array.isArray(remote.usuarios) && remote.usuarios.length) {
    base.usuarios = remote.usuarios.map((u) => ({
      ...u,
      pin: "",
      has_pin: u.has_pin !== undefined ? Boolean(u.has_pin) : true,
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
    const cicloMetaMap = (base.config && base.config.materiales_ciclo_meta) || {};
    base.materiales = remote.materiales
      .filter((m) => m && (m.id_material || m.nombre))
      .map((m) => {
        const invType = getMaterialInventoryType(m);
        const cleanMat = {
          ...m,
          codigo: String(m.codigo || "").trim(),
          tipo_inventario: invType,
          stock_actual: Number(m.stock_actual) || 0,
          stock_minimo: Number(m.stock_minimo) || 0,
          costo_unitario: Number(m.costo_unitario) || 0,
          ultima_actualizacion: cleanDateISO(m.ultima_actualizacion || "", false),
          activo: m.activo !== false && String(m.activo).toLowerCase() !== "false"
        };
        applyLifecycleFieldsToMaterial(cleanMat, cicloMetaMap);
        return cleanMat;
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
        cantidad: (c.cantidad === "" || c.cantidad === null || c.cantidad === undefined) ? 0 : Math.max(0, Number(c.cantidad) || 0),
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
      materiales_ciclo_meta: { ...(sCfg.materiales_ciclo_meta || {}), ...(lCfg.materiales_ciclo_meta || {}) },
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
  updateCloudSyncBadge("syncing", "Guardando en Nube...");

  let syncedOk = false;
  try {
    let effectiveForce = Boolean(forceFull || forceFullCloudResetPending);
    for (let attempt = 0; attempt < 3; attempt++) {
      const fullSerialized = serializeDbForSheets(db);
      const deltaPayload = {};
      const changedTabs = [];
      const restrictedForColab = !isManager(currentUser)
        ? new Set(["usuarios", "finanzas", "cuentas_por_pagar", "papelera_respaldo", "config_sistema"])
        : null;

      Object.keys(fullSerialized).forEach((k) => {
        if (restrictedForColab && restrictedForColab.has(k)) return;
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
        updateCloudSyncBadge("online", `Nube · ${lastCloudSyncTime}`);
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
        explicitDeletedIds: explicitDeletedIds || {},
        reason: attempt > 0 ? `${reason} (fusionado)` : reason,
        actor: currentUser ? currentUser.nombre : "Sistema",
        sessionUserId: currentUser ? currentUser.id_usuario : "",
        appVersion: CURRENT_APP_VERSION,
        deviceId: typeof getBauhausDeviceId === "function" ? getBauhausDeviceId() : ""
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
        const prevBitIds = snapshotCurrentBitacoraIds();
        const serverDb = mergeServerStateWithLocal(res.data.serverState);
        lastKnownCloudRevision = Number(res.data.revision) || lastKnownCloudRevision;
        safeStorageSet(CLOUD_REV_KEY, String(lastKnownCloudRevision));
        const serverSer = serializeDbForSheets(serverDb);
        Object.keys(serverSer).forEach((k) => { lastSyncedTabHashes[k] = quickStrHash(JSON.stringify(serverSer[k])); });
        baseRecordDigests = snapshotBaseDigestsFromDb(serverDb);
        saveSyncMeta();
        if (currentUser && !isInitialCloudHydrating) detectAndNotifyNewBitacoraEvents(prevBitIds);
        if (currentUser && !isAnyModalOpen()) renderApp();
        continue;
      }

      lastKnownCloudRevision = Number(res.data.revision) || lastKnownCloudRevision;
      safeStorageSet(CLOUD_REV_KEY, String(lastKnownCloudRevision));
      // Nunca retener PINs en texto plano en memoria ni localStorage tras guardar en servidor
      if (Array.isArray(db.usuarios) && db.usuarios.some((u) => u && u.pin)) {
        db.usuarios.forEach((u) => { if (u) { u.pin = ""; u.has_pin = true; } });
        persistDbLocalSafe(db);
      }
      const cleanSer = serializeDbForSheets(db);
      Object.keys(cleanSer).forEach((k) => { lastSyncedTabHashes[k] = quickStrHash(JSON.stringify(cleanSer[k])); });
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
      updateCloudSyncBadge("online", `Nube · ${lastCloudSyncTime}`);
      syncedOk = true;
      break;
    }

    if (!syncedOk) {
      updateCloudSyncBadge("pending", "Reintentando subida...");
      scheduleCloudRetry();
    }
  } catch (err) {
    lastCloudSyncError = String(err && err.message ? err.message : err);
    if (err && (err.status === 401 || err.status === 403)) {
      updateCloudSyncBadge("error", err.status === 401 ? "Sesión expirada" : "Sin permisos");
    } else {
      updateCloudSyncBadge("error", "Error Nube (reintentando)");
      scheduleCloudRetry();
    }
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
      if (isAnyModalOpen()) {
        pendingAutoAppRefreshVersion = remoteForcedVer;
        showToast("Actualización lista: se aplicará al cerrar esta ventana.", "ok");
        return false;
      }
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
  if (GAS_API_URL.toLowerCase().includes("workers.dev") && typeof getBauhausAuthToken === "function" && !getBauhausAuthToken()) {
    return false;
  }
  if (hasUnsyncedLocalChanges && !opts.ignoreDirty) {
    // Nunca dejar cambios locales pendientes trabados al recargar: disparar subida automática
    if (!cloudPushDebounceTimer) flushCloudPush(false, "Subida automática de pendientes");
    return false;
  }
  if (silent && !opts.bypassModalGuard && isAnyModalOpen()) return false;

  const pullStartTs = Date.now();
  try {
    const reqSinceRev = (!opts.forceRead && lastKnownCloudRevision > 0) ? lastKnownCloudRevision : undefined;
    const res = await callGasApi({
      action: "sync_all",
      sinceRev: reqSinceRev,
      sessionUserId: currentUser ? currentUser.id_usuario : "",
      actor: currentUser ? currentUser.nombre : "",
      appVersion: CURRENT_APP_VERSION,
      deviceId: typeof getBauhausDeviceId === "function" ? getBauhausDeviceId() : ""
    }, 22000);
    if (!res || !res.success || !res.data) return false;

    if (res.data.unchanged || res.data.busy) {
      hasSyncedFromCloudOnce = true;
      saveSyncMeta();
      updateCloudSyncBadge("online", lastCloudSyncTime && lastCloudSyncTime !== "Conectado" ? `Nube · ${lastCloudSyncTime}` : "Nube Conectada");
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

    const prevBitIds = snapshotCurrentBitacoraIds();
    const hadBaselineBitacora = knownBitacoraIdsSet !== null;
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
    updateCloudSyncBadge("online", `Nube · ${lastCloudSyncTime}`);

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
      if (isInitialCloudHydrating || !hadBaselineBitacora) {
        seedKnownBitacoraIds();
      } else {
        detectAndNotifyNewBitacoraEvents(prevBitIds);
      }
      updateNotificationBell();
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

async function forceAppRefresh(clearLocalDbCache = true, opts = {}) {
  if (!opts.ignoreModalGuard && isAnyModalOpen()) {
    pendingAutoAppRefreshVersion = pendingAutoAppRefreshVersion || "PENDING_REFRESH";
    if (!opts.fromDeferredRemote) showToast("Cierra el formulario abierto para aplicar la actualización sin perder tus datos.", "warn");
    return;
  }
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
      floatPill.textContent = status === "error" ? "⚠️ Error nube (toca aquí)" : "☁️ Guardando en Nube...";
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

  const srcUsers = Array.isArray(window.__publicLoginProfiles) && window.__publicLoginProfiles.length
    ? window.__publicLoginProfiles
    : (db.usuarios || []);
  const activeUsers = srcUsers.filter((u) => u && u.activo !== false);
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
  const hasToken = typeof getBauhausAuthToken === "function" ? Boolean(getBauhausAuthToken()) : false;
  const banner = document.getElementById("login-resume-banner");
  const rName = document.getElementById("login-resume-name");
  if (savedSess && savedSess.id_usuario && (!GAS_API_URL.toLowerCase().includes("workers.dev") || hasToken)) {
    const found = activeUsers.find((u) => u.id_usuario === savedSess.id_usuario);
    if (found && banner && rName) { rName.textContent = found.nombre; banner.classList.remove("hidden"); }
    else if (banner) banner.classList.add("hidden");
  } else if (banner) banner.classList.add("hidden");
}

function prefillLoginUserById(uid) {
  const list = Array.isArray(window.__publicLoginProfiles) && window.__publicLoginProfiles.length
    ? window.__publicLoginProfiles
    : (db.usuarios || []);
  const u = list.find((x) => x && x.id_usuario === uid) || getUserById(uid);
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

async function handleManualLogin(e) {
  if (e) e.preventDefault();
  const rawName = (document.getElementById("login-username-input")?.value || "").trim();
  const normIn = normalizeText(rawName);
  const rawPin = (document.getElementById("login-pin-input")?.value || "").trim();
  const remember = Boolean(document.getElementById("login-remember-me")?.checked);
  if (!normIn || !rawPin) {
    Swal.fire({ icon: "warning", title: "Campos requeridos", text: "Ingresa tu nombre de usuario y tu PIN personal." });
    return;
  }
  const btn = document.querySelector("#login-form button[type='submit']");
  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verificando...'; }
  try {
    if (!GAS_API_URL) {
      Swal.fire({ icon: "error", title: "Servidor no configurado", text: "Conecta el servidor seguro de Bauhaus Craft para iniciar sesión." });
      return;
    }
    const knownProfiles = Array.isArray(window.__publicLoginProfiles) && window.__publicLoginProfiles.length
      ? window.__publicLoginProfiles
      : (db.usuarios || []);
    const candidate = knownProfiles.find((u) => u && u.activo !== false && (normalizeText(u.nombre) === normIn || normalizeText(u.nombre).startsWith(normIn)));
    const res = await callGasApi({
      action: "auth_login",
      userId: candidate ? candidate.id_usuario : "",
      username: rawName,
      pin: rawPin,
      deviceId: typeof getBauhausDeviceId === "function" ? getBauhausDeviceId() : "",
      appVersion: CURRENT_APP_VERSION
    }, 18000);
    if (!res || !res.success || !res.data || !res.data.authToken || !res.data.user) {
      throw new Error((res && res.error) || "Usuario o PIN incorrecto.");
    }
    if (typeof setBauhausAuthToken === "function") setBauhausAuthToken(res.data.authToken, remember);
    const pinInp = document.getElementById("login-pin-input");
    if (pinInp) pinInp.value = "";
    const authUser = { ...res.data.user, pin: "", has_pin: true };
    if (Array.isArray(db.usuarios)) {
      const idx = db.usuarios.findIndex((x) => x && x.id_usuario === authUser.id_usuario);
      if (idx >= 0) db.usuarios[idx] = { ...db.usuarios[idx], ...authUser, pin: "", has_pin: true };
      else db.usuarios.push(authUser);
    }
    await enterWorkspace(authUser, remember, true);
  } catch (err) {
    const isRateLimit = err && err.status === 429;
    Swal.fire({
      icon: isRateLimit ? "warning" : "error",
      title: isRateLimit ? "Acceso temporalmente bloqueado" : "Acceso denegado",
      text: (err && err.message) || "Verifica tu usuario y PIN.",
      confirmButtonColor: "#542b5e"
    });
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Entrar al Taller'; }
  }
}

function resumePreviousSession() {
  const saved = safeJsonParse(localStorage.getItem(SESSION_KEY), null);
  const hasToken = typeof getBauhausAuthToken === "function" ? Boolean(getBauhausAuthToken()) : false;
  if (GAS_API_URL.toLowerCase().includes("workers.dev") && !hasToken) {
    showToast("Ingresa tu PIN para activar tu sesión segura.", "info");
    if (saved && saved.nombre) prefillLoginUser(saved.nombre);
    return;
  }
  const user = saved && (db.usuarios || []).find((u) => u.id_usuario === saved.id_usuario && u.activo !== false);
  if (user) enterWorkspace(user, true, false);
}

async function enterWorkspace(user, persist = true, isManualLogin = false) {
  currentUser = user;
  if (isManualLogin) {
    lastManualLoginTs = Date.now();
    pendingLoginAbsorbForceLogout = true;
  }
  if (persist) safeStorageSet(SESSION_KEY, JSON.stringify({ id_usuario: user.id_usuario, nombre: user.nombre, ts: Date.now() }));
  document.getElementById("login-view").classList.add("hidden");
  document.getElementById("workspace").classList.remove("hidden");
  document.getElementById("bc-bot-fab")?.classList.remove("hidden");

  document.getElementById("active-user-label").textContent = user.nombre;
  document.getElementById("sidebar-user-name").textContent = user.nombre;
  document.getElementById("sidebar-user-role").textContent = user.rol_label || user.rol;

  activeTab = isManager(user) ? "inicio" : "mi_bandeja";
  updateTopbarRateLabel();
  updateCloudSyncBadge(GAS_API_URL ? "online" : "local", GAS_API_URL ? (GAS_API_URL.includes("workers.dev") ? "Nube Cloudflare" : "Sheets Conectado") : "Modo Local (Conectar)");
  if (typeof reportBauhausDeviceSession === "function") reportBauhausDeviceSession(user, isManualLogin);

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

  seedKnownBitacoraIds();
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
  const hadTok = typeof getBauhausAuthToken === "function" ? getBauhausAuthToken() : "";
  if (hadTok && GAS_API_URL && GAS_API_URL.toLowerCase().includes("workers.dev")) {
    callGasApi({ action: "auth_logout", sessionToken: sessionStorage.getItem("BAUHAUS_CRAFT_SESSION_TOKEN_V1") || "" }, 5000).catch(() => {});
  }
  currentUser = null;
  knownBitacoraIdsSet = null;
  safeStorageRemove(SESSION_KEY);
  if (typeof clearBauhausAuthToken === "function") clearBauhausAuthToken();
  clearInterval(liveTickerInterval);
  clearInterval(cloudPollInterval);
  clearTimeout(cloudRetryTimer);
  dismissLiveActivityBanner();
  renderLoginScreen();
  if (typeof loadPublicLoginProfiles === "function") loadPublicLoginProfiles();
}

function getAllowedTabsForUser(user) {
  const myCount = (db.ordenes || []).filter((o) => isOrderAssignedToUser(o, user.id_usuario) && isOrderPendingInTray(o)).length;
  const activeOrders = (db.ordenes || []).filter((o) => o.estado !== "entregado" && o.estado !== "anulado").length;
  const lowStockCount = (db.materiales || []).filter((m) => isMaterialAlerting(m)).length + getActiveTempOrderShortages().length;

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
   5. RENDER PRINCIPAL + MOTOR DE NOTIFICACIONES EN VIVO (BITÁCORA Y CAMBIOS) + CRONÓMETROS
   ============================================================================ */
function parseBitacoraTimestamp(str) {
  if (!str) return 0;
  const parsed = Date.parse(String(str).trim().replace(" ", "T"));
  return Number.isFinite(parsed) ? parsed : 0;
}

function getLocalNotifReadsMap(userId) {
  if (!userId) return {};
  const all = safeJsonParse(localStorage.getItem(NOTIF_READS_KEY), {});
  return (all && typeof all === "object" && all[userId] && typeof all[userId] === "object") ? all[userId] : {};
}

function setLocalNotifReadTs(userId, orderIdOrAll, ts) {
  if (!userId || !orderIdOrAll) return;
  const all = safeJsonParse(localStorage.getItem(NOTIF_READS_KEY), {});
  const nextAll = (all && typeof all === "object") ? { ...all } : {};
  nextAll[userId] = { ...(nextAll[userId] || {}), [orderIdOrAll]: Number(ts) || Date.now() };
  safeStorageSet(NOTIF_READS_KEY, JSON.stringify(nextAll));
}

function getEffectiveBitacoraReadCutoff(userId, orderId) {
  const cloudReads = (db && db.config && db.config.bitacora_lecturas && db.config.bitacora_lecturas[userId]) || {};
  const localReads = getLocalNotifReadsMap(userId);
  return Math.max(
    Number(cloudReads[orderId]) || 0,
    Number(cloudReads.__all__) || 0,
    Number(localReads[orderId]) || 0,
    Number(localReads.__all__) || 0
  );
}

function markBitacoraOrderRead(orderId) {
  if (!currentUser || !orderId) return;
  const now = Date.now();
  if (!db.config.bitacora_lecturas) db.config.bitacora_lecturas = {};
  if (!db.config.bitacora_lecturas[currentUser.id_usuario]) db.config.bitacora_lecturas[currentUser.id_usuario] = {};
  db.config.bitacora_lecturas[currentUser.id_usuario][orderId] = now;
  setLocalNotifReadTs(currentUser.id_usuario, orderId, now);
  persistDbLocalSafe(db);
  updateNotificationBell();
}

function markAllBitacoraAlertsRead() {
  if (!currentUser) return;
  const now = Date.now();
  if (!db.config.bitacora_lecturas) db.config.bitacora_lecturas = {};
  if (!db.config.bitacora_lecturas[currentUser.id_usuario]) db.config.bitacora_lecturas[currentUser.id_usuario] = {};
  db.config.bitacora_lecturas[currentUser.id_usuario].__all__ = now;
  setLocalNotifReadTs(currentUser.id_usuario, "__all__", now);
  persistDbLocalSafe(db);
  updateNotificationBell();
  const dd = document.getElementById("notif-dropdown");
  if (dd && !dd.classList.contains("hidden")) {
    dd.classList.add("hidden");
    toggleNotificationsDropdown();
  }
  showToast("Notificaciones de bitácora marcadas como leídas.", "ok");
}

function snapshotCurrentBitacoraIds() {
  const ids = new Set();
  if (knownBitacoraIdsSet instanceof Set) {
    knownBitacoraIdsSet.forEach((id) => ids.add(id));
  }
  ((db && db.bitacora) || []).forEach((b) => {
    if (b && b.id_mensaje) ids.add(String(b.id_mensaje));
  });
  return ids;
}

function seedKnownBitacoraIds() {
  knownBitacoraIdsSet = new Set();
  ((db && db.bitacora) || []).forEach((b) => {
    if (b && b.id_mensaje) knownBitacoraIdsSet.add(String(b.id_mensaje));
  });
}

function isBitacoraEntryRelevantForUser(entry, user) {
  if (!entry || !user) return false;
  // Nunca notificar al propio autor por sus propios cambios/mensajes
  if (entry.autor_id && String(entry.autor_id) === String(user.id_usuario)) return false;
  // Dirección / Administración recibe alertas de TODAS las órdenes del taller
  if (isManager(user)) return true;
  // Colaboradores reciben alertas de las órdenes que tienen asignadas (individual o en equipo) o donde fueron mencionados/reasignados
  const o = entry.orden_id ? getOrderById(entry.orden_id) : null;
  if (o && isOrderAssignedToUser(o, user.id_usuario)) return true;
  const normUser = normalizeText(user.nombre || "");
  if (normUser && normalizeText(entry.mensaje || "").includes(normUser)) return true;
  return false;
}

function getBitacoraEventMeta(tipo) {
  const map = {
    estado:       { icon: "fa-arrow-right-arrow-left", color: "#0284c7", bg: "rgba(2,132,199,0.14)",   label: "Cambio de Fase" },
    edicion:      { icon: "fa-pen-to-square",          color: "#7c3aed", bg: "rgba(124,58,237,0.14)",  label: "Orden Modificada" },
    creacion:     { icon: "fa-plus-circle",            color: "#92365e", bg: "rgba(146,54,94,0.14)",   label: "Nueva Orden" },
    reasignacion: { icon: "fa-user-tag",               color: "#d97706", bg: "rgba(217,119,6,0.15)",   label: "Reasignación" },
    propuesta:    { icon: "fa-palette",                color: "#a21caf", bg: "rgba(162,28,175,0.14)",  label: "Propuesta WA" },
    materiales:   { icon: "fa-boxes-stacked",          color: "#0f766e", bg: "rgba(15,118,110,0.14)",  label: "Materiales" },
    pago:         { icon: "fa-dollar-sign",            color: "#059669", bg: "rgba(5,150,105,0.14)",   label: "Cobro / Abono" },
    media:        { icon: "fa-photo-film",             color: "#2563eb", bg: "rgba(37,99,235,0.14)",   label: "Multimedia" },
    entrega:      { icon: "fa-check-double",           color: "#059669", bg: "rgba(5,150,105,0.15)",   label: "Entregada" },
    anulacion:    { icon: "fa-ban",                    color: "#dc2626", bg: "rgba(220,38,38,0.14)",   label: "Anulada" },
    tiempo:       { icon: "fa-stopwatch",              color: "#0284c7", bg: "rgba(2,132,199,0.12)",   label: "Cronómetro" },
    nota:         { icon: "fa-comments",               color: "#0f766e", bg: "rgba(15,118,110,0.14)",  label: "Bitácora" }
  };
  return map[String(tipo || "nota").toLowerCase()] || map.nota;
}

function playNotificationChime() {
  if (!notifSoundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [659.25, 880]; // Mi5 -> La5 suave
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.25);
    });
    setTimeout(() => { try { ctx.close(); } catch (e) {} }, 600);
  } catch (e) {}
}

function toggleNotificationSound(e) {
  if (e) e.stopPropagation();
  notifSoundEnabled = !notifSoundEnabled;
  safeStorageSet(NOTIF_SOUND_KEY, notifSoundEnabled ? "on" : "off");
  if (notifSoundEnabled) playNotificationChime();
  const dd = document.getElementById("notif-dropdown");
  if (dd && !dd.classList.contains("hidden")) {
    dd.classList.add("hidden");
    toggleNotificationsDropdown();
  }
  showToast(notifSoundEnabled ? "🔊 Sonido de notificaciones activado." : "🔇 Sonido de notificaciones silenciado.", "ok");
}

async function requestBrowserNotificationPermission(e) {
  if (e) e.stopPropagation();
  if (typeof Notification === "undefined") {
    showToast("Este navegador no soporta notificaciones del dispositivo (seguirás viendo las alertas dentro de la app).", "warn");
    return false;
  }
  try {
    const perm = await Notification.requestPermission();
    const dd = document.getElementById("notif-dropdown");
    if (dd && !dd.classList.contains("hidden")) {
      dd.classList.add("hidden");
      toggleNotificationsDropdown();
    }
    if (perm === "granted") {
      playNotificationChime();
      dispatchNativeOsNotification({
        id_mensaje: "TEST-" + Date.now(),
        orden_id: "",
        codigo_orden: "",
        autor_nombre: "Bauhaus Craft",
        tipo_evento: "nota",
        mensaje: `¡Listo ${currentUser ? currentUser.nombre : ""}! Recibirás alertas en vivo de cada cambio de fase, edición y mensaje de bitácora.`
      }, 1);
      showToast("🔔 ¡Notificaciones activadas en este dispositivo!", "ok");
      return true;
    } else if (perm === "denied") {
      showToast("Las notificaciones están bloqueadas en el navegador. Actívalas en el candado de la barra de dirección.", "warn");
      return false;
    }
  } catch (err) {
    showToast("No se pudo activar permiso de notificaciones.", "warn");
  }
  return false;
}

function dispatchNativeOsNotification(entry, totalNew = 1) {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  const meta = getBitacoraEventMeta(entry.tipo_evento);
  const codeTag = entry.codigo_orden ? ` #${entry.codigo_orden}` : "";
  const extraCount = totalNew > 1 ? ` (+${totalNew - 1} más)` : "";
  const title = `Bauhaus Craft · ${meta.label}${codeTag}${extraCount}`;
  const body = `${entry.autor_nombre ? entry.autor_nombre + ": " : ""}${String(entry.mensaje || "").slice(0, 160)}`;
  const notifOpts = {
    body,
    icon: "./icon-192.png",
    badge: "./icon-192.png",
    tag: "bc-bitacora-" + (entry.id_mensaje || Date.now()),
    renotify: true,
    data: { orderId: entry.orden_id || "", url: "./" }
  };
  try {
    if ("serviceWorker" in navigator && navigator.serviceWorker.ready) {
      navigator.serviceWorker.ready
        .then((reg) => {
          if (reg && typeof reg.showNotification === "function") {
            return reg.showNotification(title, notifOpts);
          }
          new Notification(title, notifOpts);
        })
        .catch(() => {
          try { new Notification(title, notifOpts); } catch (e2) {}
        });
    } else {
      new Notification(title, notifOpts);
    }
  } catch (e) {}
}

function dismissLiveActivityBanner() {
  clearTimeout(liveActivityBannerTimer);
  const el = document.getElementById("live-activity-banner");
  if (el && typeof el.remove === "function") el.remove();
}

function showLiveActivityBanner(entry, totalNew = 1) {
  if (!entry || !document.body || typeof document.createElement !== "function") return;
  dismissLiveActivityBanner();
  const meta = getBitacoraEventMeta(entry.tipo_evento);
  const codeLabel = entry.codigo_orden ? `Orden #${escapeHtml(entry.codigo_orden)}` : "Taller Bauhaus Craft";
  const moreTag = totalNew > 1 ? ` <span class="badge badge--berry" style="font-size:10px; padding:2px 6px;">+${totalNew - 1} más</span>` : "";
  const div = document.createElement("div");
  div.id = "live-activity-banner";
  div.className = "live-activity-banner";
  div.innerHTML = `
    <div class="live-activity-banner__icon" style="background:${meta.bg}; color:${meta.color};"><i class="fas ${meta.icon}"></i></div>
    <div class="live-activity-banner__body" onclick="openLiveNotifOrder('${escapeHtml(entry.orden_id || "")}')">
      <div class="live-activity-banner__title">${escapeHtml(meta.label)} · ${codeLabel}${moreTag}</div>
      <div class="live-activity-banner__msg"><strong>${escapeHtml(entry.autor_nombre || "Equipo")}:</strong> ${escapeHtml(String(entry.mensaje || "").slice(0, 140))}</div>
      <div class="live-activity-banner__cta"><i class="fas fa-comments"></i> Clic para abrir bitácora</div>
    </div>
    <button type="button" class="live-activity-banner__close" onclick="dismissLiveActivityBanner()" title="Cerrar">×</button>
  `;
  document.body.appendChild(div);
  liveActivityBannerTimer = setTimeout(dismissLiveActivityBanner, 9500);
}

function openLiveNotifOrder(orderId) {
  dismissLiveActivityBanner();
  if (orderId && getOrderById(orderId)) {
    openBitacoraModal(orderId);
  }
}

function detectAndNotifyNewBitacoraEvents(prevIdsSet) {
  if (!currentUser || !db || !Array.isArray(db.bitacora)) return [];
  const baseline = prevIdsSet instanceof Set ? prevIdsSet : new Set();
  const newRelevant = [];
  db.bitacora.forEach((b) => {
    const id = String((b && b.id_mensaje) || "");
    if (!id) return;
    if (!baseline.has(id) && isBitacoraEntryRelevantForUser(b, currentUser)) {
      newRelevant.push(b);
    }
    if (knownBitacoraIdsSet instanceof Set) knownBitacoraIdsSet.add(id);
  });
  if (!newRelevant.length) return [];

  newRelevant.sort((a, b) => parseBitacoraTimestamp(b.fecha_hora) - parseBitacoraTimestamp(a.fecha_hora));
  const latest = newRelevant[0];
  playNotificationChime();
  showLiveActivityBanner(latest, newRelevant.length);
  dispatchNativeOsNotification(latest, newRelevant.length);

  const bellBtn = document.getElementById("btn-notifications");
  if (bellBtn) {
    bellBtn.classList.remove("bell-ringing");
    void bellBtn.offsetWidth;
    bellBtn.classList.add("bell-ringing");
    setTimeout(() => bellBtn.classList.remove("bell-ringing"), 1400);
  }
  return newRelevant;
}

function startLiveTicker() {
  clearInterval(liveTickerInterval);
  liveTickerInterval = setInterval(() => {
    document.querySelectorAll("[data-live-timer-order]").forEach((el) => {
      const o = getOrderById(el.getAttribute("data-live-timer-order"));
      if (o && o.inicio_activo_ts) el.textContent = formatTimerClock(o);
    });
  }, 1000);
  clearInterval(cloudPollInterval);
  backgroundPollTickCounter = 0;
  cloudPollInterval = setInterval(() => {
    if (!GAS_API_URL || !currentUser) return;
    if (document.hidden) {
      // Si el usuario activó notificaciones del dispositivo, consultar suavemente cada 45s en segundo plano
      const canBgNotify = typeof Notification !== "undefined" && Notification.permission === "granted";
      if (!canBgNotify) return;
      backgroundPollTickCounter++;
      if (backgroundPollTickCounter % 3 !== 0) return;
    }
    if (hasUnsyncedLocalChanges && !cloudPushInFlight && !cloudPushDebounceTimer) {
      flushCloudPush(false, "Sync automático");
    } else {
      pullFromCloud(true);
    }
  }, 15000);
}

function getSystemAlerts() {
  const alerts = [];
  const today = getTodayISO();

  // 1) NOTIFICACIONES DE BITÁCORA, CAMBIOS DE FASE Y MODIFICACIONES (individuales, más recientes primero)
  if (currentUser) {
    const unreadEvents = (db.bitacora || [])
      .filter((b) => {
        if (!b || !b.orden_id) return false;
        if (!isBitacoraEntryRelevantForUser(b, currentUser)) return false;
        const ts = parseBitacoraTimestamp(b.fecha_hora);
        const cutoff = getEffectiveBitacoraReadCutoff(currentUser.id_usuario, b.orden_id);
        return ts > cutoff;
      })
      .sort((a, b) => parseBitacoraTimestamp(b.fecha_hora) - parseBitacoraTimestamp(a.fecha_hora))
      .slice(0, 30);

    unreadEvents.forEach((b) => {
      const o = getOrderById(b.orden_id);
      const meta = getBitacoraEventMeta(b.tipo_evento);
      const code = (o && o.codigo_orden) || b.codigo_orden || "";
      const timeShort = String(b.fecha_hora || "").slice(11, 16) || String(b.fecha_hora || "").slice(0, 10);
      alerts.push({
        group: "bitacora",
        color: meta.color,
        bg: meta.bg,
        icon: meta.icon,
        title: `${meta.label}${code ? ` · #${code}` : ""} (${b.autor_nombre || "Equipo"})`,
        desc: `${String(b.mensaje || "").slice(0, 105)}${timeShort ? ` · ${timeShort}` : ""}`,
        action: () => {
          if (o) openBitacoraModal(o.id_orden);
          else markBitacoraOrderRead(b.orden_id);
        }
      });
    });
  }

  // 2) ENTREGAS HOY O VENCIDAS
  (db.ordenes || []).filter((o) => {
    if (o.estado === "entregado" || o.estado === "anulado" || !o.fecha_entrega || o.fecha_entrega > today) return false;
    if (currentUser && !isManager(currentUser) && !isOrderAssignedToUser(o, currentUser.id_usuario)) return false;
    return true;
  }).forEach((o) => {
    const overdue = o.fecha_entrega < today;
    alerts.push({
      group: "entregas",
      color: overdue ? "#dc2626" : "#92365e",
      bg: overdue ? "rgba(220,38,38,0.14)" : "rgba(146,54,94,0.14)",
      icon: "fa-clock",
      title: `${overdue ? "Vencida" : "Entrega HOY"}: #${o.codigo_orden}`,
      desc: `${o.titulo_trabajo} (${o.nombre_cliente}) · ${o.hora_entrega || ""}`,
      action: () => openOrderDetailModal(o.id_orden)
    });
  });

  // 3) STOCK BAJO, MATERIALES TEMPORALES Y DESGASTE / MANTENIMIENTO PREVENTIVO (solo Dirección/Admin o gestores de inventario)
  if (!currentUser || isManager(currentUser)) {
    getActiveTempOrderShortages().forEach((s) => {
      alerts.push({
        group: "stock",
        color: "#b45309",
        bg: "rgba(245,158,11,0.16)",
        icon: "fa-sparkles",
        title: `Material ocasional faltante: ${s.nombre}`,
        desc: `Orden #${s.order.codigo_orden} · Stock 0 · Faltan ${s.qty} ${s.unidad}${s.totalCost > 0 ? ` (~${fmtUsd(s.totalCost)})` : ""}.`,
        action: () => { materialsSubTab = "compras"; navigateTab("materiales"); }
      });
    });
    (db.materiales || []).filter((m) => m && m.activo !== false).forEach((m) => {
      const aInfo = getMaterialAlertInfo(m);
      const lc = aInfo.lifecycle;
      lc.activeCycles.forEach((c) => {
        if (c.status === "vencido") {
          alerts.push({
            group: "stock",
            color: "#dc2626",
            bg: "rgba(220,38,38,0.14)",
            icon: c.kind === "mantenimiento" ? "fa-screwdriver-wrench" : "fa-calendar-xmark",
            title: `${c.label}: ${m.nombre}`,
            desc: `${c.remainingLabel} (${c.dueLabel} ${formatShortDate(c.dueDate)} · ${c.durationLabel}${c.estCost > 0 ? ` · Est. ${fmtUsd(c.estCost)}` : ""}).`,
            action: () => { materialsSubTab = "alertas"; navigateTab("materiales"); }
          });
        } else if (c.status === "por_vencer") {
          alerts.push({
            group: "stock",
            color: "#d97706",
            bg: "rgba(245,158,11,0.16)",
            icon: "fa-hourglass-half",
            title: `${c.label}: ${m.nombre}`,
            desc: `${c.remainingLabel} (${c.dueLabel} ${formatShortDate(c.dueDate)} · ${c.durationLabel}).`,
            action: () => { materialsSubTab = "consumibles"; consumablesLifecycleFilter = "por_vencer"; navigateTab("materiales"); }
          });
        }
      });
      if (aInfo.isStockLow) {
        alerts.push({
          group: "stock",
          color: "#d97706",
          bg: "rgba(245,158,11,0.16)",
          icon: "fa-box-open",
          title: `Stock bajo: ${m.nombre}`,
          desc: `Quedan ${m.stock_actual} ${m.unidad} (mín. ${m.stock_minimo}).`,
          action: () => { materialsSubTab = "alertas"; navigateTab("materiales"); }
        });
      }
    });
  }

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
  const bitCount = alerts.filter((a) => a.group === "bitacora").length;
  window.__cachedAlerts = alerts;

  const notifSupported = typeof Notification !== "undefined";
  const perm = notifSupported ? Notification.permission : "unsupported";
  const pushBtnHtml = perm === "granted"
    ? `<span class="notif-push-pill notif-push-pill--ok"><i class="fas fa-check-circle"></i> Alertas activas</span>`
    : perm === "denied"
      ? `<span class="notif-push-pill notif-push-pill--warn" title="Habilítalas desde el candado de la barra de direcciones"><i class="fas fa-ban"></i> Bloqueadas</span>`
      : notifSupported
        ? `<button type="button" class="notif-action-btn notif-action-btn--primary" onclick="requestBrowserNotificationPermission(event)"><i class="fas fa-bell-concierge"></i> Activar en dispositivo</button>`
        : "";

  dd.innerHTML = `
    <div class="notif-dropdown-header">
      <span><i class="fas fa-bell"></i> Alertas y Bitácora</span>
      <span>${alerts.length}</span>
    </div>
    <div class="notif-dropdown-toolbar" onclick="event.stopPropagation()">
      ${pushBtnHtml}
      <button type="button" class="notif-action-btn" onclick="toggleNotificationSound(event)" title="Activar o silenciar sonido de alerta">
        <i class="fas ${notifSoundEnabled ? "fa-volume-high" : "fa-volume-xmark"}"></i> ${notifSoundEnabled ? "Sonido" : "Silencio"}
      </button>
      ${bitCount > 0 ? `<button type="button" class="notif-action-btn" onclick="markAllBitacoraAlertsRead()" title="Marcar todas las notas de bitácora como leídas"><i class="fas fa-check-double"></i> Leídas (${bitCount})</button>` : ""}
    </div>
    <div class="notif-dropdown-list">
      ${alerts.length === 0
        ? `<div style="padding:20px; text-align:center; color:var(--text-muted); font-size:12.5px;">Todo al día en Bauhaus Craft.</div>`
        : alerts.map((a, idx) => `
          <div class="notif-item ${a.group === "bitacora" ? "notif-item--bitacora" : ""}" onclick="triggerAlertAction(${idx})">
            <div class="notif-item-icon" style="background:${a.bg}; color:${a.color};"><i class="fas ${a.icon}"></i></div>
            <div style="flex:1; min-width:0;">
              <div style="font-size:12.5px; font-weight:700;">${escapeHtml(a.title)}</div>
              <div style="font-size:11.5px; color:var(--text-muted); line-height:1.35;">${escapeHtml(a.desc)}</div>
            </div>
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
  const myActive = activeOrders.filter((o) => isOrderAssignedToUser(o, currentUser.id_usuario) && isOrderPendingInTray(o));
  const urgentOrders = activeOrders.filter((o) => ["overdue", "today", "soon"].includes(getOrderUrgency(o).level));
  const lowMaterials = [...db.materiales.filter((m) => isMaterialAlerting(m)), ...getActiveTempOrderShortages()];
  const pendingShop = (db.lista_compras || []).filter((c) => !c.comprado);
  const totalDisp = getBalancesPorCuenta().totalLiquido;
  const totalCobrar = getTotalPendingReceivables();
  const hasDemoOrders = db.ordenes.some((o) => String(o.id_orden || "").includes("DEMO"));

  const tiles = [
    { title: "Mi Bandeja de Trabajo", desc: "Tus pedidos asignados con cronómetro exacto al segundo, materiales y fotos/videos.", icon: "fa-inbox", bg: "linear-gradient(135deg,#b24474,#92365e)", badge: `${myActive.length} en mesa`, cta: "Abrir mi bandeja", onclick: "navigateTab('mi_bandeja')" },
    { title: "Órdenes y Producción", desc: "Cotizaciones, multi-trabajos, entregas por horario, reasignación y pedidos anulados.", icon: "fa-clipboard-list", bg: "linear-gradient(135deg,#6e3b7a,#542b5e)", badge: `${activeOrders.length} activas`, cta: "Ver órdenes", onclick: "navigateTab('ordenes')" },
    { title: "Catálogo de Trabajos", desc: "Define tipos de trabajo (Por Cantidad o Unificado), precios sugeridos y recetas base.", icon: "fa-tags", bg: "linear-gradient(135deg,#9333ea,#6b21a8)", badge: `${db.plantillas_productos.length} trabajos`, cta: "Gestionar catálogo", onclick: "navigateTab('catalogo')" },
    { title: "Control de Inventario", desc: "Materiales Directos (por pedido), Insumos y Consumibles (stock mínimo), Material Ocasional y Kardex.", icon: "fa-boxes-stacked", bg: "linear-gradient(135deg,#a66aa8,#7b4680)", badge: lowMaterials.length ? `${lowMaterials.length} bajos` : `${getActiveMaterialsSorted("all").length} ítems`, badgeWarn: lowMaterials.length > 0, cta: "Abrir inventario", onclick: "materialsSubTab='contable'; navigateTab('materiales')" },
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
  const lowMaterials = [...db.materiales.filter((m) => isMaterialAlerting(m)), ...getActiveTempOrderShortages()];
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
                        <div><i class="fas ${getOrderAssigneeIds(o).length > 1 ? "fa-users" : "fa-user-pen"}"></i> ${escapeHtml(formatOrderAssigneesLabel(o))}</div>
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
  const lowMaterials = [...db.materiales.filter((m) => isMaterialAlerting(m)), ...getActiveTempOrderShortages()];
  const totalPendingCobro = getTotalPendingReceivables();
  const totalDisponible = getBalancesPorCuenta().totalLiquido;
  const totalMatValor = db.materiales.filter((m) => m.activo !== false && getMaterialInventoryType(m) === "contable").reduce((s, m) => s + (Number(m.stock_actual) || 0) * (Number(m.costo_unitario) || 0), 0);

  const teamLoadHtml = db.usuarios.filter((u) => u.activo !== false).map((u) => {
    const mine = activeOrders.filter((o) => isOrderAssignedToUser(o, u.id_usuario) && isOrderPendingInTray(o));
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
        <div><strong><i class="fas fa-triangle-exclamation" style="color:#d97706;"></i> Stock Bajo / Mantenimiento:</strong> Hay <strong>${lowMaterials.length} registro(s)</strong> que requieren reposición o mantenimiento preventivo.</div>
        <button type="button" class="btn btn--warning btn--sm" onclick="materialsSubTab='compras'; navigateTab('materiales');">Ver Lista de Compras</button>
      </div>
    ` : ""}

    <div class="kpi-grid">
      <div class="kpi-card" style="--kpi-accent:#542b5e; cursor:pointer;" onclick="navigateTab('ordenes')"><div class="kpi-icon"><i class="fas fa-clipboard-list"></i></div><div><div class="kpi-label">Órdenes Activas</div><div class="kpi-value">${activeOrders.length}</div><div class="kpi-sub">${dueToday.length} hoy/vencidas · ${runningOrders.length} activas</div></div></div>
      <div class="kpi-card" style="--kpi-accent:#059669; cursor:pointer;" onclick="navigateTab('finanzas')"><div class="kpi-icon"><i class="fas fa-vault"></i></div><div><div class="kpi-label">Disponibilidad Cajas</div><div class="kpi-value">${fmtUsd(totalDisponible)}</div><div class="kpi-sub">${fmtBs(totalDisponible)}</div></div></div>
      <div class="kpi-card" style="--kpi-accent:#92365e; cursor:pointer;" onclick="financesSubTab='cobrar'; navigateTab('finanzas')"><div class="kpi-icon"><i class="fas fa-hand-holding-dollar"></i></div><div><div class="kpi-label">Por Cobrar</div><div class="kpi-value">${fmtUsd(totalPendingCobro)}</div><div class="kpi-sub">Saldos de clientes</div></div></div>
      <div class="kpi-card" style="--kpi-accent:#a66aa8; cursor:pointer;" onclick="navigateTab('materiales')"><div class="kpi-icon"><i class="fas fa-boxes-stacked"></i></div><div><div class="kpi-label">Valor Inventario</div><div class="kpi-value">${fmtUsd(totalMatValor)}</div><div class="kpi-sub">${getActiveMaterialsSorted("all").length} insumos</div></div></div>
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
    if (!isOrderAssignedToUser(o, currentUser.id_usuario) || o.estado === "anulado") return false;
    // Al pasar a "5. Listo p/ Entregar" o "6. Entregado", sale automáticamente de la bandeja activa de trabajo
    if (myTrayFilter === "activos" && !isOrderPendingInTray(o)) return false;
    if (myTrayFilter === "terminados" && o.estado !== "entregado" && o.estado !== "listo") return false;
    if (q && !normalizeText(`${o.codigo_orden} ${o.titulo_trabajo} ${o.nombre_cliente} ${o.categoria} ${o.tematica} ${formatOrderAssigneesLabel(o)}`).includes(q)) return false;
    return true;
  }).sort((a, b) => (b.inicio_activo_ts ? 1 : 0) - (a.inicio_activo_ts ? 1 : 0) || String(a.fecha_entrega || "9999").localeCompare(String(b.fecha_entrega || "9999")));

  const activeCnt = db.ordenes.filter((o) => isOrderAssignedToUser(o, currentUser.id_usuario) && isOrderPendingInTray(o)).length;
  const doneCnt = db.ordenes.filter((o) => isOrderAssignedToUser(o, currentUser.id_usuario) && (o.estado === "listo" || o.estado === "entregado")).length;

  return `
    <div class="page-header">
      <div><h1 class="page-title"><i class="fas fa-inbox"></i> Mi Bandeja de Trabajo</h1><p class="page-subtitle">Trabajos pendientes asignados a <strong>${escapeHtml(currentUser.nombre)}</strong> (al terminar pasan a <em>Listo p/ Entregar</em> y salen de tu bandeja)</p></div>
      <div class="page-actions"><button type="button" class="btn btn--berry" onclick="openOrderModal()"><i class="fas fa-plus-circle"></i> Nueva Orden</button></div>
    </div>
    <div class="filter-bar">
      <button type="button" class="pill-tab ${myTrayFilter === "activos" ? "active" : ""}" onclick="myTrayFilter='activos'; renderApp();">En Mi Bandeja (${activeCnt})</button>
      <button type="button" class="pill-tab ${myTrayFilter === "terminados" ? "active" : ""}" onclick="myTrayFilter='terminados'; renderApp();">Historial Listos / Entregados (${doneCnt})</button>
    </div>
    ${myOrders.length === 0
      ? `<div class="card" style="text-align:center; padding:40px 20px; color:var(--text-muted);">${myTrayFilter === "activos" ? "🎉 ¡Bandeja despejada! No tienes trabajos pendientes en este momento." : "No tienes trabajos terminados en este rango."}</div>`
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
    if (ordersAssigneeFilter !== "todos" && !isOrderAssignedToUser(o, ordersAssigneeFilter)) return false;
    if (q && !normalizeText(`${o.codigo_orden} ${o.titulo_trabajo} ${o.nombre_cliente} ${o.telefono_cliente} ${o.categoria} ${o.tematica} ${formatOrderAssigneesLabel(o)} ${o.descripcion}`).includes(q)) return false;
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
      ? renderOrdersKanbanBoard(scoped.filter((o) => (ordersCategoryFilter === "todas" || o.categoria === ordersCategoryFilter) && (ordersAssigneeFilter === "todos" || isOrderAssignedToUser(o, ordersAssigneeFilter))))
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
    <article class="order-card ${borderClass}" data-order-id="${o.id_orden}" style="${o.estado === "anulado" ? "opacity:0.75; border-color:rgba(220,38,38,0.45);" : ""}">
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
          <span><i class="fas ${getOrderAssigneeIds(o).length > 1 ? "fa-users" : "fa-user-pen"}" style="${getOrderAssigneeIds(o).length > 1 ? "color:var(--bc-berry);" : ""}"></i> ${escapeHtml(formatOrderAssigneesLabel(o))}${getOrderAssigneeIds(o).length > 1 ? ` <span class="badge badge--berry" style="font-size:10px; padding:1px 6px;">Equipo (${getOrderAssigneeIds(o).length})</span>` : ""}</span>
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
            <button type="button" class="btn btn--outline btn--xs" onclick="openReassignOrderModal('${o.id_orden}')" title="Asignar / Trabajo en equipo"><i class="fas fa-people-arrows"></i></button>
            ${isTrayView && o.estado !== "listo" ? `<button type="button" class="btn btn--success btn--xs" onclick="markOrderReadyFromTray('${o.id_orden}')" title="Marcar Listo p/ Entregar y sacar de mi bandeja"><i class="fas fa-check-circle"></i> Terminar (Listo)</button>` : ""}
            ${o.saldo_pendiente > 0.01 ? `<button type="button" class="btn btn--success btn--xs" onclick="openOrderPaymentModal('${o.id_orden}')"><i class="fas fa-dollar-sign"></i> Cobrar (${fmtUsd(o.saldo_pendiente)})</button>` : ""}
            <button type="button" class="btn btn--outline btn--xs" onclick="openWhatsAppOrderModal('${o.id_orden}')" title="Enviar WhatsApp"><i class="fab fa-whatsapp" style="color:#16a34a;"></i></button>
            <button type="button" class="btn btn--outline btn--xs" onclick="openOrderModal('${o.id_orden}')" title="Editar"><i class="fas fa-pen"></i></button>
          ` : `
            ${o.estado !== "listo" ? `<button type="button" class="btn btn--outline btn--xs" onclick="moveOrderStageStep('${o.id_orden}', 1)"><i class="fas fa-forward"></i> Avanzar</button><button type="button" class="btn btn--success btn--xs" onclick="markOrderReadyFromTray('${o.id_orden}')" title="Marcar Listo p/ Entregar y sacar de tu bandeja"><i class="fas fa-check-circle"></i> Terminar (Listo)</button>` : ""}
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
                <tr data-order-id="${o.id_orden}">
                  <td>${renderOrderCodeLinkHtml(o.id_orden, o.codigo_orden)}</td>
                  <td><strong style="cursor:pointer;" onclick="openOrderDetailModal('${o.id_orden}')">${escapeHtml(o.titulo_trabajo)}</strong><div style="font-size:11.5px; color:var(--text-muted);">${escapeHtml(o.nombre_cliente)}</div></td>
                  <td>${escapeHtml(o.categoria)}</td>
                  <td>${escapeHtml(formatOrderAssigneesLabel(o))}</td>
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

            <div class="form-field form-field--full">
              <label><i class="fas fa-users" style="color:var(--bc-berry);"></i> Asignado a (1 o varias personas — Trabajo en equipo)</label>
              ${renderAssigneePickerChips("ord-responsables", existing ? getOrderAssigneeIds(existing) : [currentUser.id_usuario], "ord-team-status")}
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
                  ${db.plantillas_productos.filter((p) => p.activo !== false).map((p) => `<option value="${escapeHtml(p.id_plantilla)}">${escapeHtml(p.nombre)} · ${p.por_cantidad ? `Por ${escapeHtml(p.unidad_etiqueta || "und")}` : "Unificado"} (${fmtUsd(p.precio_sugerido)})</option>`).join("")}
                </select>
                <button type="button" class="btn btn--plum btn--xs" onclick="addFreeWorkItemToOrderModal()"><i class="fas fa-plus"></i> Trabajo Libre</button>
                <button type="button" class="btn btn--outline btn--xs" onclick="openQuickSaveTemplateFromOrderModal(-1)" title="Guardar este trabajo al Catálogo para futuras órdenes"><i class="fas fa-star" style="color:#d97706;"></i> Guardar en Catálogo</button>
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
                    <div style="font-size:11px; color:var(--text-muted);">Materiales de inventario (se descuentan en Producción) o <strong>Material Ocasional</strong> con precio manual que pasa a Compras y se guarda en tu historial con su último precio.</div>
                  </div>
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <button type="button" class="btn btn--plum btn--xs" onclick="addBomRowToOrderModal()"><i class="fas fa-plus"></i> Agregar Material</button>
                  <button type="button" class="btn btn--warning btn--xs" onclick="addTempBomRowToOrderModal()" title="Agregar un material ocasional (con precio manual; pasa a Compras y se guarda automáticamente en Material Ocasional)"><i class="fas fa-sparkles"></i> + Material Ocasional</button>
                </div>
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
      <div style="display:flex; gap:4px; align-items:center;">
        ${!it.plantilla_id ? `<button type="button" class="btn btn--outline btn--xs" style="padding:6px;" onclick="openQuickSaveTemplateFromOrderModal(${i})" title="Guardar este trabajo en el Catálogo"><i class="fas fa-star" style="color:#d97706;"></i></button>` : ""}
        <button type="button" class="btn btn--danger btn--xs" style="padding:6px;" onclick="tempOrderItems.splice(${i},1); syncOrderTitleAndPriceFromItems(); renderOrderModalItemsRows();"><i class="fas fa-trash"></i></button>
      </div>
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
  if (m.tipo_inventario === "ocasional") return "ocasional";
  if (m.tipo_inventario === "consumible") return "consumible";
  const cat = normalizeText(m.categoria || "");
  if (cat.includes("ocasional")) return "ocasional";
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

function parseBoolLoose(val) {
  if (val === true || val === 1) return true;
  if (val === false || val === 0 || val === null || val === undefined || val === "") return false;
  const s = String(val).trim().toLowerCase();
  return s === "true" || s === "1" || s === "si" || s === "sí" || s === "yes";
}

function addLifecycleDurationToDate(startIso, durationVal, durationUnit = "meses") {
  const clean = cleanDateISO(startIso, false);
  if (!clean) return "";
  const parts = clean.split("-").map((n) => parseInt(n, 10));
  if (parts.length !== 3 || parts.some(isNaN)) return "";
  const val = Math.max(1, Math.round(Number(durationVal) || 0));
  const y = parts[0], m = parts[1], d = parts[2];
  if (String(durationUnit || "meses").toLowerCase().startsWith("d")) {
    const dt = new Date(y, m - 1, d, 12, 0, 0);
    dt.setDate(dt.getDate() + val);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  }
  const totalMonths = (y * 12 + (m - 1)) + val;
  const ny = Math.floor(totalMonths / 12);
  const nm = totalMonths % 12;
  const lastDay = new Date(ny, nm + 1, 0).getDate();
  const nd = Math.min(d, lastDay);
  return `${ny}-${String(nm + 1).padStart(2, "0")}-${String(nd).padStart(2, "0")}`;
}

function diffIsoDays(fromIso, toIso) {
  const a = cleanDateISO(fromIso, false);
  const b = cleanDateISO(toIso, false);
  if (!a || !b) return 0;
  const da = new Date(`${a}T12:00:00`);
  const dbDt = new Date(`${b}T12:00:00`);
  if (isNaN(da.getTime()) || isNaN(dbDt.getTime())) return 0;
  return Math.round((dbDt.getTime() - da.getTime()) / 86400000);
}

function formatLifecycleDurationLabel(val, unit = "meses") {
  const n = Math.max(1, Math.round(Number(val) || 1));
  const isDays = String(unit || "meses").toLowerCase().startsWith("d");
  if (isDays) return `${n} día${n === 1 ? "" : "s"}`;
  return `${n} mes${n === 1 ? "" : "es"}`;
}

function formatRemainingDaysHuman(daysLeft) {
  const d = Math.round(Number(daysLeft) || 0);
  if (d < 0) {
    const abs = Math.abs(d);
    return `Vencido hace ${abs} día${abs === 1 ? "" : "s"}`;
  }
  if (d === 0) return "Vence HOY";
  if (d === 1) return "Vence mañana";
  if (d < 45) return `Faltan ${d} días`;
  const months = Math.floor(d / 30);
  const remDays = d % 30;
  return remDays >= 5
    ? `Faltan ~${months}m ${remDays}d`
    : `Faltan ~${months} mes${months === 1 ? "" : "es"}`;
}

function hasExplicitValue(v) {
  return v !== undefined && v !== null && String(v).trim() !== "";
}

function getMaterialLifecycleMeta(m, overrideMap = null) {
  const emptyMeta = {
    control_tiempo: false,
    solo_tiempo: true,
    tipo_ciclo: "cambio",
    fecha_inicio_ciclo: "",
    vida_util_valor: 6,
    vida_util_unidad: "meses",
    fecha_proximo_cambio: "",
    alerta_previa_dias: 15,
    // Ciclo 1: Mantenimiento preventivo recurrente
    mant_activo: false,
    mant_fecha_inicio: "",
    mant_vida_valor: 6,
    mant_vida_unidad: "meses",
    mant_fecha_proxima: "",
    mant_costo: 0,
    mant_alerta_dias: 15,
    // Ciclo 2: Reemplazo / Vida útil a largo plazo (con su propia fecha de adquisición)
    reemp_activo: false,
    reemp_fecha_adquisicion: "",
    reemp_vida_valor: 36,
    reemp_vida_unidad: "meses",
    reemp_fecha_proxima: "",
    reemp_costo: 0,
    reemp_alerta_dias: 30
  };
  if (!m) return emptyMeta;

  const map = overrideMap || (db && db.config && db.config.materiales_ciclo_meta) || {};
  const saved = (m.id_material && map && map[m.id_material]) || null;
  const pick = (key, fallback = "") => (hasExplicitValue(m[key]) ? m[key] : (saved && hasExplicitValue(saved[key]) ? saved[key] : fallback));

  const soloTiempo = hasExplicitValue(m.solo_tiempo)
    ? parseBoolLoose(m.solo_tiempo)
    : (saved && hasExplicitValue(saved.solo_tiempo) ? parseBoolLoose(saved.solo_tiempo) : true);

  const hasDualFields =
    hasExplicitValue(m.mant_activo) || hasExplicitValue(m.reemp_activo) ||
    Boolean(saved && (hasExplicitValue(saved.mant_activo) || hasExplicitValue(saved.reemp_activo)));

  let mantActivo = false;
  let mantStart = "";
  let mantVal = 6;
  let mantUnit = "meses";
  let mantDue = "";
  let mantCost = 0;
  let mantWarn = 15;

  let reempActivo = false;
  let reempStart = "";
  let reempVal = 36;
  let reempUnit = "meses";
  let reempDue = "";
  let reempCost = 0;
  let reempWarn = 30;

  if (hasDualFields) {
    mantActivo = parseBoolLoose(pick("mant_activo", false));
    mantStart = cleanDateISO(pick("mant_fecha_inicio", ""), false);
    mantVal = Math.max(1, Math.round(Number(pick("mant_vida_valor", 6)) || 6));
    mantUnit = String(pick("mant_vida_unidad", "meses")).toLowerCase().startsWith("d") ? "dias" : "meses";
    mantDue = cleanDateISO(pick("mant_fecha_proxima", ""), false);
    if (mantActivo && !mantDue && mantStart) mantDue = addLifecycleDurationToDate(mantStart, mantVal, mantUnit);
    mantCost = Math.max(0, round2(Number(pick("mant_costo", 0)) || 0));
    mantWarn = Math.max(1, Math.round(Number(pick("mant_alerta_dias", 15)) || 15));

    reempActivo = parseBoolLoose(pick("reemp_activo", false));
    reempStart = cleanDateISO(pick("reemp_fecha_adquisicion", ""), false);
    reempVal = Math.max(1, Math.round(Number(pick("reemp_vida_valor", 36)) || 36));
    reempUnit = String(pick("reemp_vida_unidad", "meses")).toLowerCase().startsWith("d") ? "dias" : "meses";
    reempDue = cleanDateISO(pick("reemp_fecha_proxima", ""), false);
    if (reempActivo && !reempDue && reempStart) reempDue = addLifecycleDurationToDate(reempStart, reempVal, reempUnit);
    reempCost = Math.max(0, round2(Number(pick("reemp_costo", 0)) || 0));
    reempWarn = Math.max(1, Math.round(Number(pick("reemp_alerta_dias", 30)) || 30));
  } else {
    // Compatibilidad automática con registros v4.6 de un solo ciclo
    const legacyCtrl = hasExplicitValue(m.control_tiempo)
      ? parseBoolLoose(m.control_tiempo)
      : Boolean(saved && parseBoolLoose(saved.control_tiempo));
    if (legacyCtrl) {
      const legacyTipo = String(pick("tipo_ciclo", "cambio")) === "mantenimiento" ? "mantenimiento" : "cambio";
      const legacyStart = cleanDateISO(pick("fecha_inicio_ciclo", ""), false);
      const legacyVal = Math.max(1, Math.round(Number(pick("vida_util_valor", 6)) || 6));
      const legacyUnit = String(pick("vida_util_unidad", "meses")).toLowerCase().startsWith("d") ? "dias" : "meses";
      let legacyDue = cleanDateISO(pick("fecha_proximo_cambio", ""), false);
      if (!legacyDue && legacyStart) legacyDue = addLifecycleDurationToDate(legacyStart, legacyVal, legacyUnit);
      const legacyWarn = Math.max(1, Math.round(Number(pick("alerta_previa_dias", 15)) || 15));
      const baseCost = Math.max(0, round2(Number(m.costo_unitario) || 0));

      if (legacyTipo === "mantenimiento") {
        mantActivo = true;
        mantStart = legacyStart;
        mantVal = legacyVal;
        mantUnit = legacyUnit;
        mantDue = legacyDue;
        mantCost = baseCost;
        mantWarn = legacyWarn;
      } else {
        reempActivo = true;
        reempStart = legacyStart;
        reempVal = legacyVal;
        reempUnit = legacyUnit;
        reempDue = legacyDue;
        reempCost = baseCost;
        reempWarn = legacyWarn;
      }
    }
  }

  const ctrl = Boolean(mantActivo || reempActivo);
  // Campos resumen compatibles hacia atrás (apuntan al ciclo principal o más próximo)
  const useMantAsLegacy = mantActivo && (!reempActivo || (mantDue && (!reempDue || mantDue <= reempDue)));
  const legTipo = useMantAsLegacy ? "mantenimiento" : "cambio";
  const legStart = useMantAsLegacy ? mantStart : reempStart;
  const legVal = useMantAsLegacy ? mantVal : reempVal;
  const legUnit = useMantAsLegacy ? mantUnit : reempUnit;
  const legDue = useMantAsLegacy ? mantDue : reempDue;
  const legWarn = useMantAsLegacy ? mantWarn : reempWarn;

  return {
    control_tiempo: ctrl,
    solo_tiempo: soloTiempo,
    tipo_ciclo: legTipo,
    fecha_inicio_ciclo: legStart,
    vida_util_valor: legVal,
    vida_util_unidad: legUnit,
    fecha_proximo_cambio: legDue,
    alerta_previa_dias: legWarn,
    mant_activo: mantActivo,
    mant_fecha_inicio: mantStart,
    mant_vida_valor: mantVal,
    mant_vida_unidad: mantUnit,
    mant_fecha_proxima: mantDue,
    mant_costo: mantCost,
    mant_alerta_dias: mantWarn,
    reemp_activo: reempActivo,
    reemp_fecha_adquisicion: reempStart,
    reemp_vida_valor: reempVal,
    reemp_vida_unidad: reempUnit,
    reemp_fecha_proxima: reempDue,
    reemp_costo: reempCost,
    reemp_alerta_dias: reempWarn
  };
}

function applyLifecycleFieldsToMaterial(m, metaMap = null) {
  if (!m) return;
  const meta = getMaterialLifecycleMeta(m, metaMap);
  Object.assign(m, meta);
}

function setMaterialLifecycleMeta(matId, m) {
  if (!matId || !db || !db.config) return;
  if (!db.config.materiales_ciclo_meta || typeof db.config.materiales_ciclo_meta !== "object") {
    db.config.materiales_ciclo_meta = {};
  }
  const meta = getMaterialLifecycleMeta(m, {});
  if (m && meta.control_tiempo) {
    db.config.materiales_ciclo_meta[matId] = { ...meta };
  } else {
    delete db.config.materiales_ciclo_meta[matId];
  }
}

function evaluateSingleLifecycleCycle({ active, kind, startDate, dueDate, durationVal, durationUnit, warnDays, estCost }) {
  const isMaint = kind === "mantenimiento";
  if (!active || (!startDate && !dueDate)) {
    return {
      active: false,
      kind: isMaint ? "mantenimiento" : "reemplazo",
      title: isMaint ? "Mantenimiento Preventivo" : "Reemplazo / Vida Útil",
      shortTitle: isMaint ? "Mant." : "Reemplazo",
      startLabel: isMaint ? "Último mant." : "Adquisición",
      dueLabel: isMaint ? "Próx. mant." : "Reemplazo est.",
      startDate: "",
      dueDate: "",
      durationVal: isMaint ? 6 : 36,
      durationUnit: "meses",
      durationLabel: "",
      warnDays: isMaint ? 15 : 30,
      estCost: Math.max(0, round2(Number(estCost) || 0)),
      daysLeft: 0,
      totalDays: 0,
      elapsedDays: 0,
      progressPct: 0,
      status: "none",
      label: "",
      shortLabel: "",
      remainingLabel: "",
      badgeClass: "badge--muted",
      color: "var(--text-muted)"
    };
  }
  const today = getTodayISO();
  const sDate = cleanDateISO(startDate, false) || today;
  const dVal = Math.max(1, Math.round(Number(durationVal) || (isMaint ? 6 : 36)));
  const dUnit = String(durationUnit || "meses").toLowerCase().startsWith("d") ? "dias" : "meses";
  const dDate = cleanDateISO(dueDate, false) || addLifecycleDurationToDate(sDate, dVal, dUnit);
  const daysLeft = diffIsoDays(today, dDate);
  const totalDays = Math.max(1, diffIsoDays(sDate, dDate));
  const elapsedDays = Math.max(0, diffIsoDays(sDate, today));
  const progressPct = daysLeft <= 0 ? 100 : Math.max(0, Math.min(100, Math.round((elapsedDays / totalDays) * 100)));
  const wDays = Math.max(1, Math.round(Number(warnDays) || (isMaint ? 15 : 30)));
  const effectiveWarnDays = Math.min(wDays, Math.max(3, Math.floor(totalDays * 0.5)));

  let status = "vigente";
  let label = "Vigente";
  let shortLabel = isMaint ? "Mant. OK" : "Vida útil OK";
  let badgeClass = "badge--ok";
  let color = "#059669";

  if (daysLeft <= 0) {
    status = "vencido";
    label = isMaint ? "Requiere mantenimiento" : "Requiere reemplazo";
    shortLabel = isMaint ? "Mant. vencido" : "Reemp. vencido";
    badgeClass = "badge--danger";
    color = "#dc2626";
  } else if (daysLeft <= effectiveWarnDays) {
    status = "por_vencer";
    label = isMaint ? "Mant. por vencer" : "Reemplazo cercano";
    shortLabel = isMaint ? "Mant. pronto" : "Reemp. pronto";
    badgeClass = "badge--warn";
    color = "#d97706";
  }

  return {
    active: true,
    kind: isMaint ? "mantenimiento" : "reemplazo",
    title: isMaint ? "Mantenimiento Preventivo" : "Reemplazo / Vida Útil",
    shortTitle: isMaint ? "Mant." : "Reemplazo",
    startLabel: isMaint ? "Último mant." : "Adquisición",
    dueLabel: isMaint ? "Próx. mant." : "Reemplazo est.",
    startDate: sDate,
    dueDate: dDate,
    durationVal: dVal,
    durationUnit: dUnit,
    durationLabel: formatLifecycleDurationLabel(dVal, dUnit),
    warnDays: wDays,
    estCost: Math.max(0, round2(Number(estCost) || 0)),
    daysLeft,
    totalDays,
    elapsedDays,
    progressPct,
    status,
    label,
    shortLabel,
    remainingLabel: formatRemainingDaysHuman(daysLeft),
    badgeClass,
    color
  };
}

function getMaterialLifecycleStatus(m) {
  const meta = getMaterialLifecycleMeta(m);
  const baseUnitCost = Math.max(0, round2(Number(m && m.costo_unitario) || 0));
  const mant = evaluateSingleLifecycleCycle({
    active: meta.mant_activo,
    kind: "mantenimiento",
    startDate: meta.mant_fecha_inicio,
    dueDate: meta.mant_fecha_proxima,
    durationVal: meta.mant_vida_valor,
    durationUnit: meta.mant_vida_unidad,
    warnDays: meta.mant_alerta_dias,
    estCost: meta.mant_costo > 0 ? meta.mant_costo : (!meta.reemp_activo ? baseUnitCost : 0)
  });
  const reemp = evaluateSingleLifecycleCycle({
    active: meta.reemp_activo,
    kind: "reemplazo",
    startDate: meta.reemp_fecha_adquisicion,
    dueDate: meta.reemp_fecha_proxima,
    durationVal: meta.reemp_vida_valor,
    durationUnit: meta.reemp_vida_unidad,
    warnDays: meta.reemp_alerta_dias,
    estCost: meta.reemp_costo > 0 ? meta.reemp_costo : (!meta.mant_activo ? baseUnitCost : 0)
  });

  const activeCycles = [mant, reemp].filter((c) => c.active);
  if (!m || !activeCycles.length) {
    return {
      active: false,
      hasBoth: false,
      soloTiempo: false,
      tipoCiclo: "cambio",
      mant,
      reemp,
      activeCycles: [],
      expiredCycles: [],
      soonCycles: [],
      primary: mant,
      startDate: "",
      dueDate: "",
      durationVal: 6,
      durationUnit: "meses",
      durationLabel: "",
      warnDays: 15,
      daysLeft: 0,
      totalDays: 0,
      elapsedDays: 0,
      progressPct: 0,
      status: "none",
      label: "",
      shortLabel: "",
      remainingLabel: "",
      badgeClass: "badge--muted",
      color: "var(--text-muted)"
    };
  }

  const rank = { vencido: 3, por_vencer: 2, vigente: 1, none: 0 };
  const sorted = activeCycles.slice().sort((a, b) => (rank[b.status] - rank[a.status]) || (a.daysLeft - b.daysLeft));
  const primary = sorted[0];
  const expiredCycles = activeCycles.filter((c) => c.status === "vencido");
  const soonCycles = activeCycles.filter((c) => c.status === "por_vencer");
  const hasBoth = mant.active && reemp.active;
  const combinedLabel = expiredCycles.length === 2
    ? "Mant. y Reemplazo vencidos"
    : primary.label;

  return {
    active: true,
    hasBoth,
    soloTiempo: meta.solo_tiempo,
    tipoCiclo: primary.kind === "mantenimiento" ? "mantenimiento" : "cambio",
    mant,
    reemp,
    activeCycles,
    expiredCycles,
    soonCycles,
    primary,
    startDate: primary.startDate,
    dueDate: primary.dueDate,
    durationVal: primary.durationVal,
    durationUnit: primary.durationUnit,
    durationLabel: primary.durationLabel,
    warnDays: primary.warnDays,
    daysLeft: primary.daysLeft,
    totalDays: primary.totalDays,
    elapsedDays: primary.elapsedDays,
    progressPct: primary.progressPct,
    status: primary.status,
    label: combinedLabel,
    shortLabel: primary.shortLabel,
    remainingLabel: primary.remainingLabel,
    badgeClass: primary.badgeClass,
    color: primary.color
  };
}

function getMaterialAlertInfo(m) {
  if (!m || m.activo === false || getMaterialInventoryType(m) === "ocasional") {
    return {
      isAlert: false,
      isStockLow: false,
      isCycleExpired: false,
      isCycleSoon: false,
      lifecycle: getMaterialLifecycleStatus(null)
    };
  }
  const lc = getMaterialLifecycleStatus(m);
  const stockAct = Number(m.stock_actual) || 0;
  const stockMin = Number(m.stock_minimo) || 0;
  const isStockLow = lc.active && lc.soloTiempo ? false : (stockAct <= stockMin);
  const isCycleExpired = lc.active && lc.expiredCycles.length > 0;
  const isCycleSoon = lc.active && lc.soonCycles.length > 0;
  return {
    isAlert: isStockLow || isCycleExpired,
    isStockLow,
    isCycleExpired,
    isCycleSoon,
    lifecycle: lc
  };
}

function isMaterialAlerting(m) {
  return getMaterialAlertInfo(m).isAlert;
}

/* --- HELPERS PARA MATERIALES TEMPORALES (SIN INVENTARIO) EN ÓRDENES --- */
function isTempOrderMaterialRow(row) {
  return Boolean(row && (row.es_temporal || (!row.material_id && String(row.nombre || "").trim())));
}

function makeTempOrderShoppingKey(orderId, tempMatId) {
  return `TMPORD::${String(orderId || "").trim()}::${String(tempMatId || "").trim()}`;
}

function parseTempOrderShoppingTag(item) {
  const raw = String((item && item.material_id) || "");
  if (!raw.startsWith("TMPORD::")) {
    return { isTempOrder: false, orderId: "", tempMatId: "" };
  }
  const parts = raw.split("::");
  return {
    isTempOrder: true,
    orderId: parts[1] || "",
    tempMatId: parts[2] || ""
  };
}

function getShoppingItemCycleTarget(item) {
  if (!item) return "";
  if (item.ciclo_objetivo === "mantenimiento" || item.ciclo_objetivo === "reemplazo") return item.ciclo_objetivo;
  const txt = `${item.notas || ""} ${item.nombre || ""}`;
  if (/\[mantenimiento\]|mantenimiento preventivo|^mantenimiento\s*[—:-]/i.test(txt)) return "mantenimiento";
  if (/\[reemplazo\]|vida útil|reemplazo\s*\/|^reemplazo\s*[—:-]/i.test(txt)) return "reemplazo";
  return "";
}

function isOrderClosedForTempMaterials(estado) {
  return ["listo", "entregado", "anulado"].includes(String(estado || ""));
}

function syncOrderTempMaterialsToShoppingList(order, forceRemove = false) {
  if (!db || !order || !order.id_orden) return { added: 0, updated: 0, removed: 0 };
  if (!Array.isArray(db.lista_compras)) db.lista_compras = [];
  const prefix = `TMPORD::${order.id_orden}::`;
  const shouldRemoveAll = Boolean(forceRemove) || isOrderClosedForTempMaterials(order.estado);
  let added = 0, updated = 0, removed = 0;

  if (!forceRemove && typeof syncOccasionalMaterialsFromOrder === "function") {
    syncOccasionalMaterialsFromOrder(order);
  }
  if (shouldRemoveAll) {
    const toDel = db.lista_compras.filter((c) => String((c && c.material_id) || "").startsWith(prefix));
    toDel.forEach((c) => recordExplicitDelete("lista_compras", c.id_compra));
    if (toDel.length) {
      const delIds = new Set(toDel.map((c) => c.id_compra));
      db.lista_compras = db.lista_compras.filter((c) => !delIds.has(c.id_compra));
      removed = toDel.length;
    }
    return { added, updated, removed };
  }

  const tempRows = (order.materiales_usados || []).filter((r) => isTempOrderMaterialRow(r));
  const activeKeys = new Set();
  tempRows.forEach((r, idx) => {
    if (!r.temp_id) r.temp_id = `TMPMAT-${Date.now()}-${idx}`;
    r.es_temporal = true;
    const key = makeTempOrderShoppingKey(order.id_orden, r.temp_id);
    activeKeys.add(key);
    const totalQty = Math.max(0.05, round2((Number(r.cantidad) || 0) + (Number(r.merma) || 0)));
    const unitCost = Math.max(0, round2(Number(r.costo_unitario) || 0));
    const totalCost = round2(totalQty * unitCost);
    const unit = r.unidad || "unidad";
    const name = String(r.nombre || "Material ocasional").trim();
    const notes = `Material ocasional p/ Orden #${order.codigo_orden} · Guardado en historial`;

    const existing = db.lista_compras.find((c) => c && c.material_id === key);
    if (existing) {
      if (!existing.comprado) {
        if (
          existing.nombre !== name ||
          existing.unidad !== unit ||
          Number(existing.cantidad) !== totalQty ||
          Number(existing.costo_estimado_unit) !== unitCost ||
          Number(existing.costo_estimado_total) !== totalCost ||
          existing.notas !== notes
        ) {
          existing.nombre = name;
          existing.unidad = unit;
          existing.cantidad = totalQty;
          existing.costo_estimado_unit = unitCost;
          existing.costo_estimado_total = totalCost;
          existing.categoria = `Material Ocasional #${order.codigo_orden}`;
          existing.notas = notes;
          existing.prioridad = "alta";
          updated++;
        }
      }
    } else {
      db.lista_compras.unshift({
        id_compra: `CMP-TMP-${order.id_orden}-${r.temp_id}`,
        material_id: key,
        nombre: name,
        categoria: `Material Ocasional #${order.codigo_orden}`,
        unidad: unit,
        cantidad: totalQty,
        costo_estimado_unit: unitCost,
        costo_estimado_total: totalCost,
        proveedor: "",
        prioridad: "alta",
        comprado: false,
        notas: notes,
        fecha_agregado: getTodayISO()
      });
      added++;
    }
  });

  // Eliminar de Lista de Compras cualquier material temporal que haya sido quitado de esta orden
  const stale = db.lista_compras.filter((c) => {
    const mid = String((c && c.material_id) || "");
    return mid.startsWith(prefix) && !activeKeys.has(mid);
  });
  stale.forEach((c) => recordExplicitDelete("lista_compras", c.id_compra));
  if (stale.length) {
    const delIds = new Set(stale.map((c) => c.id_compra));
    db.lista_compras = db.lista_compras.filter((c) => !delIds.has(c.id_compra));
    removed += stale.length;
  }
  return { added, updated, removed };
}

function syncAllOrderTempMaterialsToShoppingList() {
  if (!db) return { added: 0, updated: 0, removed: 0 };
  let added = 0, updated = 0, removed = 0;
  const validOrderIds = new Set();
  (db.ordenes || []).forEach((o) => {
    if (!o || !o.id_orden) return;
    validOrderIds.add(o.id_orden);
    const r = syncOrderTempMaterialsToShoppingList(o, false);
    added += r.added; updated += r.updated; removed += r.removed;
  });
  // Limpiar huérfanos de órdenes que ya no existen
  const orphans = (db.lista_compras || []).filter((c) => {
    const tag = parseTempOrderShoppingTag(c);
    return tag.isTempOrder && !validOrderIds.has(tag.orderId);
  });
  orphans.forEach((c) => recordExplicitDelete("lista_compras", c.id_compra));
  if (orphans.length) {
    const delIds = new Set(orphans.map((c) => c.id_compra));
    db.lista_compras = db.lista_compras.filter((c) => !delIds.has(c.id_compra));
    removed += orphans.length;
  }
  return { added, updated, removed };
}

function getActiveTempOrderShortages() {
  if (!db) return [];
  const out = [];
  const shopList = db.lista_compras || [];
  (db.ordenes || []).forEach((o) => {
    if (!o || isOrderClosedForTempMaterials(o.estado)) return;
    (o.materiales_usados || []).forEach((r, idx) => {
      if (!isTempOrderMaterialRow(r)) return;
      const tId = r.temp_id || `idx-${idx}`;
      const key = makeTempOrderShoppingKey(o.id_orden, tId);
      const shopItem = shopList.find((c) => c && c.material_id === key) || null;
      if (shopItem && shopItem.comprado) return; // Ya comprado para esta orden
      const qty = Math.max(0.05, round2((Number(r.cantidad) || 0) + (Number(r.merma) || 0)));
      const unitCost = Math.max(0, round2(Number(r.costo_unitario) || 0));
      out.push({
        key,
        order: o,
        row: r,
        shopItem,
        nombre: String(r.nombre || "Material nuevo").trim(),
        unidad: r.unidad || "unidad",
        qty,
        unitCost,
        totalCost: round2(qty * unitCost)
      });
    });
  });
  return out;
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
      const t = getMaterialInventoryType(m);
      if (invTypeFilter === "ocasional") return t === "ocasional";
      if (invTypeFilter === "all" && t === "ocasional") return false;
      if (invTypeFilter === "contable" && t !== "contable") return false;
      if (invTypeFilter === "consumible" && t !== "consumible") return false;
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
    box.innerHTML = `<div style="font-size:12px; color:var(--text-muted); text-align:center; padding:6px;">Sin materiales agregados todavía. Pulsa <strong>"+ Agregar Material"</strong> (del inventario) o <strong>"+ Material Ocasional"</strong> para un material puntual (se guarda en historial con su último precio).</div>`;
    return;
  }
  const units = getMaterialUnits();
  const occDatalist = getActiveMaterialsSorted("ocasional").map((m) => `<option value="${escapeHtml(m.nombre)}">${fmtUsd(m.costo_unitario)} / ${escapeHtml(m.unidad || "und")}</option>`).join("");
  box.innerHTML = `<datalist id="bc-occasional-datalist">${occDatalist}</datalist>
    <div class="mat-bom-head">
      <span>Material (busca por código o nombre)</span>
      <span>Cant.</span>
      <span>Merma</span>
      <span class="bom-subtotal-hide-sm" style="text-align:right;">Subtotal</span>
      <span></span>
    </div>
  ` + tempOrderBom.map((row, idx) => {
    const isTemp = isTempOrderMaterialRow(row);
    const sub = round2(((Number(row.cantidad) || 0) + (Number(row.merma) || 0)) * (Number(row.costo_unitario) || 0));
    if (isTemp) {
      const curUnit = row.unidad || "unidad";
      const unitOptions = units.includes(curUnit) ? units : [curUnit, ...units];
      return `
        <div class="mat-bom-row mat-bom-row--temp">
          <input
            id="bom-mat-input-${idx}"
            class="form-input"
            list="bc-occasional-datalist"
            style="padding:6px 10px; font-size:12.5px; font-weight:700;"
            placeholder="Ej: Bambalina roja pequeña (Material Ocasional)"
            value="${escapeHtml(row.nombre || "")}"
            oninput="updateTempBomTextField(${idx}, 'nombre', this.value)"
            onchange="if(typeof applyOccasionalSuggestionToBomRow==='function') applyOccasionalSuggestionToBomRow(${idx}, this.value)"
          />
          <input type="number" min="0" step="0.05" class="form-input mono" style="padding:6px 8px; font-size:12.5px;" value="${row.cantidad}" oninput="updateTempBomItem(${idx}, 'cantidad', this.value)" title="Cantidad" />
          <input type="number" min="0" step="0.05" class="form-input mono" style="padding:6px 8px; font-size:12.5px;" value="${row.merma || 0}" oninput="updateTempBomItem(${idx}, 'merma', this.value)" title="Merma" />
          <div id="bom-sub-${idx}" class="mono bom-subtotal-hide-sm" style="font-weight:800; font-size:12.5px; color:var(--text-brand); text-align:right;">${fmtUsd(sub)}</div>
          <button type="button" class="btn btn--danger btn--xs" style="padding:6px;" onclick="removeTempBomItem(${idx})"><i class="fas fa-trash"></i></button>
          <div class="mat-bom-temp-meta">
            <span class="badge badge--warn" style="font-size:10px;"><i class="fas fa-sparkles"></i> Material Ocasional · A Compras</span>
            <label class="mat-bom-temp-price-wrap">
              <span>Precio Unit. ($):</span>
              <input
                id="bom-temp-price-${idx}"
                type="number"
                min="0"
                step="0.01"
                class="form-input mono"
                style="width:88px; padding:4px 7px; font-size:12px; font-weight:800;"
                placeholder="0.00"
                value="${Number(row.costo_unitario) > 0 ? row.costo_unitario : ""}"
                oninput="updateTempBomItem(${idx}, 'costo_unitario', this.value)"
              />
            </label>
            <select class="form-select" style="width:auto; padding:4px 7px; font-size:11.5px;" onchange="updateTempBomTextField(${idx}, 'unidad', this.value)" title="Unidad de medida">
              ${unitOptions.map((u) => `<option value="${escapeHtml(u)}" ${u === curUnit ? "selected" : ""}>${escapeHtml(u)}</option>`).join("")}
            </select>
            <span style="font-size:10.5px; color:var(--text-muted); margin-left:auto;">Se guarda en Material Ocasional</span>
          </div>
        </div>
      `;
    }
    const m = row.material_id ? getMaterialById(row.material_id) : null;
    const displayLabel = m ? formatMaterialPickerLabel(m) : (row.nombre || "");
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
  const trimmedQ = String(queryText || "").trim();
  const activeMats = getActiveMaterialsSorted("contable");
  const matches = filterMaterialsByCodeOrName(activeMats, trimmedQ);
  const occMatches = filterMaterialsByCodeOrName(getActiveMaterialsSorted("ocasional"), trimmedQ).slice(0, 6);
  const safeQAttr = escapeHtml(trimmedQ).replace(/'/g, "&#39;");
  const occHtml = occMatches.map((m) => `
    <div class="client-picker-item client-picker-item--temp-new" onclick="selectOccasionalMaterialIntoBomRow(${idx}, '${escapeHtml(m.id_material)}')">
      <div style="min-width:0;">
        <strong style="color:#92400e;"><i class="fas fa-sparkles"></i> ${escapeHtml(m.nombre)}</strong>
        <div style="font-size:11px; color:var(--text-muted);">Material Ocasional previo · ${escapeHtml(m.unidad || "unidad")}${m.ubicacion ? ` · ${escapeHtml(m.ubicacion)}` : ""}</div>
      </div>
      <span class="mono" style="font-size:11.5px; font-weight:700; color:#b45309; flex-shrink:0;">Últ. ${fmtUsd(m.costo_unitario)}</span>
    </div>
  `).join("");
  const createTempOptionHtml = trimmedQ
    ? `
      <div class="client-picker-item client-picker-item--temp-new" onclick="convertBomRowToTempMaterial(${idx}, '${safeQAttr}')">
        <div style="min-width:0;">
          <strong style="color:#b45309;"><i class="fas fa-sparkles"></i> Usar "${escapeHtml(trimmedQ)}" como Material Ocasional</strong>
          <div style="font-size:11px; color:var(--text-muted);">Precio manual · Pasa a Compras y se guarda en Material Ocasional</div>
        </div>
        <span class="badge badge--warn" style="font-size:10px; flex-shrink:0;">Ocasional</span>
      </div>
    `
    : "";
  if (!matches.length && !occMatches.length) {
    dd.innerHTML = createTempOptionHtml + `<div style="padding:10px 12px; font-size:11.5px; color:var(--text-muted); text-align:center;">${trimmedQ ? `No existe "${escapeHtml(trimmedQ)}" en el inventario.` : "Sin materiales en inventario. Puedes agregar un Material Ocasional."}</div>`;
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
    `).join("") + occHtml + createTempOptionHtml;
  }
  dd.classList.remove("hidden");
}

function selectBomMaterialFromPicker(idx, matId) {
  const row = tempOrderBom[idx];
  const m = getMaterialById(matId);
  if (!row || !m) return;
  row.material_id = m.id_material;
  row.es_temporal = false;
  row.temp_id = "";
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

function convertBomRowToTempMaterial(idx, presetName = "") {
  const row = tempOrderBom[idx];
  if (!row) return;
  const typed = String(presetName || document.getElementById(`bom-mat-input-${idx}`)?.value || "").trim();
  row.material_id = "";
  row.es_temporal = true;
  if (!row.temp_id) row.temp_id = `TMPMAT-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
  row.nombre = typed;
  row.unidad = row.unidad || "unidad";
  row.costo_unitario = Math.max(0, Number(row.costo_unitario) || 0);
  row.descontado_qty = 0;
  row.subtotal = round2(((Number(row.cantidad) || 0) + (Number(row.merma) || 0)) * row.costo_unitario);
  renderOrderModalBomRows();
  updateOrderModalMarginPreview();
  const priceEl = document.getElementById(`bom-temp-price-${idx}`);
  if (priceEl) priceEl.focus();
}

function addTempBomRowToOrderModal(presetName = "") {
  tempOrderBom.push({
    material_id: "",
    es_temporal: true,
    temp_id: `TMPMAT-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
    nombre: String(presetName || "").trim(),
    unidad: "unidad",
    cantidad: 1,
    merma: 0,
    costo_unitario: 0,
    subtotal: 0,
    descontado_qty: 0
  });
  const newIdx = tempOrderBom.length - 1;
  renderOrderModalBomRows();
  updateOrderModalMarginPreview();
  const inp = document.getElementById(`bom-mat-input-${newIdx}`);
  if (inp) inp.focus();
}

function updateTempBomTextField(idx, field, val) {
  const row = tempOrderBom[idx];
  if (!row) return;
  row[field] = String(val || "");
}

function addBomRowToOrderModal() {
  const activeMats = getActiveMaterialsSorted("contable");
  if (!activeMats.length) {
    addTempBomRowToOrderModal();
    showToast("No tienes Materiales Directos cargados; se abrió una fila de Material Nuevo (Sin Stock) con precio manual.", "info");
    return;
  }
  tempOrderBom.push({
    material_id: "", es_temporal: false, temp_id: "", nombre: "", unidad: "",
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
        const ext = (f.name.split(".").pop() || "mp4").toLowerCase();
        const up = GAS_API_URL && GAS_API_URL.includes("workers.dev")
          ? await uploadMediaSmart(f, "referencia", "vid", ext)
          : await uploadMediaSmart(await readVideoFileAsDataUrl(f), "referencia", "vid", ext);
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
      <a href="${escapeHtml(safeHttpUrl(v.url))}" target="_blank" rel="noopener noreferrer" style="color:var(--text-brand); font-weight:700; text-decoration:none;">${escapeHtml(v.titulo || "Referencia")}</a>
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
    if (!m || !m.material_id || m.es_temporal) return;
    const qty = round2(m.descontado_qty !== undefined && m.descontado_qty !== null
      ? Number(m.descontado_qty)
      : ((Number(m.cantidad) || 0) + (Number(m.merma) || 0)));
    if (qty > 0) prevMap[m.material_id] = round2((prevMap[m.material_id] || 0) + qty);
  });

  const shouldDeduct = isOrderStockDeductibleState(order && order.estado);
  const nextMap = {};
  (order.materiales_usados || []).forEach((m) => {
    if (!m || !m.material_id || m.es_temporal) {
      if (m) m.descontado_qty = 0;
      return;
    }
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
  const tempSync = syncOrderTempMaterialsToShoppingList(order, false);
  if (deductedCount > 0 || returnedCount > 0) {
    syncPendingShoppingListFromInventory();
  }
  return { deductedCount, returnedCount, shouldDeduct, tempSync };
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
  const checkedRespIds = Array.from(document.querySelectorAll('input[name="ord-responsables"]:checked')).map((el) => el.value).filter(Boolean);
  const fallbackRespEl = document.getElementById("ord-responsable");
  const resolvedRespIds = checkedRespIds.length
    ? checkedRespIds
    : (fallbackRespEl && fallbackRespEl.value ? [fallbackRespEl.value] : (currentUser ? [currentUser.id_usuario] : []));
  const resolvedRespIdStr = resolvedRespIds.join(",");
  const resolvedRespNames = formatOrderAssigneesLabel({ responsables_ids: resolvedRespIds, responsable_id: resolvedRespIdStr });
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
  const prevOrderSnap = order ? JSON.parse(JSON.stringify(order)) : null;
  const prevBom = order ? JSON.parse(JSON.stringify(order.materiales_usados || [])) : [];
  const validBom = tempOrderBom
    .filter((r) => r && (r.material_id || (isTempOrderMaterialRow(r) && String(r.nombre || "").trim())))
    .map((r, idx) => {
      if (isTempOrderMaterialRow(r) && !r.material_id) {
        const qty = Math.max(0, Number(r.cantidad) || 0);
        const merma = Math.max(0, Number(r.merma) || 0);
        const cost = Math.max(0, Number(r.costo_unitario) || 0);
        return {
          material_id: "",
          es_temporal: true,
          temp_id: r.temp_id || `TMPMAT-${Date.now()}-${idx}`,
          nombre: String(r.nombre || "").trim(),
          unidad: r.unidad || "unidad",
          cantidad: qty,
          merma: merma,
          costo_unitario: cost,
          subtotal: round2((qty + merma) * cost),
          descontado_qty: 0
        };
      }
      return r;
    });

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
      titulo_trabajo: titulo, categoria, tematica: order.tematica || "",
      responsables_ids: resolvedRespIds, responsable_id: resolvedRespIdStr,
      responsable_nombre: resolvedRespNames, estado,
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
      prioridad, estado, responsables_ids: resolvedRespIds, responsable_id: resolvedRespIdStr, responsable_nombre: resolvedRespNames,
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
  if (prevOrderSnap) {
    const diff = buildOrderEditDiffSummary(prevOrderSnap, order);
    if (diff.changes.length > 0) {
      const stockExtra = stockRes.deductedCount > 0
        ? ` · ${stockRes.deductedCount} mat. descontado(s)`
        : stockRes.returnedCount > 0
          ? ` · ${stockRes.returnedCount} mat. devuelto(s)`
          : "";
      addBitacoraSystemEntry(
        order,
        diff.tipoEvento,
        `${currentUser ? currentUser.nombre : "Usuario"} modificó la orden #${order.codigo_orden}: ${diff.changes.join(" · ")}${stockExtra}`
      );
    }
  }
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

function buildOrderEditDiffSummary(prev, next) {
  const changes = [];
  let changedState = false;
  let changedAssignee = false;
  if (!prev || !next) return { changes, tipoEvento: "edicion" };

  if (String(prev.codigo_orden || "") !== String(next.codigo_orden || "")) {
    changes.push(`N° Orden (#${prev.codigo_orden} → #${next.codigo_orden})`);
  }
  if (String(prev.estado || "") !== String(next.estado || "")) {
    changedState = true;
    changes.push(`Fase (${getStateMeta(prev.estado).label} → ${getStateMeta(next.estado).label})`);
  }
  if (getOrderAssigneeIds(prev).join(",") !== getOrderAssigneeIds(next).join(",")) {
    changedAssignee = true;
    changes.push(`Equipo (${formatOrderAssigneesLabel(prev)} → ${formatOrderAssigneesLabel(next)})`);
  }
  if (round2(prev.precio_venta) !== round2(next.precio_venta)) {
    changes.push(`Precio (${fmtUsd(prev.precio_venta)} → ${fmtUsd(next.precio_venta)})`);
  }
  if (String(prev.fecha_entrega || "") !== String(next.fecha_entrega || "") || String(prev.hora_entrega || "") !== String(next.hora_entrega || "")) {
    changes.push(`Entrega (${formatShortDate(prev.fecha_entrega)} ${prev.hora_entrega || ""} → ${formatShortDate(next.fecha_entrega)} ${next.hora_entrega || ""})`);
  }
  if (String(prev.nombre_cliente || "").trim() !== String(next.nombre_cliente || "").trim()) {
    changes.push(`Cliente (${next.nombre_cliente})`);
  }
  if (String(prev.titulo_trabajo || "").trim() !== String(next.titulo_trabajo || "").trim()) {
    changes.push(`Trabajo ("${String(next.titulo_trabajo || "").slice(0, 45)}")`);
  }
  if (String(prev.prioridad || "") !== String(next.prioridad || "")) {
    changes.push(`Prioridad (${prev.prioridad || "normal"} → ${next.prioridad || "normal"})`);
  }
  if (String(prev.descripcion || "").trim() !== String(next.descripcion || "").trim()) {
    changes.push("Descripción/Notas");
  }
  if (JSON.stringify(prev.items || []) !== JSON.stringify(next.items || [])) {
    changes.push(`Trabajos (${(next.items || []).length} ítem/s)`);
  }
  if (JSON.stringify(prev.materiales_usados || []) !== JSON.stringify(next.materiales_usados || [])) {
    changes.push(`Materiales (${(next.materiales_usados || []).length} mat.)`);
  }
  if (
    String(prev.consumibles_modo || "pct") !== String(next.consumibles_modo || "pct") ||
    round2(prev.porcentaje_consumibles) !== round2(next.porcentaje_consumibles) ||
    round2(prev.consumibles_monto_fijo) !== round2(next.consumibles_monto_fijo) ||
    String(prev.ganancia_modo || "pct") !== String(next.ganancia_modo || "pct") ||
    round2(prev.ganancia_valor) !== round2(next.ganancia_valor)
  ) {
    changes.push("Cotización/Margen");
  }
  if (
    JSON.stringify(prev.fotos_referencia || []) !== JSON.stringify(next.fotos_referencia || []) ||
    JSON.stringify(prev.videos_enlaces || []) !== JSON.stringify(next.videos_enlaces || [])
  ) {
    changes.push("Referencias/Archivos");
  }

  let tipoEvento = "edicion";
  if (changes.length === 1 && changedState) tipoEvento = "estado";
  else if (changes.length === 1 && changedAssignee) tipoEvento = "reasignacion";
  return { changes, tipoEvento };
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
      const prevStageLabel = getStateMeta(o.estado).label;
      const prevBom = JSON.parse(JSON.stringify(o.materiales_usados || []));
      o.estado = "produccion";
      const sr = syncOrderStockAutomatically(o, prevBom);
      addBitacoraSystemEntry(o, "estado", `${currentUser.nombre} pasó la orden #${o.codigo_orden} de ${prevStageLabel} → 3. En Producción al iniciar trabajo.${sr.deductedCount > 0 ? ` (${sr.deductedCount} material/es descontados)` : ""}`);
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
  const prevStageLabel = getStateMeta(o.estado).label;
  const prevBom = JSON.parse(JSON.stringify(o.materiales_usados || []));
  o.estado = next.key;
  const sr = syncOrderStockAutomatically(o, prevBom);
  o.ultima_actualizacion = getLocalDateTimeISO();
  addBitacoraSystemEntry(o, "estado", `${currentUser ? currentUser.nombre : "Equipo"} ${delta < 0 ? "devolvió" : "pasó"} #${o.codigo_orden}: ${prevStageLabel} → ${next.label}.${sr.deductedCount > 0 ? ` (${sr.deductedCount} material/es descontados del inventario)` : sr.returnedCount > 0 ? ` (${sr.returnedCount} material/es devueltos al inventario)` : ""}`);
  saveDatabase(true, `Estado #${o.codigo_orden}`);
  renderApp();
  const extra = sr.deductedCount > 0 ? " · 📦 Inventario descontado" : sr.returnedCount > 0 ? " · ↩️ Stock devuelto" : "";
  const trayNote = next.key === "listo" ? " · Retirada de bandeja activa" : "";
  showToast(`Orden #${o.codigo_orden} → ${next.label}${extra}${trayNote}`, "ok");
}

function markOrderReadyFromTray(orderId) {
  const o = getOrderById(orderId);
  if (!o || o.estado === "anulado" || o.estado === "entregado") return;
  if (o.estado === "listo") {
    showToast(`Orden #${o.codigo_orden} ya está en 5. Listo p/ Entregar.`, "ok");
    return;
  }
  if (o.inicio_activo_ts) pauseOrderTimerSilently(o);
  const prevStageLabel = getStateMeta(o.estado).label;
  const prevBom = JSON.parse(JSON.stringify(o.materiales_usados || []));
  o.estado = "listo";
  const sr = syncOrderStockAutomatically(o, prevBom);
  o.ultima_actualizacion = getLocalDateTimeISO();
  addBitacoraSystemEntry(
    o,
    "estado",
    `${currentUser ? currentUser.nombre : "Equipo"} terminó el trabajo #${o.codigo_orden} (${prevStageLabel} → 5. Listo p/ Entregar). Retirado de bandeja de trabajo.${sr.deductedCount > 0 ? ` (${sr.deductedCount} material/es descontados)` : ""}`
  );
  saveDatabase(true, `Listo p/ Entregar #${o.codigo_orden}`);
  renderApp();
  showToast(`✅ #${o.codigo_orden} pasó a Listo p/ Entregar y salió de tu bandeja.`, "ok");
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
    syncOrderTempMaterialsToShoppingList(o, true);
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
  const currentIds = getOrderAssigneeIds(o);
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--sm">
        <div class="modal-header"><h3><i class="fas fa-people-arrows"></i> Asignar / Equipo — Orden #${escapeHtml(o.codigo_orden)}</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="reassign-form" class="modal-body" onsubmit="confirmReassignOrder(event, '${o.id_orden}')">
          <div class="form-field">
            <label>Responsable(s) — Selecciona 1 o varios para trabajo en equipo *</label>
            ${renderAssigneePickerChips("reas-users", currentIds, "reas-team-status")}
          </div>
          <div class="form-field"><label>Estado</label><select id="reas-state" class="form-select">${ORDER_STATES.filter((s) => s.key !== "anulado").map((s) => `<option value="${s.key}" ${s.key === o.estado ? "selected" : ""}>${escapeHtml(s.label)}</option>`).join("")}</select></div>
          <div class="form-field"><label>Nota (opcional)</label><input id="reas-note" class="form-input" placeholder="Ej: Diseño aprobado, pasa a corte entre 2..." /></div>
        </form>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="submit" form="reassign-form" class="btn btn--berry">Guardar Equipo</button></div>
      </div>
    </div>
  `);
}

function confirmReassignOrder(e, orderId) {
  e.preventDefault();
  const o = getOrderById(orderId);
  if (!o) return;
  const selectedIds = Array.from(document.querySelectorAll('input[name="reas-users"]:checked')).map((el) => el.value).filter(Boolean);
  if (!selectedIds.length) {
    showToast("Selecciona al menos una persona responsable.", "warn");
    return;
  }
  const prevIds = getOrderAssigneeIds(o);
  const hadOverlap = prevIds.some((id) => selectedIds.includes(id));
  if (o.inicio_activo_ts && !hadOverlap) pauseOrderTimerSilently(o);
  const oldName = formatOrderAssigneesLabel(o);
  const prevState = o.estado;
  applyOrderAssignees(o, selectedIds);
  const prevBom = JSON.parse(JSON.stringify(o.materiales_usados || []));
  o.estado = document.getElementById("reas-state").value;
  const sr = syncOrderStockAutomatically(o, prevBom);
  o.ultima_actualizacion = getLocalDateTimeISO();
  const note = document.getElementById("reas-note").value.trim();
  const phaseNote = o.estado !== prevState ? ` · Fase: ${getStateMeta(prevState).label} → ${getStateMeta(o.estado).label}` : "";
  addBitacoraSystemEntry(o, "reasignacion", `${currentUser ? currentUser.nombre : "Equipo"} asignó #${o.codigo_orden}: ${oldName} → ${o.responsable_nombre}${phaseNote}.${note ? ` ${note}` : ""}${sr.deductedCount > 0 ? ` (${sr.deductedCount} material/es descontados)` : ""}`);
  saveDatabase(true, `Equipo #${o.codigo_orden}`);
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
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn--plum btn--sm" onclick="addBomRowToOrderModal()"><i class="fas fa-plus"></i> Agregar Material</button>
              <button type="button" class="btn btn--warning btn--sm" onclick="addTempBomRowToOrderModal()"><i class="fas fa-sparkles"></i> + Material Ocasional</button>
            </div>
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
  o.materiales_usados = JSON.parse(JSON.stringify(
    tempOrderBom
      .filter((r) => r && (r.material_id || (isTempOrderMaterialRow(r) && String(r.nombre || "").trim())))
      .map((r, idx) => {
        if (isTempOrderMaterialRow(r) && !r.material_id) {
          const qty = Math.max(0, Number(r.cantidad) || 0);
          const merma = Math.max(0, Number(r.merma) || 0);
          const cost = Math.max(0, Number(r.costo_unitario) || 0);
          return {
            material_id: "",
            es_temporal: true,
            temp_id: r.temp_id || `TMPMAT-${Date.now()}-${idx}`,
            nombre: String(r.nombre || "").trim(),
            unidad: r.unidad || "unidad",
            cantidad: qty,
            merma: merma,
            costo_unitario: cost,
            subtotal: round2((qty + merma) * cost),
            descontado_qty: 0
          };
        }
        return r;
      })
  ));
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
              ${vids.map((v, idx) => v.tipo === "video" && (v.url.startsWith("data:video") || /\/media\/|\.(mp4|mov|webm|3gp)(\?|$)/i.test(v.url)) ? `
                <div style="position:relative;">
                  <video src="${escapeHtml(v.url)}" controls preload="metadata" style="width:160px; height:96px; border-radius:11px; background:#000;"></video>
                  <button type="button" onclick="deleteMediaFromOrder('${o.id_orden}','video',${idx})" style="position:absolute; top:-6px; right:-6px; width:22px; height:22px; border-radius:50%; border:none; background:#dc2626; color:#fff; cursor:pointer;">×</button>
                </div>
              ` : `
                <div style="display:inline-flex; align-items:center; gap:7px; padding:8px 12px; border-radius:10px; background:var(--bg-card); border:1px solid var(--border-color);">
                  <i class="fas ${v.tipo === "video" ? "fa-video" : "fa-link"}" style="color:var(--text-accent);"></i>
                  <a href="${escapeHtml(safeHttpUrl(v.url))}" target="_blank" rel="noopener noreferrer" style="color:var(--text-brand); font-weight:700; font-size:12.5px; text-decoration:none;">${escapeHtml(v.titulo || "Abrir referencia")}</a>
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
  let uploadedCount = 0;
  let lastImgUrl = "";
  for (const f of files) {
    try {
      const ordMeta = { codigoOrden: o.codigo_orden, clienteNombre: o.nombre_cliente };
      if (mediaType === "video") {
        const ext = (f.name.split(".").pop() || "mp4").toLowerCase();
        const up = GAS_API_URL && GAS_API_URL.includes("workers.dev")
          ? await uploadMediaSmart(f, "referencia", `${o.codigo_orden}_vid`, ext, ordMeta)
          : await uploadMediaSmart(await readVideoFileAsDataUrl(f), "referencia", `${o.codigo_orden}_vid`, ext, ordMeta);
        if (!Array.isArray(o.videos_enlaces)) o.videos_enlaces = [];
        o.videos_enlaces.push({ tipo: "video", url: up.url, titulo: f.name });
        uploadedCount++;
      } else {
        const b64 = await compressImageFile(f);
        const up = await uploadMediaSmart(b64, folder, `${o.codigo_orden}_${folder}`, "jpg", ordMeta);
        if (folder === "final") { if (!Array.isArray(o.fotos_finales)) o.fotos_finales = []; o.fotos_finales.push(up.url); }
        else { if (!Array.isArray(o.fotos_referencia)) o.fotos_referencia = []; o.fotos_referencia.push(up.url); }
        uploadedCount++;
        lastImgUrl = up.url || "";
      }
    } catch (err) { showToast(err.message || "Error al subir.", "error"); }
  }
  if (uploadedCount > 0) {
    const kindLabel = mediaType === "video" ? "video(s)" : folder === "final" ? "foto(s) de producto final" : "foto(s) de referencia";
    addBitacoraSystemEntry(o, "media", `${currentUser ? currentUser.nombre : "Equipo"} subió ${uploadedCount} ${kindLabel} a la orden #${o.codigo_orden}.`, lastImgUrl);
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
    const linkTitle = u.includes("tiktok") ? "Video TikTok" : u.includes("instagram") ? "Reel Instagram" : "Enlace Ref.";
    o.videos_enlaces.push({ tipo: "link", url: u, titulo: linkTitle });
    addBitacoraSystemEntry(o, "media", `${currentUser ? currentUser.nombre : "Equipo"} agregó un enlace (${linkTitle}) a la orden #${o.codigo_orden}.`);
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

function openOrderDetailModal(orderId, opts = {}) {
  const o = getOrderById(orderId);
  if (!o) return;
  const st = getStateMeta(o.estado);
  const showMoney = isManager(currentUser);
  const marginPct = o.precio_venta > 0 ? Math.round((o.utilidad_estimada / o.precio_venta) * 100) : 0;
  const highlightMatId = String((opts && opts.highlightMaterialId) || "");
  const fromKardex = Boolean(opts && opts.fromKardex);
  const matsUsed = Array.isArray(o.materiales_usados) ? o.materiales_usados : [];
  const normOrderCode = normalizeOrderCodeCompare(o.codigo_orden);
  const orderMovs = (db && Array.isArray(db.movimientos_materiales) ? db.movimientos_materiales : []).filter((mv) => {
    if (!mv) return false;
    if (mv.orden_id && String(mv.orden_id) === String(o.id_orden)) return true;
    const mvCode = normalizeOrderCodeCompare(extractOrderCodeFromMovement(mv));
    return Boolean(normOrderCode && mvCode && mvCode === normOrderCode);
  });
  const movsConsumedCount = orderMovs.filter((mv) => Number(mv.cantidad) < 0).length;
  const movsReturnedCount = orderMovs.filter((mv) => Number(mv.cantidad) > 0).length;
  const highlightMatBalanceHtml = (() => {
    if (!highlightMatId) return "";
    const hlMovs = orderMovs.filter((mv) => String(mv.material_id || "") === highlightMatId);
    if (!hlMovs.length) return "";
    const matRef = getMaterialById(highlightMatId);
    const matName = (matRef && matRef.nombre) || hlMovs[0].material_nombre || "Material";
    const unit = (matRef && matRef.unidad) || hlMovs[0].unidad || "";
    let totalOut = 0;
    let totalIn = 0;
    hlMovs.forEach((mv) => {
      const q = Number(mv.cantidad) || 0;
      if (q < 0) totalOut = round2(totalOut + Math.abs(q));
      else if (q > 0) totalIn = round2(totalIn + q);
    });
    const netUsed = round2(totalOut - totalIn);
    return `
      <div class="kardex-order-balance-banner">
        <i class="fas fa-scale-balanced"></i>
        <div>
          <strong>Resumen en Orden #${escapeHtml(o.codigo_orden)} para ${escapeHtml(matName)}:</strong>
          Consumo total <span class="mono" style="color:#dc2626; font-weight:800;">−${totalOut}</span> ·
          Devoluciones <span class="mono" style="color:#059669; font-weight:800;">+${totalIn}</span> ·
          <strong>Uso neto: <span class="mono">${netUsed} ${escapeHtml(unit)}</span></strong>
          ${matRef ? ` · Stock actual en inventario: <strong class="mono">${matRef.stock_actual} ${escapeHtml(matRef.unidad)}</strong>` : ""}
        </div>
      </div>
    `;
  })();
  const stockStatusBadge = o.estado === "anulado"
    ? `<span class="badge badge--danger" style="font-size:10.5px;">Orden Anulada</span>`
    : isOrderStockDeductibleState(o.estado)
      ? `<span class="badge badge--ok" style="font-size:10.5px;"><i class="fas fa-check-circle"></i> Descontado del inventario</span>`
      : `<span class="badge badge--warn" style="font-size:10.5px;"><i class="fas fa-clock"></i> Pendiente (se descuenta en Producción)</span>`;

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

          ${highlightMatBalanceHtml}

          <div class="card" style="background:var(--bg-subtle); padding:14px;">
            <div class="form-grid">
              <div><small style="color:var(--text-muted);">Cliente</small><div style="font-weight:700;">${escapeHtml(o.nombre_cliente)} ${o.telefono_cliente ? `· ${escapeHtml(o.telefono_cliente)}` : ""}</div></div>
              <div><small style="color:var(--text-muted);">Fechas</small><div class="mono" style="font-size:12.5px;">Tomado: ${formatShortDate(o.fecha_toma_pedido)} · Entrega: <strong>${formatShortDate(o.fecha_entrega)} (${escapeHtml(o.hora_entrega || "Por acordar")})</strong></div></div>
              <div class="form-field--full" style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <div>
                  <small style="color:var(--text-muted);">${getOrderAssigneeIds(o).length > 1 ? "Equipo Asignado" : "Responsable Asignado"}</small>
                  <div style="font-weight:700; display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                    <i class="fas ${getOrderAssigneeIds(o).length > 1 ? "fa-users" : "fa-user-pen"}" style="color:var(--bc-berry);"></i>
                    <span>${escapeHtml(formatOrderAssigneesLabel(o))}</span>
                    ${getOrderAssigneeIds(o).length > 1 ? `<span class="badge badge--berry" style="font-size:10px;">Trabajo en equipo (${getOrderAssigneeIds(o).length})</span>` : ""}
                  </div>
                </div>
                ${showMoney && o.estado !== "anulado" ? `<button type="button" class="btn btn--outline btn--xs" onclick="openReassignOrderModal('${o.id_orden}')"><i class="fas fa-people-arrows"></i> Editar Equipo</button>` : ""}
              </div>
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
              <div class="kpi-card" style="--kpi-accent:#d97706; padding:11px;"><div><div class="kpi-label">Mat. Directos</div><div class="kpi-value" style="font-size:1.05rem;">${fmtUsd(o.costo_materiales)}</div><div class="kpi-sub">${matsUsed.length} ítems</div></div></div>
              <div class="kpi-card" style="--kpi-accent:#0284c7; padding:11px;"><div><div class="kpi-label">Insumos y Desgaste (${o.consumibles_modo === "monto" ? "Fijo" : `${getOrderConsumablesPct(o)}%`})</div><div class="kpi-value" style="font-size:1.05rem; color:#0284c7;">−${fmtUsd(o.fondo_consumibles || 0)}</div><div class="kpi-sub">${o.consumibles_modo === "monto" ? "Monto fijo" : "s/ Mat. Directos"}</div></div></div>
              <div class="kpi-card" style="--kpi-accent:#059669; padding:11px;"><div><div class="kpi-label">Utilidad Neta (${marginPct}%)</div><div class="kpi-value" style="font-size:1.05rem; color:#10b981;">${fmtUsd(o.utilidad_estimada)}</div><div class="kpi-sub">Venta − Mat − Fondo</div></div></div>
              <div class="kpi-card" style="--kpi-accent:${o.saldo_pendiente > 0 ? "#dc2626" : "#059669"}; padding:11px;"><div><div class="kpi-label">Saldo Pendiente</div><div class="kpi-value" style="font-size:1.05rem;">${fmtUsd(o.saldo_pendiente)}</div><div class="kpi-sub">Abonado: ${fmtUsd(o.monto_abonado)}</div></div></div>
            </div>
          ` : ""}

          <!-- MATERIALES USADOS EN LA ORDEN -->
          <div class="order-detail-mat-section">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <strong style="font-size:13px; color:var(--text-brand);"><i class="fas fa-boxes-stacked"></i> Materiales Directos de la Orden (${matsUsed.length})</strong>
                ${stockStatusBadge}
              </div>
              ${o.estado !== "anulado" ? `<button type="button" class="btn btn--outline btn--xs" onclick="openOrderMaterialsQuickModal('${o.id_orden}')"><i class="fas fa-pen"></i> Editar Materiales</button>` : ""}
            </div>
            ${matsUsed.length === 0
              ? `<div style="font-size:12px; color:var(--text-muted); padding:8px 10px; border-radius:9px; background:var(--bg-subtle);">Esta orden no tiene materiales directos registrados actualmente.</div>`
              : `<div class="table-wrap"><table class="bc-table">
                  <thead><tr><th>Material</th><th>Cant.</th><th>Merma</th><th>Total</th><th>Descontado</th>${showMoney ? `<th>C. Unit</th><th>Subtotal</th>` : ""}</tr></thead>
                  <tbody>
                    ${matsUsed.map((m) => {
                      const isTempMat = isTempOrderMaterialRow(m) && !m.material_id;
                      const invMat = m.material_id ? getMaterialById(m.material_id) : null;
                      const qty = Number(m.cantidad) || 0;
                      const merma = Number(m.merma) || 0;
                      const totalU = round2(qty + merma);
                      const descU = isTempMat ? 0 : (m.descontado_qty !== undefined && m.descontado_qty !== null ? Number(m.descontado_qty) : (isOrderStockDeductibleState(o.estado) ? totalU : 0));
                      const unit = m.unidad || (invMat && invMat.unidad) || "";
                      const isHl = highlightMatId && String(m.material_id || "") === highlightMatId;
                      return `
                        <tr class="${isHl ? "kardex-row-highlight" : ""}">
                          <td><strong>${escapeHtml(m.nombre || (invMat && invMat.nombre) || "Material")}</strong>${invMat && invMat.codigo ? ` <span class="mono" style="font-size:10.5px; color:var(--text-muted);">[${escapeHtml(invMat.codigo)}]</span>` : ""}${isTempMat ? ` <span class="badge badge--warn" style="font-size:9.5px; margin-left:4px;"><i class="fas fa-sparkles"></i> Sin inventario</span>` : ""}</td>
                          <td class="mono">${qty} ${escapeHtml(unit)}</td>
                          <td class="mono" style="color:${merma > 0 ? "#d97706" : "var(--text-muted)"};">${merma > 0 ? `+${merma}` : "0"}</td>
                          <td class="mono" style="font-weight:700;">${totalU} ${escapeHtml(unit)}</td>
                          <td class="mono" style="font-weight:700; color:${isTempMat ? "#d97706" : (descU > 0 ? "#dc2626" : "var(--text-muted)")};">${isTempMat ? "Compras" : (descU > 0 ? `−${descU}` : "0")}</td>
                          ${showMoney ? `<td class="mono">${fmtUsd(m.costo_unitario || 0)}</td><td class="mono" style="font-weight:700;">${fmtUsd(m.subtotal !== undefined ? m.subtotal : round2(totalU * (Number(m.costo_unitario) || 0)))}</td>` : ""}
                        </tr>
                      `;
                    }).join("")}
                  </tbody>
                </table></div>`}
          </div>

          <!-- HISTORIAL KARDEX DE ESTA ORDEN -->
          <details class="order-kardex-details" ${fromKardex || orderMovs.length > 0 ? "open" : ""}>
            <summary>
              <span><i class="fas fa-clock-rotate-left" style="color:var(--bc-berry);"></i> Movimientos de Inventario (Kardex) de esta Orden (${orderMovs.length})</span>
              <span style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; font-size:11px;">
                ${movsConsumedCount > 0 ? `<span class="badge badge--berry" style="font-size:10px;">${movsConsumedCount} consumo${movsConsumedCount === 1 ? "" : "s"}</span>` : ""}
                ${movsReturnedCount > 0 ? `<span class="badge badge--ok" style="font-size:10px;">${movsReturnedCount} devoluci${movsReturnedCount === 1 ? "ón" : "ones"}</span>` : ""}
              </span>
            </summary>
            <div style="padding:10px 12px;">
              ${orderMovs.length === 0
                ? `<div style="font-size:12px; color:var(--text-muted); text-align:center; padding:8px;">Sin movimientos en el Kardex vinculados a la Orden #${escapeHtml(o.codigo_orden)}.</div>`
                : `<div class="table-wrap"><table class="bc-table">
                    <thead><tr><th>Fecha</th><th>Material</th><th>Tipo</th><th>Cantidad</th>${showMoney ? `<th>Costo</th>` : ""}<th>Motivo / Usuario</th><th>Stock Final</th></tr></thead>
                    <tbody>
                      ${orderMovs.map((mv) => {
                        const isHl = highlightMatId && String(mv.material_id || "") === highlightMatId;
                        return `
                          <tr class="${isHl ? "kardex-row-highlight" : ""}">
                            <td class="mono" style="font-size:11px; white-space:nowrap;">${escapeHtml(mv.fecha_hora)}</td>
                            <td><strong>${escapeHtml(mv.material_nombre)}</strong></td>
                            <td><span class="badge ${mv.cantidad >= 0 ? "badge--ok" : "badge--berry"}" style="font-size:10.5px;">${mv.tipo === "devolucion_orden" ? "Devolución" : mv.tipo === "consumo_orden" ? "Uso Orden" : escapeHtml(mv.tipo || "Mov.")}</span></td>
                            <td class="mono" style="font-weight:800; color:${mv.cantidad >= 0 ? "#10b981" : "#dc2626"}; white-space:nowrap;">${mv.cantidad > 0 ? "+" : ""}${mv.cantidad} ${escapeHtml(mv.unidad)}</td>
                            ${showMoney ? `<td class="mono">${fmtUsd(mv.costo_total)}</td>` : ""}
                            <td style="font-size:11.5px;">${escapeHtml(mv.motivo || "")}${mv.usuario_nombre ? ` <span style="color:var(--text-muted);">· ${escapeHtml(mv.usuario_nombre)}</span>` : ""}</td>
                            <td class="mono" style="white-space:nowrap;">${mv.stock_resultante} ${escapeHtml(mv.unidad)}</td>
                          </tr>
                        `;
                      }).join("")}
                    </tbody>
                  </table></div>`}
            </div>
          </details>
        </div>

        <div class="modal-footer" style="justify-content:space-between;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${activeTab !== "ordenes" && showMoney ? `<button type="button" class="btn btn--outline btn--sm" onclick="goToOrderInOrdersTab('${o.id_orden}')" title="Ir a la pestaña Órdenes Taller y ubicar esta orden"><i class="fas fa-arrow-up-right-from-square" style="color:var(--bc-plum);"></i> Ver en Órdenes</button>` : ""}
            ${showMoney && o.estado !== "anulado" ? `<button type="button" class="btn btn--outline btn--sm" onclick="openOrderModal('${o.id_orden}')"><i class="fas fa-pen"></i> Editar</button>` : ""}
            <button type="button" class="btn btn--outline btn--sm" onclick="openOrderPhotosModal('${o.id_orden}')"><i class="fas fa-photo-film"></i> Fotos/Videos</button>
            <button type="button" class="btn btn--outline btn--sm" onclick="openBitacoraModal('${o.id_orden}')"><i class="fas fa-comments"></i> Bitácora</button>
            ${showMoney ? `
              <button type="button" class="btn btn--outline btn--sm" onclick="openWhatsAppOrderModal('${o.id_orden}', 'propuesta')" title="Enviar Propuesta de Diseño con imagen al cliente"><i class="fas fa-palette" style="color:#a21caf;"></i> Propuesta</button>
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
    syncOrderTempMaterialsToShoppingList(o, true);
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
  if (o.estado === newState) return;
  if (["revision", "listo", "entregado"].includes(newState) && o.inicio_activo_ts) pauseOrderTimerSilently(o);
  const prevStageLabel = getStateMeta(o.estado).label;
  const prevBom = JSON.parse(JSON.stringify(o.materiales_usados || []));
  o.estado = newState;
  const sr = syncOrderStockAutomatically(o, prevBom);
  o.ultima_actualizacion = getLocalDateTimeISO();
  addBitacoraSystemEntry(o, "estado", `${currentUser ? currentUser.nombre : "Equipo"} cambió fase de #${o.codigo_orden}: ${prevStageLabel} → ${getStateMeta(newState).label}.${sr.deductedCount > 0 ? ` (${sr.deductedCount} material/es descontados del inventario)` : sr.returnedCount > 0 ? ` (${sr.returnedCount} material/es devueltos al inventario)` : ""}`);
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
    if (consumablesLifecycleFilter === "con_ciclo") {
      list = list.filter((m) => getMaterialLifecycleStatus(m).active);
    } else if (consumablesLifecycleFilter === "vigente") {
      list = list.filter((m) => {
        const lc = getMaterialLifecycleStatus(m);
        return lc.active && lc.status === "vigente";
      });
    } else if (consumablesLifecycleFilter === "por_vencer") {
      list = list.filter((m) => getMaterialLifecycleStatus(m).soonCycles.length > 0);
    } else if (consumablesLifecycleFilter === "vencido") {
      list = list.filter((m) => getMaterialLifecycleStatus(m).expiredCycles.length > 0);
    }
  } else if (effectiveTab === "alertas") {
    list = getActiveMaterialsSorted("all")
      .filter((m) => isMaterialAlerting(m))
      .sort((a, b) => {
        const ai = getMaterialAlertInfo(a);
        const bi = getMaterialAlertInfo(b);
        const aScore = ai.isCycleExpired ? 0 : 1;
        const bScore = bi.isCycleExpired ? 0 : 1;
        if (aScore !== bScore) return aScore - bScore;
        if (ai.isCycleExpired && bi.isCycleExpired) return ai.lifecycle.daysLeft - bi.lifecycle.daysLeft;
        return String(a.nombre || "").localeCompare(String(b.nombre || ""), "es", { sensitivity: "base" });
      });
  } else {
    list = getActiveMaterialsSorted("all");
  }
  const combinedQuery = (materialsSearchQuery || globalSearchQuery || "").trim();
  if (combinedQuery) {
    list = filterMaterialsByCodeOrName(list, combinedQuery);
  }
  return list;
}

function renderSingleCycleCardHtml(c) {
  if (!c || !c.active) return "";
  const isMaint = c.kind === "mantenimiento";
  const ico = c.status === "vencido"
    ? (isMaint ? "fa-screwdriver-wrench" : "fa-triangle-exclamation")
    : c.status === "por_vencer"
      ? "fa-hourglass-half"
      : (isMaint ? "fa-screwdriver-wrench" : "fa-shield-heart");
  const barColor = c.status === "vencido" ? "#dc2626" : c.status === "por_vencer" ? "#f59e0b" : "#10b981";
  const kindPrefix = isMaint ? "🔧 Mantenimiento" : "♻️ Reemplazo / Vida útil";
  return `
    <div class="mat-lifecycle-box mat-lifecycle-box--${c.status}">
      <div class="mat-lifecycle-top">
        <span style="display:inline-flex; align-items:center; gap:5px; flex-wrap:wrap;">
          <strong style="font-size:11px; color:var(--text-main);">${kindPrefix}</strong>
          <span class="badge ${c.badgeClass} ${c.status === "vencido" ? "badge--blink" : ""}" style="font-size:9.5px; padding:1.5px 6px;">
            <i class="fas ${ico}"></i> ${escapeHtml(c.label)}
          </span>
        </span>
        <span class="mono mat-lifecycle-rem" style="color:${c.color};">${escapeHtml(c.remainingLabel)}</span>
      </div>
      <div class="mat-lifecycle-dates">
        <span><i class="far fa-calendar"></i> ${escapeHtml(c.startLabel)}: <strong>${formatShortDate(c.startDate)}</strong> → ${escapeHtml(c.dueLabel)}: <strong>${formatShortDate(c.dueDate)}</strong></span>
        <span>· ${escapeHtml(c.durationLabel)}${c.estCost > 0 ? ` · Est. <strong class="mono">${fmtUsd(c.estCost)}</strong>` : ""}</span>
      </div>
      <div class="mat-lifecycle-bar" title="Avance del ciclo: ${c.progressPct}%">
        <div class="mat-lifecycle-bar-fill" style="width:${c.progressPct}%; background:${barColor};"></div>
      </div>
    </div>
  `;
}

function renderMaterialLifecycleBlockHtml(m) {
  const lc = getMaterialLifecycleStatus(m);
  if (!lc.active) return "";
  return `<div class="mat-lifecycle-stack">${lc.activeCycles.map((c) => renderSingleCycleCardHtml(c)).join("")}</div>`;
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
        ? (consumablesLifecycleFilter !== "todos"
            ? `No hay herramientas o equipos en el estado seleccionado. <button type="button" class="btn btn--outline btn--xs" style="margin-left:6px;" onclick="consumablesLifecycleFilter='todos'; renderApp();">Ver todos</button>`
            : `Aún no has cargado Insumos y Consumibles (silicón, tintas, cuchillas, tapetes o mantenimiento de equipos). Pulsa <strong>"+ Nuevo Insumo / Equipo"</strong> para empezar.`)
        : isAlertsView
          ? `¡Excelente! No tienes productos por debajo del stock mínimo ni ciclos vencidos.`
          : `Tu inventario de Materiales Directos está vacío. Pulsa <strong>"+ Nuevo Material"</strong> para agregar tus materiales.`;
    return `<tr><td colspan="${colSpan}" style="text-align:center; padding:28px; color:var(--text-muted);">${emptyMsg}</td></tr>`;
  }
  return filteredMats.map((m) => {
    const alertInfo = getMaterialAlertInfo(m);
    const lc = alertInfo.lifecycle;
    const isLow = alertInfo.isStockLow;
    const invType = getMaterialInventoryType(m);
    const subCat = invType === "consumible" ? getConsumableSubcategory(m) : "";
    const isToolWear = subCat === "Desgaste de herramientas/Equipos";
    const typePill = isAlertsView
      ? `<span class="badge ${invType === "consumible" ? (isToolWear ? "badge--warn" : "badge--info") : "badge--plum"}" style="margin-left:6px; font-size:10px;">${invType === "consumible" ? escapeHtml(subCat) : "Material Directo"}</span>`
      : isConsumableView
        ? `<span class="badge ${isToolWear ? "badge--warn" : "badge--info"}" style="margin-left:6px; font-size:10px;"><i class="fas ${isToolWear ? "fa-screwdriver-wrench" : "fa-bottle-droplet"}"></i> ${escapeHtml(subCat)}</span>`
        : "";
    const lifecycleHtml = renderMaterialLifecycleBlockHtml(m);
    const cycleSummaryRows = lc.active
      ? lc.activeCycles.map((c) => `
          <div style="font-size:11px; line-height:1.35; margin-bottom:2px;">
            <span class="mono" style="font-weight:800; color:${c.color};">${c.kind === "mantenimiento" ? "🔧" : "♻️"} ${escapeHtml(c.shortLabel)}</span>
            <div style="font-size:10px; color:var(--text-muted);">${formatShortDate(c.dueDate)}</div>
          </div>
        `).join("")
      : "";
    const cycleDurationRows = lc.active
      ? lc.activeCycles.map((c) => `<div style="font-size:10.5px; color:var(--text-muted); white-space:nowrap;">${c.kind === "mantenimiento" ? "Mant:" : "Vida:"} <strong class="mono">${escapeHtml(c.durationLabel)}</strong></div>`).join("")
      : "";
    const stockCellHtml = (lc.active && lc.soloTiempo)
      ? cycleSummaryRows
      : `<div class="mono" style="font-weight:800; color:${isLow ? "#dc2626" : "#10b981"};">${m.stock_actual} ${escapeHtml(m.unidad)}</div>${cycleSummaryRows}`;
    const minCellHtml = (lc.active && lc.soloTiempo)
      ? cycleDurationRows
      : `<span class="mono" style="color:var(--text-muted);">${m.stock_minimo}</span>${cycleDurationRows}`;
    const refUnitCost = (lc.active && lc.soloTiempo)
      ? (lc.primary.estCost || Number(m.costo_unitario) || 0)
      : (Number(m.costo_unitario) || 0);
    const valueAmount = (lc.active && lc.soloTiempo)
      ? round2(refUnitCost)
      : round2((Number(m.stock_actual) || 0) * (Number(m.costo_unitario) || 0));
    const renewBtnClass = lc.status === "vencido" ? "btn--berry" : lc.status === "por_vencer" ? "btn--warning" : "btn--plum";
    const refPriceTxt = isConsumableView && !lc.active && Number(m.costo_unitario) > 0 ? ` · Ref: ${fmtUsd(m.costo_unitario)}` : "";
    return `
      <tr class="${lc.active && lc.status === "vencido" ? "row-lifecycle-expired" : ""}">
        <td>
          <strong>${escapeHtml(m.nombre)}</strong>${typePill}
          <div style="font-size:11px; color:var(--text-muted);">${m.codigo ? `<span class="mono" style="font-weight:700; color:var(--text-brand);">${escapeHtml(m.codigo)}</span>` : ""} ${m.presentacion_compra ? `${m.codigo ? "· " : ""}${escapeHtml(m.presentacion_compra)}` : ""}${refPriceTxt}</div>
          ${lifecycleHtml}
        </td>
        <td>${stockCellHtml}</td>
        <td>${minCellHtml}</td>
        ${showMoneyCols ? `<td class="mono">${fmtUsd(refUnitCost)}</td><td class="mono">${fmtUsd(valueAmount)}</td>` : ""}
        <td style="font-size:12px;">${escapeHtml(m.ubicacion || "—")}</td>
        <td>
          <div style="display:flex; gap:5px; flex-wrap:nowrap;">
            ${lc.active ? `<button type="button" class="btn ${renewBtnClass} btn--xs" onclick="openMaterialRenewCycleModal('${m.id_material}')" title="${lc.hasBoth ? "Renovar Mantenimiento o Reemplazo" : (lc.mant.active ? "Registrar mantenimiento y reiniciar ciclo" : "Registrar reemplazo y reiniciar vida útil")}"><i class="fas fa-rotate"></i></button>` : ""}
            ${!(lc.active && lc.soloTiempo) ? `<button type="button" class="btn btn--berry btn--xs" onclick="openMaterialExitModal('${m.id_material}')" title="Salida Manual / Descontar sin orden"><i class="fas fa-minus"></i></button>` : ""}
            <button type="button" class="btn btn--warning btn--xs" onclick="addMaterialToShoppingList('${m.id_material}')" title="Agregar a Lista de Compras"><i class="fas fa-cart-plus"></i></button>
            ${isManager(currentUser) ? `
              ${!(lc.active && lc.soloTiempo) ? `<button type="button" class="btn btn--success btn--xs" onclick="openMaterialRestockModal('${m.id_material}')" title="Entrada / Compra"><i class="fas fa-plus"></i></button>` : ""}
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
  if (materialsSubTab === "ocasionales") {
    const occBody = document.getElementById("occasional-materials-tbody");
    if (occBody && typeof renderOccasionalMaterialsRowsHtml === "function") occBody.innerHTML = renderOccasionalMaterialsRowsHtml(getFilteredOccasionalMaterials());
  } else {
    const tbody = document.getElementById("materials-table-tbody");
    if (tbody) tbody.innerHTML = renderMaterialsTableRowsHtml(getFilteredSortedMaterials());
  }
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
  if (typeof backfillOccasionalMaterialsFromOrders === "function") backfillOccasionalMaterialsFromOrders(true);
  const allActiveMats = getActiveMaterialsSorted("all");
  const contableMats = getActiveMaterialsSorted("contable");
  const consumableMats = getActiveMaterialsSorted("consumible");
  const occasionalMats = getActiveMaterialsSorted("ocasional");
  const lowList = allActiveMats.filter((m) => isMaterialAlerting(m));
  const tempShortages = getActiveTempOrderShortages();
  const totalLowCount = lowList.length + tempShortages.length;
  const lowCycleCount = lowList.filter((m) => getMaterialAlertInfo(m).isCycleExpired).length;
  const lowStockOnlyCount = lowList.length - lowCycleCount;
  const dueSoonList = allActiveMats.filter((m) => {
    const a = getMaterialAlertInfo(m);
    return a.isCycleSoon && !a.isAlert;
  });
  const shopPending = (db.lista_compras || []).filter((c) => !c.comprado);
  const contableCapitalUsd = round2(contableMats.reduce((s, m) => s + (Number(m.stock_actual) || 0) * (Number(m.costo_unitario) || 0), 0));
  const consStats = getConsumablesReserveStats();
  const filteredMats = getFilteredSortedMaterials();
  const isConsumableView = materialsSubTab === "consumibles";
  const isAlertsView = materialsSubTab === "alertas";
  const showMoneyCols = isManager(currentUser) && !isConsumableView;

  const lowSubParts = [];
  if (lowStockOnlyCount > 0) lowSubParts.push(`${lowStockOnlyCount} stock`);
  if (lowCycleCount > 0) lowSubParts.push(`${lowCycleCount} ciclo vencido`);
  if (tempShortages.length > 0) lowSubParts.push(`${tempShortages.length} ocasional`);
  const lowKpiSub = lowSubParts.length
    ? lowSubParts.join(" · ")
    : (dueSoonList.length > 0 ? `Alertas · ${dueSoonList.length} por vencer` : "Alertas de reposición");

  return `
    <div class="page-header">
      <div><h1 class="page-title"><i class="fas fa-boxes-stacked"></i> Control de Inventario (A–Z)</h1><p class="page-subtitle">1. Materiales Directos (por pedido) + 2. Insumos, Desgaste y Mantenimiento Preventivo (doble ciclo: mantenimiento + vida útil) · Kardex</p></div>
      <div class="page-actions">
        <button type="button" class="btn btn--outline btn--sm" onclick="openMaterialExitModal()"><i class="fas fa-minus-circle" style="color:#92365e;"></i> Salida Manual</button>
        ${isManager(currentUser) ? `
          <button type="button" class="btn btn--plum btn--sm" onclick="openMaterialRestockModal()"><i class="fas fa-cart-plus"></i> Comprar / Reponer</button>
          <button type="button" class="btn btn--berry btn--sm" onclick="openMaterialModal(null, '${isConsumableView ? "consumible" : "contable"}')"><i class="fas fa-plus-circle"></i> ${isConsumableView ? "Nuevo Insumo / Equipo" : "Nuevo Material"}</button>
        ` : ""}
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card" style="--kpi-accent:#542b5e; cursor:pointer;" onclick="materialsSubTab='contable'; renderApp();"><div class="kpi-icon"><i class="fas fa-boxes-stacked"></i></div><div><div class="kpi-label">Materiales Directos (${contableMats.length})</div><div class="kpi-value">${isManager(currentUser) ? fmtUsd(contableCapitalUsd) : `${contableMats.length} ítems`}</div><div class="kpi-sub">${isManager(currentUser) ? `Capital en materiales · ${fmtBs(contableCapitalUsd)}` : "Descuento por pedido"}</div></div></div>
      <div class="kpi-card" style="--kpi-accent:#0284c7; cursor:pointer;" onclick="materialsSubTab='consumibles'; renderApp();"><div class="kpi-icon"><i class="fas fa-bottle-droplet"></i></div><div><div class="kpi-label">Insumos y Equipos (${consumableMats.length})</div><div class="kpi-value">${isManager(currentUser) ? fmtUsd(consStats.available) : `${consumableMats.length} ítems`}</div><div class="kpi-sub">${isManager(currentUser) ? `% Insumos y Desgaste ${consStats.pct}% (${fmtUsd(consStats.accrued)} − ${fmtUsd(consStats.spent)})` : "Stock mínimo y ciclos"}</div></div></div>
      <div class="kpi-card" style="--kpi-accent:#d97706; cursor:pointer;" onclick="materialsSubTab='alertas'; renderApp();"><div class="kpi-icon"><i class="fas fa-triangle-exclamation"></i></div><div><div class="kpi-label">Stock Bajo / Vencidos</div><div class="kpi-value">${totalLowCount}</div><div class="kpi-sub">${lowKpiSub}</div></div></div>
      <div class="kpi-card" style="--kpi-accent:#f59e0b; cursor:pointer;" onclick="materialsSubTab='compras'; renderApp();"><div class="kpi-icon"><i class="fas fa-cart-shopping"></i></div><div><div class="kpi-label">Lista de Compras</div><div class="kpi-value">${shopPending.length}</div><div class="kpi-sub">Pendientes por comprar</div></div></div>
    </div>

    <div class="filter-bar">
      <button type="button" class="pill-tab ${materialsSubTab === "contable" ? "active" : ""}" onclick="materialsSubTab='contable'; renderApp();"><i class="fas fa-boxes-stacked"></i> Materiales Directos (${contableMats.length})</button>
      <button type="button" class="pill-tab ${materialsSubTab === "consumibles" ? "active" : ""}" onclick="materialsSubTab='consumibles'; renderApp();"><i class="fas fa-bottle-droplet"></i> Insumos y Consumibles (${consumableMats.length})</button>
      <button type="button" class="pill-tab ${materialsSubTab === "ocasionales" ? "active" : ""}" onclick="materialsSubTab='ocasionales'; renderApp();"><i class="fas fa-sparkles"></i> Material Ocasional (${occasionalMats.length})</button>
      <button type="button" class="pill-tab ${materialsSubTab === "alertas" ? "active" : ""}" onclick="materialsSubTab='alertas'; renderApp();">Stock Bajo (${totalLowCount})</button>
      <button type="button" class="pill-tab ${materialsSubTab === "compras" ? "active" : ""}" onclick="materialsSubTab='compras'; renderApp();"><i class="fas fa-cart-shopping"></i> Compras (${shopPending.length})</button>
      <button type="button" class="pill-tab ${materialsSubTab === "kardex" ? "active" : ""}" onclick="materialsSubTab='kardex'; renderApp();">Kardex (${db.movimientos_materiales.length})</button>
      ${(materialsSubTab === "contable" || materialsSubTab === "consumibles" || materialsSubTab === "ocasionales" || materialsSubTab === "alertas") ? `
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
      const catPool = consumablesCatFilter === "todas"
        ? consumableMats
        : consumableMats.filter((m) => getConsumableSubcategory(m) === consumablesCatFilter);
      const cyclePool = catPool.filter((m) => getMaterialLifecycleStatus(m).active);
      const cntVigente = cyclePool.filter((m) => getMaterialLifecycleStatus(m).status === "vigente").length;
      const cntPorVencer = cyclePool.filter((m) => getMaterialLifecycleStatus(m).soonCycles.length > 0).length;
      const cntVencido = cyclePool.filter((m) => getMaterialLifecycleStatus(m).expiredCycles.length > 0).length;
      return `
      <div class="alert-banner alert-banner--info" style="margin-bottom:10px;">
        <div style="font-size:12.5px; line-height:1.45;">
          <strong><i class="fas fa-screwdriver-wrench" style="color:#0284c7;"></i> Insumos, Desgaste y Mantenimiento Preventivo (Doble Ciclo):</strong>
          Un mismo equipo (ej. Plotter Cameo, computadora) puede llevar a la vez <strong>🔧 Mantenimiento recurrente</strong> (cada 4–6 meses) y <strong>♻️ Reemplazo / Vida útil</strong> desde su fecha real de compra (ej. 36 meses), cada uno con su propio costo y renovación independiente.
          ${isManager(currentUser) ? `<div style="margin-top:4px;"><strong>Fondo % Insumos y Desgaste (${consStats.pct}% por defecto sobre Mat. Directos · editable en cada orden):</strong> Base Mat. Dir. <span class="mono">${fmtUsd(consStats.totalDirectMaterials)}</span> · Apartado <span class="mono">${fmtUsd(consStats.accrued)}</span> · Gastado <span class="mono">${fmtUsd(consStats.spent)}</span> · Disponible <strong class="mono" style="color:${consStats.available >= 0 ? "#059669" : "#dc2626"};">${fmtUsd(consStats.available)}</strong></div>` : ""}
        </div>
        ${isManager(currentUser) ? `<button type="button" class="btn btn--outline btn--sm" onclick="openConsumablesReservePercentModal()"><i class="fas fa-percent"></i> Ajustar ${consStats.pct}%</button>` : ""}
      </div>
      <div class="filter-bar" style="margin-bottom:8px;">
        <button type="button" class="pill-tab ${consumablesCatFilter === "todas" ? "active" : ""}" onclick="consumablesCatFilter='todas'; renderApp();">Todos los Insumos (${consumableMats.length})</button>
        <button type="button" class="pill-tab ${consumablesCatFilter === "Insumos consumibles" ? "active" : ""}" onclick="consumablesCatFilter='Insumos consumibles'; renderApp();"><i class="fas fa-bottle-droplet"></i> Insumos consumibles (${countCons})</button>
        <button type="button" class="pill-tab ${consumablesCatFilter === "Desgaste de herramientas/Equipos" ? "active" : ""}" onclick="consumablesCatFilter='Desgaste de herramientas/Equipos'; renderApp();"><i class="fas fa-screwdriver-wrench"></i> Desgaste de herramientas/Equipos (${countWear})</button>
      </div>
      ${(cyclePool.length > 0 || consumablesCatFilter === "Desgaste de herramientas/Equipos") ? `
        <div class="lifecycle-status-strip">
          <span style="font-size:11.5px; font-weight:700; color:var(--text-muted); margin-right:4px;"><i class="fas fa-clock"></i> Estado de ciclos:</span>
          <button type="button" class="lifecycle-filter-chip ${consumablesLifecycleFilter === "todos" ? "active" : ""}" onclick="consumablesLifecycleFilter='todos'; renderApp();">Todos (${catPool.length})</button>
          <button type="button" class="lifecycle-filter-chip lifecycle-filter-chip--ok ${consumablesLifecycleFilter === "vigente" ? "active" : ""}" onclick="consumablesLifecycleFilter='vigente'; renderApp();"><i class="fas fa-circle-check"></i> Vigentes (${cntVigente})</button>
          <button type="button" class="lifecycle-filter-chip lifecycle-filter-chip--warn ${consumablesLifecycleFilter === "por_vencer" ? "active" : ""}" onclick="consumablesLifecycleFilter='por_vencer'; renderApp();"><i class="fas fa-hourglass-half"></i> Por cumplir ciclo (${cntPorVencer})</button>
          <button type="button" class="lifecycle-filter-chip lifecycle-filter-chip--danger ${consumablesLifecycleFilter === "vencido" ? "active" : ""}" onclick="consumablesLifecycleFilter='vencido'; renderApp();"><i class="fas fa-triangle-exclamation"></i> Requieren cambio / mant. (${cntVencido})</button>
        </div>
      ` : ""}
    `; })() : ""}

    ${materialsSubTab === "kardex" ? renderMaterialsKardexTable() : materialsSubTab === "compras" ? renderShoppingListTab() : materialsSubTab === "ocasionales" ? renderOccasionalMaterialsTab() : `
      ${isAlertsView && tempShortages.length > 0 ? `
        <div class="card" style="margin-bottom:14px; border-color:rgba(245,158,11,0.5); padding:0; overflow:hidden;">
          <div class="card-header" style="padding:12px 15px; margin:0; border-bottom:1px solid var(--border-subtle); background:rgba(245,158,11,0.08);">
            <div>
              <h2 class="card-title"><i class="fas fa-sparkles" style="color:#d97706;"></i> Faltantes de Material Ocasional por Orden (${tempShortages.length})</h2>
              <div style="font-size:11.5px; color:var(--text-muted);">Materiales ocasionales pendientes de comprar para órdenes activas. Su último precio queda guardado en la sección <strong>Material Ocasional</strong>.</div>
            </div>
            <button type="button" class="btn btn--warning btn--xs" onclick="materialsSubTab='compras'; renderApp();"><i class="fas fa-cart-shopping"></i> Ver en Compras</button>
          </div>
          <div class="table-wrap" style="border:none;"><table class="bc-table">
            <thead><tr><th>Material Ocasional</th><th>Orden / Cliente</th><th>Stock</th><th>Faltante</th>${isManager(currentUser) ? `<th>Est. Manual</th>` : ""}<th>Acciones</th></tr></thead>
            <tbody>
              ${tempShortages.map((s) => `
                <tr>
                  <td>
                    <strong>${escapeHtml(s.nombre)}</strong>
                    <span class="badge badge--warn" style="margin-left:6px; font-size:9.5px;"><i class="fas fa-sparkles"></i> Sin inventario</span>
                  </td>
                  <td>
                    ${renderOrderCodeLinkHtml(s.order.id_orden, s.order.codigo_orden)}
                    <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">${escapeHtml(s.order.nombre_cliente || "")}</div>
                  </td>
                  <td class="mono" style="color:#dc2626; font-weight:800;">0 ${escapeHtml(s.unidad)}</td>
                  <td class="mono" style="font-weight:800;">${s.qty} ${escapeHtml(s.unidad)}</td>
                  ${isManager(currentUser) ? `<td class="mono" style="font-weight:700; color:var(--text-brand);">${fmtUsd(s.totalCost)} <small style="color:var(--text-muted);">(${fmtUsd(s.unitCost)}/u)</small></td>` : ""}
                  <td>
                    <div style="display:flex; gap:5px; flex-wrap:nowrap;">
                      ${s.shopItem ? `<button type="button" class="btn btn--success btn--xs" onclick="markShoppingItemPurchasedAndRestock('${escapeHtml(s.shopItem.id_compra)}')"><i class="fas fa-check"></i> Comprado</button>` : `<button type="button" class="btn btn--warning btn--xs" onclick="autoPopulateShoppingListFromLowStock()"><i class="fas fa-cart-plus"></i> Compras</button>`}
                    </div>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table></div>
        </div>
      ` : ""}
      <div class="card" style="padding:0; overflow:hidden;"><div class="table-wrap" style="border:none;"><table class="bc-table">
        <thead><tr><th>${isConsumableView ? "Insumo / Herramienta / Equipo (A–Z)" : isAlertsView ? "Inventario / Equipos en Alerta" : "Material Directo (A–Z)"}</th><th>${isConsumableView || isAlertsView ? "Stock / Estado" : "Stock"}</th><th>${isConsumableView || isAlertsView ? "Mínimo / Ciclo" : "Mínimo"}</th>${showMoneyCols ? `<th>Costo Unit.</th><th>Valor</th>` : ""}<th>Ubicación</th><th>Acciones</th></tr></thead>
        <tbody id="materials-table-tbody">
          ${renderMaterialsTableRowsHtml(filteredMats)}
        </tbody>
      </table></div></div>
      ${isAlertsView && dueSoonList.length > 0 ? `
        <div class="card" style="margin-top:14px; border-color:rgba(245,158,11,0.45);">
          <div class="card-header" style="margin-bottom:10px;">
            <div>
              <h2 class="card-title"><i class="fas fa-hourglass-half" style="color:#d97706;"></i> Próximos a cumplir su ciclo (${dueSoonList.length})</h2>
              <div style="font-size:12px; color:var(--text-muted);">Herramientas o equipos vigentes que están por vencer pronto (puedes presupuestarlos en Lista de Compras o renovar su ciclo).</div>
            </div>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:10px;">
            ${dueSoonList.map((m) => {
              const lc = getMaterialLifecycleStatus(m);
              const soonC = lc.soonCycles[0] || lc.primary;
              return `
                <div style="padding:11px 13px; border-radius:12px; background:var(--bg-subtle); border:1.5px solid rgba(245,158,11,0.35); display:flex; flex-direction:column; gap:7px;">
                  <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                    <div>
                      <strong style="font-size:13px;">${escapeHtml(m.nombre)}</strong>
                      <div style="font-size:11px; color:var(--text-muted);">${soonC.kind === "mantenimiento" ? "🔧 Mantenimiento preventivo" : "♻️ Reemplazo / Vida útil"}${soonC.estCost > 0 ? ` · Est: ${fmtUsd(soonC.estCost)}` : ""}</div>
                    </div>
                    <span class="badge badge--warn" style="font-size:10px; flex-shrink:0;">${escapeHtml(soonC.remainingLabel)}</span>
                  </div>
                  ${renderMaterialLifecycleBlockHtml(m)}
                  <div style="display:flex; gap:6px; justify-content:flex-end;">
                    <button type="button" class="btn btn--warning btn--xs" onclick="addMaterialToShoppingList('${m.id_material}')"><i class="fas fa-cart-plus"></i> Presupuestar</button>
                    <button type="button" class="btn btn--plum btn--xs" onclick="openMaterialRenewCycleModal('${m.id_material}', '${soonC.kind}')"><i class="fas fa-rotate"></i> Renovar ciclo</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      ` : ""}
    `}
  `;
}

function calcMaterialReplenishQty(material, cycleKind = "") {
  if (!material) return 0;
  const lc = getMaterialLifecycleStatus(material);
  const stockMin = Math.max(0, Number(material.stock_minimo) || 0);
  const stockAct = Math.max(0, Number(material.stock_actual) || 0);
  const stockDeficit = lc.active && lc.soloTiempo ? 0 : Math.max(0, round2(stockMin - stockAct));
  if (cycleKind === "mantenimiento") {
    return lc.mant.active && lc.mant.status === "vencido" ? 1 : 0;
  }
  if (cycleKind === "reemplazo") {
    return lc.reemp.active && lc.reemp.status === "vencido" ? Math.max(1, stockDeficit) : (lc.soloTiempo ? 0 : stockDeficit);
  }
  if (lc.active && lc.expiredCycles.length > 0) {
    return Math.max(1, stockDeficit);
  }
  return stockDeficit;
}

function isManualShoppingQty(item) {
  if (!item) return false;
  return Boolean(item.cantidad_manual) || /cantidad\s+manual/i.test(String(item.notas || ""));
}

function getShoppingItemResolvedValues(item) {
  const tempTag = parseTempOrderShoppingTag(item);
  const storedQty = Math.max(0, Number(item && item.cantidad) || 0);
  const storedUnitCost = Number(item && item.costo_estimado_unit) || 0;
  if (tempTag.isTempOrder) {
    const tempOrder = tempTag.orderId ? getOrderById(tempTag.orderId) : null;
    const total = Number.isFinite(Number(item && item.costo_estimado_total))
      ? round2(Number(item.costo_estimado_total))
      : round2(storedQty * storedUnitCost);
    return {
      mat: null,
      isTempOrder: true,
      tempOrderId: tempTag.orderId,
      tempOrder,
      isAuto: false,
      qty: storedQty,
      unidad: (item && item.unidad) || "unidad",
      unitCost: storedUnitCost,
      totalCost: total,
      stockMin: 0,
      stockAct: 0,
      deficit: storedQty,
      stockDeficit: storedQty,
      lifecycle: getMaterialLifecycleStatus(null),
      cycleTarget: "",
      targetCycle: null,
      isCycleItem: false,
      isCycleDue: false
    };
  }
  const mat = (!item || item.comprado || !item.material_id) ? null : getMaterialById(item.material_id);
  if (!mat) {
    const total = Number.isFinite(Number(item && item.costo_estimado_total))
      ? round2(Number(item.costo_estimado_total))
      : round2(storedQty * storedUnitCost);
    return {
      mat: null,
      isTempOrder: false,
      tempOrderId: "",
      tempOrder: null,
      isAuto: false,
      qty: storedQty,
      unidad: (item && item.unidad) || "und",
      unitCost: storedUnitCost,
      totalCost: total,
      stockMin: 0,
      stockAct: 0,
      deficit: 0,
      stockDeficit: 0,
      lifecycle: getMaterialLifecycleStatus(null),
      cycleTarget: "",
      targetCycle: null,
      isCycleItem: false,
      isCycleDue: false
    };
  }
  const lc = getMaterialLifecycleStatus(mat);
  const explicitTarget = getShoppingItemCycleTarget(item);
  const cycleTarget = lc.active
    ? (explicitTarget || (lc.primary ? lc.primary.kind : ""))
    : "";
  const targetCycle = cycleTarget === "mantenimiento"
    ? lc.mant
    : cycleTarget === "reemplazo"
      ? lc.reemp
      : (lc.active ? lc.primary : null);
  const stockMin = Math.max(0, Number(mat.stock_minimo) || 0);
  const stockAct = Math.max(0, Number(mat.stock_actual) || 0);
  const stockDeficit = lc.active && lc.soloTiempo ? 0 : Math.max(0, round2(stockMin - stockAct));
  const deficit = calcMaterialReplenishQty(mat, cycleTarget);
  const isManual = isManualShoppingQty(item);
  const qty = isManual ? storedQty : deficit;
  const cycleCost = targetCycle && targetCycle.active && targetCycle.estCost > 0 ? targetCycle.estCost : 0;
  const unitCost = cycleCost > 0 ? cycleCost : (Number(mat.costo_unitario) > 0 ? Number(mat.costo_unitario) : storedUnitCost);
  const totalCost = round2(qty * unitCost);
  const isCycleDue = Boolean(targetCycle && targetCycle.active && targetCycle.status === "vencido");
  return {
    mat,
    isTempOrder: false,
    tempOrderId: "",
    tempOrder: null,
    isAuto: !isManual,
    qty,
    unidad: mat.unidad || (item && item.unidad) || "und",
    unitCost,
    totalCost,
    stockMin,
    stockAct,
    deficit,
    stockDeficit,
    lifecycle: lc,
    cycleTarget,
    targetCycle,
    isCycleItem: Boolean(targetCycle && targetCycle.active),
    isCycleDue
  };
}

function syncPendingShoppingListFromInventory() {
  if (!db || !Array.isArray(db.lista_compras)) return 0;
  let updatedCount = 0;
  db.lista_compras.forEach((item) => {
    if (!item || item.comprado || !item.material_id) return;
    if (parseTempOrderShoppingTag(item).isTempOrder) return;
    if (isManualShoppingQty(item)) return;
    const mat = getMaterialById(item.material_id);
    if (!mat) return;
    const info = getShoppingItemResolvedValues(item);
    const lc = info.lifecycle;
    const tc = info.targetCycle;
    const stockMin = info.stockMin;
    const stockAct = info.stockAct;
    const deficit = info.deficit;
    const unitCost = info.unitCost;
    const totalCost = round2(deficit * unitCost);
    const nextUnit = mat.unidad || item.unidad || "und";
    const nextName = (info.isCycleItem && lc.hasBoth && info.cycleTarget)
      ? `${info.cycleTarget === "mantenimiento" ? "Mantenimiento" : "Reemplazo"} — ${mat.nombre}`
      : (mat.nombre || item.nombre);
    const nextProv = mat.proveedor || item.proveedor || "";
    const nextPrio = deficit > 0 ? "alta" : "normal";
    let nextNotes = "";
    if (tc && tc.active && tc.status === "vencido") {
      const tag = tc.kind === "mantenimiento" ? "[Mantenimiento]" : "[Reemplazo]";
      nextNotes = `${tag} Ciclo vencido (${formatShortDate(tc.dueDate)}) · ${tc.durationLabel}`;
    } else if (tc && tc.active && (lc.soloTiempo || tc.kind === "mantenimiento")) {
      const tag = tc.kind === "mantenimiento" ? "[Mantenimiento]" : "[Reemplazo]";
      nextNotes = `${tag} Ciclo vigente (Hasta ${formatShortDate(tc.dueDate)})`;
    } else if (deficit > 0) {
      nextNotes = `Mín: ${stockMin} − Actual: ${stockAct}`;
    } else {
      nextNotes = `Stock en mínimo (${stockAct}/${stockMin})`;
    }
    const isAutoNote = !item.notas || /^Stock actual:|^Mín:|^Stock en mínimo|^Ciclo vencido|^Ciclo vigente|^\[Mantenimiento\]|^\[Reemplazo\]/i.test(String(item.notas).trim());

    if (
      Number(item.cantidad) !== deficit ||
      Number(item.costo_estimado_unit) !== unitCost ||
      Number(item.costo_estimado_total) !== totalCost ||
      item.unidad !== nextUnit ||
      item.nombre !== nextName ||
      item.proveedor !== nextProv ||
      item.prioridad !== nextPrio ||
      (isAutoNote && item.notas !== nextNotes)
    ) {
      item.cantidad = deficit;
      item.unidad = nextUnit;
      item.nombre = nextName;
      item.proveedor = nextProv;
      item.costo_estimado_unit = unitCost;
      item.costo_estimado_total = totalCost;
      item.prioridad = nextPrio;
      if (isAutoNote) item.notas = nextNotes;
      updatedCount++;
    }
  });
  return updatedCount;
}

function renderShoppingListTab() {
  const list = db.lista_compras || [];
  const pending = list.filter((x) => !x.comprado);
  const bought = list.filter((x) => x.comprado);
  const resolvedMap = new Map();
  list.forEach((x) => resolvedMap.set(x.id_compra, getShoppingItemResolvedValues(x)));
  const estTotal = round2(pending.reduce((s, x) => s + (resolvedMap.get(x.id_compra)?.totalCost || 0), 0));
  const coveredPendingCount = pending.filter((x) => {
    const info = resolvedMap.get(x.id_compra);
    return info && info.isAuto && info.mat && info.qty <= 0;
  }).length;
  const expiredCyclesNotInShop = [];
  getActiveMaterialsSorted("all").forEach((m) => {
    const lc = getMaterialLifecycleStatus(m);
    if (!lc.active || !lc.expiredCycles.length) return;
    lc.expiredCycles.forEach((c) => {
      const exists = pending.some((it) => {
        if (it.material_id !== m.id_material) return false;
        const t = getShoppingItemCycleTarget(it);
        return !t || t === c.kind;
      });
      if (!exists) expiredCyclesNotInShop.push({ mat: m, cycle: c });
    });
  });
  return `
    ${expiredCyclesNotInShop.length > 0 ? `
      <div class="alert-banner alert-banner--warn" style="margin-bottom:12px; border-color:rgba(220,38,38,0.42);">
        <div style="font-size:12.5px; line-height:1.45;">
          <strong style="color:#dc2626;"><i class="fas fa-screwdriver-wrench"></i> ${expiredCyclesNotInShop.length} ciclo(s) de mantenimiento o reemplazo vencido(s):</strong>
          ${expiredCyclesNotInShop.slice(0, 4).map((x) => `<strong>${x.cycle.kind === "mantenimiento" ? "🔧" : "♻️"} ${escapeHtml(x.mat.nombre)}</strong>`).join(", ")}${expiredCyclesNotInShop.length > 4 ? ` y ${expiredCyclesNotInShop.length - 4} más` : ""}.
          Agrégalos a la Lista de Compras para priorizar su reposición o presupuesto de mantenimiento.
        </div>
        <button type="button" class="btn btn--berry btn--sm" onclick="autoPopulateShoppingListFromLowStock()"><i class="fas fa-bolt"></i> Traer a Lista</button>
      </div>
    ` : ""}
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title"><i class="fas fa-cart-shopping" style="color:#d97706;"></i> Lista de Compras (${pending.length} pendientes)</h2>
          <div style="font-size:12px; color:var(--text-muted);">Estimado: <strong class="mono" style="color:var(--text-brand);">${fmtUsd(estTotal)}</strong> (${fmtBs(estTotal)}) · Incluye <strong>Stock Bajo</strong>, <strong>Mantenimiento / Vida Útil</strong> y <strong>Materiales Nuevos de Órdenes</strong></div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${coveredPendingCount > 0 ? `<button type="button" class="btn btn--outline btn--sm" onclick="clearCoveredShoppingItems()" title="Eliminar ítems cuyo stock o ciclo ya está cubierto"><i class="fas fa-broom"></i> Quitar cubiertos (${coveredPendingCount})</button>` : ""}
          <button type="button" class="btn btn--warning btn--sm" onclick="autoPopulateShoppingListFromLowStock()"><i class="fas fa-bolt"></i> Traer Stock Bajo</button>
          <button type="button" class="btn btn--plum btn--sm" onclick="openAddCustomShoppingItemModal()"><i class="fas fa-plus"></i> Agregar Ítem</button>
          <button type="button" class="btn btn--success btn--sm" onclick="shareShoppingListWhatsApp()"><i class="fab fa-whatsapp"></i> Enviar / Copiar Lista</button>
        </div>
      </div>
      ${!list.length ? `<p style="text-align:center; padding:26px; color:var(--text-muted); font-size:13px;">Lista vacía. Pulsa "Traer Stock Bajo" o "+ Agregar Ítem".</p>` : `
        <div class="table-wrap"><table class="bc-table">
          <thead><tr><th>Material / Ítem</th><th>Cantidad</th><th>Est. Total</th><th>Proveedor</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>
            ${[...pending, ...bought].map((c) => {
              const info = resolvedMap.get(c.id_compra) || getShoppingItemResolvedValues(c);
              const lc = info.lifecycle;
              const tc = info.targetCycle;
              const isTempOrder = Boolean(info.isTempOrder);
              const displayName = (!c.comprado && info.mat)
                ? (info.isCycleItem && lc.hasBoth && info.cycleTarget ? `${info.cycleTarget === "mantenimiento" ? "Mantenimiento" : "Reemplazo"} — ${info.mat.nombre}` : info.mat.nombre)
                : c.nombre;
              const displayProv = (!c.comprado && info.mat && info.mat.proveedor) || c.proveedor || (isTempOrder && info.tempOrder ? `Orden #${info.tempOrder.codigo_orden}` : "—");
              const isCoveredAuto = !c.comprado && info.isAuto && info.mat && info.qty <= 0;
              const isMaint = info.isCycleItem && info.cycleTarget === "mantenimiento";
              const cyclePill = (!c.comprado && info.isCycleItem && tc)
                ? `<span class="badge ${tc.badgeClass}" style="margin-left:6px; font-size:10px;"><i class="fas ${isMaint ? "fa-screwdriver-wrench" : "fa-shield-heart"}"></i> ${escapeHtml(tc.label)}</span>`
                : (isTempOrder
                    ? `<span class="badge badge--warn" style="margin-left:6px; font-size:10px;"><i class="fas fa-sparkles"></i> Material Ocasional</span> ${info.tempOrder ? renderOrderCodeLinkHtml(info.tempOrder.id_orden, info.tempOrder.codigo_orden, { style: "padding:1px 6px; font-size:10px; margin-left:4px;" }) : ""}`
                    : "");
              const itemSubNote = isTempOrder
                ? `Material ocasional para esta orden${info.tempOrder ? ` — ${info.tempOrder.nombre_cliente}` : ""} · Se registra en Material Ocasional con su último precio`
                : (!c.comprado && info.mat)
                  ? (info.isCycleItem && tc
                      ? `${isMaint ? "🔧 Mantenimiento preventivo" : "♻️ Reemplazo / Vida útil"} · ${tc.dueLabel} ${formatShortDate(tc.dueDate)} (${tc.durationLabel})${!lc.soloTiempo && !isMaint ? ` · Stock ${info.stockAct}/${info.stockMin}` : ""}${!info.isAuto ? " · Cantidad manual" : ""}`
                      : `Stock actual: ${info.stockAct} · Mínimo: ${info.stockMin}${!info.isAuto ? " · Cantidad manual" : ""}`)
                  : (c.notas || "");
              const qtySubHtml = isTempOrder
                ? `<div style="font-size:10.5px; color:#b45309; font-weight:700;">Falla en 0 · Precio manual</div>`
                : (!c.comprado && info.mat)
                  ? (info.isAuto
                      ? (info.qty > 0
                          ? (info.isCycleDue && tc
                              ? `<div style="font-size:10.5px; color:#dc2626; font-weight:700;">⏰ ${escapeHtml(tc.remainingLabel)}</div>`
                              : `<div style="font-size:10.5px; color:var(--text-muted);">Mín ${info.stockMin} − Act ${info.stockAct}</div>`)
                          : `<div style="font-size:10.5px; color:#059669; font-weight:700;">${info.isCycleItem && (lc.soloTiempo || isMaint) ? "✓ Ciclo vigente" : "✓ Al mínimo"}</div>`)
                      : `<div style="font-size:10.5px; color:var(--text-muted);">${info.isCycleItem && tc ? `Ciclo ${escapeHtml(tc.durationLabel)}` : `Manual (faltan ${info.deficit})`}</div>`)
                  : "";
              const actionBtnLabel = info.isCycleItem
                ? (isMaint ? "Realizado" : "Reemplazo / Renovar")
                : "Comprado";
              return `
              <tr style="${c.comprado ? "opacity:0.55;" : ""}">
                <td><strong style="${c.comprado ? "text-decoration:line-through;" : ""}">${escapeHtml(displayName)}</strong>${cyclePill}<div style="font-size:11px; color:var(--text-muted);">${escapeHtml(itemSubNote)}</div></td>
                <td class="mono"><strong style="color:${isCoveredAuto ? "#059669" : "inherit"};">${info.qty} ${escapeHtml(info.unidad)}</strong>${qtySubHtml}</td>
                <td class="mono" style="font-weight:700; color:var(--text-brand);">${fmtUsd(info.totalCost)}</td>
                <td style="font-size:12px;">${escapeHtml(displayProv)}</td>
                <td><span class="badge ${c.comprado || isCoveredAuto ? "badge--ok" : (c.prioridad === "alta" ? "badge--danger" : "badge--warn")}">${c.comprado ? (c.notas && /renovado|realizado/i.test(c.notas) ? "Realizado" : "Comprado") : isCoveredAuto ? "Cubierto" : "Pendiente"}</span></td>
                <td><div style="display:flex; gap:5px;">
                  ${!c.comprado && info.qty > 0 ? `<button type="button" class="btn btn--success btn--xs" onclick="markShoppingItemPurchasedAndRestock('${escapeHtml(c.id_compra)}')"><i class="fas ${info.isCycleItem ? "fa-rotate" : "fa-check"}"></i> ${actionBtnLabel}</button>` : ""}
                  <button type="button" class="btn btn--danger btn--xs" onclick="deleteShoppingItem('${escapeHtml(c.id_compra)}')"><i class="fas fa-trash"></i></button>
                </div></td>
              </tr>
              `;
            }).join("")}
          </tbody>
        </table></div>
      `}
    </div>
  `;
}

function addMaterialToShoppingList(matId, preferredCycleKind = "") {
  const m = getMaterialById(matId);
  if (!m) return;
  if (!Array.isArray(db.lista_compras)) db.lista_compras = [];
  const lc = getMaterialLifecycleStatus(m);

  // Si tiene ciclos vencidos (uno o ambos), agregamos cada ciclo vencido que falte en la lista
  if (lc.active && lc.expiredCycles.length > 0) {
    const targets = preferredCycleKind
      ? lc.expiredCycles.filter((c) => c.kind === preferredCycleKind)
      : lc.expiredCycles;
    let added = 0;
    targets.forEach((tc, idx) => {
      const exists = db.lista_compras.some((c) => {
        if (c.comprado || c.material_id !== matId) return false;
        const t = getShoppingItemCycleTarget(c);
        return !t || t === tc.kind;
      });
      if (exists) return;
      const qty = calcMaterialReplenishQty(m, tc.kind) || 1;
      const unitCost = tc.estCost > 0 ? tc.estCost : (Number(m.costo_unitario) || 0);
      const tag = tc.kind === "mantenimiento" ? "[Mantenimiento]" : "[Reemplazo]";
      const labelName = lc.hasBoth ? `${tc.kind === "mantenimiento" ? "Mantenimiento" : "Reemplazo"} — ${m.nombre}` : m.nombre;
      db.lista_compras.unshift({
        id_compra: `CMP-${Date.now()}-${idx}`,
        material_id: m.id_material,
        ciclo_objetivo: tc.kind,
        nombre: labelName,
        categoria: m.categoria,
        unidad: m.unidad,
        cantidad: qty,
        costo_estimado_unit: unitCost,
        costo_estimado_total: round2(qty * unitCost),
        proveedor: m.proveedor || "",
        prioridad: "alta",
        comprado: false,
        notas: `${tag} Ciclo vencido (${formatShortDate(tc.dueDate)}) · ${tc.durationLabel}`,
        fecha_agregado: getTodayISO()
      });
      added++;
    });
    if (added > 0) {
      saveDatabase(true, `Lista compras +${m.nombre}`);
      renderApp();
      showToast(`🛒 "${m.nombre}" agregado a Lista de Compras (${added} ciclo${added === 1 ? "" : "s"} vencido${added === 1 ? "" : "s"}).`, "ok");
    } else {
      syncPendingShoppingListFromInventory();
      renderApp();
      showToast(`"${m.nombre}" ya está en la Lista de Compras.`, "warn");
    }
    return;
  }

  const existingPending = db.lista_compras.find((c) => c.material_id === matId && !c.comprado);
  if (existingPending) {
    const updated = syncPendingShoppingListFromInventory();
    if (updated > 0) {
      saveDatabase(true, `Actualizar lista compras ${m.nombre}`);
      renderApp();
    }
    const info = getShoppingItemResolvedValues(existingPending);
    showToast(`"${m.nombre}" ya está en la Lista de Compras (${info.qty} ${info.unidad}).`, "warn");
    return;
  }
  const stockMin = Math.max(0, Number(m.stock_minimo) || 0);
  const stockAct = Math.max(0, Number(m.stock_actual) || 0);
  const qty = calcMaterialReplenishQty(m);
  if (qty <= 0) {
    openAddCustomShoppingItemModal(m.id_material);
    if (lc.active && lc.soonCycles.length > 0) {
      showToast(`"${m.nombre}" está por cumplir su ciclo (${lc.soonCycles[0].remainingLabel}). Confirma para presupuestarlo en Compras.`, "info");
    } else if (lc.active && lc.soloTiempo) {
      showToast(`"${m.nombre}" está vigente hasta ${formatShortDate(lc.dueDate)}. Confirma si deseas agregarlo anticipadamente.`, "info");
    } else {
      showToast(`"${m.nombre}" ya cumple su mínimo (${stockAct}/${stockMin}). Indica la cantidad adicional si deseas comprarlo.`, "info");
    }
    return;
  }
  const unitCost = Number(m.costo_unitario) || 0;
  db.lista_compras.unshift({
    id_compra: "CMP-" + Date.now(),
    material_id: m.id_material,
    nombre: m.nombre,
    categoria: m.categoria,
    unidad: m.unidad,
    cantidad: qty,
    costo_estimado_unit: unitCost,
    costo_estimado_total: round2(qty * unitCost),
    proveedor: m.proveedor || "",
    prioridad: "alta",
    comprado: false,
    notas: `Mín: ${stockMin} − Actual: ${stockAct}`,
    fecha_agregado: getTodayISO()
  });
  saveDatabase(true, `Lista compras +${m.nombre}`);
  renderApp();
  showToast(`🛒 "${m.nombre}" enviado a Lista de Compras (${qty} ${m.unidad} para completar mínimo).`, "ok");
}

function autoPopulateShoppingListFromLowStock() {
  if (!Array.isArray(db.lista_compras)) db.lista_compras = [];
  const tempRes = syncAllOrderTempMaterialsToShoppingList();
  const updated = syncPendingShoppingListFromInventory() + tempRes.updated;
  let added = tempRes.added;
  const baseTs = Date.now();
  db.materiales
    .filter((m) => m && m.activo !== false && getMaterialInventoryType(m) !== "ocasional")
    .forEach((m) => {
      const lc = getMaterialLifecycleStatus(m);
      // 1) Ciclos vencidos independientes (Mantenimiento y/o Reemplazo)
      if (lc.active && lc.expiredCycles.length > 0) {
        lc.expiredCycles.forEach((tc) => {
          const exists = db.lista_compras.some((c) => {
            if (c.comprado || c.material_id !== m.id_material) return false;
            const t = getShoppingItemCycleTarget(c);
            return !t || t === tc.kind;
          });
          if (exists) return;
          const qty = calcMaterialReplenishQty(m, tc.kind) || 1;
          const unitCost = tc.estCost > 0 ? tc.estCost : (Number(m.costo_unitario) || 0);
          const tag = tc.kind === "mantenimiento" ? "[Mantenimiento]" : "[Reemplazo]";
          const labelName = lc.hasBoth ? `${tc.kind === "mantenimiento" ? "Mantenimiento" : "Reemplazo"} — ${m.nombre}` : m.nombre;
          db.lista_compras.unshift({
            id_compra: `CMP-${baseTs}-${added}`,
            material_id: m.id_material,
            ciclo_objetivo: tc.kind,
            nombre: labelName,
            categoria: m.categoria,
            unidad: m.unidad,
            cantidad: qty,
            costo_estimado_unit: unitCost,
            costo_estimado_total: round2(qty * unitCost),
            proveedor: m.proveedor || "",
            prioridad: "alta",
            comprado: false,
            notas: `${tag} Ciclo vencido (${formatShortDate(tc.dueDate)}) · ${tc.durationLabel}`,
            fecha_agregado: getTodayISO()
          });
          added++;
        });
        return;
      }
      // 2) Reposición por stock bajo tradicional
      const qty = calcMaterialReplenishQty(m);
      if (qty <= 0) return;
      if (db.lista_compras.some((c) => c.material_id === m.id_material && !c.comprado)) return;
      const stockMin = Math.max(0, Number(m.stock_minimo) || 0);
      const stockAct = Math.max(0, Number(m.stock_actual) || 0);
      const unitCost = Number(m.costo_unitario) || 0;
      db.lista_compras.unshift({
        id_compra: `CMP-${baseTs}-${added}`,
        material_id: m.id_material,
        nombre: m.nombre,
        categoria: m.categoria,
        unidad: m.unidad,
        cantidad: qty,
        costo_estimado_unit: unitCost,
        costo_estimado_total: round2(qty * unitCost),
        proveedor: m.proveedor || "",
        prioridad: "alta",
        comprado: false,
        notas: `Mín: ${stockMin} − Actual: ${stockAct}`,
        fecha_agregado: getTodayISO()
      });
      added++;
    });
  if (added > 0 || updated > 0 || tempRes.removed > 0) {
    saveDatabase(true, "Traer stock bajo y ciclos vencidos a lista de compras");
  }
  renderApp();
  if (added > 0 && updated > 0) {
    showToast(`⚡ ${added} registro(s) agregados y ${updated} cantidad(es) recalculadas.`, "ok");
  } else if (added > 0) {
    showToast(`⚡ ${added} material(es) / mantenimiento(s) agregados a la Lista de Compras.`, "ok");
  } else if (updated > 0) {
    showToast(`⚡ ${updated} cantidad(es) recalculadas según inventario y ciclos.`, "ok");
  } else {
    showToast("Todo el stock bajo, materiales nuevos y ciclos vencidos ya están en la lista.", "ok");
  }
}

function clearCoveredShoppingItems() {
  if (!Array.isArray(db.lista_compras)) return;
  const toRemove = db.lista_compras.filter((c) => {
    if (!c || c.comprado) return false;
    const info = getShoppingItemResolvedValues(c);
    return info.isAuto && info.mat && info.qty <= 0;
  });
  if (!toRemove.length) {
    showToast("No hay ítems ya cubiertos por limpiar.", "info");
    return;
  }
  toRemove.forEach((c) => recordExplicitDelete("lista_compras", c.id_compra));
  const removeIds = new Set(toRemove.map((c) => c.id_compra));
  db.lista_compras = db.lista_compras.filter((c) => !removeIds.has(c.id_compra));
  saveDatabase(true, "Limpiar compras cubiertas");
  renderApp();
  showToast(`🧹 ${toRemove.length} ítem(s) ya cubiertos removidos de la lista.`, "ok");
}

function openAddCustomShoppingItemModal(preselectMatId = "") {
  const mats = getActiveMaterialsSorted();
  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--sm">
        <div class="modal-header"><h3><i class="fas fa-cart-plus"></i> Agregar a Lista de Compras</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="shop-item-form" class="modal-body" onsubmit="saveCustomShoppingItem(event)">
          <div class="form-field"><label>Material / Equipo de inventario (opcional)</label><select id="sh-mat-pick" class="form-select" onchange="prefillShoppingModalFromMat(this.value)"><option value="">— Ítem libre —</option>${mats.map((m) => {
            const lc = getMaterialLifecycleStatus(m);
            const suffix = lc.active && lc.soloTiempo ? `Ciclo: ${lc.shortLabel} · ${formatShortDate(lc.dueDate)}` : `Stock: ${m.stock_actual} / Mín: ${m.stock_minimo}`;
            return `<option value="${m.id_material}" ${m.id_material === preselectMatId ? "selected" : ""}>${escapeHtml(formatMaterialPickerLabel(m))} (${suffix})</option>`;
          }).join("")}</select></div>
          <div id="sh-mat-calc-hint" class="hidden" style="padding:8px 11px; border-radius:9px; background:var(--bg-subtle); border:1px solid var(--border-subtle); font-size:12px; color:var(--text-secondary);"></div>
          <div class="form-field"><label>Nombre *</label><input id="sh-nombre" class="form-input" required placeholder="Ej: Silicón en barra / Mantenimiento Plotter Cameo" /></div>
          <div class="form-grid">
            <div class="form-field"><label>Cantidad *</label><input id="sh-qty" type="number" min="0.05" step="0.05" required class="form-input mono" value="1" /></div>
            <div class="form-field"><label>Unidad</label><select id="sh-unit" class="form-select">${getMaterialUnits().map((u) => `<option value="${escapeHtml(u)}">${escapeHtml(u)}</option>`).join("")}</select></div>
            <div class="form-field"><label>Costo Est. Unit. ($)</label><input id="sh-cost" type="number" min="0" step="0.01" class="form-input mono" value="0" /></div>
            <div class="form-field"><label>Prioridad</label><select id="sh-prio" class="form-select"><option value="normal">Normal</option><option value="alta">🔥 Urgente</option></select></div>
          </div>
          <div class="form-field"><label>Proveedor / Técnico</label><input id="sh-prov" class="form-input" /></div>
        </form>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="submit" form="shop-item-form" class="btn btn--berry">Agregar</button></div>
      </div>
    </div>
  `);
  if (preselectMatId) prefillShoppingModalFromMat(preselectMatId);
}

function prefillShoppingModalFromMat(matId) {
  const hint = document.getElementById("sh-mat-calc-hint");
  const m = getMaterialById(matId);
  if (!m) {
    if (hint) { hint.innerHTML = ""; hint.classList.add("hidden"); }
    return;
  }
  const lc = getMaterialLifecycleStatus(m);
  const stockMin = Math.max(0, Number(m.stock_minimo) || 0);
  const stockAct = Math.max(0, Number(m.stock_actual) || 0);
  const deficit = calcMaterialReplenishQty(m);
  document.getElementById("sh-nombre").value = m.nombre;
  document.getElementById("sh-unit").value = m.unidad;
  document.getElementById("sh-cost").value = m.costo_unitario || 0;
  document.getElementById("sh-prov").value = m.proveedor || "";
  document.getElementById("sh-qty").value = deficit > 0 ? deficit : 1;
  document.getElementById("sh-prio").value = (deficit > 0 || (lc.active && lc.status !== "vigente")) ? "alta" : "normal";
  if (hint) {
    if (lc.active && lc.status === "vencido") {
      hint.innerHTML = `<i class="fas fa-screwdriver-wrench" style="color:#dc2626;"></i> <strong>${escapeHtml(lc.label)}</strong> · ${escapeHtml(lc.remainingLabel)} (Hasta ${formatShortDate(lc.dueDate)} · ciclo ${escapeHtml(lc.durationLabel)}).`;
    } else if (lc.active && lc.status === "por_vencer") {
      hint.innerHTML = `<i class="fas fa-hourglass-half" style="color:#d97706;"></i> <strong>Por cumplir ciclo:</strong> ${escapeHtml(lc.remainingLabel)} (Vence ${formatShortDate(lc.dueDate)} · ciclo ${escapeHtml(lc.durationLabel)}). Puedes presupuestarlo desde ahora.`;
    } else if (deficit > 0) {
      hint.innerHTML = `<i class="fas fa-calculator" style="color:var(--text-brand);"></i> Sugerido para completar mínimo: <strong>${deficit} ${escapeHtml(m.unidad)}</strong> <span class="mono" style="color:var(--text-muted);">(Mín. ${stockMin} − Actual ${stockAct})</span>`;
    } else if (lc.active && lc.soloTiempo) {
      hint.innerHTML = `<i class="fas fa-circle-check" style="color:#059669;"></i> Ciclo vigente hasta <strong>${formatShortDate(lc.dueDate)}</strong> (${escapeHtml(lc.remainingLabel)}).`;
    } else {
      hint.innerHTML = `<i class="fas fa-check-circle" style="color:#059669;"></i> Stock actual (<strong class="mono">${stockAct}</strong>) ya cubre el mínimo (<strong class="mono">${stockMin}</strong>). Indica la cantidad adicional que deseas comprar.`;
    }
    hint.classList.remove("hidden");
  }
}

function saveCustomShoppingItem(e) {
  e.preventDefault();
  if (!Array.isArray(db.lista_compras)) db.lista_compras = [];
  const matId = document.getElementById("sh-mat-pick").value || "";
  const qty = round2(Number(document.getElementById("sh-qty").value) || 0);
  if (qty <= 0) { showToast("Indica una cantidad mayor a 0.", "warn"); return; }
  const unitCost = round2(document.getElementById("sh-cost").value);
  let notas = "";
  if (matId) {
    const m = getMaterialById(matId);
    if (m) {
      const lc = getMaterialLifecycleStatus(m);
      const stockMin = Math.max(0, Number(m.stock_minimo) || 0);
      const stockAct = Math.max(0, Number(m.stock_actual) || 0);
      const deficit = calcMaterialReplenishQty(m);
      if (lc.active && lc.status === "vencido" && Math.abs(qty - deficit) < 0.0001) {
        notas = `Ciclo vencido (${formatShortDate(lc.dueDate)}) · ${lc.durationLabel}`;
      } else if (deficit > 0 && Math.abs(qty - deficit) < 0.0001) {
        notas = `Mín: ${stockMin} − Actual: ${stockAct}`;
      } else {
        notas = "Cantidad manual";
      }
    }
  }
  db.lista_compras.unshift({
    id_compra: "CMP-" + Date.now(),
    material_id: matId,
    nombre: document.getElementById("sh-nombre").value.trim(),
    categoria: "Reposición",
    unidad: document.getElementById("sh-unit").value,
    cantidad: qty,
    costo_estimado_unit: unitCost,
    costo_estimado_total: round2(qty * unitCost),
    proveedor: document.getElementById("sh-prov").value.trim(),
    prioridad: document.getElementById("sh-prio").value,
    comprado: false,
    notas,
    fecha_agregado: getTodayISO()
  });
  saveDatabase(true, "Nuevo ítem lista compras");
  closeModal();
  renderApp();
}

function recalcSwalBuyRenewDue() {
  const sEl = document.getElementById("sw-buy-start");
  const vEl = document.getElementById("sw-buy-dur-val");
  const uEl = document.getElementById("sw-buy-dur-unit");
  const dEl = document.getElementById("sw-buy-due");
  if (!sEl || !vEl || !uEl || !dEl) return;
  const due = addLifecycleDurationToDate(sEl.value || getTodayISO(), Math.max(1, Math.round(Number(vEl.value) || 1)), uEl.value || "meses");
  if (due) dEl.value = due;
}

function markShoppingItemPurchasedAndRestock(compraId) {
  const item = (db.lista_compras || []).find((c) => c.id_compra === compraId);
  if (!item) return;
  const info = getShoppingItemResolvedValues(item);
  const lc = info.lifecycle;
  const tc = info.targetCycle;
  const isTempOrder = Boolean(info.isTempOrder);
  const hasCycle = Boolean(info.mat && tc && tc.active);
  const targetKind = hasCycle ? tc.kind : "";
  const isMaint = hasCycle && targetKind === "mantenimiento";
  const isSoloTime = hasCycle && (lc.soloTiempo || isMaint);
  const displayName = (info.mat && info.mat.nombre) || item.nombre;
  const initQty = info.qty > 0 ? info.qty : 1;
  const initTotal = info.qty > 0 ? info.totalCost : round2(initQty * info.unitCost);
  const unitCostRef = info.unitCost || 0;
  const todayIso = getTodayISO();
  const nextDueInit = hasCycle ? addLifecycleDurationToDate(todayIso, tc.durationVal, tc.durationUnit) : "";
  const tempOrdCode = isTempOrder && info.tempOrder ? info.tempOrder.codigo_orden : "";

  Swal.fire({
    title: isTempOrder
      ? `Comprar material ocasional: ${displayName}`
      : isMaint
        ? `Confirmar mantenimiento: ${displayName}`
        : `Confirmar compra: ${displayName}`,
    html: `
      <div style="text-align:left; font-size:13px;">
        ${isTempOrder ? `<div style="margin-bottom:9px; padding:8px 10px; border-radius:9px; background:#fffbeb; border:1px solid #fcd34d; font-size:12px; color:#92400e;">✨ <strong>Material ocasional${tempOrdCode ? ` para Orden #${escapeHtml(tempOrdCode)}` : ""}:</strong> Se actualizará automáticamente su último precio en la sección <strong>Material Ocasional</strong>.</div>` : ""}
        ${info.mat && !isSoloTime ? `<div style="margin-bottom:8px; padding:7px 10px; border-radius:8px; background:#f8fafc; border:1px solid #e2e8f0; font-size:12px; color:#475569;">Stock actual: <strong>${info.stockAct}</strong> · Mínimo: <strong>${info.stockMin}</strong> · Faltante: <strong>${info.deficit} ${escapeHtml(info.unidad)}</strong></div>` : ""}
        ${hasCycle ? `
          <div style="margin-bottom:10px; padding:9px 11px; border-radius:10px; background:#fdf2f8; border:1px solid #f5d0fe; font-size:12px; color:#542b5e;">
            <label style="display:flex; align-items:center; gap:7px; font-weight:800; cursor:pointer; margin-bottom:7px;">
              <input type="checkbox" id="sw-buy-renew" checked style="width:16px; height:16px;" onchange="const bx=document.getElementById('sw-buy-renew-fields'); if(bx) bx.style.display=this.checked?'block':'none';" />
              <span>${isMaint ? "🔧 Reiniciar SOLO ciclo de Mantenimiento" : "♻️ Reiniciar ciclo de Reemplazo / Vida útil"} (${escapeHtml(tc.durationLabel)})</span>
            </label>
            ${isMaint && lc.reemp.active ? `<div style="margin-bottom:7px; padding:5px 8px; border-radius:7px; background:rgba(16,185,129,0.12); color:#065f46; font-size:11px;">🛡️ Tu fecha de adquisición (${formatShortDate(lc.reemp.startDate)}) y vida útil (${formatShortDate(lc.reemp.dueDate)}) permanecerán intactas.</div>` : ""}
            <div id="sw-buy-renew-fields">
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:6px;">
                <div>
                  <label style="font-size:11px; font-weight:700; display:block; margin-bottom:2px;">${isMaint ? "Desde (Realizado):" : "Nueva adquisición:"}</label>
                  <input id="sw-buy-start" type="date" value="${todayIso}" onchange="recalcSwalBuyRenewDue()" style="width:100%; padding:5px 7px; border:1px solid #d8b4fe; border-radius:7px; font-size:12px;" />
                </div>
                <div>
                  <label style="font-size:11px; font-weight:700; display:block; margin-bottom:2px;">Hasta (Próximo):</label>
                  <input id="sw-buy-due" type="date" value="${nextDueInit}" style="width:100%; padding:5px 7px; border:1px solid #d8b4fe; border-radius:7px; font-size:12px;" />
                </div>
              </div>
              <div style="display:flex; align-items:center; gap:6px;">
                <span style="font-size:11px; font-weight:700;">${isMaint ? "Frecuencia:" : "Vida útil:"}</span>
                <input id="sw-buy-dur-val" type="number" min="1" max="1200" step="1" value="${tc.durationVal}" oninput="recalcSwalBuyRenewDue()" style="width:66px; padding:4px 7px; border:1px solid #d8b4fe; border-radius:7px; font-size:12px;" />
                <select id="sw-buy-dur-unit" onchange="recalcSwalBuyRenewDue()" style="padding:4px 7px; border:1px solid #d8b4fe; border-radius:7px; font-size:12px;">
                  <option value="meses" ${tc.durationUnit === "meses" ? "selected" : ""}>meses</option>
                  <option value="dias" ${tc.durationUnit === "dias" ? "selected" : ""}>días</option>
                </select>
              </div>
            </div>
          </div>
        ` : ""}
        ${isSoloTime ? `<input id="sw-buy-qty" type="hidden" value="${initQty}" />` : `
          <label style="font-weight:700;">Cantidad comprada (${escapeHtml(info.unidad)}):</label>
          <input id="sw-buy-qty" type="number" min="0.05" step="0.05" value="${initQty}" class="swal2-input" style="margin:6px 0 10px; width:100%;" oninput="${unitCostRef > 0 ? `const q=Number(this.value)||0; const tEl=document.getElementById('sw-buy-tot'); if(tEl) tEl.value=(Math.round(q*${unitCostRef}*100)/100).toFixed(2);` : ""}" />
        `}
        <label style="font-weight:700;">Monto real pagado ($ USD):</label>
        <input id="sw-buy-tot" type="number" min="0" step="0.01" value="${initTotal}" class="swal2-input" style="margin:6px 0 10px; width:100%;" />
        <label style="display:flex; gap:7px; font-weight:700;"><input type="checkbox" id="sw-buy-fin" checked style="width:16px; height:16px;" /> Registrar egreso en Finanzas</label>
      </div>
    `,
    showCancelButton: true,
    confirmButtonText: isTempOrder
      ? "✅ Confirmar Compra (Sin Inventario)"
      : hasCycle
        ? (isMaint ? "✅ Realizado y Renovar Mant." : "✅ Confirmar y Renovar Vida Útil")
        : "✅ Sumar Stock",
    confirmButtonColor: "#059669",
    preConfirm: () => {
      const boughtQty = isSoloTime ? Math.max(1, initQty) : round2(Number(document.getElementById("sw-buy-qty")?.value) || 0);
      if (boughtQty <= 0) {
        Swal.showValidationMessage("Indica una cantidad comprada mayor a 0.");
        return false;
      }
      const totRaw = document.getElementById("sw-buy-tot")?.value;
      const paid = round2(totRaw !== "" && totRaw !== undefined ? Number(totRaw) : initTotal);
      const registerFin = Boolean(document.getElementById("sw-buy-fin")?.checked);
      const renewCycle = hasCycle && Boolean(document.getElementById("sw-buy-renew")?.checked);
      const renewStart = renewCycle ? cleanDateISO(document.getElementById("sw-buy-start")?.value || todayIso, false) : "";
      const renewVal = renewCycle ? Math.max(1, Math.round(Number(document.getElementById("sw-buy-dur-val")?.value) || tc.durationVal || 6)) : 0;
      const renewUnit = renewCycle && document.getElementById("sw-buy-dur-unit")?.value === "dias" ? "dias" : "meses";
      const renewDue = renewCycle
        ? (cleanDateISO(document.getElementById("sw-buy-due")?.value || "", false) || addLifecycleDurationToDate(renewStart, renewVal, renewUnit))
        : "";
      return { boughtQty, paid: Math.max(0, paid), registerFin, renewCycle, renewStart, renewVal, renewUnit, renewDue };
    }
  }).then((res) => {
    if (!res.isConfirmed || !res.value) return;
    const { boughtQty, paid, registerFin, renewCycle, renewStart, renewVal, renewUnit, renewDue } = res.value;
    item.comprado = true;
    item.cantidad = boughtQty;
    item.unidad = info.unidad;
    item.costo_estimado_total = paid;
    if (boughtQty > 0 && paid > 0) item.costo_estimado_unit = Math.round((paid / boughtQty) * 1000) / 1000;
    if (renewCycle) {
      item.notas = `${isMaint ? "Mant. realizado" : "Reemplazo renovado"} ${formatShortDate(renewStart)} → ${formatShortDate(renewDue)}`;
    } else if (isTempOrder) {
      item.notas = `Comprado p/ Orden #${tempOrdCode || "—"} (Material Ocasional)`;
      if (typeof upsertOccasionalMaterialRecord === "function") {
        const realUnitPrice = boughtQty > 0 && paid > 0 ? Math.round((paid / boughtQty) * 1000) / 1000 : (Number(item.costo_estimado_unit) || 0);
        upsertOccasionalMaterialRecord({
          nombre: displayName,
          unidad: info.unidad,
          costo_unitario: realUnitPrice,
          proveedor: item.proveedor || "",
          codigo_orden: tempOrdCode || "",
          cliente: info.tempOrder ? info.tempOrder.nombre_cliente : ""
        });
      }
    }
    if (!isTempOrder && item.material_id) {
      const m = getMaterialById(item.material_id);
      if (m) {
        applyLifecycleFieldsToMaterial(m);
        if (!isSoloTime) {
          m.stock_actual = round2((Number(m.stock_actual) || 0) + boughtQty);
        }
        m.ultima_actualizacion = getTodayISO();
        if (renewCycle) {
          if (isMaint) {
            // SOLO reinicia el ciclo de mantenimiento; mantiene intactos fecha de adquisición y vida útil
            m.mant_activo = true;
            m.mant_fecha_inicio = renewStart;
            m.mant_vida_valor = renewVal;
            m.mant_vida_unidad = renewUnit;
            m.mant_fecha_proxima = renewDue;
            if (paid > 0) m.mant_costo = paid;
          } else {
            m.reemp_activo = true;
            m.reemp_fecha_adquisicion = renewStart;
            m.reemp_vida_valor = renewVal;
            m.reemp_vida_unidad = renewUnit;
            m.reemp_fecha_proxima = renewDue;
            if (paid > 0) {
              m.reemp_costo = paid;
              m.costo_unitario = Math.round((paid / boughtQty) * 1000) / 1000;
            }
          }
          applyLifecycleFieldsToMaterial(m, {});
          setMaterialLifecycleMeta(m.id_material, m);
        } else if (paid > 0 && boughtQty > 0) {
          m.costo_unitario = Math.round((paid / boughtQty) * 1000) / 1000;
        }
        const movType = isSoloTime ? (isMaint ? "mantenimiento" : "renovacion_ciclo") : "compra";
        const movReason = renewCycle
          ? `Lista de Compras · ${isMaint ? "Mant." : "Reemplazo"} ${formatShortDate(renewStart)} → ${formatShortDate(renewDue)}`
          : "Lista de Compras";
        db.movimientos_materiales.unshift({
          id_mov_mat: "MM-" + Date.now(),
          fecha_hora: getLocalDateTimeISO(),
          material_id: m.id_material,
          material_nombre: m.nombre,
          tipo: movType,
          cantidad: isSoloTime ? 0 : boughtQty,
          unidad: m.unidad,
          costo_unitario: paid > 0 && boughtQty > 0 ? Math.round((paid / boughtQty) * 1000) / 1000 : m.costo_unitario,
          costo_total: paid,
          orden_id: "",
          codigo_orden: "",
          motivo: movReason,
          usuario_nombre: currentUser.nombre,
          stock_resultante: m.stock_actual
        });
      }
    }
    if (registerFin && paid > 0 && isManager(currentUser)) {
      const acc = getBankAccounts()[0];
      const boughtMat = (!isTempOrder && item.material_id) ? getMaterialById(item.material_id) : null;
      const finCat = isMaint
        ? "Mantenimiento Máquinas"
        : (boughtMat && getMaterialInventoryType(boughtMat) === "consumible" ? "Reposición Insumos y Consumibles" : "Compra de Materiales");
      const rateNow = getActiveWorkshopRate();
      db.finanzas.unshift({
        id_movimiento: "FIN-" + Date.now(),
        fecha_hora: getLocalDateTimeISO(),
        tipo: "egreso",
        categoria: finCat,
        concepto: isMaint
          ? `Mantenimiento: ${displayName}`
          : `Compra: ${boughtQty} ${info.unidad} ${displayName}${tempOrdCode ? ` (Orden #${tempOrdCode})` : ""}`,
        orden_id: isTempOrder && info.tempOrder ? info.tempOrder.id_orden : "",
        codigo_orden: tempOrdCode || "",
        monto_usd: paid,
        monto_bs: round2(paid * rateNow),
        tasa_bcv: rateNow,
        metodo_pago: acc.moneda === "VES" ? "pago_movil" : "efectivo_usd",
        cuenta_id: acc.id,
        cuenta_nombre: acc.nombre,
        referencia: item.proveedor || (isTempOrder ? `Material Ocasional #${tempOrdCode}` : "Lista Compras"),
        comprobante_foto: "",
        registrado_por: currentUser.nombre
      });
    }
    syncPendingShoppingListFromInventory();
    saveDatabase(true, `${isMaint ? "Mantenimiento" : "Compra"} ${displayName}`);
    renderApp();
    if (isTempOrder) {
      showToast(`✅ "${displayName}" comprado y actualizado en Material Ocasional con su último precio.`, "ok");
    } else if (renewCycle && isMaint) {
      showToast(`🔧 Mantenimiento de "${displayName}" reiniciado (${formatShortDate(renewStart)} → ${formatShortDate(renewDue)}). Vida útil intacta.`, "ok");
    } else if (renewCycle && isSoloTime) {
      showToast(`♻️ Vida útil de "${displayName}" renovada (${formatShortDate(renewStart)} → ${formatShortDate(renewDue)}).`, "ok");
    } else if (renewCycle) {
      showToast(`✅ +${boughtQty} ${info.unidad} sumados y ciclo renovado hasta ${formatShortDate(renewDue)}.`, "ok");
    } else {
      showToast(`✅ +${boughtQty} ${info.unidad} de "${displayName}" sumados al inventario.`, "ok");
    }
  });
}

function deleteShoppingItem(id) {
  recordExplicitDelete("lista_compras", id);
  db.lista_compras = (db.lista_compras || []).filter((c) => c.id_compra !== id);
  saveDatabase(true, "Quitar ítem lista compras");
  renderApp();
}

function shareShoppingListWhatsApp() {
  const pending = (db.lista_compras || [])
    .filter((c) => !c.comprado)
    .map((c) => ({ item: c, info: getShoppingItemResolvedValues(c) }))
    .filter(({ info }) => info.qty > 0);
  if (!pending.length) { showToast("No hay ítems pendientes por comprar.", "warn"); return; }
  const total = round2(pending.reduce((s, { info }) => s + (info.totalCost || 0), 0));
  const txt = [
    `🛒 *LISTA DE COMPRAS — BAUHAUS CRAFT* 💜`,
    `Fecha: ${formatShortDate(getTodayISO())}`,
    ``,
    ...pending.map(({ item: c, info }, i) => {
      const name = info.isCycleItem && info.lifecycle.hasBoth && info.cycleTarget && info.mat
        ? `${info.cycleTarget === "mantenimiento" ? "Mantenimiento" : "Reemplazo"} — ${info.mat.nombre}`
        : ((info.mat && info.mat.nombre) || c.nombre);
      const isMaint = info.isCycleItem && info.cycleTarget === "mantenimiento";
      const isReemp = info.isCycleItem && info.cycleTarget === "reemplazo";
      const ico = info.isTempOrder ? "✨ " : (isMaint ? "🔧 " : (isReemp ? "♻️ " : (c.prioridad === "alta" ? "🔴 " : "• ")));
      const ordTag = info.isTempOrder && info.tempOrder ? ` [Orden #${info.tempOrder.codigo_orden}]` : "";
      const qtyTxt = isMaint ? "Mantenimiento preventivo" : `${info.qty} ${info.unidad}`;
      return `${i + 1}. ${ico}*${name}*${ordTag} — ${qtyTxt}${info.totalCost > 0 ? ` (~${fmtUsd(info.totalCost)})` : ""}`;
    }),
    ``,
    `💵 *Estimado:* ${fmtUsd(total)} (${fmtBs(total)})`
  ].join("\n");
  copyTextToClipboard(txt);
  window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, "_blank");
}

function renderMaterialsKardexTable() {
  const rows = db.movimientos_materiales.filter((mv) => matchesGlobalDateRange(mv.fecha_hora)).slice(0, 120);
  return `
    <div class="card" style="padding:0; overflow:hidden;">
      <div style="padding:10px 14px; border-bottom:1px solid var(--border-subtle); font-size:12px; color:var(--text-muted); display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
        <span><i class="fas fa-hand-pointer" style="color:var(--bc-berry);"></i> Haz clic sobre cualquier código de orden (ej. <span class="order-code-tag" style="padding:1px 6px; font-size:10.5px;">#694</span>) para abrir directamente la orden y verificar sus materiales y movimientos.</span>
        <span class="mono">Mostrando ${rows.length} de ${db.movimientos_materiales.length}</span>
      </div>
      <div class="table-wrap" style="border:none;"><table class="bc-table">
        <thead><tr><th>Fecha</th><th>Material</th><th>Tipo</th><th>Cantidad</th><th>Costo</th><th>Motivo / Orden</th><th>Stock Final</th></tr></thead>
        <tbody>
          ${!rows.length ? `<tr><td colspan="7" style="text-align:center; padding:26px; color:var(--text-muted);">Sin movimientos en este rango.</td></tr>` : rows.map((mv) => {
            const ordCode = extractOrderCodeFromMovement(mv);
            const isCycleMov = mv.tipo === "renovacion_ciclo" || mv.tipo === "mantenimiento";
            const badgeClass = isCycleMov
              ? "badge--info"
              : mv.cantidad >= 0
                ? "badge--ok"
                : mv.tipo === "salida_manual"
                  ? "badge--warn"
                  : "badge--berry";
            const typeLabel = mv.tipo === "compra"
              ? "Compra"
              : mv.tipo === "devolucion_orden"
                ? "Devolución"
                : mv.tipo === "consumo_orden"
                  ? "Uso Orden"
                  : mv.tipo === "salida_manual"
                    ? "Salida Manual"
                    : mv.tipo === "ajuste"
                      ? "Ajuste"
                      : mv.tipo === "mantenimiento"
                        ? "Mantenimiento"
                        : mv.tipo === "renovacion_ciclo"
                          ? "Ciclo Renovado"
                          : "Merma";
            const qtyDisplay = isCycleMov && Number(mv.cantidad) === 0
              ? `<span style="color:#0284c7;">🔄 Ciclo</span>`
              : `${mv.cantidad > 0 ? "+" : ""}${mv.cantidad} ${escapeHtml(mv.unidad)}`;
            return `
              <tr>
                <td class="mono" style="font-size:11.5px;">${escapeHtml(mv.fecha_hora)}</td>
                <td><strong>${escapeHtml(mv.material_nombre)}</strong></td>
                <td><span class="badge ${badgeClass}">${typeLabel}</span></td>
                <td class="mono" style="font-weight:800; color:${isCycleMov && Number(mv.cantidad) === 0 ? "#0284c7" : (mv.cantidad >= 0 ? "#10b981" : "#dc2626")};">${qtyDisplay}</td>
                <td class="mono">${fmtUsd(mv.costo_total)}</td>
                <td style="font-size:12px;">${ordCode ? `${renderOrderCodeLinkHtml(mv.orden_id, ordCode, { materialId: mv.material_id, fromKardex: true })} ` : ""}${escapeHtml(mv.motivo)}</td>
                <td class="mono">${isCycleMov && Number(mv.cantidad) === 0 ? "—" : `${mv.stock_resultante} ${escapeHtml(mv.unidad)}`}</td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table></div>
    </div>
  `;
}

function openMaterialModal(matId = null, defaultInvType = null) {
  const m = matId ? getMaterialById(matId) : null;
  const invType = m ? getMaterialInventoryType(m) : (defaultInvType === "consumible" ? "consumible" : "contable");
  const consSubCat = m ? getConsumableSubcategory(m) : (consumablesCatFilter !== "todas" && invType === "consumible" ? consumablesCatFilter : "Insumos consumibles");
  const meta = getMaterialLifecycleMeta(m);
  const today = getTodayISO();
  const isNewWearDefault = !m && invType === "consumible" && consSubCat === "Desgaste de herramientas/Equipos";
  const initMantActive = m ? meta.mant_activo : isNewWearDefault;
  const initReempActive = m ? meta.reemp_activo : isNewWearDefault;
  const initSoloTiempo = m ? meta.solo_tiempo : true;

  const initMantStart = meta.mant_fecha_inicio || today;
  const initMantVal = meta.mant_vida_valor || 6;
  const initMantUnit = meta.mant_vida_unidad || "meses";
  const initMantDue = meta.mant_fecha_proxima || addLifecycleDurationToDate(initMantStart, initMantVal, initMantUnit);
  const initMantCost = meta.mant_costo || 0;
  const initMantWarn = meta.mant_alerta_dias || 15;

  const initReempStart = meta.reemp_fecha_adquisicion || today;
  const initReempVal = meta.reemp_vida_valor || 36;
  const initReempUnit = meta.reemp_vida_unidad || "meses";
  const initReempDue = meta.reemp_fecha_proxima || addLifecycleDurationToDate(initReempStart, initReempVal, initReempUnit);
  const initReempCost = meta.reemp_costo || (m && !meta.mant_activo ? Number(m.costo_unitario) || 0 : 0);
  const initReempWarn = meta.reemp_alerta_dias || 30;
  const initAnyCycle = initMantActive || initReempActive;

  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--lg">
        <div class="modal-header"><h3><i class="fas ${invType === "consumible" ? "fa-screwdriver-wrench" : "fa-boxes-stacked"}"></i> ${m ? "Editar Producto / Equipo" : (invType === "consumible" ? "Nuevo Insumo / Herramienta / Equipo" : "Nuevo Material Directo")}</h3><button type="button" class="modal-close-btn" onclick="closeModal()">×</button></div>
        <form id="mat-form" class="modal-body" onsubmit="saveMaterialFromModal(event, '${m ? m.id_material : ""}')">
          <div class="form-grid">
            <div class="form-field form-field--full">
              <label>Tipo de Inventario *</label>
              <select id="mat-inv-type" class="form-select" onchange="toggleMaterialTypeModalHint()">
                <option value="contable" ${invType === "contable" ? "selected" : ""}>📦 1. Materiales Directos (Descuento por pedido / aparece en órdenes)</option>
                <option value="consumible" ${invType === "consumible" ? "selected" : ""}>🧴 2. Insumos, Desgaste y Mantenimiento (Stock mínimo o ciclos por tiempo)</option>
              </select>
            </div>
            <div id="mat-cons-subcat-wrap" class="form-field form-field--full ${invType === "consumible" ? "" : "hidden"}">
              <label>Categoría de Insumos *</label>
              <select id="mat-cons-subcat" class="form-select" onchange="handleMaterialSubcatChange()">
                <option value="Insumos consumibles" ${consSubCat === "Insumos consumibles" ? "selected" : ""}>🧴 Insumos consumibles (Silicón, tintas, pega, pinturas)</option>
                <option value="Desgaste de herramientas/Equipos" ${consSubCat === "Desgaste de herramientas/Equipos" ? "selected" : ""}>🛠️ Desgaste de herramientas/Equipos (Cuchillas, tapetes, plotters Cameo, computadoras)</option>
              </select>
            </div>
            <div class="form-field form-field--full"><label>Nombre del Producto / Equipo *</label><input id="mat-nombre" class="form-input" required placeholder="Ej: Plotter Cameo 4 / Computadora Diseño / Cuchilla Cameo / Tapete 12x12" value="${escapeHtml(m ? m.nombre : "")}" /></div>
            <div class="form-field"><label>Código</label><input id="mat-codigo" class="form-input mono" placeholder="Ej: PF-200 / EQ-CAM4 / HER-CUCH" value="${escapeHtml(m ? m.codigo : "")}" /></div>
            <div class="form-field"><label>Unidad</label><select id="mat-unidad" class="form-select">${getMaterialUnits().map((u) => `<option value="${escapeHtml(u)}" ${(m && m.unidad === u) ? "selected" : ""}>${escapeHtml(u)}</option>`).join("")}</select></div>
          </div>

          <!-- CONTROL POR TIEMPO: DOS CICLOS INDEPENDIENTES (MANTENIMIENTO + REEMPLAZO / VIDA ÚTIL) -->
          <div id="mat-lifecycle-section" class="mat-lifecycle-editor ${invType === "consumible" ? "" : "hidden"}">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
              <div>
                <strong style="font-size:13px; color:var(--text-brand);"><i class="fas fa-calendar-check" style="color:var(--bc-berry);"></i> Desgaste y Mantenimiento por Tiempo (Ciclos Independientes)</strong>
                <div style="font-size:11.5px; color:var(--text-muted);">Un mismo equipo puede llevar a la vez <strong>Mantenimiento recurrente</strong> y <strong>Reemplazo / Vida útil</strong> desde su fecha real de compra.</div>
              </div>
              <select id="mat-time-only" class="form-select" style="width:auto; font-size:11.5px; padding:5px 9px;" onchange="toggleMaterialLifecycleFields()">
                <option value="true" ${initSoloTiempo ? "selected" : ""}>⏱️ Solo por Tiempo (sin stock mínimo)</option>
                <option value="false" ${!initSoloTiempo ? "selected" : ""}>⏱️+📦 Mixto (Tiempo + Stock mínimo)</option>
              </select>
            </div>

            <div class="dual-cycle-editor-grid">
              <!-- CICLO 1: MANTENIMIENTO PREVENTIVO -->
              <div class="dual-cycle-card dual-cycle-card--mant">
                <label class="mat-lifecycle-toggle-row">
                  <input type="checkbox" id="mat-mant-active" ${initMantActive ? "checked" : ""} onchange="toggleMaterialLifecycleFields()" style="width:16px; height:16px;" />
                  <div>
                    <strong>🔧 Ciclo 1: Mantenimiento Preventivo</strong>
                    <div style="font-size:11px; color:var(--text-muted); font-weight:500;">Recurrente (ej. cada 4–6 meses). Al completarlo, solo reinicia este ciclo.</div>
                  </div>
                </label>
                <div id="mat-mant-fields" class="${initMantActive ? "" : "hidden"}" style="display:flex; flex-direction:column; gap:8px; margin-top:9px;">
                  <div class="form-grid">
                    <div class="form-field">
                      <label>Último mant. / Inicio (Desde)</label>
                      <input id="mat-mant-start" type="date" class="form-input mono" value="${escapeHtml(initMantStart)}" oninput="recalcDualCycleDue('mant')" />
                    </div>
                    <div class="form-field">
                      <label>Próximo mantenimiento (Hasta)</label>
                      <input id="mat-mant-due" type="date" class="form-input mono" value="${escapeHtml(initMantDue)}" oninput="updateMaterialLifecycleModalPreview()" />
                    </div>
                  </div>
                  <div class="form-grid">
                    <div class="form-field">
                      <label>Frecuencia</label>
                      <div style="display:flex; gap:5px;">
                        <input id="mat-mant-val" type="number" min="1" max="1200" step="1" class="form-input mono" style="width:72px;" value="${initMantVal}" oninput="recalcDualCycleDue('mant')" />
                        <select id="mat-mant-unit" class="form-select" onchange="recalcDualCycleDue('mant')">
                          <option value="meses" ${initMantUnit === "meses" ? "selected" : ""}>meses</option>
                          <option value="dias" ${initMantUnit === "dias" ? "selected" : ""}>días</option>
                        </select>
                      </div>
                    </div>
                    <div class="form-field">
                      <label>Costo est. mantenimiento ($)</label>
                      <input id="mat-mant-cost" type="number" min="0" step="0.01" class="form-input mono" value="${initMantCost}" oninput="updateMaterialLifecycleModalPreview()" />
                    </div>
                  </div>
                  <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px;">
                    <div class="lifecycle-preset-row">
                      <button type="button" class="btn btn--outline btn--xs" onclick="applyDualCyclePreset('mant', 3, 'meses')">3m</button>
                      <button type="button" class="btn btn--outline btn--xs" onclick="applyDualCyclePreset('mant', 4, 'meses')">4m</button>
                      <button type="button" class="btn btn--outline btn--xs" onclick="applyDualCyclePreset('mant', 6, 'meses')">6m</button>
                      <button type="button" class="btn btn--outline btn--xs" onclick="applyDualCyclePreset('mant', 12, 'meses')">12m</button>
                      <button type="button" class="btn btn--outline btn--xs" onclick="applyDualCyclePreset('mant', 90, 'dias')">90d</button>
                    </div>
                    <label style="display:inline-flex; align-items:center; gap:4px; font-size:11px; color:var(--text-secondary); font-weight:700;">
                      <span>Aviso:</span>
                      <input id="mat-mant-warn" type="number" min="1" max="180" step="1" class="form-input mono" style="width:54px; padding:3px 6px; font-size:11.5px;" value="${initMantWarn}" oninput="updateMaterialLifecycleModalPreview()" />
                      <span>d</span>
                    </label>
                  </div>
                </div>
              </div>

              <!-- CICLO 2: REEMPLAZO / VIDA ÚTIL -->
              <div class="dual-cycle-card dual-cycle-card--reemp">
                <label class="mat-lifecycle-toggle-row">
                  <input type="checkbox" id="mat-reemp-active" ${initReempActive ? "checked" : ""} onchange="toggleMaterialLifecycleFields()" style="width:16px; height:16px;" />
                  <div>
                    <strong>♻️ Ciclo 2: Reemplazo / Vida Útil</strong>
                    <div style="font-size:11px; color:var(--text-muted); font-weight:500;">A largo plazo (ej. 36 meses) con fecha real de compra y costo propio de reposición.</div>
                  </div>
                </label>
                <div id="mat-reemp-fields" class="${initReempActive ? "" : "hidden"}" style="display:flex; flex-direction:column; gap:8px; margin-top:9px;">
                  <div class="form-grid">
                    <div class="form-field">
                      <label>Fecha de compra / adquisición *</label>
                      <input id="mat-reemp-start" type="date" class="form-input mono" value="${escapeHtml(initReempStart)}" oninput="recalcDualCycleDue('reemp')" />
                    </div>
                    <div class="form-field">
                      <label>Fecha est. de reemplazo (Hasta)</label>
                      <input id="mat-reemp-due" type="date" class="form-input mono" value="${escapeHtml(initReempDue)}" oninput="updateMaterialLifecycleModalPreview()" />
                    </div>
                  </div>
                  <div class="form-grid">
                    <div class="form-field">
                      <label>Vida útil estimada</label>
                      <div style="display:flex; gap:5px;">
                        <input id="mat-reemp-val" type="number" min="1" max="1200" step="1" class="form-input mono" style="width:72px;" value="${initReempVal}" oninput="recalcDualCycleDue('reemp')" />
                        <select id="mat-reemp-unit" class="form-select" onchange="recalcDualCycleDue('reemp')">
                          <option value="meses" ${initReempUnit === "meses" ? "selected" : ""}>meses</option>
                          <option value="dias" ${initReempUnit === "dias" ? "selected" : ""}>días</option>
                        </select>
                      </div>
                    </div>
                    <div class="form-field">
                      <label>Costo est. de reposición ($)</label>
                      <input id="mat-reemp-cost" type="number" min="0" step="0.01" class="form-input mono" value="${initReempCost}" oninput="updateMaterialLifecycleModalPreview()" />
                    </div>
                  </div>
                  <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px;">
                    <div class="lifecycle-preset-row">
                      <button type="button" class="btn btn--outline btn--xs" onclick="applyDualCyclePreset('reemp', 6, 'meses')">6m</button>
                      <button type="button" class="btn btn--outline btn--xs" onclick="applyDualCyclePreset('reemp', 12, 'meses')">12m</button>
                      <button type="button" class="btn btn--outline btn--xs" onclick="applyDualCyclePreset('reemp', 24, 'meses')">24m</button>
                      <button type="button" class="btn btn--outline btn--xs" onclick="applyDualCyclePreset('reemp', 36, 'meses')">36m</button>
                      <button type="button" class="btn btn--outline btn--xs" onclick="applyDualCyclePreset('reemp', 48, 'meses')">48m</button>
                    </div>
                    <label style="display:inline-flex; align-items:center; gap:4px; font-size:11px; color:var(--text-secondary); font-weight:700;">
                      <span>Aviso:</span>
                      <input id="mat-reemp-warn" type="number" min="1" max="365" step="1" class="form-input mono" style="width:54px; padding:3px 6px; font-size:11.5px;" value="${initReempWarn}" oninput="updateMaterialLifecycleModalPreview()" />
                      <span>d</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div id="mat-cycle-preview" style="margin-top:10px;"></div>
          </div>

          <div id="mat-stock-fields-grid" class="form-grid">
            <div class="form-field"><label id="mat-stock-lbl">Stock Actual</label><input id="mat-stock" type="number" min="0" step="0.05" class="form-input mono" value="${m ? m.stock_actual : (initAnyCycle && initSoloTiempo ? 1 : 0)}" /></div>
            <div class="form-field"><label id="mat-min-lbl">Stock Mínimo (Alerta)</label><input id="mat-min" type="number" min="0" step="0.05" class="form-input mono" value="${m ? m.stock_minimo : (initAnyCycle && initSoloTiempo ? 0 : 5)}" /></div>
          </div>

          <div id="mat-cost-box" class="mat-bom-box">
            <strong style="color:var(--text-brand); font-size:12.5px;"><i class="fas fa-calculator"></i> Calculadora de Costo Unitario <span id="mat-cost-opt-tag" style="font-weight:600; font-size:11px; color:var(--text-muted);">${invType === "consumible" ? "(Referencia general; cada ciclo arriba tiene su propio costo)" : ""}</span></strong>
            <div class="form-grid form-grid--3">
              <div class="form-field"><label>Costo Paquete/Rollo ($)</label><input id="calc-pack-cost" type="number" min="0" step="0.01" class="form-input mono" oninput="calcUnitMaterialCost()" /></div>
              <div class="form-field"><label>Trae (hojas/m/und)</label><input id="calc-pack-qty" type="number" min="0.01" step="0.01" class="form-input mono" oninput="calcUnitMaterialCost()" /></div>
              <div class="form-field"><label id="mat-cost-unit-lbl">Costo Unitario ($)</label><input id="mat-costo" type="number" min="0" step="0.001" class="form-input mono" value="${m ? m.costo_unitario : 0}" /></div>
            </div>
          </div>
          <div class="form-grid">
            <div class="form-field"><label>Presentación / Modelo</label><input id="mat-pres" class="form-input" placeholder="Ej: Silhouette Cameo 4 / Paquete x3" value="${escapeHtml(m ? m.presentacion_compra : "")}" /></div>
            <div class="form-field"><label>Proveedor / Técnico</label><input id="mat-prov" class="form-input" value="${escapeHtml(m ? m.proveedor : "")}" /></div>
            <div class="form-field"><label>Ubicación</label><input id="mat-ubic" class="form-input" value="${escapeHtml(m ? m.ubicacion : "")}" /></div>
            <div class="form-field"><label>Notas</label><input id="mat-notas" class="form-input" value="${escapeHtml(m ? m.notas : "")}" /></div>
          </div>
        </form>
        <div class="modal-footer" style="justify-content:space-between;">
          <div style="display:flex; gap:6px;">
            ${m ? `<button type="button" class="btn btn--danger btn--sm" onclick="deleteMaterialWithRecycle('${m.id_material}')"><i class="fas fa-trash"></i></button>` : ""}
            ${m && getMaterialLifecycleStatus(m).active ? `<button type="button" class="btn btn--plum btn--sm" onclick="openMaterialRenewCycleModal('${m.id_material}')"><i class="fas fa-rotate"></i> Renovar ciclo</button>` : ""}
          </div>
          <div style="display:flex; gap:8px;"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="submit" form="mat-form" class="btn btn--berry">Guardar</button></div>
        </div>
      </div>
    </div>
  `);
  toggleMaterialLifecycleFields();
}

function handleMaterialSubcatChange() {
  const subCat = document.getElementById("mat-cons-subcat")?.value || "";
  if (subCat === "Desgaste de herramientas/Equipos") {
    const mantEl = document.getElementById("mat-mant-active");
    const reempEl = document.getElementById("mat-reemp-active");
    if (mantEl && reempEl && !mantEl.checked && !reempEl.checked) {
      mantEl.checked = true;
      reempEl.checked = true;
      toggleMaterialLifecycleFields();
    }
  }
}

function toggleMaterialTypeModalHint() {
  const t = document.getElementById("mat-inv-type")?.value || "contable";
  const tag = document.getElementById("mat-cost-opt-tag");
  if (tag) tag.textContent = t === "consumible" ? "(Referencia general; cada ciclo arriba tiene su propio costo)" : "";
  const subWrap = document.getElementById("mat-cons-subcat-wrap");
  if (subWrap) subWrap.classList.toggle("hidden", t !== "consumible");
  const lcSec = document.getElementById("mat-lifecycle-section");
  if (lcSec) lcSec.classList.toggle("hidden", t !== "consumible");
  if (t !== "consumible") {
    const mEl = document.getElementById("mat-mant-active");
    const rEl = document.getElementById("mat-reemp-active");
    if (mEl) mEl.checked = false;
    if (rEl) rEl.checked = false;
  }
  toggleMaterialLifecycleFields();
}

function toggleMaterialLifecycleFields() {
  const invType = document.getElementById("mat-inv-type")?.value || "contable";
  const isCons = invType === "consumible";
  const mantOn = isCons && Boolean(document.getElementById("mat-mant-active")?.checked);
  const reempOn = isCons && Boolean(document.getElementById("mat-reemp-active")?.checked);
  const anyOn = mantOn || reempOn;
  document.getElementById("mat-mant-fields")?.classList.toggle("hidden", !mantOn);
  document.getElementById("mat-reemp-fields")?.classList.toggle("hidden", !reempOn);
  const soloTiempo = anyOn && (document.getElementById("mat-time-only")?.value === "true");
  const stockGrid = document.getElementById("mat-stock-fields-grid");
  const stockLbl = document.getElementById("mat-stock-lbl");
  const minLbl = document.getElementById("mat-min-lbl");
  if (stockGrid) stockGrid.style.opacity = soloTiempo ? "0.62" : "1";
  if (stockLbl) stockLbl.textContent = soloTiempo ? "Stock Actual (Opcional en modo solo tiempo)" : "Stock Actual";
  if (minLbl) minLbl.textContent = soloTiempo ? "Stock Mínimo (Inactivo en modo solo tiempo)" : "Stock Mínimo (Alerta)";
  if (mantOn) {
    const ms = document.getElementById("mat-mant-start");
    const md = document.getElementById("mat-mant-due");
    if (ms && !ms.value) ms.value = getTodayISO();
    if (md && !md.value) recalcDualCycleDue("mant");
  }
  if (reempOn) {
    const rs = document.getElementById("mat-reemp-start");
    const rd = document.getElementById("mat-reemp-due");
    if (rs && !rs.value) rs.value = getTodayISO();
    if (rd && !rd.value) recalcDualCycleDue("reemp");
  }
  updateMaterialLifecycleModalPreview();
}

function applyDualCyclePreset(prefix, val, unit) {
  const vEl = document.getElementById(`mat-${prefix}-val`);
  const uEl = document.getElementById(`mat-${prefix}-unit`);
  if (vEl) vEl.value = val;
  if (uEl) uEl.value = unit;
  recalcDualCycleDue(prefix);
}

function recalcDualCycleDue(prefix) {
  const start = document.getElementById(`mat-${prefix}-start`)?.value || getTodayISO();
  const val = Math.max(1, Math.round(Number(document.getElementById(`mat-${prefix}-val`)?.value) || 1));
  const unit = document.getElementById(`mat-${prefix}-unit`)?.value || "meses";
  const due = addLifecycleDurationToDate(start, val, unit);
  const dueEl = document.getElementById(`mat-${prefix}-due`);
  if (dueEl && due) dueEl.value = due;
  updateMaterialLifecycleModalPreview();
}

function updateMaterialLifecycleModalPreview() {
  const box = document.getElementById("mat-cycle-preview");
  if (!box) return;
  const invType = document.getElementById("mat-inv-type")?.value || "contable";
  const mantOn = invType === "consumible" && Boolean(document.getElementById("mat-mant-active")?.checked);
  const reempOn = invType === "consumible" && Boolean(document.getElementById("mat-reemp-active")?.checked);
  if (!mantOn && !reempOn) {
    box.innerHTML = "";
    return;
  }
  const fakeMat = {
    control_tiempo: true,
    solo_tiempo: document.getElementById("mat-time-only")?.value === "true",
    mant_activo: mantOn,
    mant_fecha_inicio: document.getElementById("mat-mant-start")?.value || getTodayISO(),
    mant_vida_valor: Math.max(1, Math.round(Number(document.getElementById("mat-mant-val")?.value) || 6)),
    mant_vida_unidad: document.getElementById("mat-mant-unit")?.value || "meses",
    mant_fecha_proxima: document.getElementById("mat-mant-due")?.value || "",
    mant_costo: Math.max(0, round2(Number(document.getElementById("mat-mant-cost")?.value) || 0)),
    mant_alerta_dias: Math.max(1, Math.round(Number(document.getElementById("mat-mant-warn")?.value) || 15)),
    reemp_activo: reempOn,
    reemp_fecha_adquisicion: document.getElementById("mat-reemp-start")?.value || getTodayISO(),
    reemp_vida_valor: Math.max(1, Math.round(Number(document.getElementById("mat-reemp-val")?.value) || 36)),
    reemp_vida_unidad: document.getElementById("mat-reemp-unit")?.value || "meses",
    reemp_fecha_proxima: document.getElementById("mat-reemp-due")?.value || "",
    reemp_costo: Math.max(0, round2(Number(document.getElementById("mat-reemp-cost")?.value) || 0)),
    reemp_alerta_dias: Math.max(1, Math.round(Number(document.getElementById("mat-reemp-warn")?.value) || 30))
  };
  box.innerHTML = renderMaterialLifecycleBlockHtml(fakeMat);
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

  const mantOn = invType === "consumible" && Boolean(document.getElementById("mat-mant-active")?.checked);
  const reempOn = invType === "consumible" && Boolean(document.getElementById("mat-reemp-active")?.checked);
  const ctrlTime = mantOn || reempOn;
  const soloTiempo = ctrlTime && (document.getElementById("mat-time-only")?.value === "true");

  const mantStart = mantOn ? cleanDateISO(document.getElementById("mat-mant-start")?.value || getTodayISO(), false) : "";
  const mantVal = mantOn ? Math.max(1, Math.round(Number(document.getElementById("mat-mant-val")?.value) || 6)) : 6;
  const mantUnit = mantOn && document.getElementById("mat-mant-unit")?.value === "dias" ? "dias" : "meses";
  const mantDue = mantOn
    ? (cleanDateISO(document.getElementById("mat-mant-due")?.value || "", false) || addLifecycleDurationToDate(mantStart, mantVal, mantUnit))
    : "";
  const mantCost = mantOn ? Math.max(0, round2(Number(document.getElementById("mat-mant-cost")?.value) || 0)) : 0;
  const mantWarn = mantOn ? Math.max(1, Math.round(Number(document.getElementById("mat-mant-warn")?.value) || 15)) : 15;

  const reempStart = reempOn ? cleanDateISO(document.getElementById("mat-reemp-start")?.value || getTodayISO(), false) : "";
  const reempVal = reempOn ? Math.max(1, Math.round(Number(document.getElementById("mat-reemp-val")?.value) || 36)) : 36;
  const reempUnit = reempOn && document.getElementById("mat-reemp-unit")?.value === "dias" ? "dias" : "meses";
  const reempDue = reempOn
    ? (cleanDateISO(document.getElementById("mat-reemp-due")?.value || "", false) || addLifecycleDurationToDate(reempStart, reempVal, reempUnit))
    : "";
  const reempCost = reempOn ? Math.max(0, round2(Number(document.getElementById("mat-reemp-cost")?.value) || 0)) : 0;
  const reempWarn = reempOn ? Math.max(1, Math.round(Number(document.getElementById("mat-reemp-warn")?.value) || 30)) : 30;

  let baseUnitCost = Number(document.getElementById("mat-costo").value) || 0;
  if (ctrlTime && baseUnitCost <= 0) {
    baseUnitCost = reempOn && reempCost > 0 ? reempCost : (mantOn && mantCost > 0 ? mantCost : 0);
  }

  const rawData = {
    nombre: document.getElementById("mat-nombre").value.trim(),
    codigo: document.getElementById("mat-codigo").value.trim().toUpperCase(),
    tipo_inventario: invType,
    categoria: resolvedCat,
    unidad: document.getElementById("mat-unidad").value,
    stock_actual: Number(document.getElementById("mat-stock").value) || 0,
    stock_minimo: Number(document.getElementById("mat-min").value) || 0,
    costo_unitario: baseUnitCost,
    presentacion_compra: document.getElementById("mat-pres").value.trim(),
    proveedor: document.getElementById("mat-prov").value.trim(),
    ubicacion: document.getElementById("mat-ubic").value.trim(),
    notas: document.getElementById("mat-notas").value.trim(),
    control_tiempo: ctrlTime,
    solo_tiempo: soloTiempo,
    mant_activo: mantOn,
    mant_fecha_inicio: mantStart,
    mant_vida_valor: mantVal,
    mant_vida_unidad: mantUnit,
    mant_fecha_proxima: mantDue,
    mant_costo: mantCost,
    mant_alerta_dias: mantWarn,
    reemp_activo: reempOn,
    reemp_fecha_adquisicion: reempStart,
    reemp_vida_valor: reempVal,
    reemp_vida_unidad: reempUnit,
    reemp_fecha_proxima: reempDue,
    reemp_costo: reempCost,
    reemp_alerta_dias: reempWarn,
    activo: true,
    ultima_actualizacion: getTodayISO()
  };
  applyLifecycleFieldsToMaterial(rawData, {});

  let savedMat = null;
  if (matId && existingMat) {
    Object.assign(existingMat, rawData);
    savedMat = existingMat;
  } else {
    savedMat = { id_material: "MAT-" + Date.now(), ...rawData };
    db.materiales.unshift(savedMat);
  }
  setMaterialLifecycleMeta(savedMat.id_material, savedMat);
  syncPendingShoppingListFromInventory();
  saveDatabase(true, `Material ${rawData.nombre}`);
  closeModal();
  renderApp();
  if (ctrlTime) {
    const parts = [];
    if (mantOn) parts.push(`Mant.: ${formatShortDate(mantDue)}`);
    if (reempOn) parts.push(`Reemplazo: ${formatShortDate(reempDue)}`);
    showToast(`⏱️ "${rawData.nombre}" guardado (${parts.join(" · ")}).`, "ok");
  }
}

function openMaterialRenewCycleModal(matId, preferredKind = "") {
  const m = getMaterialById(matId);
  if (!m) return;
  const lc = getMaterialLifecycleStatus(m);
  const accs = getBankAccounts();
  let targetKind = preferredKind;
  if (targetKind !== "mantenimiento" && targetKind !== "reemplazo") {
    if (lc.mant.active && lc.mant.status === "vencido") targetKind = "mantenimiento";
    else if (lc.reemp.active && lc.reemp.status === "vencido") targetKind = "reemplazo";
    else if (lc.mant.active) targetKind = "mantenimiento";
    else targetKind = "reemplazo";
  }
  const activeCycle = targetKind === "mantenimiento" ? lc.mant : lc.reemp;
  const isMaint = targetKind === "mantenimiento";
  const today = getTodayISO();
  const durVal = activeCycle.durationVal || (isMaint ? 6 : 36);
  const durUnit = activeCycle.durationUnit || "meses";
  const nextDue = addLifecycleDurationToDate(today, durVal, durUnit);
  const pendingShopItem = (db.lista_compras || []).find((c) => {
    if (!c || c.comprado || c.material_id !== m.id_material) return false;
    const t = getShoppingItemCycleTarget(c);
    return !t || t === targetKind;
  });
  const initCost = activeCycle.estCost || Number(m.costo_unitario) || 0;

  openModalHtml(`
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal-box modal-box--sm">
        <div class="modal-header">
          <h3><i class="fas fa-rotate"></i> ${isMaint ? "Completar Mantenimiento Preventivo" : "Renovar Reemplazo / Vida Útil"}</h3>
          <button type="button" class="modal-close-btn" onclick="closeModal()">×</button>
        </div>
        <form id="renew-cycle-form" class="modal-body" onsubmit="confirmMaterialRenewCycle(event, '${m.id_material}')">
          <input type="hidden" id="rnw-target-kind" value="${targetKind}" />

          ${lc.hasBoth ? `
            <div class="dual-renew-switcher">
              <button type="button" class="dual-renew-tab ${isMaint ? "active" : ""}" onclick="openMaterialRenewCycleModal('${m.id_material}', 'mantenimiento')">
                🔧 Solo Mantenimiento
                <small>${formatShortDate(lc.mant.dueDate)}</small>
              </button>
              <button type="button" class="dual-renew-tab ${!isMaint ? "active" : ""}" onclick="openMaterialRenewCycleModal('${m.id_material}', 'reemplazo')">
                ♻️ Reemplazo / Equipo Nuevo
                <small>${formatShortDate(lc.reemp.dueDate)}</small>
              </button>
            </div>
          ` : ""}

          <div style="padding:10px 12px; border-radius:11px; background:var(--bg-subtle); border:1px solid var(--border-subtle);">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <strong style="font-size:13.5px;">${escapeHtml(m.nombre)}</strong>
              ${activeCycle.active ? `<span class="badge ${activeCycle.badgeClass}" style="font-size:10px;">${escapeHtml(activeCycle.label)}</span>` : ""}
            </div>
            ${activeCycle.active ? `<div style="font-size:11.5px; color:var(--text-muted); margin-top:3px;">${escapeHtml(activeCycle.startLabel)}: ${formatShortDate(activeCycle.startDate)} → ${escapeHtml(activeCycle.dueLabel)}: ${formatShortDate(activeCycle.dueDate)} (${escapeHtml(activeCycle.durationLabel)})</div>` : ""}
          </div>

          ${isMaint && lc.reemp.active ? `
            <div style="padding:8px 11px; border-radius:10px; background:rgba(16,185,129,0.09); border:1px solid rgba(16,185,129,0.3); font-size:11.5px; color:var(--text-main); line-height:1.4;">
              <i class="fas fa-shield-heart" style="color:#059669;"></i> <strong>Vida útil protegida:</strong> Solo se reinicia el ciclo de mantenimiento. La fecha de adquisición (<strong>${formatShortDate(lc.reemp.startDate)}</strong>) y reemplazo estimado (<strong>${formatShortDate(lc.reemp.dueDate)}</strong>) quedan intactos.
            </div>
          ` : ""}

          <div class="form-grid">
            <div class="form-field">
              <label>${isMaint ? "Fecha realizado (Desde) *" : "Nueva fecha de adquisición (Desde) *"}</label>
              <input id="rnw-start" type="date" required class="form-input mono" value="${today}" oninput="recalcRenewCycleDueDate()" />
            </div>
            <div class="form-field">
              <label>${isMaint ? "Próximo mantenimiento (Hasta) *" : "Nuevo reemplazo estimado (Hasta) *"}</label>
              <input id="rnw-due" type="date" required class="form-input mono" value="${nextDue}" />
            </div>
          </div>

          <div class="form-field">
            <label>${isMaint ? "Frecuencia del próximo mantenimiento *" : "Vida útil del nuevo equipo / pieza *"}</label>
            <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
              <input id="rnw-val" type="number" min="1" max="1200" step="1" required class="form-input mono" style="width:78px;" value="${durVal}" oninput="recalcRenewCycleDueDate()" />
              <select id="rnw-unit" class="form-select" style="width:auto;" onchange="recalcRenewCycleDueDate()">
                <option value="meses" ${durUnit === "meses" ? "selected" : ""}>meses</option>
                <option value="dias" ${durUnit === "dias" ? "selected" : ""}>días</option>
              </select>
              ${isMaint ? `
                <button type="button" class="btn btn--outline btn--xs" onclick="applyRenewCyclePreset(3,'meses')">3m</button>
                <button type="button" class="btn btn--outline btn--xs" onclick="applyRenewCyclePreset(4,'meses')">4m</button>
                <button type="button" class="btn btn--outline btn--xs" onclick="applyRenewCyclePreset(6,'meses')">6m</button>
                <button type="button" class="btn btn--outline btn--xs" onclick="applyRenewCyclePreset(12,'meses')">12m</button>
              ` : `
                <button type="button" class="btn btn--outline btn--xs" onclick="applyRenewCyclePreset(6,'meses')">6m</button>
                <button type="button" class="btn btn--outline btn--xs" onclick="applyRenewCyclePreset(12,'meses')">12m</button>
                <button type="button" class="btn btn--outline btn--xs" onclick="applyRenewCyclePreset(24,'meses')">24m</button>
                <button type="button" class="btn btn--outline btn--xs" onclick="applyRenewCyclePreset(36,'meses')">36m</button>
              `}
            </div>
          </div>

          ${!isMaint && lc.mant.active ? `
            <label style="display:flex; gap:7px; font-size:12px; font-weight:700; cursor:pointer; padding:8px 10px; border-radius:9px; background:var(--bg-subtle); border:1px solid var(--border-subtle);">
              <input type="checkbox" id="rnw-also-reset-mant" style="width:16px; height:16px;" />
              <span>También reiniciar el ciclo de mantenimiento desde esta nueva fecha (${escapeHtml(lc.mant.durationLabel)})</span>
            </label>
          ` : ""}

          ${!isMaint && !lc.soloTiempo ? `
            <div class="form-field">
              <label>Ajuste en inventario de repuestos (Stock actual: ${m.stock_actual} ${escapeHtml(m.unidad)})</label>
              <select id="rnw-stock-mode" class="form-select">
                <option value="none">Mantener stock igual (se compró e instaló directo)</option>
                <option value="consume1">Descontar 1 ${escapeHtml(m.unidad)} del stock (se usó repuesto guardado)</option>
              </select>
            </div>
          ` : ""}

          ${isManager(currentUser) ? `
            <div class="form-grid">
              <div class="form-field">
                <label>Costo pagado ($ USD)</label>
                <input id="rnw-cost" type="number" min="0" step="0.01" class="form-input mono" value="${initCost}" />
              </div>
              <div class="form-field">
                <label>Cuenta (si registra gasto)</label>
                <select id="rnw-account" class="form-select">${accs.map((a) => `<option value="${a.id}">${escapeHtml(a.nombre)} (${a.moneda})</option>`).join("")}</select>
              </div>
            </div>
            <label style="display:flex; gap:7px; font-size:12.5px; font-weight:700; cursor:pointer;">
              <input type="checkbox" id="rnw-to-finance" ${initCost > 0 ? "checked" : ""} style="width:16px; height:16px;" />
              Registrar egreso en Finanzas (${isMaint ? "Mantenimiento Máquinas" : "Reposición Insumos y Consumibles"})
            </label>
          ` : ""}

          ${pendingShopItem ? `
            <label style="display:flex; gap:7px; font-size:12.5px; font-weight:700; cursor:pointer; padding:8px 10px; border-radius:9px; background:rgba(16,185,129,0.09); border:1px solid rgba(16,185,129,0.28);">
              <input type="checkbox" id="rnw-close-shop" checked style="width:16px; height:16px;" />
              Marcar también como completado en Lista de Compras
            </label>
          ` : ""}

          <div class="form-field">
            <label>Observación / Detalle</label>
            <input id="rnw-note" class="form-input" placeholder="${isMaint ? "Ej: Limpieza, lubricación y calibración preventiva" : "Ej: Cambio de cuchilla / equipo nuevo adquirido"}" />
          </div>
        </form>
        <div class="modal-footer">
          <button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button>
          <button type="submit" form="renew-cycle-form" class="btn btn--success"><i class="fas fa-check"></i> ${isMaint ? "Completar Mantenimiento" : "Confirmar Reemplazo"}</button>
        </div>
      </div>
    </div>
  `);
}

function applyRenewCyclePreset(val, unit) {
  const vEl = document.getElementById("rnw-val");
  const uEl = document.getElementById("rnw-unit");
  if (vEl) vEl.value = val;
  if (uEl) uEl.value = unit;
  recalcRenewCycleDueDate();
}

function recalcRenewCycleDueDate() {
  const start = document.getElementById("rnw-start")?.value || getTodayISO();
  const val = Math.max(1, Math.round(Number(document.getElementById("rnw-val")?.value) || 1));
  const unit = document.getElementById("rnw-unit")?.value || "meses";
  const due = addLifecycleDurationToDate(start, val, unit);
  const dueEl = document.getElementById("rnw-due");
  if (dueEl && due) dueEl.value = due;
}

function confirmMaterialRenewCycle(e, matId) {
  e.preventDefault();
  const m = getMaterialById(matId);
  if (!m) return;
  applyLifecycleFieldsToMaterial(m);
  const targetKind = document.getElementById("rnw-target-kind")?.value === "mantenimiento" ? "mantenimiento" : "reemplazo";
  const isMaint = targetKind === "mantenimiento";
  const startIso = cleanDateISO(document.getElementById("rnw-start")?.value || getTodayISO(), false);
  const durVal = Math.max(1, Math.round(Number(document.getElementById("rnw-val")?.value) || (isMaint ? 6 : 36)));
  const durUnit = document.getElementById("rnw-unit")?.value === "dias" ? "dias" : "meses";
  const dueIso = cleanDateISO(document.getElementById("rnw-due")?.value || "", false) || addLifecycleDurationToDate(startIso, durVal, durUnit);
  const paid = isManager(currentUser) ? Math.max(0, round2(Number(document.getElementById("rnw-cost")?.value) || 0)) : 0;
  const regFin = isManager(currentUser) && Boolean(document.getElementById("rnw-to-finance")?.checked) && paid > 0;
  const stockMode = document.getElementById("rnw-stock-mode")?.value || "none";
  const note = (document.getElementById("rnw-note")?.value || "").trim();

  if (isMaint) {
    // SOLO reinicia el ciclo de mantenimiento; mantiene intactos adquisición y vida útil
    m.mant_activo = true;
    m.mant_fecha_inicio = startIso;
    m.mant_vida_valor = durVal;
    m.mant_vida_unidad = durUnit;
    m.mant_fecha_proxima = dueIso;
    if (paid > 0) m.mant_costo = paid;
  } else {
    m.reemp_activo = true;
    m.reemp_fecha_adquisicion = startIso;
    m.reemp_vida_valor = durVal;
    m.reemp_vida_unidad = durUnit;
    m.reemp_fecha_proxima = dueIso;
    if (paid > 0) {
      m.reemp_costo = paid;
      m.costo_unitario = paid;
    }
    if (m.mant_activo && document.getElementById("rnw-also-reset-mant")?.checked) {
      m.mant_fecha_inicio = startIso;
      m.mant_fecha_proxima = addLifecycleDurationToDate(startIso, m.mant_vida_valor || 6, m.mant_vida_unidad || "meses");
    }
  }
  m.ultima_actualizacion = getTodayISO();
  applyLifecycleFieldsToMaterial(m, {});

  let stockDelta = 0;
  if (!isMaint && !m.solo_tiempo && stockMode === "consume1" && Number(m.stock_actual) > 0) {
    m.stock_actual = Math.max(0, round2((Number(m.stock_actual) || 0) - 1));
    stockDelta = -1;
  }

  setMaterialLifecycleMeta(m.id_material, m);

  const cycleSummary = `${isMaint ? "Mantenimiento realizado" : "Reemplazo / Vida útil renovada"} (${formatShortDate(startIso)} → ${formatShortDate(dueIso)} · ${formatLifecycleDurationLabel(durVal, durUnit)})${note ? ` · ${note}` : ""}`;
  db.movimientos_materiales.unshift({
    id_mov_mat: "MM-" + Date.now(),
    fecha_hora: getLocalDateTimeISO(),
    material_id: m.id_material,
    material_nombre: m.nombre,
    tipo: isMaint ? "mantenimiento" : "renovacion_ciclo",
    cantidad: stockDelta,
    unidad: m.unidad,
    costo_unitario: paid || (isMaint ? m.mant_costo : m.reemp_costo) || Number(m.costo_unitario) || 0,
    costo_total: paid,
    orden_id: "",
    codigo_orden: "",
    motivo: cycleSummary,
    usuario_nombre: currentUser ? currentUser.nombre : "Sistema",
    stock_resultante: m.stock_actual
  });

  if (regFin) {
    const acc = getBankAccounts().find((a) => a.id === document.getElementById("rnw-account")?.value) || getBankAccounts()[0];
    const finCat = isMaint ? "Mantenimiento Máquinas" : "Reposición Insumos y Consumibles";
    const rateNow = getActiveWorkshopRate();
    db.finanzas.unshift({
      id_movimiento: "FIN-" + Date.now(),
      fecha_hora: getLocalDateTimeISO(),
      tipo: "egreso",
      categoria: finCat,
      concepto: `${isMaint ? "Mantenimiento" : "Reemplazo / Reposición"}: ${m.nombre}${note ? ` (${note})` : ""}`,
      orden_id: "",
      codigo_orden: "",
      monto_usd: paid,
      monto_bs: round2(paid * rateNow),
      tasa_bcv: rateNow,
      metodo_pago: acc.moneda === "VES" ? "pago_movil" : "efectivo_usd",
      cuenta_id: acc.id,
      cuenta_nombre: acc.nombre,
      referencia: m.proveedor || (isMaint ? "Mantenimiento Preventivo" : "Vida Útil / Reemplazo"),
      comprobante_foto: "",
      registrado_por: currentUser.nombre
    });
  }

  if (document.getElementById("rnw-close-shop")?.checked) {
    const shopIt = (db.lista_compras || []).find((c) => {
      if (!c || c.comprado || c.material_id !== m.id_material) return false;
      const t = getShoppingItemCycleTarget(c);
      return !t || t === targetKind;
    });
    if (shopIt) {
      shopIt.comprado = true;
      if (paid > 0) shopIt.costo_estimado_total = paid;
      shopIt.notas = `${isMaint ? "Mant. realizado" : "Reemplazo renovado"} ${formatShortDate(startIso)} → ${formatShortDate(dueIso)}`;
    }
  }

  syncPendingShoppingListFromInventory();
  saveDatabase(true, `${isMaint ? "Mantenimiento" : "Reemplazo"} ${m.nombre}`);
  closeModal();
  renderApp();
  showToast(isMaint
    ? `🔧 Mantenimiento de "${m.nombre}" reiniciado (${formatShortDate(startIso)} → ${formatShortDate(dueIso)}). Vida útil intacta.`
    : `♻️ Vida útil de "${m.nombre}" renovada (${formatShortDate(startIso)} → ${formatShortDate(dueIso)}).`, "ok");
}

function deleteMaterialWithRecycle(matId) {
  const m = getMaterialById(matId);
  if (!m) return;
  archiveToRecycleBin("material", m.id_material, m.nombre, m);
  recordExplicitDelete("materiales", m.id_material);
  db.materiales = db.materiales.filter((x) => x.id_material !== matId);
  if (db.config && db.config.materiales_ciclo_meta) delete db.config.materiales_ciclo_meta[matId];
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
          <div class="form-field"><label>Material (A–Z) *</label><select id="res-mat" class="form-select" onchange="updateRestockCycleHint()">${mats.map((m) => `<option value="${escapeHtml(m.id_material)}" ${m.id_material === preselectId ? "selected" : ""}>${escapeHtml(formatMaterialPickerLabel(m))} (${m.stock_actual} ${escapeHtml(m.unidad)})</option>`).join("")}</select></div>
          <div class="form-grid">
            <div class="form-field"><label>Cantidad *</label><input id="res-qty" type="number" min="0.05" step="0.05" required class="form-input mono" value="1" /></div>
            <div class="form-field"><label>Total Pagado ($) *</label><input id="res-total" type="number" min="0" step="0.01" required class="form-input mono" /></div>
          </div>
          <div id="res-cycle-renew-wrap" class="hidden"></div>
          <label style="display:flex; gap:7px; font-size:12.5px; font-weight:700;"><input type="checkbox" id="res-to-finance" checked style="width:16px; height:16px;" /> Registrar gasto en Finanzas</label>
          <div class="form-field"><label>Cuenta</label><select id="res-account" class="form-select">${accs.map((a) => `<option value="${a.id}">${escapeHtml(a.nombre)} (${a.moneda})</option>`).join("")}</select></div>
          <div class="form-field"><label>Nota / Proveedor</label><input id="res-note" class="form-input" /></div>
        </form>
        <div class="modal-footer"><button type="button" class="btn btn--outline" onclick="closeModal()">Cancelar</button><button type="submit" form="restock-form" class="btn btn--success">Confirmar</button></div>
      </div>
    </div>
  `);
  updateRestockCycleHint();
}

function updateRestockCycleHint() {
  const wrap = document.getElementById("res-cycle-renew-wrap");
  if (!wrap) return;
  const mat = getMaterialById(document.getElementById("res-mat")?.value);
  const lc = getMaterialLifecycleStatus(mat);
  if (!mat || !lc.active) {
    wrap.innerHTML = "";
    wrap.classList.add("hidden");
    return;
  }
  const today = getTodayISO();
  const tc = lc.primary;
  const nextDue = addLifecycleDurationToDate(today, tc.durationVal, tc.durationUnit);
  const shouldDefaultRenew = tc.status !== "vigente";
  wrap.innerHTML = `
    <div style="padding:9px 11px; border-radius:10px; background:var(--bc-lilac-bg); border:1px solid var(--bc-lilac-border); font-size:12px;">
      <label style="display:flex; align-items:flex-start; gap:8px; cursor:pointer;">
        <input type="checkbox" id="res-renew-cycle" ${shouldDefaultRenew ? "checked" : ""} style="width:16px; height:16px; margin-top:2px;" />
        <span>
          <strong>🔄 Reiniciar ciclo desde hoy</strong><br/>
          <small style="color:var(--text-muted);">Próx. fecha: ${formatShortDate(today)} → <strong>${formatShortDate(nextDue)}</strong> (${escapeHtml(tc.durationLabel)})</small>
        </span>
      </label>
      ${lc.hasBoth ? `
        <select id="res-renew-kind" class="form-select" style="margin-top:7px; padding:5px 8px; font-size:11.5px;">
          <option value="mantenimiento" ${tc.kind === "mantenimiento" ? "selected" : ""}>🔧 Solo Mantenimiento (vida útil intacta)</option>
          <option value="reemplazo" ${tc.kind === "reemplazo" ? "selected" : ""}>♻️ Reemplazo / Vida útil</option>
        </select>
      ` : `<input type="hidden" id="res-renew-kind" value="${tc.kind}" />`}
    </div>
  `;
  wrap.classList.remove("hidden");
}

function confirmMaterialRestock(e) {
  e.preventDefault();
  const mat = getMaterialById(document.getElementById("res-mat").value);
  const qty = Number(document.getElementById("res-qty").value) || 0;
  const tot = round2(document.getElementById("res-total").value);
  if (!mat || qty <= 0) return;
  applyLifecycleFieldsToMaterial(mat);
  const lc = getMaterialLifecycleStatus(mat);
  const renewCycle = lc.active && Boolean(document.getElementById("res-renew-cycle")?.checked);
  const renewKind = document.getElementById("res-renew-kind")?.value === "mantenimiento" ? "mantenimiento" : "reemplazo";
  const isMaintRenew = renewCycle && renewKind === "mantenimiento";
  const uCost = tot > 0 ? Math.round((tot / qty) * 1000) / 1000 : mat.costo_unitario;
  if (!(lc.active && (lc.soloTiempo || isMaintRenew))) {
    mat.stock_actual = round2((Number(mat.stock_actual) || 0) + qty);
  }
  mat.ultima_actualizacion = getTodayISO();
  if (!isMaintRenew && uCost > 0) mat.costo_unitario = uCost;
  let renewNote = "";
  let renewedDue = "";
  if (renewCycle) {
    const startIso = getTodayISO();
    const tc = isMaintRenew ? lc.mant : lc.reemp;
    const dueIso = addLifecycleDurationToDate(startIso, tc.durationVal, tc.durationUnit);
    renewedDue = dueIso;
    if (isMaintRenew) {
      mat.mant_fecha_inicio = startIso;
      mat.mant_fecha_proxima = dueIso;
      if (tot > 0) mat.mant_costo = tot;
    } else {
      mat.reemp_fecha_adquisicion = startIso;
      mat.reemp_fecha_proxima = dueIso;
      if (tot > 0) mat.reemp_costo = tot;
    }
    applyLifecycleFieldsToMaterial(mat, {});
    setMaterialLifecycleMeta(mat.id_material, mat);
    renewNote = ` · ${isMaintRenew ? "Mant." : "Reemplazo"} renovado ${formatShortDate(startIso)} → ${formatShortDate(dueIso)}`;
  }
  const baseNote = document.getElementById("res-note").value.trim() || "Reposición";
  db.movimientos_materiales.unshift({
    id_mov_mat: "MM-" + Date.now(),
    fecha_hora: getLocalDateTimeISO(),
    material_id: mat.id_material,
    material_nombre: mat.nombre,
    tipo: (lc.active && (lc.soloTiempo || isMaintRenew)) ? (isMaintRenew ? "mantenimiento" : "renovacion_ciclo") : "compra",
    cantidad: (lc.active && (lc.soloTiempo || isMaintRenew)) ? 0 : qty,
    unidad: mat.unidad,
    costo_unitario: uCost,
    costo_total: tot,
    orden_id: "",
    codigo_orden: "",
    motivo: `${baseNote}${renewNote}`,
    usuario_nombre: currentUser.nombre,
    stock_resultante: mat.stock_actual
  });
  if (document.getElementById("res-to-finance")?.checked && tot > 0) {
    const acc = getBankAccounts().find((a) => a.id === document.getElementById("res-account").value) || getBankAccounts()[0];
    const finCat = isMaintRenew
      ? "Mantenimiento Máquinas"
      : (getMaterialInventoryType(mat) === "consumible" ? "Reposición Insumos y Consumibles" : "Compra de Materiales");
    const rateNow = getActiveWorkshopRate();
    db.finanzas.unshift({ id_movimiento: "FIN-" + Date.now(), fecha_hora: getLocalDateTimeISO(), tipo: "egreso", categoria: finCat, concepto: `${isMaintRenew ? "Mantenimiento" : `Compra ${qty} ${mat.unidad}`} ${mat.nombre}`, orden_id: "", codigo_orden: "", monto_usd: tot, monto_bs: round2(tot * rateNow), tasa_bcv: rateNow, metodo_pago: acc.moneda === "VES" ? "pago_movil" : "efectivo_usd", cuenta_id: acc.id, cuenta_nombre: acc.nombre, referencia: baseNote || "Compra", comprobante_foto: "", registrado_por: currentUser.nombre });
  }
  syncPendingShoppingListFromInventory();
  saveDatabase(true, `Compra ${mat.nombre}`);
  closeModal();
  renderApp();
  showToast(renewCycle ? `✅ ${mat.nombre} actualizado (${isMaintRenew ? "Mant." : "Vida útil"} hasta ${formatShortDate(renewedDue)}).` : `+${qty} ${mat.unidad} agregados a ${mat.nombre}.`, "ok");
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

  syncPendingShoppingListFromInventory();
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
