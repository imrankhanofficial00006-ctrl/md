// cr: Abdul MD
// tools/npmsearch-get — ek file: metadata + code feature (gabungan se engine8/plugins/tools/npmsearch-get.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "npmsearch-get",
  "command": [
    "npmsearch-get",
    "npmget",
    "getnpm"
  ],
  "category": "tools",
  "desc": "dekhein detail package NPM + link Download",
  "usage": ".npmsearch-get <nama package>",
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
module.exports = __hm.plugin("tools/npmsearch-get", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/npmsearch-get.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const { npmPackageInfo } = require("../../lib/ext/src/scraper/npmsearch.js");
  
  const config = {
    name: "npmsearch-get",
    alias: ["npmget", "getnpm"],
    category: "tools",
    description: "Dekhein detail package NPM + link Download",
    usage: ".npmsearch-get <naam package>",
    example: ".npmsearch-get Abdul MD",
    cooldown: 5,
    energi: 1,
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    isEnabled: true,
  };
  
  function fmtDate(iso) {
    if (!iso) return "-";
    const d = new Date(iso);
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }
  
  async function handler(m, { sock }) {
    const name = (m.text || m.fullArgs || "").trim();
  
    if (!name) {
      return m.reply(`❌ Format: \`${m.prefix}npmsearch-get <naam package>\``);
    }
  
    m.react("🕕");
  
    try {
      const pkg = await npmPackageInfo(name);
      if (!pkg.status) throw new Error(pkg.mess);
  
      const text =
        `╭─ 📦 *${pkg.package}*\n` +
        `│· Version : \`${pkg.version}\`\n` +
        `│· Author    : ${pkg.author}\n` +
        `│· Lisensi   : ${pkg.license}\n` +
        `│· Publish   : ${fmtDate(pkg.publishedAt)}\n` +
        `│· Tafseel : ${pkg.description || "-"}\n` +
        `╰───────────────────────────\n\n` +
        `_📦 Powered by NPM Registry_`;
  
      const buttons = [
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "📥 Download .tgz",
            id: `${m.prefix}npmsearch-dl ${pkg.package}`,
          }),
        },
      ];
  
      if (pkg.links.repository) {
        buttons.push({
          name: "cta_url",
          buttonParamsJson: JSON.stringify({
            display_text: "📁 Dekhein Repository",
            url: pkg.links.repository,
          }),
        });
      }
  
      if (pkg.links.homepage && pkg.links.homepage !== pkg.links.repository) {
        buttons.push({
          name: "cta_url",
          buttonParamsJson: JSON.stringify({
            display_text: "🌐 Homepage",
            url: pkg.links.homepage,
          }),
        });
      }
  
      await sock.sendMessage(
        m.chat,
        {
          text,
          footer: "NPM Registry",
          interactiveButtons: buttons,
        },
        { quoted: m },
      );
  
      m.react("✅");
    } catch (e) {
      console.error("[npmsearch-get]", e.message);
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
