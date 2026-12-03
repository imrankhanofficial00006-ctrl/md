// cr: Abdul MD
// owner/setallmenu — ek file: metadata + code feature (gabungan se engine7/plugins/owner/setallmenu.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "setallmenu",
  "command": [
    "setallmenu",
    "allmenuvariant",
    "allmenustyle"
  ],
  "category": "owner",
  "desc": "Setting variant Display allmenu",
  "usage": ".setallmenu <v1-v9>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/setallmenu", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setallmenu.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const { getAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.e7.js");
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
    name: "setallmenu",
    alias: ["allmenuvariant", "allmenustyle"],
    category: "owner",
    description: "Setting variant Display allmenu",
    usage: ".setallmenu <v1-v9>",
    example: ".setallmenu v2",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  const VARIANTS = {
    v1: {
      id: 1,
      name: "ALLMENU BASIC",
      desc: "ye following se setreply",
      emoji: "📝",
    },
    v2: {
      id: 2,
      name: "ALLMENU PREMIUM",
      desc: "",
      emoji: "🖼️",
    },
    v5: {
      id: 5,
      name: "ALLMENU NATIVEFLOW",
      desc: "Display native flow premium ke sath video & Weather",
      emoji: "✨",
    },
    v6: {
      id: 6,
      name: "ALLMENU LOCATION",
      desc: "Display location paigham baghair Button interaktif",
      emoji: "📍",
    },
    v9: {
      id: 9,
      name: "ALLMENU DEFAULT • SC VARIANT",
      desc: "Display default AllMenu jo taken se varian SC jo given",
      emoji: "🌸",
    },
  };
  
  async function handler(m, { sock, db }) {
    const args = m.args || [];
    const variant = args[0]?.toLowerCase();
  
    if (variant) {
      const selected = VARIANTS[variant];
      if (!selected) {
        await m.reply(`❌ *VARIANT Nahi VALID*\n\nUse karein: *v1*, *v2*, *v5*, *v6*, ya *v9*`);
        return;
      }
  
      db.setting("allmenuVariant", selected.id);
      await db.save();
  
      await m.reply(
        `✅ *ALLMENU VARIANT Tabdeel kiya gaya*\n\n` +
        `${selected.emoji} *V${selected.id} — ${selected.name}*\n` +
        `_${selected.desc}_`,
      );
      return;
    }
  
    const current =
      db.setting("allmenuVariant") || config.ui?.allmenuVariant || 9;
  
    const rows = [];
    for (const [key, val] of Object.entries(VARIANTS)) {
      const mark = val.id === current ? " ✓" : "";
      rows.push({
        title: `${val.emoji} ${key.toUpperCase()}${mark} — ${val.name}`,
        description: val.desc,
        id: `${m.prefix}setallmenu ${key}`,
      });
    }
    const buttons = [
      {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: "📋 Chunein Variant Allmenu",
          sections: [{ title: "List Variant Allmenu", rows }],
        }),
      },
    ];
  
    const bodyText =
      `📋📑 *ALLMENU VARIANT*\n\n` +
      `Set karein Display allmenu jo show kar raha hai tamam list command bot mein ek Page 📖✨\n` +
      `Variant on waqt ye: *V${current} — ${VARIANTS[`v${current}`]?.name || "Namaloom"}* 🎯\n\n` +
      `*EXPLANATION VARIANT:*\n\n` +
      `- *V1 Simple Text* 📝 — Commands ki list show kiya gaya ke taur par text normal baghair tasveer ya contextInfo, sab se halka aur tez loaded\n\n` +
      `- *V2 Image + Context* 🖼️ — Tasveer header allmenu + full contextInfo ke sath label forwarded newsletter, Display Standard jo informatif\n\n` +
      `- *V3 Document* 📄 — Allmenu bheja gaya ke taur par file document ke sath thumbnail chota aur verified quoted reply, nazar aa raha hai jaise file Official\n\n` +
      `- *V4 Interactive Button* 🔘 — Paigham interaktif ke sath Button single_select ke liye select kar raha hai category aur quick_reply ke liye navigasi, Display modern\n\n` +
      `- *V5 NativeFlow* ✨ — NativeFlow paigham ke sath limited_time_offer badge aur interactive buttons, Display sab se premium aur eye-catching\n\n` +
      `> Chunein variant allmenu se Button neeche 👇
 
 🌸 *V9* hai Display AllMenu default waqt ye.`;
  
    await sock.sendButton(
      m.chat,
      getAssetBuffer("Abdul MD"),
      bodyText,
      m,
      { buttons },
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
