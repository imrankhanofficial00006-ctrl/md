// cr: Abdul MD
// owner/otp — ek file: metadata + code feature (gabungan se engine7/plugins/owner/otp.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "abdul-otp",
  "command": [
    "abdul-otp",
    "otpmenu",
    "otplayanan",
    "otpprofile",
    "otporder",
    "otpgetorder",
    "otpsms",
    "otpcancel",
    "otpcancelsms"
  ],
  "category": "owner",
  "desc": "Layanan OTP Abdul MD ke sath API aur key jo moved ke config Abdul MD",
  "usage": ".otpmenu / .otplayanan / .otporder <id> / .otpgetorder <id> / .otpsms <id> / .otpcancel <id>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 2,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/otp", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/otp.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { config, httpRequest } = require("../../lib/ext/src/lib/haimiya-bridge.js");
  const fs = __hmDef(require("node:fs/promises"));
  const path = __hmDef(require("node:path"));
  
  const pluginConfig = {
    name: "abdul-otp",
    alias: [
      "otpmenu",
      "otplayanan",
      "otpprofile",
      "otporder",
      "otpgetorder",
      "otpsms",
      "otpcancel",
      "otpcancelsms",
    ],
    category: "owner",
    description: "Layanan OTP Abdul MD ke sath API aur key jo moved ke config Abdul MD",
    usage: ".otpmenu / .otplayanan / .otporder <id> / .otpgetorder <id> / .otpsms <id> / .otpcancel <id>",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 2,
    energi: 0,
    isEnabled: true,
  };
  
  const otpUrl = (pathName, extra = "") => {
    const { baseUrl, apiKey } = config.riooApi.otp;
    return `${baseUrl.replace(/\/$/, "")}/${pathName}/${encodeURIComponent(apiKey)}${extra}`;
  };
  
  async function api(pathName, extra = "") {
    const data = await httpRequest(otpUrl(pathName, extra), "json");
    if (!data) throw new Error("API OTP nahi merespons.");
    if (data.success === false || data.succes === false) {
      throw new Error(data?.data?.messages || data?.message || "Request OTP Failed.");
    }
    return data;
  }
  
  function formatMoney(value) {
    const n = Number(value);
    return Number.isFinite(n) ? n.toLocaleString("id-ID") : String(value ?? "-");
  }
  
  async function handler(m) {
    const command = (m.command || m.args.shift?.() || "otpmenu").toLowerCase();
    try {
      if (command === "otpmenu") {
        return m.reply(`*L A Y A N A N  O T P*\n\n• ${m.prefix}otpprofile — check karein Profile & balance\n• ${m.prefix}otplayanan — list layanan\n• ${m.prefix}otporder <id> — order layanan\n• ${m.prefix}otpgetorder <id> — detail order\n• ${m.prefix}otpsms <id> — check karein detail SMS/order\n• ${m.prefix}otpcancel <id> — cancel karein order\n• ${m.prefix}otpcancelsms — clean karein data OTP local`);
      }
  
      if (command === "otpprofile") {
        const res = await api("get-profile");
        const d = res.data?.data || res.data || {};
        return m.reply(`*GET PROFILE*\n\n》 Username: ${d.username ?? "-"}\n》 Balance: Rp ${formatMoney(d.saldo)}\n》 Email: ${d.email ?? "-"}`);
      }
  
      if (command === "otplayanan") {
        const res = await api("get-services");
        const list = res.data?.data || res.data || [];
        const rows = Array.isArray(list) ? list : [];
        if (!rows.length) return m.reply("Nahi maujood hai layanan OTP jo Available.");
        return m.reply(`*LIST LAYANAN OTP*\n\n${rows.map(x => `• ID: ${x.id}\n  ${x.name}\n Price: Rp${formatMoney(x.price)}`).join("\n\n")}`);
      }
  
      const id = m.args[0];
      if (["otporder", "otpgetorder", "otpsms", "otpcancel"].includes(command) && !id) {
        return m.reply(`Daalein ID. Misaal: ${m.prefix}${command} 14`);
      }
  
      if (command === "otporder") {
        const res = await api("set-orders", `/${encodeURIComponent(id)}`);
        const d = res.data?.data || res.data || {};
        return m.reply(`*DETAIL ORDER OTP*\n\n• Order ID: ${d.order_id ?? "-"}\n• App ID: ${d.aplikasi_id ?? "-"}\n• Number: ${d.number ?? "-"}\n• Status: ${d.status ?? "-"}\n• SMS: ${d.sms ?? "-"}\n• Status SMS: ${d.status_sms ?? "-"}\n• Qeemat: Rp${formatMoney(d.price)}\n• Balance aakhri: Rp${formatMoney(d.last_saldo)}\n• Banaya gaya: ${d.created_at ?? "-"}\n• App: ${d.aplikasi_name ?? "-"}`);
      }
  
      if (command === "otpgetorder" || command === "otpsms") {
        const res = await api("set-orders", `/${encodeURIComponent(id)}`);
        const d = res.data?.data || res.data || {};
        return m.reply(`*DETAIL OTP*\n\n• Order ID: ${d.order_id ?? "-"}\n• App ID: ${d.aplikasi_id ?? "-"}\n• Number: ${d.number ?? "-"}\n• Status: ${d.status ?? "-"}\n• SMS: ${d.sms ?? "-"}\n• Status SMS: ${d.status_sms ?? "-"}\n• Banaya gaya: ${d.created_at ?? "-"}\n• App: ${d.aplikasi_name ?? "-"}`);
      }
  
      if (command === "otpcancel") {
        await api("cancle-orders", `/${encodeURIComponent(id)}`);
        return m.reply(`✅ Order *${id}* kamyab requested ke liye cancelled.`);
      }
  
      if (command === "otpcancelsms") {
        const dir = path.resolve("database/haimiya-otp");
        try { await fs.rm(dir, { recursive: true, force: true }); } catch {}
        await fs.mkdir(dir, { recursive: true });
        return m.reply("✅ Data OTP local cleaned.");
      }
  
      return m.reply(`Istemal karein *${m.prefix}otpmenu* ke liye dekh raha hai menu OTP.`);
    } catch (error) {
      return m.reply(`❌ OTP Error: ${error.message}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
