// cr: Abdul MD
// sticker/brat — ek file: metadata + code feature (gabungan se engine4/plugins/sticker/brat.js)
const __hm = require("../../lib/adapter/e4.js")
const __meta = {
  "name": "menusticker",
  "command": ["menusticker", "stikermenu", "listmenustiker", "liststiker"],
  "category": "sticker",
  "desc": "Menu sticker Abdul MD",
  "usage": ".menusticker",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/sticker").split('\\').join('/')
module.exports = __hm.plugin("sticker/brat", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/brat.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.e4.js");
  const { runMenuLoading } = require("../../lib/ext/src/lib/menu-loading.js");
  const config = __hmDef(require("../../lib/ext/config.e4.js"));
  const { prepareWAMessageMedia, generateWAMessageFromContent, jidNormalizedUser } = require("@whiskeysockets/baileys");
  const pluginConfig = {
    name: "menusticker",
    alias: ["stikermenu", "listmenustiker", "liststiker"],
    category: "sticker",
    description: "Menu sticker Abdul MD",
    usage: ".menusticker",
    example: ".menusticker",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  const BRAT_VARIANTS = [
    { title: "🔥Gojo", description: "Sticker Gojo ke sath text", command: "gojo", sample: "Abdul MD gamink" },
    { title: "🐙Squid", description: "Sticker Board Squid ke sath text", command: "squid", sample: "Abdul MD gamink" },
    { title: "🧒Upin", description: "Sticker Board Upin ke sath text", command: "upin", sample: "Abdul MD gamink" },
    { title: "🌸Vermeil", description: "Sticker Vermeil ke sath text", command: "vermeil", sample: "Abdul MD gamink" },
    { title: "🌸Cewek", description: "Sticker ladki ke sath text", command: "cewek", sample: "Abdul MD gamink" },
    { title: "📝Text Brat", description: "Sticker Brat se text", command: "tekss", sample: "Abdul MD gamink" },
    { title: "📽️Text Video", description: "Sticker video text animated", command: "teksvid", sample: "Abdul MD gamink" },
    { title: "📽️Text Video 2", description: "Sticker video text Version 2", command: "teksvid2", sample: "Abdul MD gamink" },
    { title: "📽️Gojo Video", description: "Sticker video Gojo", command: "gojovid", sample: "Abdul MD gamink" },
    { title: "📽️Vermeil Video", description: "Sticker video Vermeil", command: "vermeilvid", sample: "Abdul MD gamink" },
  ];
  
  function buildVariantRows(prefix) {
    return BRAT_VARIANTS.map((item) => {
      const sample = item.sample || "Abdul MD gamink";
      const commandText = `${prefix}${item.command} ${sample}`;
      return {
        title: item.title,
        description: `${item.description} • ${commandText}`,
        id: commandText,
      };
    });
  }
  
  async function sendBratList(m, sock, prefix) {
    const caption =
      "✦ *LIST MENU STICKER Abdul MD*\n\nSelect karein Type Sticker ya use karein command ke mutabiq format jo available hai.";
    const buttons = [
      {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: "MENU STICKER",
          sections: [
            {
              title: "STICKER Abdul MD",
              rows: buildVariantRows(prefix),
            },
          ],
        }),
      },
    ];
  
    await sock.sendButton(m.chat, getAssetBuffer("Abdul MD"), caption, m, {
      buttons,
      footer: "Abdul MD • Sticker Menu",
    });
  }
  
  async function sendBratMenu(m, sock, prefix) {
    const caption =
      "✦ *MENU STICKER Abdul MD* ✦\n\nUse karein Button *LIST MENU STICKER* dekhne ke liye tamam Feature Sticker.";
    const buttons = [
      {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: "LIST MENU STICKER",
          sections: [
            {
              title: "STICKER Abdul MD",
              rows: buildVariantRows(prefix),
            },
          ],
        }),
      },
    ];
  
    await sock.sendButton(m.chat, getAssetBuffer("Abdul MD"), caption, m, {
      buttons,
      footer: "Abdul MD • Sticker",
    });
  }
  
  async function handler(m, { sock }) {
    await runMenuLoading(sock, m.chat, "menu Sticker");
    const prefix = m.prefix || config.command?.prefix || ".";
    const args = (m.args || []).join(" ").trim().toLowerCase();
    if (args === "list" || args === "menu") {
      return sendBratList(m, sock, prefix);
    }
    await sendBratMenu(m, sock, prefix);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
