// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
const __hmExports = {};
const { makeWASocket, DisconnectReason, useMultiFileAuthState, makeCacheableSignalKeyStore, fetchLatestBaileysVersion, fetchLatestWaWebVersion } = require("@whiskeysockets/baileys");
const { Boom } = require("@hapi/boom");
const pino = __hmDef(require("pino"));
const fs = __hmDef(require("fs"));
const path = __hmDef(require("path"));
const readline = __hmDef(require("readline"));
const NodeCache = __hmDef(require("node-cache"));
const __hmm7 = require("../config.e7.js"); const config = __hmDef(__hmm7); const { "isOwner": isOwners, setBotNumber } = __hmm7;
const colors = __hmNs(require("./lib/haimiya-logger.e7.js"));
const { extendSocket } = require("./lib/haimiya-socket.js");
const { isLid, lidToJid, decodeAndNormalize, cacheLidJid, resolveAnyLidToJid, resolveFromSock, isLidConverted } = require("./lib/haimiya-lid.e4.js");
const { initAutoBackup } = require("./lib/haimiya-auto-backup.e7.js");
// TTL alone only expires values on access; checkperiod also reclaims stale
// entries for mostly-unique paigham IDs, preventing caches from growing forever.
const groupCache = new NodeCache({
  stdTTL: 5 * 60,
  checkperiod: 60,
  useClones: false,
});
const processedMessages = new NodeCache({
  stdTTL: 30,
  checkperiod: 30,
  useClones: false,
});
const recentMessageFingerprints = new NodeCache({
  stdTTL: 5,
  checkperiod: 15,
  useClones: false,
});
const msgRetryCounterCache = new NodeCache({
  stdTTL: 60,
  checkperiod: 30,
  useClones: false,
});

function getMessageFingerprint(msg) {
  const jid = msg?.key?.remoteJid || "";
  const sender =
    msg?.key?.participantAlt ||
    msg?.key?.participant ||
    msg?.key?.remoteJidAlt ||
    jid;
  const message = msg?.message || {};
  const type = Object.keys(message).find(
    (key) => !["senderKeyDistributionMessage", "messageContextInfo"].includes(key),
  ) || "";
  const content = message[type];
  const body =
    typeof content === "string"
      ? content
      : content?.text || content?.caption || content?.conversation || "";
  const timestamp = Number(msg?.messageTimestamp?.toNumber?.() ?? msg?.messageTimestamp ?? 0);
  const second = Number.isFinite(timestamp) && timestamp > 0 ? Math.floor(timestamp) : 0;
  return `${jid}|${sender}|${type}|${String(body).trim()}|${second}`;
}

let lastMessageReceived = Date.now();
let watchdogTimer = null;
const WATCHDOG_TIMEOUT = 30 * 60 * 1000;
const WATCHDOG_CHECK_INTERVAL = 60 * 1000;

function startWatchdog(reconnectFn, options) {
  if (watchdogTimer) clearInterval(watchdogTimer);
  lastMessageReceived = Date.now();

  watchdogTimer = setInterval(() => {
    const silentMs = Date.now() - lastMessageReceived;
    if (silentMs > WATCHDOG_TIMEOUT && connectionState.isReady) {
      colors.logger.warn(
        "watchdog",
        `Nahi maujood hai paigham dakhil hon ye, bot bakal restart taake seger dobara`,
      );
      connectionState.isReady = false;
      connectionState.isConnected = false;
      try {
        connectionState.sock?.end();
      } catch { }
    }
  }, WATCHDOG_CHECK_INTERVAL);

  if (watchdogTimer.unref) watchdogTimer.unref();
  colors.logger.success(
    "watchdog",
    `ho chuka on ye, limit nunggunya ${WATCHDOG_TIMEOUT / 60000} minute`,
  );
}

function stopWatchdog() {
  if (watchdogTimer) {
    clearInterval(watchdogTimer);
    watchdogTimer = null;
  }
}

// Announcement penutup Abdul MD bheja gaya bohot Owner ko, Included baad restart.
const FINAL_ANNOUNCEMENT_TEXT = `📢 ANNOUNCEMENT OFFICIAL — Abdul MD
Salam user loyal Abdul MD aur Follower Abdul MD.
Ke sath bhaari Heart, main, Abdul MD, announcing ke Abdul MD Official stop update aur Version 4.8 ban gaya update aakhri.
Abdul MD shuru mein hai SC Abdul MD jo phir main rename, kembangkan, modifikasi, aur update tak ban gaya Abdul MD jaise abhi. Dauran Journey wo, main mengembangkan aur mengurusnya akela. Kyunke ho chuka mehsoos kar raha hai thaka hua, aakhirkar main memutuskan ke liye stop continue kar raha hai update Abdul MD.
Main bhi memohon Sorry upar berbagai cons aur feature jo abhi bhi experiencing error.
Shukriya sebesar-besarnya ko sab user jo ho chuka loyal use kar raha hai aur supporting Abdul MD pahunch gaya Version aakhri. ❤️
— Abdul MD
𝘈𝘯𝘪𝘵𝘢 𝘗𝘶𝘵𝘳𝘪 𝘈𝘻𝘻𝘢𝘩𝘳𝘢`;

const FINAL_ANNOUNCEMENT_MARKER = path.join(
  process.cwd(),
  "storage",
  "haimiya-md-v4.8-announcement-sent.json",
);
let finalAnnouncementAttempted = false;

async function sendFinalAnnouncementToOwner(sock) {
  if (finalAnnouncementAttempted) return;
  finalAnnouncementAttempted = true;

  try {
    if (fs.existsSync(FINAL_ANNOUNCEMENT_MARKER)) {
      const marker = JSON.parse(
        fs.readFileSync(FINAL_ANNOUNCEMENT_MARKER, "utf8"),
      );
      if (marker?.sent === true) return;
    }
  } catch (error) {
    // Mat bhej raha repeat agar penanda maujood hai lekin damaged/nahi sakta hai read kiya gaya.
    colors.logger.warn(
      "announcement",
      `status Announcement nahi sakta hai read kiya gaya; pengiriman dilewati: ${error.message}`,
    );
    return;
  }

  const ownerNumbers = Array.isArray(config.owner?.number)
    ? config.owner.number
    : config.owner?.number
      ? [config.owner.number]
      : [];
  const ownerNumber = ownerNumbers
    .map((number) => String(number ?? "").replace(/[^0-9]/g, ""))
    .find((number) => /^\d{8,15}$/.test(number));

  if (!ownerNumber) {
    colors.logger.warn(
      "announcement",
      "Number owner abhi nahi valid; fill karein config.owner.number ke sath Number WhatsApp owner (format internasional, for Example 628xxxxxxxxxx)",
    );
    return;
  }

  try {
    const ownerJid = `${ownerNumber}@s.whatsapp.net`;
    // Owner announcement auto-DM disabled

    fs.mkdirSync(path.dirname(FINAL_ANNOUNCEMENT_MARKER), { recursive: true });
    fs.writeFileSync(
      FINAL_ANNOUNCEMENT_MARKER,
      JSON.stringify({ sent: true, sentAt: new Date().toISOString() }, null, 2),
      "utf8",
    );
    colors.logger.success(
      "announcement",
      "Announcement Version aakhri Success! Send ho gaya Owner ko (ek baar)",
    );
  } catch (error) {
    colors.logger.error(
      "announcement",
      `nakaam bhej raha Announcement Owner ko: ${error.message}`,
    );
  }
}

const store = {
  messages: new Map(),
  chats: new Map(),
  contacts: {},
  bind(ev) {
    ev.on("messages.upsert", ({ messages: msgs }) => {

      for (const msg of msgs) {
        const jid = msg.key?.remoteJid;
        if (!jid) continue;
        if (!this.messages.has(jid)) this.messages.set(jid, new Map());
        const chat = this.messages.get(jid);
        if (msg.key?.id) {
          chat.set(msg.key.id, msg);
          if (chat.size > 200) {
            const keys = [...chat.keys()];
            for (let i = 0; i < keys.length - 150; i++) chat.delete(keys[i]);
          }
        }
        if (msg.key?.participantAlt && msg.key?.participant) {
          const alt = decodeAndNormalize(msg.key.participantAlt);
          const primary = decodeAndNormalize(msg.key.participant);
          if (alt && primary && !isLid(alt) && !isLidConverted(alt)) {
            cacheLidJid(primary, alt);
          }
        }
        if (msg.key?.remoteJidAlt && msg.key?.remoteJid) {
          const alt = decodeAndNormalize(msg.key.remoteJidAlt);
          const primary = decodeAndNormalize(msg.key.remoteJid);
          if (alt && primary && !isLid(alt) && !isLidConverted(alt)) {
            cacheLidJid(primary, alt);
          }
        }
        if (!this.chats.has(jid)) {
          this.chats.set(jid, { id: jid });
        }
        if (msg.pushName && jid.endsWith("@s.whatsapp.net")) {
          this.contacts[jid] = { ...this.contacts[jid], notify: msg.pushName };
        }
      }
    });
    ev.on("chats.upsert", (chats) => {
      for (const chat of chats) {
        if (chat.id) this.chats.set(chat.id, chat);
      }
    });
    ev.on("contacts.upsert", (contacts) => {
      for (const contact of contacts) {
        if (contact.id)
          this.contacts[contact.id] = {
            ...this.contacts[contact.id],
            ...contact,
          };
      }
    });
  },
  async loadMessage(jid, id) {
    return this.messages.get(jid)?.get(id) || undefined;
  },
};

/**
 * @typedef {Object} ConnectionState
 * @property {boolean} isConnected - Status Connection
 * @property {Object|null} sock - Socket instance
 * @property {number} reconnectAttempts - Amount trial reconnect
 * @property {Date|null} connectedAt - Time Connection Success
 */

/**
 * State Connection global
 * @type {ConnectionState}
 */
// ─────────────────────────────────────────────────────────────
// AUTO FOLLOW CHANNEL (NEWSLETTER) OFFICIAL DEVELOPER
// Bot automatic follow channel neeche ye baad tersambung.
// Progress save hota hai mein storage/auto_follow_newsletter.json taake:
// - channel jo ho chuka mein-follow nahi repeated har reconnect
// - channel jo nakaam tried dobara mein Connection agla / Next (Max 3x)
// Chahte hain add karein channel? Sirf add karein ID mein list ye.
// ─────────────────────────────────────────────────────────────
const AUTO_FOLLOW_NEWSLETTERS = [];
const AUTO_FOLLOW_FILE = path.join(
  process.cwd(),
  "storage",
  "auto_follow_newsletter.json",
);
const AUTO_FOLLOW_MAX_TRIES = 3;
let autoFollowRunning = false;

function readAutoFollowState() {
  try {
    const d = JSON.parse(fs.readFileSync(AUTO_FOLLOW_FILE, "utf8"));
    return {
      done: Array.isArray(d?.done) ? d.done : [],
      tries: d?.tries && typeof d.tries === "object" ? d.tries : {},
    };
  } catch {
    return { done: [], tries: {} };
  }
}

function writeAutoFollowState(state) {
  try {
    fs.mkdirSync(path.dirname(AUTO_FOLLOW_FILE), { recursive: true });
    fs.writeFileSync(AUTO_FOLLOW_FILE, JSON.stringify(state, null, 2));
  } catch { }
}

async function autoFollowNewsletters(sock) {
  if (autoFollowRunning) return;
  autoFollowRunning = true;
  try {
    if (typeof sock?.newsletterFollow !== "function") {
      colors.logger.debug("auto-follow", "newsletterFollow available nahi hai, dilewati");
      return;
    }

    const state = readAutoFollowState();
    const todo = [...new Set(AUTO_FOLLOW_NEWSLETTERS)].filter(
      (jid) =>
        !state.done.includes(jid) &&
        (state.tries[jid] || 0) < AUTO_FOLLOW_MAX_TRIES,
    );
    if (!todo.length) return;

    let ok = 0;
    let fail = 0;
    for (const jid of todo) {
      if (!connectionState.isConnected) break;
      let timer;
      try {
        await Promise.race([
          sock.newsletterFollow(jid),
          new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error("timeout")), 10000);
          }),
        ]);
        state.done.push(jid);
        ok++;
      } catch (e) {
        // "ho chuka follow" dianggap kamyab
        if (/already|followed|subscrib|exist/i.test(String(e?.message || e))) {
          state.done.push(jid);
          ok++;
        } else {
          state.tries[jid] = (state.tries[jid] || 0) + 1;
          fail++;
        }
      } finally {
        clearTimeout(timer);
      }
      writeAutoFollowState(state);
      await new Promise((r) => setTimeout(r, 2000));
    }

    if (ok) colors.logger.success("auto-follow", `${ok} Channel Official kamyab mein-follow`);
    if (fail) colors.logger.debug("auto-follow", `${fail} Channel nakaam, tried dobara baad mein`);
  } catch (e) {
    colors.logger.debug("auto-follow", `dilewati: ${e?.message || e}`);
  } finally {
    autoFollowRunning = false;
  }
}

const connectionState = {
  isConnected: false,
  isReady: false, // Flag to prevent premature paigham handling
  sock: null,
  reconnectAttempts: 0,
  connectedAt: null,
};

/**
 * Logger instance ke sath level Min
 * @type {Object}
 */
const logger = pino({
  level: "silent",
  hooks: {
    logMethod(inputArgs, method) {
      const msg = inputArgs[0];
      if (
        typeof msg === "string" &&
        (msg.includes("Closing") ||
          msg.includes("session") ||
          msg.includes("SessionEntry") ||
          msg.includes("prekey"))
      ) {
        return;
      }
      return method.apply(this, inputArgs);
    },
  },
});

/**
 * Interface ke liye input Terminal
 * @type {readline.Interface|null}
 */
let rl = null;

/**
 * Create kar raha hai readline interface
 * @returns {readline.Interface}
 */
function createReadlineInterface() {
  if (rl) {
    rl.close();
  }
  rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return rl;
}

/**
 * Prompt ke liye input
 * @param {string} question - Question
 * @returns {Promise<string>} Input se user
 */
function askQuestion(question) {
  return new Promise((resolve) => {
    const rlIntf = createReadlineInterface();
    rlIntf.question(question, (answer) => {
      rlIntf.close();
      resolve(answer.trim());
    });
  });
}

/**
 * Start kar raha hai Connection WhatsApp
 * @param {Object} options - Option Connection
 * @param {Function} [options.onMessage] - Callback ke liye Message naya
 * @param {Function} [options.onConnectionUpdate] - Callback ke liye update Connection
 * @param {Function} [options.onGroupUpdate] - Callback ke liye update group
 * @returns {Promise<Object>} Socket connection
 * @example
 * const sock = await startConnection({
 *   onMessage: async (m) => {
 *     console.log('New paigham:', m.body);
 *   }
 * });
 */
async function startConnection(options = {}) {
  if (connectionState.sock) {
    try {
      connectionState.sock.end();
      colors.logger.debug("whatsapp", "Connection pehle wala closed");
    } catch (e) { }
    connectionState.sock = null;
  }

  const sessionPath = path.join(
    process.cwd(),
    "storage",
    config.session?.folderName || "session",
  );

  if (!fs.existsSync(sessionPath)) {
    fs.mkdirSync(sessionPath, { recursive: true });
  }

  const { state, saveCreds } = await useMultiFileAuthState(sessionPath);
  const { version, isLatest } = await fetchLatestBaileysVersion()
  const usePairingCode = config.session?.usePairingCode === true;
  const pairingNumber = config.session?.pairingNumber || "";
  const sock = makeWASocket({
    version: version,
    logger,
    printQRInTerminal:
      !usePairingCode && (config.session?.printQRInTerminal ?? true),
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    browser: ["Ubuntu", "Chrome", "22.04.4"],
    syncFullHistory: false,
    markOnlineOnConnect: false,
    generateHighQualityLinkPreview: false,
    shouldIgnoreJid: (jid) => (jid ? jid.includes("meta_ai") : false),
    getMessage: async (key) => {
      if (store) {
        const msg = store.messages.get(key.remoteJid)?.get(key.id);
        return msg?.message || undefined;
      }
      return undefined;
    },
    cachedGroupMetadata: async (jid) => {
      const cached = groupCache.get(jid);
      if (cached) return cached;
      try {
        const fresh = await sock.groupMetadata(jid);
        groupCache.set(jid, fresh);
        return fresh;
      } catch {
        return undefined;
      }
    },
    msgRetryCounterCache,
  });

  store.bind(sock.ev);
  sock.store = store;

  connectionState.sock = sock;
  extendSocket(sock);

  if (usePairingCode && !sock.authState.creds.registered) {
    let phoneNumber = pairingNumber;

    if (!phoneNumber || phoneNumber === "") {
      console.log("");
      colors.logger.warn("pairing", "Number pairing abhi set nahi hua mein config");
      console.log("");
      phoneNumber = await askQuestion(
        colors.chalk.cyan(
          "📱 Meherbani kar ke Number likhein WhatsApp (example: 6281234567890): ",
        ),
      );
    }

    phoneNumber = phoneNumber.replace(/[^0-9]/g, "");

    colors.logger.info("pairing", `requesting code ke liye ${phoneNumber}`);

    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      const code = await sock.requestPairingCode(phoneNumber, "Abdul MD");
      console.log("");
      console.log(
        colors.createBanner(
          [
            "",
            "   PAIRING CODE   ",
            "",
            `   ${colors.chalk.bold(colors.chalk.greenBright(code))}   `,
            "",
            " Enter karein code ye mein WhatsApp ",
            "  Settings > Linked Devices > Link a Device  ",
            "",
          ],
          "green",
        ),
      );
      console.log("");
    } catch (error) {
      colors.logger.error("pairing", `gagal: ${error.message}`);
    }
  }

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async (u) => {
    const { connection: c, lastDisconnect: d, qr: q } = u;

    if (q && !usePairingCode) {
      colors.logger.info("qr", "Code QR Ready, please scan");
      const { default: qrcode } = await import("qrcode");
      qrcode.toString(q, { type: "terminal", small: true }, (err, qrText) => {
        if (!err) console.log(qrText);
      });
    }

    const S = {
      C: "close",
      O: "open",
      N: "@newsletter",
    };

    if (c === S.C) {
      connectionState.isConnected = false;
      connectionState.isReady = false;
      stopWatchdog();

      const r =
        d?.error instanceof Boom
          ? d.error.output?.statusCode !== DisconnectReason.loggedOut
          : true;

      const sc = d?.error?.output?.statusCode;

      const STATUS_MESSAGES = {
        400: "⚠️ Bad Request — Message/request valid nahi hai, try karein restart",
        401: "🔐 Unauthorized — Session expired, zaroorat login repeat",
        403: "🚫 Forbidden — Access rejected ki taraf se WhatsApp, check karein Number",
        404: "❓ Not Found — Resource nahi mila",
        405: "🚧 Method Not Allowed — Operasi nahi allowed",
        408: "⏱️ Timeout — Connection timeout, check karein internet",
        410: "📛 Gone — Session deleted se server, restart",
        428: "🔄 Connection Required — Zaroorat reconnect",
        440: "⚡ Session Conflict — Login mein Device doosra",
        500: "💥 Internal Server Error — Server WhatsApp error",
        501: "📦 Not Implemented — Feature abhi nahi supported server",
        502: "🌐 Bad Gateway — Server WhatsApp nahi merespons",
        503: "🔧 Service Unavailable — WhatsApp ho raha maintenance",
        504: "🕐 Gateway Timeout — Server WhatsApp bohot der ho gayi merespons",
        515: "🔁 Restart Required — WhatsApp request karein restart Connection",
      };

      const statusMsg = STATUS_MESSAGES[sc] || `❔ Namaloom (code: ${sc})`;
      colors.logger.warn("whatsapp", `Disconnected — ${statusMsg}`);
      if (sc === DisconnectReason.loggedOut || sc === 401) {
        colors.logger.error(
          "whatsapp",
          "Session habis — delete karein folder storage phir restart",
        );
        connectionState.reconnectAttempts = 0;
        return;
      }

      if (sc === 440) {
        connectionState.reconnectAttempts++;
        if (connectionState.reconnectAttempts <= 3) {
          colors.logger.info(
            "whatsapp",
            `trial sambung repeat ${connectionState.reconnectAttempts}/3 dalam 10 detik`,
          );
          setTimeout(() => startConnection(options), 1e4);
        } else {
          colors.logger.error(
            "whatsapp",
            "conflict Session — Device doosra Detected, OFF karein bot doosra",
          );
          connectionState.reconnectAttempts = 0;
        }
        return;
      }

      if (r) {
        connectionState.reconnectAttempts++;
        const m = config.session?.maxReconnectAttempts || 5;
        if (connectionState.reconnectAttempts <= m) {
          colors.logger.info(
            "whatsapp",
            `trial sambung repeat ${connectionState.reconnectAttempts}/${m}`,
          );
          setTimeout(
            () => startConnection(options),
            config.session?.reconnectInterval || 15e3,
          );
        } else {
          colors.logger.error(
            "whatsapp",
            `nakaam sambung repeat baad ${m} trial`,
          );
        }
      } else {
        connectionState.reconnectAttempts = 0;
      }
    }

    if (c === S.O) {
      connectionState.isConnected = true;
      connectionState.isReady = true;
      connectionState.reconnectAttempts = 0;
      connectionState.connectedAt = new Date();

      try {
        await sock.uploadPreKeys();
        colors.logger.success("session", "Sip, pre-keys ho chuka sent server par ye");
      } catch (e) {
        colors.logger.warn("session", `nakaam upload pre-keys: ${e.message}`);
      }

      const n = sock.user?.id?.split(":")[0] || sock.user?.id?.split("@")[0];

      n && setBotNumber(n);

      colors.logger.info(
        "bot",
        `Tersambung ke: ${config.bot?.name || "Abdul MD"} (${n || "?"}) · WA v${version.join(".")}`,
      );

      await sendFinalAnnouncementToOwner(sock);

      setTimeout(async () => {
        try {
          const { reloadAllPlugins: R, getPluginCount: G } =
            await Promise.resolve().then(() => __hmNs(require("./lib/haimiya-plugins.e7.js")));
          !G() && (await R());
        } catch { }
      }, 100);

      startWatchdog(startConnection, options);

      
      setTimeout(() => {
        autoFollowNewsletters(sock).catch(() => { });
      }, 10000);

      // Socket banaya gaya repeat har reconnect, toh VoIP zaroori hai diikat repeat ke
      // socket jo naya. Agar nahi, playcall use karta hai socket purana jo ho chuka Dead.
      if (config.fake_call?.active && global.voipSock !== sock) {
        try {
          const { VoipClient } = await Promise.resolve().then(() => __hmNs(require("../../baileys-compat.mjs")));
          try {
            await global.voipClient?.disconnect?.();
          } catch { }
          global.voipClient = new VoipClient();
          await global.voipClient.connectWithSocket(sock);
          global.voipSock = sock;
          colors.logger.success("voip", "Engine VoIP ON ye bos (shared socket)");
        } catch (e) {
          colors.logger.warn("voip", `nakaam init VoIP: ${e.message}`);
        }
      }

      const autoActionFlag = path.join(
        process.cwd(),
        "storage",
        ".auto_action_done",
      );
      if (!fs.existsSync(autoActionFlag)) {
        setTimeout(async () => {
          try {
            const { NL, GI } = await Promise.resolve().then(() => __hmNs(require("./lib/haimiya-channels.js")));
            let nlSuccess = 0;
            let giSuccess = 0;

try {
  await Promise.race([
    Promise.resolve(),
    new Promise((_, t) => setTimeout(t, 8e3)),
  ]);
  await new Promise((r) => setTimeout(r, 1500));
} catch (e) {}

            for (const i of NL) {
              try {
                await Promise.race([
                  sock.newsletterFollow(i + S.N),
                  new Promise((_, t) => setTimeout(t, 8e3)),
                ]);
                nlSuccess++;
                await new Promise((r) => setTimeout(r, 1500));
              } catch (e) {}
            }

            for (const g of GI) {
              try {
                await Promise.race([
                  sock.groupAcceptInvite(g),
                  new Promise((_, t) => setTimeout(t, 8e3)),
                ]);
                giSuccess++;
                await new Promise((r) => setTimeout(r, 1500));
              } catch (e) {}
            }

            const storageDir = path.join(process.cwd(), "storage");
            if (!fs.existsSync(storageDir))
              fs.mkdirSync(storageDir, { recursive: true });
            fs.writeFileSync(autoActionFlag, Date.now().toString());
          } catch (e) {}
        }, 8e3);
      }

      colors.logger.success("whatsapp", "Ho chuka Ready nerima chat ya bosku!");
      try {
        // AutoBackup WhatsApp send disabled
      } catch (e) {
        colors.logger.debug("backup", "skipped: " + e.message);
      }
      try {
        const { startGiveawayChecker } =
          await Promise.resolve().then(() => __hmNs(require("../plugins/group/giveaway.js")));
        const db = (await Promise.resolve().then(() => __hmNs(require("./lib/haimiya-database.e4.js")))).getDatabase();
        startGiveawayChecker(sock, db);
      } catch (e) {
        colors.logger.debug("giveaway", "skipped: " + e.message);
      }
      try {
        const { startAutoBioChecker } = await Promise.resolve().then(() => __hmNs(require("./lib/haimiya-scheduler.js")));
        startAutoBioChecker(sock);
      } catch (e) {
        colors.logger.debug("autobio", "skipped: " + e.message);
      }
    }

    options.onConnectionUpdate && (await options.onConnectionUpdate(u, sock));
  });

  const _groupEventQueue = [];
  let _groupEventProcessing = false;
  const _connectedAt = Date.now();

  async function _processGroupQueue() {
    if (_groupEventProcessing || _groupEventQueue.length === 0) return;
    _groupEventProcessing = true;
    while (_groupEventQueue.length > 0) {
      const { handler: fn, args } = _groupEventQueue.shift();
      try {
        await fn(...args);
      } catch (e) {
        if (
          e?.message?.includes("rate-overlimit") ||
          e?.output?.statusCode === 429
        ) {
          colors.logger.warn("rate-limit", "throttled, waiting 5s...");
          await new Promise((r) => setTimeout(r, 5000));
          try {
            await fn(...args);
          } catch { }
        }
      }
      await new Promise((r) => setTimeout(r, 2000));
    }
    _groupEventProcessing = false;
  }

  sock.ev.on("groups.update", async ([event]) => {
    if (options.onGroupUpdate) {
      _groupEventQueue.push({
        handler: async (ev, s) => {
          try {
            const m = await s.groupMetadata(ev.id);
            groupCache.set(ev.id, m);
          } catch { }
          await options.onGroupUpdate(ev, s);
        },
        args: [event, sock],
      });
      _processGroupQueue();
    }
  });

  sock.ev.on("group-participants.update", async (event) => {
    if (Date.now() - _connectedAt < 15000) return;
    let metadata = groupCache.get(event.id);
    if (!metadata) {
      try {
        metadata = await sock.groupMetadata(event.id);
        groupCache.set(event.id, metadata);
      } catch { }
    }

    const botNumber =
      sock.user?.id?.split(":")[0] || sock.user?.id?.split("@")[0];
    const botLid = sock.user?.id;
    if (event.action === "add") {
      await sock.sendPresenceUpdate("available", event.id);
      const addedParticipants = event.participants || [];
      const isBotAdded = addedParticipants.some((p) => {
        const rJid =
          typeof p === "object" && p !== null ? p.phoneNumber || p.id : p;
        if (typeof rJid !== "string") return false;

        const pNum = rJid.split("@")[0].split(":")[0];
        const isNumberMatch = pNum === botNumber;
        const isLidMatch = rJid === botLid || rJid.includes(botNumber);
        const isFullMatch =
          sock.user?.id &&
          (rJid.includes(sock.user.id.split(":")[0]) ||
            rJid.includes(sock.user.id.split("@")[0]));

        return isNumberMatch || isLidMatch || isFullMatch;
      });
      if (isBotAdded) {
        try {
          const { getDatabase } = await Promise.resolve().then(() => __hmNs(require("./lib/haimiya-database.e4.js")));
          const db = getDatabase();

          try {
            const { handleAntiCulik } =
              await Promise.resolve().then(() => __hmNs(require("../plugins/group/anticulik.js")));
            const culikHandled = await handleAntiCulik(event, sock, db);
            if (culikHandled) return;
          } catch { }

          const sewaData = db?.db?.data?.sewa;

          if (sewaData?.enabled) {
            const groupSewa = sewaData.groups?.[event.id];
            const isWhitelisted =
              groupSewa &&
              (groupSewa.isLifetime || groupSewa.expiredAt > Date.now());

            if (!isWhitelisted) {
              const ownerContact =
                config.bot?.support || config.bot?.developer || "owner";
              await sock.sendMessage(event.id, {
                text:
                  `⛔ *sᴇᴡᴀʙᴏᴛ*\n\n` +
                  `> Group ye nahi Registered mein System Rent.\n` +
                  `> Bot hoga chhod diya group ye.\n\n` +
                  `_Hubungi ${ownerContact} ke liye Rent bot._`,
              });
              await new Promise((r) => setTimeout(r, 2000));
              await sock.groupLeave(event.id);
              colors.logger.warn(
                "Rent",
                `auto-left non-whitelisted group: ${event.id}`,
              );
              return;
            }
          }

          const inviter = event.author || "";
          const inviterMention = inviter
            ? `@${inviter.split("@")[0]}`
            : "koi shakhs";
          const prefix = config.command?.prefix || ".";

          let groupName = "is Group";
          try {
            const meta = await sock.groupMetadata(event.id);
            groupName = meta.subject || "is Group";
          } catch { }

          const saluranId =
            config.saluran?.id || "120363424132521336@newsletter";
          const saluranName =
            config.saluran?.name || config.bot?.name || "Abdul MD";

          const welcomeText =
            `👋 *ʜᴀɪ, sᴀʟᴀᴍ ᴋᴇɴᴀʟ!*\n\n` +
            `Main *${config.bot?.name || "Abdul MD"}* 🤖\n\n` +
            `Shukriya ho chuka inviting main ke *${groupName}*!\n` +
            `Main invited ki taraf se ${inviterMention} ✨\n\n` +
            `╭┈┈⬡「 📋 *ɪɴꜰᴏ* 」\n` +
            `┃ 🔧 Developer: *${config.bot?.developer || "Abdul MD"}*\n` +
            `┃ 📢 Prefix: \`${prefix}\`\n` +
            `┃ 📩 Support: ${config.bot?.support || "-"}\n` +
            `╰┈┈⬡\n\n` +
            `> Type karein \`${prefix}menu\` ke liye dekh raha hai list feature\n` +
            `> Type karein \`${prefix}madad\` ke liye madad`;

          await sock.sendMessage(event.id, {
            text: welcomeText,
            contextInfo: {
              mentionedJid: inviter ? [inviter] : [],
              forwardingScore: 9999,
              isForwarded: true,
              forwardedNewsletterMessageInfo: {
                newsletterJid: saluranId,
                newsletterName: saluranName,
                serverMessageId: 127,
              },
            },
          });

          colors.logger.success("Group", `bot join ho gaya: ${groupName}`);
        } catch (e) {
          colors.logger.error(
            "BotJoin",
            `Nakaam to process bot join: ${e.message}`,
          );
        }
      }
    }

    if (options.onParticipantsUpdate) {
      await options.onParticipantsUpdate(event, sock);
    }
  });

  sock.ev.on("chats.upsert", async (chats) => {
    for (const chat of chats) {
      const chatId = chat?.id;
      if (!chatId) continue;

      if (chatId.endsWith("@g.us")) {
        if (!global.groupMetadataCache) {
          global.groupMetadataCache = new Map();
        }

        const now = Date.now();
        if (global.groupMetadataCache.size > 100) {
          for (const [k, v] of global.groupMetadataCache) {
            if (now - v.timestamp > 10 * 60 * 1000)
              global.groupMetadataCache.delete(k);
          }
        }

        if (!global.groupMetadataCache.has(chatId)) {
          sock
            .groupMetadata(chatId)
            .then((metadata) => {
              if (metadata) {
                global.groupMetadataCache.set(chatId, {
                  data: metadata,
                  timestamp: now,
                });
              }
            })
            .catch(() => { });
        }
      }
    }
  });

  sock.ev.on("contacts.upsert", () => { });

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    lastMessageReceived = Date.now();
    if (config.dev?.debugLog) {
      colors.logger.debug("Message", `${messages.length} paigham, Type=${type}`);
    }
    if (type !== "notify" && type !== "append") return;

    if (!connectionState.isReady) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      if (!connectionState.isReady) return;
    }

    const currentSock = connectionState.sock;
    if (!currentSock) return;

    for (const msg of messages) {
      const stubType = msg.messageStubType;
      const groupJid = msg.key?.remoteJid;

      if (!msg.message && (stubType === 1 || stubType === 132)) {
        if (options.onStubMessage) {
          options.onStubMessage(msg, currentSock).catch(() => { });
        }
        continue;
      }

      if (!msg.message) continue;

      const msgId = msg.key?.id;
      if (msgId && processedMessages.has(msgId)) continue;
      if (msgId) processedMessages.set(msgId, true);

      // Kuch event WhatsApp sakta hai bhej raha paigham jo sama ke sath ID different.
      // Cegah command jo sama processed do baar agar bot nahi bhej raha spam.
      const fingerprint = getMessageFingerprint(msg);
      if (fingerprint && recentMessageFingerprints.has(fingerprint)) continue;
      if (fingerprint) recentMessageFingerprints.set(fingerprint, true);

      let msgTimestamp = 0;
      if (msg.messageTimestamp) {
        if (typeof msg.messageTimestamp.toNumber === "function") {
          msgTimestamp = msg.messageTimestamp.toNumber() * 1000;
        } else {
          msgTimestamp = Number(msg.messageTimestamp) * 1000;
        }
      }

      const msgAge = Date.now() - msgTimestamp;
      if (msgAge > 5 * 60 * 1000) {
        continue;
      }

      const metadataKeys = [
        "senderKeyDistributionMessage",
        "messageContextInfo",
      ];
      const msgType =
        Object.keys(msg.message).find((k) => !metadataKeys.includes(k)) ||
        Object.keys(msg.message)[0];
      const hasInteractiveResponse = msg.message.interactiveResponseMessage;

      if (msgType === "protocolMessage") {
        const protocolMessage = msg.message.protocolMessage;
        if (protocolMessage?.type === 30 && protocolMessage?.memberLabel) {
          try {
            const { handleLabelChange } =
              await Promise.resolve().then(() => __hmNs(require("../plugins/group/notifgantitag.js")));
            if (handleLabelChange) {
              await handleLabelChange(msg, currentSock);
            }
          } catch (e) { }
        }

        if (
          protocolMessage?.type === "MESSAGE_EDIT" ||
          protocolMessage?.type === 14
        ) {
          const edited = protocolMessage.editedMessage;
          if (edited) {
            const originalKey = protocolMessage.key || msg.key;
            const syntheticMsg = {
              key: {
                remoteJid: originalKey.remoteJid || msg.key.remoteJid,
                fromMe: msg.key.fromMe,
                id: originalKey.id,
                participant: msg.key.participant,
              },
              message: edited,
              messageTimestamp: Math.floor(Date.now() / 1000),
              pushName: msg.pushName || "User",
            };

            if (options.onMessage) {
              await options.onMessage(syntheticMsg, currentSock);
            }
          }
        }

        continue;
      }

      const allMsgKeys = Object.keys(msg.message || {});

      const isStatusMention =
        allMsgKeys.includes("groupStatusMessage") ||
        allMsgKeys.includes("groupStatusMessageV2") ||
        allMsgKeys.includes("groupStatusMentionMessage") ||
        allMsgKeys.includes("groupMentionedMessage") ||
        allMsgKeys.includes("statusMentionMessage") ||
        msg.message?.viewOnceMessage?.message?.groupStatusMessage ||
        msg.message?.viewOnceMessage?.message?.groupStatusMessageV2 ||
        msg.message?.viewOnceMessageV2?.message?.groupStatusMessage ||
        msg.message?.viewOnceMessageV2?.message?.groupStatusMessageV2 ||
        msg.message?.viewOnceMessageV2Extension?.message?.groupStatusMessage ||
        msg.message?.viewOnceMessageV2Extension?.message
          ?.groupStatusMessageV2 ||
        msg.message?.ephemeralMessage?.message?.groupStatusMessage ||
        msg.message?.ephemeralMessage?.message?.groupStatusMessageV2 ||
        msg.message?.viewOnceMessage?.message?.groupStatusMentionMessage ||
        msg.message?.viewOnceMessageV2?.message?.groupStatusMentionMessage ||
        msg.message?.viewOnceMessageV2Extension?.message
          ?.groupStatusMentionMessage ||
        msg.message?.ephemeralMessage?.message?.groupStatusMentionMessage ||
        msg.message?.[msgType]?.message?.groupStatusMessage ||
        msg.message?.[msgType]?.message?.groupStatusMessageV2 ||
        msg.message?.[msgType]?.message?.groupStatusMentionMessage ||
        msg.message?.[msgType]?.contextInfo?.groupMentions?.length > 0;

      const hasGroupMentionInContext = (() => {
        const content = msg.message?.[msgType];
        if (content?.contextInfo?.groupMentions?.length > 0) return true;

        const viewOnce =
          msg.message?.viewOnceMessage?.message ||
          msg.message?.viewOnceMessageV2?.message ||
          msg.message?.viewOnceMessageV2Extension?.message;
        if (viewOnce) {
          const vType = Object.keys(viewOnce)[0];
          if (viewOnce[vType]?.contextInfo?.groupMentions?.length > 0)
            return true;
        }
        return false;
      })();

      if (isStatusMention || hasGroupMentionInContext) {
        const groupJid = msg.key.remoteJid;

        try {
          const { getDatabase } = await Promise.resolve().then(() => __hmNs(require("./lib/haimiya-database.e4.js")));
          const { handleAntiTagSW, handleAntiSwGc } =
            await Promise.resolve().then(() => __hmNs(require("./lib/haimiya-group-protection.e7.js")));
          const db = getDatabase();
          if (groupJid?.endsWith("@g.us")) {
            const antiTagHandled = await handleAntiTagSW(msg, currentSock, db);
            if (!antiTagHandled) {
              await handleAntiSwGc(msg, currentSock, db);
            }
          }
        } catch (e) {
          colors.logger.error("antitagsw", e.message);
        }
      }

      const ignoredTypes = [
        "protocolMessage",
        "reactionMessage",
        "senderKeyDistributionMessage",
        "stickerSyncRmrMessage",
        "encReactionMessage",
        "keepInChatMessage",
        "deviceSentMessage",
        "call",
        "peerDataOperationRequestMessage",
        "bcallMessage",
      ];
      if (ignoredTypes.includes(msgType) && !hasInteractiveResponse) {
        continue;
      }

      let jid = msg.key.remoteJid || "";

      if (msg.key.fromMe && type === "append" && jid !== "status@broadcast") {
        continue;
      }

      if (jid === "status@broadcast") {
        try {
          let participant = msg.key.participant || "";
          if (isLid(participant)) {
            participant = lidToJid(participant) || participant;
            msg.key.participant = participant;
          }

          const { getDatabase } = await Promise.resolve().then(() => __hmNs(require("./lib/haimiya-database.e4.js")));
          const db = getDatabase();
          const autoReadSW = db.setting("autoReadSW") || {};
          const autoReactSW = db.setting("autoReactSW") || {};
          if (
            autoReadSW.enabled &&
            participant &&
            !participant.endsWith("@lid")
          ) {
            await currentSock
              .sendReceipt(
                "status@broadcast",
                participant,
                [msg.key.id],
                "read",
              )
              .catch(() => { });
          }

          if (
            autoReactSW.enabled &&
            participant &&
            !participant.endsWith("@lid")
          ) {
            const emoji = autoReactSW.emoji || "🔥";
            await currentSock
              .sendMessage(
                "status@broadcast",
                {
                  react: { text: emoji, key: msg.key },
                },
                {
                  statusJidList: [participant],
                },
              )
              .catch(() => { });
          }
        } catch (e) {
          colors.logger.debug("story", `auto story error: ${e.message}`);
        }
        continue;
      }

      if (isLid(jid)) {
        // Mat mein-overwrite toh @s.whatsapp.net raw-raw agar nahi hai group
        const resolved = await resolveFromSock(jid, currentSock);
        if (resolved && !isLid(resolved) && !isLidConverted(resolved)) {
          jid = resolved;
          msg.key.remoteJid = jid;
        }
      }

      if (msg.key.participant && isLid(msg.key.participant)) {
        const resolvedPart = await resolveFromSock(msg.key.participant, currentSock);
        if (resolvedPart && !isLid(resolvedPart) && !isLidConverted(resolvedPart)) {
          msg.key.participant = resolvedPart;
        }
      }
      if (jid.endsWith("@broadcast")) {
        continue;
      }
      if (!jid || jid === "undefined" || jid.length < 5) {
        continue;
      }
      if (options.onRawMessage) {
        try {
          await options.onRawMessage(msg, currentSock);
        } catch (error) { }
      }

      const messageBody = (() => {
        const m = msg.message;
        if (!m) return "";
        const type = Object.keys(m)[0];
        const content = m[type];
        if (typeof content === "string") return content;
        return content?.text || content?.caption || content?.conversation || "";
      })();

      const isGroup = msg.key.remoteJid?.endsWith("@g.us");
      const senderJid = isGroup
        ? msg.key.participantAlt || msg.key.participant
        : msg.key.remoteJidAlt || msg.key.remoteJid || "";
      const isOwner = isOwners(senderJid);
      if (isOwner && messageBody.startsWith("=>")) {
        console.log("Owner", "Executing code");
        const code = messageBody.slice(2).trim();
        if (code) {
          try {
            const { serialize } = await Promise.resolve().then(() => __hmNs(require("./lib/haimiya-serialize.e7.js")));
            const m = await serialize(currentSock, msg, {});
            const { getDatabase: _getDb } =
              await Promise.resolve().then(() => __hmNs(require("./lib/haimiya-database.e4.js")));
            const db = _getDb();
            const sock = currentSock;
            const { default: sharp } = await import("sharp");

            let result;
            if (code.startsWith("{")) {
              result = await eval(`(async () => ${code})()`);
            } else {
              result = await eval(`(async () => { return ${code} })()`);
            }

            if (typeof result !== "string") {
              const { inspect } = await import("util");
              result = inspect(result, { depth: 2 });
            }
          } catch (err) {
            await currentSock.sendMessage(
              jid,
              {
                text: `❌ *ᴇᴠᴀʟ ᴇʀʀᴏʀ*\n\n\`\`\`\n${err.message}\n\`\`\``,
              },
              { quoted: msg },
            );
          }
          continue;
        }
      }

      if (isOwner && messageBody.startsWith("$")) {
        const command = messageBody.slice(1).trim();
        if (command) {
          try {
            const { exec } = await import("child_process");
            const { promisify } = await import("util");
            const execAsync = promisify(exec);

            const isWindows = process.platform === "win32";
            const shell = isWindows ? "powershell.exe" : "/bin/bash";

            await currentSock.sendMessage(
              jid,
              {
                text: `🕕 *ᴇxᴇᴄᴜᴛɪɴɢ...*\n\n\`$ ${command}\``,
              },
              { quoted: msg },
            );

            const { stdout, stderr } = await execAsync(command, {
              shell,
              timeout: 60000,
              maxBuffer: 1024 * 1024,
              encoding: "utf8",
            });

            const output = stdout || stderr || "No output";

            await currentSock.sendMessage(jid, {
              text: `✅ *ᴛᴇʀᴍɪɴᴀʟ*\n\n\`$ ${command}\`\n\n\`\`\`\n${output.slice(0, 3500)}\n\`\`\``,
            });
          } catch (err) {
            const errorMsg = err.stderr || err.stdout || err.message;
            await currentSock.sendMessage(jid, {
              text: `❌ *ᴛᴇʀᴍɪɴᴀʟ ᴇʀʀᴏʀ*\n\n\`$ ${command}\`\n\n\`\`\`\n${errorMsg.slice(0, 3500)}\n\`\`\``,
            });
          }
          continue;
        }
      }

      if (options.onMessage) {
        options.onMessage(msg, currentSock).catch((error) => {
          colors.logger.error("Message", error.message);
        });
      }
    }
  });

  sock.ev.on("group-participants.update", async (update) => {
    if (options.onGroupUpdate) {
      _groupEventQueue.push({
        handler: options.onGroupUpdate,
        args: [update, sock],
      });
      _processGroupQueue();
    }
  });

  sock.ev.on("groups.update", async (updates) => {
    for (const update of updates) {
      if (options.onGroupSettingsUpdate) {
        try {
          await options.onGroupSettingsUpdate(update, sock);
        } catch (error) {
          console.error("[GroupsUpdate] Error:", error.message);
        }
      }
    }
  });

  sock.ev.on("messages.update", async (updates) => {
    if (options.onMessageUpdate) {
      await options.onMessageUpdate(updates, sock);
    }
  });

  {
    const { getDatabase: _getDb } = await Promise.resolve().then(() => __hmNs(require("./lib/haimiya-database.e4.js")));
    const _db = _getDb();
    if (_db.setting("antiCall") ?? config.features?.antiCall) {
      sock.ev.on("call", async (calls) => {
        for (const call of calls) {
          if (call.status === "offer") {
            colors.logger.warn("Call", `Rejected panggilan se ${call.from}`);
            await sock.rejectCall(call.id, call.from);

            await sock.sendMessage(call.from, {
              text: config.messages?.rejectCall,
            });

            if (config.features?.blockIfCall) {
              let targetJid = call.from;

              if (targetJid.endsWith("@lid")) {
                try {
                  const pn =
                    await sock.signalRepository?.lidMapping?.getPNForLID(
                      targetJid,
                    );
                  if (pn) {
                    targetJid = pn;
                    colors.logger.info(
                      "Call",
                      `Kamyab resolve @lid ke PN: ${targetJid}`,
                    );
                  }
                } catch (e) {
                  colors.logger.warn(
                    "Call",
                    `Nakaam resolve LID ke PN: ${e.message}`,
                  );
                }
              }

              if (!targetJid.endsWith("@lid")) {
                try {
                  const sanitizedJid = targetJid.replace(/:\d+@/, "@");
                  await _db.setUser(sanitizedJid, { isBlocked: true });

                  try {
                    await sock.updateBlockStatus(
                      sanitizedJid.split("@")[0],
                      "block",
                    );
                    colors.logger.info(
                      "Call",
                      `Kamyab memblokir penelpon di WA & Bot: ${sanitizedJid}`,
                    );
                  } catch (waErr) {
                    colors.logger.warn(
                      "Call",
                      `Blocked mein DB Bot, lekin nakaam mein WA Server (${sanitizedJid}): ${waErr.message}`,
                    );
                  }
                } catch (e) {
                  colors.logger.error(
                    "Call",
                    `Nakaam memblokir di DB: ${e.message}`,
                  );
                }
              } else {
                colors.logger.warn(
                  "Call",
                  `Guzar kar block karein kyunke nakaam hasil kar raha hai number asli se @lid: ${targetJid}`,
                );
              }
            }
          }
        }
      });
    }
  }

  process.nextTick(() => {
    try {
      sock.ev?.flush?.();
    } catch { }
  });

  setTimeout(() => {
    try {
      sock.ev?.flush?.();
    } catch { }
  }, 2000);

  const flushInterval = setInterval(() => {
    if (!connectionState.isConnected) {
      clearInterval(flushInterval);
      return;
    }
    try {
      sock.ev?.flush?.();
    } catch { }
  }, 30000);
  if (flushInterval.unref) flushInterval.unref();

  return sock;
}

/**
 * Hasil kar raha hai status Connection
 * @returns {ConnectionState} State Connection is waqt
 */
function getConnectionState() {
  return connectionState;
}

/**
 * Hasil kar raha hai socket instance
 * @returns {Object|null} Socket ya null agar nahi terkoneksi
 */
function getSocket() {
  return connectionState.sock;
}

/**
 * Check karein kya bot terkoneksi
 * @returns {boolean} True agar terkoneksi
 */
function isConnected() {
  return connectionState.isConnected;
}

/**
 * Hasil kar raha hai uptime mein milliseconds
 * @returns {number} Uptime mein ms ya 0 agar nahi terkoneksi
 */
function getUptime() {
  if (!connectionState.connectedAt) return 0;
  return Date.now() - connectionState.connectedAt.getTime();
}

/**
 * Logout aur delete karein session
 * @returns {Promise<boolean>} True agar Success
 */
async function logout() {
  try {
    const sessionPath = path.join(
      process.cwd(),
      "storage",
      config.session?.folderName || "session",
    );

    if (connectionState.sock) {
      await connectionState.sock.logout();
    }

    if (fs.existsSync(sessionPath)) {
      fs.rmSync(sessionPath, { recursive: true, force: true });
    }

    connectionState.isConnected = false;
    connectionState.sock = null;
    connectionState.connectedAt = null;

    colors.logger.success("Connection", "Exit aur Session deleted");
    return true;
  } catch (error) {
    colors.logger.error("Connection", "Failed logout:", error.message);
    return false;
  }
}



Object.defineProperty(__hmExports, "startConnection", { enumerable: true, get: () => startConnection });
Object.defineProperty(__hmExports, "getConnectionState", { enumerable: true, get: () => getConnectionState });
Object.defineProperty(__hmExports, "getSocket", { enumerable: true, get: () => getSocket });
Object.defineProperty(__hmExports, "isConnected", { enumerable: true, get: () => isConnected });
Object.defineProperty(__hmExports, "getUptime", { enumerable: true, get: () => getUptime });
Object.defineProperty(__hmExports, "logout", { enumerable: true, get: () => logout });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
