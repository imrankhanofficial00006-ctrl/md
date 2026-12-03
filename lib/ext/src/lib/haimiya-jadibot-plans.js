// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const { getDatabase } = require("./haimiya-database.e8.js");
const config = __hmDef(require("../../config.e8.js"));
const { durationToMs } = require("./haimiya-jadibot-access.js");

// Package default agar owner abhi nahi kabhi setting kuch bhi ke zariye command.
// Sakta hai tabdeel kiya gaya ke zariye plugin owner/jadibotplan.js baghair zaroorat hai edit file/restart.
const FALLBACK_PLANS = [
  { code: "7d", label: "Jadibot 7 Din", price: 5000, duration: "7d" },
  { code: "30d", label: "Jadibot 30 Din", price: 15000, duration: "30d" },
];

function normalizePlans(plans) {
  if (!Array.isArray(plans)) return [];
  return plans.filter(
    (p) =>
      p &&
      typeof p.code === "string" &&
      typeof p.duration === "string" &&
      Number.isFinite(Number(p.price)),
  );
}

/** Lein list Package Active: prioritas setting runtime > config.js > fallback default. */
function getJadibotPlans() {
  const db = getDatabase();
  const custom = normalizePlans(db.setting("jadibotPlans"));
  if (custom.length) return custom;

  const fromConfig = normalizePlans(config.jadibotPlans);
  if (fromConfig.length) return fromConfig;

  return FALLBACK_PLANS;
}

function findJadibotPlan(code) {
  if (!code) return null;
  return (
    getJadibotPlans().find(
      (p) => p.code.toLowerCase() === String(code).toLowerCase(),
    ) || null
  );
}

function saveJadibotPlans(plans) {
  const db = getDatabase();
  db.setting("jadibotPlans", normalizePlans(plans));
  db.save();
}

/** Add karein Package naya ya update agar code- pehle se maujood hai. */
function upsertJadibotPlan({ code, label, price, duration }) {
  if (!code || !duration || !Number.isFinite(Number(price))) {
    throw new Error("code, duration, aur qeemat fill karna lazmi hai ke sath sahi");
  }
  // bug fix: validasi format Duration Abhi (waqt owner banayein Package), nahi hai
  // baad mein baad Buyer ho chuka terlanjur Pay karein aur grantJadibotAccess nakaam.
  if (durationToMs(duration) === null) {
    throw new Error(
      `Format Duration "${duration}" ghalat hai. Istemal karein misaal: 7d, 12h, 3m, 1y, ya lifetime`,
    );
  }
  const plans = getJadibotPlans().slice();
  const idx = plans.findIndex(
    (p) => p.code.toLowerCase() === String(code).toLowerCase(),
  );
  const plan = {
    code: String(code).toLowerCase(),
    label: label || `Jadibot ${duration}`,
    price: Number(price),
    duration: String(duration).toLowerCase(),
  };
  if (idx !== -1) plans[idx] = plan;
  else plans.push(plan);
  saveJadibotPlans(plans);
  return plan;
}

function removeJadibotPlan(code) {
  const plans = getJadibotPlans();
  const filtered = plans.filter(
    (p) => p.code.toLowerCase() !== String(code).toLowerCase(),
  );
  if (filtered.length === plans.length) return false;
  saveJadibotPlans(filtered);
  return true;
}

/** Switch main: agar off, jadibot Free ke liye tamam (perilaku purana). Default ON. */
function isJadibotPaymentEnabled() {
  const db = getDatabase();
  const v = db.setting("jadibotPaymentEnabled");
  return v === undefined ? true : !!v;
}

function setJadibotPaymentEnabled(enabled) {
  const db = getDatabase();
  db.setting("jadibotPaymentEnabled", !!enabled);
  db.save();
}

/**
 * Kya paywall waqai zaroori ditegakkan abhi.
 * bug fix: agar Switch ON lekin abhi maujood nahi hai satupun Package dikonfigurasi (mis. owner
 * abhi nahi sempat set Price), jadibot hoga Failed total baghair Road exit ke liye koi bhi.
 * Toh enforcement sirf Road agar Switch ON *aur* Min maujood hai 1 Package Available.
 */
function isJadibotPaymentEnforced() {
  return isJadibotPaymentEnabled() && getJadibotPlans().length > 0;
}

Object.defineProperty(__hmExports, "getJadibotPlans", { enumerable: true, get: () => getJadibotPlans });
Object.defineProperty(__hmExports, "findJadibotPlan", { enumerable: true, get: () => findJadibotPlan });
Object.defineProperty(__hmExports, "saveJadibotPlans", { enumerable: true, get: () => saveJadibotPlans });
Object.defineProperty(__hmExports, "upsertJadibotPlan", { enumerable: true, get: () => upsertJadibotPlan });
Object.defineProperty(__hmExports, "removeJadibotPlan", { enumerable: true, get: () => removeJadibotPlan });
Object.defineProperty(__hmExports, "isJadibotPaymentEnabled", { enumerable: true, get: () => isJadibotPaymentEnabled });
Object.defineProperty(__hmExports, "setJadibotPaymentEnabled", { enumerable: true, get: () => setJadibotPaymentEnabled });
Object.defineProperty(__hmExports, "isJadibotPaymentEnforced", { enumerable: true, get: () => isJadibotPaymentEnforced });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
