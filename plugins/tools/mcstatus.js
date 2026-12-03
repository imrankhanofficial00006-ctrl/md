// cr: Abdul MD
// tools/mcstatus — ek file: metadata + code feature (gabungan se engine7/plugins/tools/mcstatus.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "mcstatus",
  "command": [
    "mcstatus",
    "mcstat"
  ],
  "category": "tools",
  "desc": "Checking status server Minecraft Java",
  "usage": ".mcstatus <ip/domain[:port]>",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/mcstatus", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mcstatus.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "mcstatus",
    alias: ["mcstat"],
    category: "tools",
    description: "Checking status server Minecraft Java",
    usage: ".mcstatus <ip/domain[:port]>",
    example: ".mcstatus play.example.net",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m) {
    const address = (m.args || []).join(" ").trim();
    if (!address) {
      return m.reply(
        `🎮 *MINECRAFT SERVER STATUS*\n\n` +
        `Daalein IP/domain server Minecraft Java.\n\n` +
        `Misaal:\n${m.prefix}mcstatus play.misaal.net\n` +
        `${m.prefix}mcstat play.misaal.net:25565`,
      );
    }
  
    try {
      const url = `https://api.mcsrvstat.us/3/${encodeURIComponent(address)}`;
      const { data } = await axios.get(url, { timeout: 15000 });
  
      if (!data?.online) {
        return m.reply(`❌ Server *${address}* ho raha offline ya nahi mila.`);
      }
  
      const host = data.hostname || address;
      const port = data.port || 25565;
      const version = data.version || "Nahi known";
      const online = data.players?.online ?? 0;
      const max = data.players?.max ?? 0;
      const motd = Array.isArray(data.motd?.clean)
        ? data.motd.clean.join(" ").trim()
        : String(data.motd?.clean || "").trim();
  
      let text =
        `🎮 *MINECRAFT SERVER STATUS*\n\n` +
        `🌐 Host: *${host}*\n` +
        `🔌 Port: *${port}*\n` +
        `🛠️ Version: *${version}*\n` +
        `👥 Players: *${online}/${max}*\n` +
        `🟢 Status: *Online*`;
  
      if (motd) text += `\n📝 MOTD: ${motd}`;
  
      if (data.players?.list?.length) {
        const players = data.players.list.slice(0, 10).map((p) => p.name).join(", ");
        text += `\n👤 Online: ${players}${data.players.list.length > 10 ? "..." : ""}`;
      }
  
      return m.reply(text);
    } catch (error) {
      console.error("[mcstatus]", error);
      return m.reply(
        `❌ Nakaam checking server.\n\n` +
        `Make sure karein IP/domain sahi aur koshish karein dobara kuch waqt.`,
      );
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
