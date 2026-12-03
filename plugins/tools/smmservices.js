// cr: Abdul MD
// tools/smmservices — ek file: metadata + code feature (gabungan se engine8/plugins/tools/smmservices.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "smmservices",
  "command": [
    "smmservices",
    "smmlist",
    "smservices",
    "layananmm"
  ],
  "category": "tools",
  "desc": "dekhein List layanan Suntik Sosmed (SMM) jo Available",
  "usage": ".smmservices [Category]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/smmservices", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/smmservices.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const { getAssetBuffer, loadAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.e8.js");
  const axios = __hmDef(require("axios"));
  const { prepareWAMessageMedia, generateWAMessageFromContent } = require("@whiskeysockets/baileys");
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const { formatAlipError } = require("../../lib/ext/src/lib/haimiya-alip-error.js");
  
  const pluginConfig = {
    name: "smmservices",
    alias: ["smmlist", "smservices", "layananmm"],
    category: "tools",
    description: "Dekhein list layanan Suntik Sosmed (SMM) jo Available",
    usage: ".smmservices [category]",
    example: ".smmservices Instagram",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  const boldSansMap = (() => {
    const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lower = "abcdefghijklmnopqrstuvwxyz";
    const digits = "0123456789";
    const map = {};
    const addRange = (src, startCode) => {
      for (let i = 0; i < src.length; i++) map[src[i]] = String.fromCodePoint(startCode + i);
    };
    addRange(upper, 0x1d5d4);
    addRange(lower, 0x1d5ee);
    addRange(digits, 0x1d7ec);
    return map;
  })();
  const toBoldSans = (str) => String(str).split("").map((c) => boldSansMap[c] || c).join("");
  
  const fmtRp = (n) => "Rp" + Number(n || 0).toLocaleString("id-ID");
  
  let cachedHeaderMedia = null;
  async function getHeaderMedia(sock) {
    if (cachedHeaderMedia) return cachedHeaderMedia;
    try {
      const buf = await loadAssetBuffer("Abdul MD");
      cachedHeaderMedia = await prepareWAMessageMedia(
        { image: buf },
        { upload: sock.waUploadToServer }
      );
    } catch (e) {
      console.log("[smmservices] nakaam load header media:", e.message);
      cachedHeaderMedia = null;
    }
    return cachedHeaderMedia;
  }
  
  async function sendPlainFallback(m, text) {
    await m.reply(text);
  }
  
  async function handler(m, { sock, args }) {
    const prefix = m.prefix || config.command?.prefix || ".";
  
    try {
      const baseUrl = config.alipshop?.baseUrl;
      const apiKey  = config.alipshop?.apiKey;
  
      if (!apiKey) {
        return m.reply("⚠️ API key Alip Shop abhi nahi di-set di config.js (config.alipshop.apiKey).");
      }
  
      const { data } = await axios.get(`${baseUrl}/smm/services`, {
        headers: { Authorization: `Bearer ${apiKey}` },
        timeout: 15000,
      });
  
      if (!data?.status || !Array.isArray(data.services)) {
        return m.reply(`❌ Nakaam fetch kar raha hai list layanan.\n${data?.message || ""}`);
      }
  
      const filterKw = args.join(" ").trim().toLowerCase();
      let services = data.services;
      if (filterKw) {
        services = services.filter(
          (s) =>
            s.category?.toLowerCase().includes(filterKw) ||
            s.name?.toLowerCase().includes(filterKw)
        );
      }
  
      if (services.length === 0) {
        return m.reply(`❌ Nahi maujood hai layanan jo cocok ke sath "${filterKw}".`);
      }
  
      const grouped = {};
      for (const s of services) {
        const cat = s.category || "Baqi";
        if (!grouped[cat]) grouped[cat] = [];
        grouped[cat].push(s);
      }
  
      let bodyText;
      let buttons;
  
      if (!filterKw) {
        
        bodyText =
          `◇ ${toBoldSans("SMM SERVICES")} ◇\n\n` +
          `Total *${services.length}* layanan Available mein *${Object.keys(grouped).length}* category.\n\n` +
          `Chunein category neeche banayein dekhein list layanannya.`;
  
        const rows = Object.entries(grouped)
          .slice(0, 40) 
          .map(([cat, list]) => ({
            title: cat,
            description: `${list.length} layanan`,
            id: `${prefix}smmservices ${cat}`,
          }));
  
        buttons = [
          {
            name: "single_select",
            buttonParamsJson: JSON.stringify({
              title: "📂 Chunein Category",
              sections: [{ title: "List Category", rows }],
            }),
          },
        ];
      } else {
        
        const MAX_ROWS = 30; 
  
        bodyText =
          `◇ ${toBoldSans("SMM SERVICES")} ◇\n\n` +
          `Filter: "${filterKw}" · ${services.length} layanan\n\n` +
          `Tap layanan neeche banayein shuru karein order —\n` +
          `baad mein rehta hai lengkapi link & jumlahnya.`;
  
        const sections = Object.entries(grouped).map(([cat, list]) => ({
          title: cat,
          rows: list.slice(0, MAX_ROWS).map((s) => ({
            title: `${s.service} · ${s.name}`.slice(0, 60),
            description: `Min/Max ${s.min}/${s.max} · ${fmtRp(s.price_per_1000)}/1000`,
            id: `${prefix}smmorder ${s.service}`,
          })),
        }));
  
        buttons = [
          {
            name: "single_select",
            buttonParamsJson: JSON.stringify({
              title: "🛒 Chunein Layanan",
              sections,
            }),
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🔙 Tamam Category",
              id: `${prefix}smmservices`,
            }),
          },
        ];
      }
  
      const headerMedia = await getHeaderMedia(sock);
  
      const content = {
        viewOnceMessage: {
          message: {
            messageContextInfo: {},
            interactiveMessage: {
              header: {
                title: config.bot?.name || "Bot",
                subtitle: "SMM Panel",
                hasMediaAttachment: !!headerMedia,
                ...(headerMedia ? { imageMessage: headerMedia.imageMessage } : {}),
              },
              body: { text: bodyText },
              footer: { text: "👇 Tap Button neeche" },
              contextInfo: {
                mentionedJid: [m.sender],
              },
              nativeFlowMessage: { buttons },
            },
          },
        },
      };
  
      const msg = generateWAMessageFromContent(m.chat, content, {
        quoted: m,
        userJid: sock.user.jid,
      });
  
      await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id });
    } catch (error) {
      console.log("[smmservices]", error);
      if (error.response) {
        return m.reply(formatAlipError(error));
      }
      
      try {
        await sendPlainFallback(
          m,
          `📦 *SMM Services*\nUse karein \`${prefix}smmservices <category>\` ke liye dekhein list layanan.`
        );
      } catch {
        m.reply(te(m.prefix, m.command, m.pushName));
      }
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
