// cr: Abdul MD
// tools/lookup — ek file: metadata + code feature (gabungan se engine3/plugins/tools/lookup.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "lookup",
  "command": [
    "lookup",
    "dnslookup",
    "whois"
  ],
  "category": "tools",
  "desc": "DNS Lookup ke liye domain",
  "usage": ".lookup <domain>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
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
module.exports = __hm.plugin("tools/lookup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/lookup.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { sendToolsPreview } = require("../../lib/ext/src/lib/haimiya-context.js");
  const pluginConfig = {
    name: "lookup",
    alias: ["dnslookup", "dns", "whois"],
    category: "tools",
    description: "DNS Lookup ke liye domain",
    usage: ".lookup <domain>",
    example: ".lookup google.com",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    let domain = m.args?.[0];
  
    if (!domain) {
      return m.reply(
        `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
          `> \`${m.prefix}lookup <domain>\`\n\n` +
          `> Misaal:\n` +
          `> \`${m.prefix}lookup google.com\``,
      );
    }
  
    domain = domain.replace(/^(https?:\/\/)?(www\.)?/, "").split("/")[0];
  
    if (
      !/^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?(\.[a-zA-Z]{2,})+$/.test(domain)
    ) {
      return m.reply(`❌ *ғᴏʀᴍᴀᴛ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ*\n\n> Misaal: \`google.com\``);
    }
  
    await m.react("🕕");
    await m.reply(`🕕 *ᴍᴇɴᴄᴀʀɪ ɪɴꜰᴏ ᴅᴏᴍᴀɪɴ...*`);
  
    try {
      const [dnsRes, whoisRes] = await Promise.allSettled([
        fetch(`https://api.hackertarget.com/dnslookup/?q=${domain}`).then((r) =>
          r.text(),
        ),
        fetch(`https://api.hackertarget.com/whois/?q=${domain}`).then((r) =>
          r.text(),
        ),
      ]);
  
      const dnsData = dnsRes.status === "fulfilled" ? dnsRes.value : null;
      const whoisData = whoisRes.status === "fulfilled" ? whoisRes.value : null;
  
      if (!dnsData && !whoisData) {
        await m.react("❌");
        return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Nahi sakta hai processing domain`);
      }
  
      let text = `🔍 *ᴅɴs ʟᴏᴏᴋᴜᴘ*\n\n`;
      text += `> Domain: \`${domain}\`\n\n`;
  
      if (dnsData && !dnsData.includes("error")) {
        const lines = dnsData.split("\n").filter((l) => l.trim());
        const records = {};
  
        lines.forEach((line) => {
          const parts = line.split(/\s+/);
          if (parts.length >= 2) {
            const type = parts[parts.length - 2] || "OTHER";
            const value = parts[parts.length - 1];
            if (!records[type]) records[type] = [];
            records[type].push(value);
          }
        });
  
        text += `╭┈┈⬡「 📋 *ᴅɴs ʀᴇᴄᴏʀᴅs* 」\n`;
        if (records["A"])
          text += `┃ 🅰️ A: ${records["A"].slice(0, 3).join(", ")}\n`;
        if (records["AAAA"])
          text += `┃ 🔢 AAAA: ${records["AAAA"].slice(0, 2).join(", ")}\n`;
        if (records["MX"])
          text += `┃ 📧 MX: ${records["MX"].slice(0, 2).join(", ")}\n`;
        if (records["NS"])
          text += `┃ 🌐 NS: ${records["NS"].slice(0, 3).join(", ")}\n`;
        if (records["TXT"])
          text += `┃ 📝 TXT: ${records["TXT"].length} records\n`;
        text += `╰┈┈┈┈┈┈┈┈⬡\n\n`;
      }
  
      if (whoisData && !whoisData.includes("error") && whoisData.length < 2000) {
        const registrar = whoisData.match(/Registrar:\s*(.+)/i)?.[1] || "-";
        const created = whoisData.match(/Creation Date:\s*(.+)/i)?.[1] || "-";
        const expires = whoisData.match(/Expir.*Date:\s*(.+)/i)?.[1] || "-";
        const nameservers =
          whoisData
            .match(/Name Server:\s*(.+)/gi)
            ?.slice(0, 2)
            .map((ns) => ns.split(":")[1]?.trim()) || [];
  
        text += `╭┈┈⬡「 📄 *ᴡʜᴏɪs* 」\n`;
        text += `┃ 🏢 Registrar: ${registrar.slice(0, 35)}\n`;
        text += `┃ 📅 Created: ${created.slice(0, 20)}\n`;
        text += `┃ ⏰ Expires: ${expires.slice(0, 20)}\n`;
        if (nameservers.length > 0)
          text += `┃ 🌐 NS: ${nameservers.join(", ")}\n`;
        text += `╰┈┈┈┈┈┈┈┈⬡`;
      }
  
      await m.react("✅");
      await sendToolsPreview(sock, m.chat, text, "🔍 *ᴅɴs ʟᴏᴏᴋᴜᴘ*", domain, {
        quoted: m,
      });
    } catch (e) {
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
