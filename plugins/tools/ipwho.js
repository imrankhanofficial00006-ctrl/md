// cr: Abdul MD
// tools/ipwho — ek file: metadata + code feature (gabungan se engine3/plugins/tools/ipwho.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ipwho",
  "command": [
    "ipwho",
    "ip",
    "iplookup",
    "ipinfo"
  ],
  "category": "premium",
  "desc": "Lookup Info IP address",
  "usage": ".ipwho <ip>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": true,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/ipwho", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ipwho.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { sendToolsPreview, saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  const pluginConfig = {
    name: "ipwho",
    alias: ["ip", "iplookup", "ipinfo"],
    category: "tools",
    description: "Lookup maloomat IP address",
    usage: ".ipwho <ip>",
    example: ".ipwho 8.8.8.8",
    isOwner: false,
    isPremium: true,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const ip = m.args?.[0];
  
    if (!ip) {
      return m.reply(
        `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
          `> \`${m.prefix}ipwho <ip>\`\n\n` +
          `> Misaal:\n` +
          `> \`${m.prefix}ipwho 8.8.8.8\``,
      );
    }
  
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!ipRegex.test(ip)) {
      return m.reply(`❌ *ғᴏʀᴍᴀᴛ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ*\n\n> Misaal: \`8.8.8.8\``);
    }
  
    await m.react("🕕");
    await m.reply(`🕕 *ᴍᴇɴᴄᴀʀɪ ɪɴꜰᴏ ɪᴘ...*`);
  
    try {
      const res = await fetch(`https://ipwho.is/${ip}`);
      const data = await res.json();
  
      if (!data.success) {
        await m.react("❌");
        return m.reply(`❌ *ɪᴘ ᴛɪᴅᴀᴋ ᴅɪᴛᴇᴍᴜᴋᴀɴ*\n\n> IP ${ip} ghalat hai`);
      }
  
      if (data.latitude && data.longitude) {
        await sock.sendMessage(
          m.chat,
          {
            location: {
              degreesLatitude: data.latitude,
              degreesLongitude: data.longitude,
            },
          },
          { quoted: m },
        );
      }
  
      const text =
        `🌐 *ɪᴘ ʟᴏᴏᴋᴜᴘ*\n\n` +
        `╭┈┈⬡「 📍 *ʟᴏᴋᴀsɪ* 」\n` +
        `┃ 🔢 IP: ${data.ip}\n` +
        `┃ 🌍 Country: ${data.country} ${data.country_code}\n` +
        `┃ 🏙️ City: ${data.city || "-"}\n` +
        `┃ 📍 Region: ${data.region || "-"}\n` +
        `┃ 🌐 Continent: ${data.continent || "-"}\n` +
        `┃ 📮 Postal: ${data.postal || "-"}\n` +
        `┃ ⏰ Timezone: ${data.timezone?.id || "-"}\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `╭┈┈⬡「 🔌 *ᴋᴏɴᴇᴋsɪ* 」\n` +
        `┃ 🏢 ISP: ${data.connection?.isp || "-"}\n` +
        `┃ 🌐 ORG: ${data.connection?.org || "-"}\n` +
        `┃ 📡 ASN: ${data.connection?.asn || "-"}\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `╭┈┈⬡「 🛡️ *sᴇᴄᴜʀɪᴛʏ* 」\n` +
        `┃ 🔒 VPN: ${data.security?.vpn ? "✅ Yes" : "❌ No"}\n` +
        `┃ 🌐 Proxy: ${data.security?.proxy ? "✅ Yes" : "❌ No"}\n` +
        `┃ 🤖 Tor: ${data.security?.tor ? "✅ Yes" : "❌ No"}\n` +
        `╰┈┈┈┈┈┈┈┈⬡`;
  
      await m.react("✅");
      await sendToolsPreview(sock, m.chat, text, "🌐 *ɪᴘ ʟᴏᴏᴋᴜᴘ*", data.country, {
        quoted: m,
      });
    } catch (e) { globalThis.__haimiyaCatch?.(e);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
