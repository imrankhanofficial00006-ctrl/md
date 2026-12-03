// cr: Abdul MD
// rpg/cekkorupsi — ek file: metadata + code feature (gabungan se engine8/plugins/rpg/cekkorupsi.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "cekkorupsi",
  "command": [
    "cekkorupsi",
    "korupsistats",
    "statkorupsi",
    "riwayatkorupsi"
  ],
  "category": "rpg",
  "desc": "check karein Stats & History corruption aap",
  "usage": ".cekkorupsi [@user]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/cekkorupsi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekkorupsi.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e8.js");
  
  const config = {
    name: "cekkorupsi",
    alias: ["korupsistats", "statkorupsi", "riwayatkorupsi"],
    category: "rpg",
    description: "Check karein aadad-o-shumar & History corruption aap",
    usage: ".cekkorupsi [@user]",
    example: ".cekkorupsi",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  function formatNumber(num) {
    return num?.toLocaleString("id-ID") || "0";
  }
  
  function formatDuration(ms) {
    const totalSec = Math.ceil(ms / 1000);
    const jam = Math.floor(totalSec / 3600);
    const menit = Math.floor((totalSec % 3600) / 60);
    const detik = totalSec % 60;
    if (jam > 0) return `${jam} jam ${menit} minute`;
    if (menit > 0) return `${menit} minute ${detik} second`;
    return `${detik} second`;
  }
  
  const APP_TIMEZONE = "Asia/Makassar";
  
  function formatDate(timestamp) {
    if (!timestamp) return "-";
    return new Date(timestamp).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: APP_TIMEZONE,
    }) + " WITA";
  }
  
  const KORUPSI_COOLDOWN_MS = 30 * 60 * 1000;
  
  function getGelar(totalKorupsi, totalTangkap) {
    if (!totalKorupsi || totalKorupsi === 0) return "🧑 Warga Honest";
    if (totalTangkap === 0 && totalKorupsi > 0) return "😈 Koruptor Slippery";
    const ratio = (totalTangkap || 0) / ((totalKorupsi || 0) + (totalTangkap || 0));
    if (totalKorupsi >= 500_000_000_000) return "👑 King Koruptor";
    if (totalKorupsi >= 100_000_000_000) return "🏛️ Pejabat Rakus";
    if (totalKorupsi >= 10_000_000_000) return "💼 Birokrat Rotten";
    if (totalKorupsi >= 1_000_000_000) return "🖊️ Penggarong Anggaran";
    if (totalKorupsi >= 50_000_000) return "🤏 Koruptor Berpengalaman";
    if (ratio > 0.5) return "🚨 Koruptor Ceroboh";
    return "🤏 Koruptor Pemula";
  }
  
  async function handler(m, { sock }) {
    const db = getDatabase();
  
    const botJid = sock.user?.id?.replace(/:.*@/, "@") || "";
    const mentionedTarget = m.mentionedJid?.[0];
    const target = (mentionedTarget && mentionedTarget !== botJid) ? mentionedTarget : m.sender;
  
    const user = db.getUser(target) || db.setUser(target);
    if (!user.rpg) user.rpg = {};
    if (!user.rpg.korupsi) user.rpg.korupsi = {};
  
    const k = user.rpg.korupsi;
    const now = Date.now();
    const nama = user.name || (target === m.sender ? m.pushName : null) || "Unknown";
    const nomorTag = target.split("@")[0];
  
    const diPenjara = k.penjaraUntil && now < k.penjaraUntil;
    const sisaPenjara = diPenjara ? k.penjaraUntil - now : 0;
  
    const onCooldown = k.lastKorupsi && (now - k.lastKorupsi) < KORUPSI_COOLDOWN_MS;
    const sisaCooldown = onCooldown ? KORUPSI_COOLDOWN_MS - (now - k.lastKorupsi) : 0;
  
    const totalBerhasil = k.totalBerhasil || 0;
    const totalTangkap = k.totalTangkap || 0;
    const totalAksi = totalBerhasil + totalTangkap;
    const totalKorupsi = k.totalKorupsi || 0;
    const winRate = totalAksi > 0 ? ((totalBerhasil / totalAksi) * 100).toFixed(1) : "0.0";
  
    const gelar = getGelar(totalKorupsi, totalTangkap);
  
    let statusBadge;
    if (diPenjara) {
      statusBadge = `🔒 *MEIN PRISON* (freely mein ${formatDuration(sisaPenjara)})`;
    } else if (onCooldown) {
      statusBadge = `⏳ *Cooldown* (${formatDuration(sisaCooldown)} dobara)`;
    } else {
      statusBadge = `✅ *Ready beraksi!*`;
    }
  
    const corner = "▣";
    const bullet = "-";
    const top    = `╭─${corner}「 🏛️ *Check karein CORRUPTION* 」`;
    const div    = `├────────────────────${corner}`;
    const bottom = `╰────────────────────${corner}`;
    const r = (label, val) => `│${bullet} *${label}* : ${val}`;
  
    let text = `${top}\n`;
    text += `│👤 *${nama}* (@${nomorTag})\n`;
    text += `│🎖️ Gelar: ${gelar}\n`;
    text += `${div}\n`;
    text += `${r("Status", statusBadge)}\n`;
    text += `${div}\n`;
    text += `${r("Total Action", `${formatNumber(totalAksi)}x`)}\n`;
    text += `${r("✅ Success", `${formatNumber(totalBerhasil)}x`)}\n`;
    text += `${r("🚨 Caught", `${formatNumber(totalTangkap)}x`)}\n`;
    text += `${r("📊 Win Rate", `${winRate}%`)}\n`;
    text += `${div}\n`;
    text += `${r("💰 Total Dikorupsi", `Rp ${formatNumber(totalKorupsi)}`)}\n`;
    text += `${r("📅 Corruption Aakhri", formatDate(k.lastKorupsi))}\n`;
  
    if (k.tangkapCount >= 3) {
      text += `${div}\n`;
      text += `│⚠️ *Warning Residivis*\n`;
      text += `│  Ho chuka ketahuan *${k.tangkapCount}x* — Penalty makin bhaari!\n`;
    }
  
    text += `${bottom}`;
  
    await sock.sendMessage(
      m.chat,
      { text, mentions: [target] },
      { quoted: m },
    );
  }
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
