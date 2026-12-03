// cr: Abdul MD
// owner/setreply — ek file: metadata + code feature (gabungan se engine3/plugins/owner/setreply.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "setreply",
  "command": [
    "setreply",
    "replyvariant",
    "replystyle"
  ],
  "category": "owner",
  "desc": "Setting variant Display reply",
  "usage": ".setreply <v1-v11>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/setreply", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setreply.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.js");
  const fs = __hmDef(require("fs"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
    name: "setreply",
    alias: ["replyvariant", "replystyle"],
    category: "owner",
    description: "Setting variant Display reply",
    usage: ".setreply <v1-v11>",
    example: ".setreply v5",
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
      name: "BASIC",
      desc: "",
      emoji: "✨",
    },
    v2: {
      id: 2,
      name: "PREMIUM",
      desc: "",
      emoji: "🖼️",
    },
    v3: {
      id: 3,
      name: "TITANIUM",
      desc: "",
      emoji: "📨",
    },
    v4: {
      id: 4,
      name: "LV",
      desc: "",
      emoji: "💼",
    },
    v5: {
      id: 5,
      name: "FAKE ORDER",
      desc: "Text ke sath fake quoted order paigham",
      emoji: "🛒",
    },
    v6: {
      id: 6,
      name: "SIMPLE DOCUMENT",
      desc: "Jaise V2 lekin baghair fake contact quote (quoted ori)",
      emoji: "📄",
    },
    v7: {
      id: 7,
      name: "FAKE LOCATION",
      desc: "Text ke sath fake quoted location paigham",
      emoji: "📍",
    },
    v8: {
      id: 8,
      name: "FAKE SIGNUP",
      desc: "Text ke sath fake quoted signup paigham",
      emoji: "🥠",
    },
    v9: {
      id: 9,
      name: "FAKE ORDER",
      desc: "Text ke sath fake quoted order paigham ( nahi direkomendasikan )",
      emoji: "🍙",
    },
    v10: {
      id: 10,
      name: "TAGIHAN / PAYMENT",
      desc: "Display Receipt Bill (Payment Request)",
      emoji: "💳",
    },
    v11: {
      id: 11,
      name: "PREVIEW",
      desc: "Link preview",
      emoji: "🌀",
    },
  };
  
  async function handler(m, { sock, db }) {
    const variant = m.text
  
    if (variant) {
      const selected = VARIANTS[variant];
      if (!selected) {
        await m.reply(`❌ *VARIANT Nahi VALID*\n\nUse karein: *v1* s/d *v11*`);
        return;
      }
  
      db.setting("replyVariant", selected.id);
      await db.save();
      await m.reply(
        `✅ *REPLY VARIANT Tabdeel kiya gaya*\n\n` +
        `${selected.emoji} *V${selected.id} — ${selected.name}*\n` +
        `_${selected.desc}_`,
      );
      return;
    }
  
    const current = db.setting("replyVariant") || config.ui?.replyVariant || 1;
  
    const rows = [];
    for (const [key, val] of Object.entries(VARIANTS)) {
      const mark = val.id === current ? " ✓" : "";
      rows.push({
        title: `${val.emoji} ${key.toUpperCase()}${mark} — ${val.name}`,
        description: val.desc,
        id: `${m.prefix}setreply ${key}`,
      });
    }
    const buttons = [
      {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: "💬 Chunein Variant Reply",
          sections: [{ title: "List Variant Reply", rows }],
        }),
      },
    ];
  
    const bodys =
      `💬📨 *REPLY VARIANT*\n\n` +
      `Set karein Display Reply bot jab reply kar raha hai paigham user 💬✨\n` +
      `Variant on waqt ye: *V${current} — ${VARIANTS[`v${current}`]?.name || "Namaloom"}* 🎯\n\n`
  
    await sock.sendButton(
      m.chat,
      getAssetBuffer("Abdul MD"),
      bodys,
      m,
      { buttons },
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
