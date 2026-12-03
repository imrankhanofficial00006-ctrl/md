// cr: Abdul MD
// user/notiflimit — ek file: metadata + code feature (gabungan se engine3/plugins/user/notiflimit.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "notiflimit",
  "command": [
    "notiflimit",
    "notifenergi"
  ],
  "category": "owner",
  "desc": "Enabling ya OFF kar raha hai Notification cut limit taur par global.",
  "usage": ".notiflimit",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/user").split('\\').join('/')
module.exports = __hm.plugin("user/notiflimit", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/notiflimit.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
      name: "notiflimit",
      alias: ["notifenergi"],
      category: "owner",
      description: "Enabling ya OFF kar raha hai Notification cut limit taur par global.",
      usage: ".notiflimit",
      example: ".notiflimit",
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true,
  };
  
  async function handler(m, { sock }) {
      const db = getDatabase();
  
      const currentStatus = db.setting("notiflimit") ?? false;
      db.setting("notiflimit", !currentStatus);
  
      const newStatus = db.setting("notiflimit") ? "ACTIVE ✅" : "DEAD ❌";
  
      await m.reply(`*NOTIFICATION LIMIT (GLOBAL)*\n\nStatus waqt ye: *${newStatus}*\n\n> Jab on, bot hoga hamesha memberitahu remaining limit Sab User har baar maujood hai pemotongan waqt use kar raha hai feature bot.`);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
