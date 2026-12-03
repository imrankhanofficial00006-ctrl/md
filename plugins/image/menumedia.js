// cr: Abdul MD
// canvas/menumedia — ek file: metadata + code feature (gabungan se engine4/plugins/canvas/menumedia.js)
const __hm = require("../../lib/adapter/e4.js")
const __meta = {
  "name": "menumedia",
  "command": [
    "menumedia",
    "mediamenu",
    "listmenumedia"
  ],
  "category": "image",
  "desc": "Menu Feature media: IQC, VOS, aur VOSV2.",
  "usage": ".menumedia",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/menumedia", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/menumedia.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.e4.js");
  const { runMenuLoading } = require("../../lib/ext/src/lib/menu-loading.js");
  const configOwner = __hmDef(require("../../lib/ext/config.e4.js"));
  
  const pluginConfig = {
    name: "menumedia",
    alias: ["mediamenu", "listmenumedia"],
    category: "image",
    description: "Menu feature media: IQC, VOS, aur VOSV2.",
    usage: ".menumedia",
    example: ".menumedia",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  function makeRows(prefix) {
    return [
      {
        title: "IQC",
        description: "Fake Quote iOS • .iqc Abdul MD gamink",
        id: `${prefix}iqc Abdul MD gamink`,
      },
      {
        title: "VOS",
        description: "Banayein tasveer quote ke sath naam • .vos Jack,Abdul MD Gamink",
        id: `${prefix}vos Jack,Abdul MD Gamink`,
      },
      {
        title: "VOSV2",
        description: "Banayein quote gaya Windows Media Player • .vosv2 Abdul MD GAMINK",
        id: `${prefix}vosv2 Abdul MD GAMINK`,
      },
    ];
  }
  
  async function sendMediaList(m, sock, prefix) {
    const rows = makeRows(prefix);
    const text =
      `╭─〔 🖼️ *Abdul MD MEDIA* 〕─╮\n` +
      `│ IQC • VOS • VOSV2\n` +
      `╰────────────────╯\n\n` +
      `Chunein feature se Button *LIST MENU MEDIA* neeche.`;
  
    const buttons = [
      {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: "☰ LIST MENU MEDIA",
          sections: [{ title: "MEDIA Abdul MD", rows }],
        }),
      },
    ];
  
    await sock.sendButton(m.chat, getAssetBuffer("Abdul MD"), text, m, {
      buttons,
      footer: "Abdul MD • Media",
    });
  }
  
  async function handler(m, { sock }) {
    await runMenuLoading(sock, m.chat, "menu media");
    const prefix = m.prefix || configOwner?.command?.prefix || ".";
    const args = (m.args || []).join(" ").trim().toLowerCase();
  
    if (args === "list" || args === "menu") {
      return sendMediaList(m, sock, prefix);
    }
  
    const text =
      `╭─〔 🖼️ *Abdul MD MEDIA* 〕─╮\n` +
      `│ IQC • VOS • VOSV2\n` +
      `╰────────────────╯\n\n` +
      `Istemal karein Button *LIST MENU MEDIA* ke liye dekh raha hai Method istemal karein aur select kar raha hai feature.`;
  
    const buttons = [
      {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: "☰ LIST MENU MEDIA",
          sections: [{ title: "MEDIA Abdul MD", rows: makeRows(prefix) }],
        }),
      },
    ];
  
    await sock.sendButton(m.chat, getAssetBuffer("Abdul MD"), text, m, {
      buttons,
      footer: "Abdul MD • Media",
    });
  
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
