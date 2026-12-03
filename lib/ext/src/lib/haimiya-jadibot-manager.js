// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
const __hmExports = {};
const QRCode = __hmDef(require("qrcode"));
const path = __hmDef(require("path"));
const fs = __hmDef(require("fs"));
const { saluranCtx } = require("./haimiya-context.e7.js");
const { delay, DisconnectReason, jidNormalizedUser, useMultiFileAuthState } = require("@whiskeysockets/baileys");
const { logger } = require("./haimiya-logger.e7.js");
const { addJadibotOwner } = require("./haimiya-jadibot-database.js");
const { extendSocket } = require("./haimiya-socket.js");
const { getAssetBuffer } = require("./haimiya-asset-manager.e7.js");
const JADIBOT_AUTH_FOLDER = path.join(process.cwd(), "session", "jadibot");
const jadibotSessions = new Map();
const reconnectAttempts = new Map();
const MAX_RECONNECT_ATTEMPTS = 3;
const RECONNECT_INTERVAL = 5000;

if (!fs.existsSync(JADIBOT_AUTH_FOLDER)) {
  fs.mkdirSync(JADIBOT_AUTH_FOLDER, { recursive: true });
}

function getJadibotAuthPath(jid) {
  const id = jid.replace(/@.+/g, "");
  return path.join(JADIBOT_AUTH_FOLDER, id);
}

function isJadibotActive(jid) {
  const id = jid.replace(/@.+/g, "");
  return jadibotSessions.has(id);
}

function getActiveJadibots() {
  return Array.from(jadibotSessions.entries()).map(([id, data]) => ({
    id,
    jid: id + "@s.whatsapp.net",
    ...data,
  }));
}

function getAllJadibotSessions() {
  const sessions = [];
  if (!fs.existsSync(JADIBOT_AUTH_FOLDER)) return sessions;

  const dirs = fs.readdirSync(JADIBOT_AUTH_FOLDER);
  for (const dir of dirs) {
    const credsPath = path.join(JADIBOT_AUTH_FOLDER, dir, "creds.json");
    if (fs.existsSync(credsPath)) {
      sessions.push({
        id: dir,
        jid: dir + "@s.whatsapp.net",
        isActive: jadibotSessions.has(dir),
        credsPath,
      });
    }
  }
  return sessions;
}

function createJadibotStore() {
  return {
    messages: new Map(),
    chats: new Map(),
    contacts: {},
    bind(ev) {
      ev.on("messages.upsert", ({ messages }) => {
        for (const msg of messages || []) {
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
          if (!this.chats.has(jid)) {
            this.chats.set(jid, { id: jid });
          }
          if (msg.pushName && jid.endsWith("@s.whatsapp.net")) {
            this.contacts[jid] = {
              ...this.contacts[jid],
              notify: msg.pushName,
            };
          }
        }
      });
      ev.on("chats.upsert", (chats) => {
        for (const chat of chats || []) {
          if (chat.id) this.chats.set(chat.id, chat);
        }
      });
      ev.on("contacts.upsert", (contacts) => {
        for (const contact of contacts || []) {
          if (contact.id) {
            this.contacts[contact.id] = {
              ...this.contacts[contact.id],
              ...contact,
            };
          }
        }
      });
    },
    async loadMessage(jid, id) {
      return this.messages.get(jid)?.get(id) || undefined;
    },
  };
}

const rateLimit = new Map();

const ERROR_MESSAGES = {
  401: {
    reason: "Number registered nahi hai WhatsApp",
    action: "Make sure karein ye Number Active mein WhatsApp",
    fatal: true,
  },
  403: {
    reason: "Access rejected/dibanned",
    action: "Ye Number shayad terkena banned WhatsApp",
    fatal: true,
  },
  405: {
    reason: "Method nahi allowed",
    action: "Thori der baad dobara try karein",
    fatal: true,
  },
  406: {
    reason: "Number dibatasi",
    action: "Ye Number dibatasi ki taraf se WhatsApp, wait karein kuch jam",
    fatal: true,
  },
  408: {
    reason: "Request timeout",
    action: "Connection slow, hoga trying reconnect",
    fatal: false,
  },
  409: {
    reason: "Conflict session",
    action: "Session ho raha used mein device doosra",
    fatal: true,
  },
  411: {
    reason: "Autentikasi Failed",
    action: "Zaroorat scan repeat QR/pairing",
    fatal: true,
  },
  428: {
    reason: "Rate limit",
    action: "Bohot zyada hai request, wait karein kuch minute",
    fatal: true,
  },
  440: {
    reason: "Login required",
    action: "Session expired, zaroorat login repeat",
    fatal: true,
  },
  500: {
    reason: "Server error WhatsApp",
    action: "Server WhatsApp bermasalah",
    fatal: false,
  },
  501: {
    reason: "Nahi diimplementasi",
    action: "Feature abhi nahi supported",
    fatal: true,
  },
  503: {
    reason: "Layanan available nahi hai",
    action: "WhatsApp ho raha maintenance",
    fatal: false,
  },
  515: {
    reason: "Stream error",
    action: "Hoga trying reconnect",
    fatal: false,
  },
};

const CONNECTION_CLOSED_REASONS = [
  {
    match: /Connection Closed/i,
    reason: "Connection closed",
    action: "Possibility Number dibanned ya maujood hai Issue network",
    fatal: true,
  },
  {
    match: /write EOF/i,
    reason: "Connection Disconnected",
    action: "Issue network, hoga trying reconnect",
    fatal: false,
  },
  {
    match: /ECONNRESET/i,
    reason: "Reset Connection",
    action: "Network nahi stabil",
    fatal: false,
  },
  {
    match: /ETIMEDOUT/i,
    reason: "Timeout",
    action: "Connection slow",
    fatal: false,
  },
  {
    match: /logged out/i,
    reason: "Logged out",
    action: "Account mein-logout se Device",
    fatal: true,
  },
  {
    match: /replaced/i,
    reason: "Session replaced",
    action: "Login mein Device doosra",
    fatal: true,
  },
  {
    match: /Multidevice mismatch/i,
    reason: "Session valid nahi hai",
    action: "Zaroorat scan repeat",
    fatal: true,
  },
  {
    match: /restart required/i,
    reason: "Restart required",
    action: "Hoga restart automatic",
    fatal: false,
  },
  {
    match: /bad session/i,
    reason: "Session damaged",
    action: "Zaroorat scan repeat",
    fatal: true,
  },
];

function parseDisconnectError(lastDisconnect) {
  const statusCode = lastDisconnect?.error?.output?.statusCode;
  const errorMessage = lastDisconnect?.error?.message || "Unknown error";

  if (statusCode && ERROR_MESSAGES[statusCode]) {
    return {
      ...ERROR_MESSAGES[statusCode],
      code: statusCode,
      message: errorMessage,
    };
  }

  for (const pattern of CONNECTION_CLOSED_REASONS) {
    if (pattern.match.test(errorMessage)) {
      return {
        code: statusCode || "N/A",
        reason: pattern.reason,
        action: pattern.action,
        fatal: pattern.fatal,
        message: errorMessage,
      };
    }
  }

  return {
    code: statusCode || "N/A",
    reason: "Error nahi known",
    action: "Admin se rabta karein agar repeating",
    fatal: false,
    message: errorMessage,
  };
}

function isSocketAlive(sock) {
  try {
    if (!sock) return false;
    if (sock.ws && sock.ws.readyState === 1) return true;
    if (sock.user?.id) return true;
    return false;
  } catch {
    return false;
  }
}

async function safeSend(sock, jid, content, options = {}) {
  try {
    if (!jid) return null;
    if (!isSocketAlive(sock)) return null;
    return await sock.sendMessage(jid, content, options);
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------------------------
// Resolusi number HP user. Group mein (aur kuch hissa chat Private) WhatsApp de raha hai Sender berupa LID
// ("1234567890@lid"), halanke pairing code zaroori hai requested ke liye Number HP ("62812xxxx@s.whatsapp.net").
// Order: number ketikan user -> JID number jo ho chuka maujood hai -> field alternatif mein paigham -> pemetaan LID Baileys
// -> list member group -> cache LID bot. Sab nakaam -> paigham jo explaining Method de raha hai number manual.
// ---------------------------------------------------------------------------------------------
const PN_SERVER = "@s.whatsapp.net";
const stripDevice = (j) => String(j || "").replace(/:\d+(?=@)/, "");
const isPnJid = (j) => typeof j === "string" && /^\d{5,16}(:\d+)?@s\.whatsapp\.net$/.test(j);
const isLidJid = (j) => typeof j === "string" && /@lid$/.test(j);

function manualNumberToJid(input) {
  let d = String(input || "").replace(/\D/g, "");
  if (!d) return null;
  if (d.startsWith("0")) d = "62" + d.slice(1); // 08xx -> 628xx (default Indonesia)
  if (d.length < 8 || d.length > 15) return null;
  return d + PN_SERVER;
}

async function resolveUserJid(sock, m, jid, manualNumber) {
  if (manualNumber) {
    const manual = manualNumberToJid(manualNumber);
    if (!manual) throw new Error("Number ghalat hai. Istemal karein code Country baghair +, misaal: .jadibot 628123456789");
    return manual;
  }

  const raw = stripDevice(jid || m?.sender);
  if (isPnJid(raw)) return raw;

  const lid = isLidJid(raw) ? raw : null;
  const key = m?.key || m?.fakeObj?.key || {};
  const msgKey = m?.fakeObj?.key || {};

  // 1) field alternatif jo disertakan Baileys par paigham
  const alts = [
    key.participantPn, key.senderPn, key.participantAlt, key.remoteJidAlt, key.participant_pn,
    msgKey.participantPn, msgKey.senderPn, msgKey.participantAlt, msgKey.remoteJidAlt,
    m?.senderPn, m?.participantPn, m?.chatPn,
  ];
  for (const a of alts) {
    const c = stripDevice(a);
    if (isPnJid(c)) return c;
  }

  if (lid) {
    // 2) pemetaan LID -> number ka Baileys
    const lidNum = lid.split("@")[0];
    const mapping = sock?.signalRepository?.lidMapping || sock?.repository?.lidMapping;
    if (mapping?.getPNForLID) {
      for (const candidate of [lid, lidNum + ":0@lid", lidNum]) {
        try {
          const pn = stripDevice(await mapping.getPNForLID(candidate));
          if (isPnJid(pn)) return pn;
          if (/^\d{5,16}$/.test(pn)) return pn + PN_SERVER;
        } catch {}
      }
    }

    // 3) list member group (Participant group le kar ja raha hai phoneNumber / jid ke liye har LID)
    const chat = m?.chat || key.remoteJid;
    if (typeof chat === "string" && chat.endsWith("@g.us") && typeof sock?.groupMetadata === "function") {
      try {
        const meta = await sock.groupMetadata(chat);
        for (const p of meta?.participants || []) {
          const ids = [p.id, p.lid, p.jid, p.phoneNumber].map(stripDevice);
          if (!ids.includes(lid)) continue;
          for (const c of ids) if (isPnJid(c)) return c;
        }
      } catch {}
    }

    // 4) cache LID ka bot (filled se paigham/member group pehle wala) aur Contact Saved
    try {
      const lidLib = require("./haimiya-lid.e4.js");
      const cached = lidLib.getCachedJid?.(lid);
      if (isPnJid(stripDevice(cached))) return stripDevice(cached);
      const viaSock = stripDevice(await lidLib.resolveFromSock?.(lid, sock));
      if (isPnJid(viaSock)) return viaSock;
    } catch {}
  }

  throw new Error(
    "Number WhatsApp Aap nahi terbaca automatic (ID aap shaped LID).\n" +
      "Type karein nomornya seedha, example: .jadibot 628123456789 (use karein code Country, baghair +)",
  );
}

async function startJadibot(sock, m, userJid, usePairing = true, manualNumber = "") {
  // sender Group mein sakta hai berupa @lid -> talash karein number HP aslinya pehle (pehle wala seedha error "Ghalat User JID")
  userJid = await resolveUserJid(sock, m, userJid, manualNumber);
  userJid = stripDevice(userJid);
  if (!isPnJid(userJid)) throw new Error("Number WhatsApp ghalat hai.");

  const id = userJid.replace(/@.+/g, "");

  if (usePairing) {
    const lastAttempt = rateLimit.get(id) || 0;
    if (Date.now() - lastAttempt < 60000) {
      throw new Error("Intezar karein 1 minute pehle trying dobara.");
    }
    rateLimit.set(id, Date.now());
  }

  const authPath = getJadibotAuthPath(userJid);

  if (jadibotSessions.has(id)) {
    throw new Error("Jadibot ho chuka on ke liye number ye!");
  }

  if (!fs.existsSync(authPath)) {
    fs.mkdirSync(authPath, { recursive: true });
  }

  const { state, saveCreds } = await useMultiFileAuthState(authPath);

  const {
    default: makeWASocket,
    fetchLatestBaileysVersion,
    makeCacheableSignalKeyStore,
  } = (() => { const B = require("@whiskeysockets/baileys"); return { default: typeof B.default === "function" ? B.default : B.makeWASocket, fetchLatestBaileysVersion: B.fetchLatestBaileysVersion, makeCacheableSignalKeyStore: B.makeCacheableSignalKeyStore }; })();
  const { version } = await fetchLatestBaileysVersion();
  const pinoModule = await import("pino");
  const pinoLogger = pinoModule.default({ level: "silent" });
  const childStore = createJadibotStore();
  const groupMetadataCache = new Map();

  const childSock = makeWASocket({
    version,
    logger: pinoLogger,
    printQRInTerminal: false,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, pinoLogger),
    },
    browser: ["Ubuntu", "Chrome", "20.0.0"],
    syncFullHistory: false,
    generateHighQualityLinkPreview: false,
    markOnlineOnConnect: true,
    defaultQueryTimeoutMs: 20000,
    connectTimeoutMs: 20000,
    keepAliveIntervalMs: 10000,
    retryRequestDelayMs: 150,
    getMessage: async (key) => {
      return (await childStore.loadMessage(key.remoteJid, key.id))?.message;
    },
    cachedGroupMetadata: async (jid) => {
      const cached = groupMetadataCache.get(jid);
      if (cached) return cached;
      try {
        const fresh = await childSock.groupMetadata(jid);
        groupMetadataCache.set(jid, fresh);
        return fresh;
      } catch {
        return undefined;
      }
    },
    fireInitQueries: true,
    emitOwnEvents: true,
    shouldSyncHistoryMessage: () => false,
    transactionOpts: { maxCommitRetries: 5, delayBetweenTriesMs: 500 },
  });

  childStore.bind(childSock.ev);
  childSock.store = childStore;
  await extendSocket(childSock);

  let qrCount = 0;
  let lastQRMsg = null;
  let pairingCode = null;
  let heartbeatInterval = null;

  childSock.ev.on("creds.update", saveCreds);

  childSock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr && !usePairing) {
      qrCount++;
      if (qrCount > 3) {
        await safeSend(sock, m?.chat, {
          text: "❌ QR Code expired! Dobara koshish karein.",
        });
        if (lastQRMsg?.key) {
          await safeSend(sock, m?.chat, { delete: lastQRMsg.key });
        }
        jadibotSessions.delete(id);
        reconnectAttempts.delete(id);
        try {
          childSock.ws.close();
        } catch { }
        return;
      }

      try {
        const qrBuffer = await QRCode.toBuffer(qr, {
          scale: 8,
          margin: 4,
          width: 256,
          color: { dark: "#000000ff", light: "#ffffffff" },
        });

        if (lastQRMsg?.key) {
          await safeSend(sock, m?.chat, { delete: lastQRMsg.key });
        }

        if (!m?.chat) return;
        lastQRMsg = await sock.sendMessage(
          m.chat,
          {
            image: qrBuffer,
            caption:
              `🤖 *ᴊᴀᴅɪʙᴏᴛ — Qʀ ᴄᴏᴅᴇ*\n\n` +
              `Scan code QR ye ke liye ban gaya bot.\n\n` +
              `> ⏱️ Expired mein 20 second\n` +
              `> 📊 QR Count: ${qrCount}/3`,
          },
          { quoted: m },
        );
      } catch (e) {
        logger.error("Jadibot", "Failed to send QR: " + e.message);
      }
    }

    if (connection === "open") {
      logger.info("Jadibot", `Connected: ${id}`);

      reconnectAttempts.delete(id);

      jadibotSessions.set(id, {
        sock: childSock,
        jid: childSock.user?.jid || userJid,
        startedAt: Date.now(),
        ownerJid: userJid,
        status: "connected",
        connectionReady: true,
        pendingMessages: [],
      });

      heartbeatInterval = setInterval(() => {
        try {
          if (!isSocketAlive(childSock)) {
            clearInterval(heartbeatInterval);
          }
        } catch { }
      }, 30000);

      const session = jadibotSessions.get(id);
      if (session) {
        session.heartbeatInterval = heartbeatInterval;
      }

      childSock.sendPresenceUpdate("available").catch(() => { });

      addJadibotOwner(id, userJid);

      if (m?.chat) {
        sock
          .sendMessage(m.chat, {
            text:
              `✅ *ᴊᴀᴅɪʙᴏᴛ ᴛᴇʀʜᴜʙᴜɴɢ*\n\n` +
              `> 📱 Number: *@${id}*\n` +
              `> 🟢 Status: *Online*\n` +
              `> ⏱️ Shuru karein: *${new Date().toLocaleTimeString("id-ID")}*\n\n` +
              `Bot aap on aur Ready received command!\n\n` +
              `> ℹ️ Type karein \`${m.prefix || "."}stopjadibot\` ke liye stop kar raha hai`,
            mentions: [userJid],
          })
          .catch((e) => {
            logger.error(
              "Jadibot",
              `Nakaam to send connected notification: ${e.message}`,
            );
          });
      }

      if (lastQRMsg?.key && m?.chat) {
        safeSend(sock, m.chat, { delete: lastQRMsg.key }).catch(() => { });
      }
    }

    if (connection === "close") {
      const errorInfo = parseDisconnectError(lastDisconnect);

      logger.info(
        "Jadibot",
        `Disconnected: ${id}, code: ${errorInfo.code}, reason: ${errorInfo.reason}`,
      );

      const session = jadibotSessions.get(id);
      if (session?.heartbeatInterval) {
        clearInterval(session.heartbeatInterval);
      }

      const attempts = reconnectAttempts.get(id) || 0;

      if (errorInfo.fatal || attempts >= MAX_RECONNECT_ATTEMPTS) {
        jadibotSessions.delete(id);
        reconnectAttempts.delete(id);

        if (errorInfo.fatal) {
          try {
            if (fs.existsSync(authPath)) {
              fs.rmSync(authPath, { recursive: true, force: true });
            }
          } catch { }
        }

        let statusEmoji = "❌";
        if (errorInfo.code === 403 || errorInfo.reason?.includes("banned")) {
          statusEmoji = "🚫";
        } else if (
          errorInfo.code === 406 ||
          errorInfo.reason?.includes("dibatasi")
        ) {
          statusEmoji = "⚠️";
        }

        // Disconnect notification disabled — silent log only
        logger.info("Jadibot", `Silent disconnect (${id}): code=${errorInfo.code} reason=${errorInfo.reason}`);
      } else {
        reconnectAttempts.set(id, attempts + 1);

        // Reconnect notification disabled — automatic silent reconnect
        logger.info("Jadibot", `Silent auto-reconnect (${id}) attempt ${attempts + 1}/${MAX_RECONNECT_ATTEMPTS}`);

        setTimeout(() => {
          startJadibot(sock, m, userJid, false).catch((e) => {
            logger.error("Jadibot", `Reconnect nakaam for ${id}: ${e.message}`);
            jadibotSessions.delete(id);
            reconnectAttempts.delete(id);
          });
        }, RECONNECT_INTERVAL);
      }
    }
  });

  const processedMessages = new Map();

  childSock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (!childSock.user || !childSock.user.id) {
      childSock.user = {
        id: jidNormalizedUser(id),
        name: "Jadibot",
      };
    }

    if (type !== "notify" && type !== "append") return;

    for (const msg of messages) {
      if (!msg.message) continue;

      const msgId = msg.key?.id;
      if (msgId && processedMessages.has(msgId)) continue;
      if (msgId) processedMessages.set(msgId, Date.now());

      if (msg.key && msg.key.remoteJid === "status@broadcast") continue;

      const msgTimestamp = msg.messageTimestamp
        ? Number(msg.messageTimestamp) * 1000
        : Date.now();
      const msgAge = Date.now() - msgTimestamp;
      if (msgAge > 60 * 60 * 1000) continue;

      const metadataKeys = [
        "senderKeyDistributionMessage",
        "messageContextInfo",
      ];
      const msgType =
        Object.keys(msg.message).find((k) => !metadataKeys.includes(k)) ||
        Object.keys(msg.message)[0];
      const ignoredTypes = [
        "protocolMessage",
        "senderKeyDistributionMessage",
        "reactionMessage",
        "stickerSyncRmrMessage",
        "encReactionMessage",
        "pollUpdateMessage",
        "pollCreationMessage",
        "pollCreationMessageV2",
        "pollCreationMessageV3",
        "keepInChatMessage",
        "deviceSentMessage",
        "call",
        "peerDataOperationRequestMessage",
      ];
      if (ignoredTypes.includes(msgType)) continue;

      if (!isSocketAlive(childSock)) continue;

      const session = jadibotSessions.get(id);
      if (session && !session.connectionReady) {
        session.pendingMessages = session.pendingMessages || [];
        session.pendingMessages.push(msg);
        continue;
      }

      try {
        // paigham jadibot processed ki taraf se pemroses paigham bunyadi Abdul MD (sab feature, UI, survival, hook shamil hon Road)
        if (typeof global.__hmHandleUpsert !== "function") throw new Error("pemroses paigham bunyadi abhi nahi Ready");
        await global.__hmHandleUpsert(childSock, { messages: [msg], type: "notify" });
      } catch (e) {
        if (
          e.message?.includes("Connection Closed") ||
          e.message?.includes("428")
        ) {
          logger.info(
            "Jadibot",
            `${id} connection closed during handler, skipping`,
          );
          break;
        }
        logger.error("Jadibot", `Handler error for ${id}: ${e.message}`);
      }
    }

    const fiveMinAgo = Date.now() - 300000;
    for (const [key, time] of processedMessages) {
      if (time < fiveMinAgo) processedMessages.delete(key);
    }
  });

  if (usePairing && !state.creds?.registered) {
    try {
      await delay(3000);
      pairingCode = await childSock.requestPairingCode(id);
      pairingCode = pairingCode.match(/.{1,4}/g)?.join("-") || pairingCode;

      if (m && m.chat) {
        let thumbnail = null;
        try {
          if (!!getAssetBuffer("haimiya2")) {
            thumbnail = getAssetBuffer("haimiya2");
          }
        } catch { }

        await sock.sendMessage(
          m.chat,
          {
            text:
              `🔗 *ᴘᴀɪʀɪɴɢ ᴄᴏᴅᴇ*\n\n` +
              `Daalein code neeche diye gaye mein WhatsApp aap:\n\n` +
              `> 📱 *Settings → Linked Devices → Link a Device*\n\n` +
              `\`\`\`${pairingCode}\`\`\`\n\n` +
              `> 🕕 Code valid hai kuch minute\n` +
              `> ⚠️ Mat share karein code ye ke koi bhi`,
            contextInfo: saluranCtx(),
            interactiveButtons: [
              {
                name: "cta_copy",
                buttonParamsJson: JSON.stringify({
                  display_text: "📋 Copy Pairing Code",
                  copy_code: pairingCode.replace(/-/g, ""),
                }),
              },
            ],
          },
          { quoted: m },
        );
      } else {
        logger.info("Jadibot", `Pairing Code for ${id}: ${pairingCode}`);
      }
    } catch (e) {
      logger.error("Jadibot", "Failed to get pairing code: " + e.message);

      let errorMsg = "Failed hasil kar raha hai pairing code";
      if (
        e.message?.includes("rate") ||
        e.message?.includes("limit") ||
        e.message?.includes("428")
      ) {
        errorMsg = "Rate limited! Wait karein 5-10 minute.";
      } else if (
        e.message?.includes("banned") ||
        e.message?.includes("blocked")
      ) {
        errorMsg = "Number shayad dibanned WhatsApp.";
      } else if (
        e.message?.includes("Connection Closed") ||
        e.message?.includes("closed")
      ) {
        errorMsg = "Connection Disconnected. Dobara try karein.";
      }

      await safeSend(sock, m?.chat, {
        text: `❌ *ᴊᴀᴅɪʙᴏᴛ ɢᴀɢᴀʟ*\n\n> ${errorMsg}`,
      });

      try {
        childSock.end?.();
      } catch { }
      jadibotSessions.delete(id);
      reconnectAttempts.delete(id);
      throw new Error(errorMsg);
    }
  }

  return { sock: childSock, pairingCode };
}

async function stopJadibot(jid, deleteSession = false) {
  const id = jid.replace(/@.+/g, "");
  const session = jadibotSessions.get(id);

  if (session) {
    try {
      if (session.heartbeatInterval) {
        clearInterval(session.heartbeatInterval);
      }
      session.sock.ev.removeAllListeners();
      session.sock.ws.close();
    } catch { }
    jadibotSessions.delete(id);
  }

  reconnectAttempts.delete(id);

  if (deleteSession) {
    const authPath = getJadibotAuthPath(jid);
    if (fs.existsSync(authPath)) {
      fs.rmSync(authPath, { recursive: true, force: true });
    }
  }

  return true;
}

async function stopAllJadibots() {
  const stopped = [];
  for (const [id, session] of jadibotSessions) {
    try {
      if (session.heartbeatInterval) {
        clearInterval(session.heartbeatInterval);
      }
      session.sock.ev.removeAllListeners();
      session.sock.ws.close();
    } catch { }
    stopped.push(id);
  }
  jadibotSessions.clear();
  reconnectAttempts.clear();
  return stopped;
}

async function restartJadibotSession(sock, sessionId) {
  const userJid = sessionId + "@s.whatsapp.net";
  try {
    logger.info("Jadibot", `Restoring session: ${sessionId}`);

    const dbPath = path.join(JADIBOT_AUTH_FOLDER, sessionId, "data.json");
    let ownerJid = userJid;
    try {
      if (fs.existsSync(dbPath)) {
        const data = JSON.parse(fs.readFileSync(dbPath, "utf8"));
        if (data.owners?.[0]) ownerJid = data.owners[0] + "@s.whatsapp.net";
      }
    } catch { }

    const mockM = {
      chat: ownerJid,
      sender: ownerJid,
      prefix: ".",
      key: {
        remoteJid: ownerJid,
        fromMe: false,
        id: "restart-" + Date.now(),
      },
      reply: async (text) => {
        await safeSend(sock, ownerJid, { text });
      },
      react: async () => { },
    };
    await startJadibot(sock, mockM, userJid, false);
  } catch (e) {
    logger.error("Jadibot", `Nakaam to restore ${sessionId}: ${e.message}`);
  }
}

function getJadibotStatus(jid) {
  const id = jid.replace(/@.+/g, "");
  const session = jadibotSessions.get(id);
  if (!session) return null;

  return {
    id,
    jid: session.jid,
    status: session.status || "unknown",
    startedAt: session.startedAt,
    ownerJid: session.ownerJid,
    uptime: Date.now() - session.startedAt,
  };
}



Object.defineProperty(__hmExports, "JADIBOT_AUTH_FOLDER", { enumerable: true, get: () => JADIBOT_AUTH_FOLDER });
Object.defineProperty(__hmExports, "jadibotSessions", { enumerable: true, get: () => jadibotSessions });
Object.defineProperty(__hmExports, "getJadibotAuthPath", { enumerable: true, get: () => getJadibotAuthPath });
Object.defineProperty(__hmExports, "isJadibotActive", { enumerable: true, get: () => isJadibotActive });
Object.defineProperty(__hmExports, "getActiveJadibots", { enumerable: true, get: () => getActiveJadibots });
Object.defineProperty(__hmExports, "getAllJadibotSessions", { enumerable: true, get: () => getAllJadibotSessions });
Object.defineProperty(__hmExports, "resolveUserJid", { enumerable: true, get: () => resolveUserJid });
Object.defineProperty(__hmExports, "manualNumberToJid", { enumerable: true, get: () => manualNumberToJid });
Object.defineProperty(__hmExports, "startJadibot", { enumerable: true, get: () => startJadibot });
Object.defineProperty(__hmExports, "stopJadibot", { enumerable: true, get: () => stopJadibot });
Object.defineProperty(__hmExports, "stopAllJadibots", { enumerable: true, get: () => stopAllJadibots });
Object.defineProperty(__hmExports, "restartJadibotSession", { enumerable: true, get: () => restartJadibotSession });
Object.defineProperty(__hmExports, "getJadibotStatus", { enumerable: true, get: () => getJadibotStatus });
Object.defineProperty(__hmExports, "isSocketAlive", { enumerable: true, get: () => isSocketAlive });
Object.defineProperty(__hmExports, "safeSend", { enumerable: true, get: () => safeSend });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
