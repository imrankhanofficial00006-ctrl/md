// cr: Abdul MD
// user/cekpremgc — ek file: metadata + code feature (gabungan se engine8/plugins/user/cekpremgc.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "cekpremgc",
  "command": [
    "cekpremgc",
    "cekgcprem",
    "statuspremgc",
    "limitgc",
    "energigc",
    "cekpremiumgc"
  ],
  "category": "profil",
  "desc": "check karein status premium Group (remaining time) beserta limit/Energy aap",
  "usage": ".cekpremgc\n.cekpremgc <link/id grup> (owner)",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/user").split('\\').join('/')
module.exports = __hm.plugin("user/cekpremgc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekpremgc.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e8.js");
  const { resolveGroupId } = require("../../lib/ext/src/lib/haimiya-sewa.js");
  const { isPremiumGroup, getPremiumGroup, formatRemaining, normalizeGroupId } = require("../../lib/ext/src/lib/haimiya-premium-group.js");
  
  const pluginConfig = {
    name: "cekpremgc",
    alias: ["cekgcprem", "statuspremgc", "limitgc", "energigc", "cekpremiumgc"],
    category: "profil",
    description: "Check karein status premium group (Remaining waqt) beserta limit/taqat aap",
    usage: ".cekpremgc\n.cekpremgc <link/id grup> (owner)",
    example: ".cekpremgc",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  function fmtNum(n) {
    if (n === -1 || n === Infinity) return "∞ Unlimited";
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  
  // Meniru logika pemotongan taqat mein handler.js taake hasilnya sama ke sath jo Occurred waqt command istemal hota hai
  function resolveEnergi(m, user) {
    const db = getDatabase();
    const enabledSetting = db.setting("Energy");
    const enabled =
      enabledSetting !== undefined
        ? enabledSetting
        : config.energi?.enabled !== false;
    if (!enabled) return { text: "Free (System taqat OFF)", unlimited: true };
  
    const ownerEnergi = config.energi?.owner ?? -1;
    const premiumEnergi = config.energi?.premium ?? -1;
    const defaultEnergi = config.energi?.default ?? 0;
  
    const vipActive =
      user?.isVip &&
      (!user.vipExpired ||
        user.vipExpired === -1 ||
        Date.now() < user.vipExpired);
  
    if ((m.isOwner || m.isPartner) && (ownerEnergi === -1 || user?.energi === -1))
      return { text: "∞ Unlimited (Owner)", unlimited: true };
    if (m.isPremium && (premiumEnergi === -1 || user?.energi === -1))
      return { text: "∞ Unlimited (Premium)", unlimited: true };
    if (vipActive) return { text: "∞ Unlimited (VIP)", unlimited: true };
  
    const current =
      user?.energi ??
      (m.isOwner || m.isPartner
        ? ownerEnergi
        : m.isPremium
          ? premiumEnergi
          : defaultEnergi);
    return { text: fmtNum(current), unlimited: false, value: current };
  }
  
  async function handler(m, { sock }) {
    try {
      const input = (m.args || [])[0] || null;
      let groupId = null;
      let groupName = null;
  
      if (input) {
        if (!m.isOwner) {
          return m.reply(
            `❌ Check karein group doosra sirf ke liye owner.\nRun karein *${m.prefix}${m.command}* seedha mein mein group.`,
          );
        }
        await m.react("🕕");
        const resolved = await resolveGroupId(sock, input);
        if (!resolved) {
          await m.react("❌");
          return m.reply(`❌ Link ghalat hai ya group nahi mila`);
        }
        groupId = normalizeGroupId(resolved.id);
        groupName = resolved.name;
      } else if (m.isGroup) {
        groupId = m.chat;
        groupName = m.groupName || null;
      } else {
        return m.reply(
          `💎 *Check karein PREMIUM Group*\n\n` +
            `Run karein *${m.prefix}${m.command}* di mein group,\n` +
            `ya (owner) *${m.prefix}${m.command} <link/id group>*`,
        );
      }
  
      const active = isPremiumGroup(groupId);
      const data = getPremiumGroup(groupId);
      const db = getDatabase();
      const user = db.getUser(m.sender) || db.setUser(m.sender);
      const inThisGroup = m.isGroup && m.chat === groupId;
  
      let text = `*〔 💎 Check karein PREMIUM Group 〕*\n\n`;
      text += `╭─〔 Group 〕\n`;
      text += `│ Naam    : *${data?.name || groupName || "Unknown"}*\n`;
      text += `│ ID      : ${groupId.split("@")[0]}\n`;
  
      if (active && data) {
        const expStr = data.isLifetime
          ? "Permanent"
          : new Date(data.expiredAt).toLocaleString("id-ID");
        text += `│ Status  : ✅ *Premium on*\n`;
        text += `│ Remaining : *${formatRemaining(data)}*\n`;
        text += `│ Expired : ${expStr}\n`;
      } else {
        text += `│ Status  : ❌ *Nahi hai group premium*\n`;
      }
      text += `╰──\n`;
  
      if (inThisGroup) {
        const e = resolveEnergi(m, user);
        text += `\n╭─〔 Taqat / Limit Aap 〕\n`;
        text += `│ Taqat  : *${e.text}*\n`;
        text += `│ Access : ${m.isPremium ? "💎 Premium" : "Free"}\n`;
        text += `╰──\n\n`;
        if (active) {
          text += `💎 Dauran group ye premium, sab member sakta hai istemal karein feature premium.`;
        } else if (!e.unlimited && e.value !== undefined && e.value < 10) {
          text += `⚠️ Taqat taqreeban khatam! Khareedein ke sath *${m.prefix}buyenergi*`;
        } else {
          text += `💡 Group ye abhi nahi premium, taqat Fixed used jaise normal.`;
        }
      } else if (active) {
        text += `\n💎 Member group wo sakta hai istemal karein feature premium (taqat unlimited) dauran abhi bhi on.`;
      }
  
      await m.react(active ? "💎" : "ℹ️");
      return m.reply(text.trim());
    } catch (error) {
      await m.react("☢");
      console.error("[cekpremgc] Error:", error.message);
      await m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
