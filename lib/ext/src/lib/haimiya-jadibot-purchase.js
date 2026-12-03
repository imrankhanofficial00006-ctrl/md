// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmExports = {};
const { getDatabase } = require("./haimiya-database.e8.js");
const { createDeposit, checkDeposit, cancelDeposit } = require("./haimiya-austinpay.js");
const { getJadibotPlans, findJadibotPlan } = require("./haimiya-jadibot-plans.js");
const { grantJadibotAccess, formatDurationLabel } = require("./haimiya-jadibot-access.js");
const { logger } = require("./haimiya-logger.e8.js");

const activePolls = new Map();

const POLL_INTERVAL_MS = 5000;
const MAX_POLL_MS = 16 * 60 * 1000;

function clearPendingTx(sender) {
  const db = getDatabase();
  const user = db.getUser(sender) || {};
  if (user.jadibotPendingTx) {
    db.setUser(sender, { ...user, jadibotPendingTx: null });
    db.save();
  }
}

function getPlans() {
  return getJadibotPlans();
}

function findPlan(code) {
  return findJadibotPlan(code);
}

/**
 * Start karein Transaction Purchase Access jadibot: banayein QRIS + start karein polling.
 * @returns {Promise<{transactionId, amount, qrString, qrImage, expiredAt, plan}>}
 */
async function startPurchase({ sock, sender, chat, plan }) {
  const deposit = await createDeposit(plan.price);

  const db = getDatabase();
  const user = db.getUser(sender) || {};
  user.jadibotPendingTx = {
    transactionId: deposit.transactionId,
    planCode: plan.code,
    // bug fix: chat zaroorat hai save hota hai bhi (nahi hai sirf sender) taake polling
    // jo mein-resume baad restart (dekhein resumePendingPurchases) pata hai ke
    // chat kahan zaroori hai reply kar raha hai, kyunke jadibotbuy sakta hai istemal hota hai Group mein.
    chat,
    createdAt: Date.now(),
  };
  db.setUser(sender, user);
  db.save();

  activePolls.set(deposit.transactionId, {
    sender,
    chat,
    plan,
    startedAt: Date.now(),
  });

  pollDeposit(sock, deposit.transactionId);

  return { ...deposit, plan };
}

/**
 * Cancel karein Transaction jadibot jo abhi bhi pending.
 * bug fix: pehle wala Function ye sirf delete kar raha hai state local (activePolls +
 * jadibotPendingTx) baghair kabhi memanggil cancelDeposit ke AustinPay, toh
 * QRIS- Fixed Alive mein gateway. Agar Fixed paid ke baad "cancelled",
 * maujood nahi hai polling jo Road dobara ke liye memprosesnya -> user Pay karein lekin
 * Access nahi kabhi Active aur maujood nahi hai Notification ke koi bhi.
 * @param {string} sender
 * @param {object} [sock] - used ke liye de raha hai Access+Notification agar
 * pata chala Transaction ho chuka kepalang paid exact pehle sempat cancelled.
 * @returns {Promise<{ok:boolean, reason?:string}>}
 */
async function cancelPurchase(sender, sock) {
  const db = getDatabase();
  const user = db.getUser(sender) || {};
  const pending = user.jadibotPendingTx;
  if (!pending) return { ok: false, reason: "not_found" };

  const entry = activePolls.get(pending.transactionId);
  if (entry?.timer) clearTimeout(entry.timer);
  activePolls.delete(pending.transactionId);

  try {
    await cancelDeposit(pending.transactionId);
  } catch (e) {
    // Race condition: possibility ho chuka paid exact pehle sempat
    // cancelled mein gateway. Mat buang transaksinya chupke se — check karein
    // statusnya pehle, aur agar waqai ho chuka paid, Process jaise
    // Payment normal taake user Fixed sakta hai Access.
    try {
      const status = await checkDeposit(pending.transactionId);
      if (status.status === "paid") {
        const plan = findJadibotPlan(pending.planCode);
        db.setUser(sender, { ...user, jadibotPendingTx: null });
        db.save();
        if (plan) {
          await onPaid(
            sock,
            { sender, chat: pending.chat || sender, plan },
            pending.transactionId,
          );
        }
        return { ok: false, reason: "already_paid" };
      }
    } catch { }
    logger.error(
      "JadibotPurchase",
      `Nakaam cancel kar raha hai deposit ${pending.transactionId} di AustinPay: ${e.message}`,
    );
  }

  db.setUser(sender, { ...user, jadibotPendingTx: null });
  db.save();
  return { ok: true };
}

function getPendingPurchase(sender) {
  const db = getDatabase();
  return db.getUser(sender)?.jadibotPendingTx || null;
}

function pollDeposit(sock, transactionId) {
  const entry = activePolls.get(transactionId);
  if (!entry) return;

  if (Date.now() - entry.startedAt > MAX_POLL_MS) {
    activePolls.delete(transactionId);
    // bug fix: pehle wala jadibotPendingTx nahi kabhi delete kiya gaya yahan, toh
    // user zaroori hai .jadibotbuy cancel pehle manually pehle sakta hai khareedein dobara
    // agarche transaksinya ho chuka clear-clear Expired.
    clearPendingTx(entry.sender);
    notifyExpired(sock, entry);
    return;
  }

  entry.timer = setTimeout(async () => {
    try {
      const result = await checkDeposit(transactionId);

      if (result.status === "paid") {
        activePolls.delete(transactionId);
        await onPaid(sock, entry, transactionId);
        return;
      }

      if (result.status === "expired") {
        activePolls.delete(transactionId);
        clearPendingTx(entry.sender);
        await notifyExpired(sock, entry);
        return;
      }

      pollDeposit(sock, transactionId);
    } catch (e) {
      pollDeposit(sock, transactionId);
    }
  }, POLL_INTERVAL_MS);
}

async function onPaid(sock, entry, transactionId) {
  const db = getDatabase();
  const user = db.getUser(entry.sender) || {};
  user.jadibotPendingTx = null;
  db.setUser(entry.sender, user);
  db.save();

  let grantResult;
  try {
    grantResult = grantJadibotAccess(entry.sender, entry.plan.duration);
  } catch (e) {
    logger.error("JadibotPurchase", `Nakaam grant Access: ${e.message}`);
    try {
      await sock.sendMessage(entry.chat, {
        text:
          `⚠️ Payment received lekin nakaam enabling Access automatic (${e.message}).\n` +
          `Owner se rabta karein ke sath menyertakan ID Transaction: ${transactionId}`,
      });
    } catch { }
    return;
  }

  const expiryText = grantResult.isLifetime
    ? "Permanent (selamanya)"
    : new Date(grantResult.expiresAt).toLocaleString("id-ID");

  try {
    await sock.sendMessage(entry.chat, {
      text:
        `✅ *Payment received!*\n\n` +
        `> Package: *${entry.plan.label}* (${formatDurationLabel(entry.plan.duration)})\n` +
        `> Access jadibot on pahunch gaya: *${expiryText}*\n\n` +
        `Abhi aap sakta hai type karein \`.jadibot\` ke liye enabling bot mein number aap.`,
    });
  } catch { }
}

/**
 * Continue karein polling tamam Transaction jadibot jo abhi bhi pending waqt bot
 * aakhri Dead. bug fix: pehle wala polling sirf Alive mein Memory
 * (activePolls), toh waise bot restart Transaction jo Saved mein
 * jadibotPendingTx maujood nahi hai jo continue kar raha hai check karein statusnya — user jo Pay karein
 * ke baad restart nahi ho sakta Access automatic aur zaroori mein-.jadibotplan grant
 * manual. Dipanggil bohot waqt bot main konek (connection === "open").
 * @param {object} sock
 */
function resumePendingPurchases(sock) {
  const db = getDatabase();
  const users = db.getAllUsers();
  let resumed = 0;

  for (const [num, user] of Object.entries(users)) {
    const pending = user?.jadibotPendingTx;
    if (!pending?.transactionId) continue;

    const sender = `${num}@s.whatsapp.net`;

    // Ho chuka zaroor Expired pehle bot sempat ON dobara -> clean karein sirf,
    // nahi zaroorat hai Notification (nahi maujood hai gunanya, ye naya startup).
    if (Date.now() - (pending.createdAt || 0) > MAX_POLL_MS) {
      db.setUser(sender, { ...user, jadibotPendingTx: null });
      db.save();
      continue;
    }

    const plan = findJadibotPlan(pending.planCode);
    if (!plan) {
      logger.warn(
        "JadibotPurchase",
        `Package "${pending.planCode}" ke liye Transaction tertunda ${pending.transactionId} ho chuka nahi maujood hai, Transaction cleaned`,
      );
      db.setUser(sender, { ...user, jadibotPendingTx: null });
      db.save();
      continue;
    }

    activePolls.set(pending.transactionId, {
      sender,
      chat: pending.chat || sender,
      plan,
      startedAt: pending.createdAt,
    });
    pollDeposit(sock, pending.transactionId);
    resumed++;
  }

  if (resumed > 0) {
    logger.info(
      "JadibotPurchase",
      `Continue kar raha hai polling ${resumed} Transaction jadibot jo abhi bhi pending`,
    );
  }
}

async function notifyExpired(sock, entry) {
  try {
    await sock.sendMessage(entry.chat, {
      text:
        `⌛ QRIS ke liye Package *${entry.plan.label}* ho chuka Expired aur abhi nahi paid.\n\n` +
        `Type karein dobara command Purchase agar abhi bhi chahte hain aage barhein.`,
    });
  } catch { }
}

Object.defineProperty(__hmExports, "getPlans", { enumerable: true, get: () => getPlans });
Object.defineProperty(__hmExports, "findPlan", { enumerable: true, get: () => findPlan });
Object.defineProperty(__hmExports, "startPurchase", { enumerable: true, get: () => startPurchase });
Object.defineProperty(__hmExports, "cancelPurchase", { enumerable: true, get: () => cancelPurchase });
Object.defineProperty(__hmExports, "getPendingPurchase", { enumerable: true, get: () => getPendingPurchase });
Object.defineProperty(__hmExports, "resumePendingPurchases", { enumerable: true, get: () => resumePendingPurchases });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
