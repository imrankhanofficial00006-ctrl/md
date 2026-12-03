// cr: Abdul MD
// jpm/autojpm — ek file: metadata + code feature (gabungan se engine1/plugins/jpm/autojpm.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "autojpm",
  "command": [
    "autojpm",
    "autojasher",
    "autojaserm",
    "autojasabroadcast"
  ],
  "category": "broadcast",
  "desc": "schedule karein JPM automatic ke sath interval aur media",
  "usage": ".autojpm on <interval> <pesan>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/jpm").split('\\').join('/')
module.exports = __hm.plugin("jpm/autojpm", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autojpm.js'
  const module = { exports: {} }; const exports = module.exports;
  const { getDatabase } = require("../../lib/ext/src/lib/database.js");
  const {
    getAutoJpmConfig,
    setAutoJpmConfig,
    startAutoJpmScheduler,
    stopAutoJpmScheduler,
    getAutoJpmStorageDir,
  } = require("../../lib/ext/src/lib/autojpmScheduler.js");
  const { getMimeType, getExtension } = require("../../lib/ext/src/lib/functions.js");
  const timeHelper = require("../../lib/ext/src/lib/timeHelper.js");
  const config = require("../../lib/ext/config.js");
  const fs = require("fs");
  const path = require("path");
  
  const pluginConfig = {
    name: "autojpm",
    alias: ["autojasher", "autojaserm", "autojasabroadcast"],
    category: "broadcast",
    description: "schedule karein JPM automatic ke sath interval aur media",
    usage: ".autojpm on <interval> <paigham>",
    example: ".autojpm on 1h Salam sab kuch!",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  function parseInterval(raw) {
    if (!raw) return 0;
    const cleaned = raw.toLowerCase().replace(/\s+/g, "");
    const matches = [...cleaned.matchAll(/(\d+)([smhdw])/g)];
    if (!matches.length) return 0;
    const combined = matches.map((match) => match[0]).join("");
    if (combined !== cleaned) return 0;
    let total = 0;
    for (const match of matches) {
      const value = parseInt(match[1]);
      const unit = match[2];
      if (unit === "s") total += value * 1000;
      if (unit === "m") total += value * 60 * 1000;
      if (unit === "h") total += value * 60 * 60 * 1000;
      if (unit === "d") total += value * 24 * 60 * 60 * 1000;
      if (unit === "w") total += value * 7 * 24 * 60 * 60 * 1000;
    }
    return total;
  }
  
  function formatInterval(ms) {
    if (!ms || ms <= 0) return "0 second";
    const units = [
      { label: "Day", value: 24 * 60 * 60 * 1000 },
      { label: "jam", value: 60 * 60 * 1000 },
      { label: "minute", value: 60 * 1000 },
      { label: "second", value: 1000 },
    ];
    let remaining = ms;
    const parts = [];
    for (const unit of units) {
      const amount = Math.floor(remaining / unit.value);
      if (amount > 0) {
        parts.push(`${amount} ${unit.label}`);
        remaining -= amount * unit.value;
      }
    }
    return parts.length ? parts.join(" ") : "0 second";
  }
  
  function formatTimestamp(timestamp) {
    if (!timestamp) return "-";
    return `${timeHelper.fromTimestamp(timestamp)} WIB`;
  }
  
  function previewText(text) {
    if (!text) return "-";
    const cleaned = text.replace(/\s+/g, " ").trim();
    if (cleaned.length <= 80) return cleaned;
    return `${cleaned.slice(0, 77)}...`;
  }
  
  function normalizeMessageText(text) {
    if (!text) return "";
    return text.replace(/\\n/g, "\n").trim();
  }
  
  function getMediaInfo(message) {
    if (!message) return null;
    if (message.isImage) return { type: "image", mimetype: message.mimetype };
    if (message.isVideo) return { type: "video", mimetype: message.mimetype };
    if (message.isAudio) return { type: "audio", mimetype: message.mimetype };
    if (message.isDocument)
      return {
        type: "document",
        mimetype: message.mimetype,
        fileName: message.fileName || message.message?.documentMessage?.fileName,
      };
    return null;
  }
  
  function cleanupStoredMedia(mediaPath, currentPath) {
    if (!mediaPath || mediaPath === currentPath) return;
    try {
      const baseDir = getAutoJpmStorageDir();
      const resolvedBase = path.resolve(baseDir);
      const resolvedPath = path.resolve(mediaPath);
      if (resolvedPath.startsWith(resolvedBase) && fs.existsSync(resolvedPath)) {
        fs.unlinkSync(resolvedPath);
      }
    } catch (e) {}
  }
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const prefix = m.prefix
    const input = (m.text || "").trim();
    if (!input) {
      const helpText =
        `📢 *AUTO JPM (SIARAN TERJADWAL)*\n\n` +
        `System automatic ke liye broadcast ke tamam group berdasar interval waqt.\n\n` +
        `*PENGGUNAAN:*\n` +
        `• *${prefix}autojpm on <interval> <paigham>* — Menyalakan Schedule siaran\n` +
        `• *${prefix}autojpm off* — OFF kar raha hai Schedule auto jpm\n` +
        `• *${prefix}autojpm status* — Check karein status & Schedule autojpm waqt ye\n\n` +
        `*FORMAT INTERVAL:*\n` +
        `• \`10m\` (10 Minute) | \`1h\` (1 Ghanta)\n` +
        `• \`2h30m\` (2 Ghanta 30 Minute) | \`1d\` (1 Din)\n\n` +
        `*CONTOH:*\n` +
        `> \`${prefix}autojpm on 1h Salam sab kuch, mat bhool gaya khush din ye!\`\n\n` +
        `_(Sakta hai bhejein text normal ya reply Photo/video agar chahte hain use kar raha hai media)_`;
      return m.reply(helpText);
    }
  
    const match = input.match(/^(\S+)(?:\s+(\S+))?(?:\s+([\s\S]*))?$/);
    const action = match?.[1]?.toLowerCase() || "";
    const intervalRaw = match?.[2];
    const messageRaw = match?.[3];
  
    if (["off", "stop", "disable"].includes(action)) {
      const current = getAutoJpmConfig();
      if (!current.enabled) {
        return m.reply(`ℹ️ AutoJPM ho chuka off.`);
      }
      setAutoJpmConfig({ ...current, enabled: false });
      stopAutoJpmScheduler();
      return m.reply(`✅ *Yatta~* AutoJPM disabled~ ✨`);
    }
  
    if (["status", "info"].includes(action)) {
      const current = getAutoJpmConfig();
      if (!current?.message) {
        return m.reply(`ℹ️ AutoJPM abhi nahi dikonfigurasi.`);
      }
      const statusText =
        `📢 *STATUS AUTO JPM*\n\n` +
        `Status: *${current.enabled ? "✅ ACTIVE" : "❌ INACTIVE"}*\n` +
        `Interval: *${formatInterval(current.intervalMs || 0)}*\n\n` +
        `*SCHEDULE:* \n` +
        `• Aakhri: ${formatTimestamp(current.lastRun)}\n` +
        `• Agla / Next: ${formatTimestamp(current.nextRun)}\n\n` +
        `*Paigham:* \n` +
        `• Text: \`${previewText(current.message?.text)}\`\n` +
        `• Media: *${current.message?.media?.type ? current.message.media.type.toUpperCase() : "MAUJOOD NAHI HAI"}*`;
      return m.reply(statusText);
    }
  
    if (!["on", "start", "enable"].includes(action)) {
      return m.reply(`❌ *Ehh~* Format ghalat hai. Istemal karein ${prefix}autojpm on/off/status~ 🥺`);
    }
  
    if (!intervalRaw) {
      return m.reply(
        `❌ *Ehh~* Interval fill karna lazmi hai. Misaal: ${prefix}autojpm on 1h Paigham~ 🥺`,
      );
    }
  
    const intervalMs = parseInterval(intervalRaw);
    if (!intervalMs) {
      return m.reply(`❌ *Ehh~* Interval ghalat hai. Misaal: 10m, 1h, 2h30m, 1d~ 🥺`);
    }
  
    if (intervalMs < 15 * 60 * 1000) {
      return m.reply(`❌ *Ehh~* Interval Min 15 minute ke liye mencegah spam~ 🥺`);
    }
  
    const existing = getAutoJpmConfig();
    const quoted = m.quoted || m;
    const mediaInfo = getMediaInfo(quoted);
    let messageText = normalizeMessageText(messageRaw);
  
    if (!messageText && mediaInfo) {
      messageText = normalizeMessageText(quoted.body || "");
    }
  
    let mediaData = existing?.message?.media || null;
    if (mediaInfo) {
      const buffer = await quoted.download();
      if (!buffer) {
        return m.reply(`❌ *Gomen ne~* Nakaam fetch kar raha hai media~ 🥺`);
      }
      const mimetype = mediaInfo.mimetype || getMimeType(buffer);
      const extension = getExtension(mimetype);
      const fileName = mediaInfo.fileName || `autojpm_${Date.now()}.${extension}`;
      const storageDir = getAutoJpmStorageDir();
      const filePath = path.join(storageDir, fileName);
      fs.writeFileSync(filePath, buffer);
      cleanupStoredMedia(existing?.message?.media?.path, filePath);
      mediaData = {
        type: mediaInfo.type,
        path: filePath,
        mimetype,
        fileName,
      };
    }
  
    if (
      !messageText &&
      !mediaData &&
      !existing?.message?.text &&
      !existing?.message?.media
    ) {
      return m.reply(`❌ *Ehh~* Paigham ya media fill karna lazmi hai~ 🥺`);
    }
  
    const updatedConfig = {
      enabled: true,
      intervalMs,
      message: {
        text: messageText || existing?.message?.text || "",
        media: mediaData,
      },
      lastRun: 0,
      nextRun: Date.now() + intervalMs,
    };
  
    setAutoJpmConfig(updatedConfig);
    startAutoJpmScheduler(sock);
  
    const detailText =
      `✅ *AUTO JPM On*\n\n` +
      `╭┈┈⬡「 📋 *DETAIL* 」\n` +
      `┃ ⏱️ Interval: ${formatInterval(intervalMs)}\n` +
      `┃ 🕒 Next: ${formatTimestamp(updatedConfig.nextRun)}\n` +
      `┃ 📷 Media: ${updatedConfig.message.media?.type || "Nahi"}\n` +
      `┃ 📝 Paigham: ${previewText(updatedConfig.message.text)}\n` +
      `╰┈┈┈┈┈┈┈┈⬡`;
  
    return m.reply(detailText);
  }
  
  module.exports = {
    config: pluginConfig,
    handler,
  };
  
  return module.exports
})
