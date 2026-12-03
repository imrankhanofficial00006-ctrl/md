// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmUrl = require('url').pathToFileURL(__filename).href;
const __hmExports = {};
const fs = __hmDef(require("fs"));
const path = __hmDef(require("path"));
const config = __hmDef(require("../../config.e7.js"));
const { fileURLToPath } = require("url");


const axios = __hmDef(require("axios"));
const { getAssetBuffer } = require("./haimiya-asset-manager.e7.js");

let gameThumbBuffer = null;
let rpgThumbBuffer = null;
let winnerThumbBuffer = null;

const keys = [
  ["haimiya-games", (buf) => { gameThumbBuffer = buf; }],
  ["haimiya-rpg", (buf) => { rpgThumbBuffer = buf; }],
  ["haimiya-winner", (buf) => { winnerThumbBuffer = buf; }],
];
for (const [key, setter] of keys) {
  const buf = getAssetBuffer(key);
  if (buf) setter(buf);
}

const FAST_ANSWER_PRAISES = [
  "⚡ Kilat banget! Kamu jenius!",
  "🚀 Super fast! Brain encer!",
  "🔥 Wuih monster! Jawab secepat kilat!",
  "💫 External normal! Aap the flash!",
  "🎯 Precision ooncha! Seedha exact!",
  "⭐ Star! Refleks God!",
  "🏆 Legend! Speed maximal!",
  "💎 Premium player! Nahi maujood hai Opponent!",
  "🦅 Tez jaise Eagle!",
  "🧠 Big brain! IQ ooncha detected!",
];

const FAST_ANSWER_THRESHOLD = 4000;
const FAST_ANSWER_BONUS = {
  exp: 50,
  balance: 500,
  limit: 1,
};

function getRandomPraise() {
  return FAST_ANSWER_PRAISES[
    Math.floor(Math.random() * FAST_ANSWER_PRAISES.length)
  ];
}

function _saluranCtx() {
  const saluranId = config.saluran?.id || "120363424132521336@newsletter";
  const saluranName = config.saluran?.name || config.bot?.name || "Abdul MD";
  return {
    forwardingScore: 9,
    isForwarded: true,
    forwardedNewsletterMessageInfo: {
      newsletterJid: saluranId,
      newsletterName: saluranName,
      serverMessageId: 127,
    },
  };
}

function getGameContextInfo() {
  return _saluranCtx();
}

function getWinnerContextInfo() {
  return _saluranCtx();
}

function getRpgContextInfo(title, body) {
  const base = _saluranCtx();
  if (title || body) {
    base.externalAdReply = {
      title: title || config.bot?.name || "Abdul MD RPG",
      body: body || "",
      sourceUrl: config.saluran?.link || "",
      mediaType: 1,
      renderLargerThumbnail: false,
      thumbnail: rpgThumbBuffer,
    };
  }
  return base;
}

async function sendGamePreview(sock, jid, text, title, body, options) {
  const msgId = await sock.sendPreview(
    jid,
    {
      caption: `${config.info.website} ${text}`,
      url: `${config.info.website}`,
      title: title || "🎮 Abdul MD GAMES",
      description: body || "Have fun playing!",
      jpegThumbnail: gameThumbBuffer,
      previewType: 0,
    },
    { contextInfo: _saluranCtx(), ...options },
  );
  return { key: { id: msgId, remoteJid: jid, fromMe: true } };
}

async function sendWinnerPreview(sock, jid, text, title, body, options) {
  const msgId = await sock.sendPreview(
    jid,
    {
      caption: `${config.info.website} ${text}`,
      url: `${config.info.website}`,
      title: title || "🏆 WINNER!",
      description: body || "Mubarak aap Win kar gaye!",
      jpegThumbnail: winnerThumbBuffer || gameThumbBuffer,
      previewType: 0,
    },
    { contextInfo: _saluranCtx(), ...options },
  );
  return { key: { id: msgId, remoteJid: jid, fromMe: true } };
}

async function sendRpgPreview(sock, jid, text, title, body, options) {
  const msgId = await sock.sendPreview(
    jid,
    {
      caption: `${config.info.website} ${text}`,
      url: `${config.info.website}`,
      title: title || "⚔️ Abdul MD RPG",
      description: body || "Adventure awaits!",
      jpegThumbnail: rpgThumbBuffer,
      previewType: 0,
    },
    { contextInfo: _saluranCtx(), ...options },
  );
  return { key: { id: msgId, remoteJid: jid, fromMe: true } };
}

async function sendToolsPreview(sock, jid, text, title, body, options) {
  const msgId = await sock.sendPreview(
    jid,
    {
      caption: `${config.info.website} ${text}`,
      url: `${config.info.website}`,
      title: title || "🛠️ Abdul MD TOOLS",
      description: body || "Utility & tools",
      jpegThumbnail: gameThumbBuffer,
      previewType: 0,
    },
    { contextInfo: _saluranCtx(), ...options },
  );
  return { key: { id: msgId, remoteJid: jid, fromMe: true } };
}

function saluranCtx() {
  return _saluranCtx();
}

function checkFastAnswer(session) {
  if (!session?.startTime) return { isFast: false };

  const elapsed = Date.now() - session.startTime;

  if (elapsed <= FAST_ANSWER_THRESHOLD) {
    return {
      isFast: true,
      elapsed: elapsed,
      praise: getRandomPraise(),
      bonus: FAST_ANSWER_BONUS,
    };
  }

  return { isFast: false, elapsed: elapsed };
}

function createFakeQuoted(botName = "Abdul MD", verified = true) {
  return {
    key: {
      fromMe: false,
      participant: "0@s.whatsapp.net",
      remoteJid: "status@broadcast",
    },
    message: {
      contactMessage: {
        displayName: verified ? `✅ ${botName}` : botName,
        vcard: `BEGIN:VCARD\nVERSION:3.0\nFN:${botName}\nORG:${verified ? "Verified Bot" : "Bot"}\nEND:VCARD`,
      },
    },
  };
}



Object.defineProperty(__hmExports, "getGameContextInfo", { enumerable: true, get: () => getGameContextInfo });
Object.defineProperty(__hmExports, "getWinnerContextInfo", { enumerable: true, get: () => getWinnerContextInfo });
Object.defineProperty(__hmExports, "getRpgContextInfo", { enumerable: true, get: () => getRpgContextInfo });
Object.defineProperty(__hmExports, "sendGamePreview", { enumerable: true, get: () => sendGamePreview });
Object.defineProperty(__hmExports, "sendWinnerPreview", { enumerable: true, get: () => sendWinnerPreview });
Object.defineProperty(__hmExports, "sendRpgPreview", { enumerable: true, get: () => sendRpgPreview });
Object.defineProperty(__hmExports, "sendToolsPreview", { enumerable: true, get: () => sendToolsPreview });
Object.defineProperty(__hmExports, "saluranCtx", { enumerable: true, get: () => saluranCtx });
Object.defineProperty(__hmExports, "createFakeQuoted", { enumerable: true, get: () => createFakeQuoted });
Object.defineProperty(__hmExports, "checkFastAnswer", { enumerable: true, get: () => checkFastAnswer });
Object.defineProperty(__hmExports, "getRandomPraise", { enumerable: true, get: () => getRandomPraise });
Object.defineProperty(__hmExports, "gameThumbBuffer", { enumerable: true, get: () => gameThumbBuffer });
Object.defineProperty(__hmExports, "rpgThumbBuffer", { enumerable: true, get: () => rpgThumbBuffer });
Object.defineProperty(__hmExports, "winnerThumbBuffer", { enumerable: true, get: () => winnerThumbBuffer });
Object.defineProperty(__hmExports, "FAST_ANSWER_THRESHOLD", { enumerable: true, get: () => FAST_ANSWER_THRESHOLD });
Object.defineProperty(__hmExports, "FAST_ANSWER_BONUS", { enumerable: true, get: () => FAST_ANSWER_BONUS });
Object.defineProperty(__hmExports, "FAST_ANSWER_PRAISES", { enumerable: true, get: () => FAST_ANSWER_PRAISES });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
