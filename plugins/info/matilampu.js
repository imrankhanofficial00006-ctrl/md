// cr: Abdul MD
// info/matilampu — ek file: metadata + code feature (gabungan se engine8/plugins/info/matilampu.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "matilampu",
  "command": [
    "matilampu",
    "pln",
    "gangguan",
    "listrik"
  ],
  "category": "info",
  "desc": "check karein info Issue/Dead Lamp PLN poore Indonesia",
  "usage": ".matilampu <kota/wilayah>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 15,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/info").split('\\').join('/')
module.exports = __hm.plugin("info/matilampu", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/matilampu.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fetch = __hmDef(require("node-fetch"));
  
  const pluginConfig = {
    name: "matilampu",
    alias: ["pln", "gangguan", "listrik"],
    category: "info",
    description: "Check karein info Issue/Dead Lamp PLN mein tamam Indonesia",
    usage: ".matilampu <kota/wilayah>",
    example: ".matilampu Jakarta South",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 15,
    energi: 0,
    isEnabled: true,
    skipRegistration: false,
  };
  
  const PLN_REGIONS = {
    jakarta: "DKI Jakarta",
    "jakarta pusat": "DKI Jakarta - Jakarta Pusat",
    "jakarta selatan": "DKI Jakarta - Jakarta South",
    "jakarta barat": "DKI Jakarta - Jakarta West",
    "jakarta timur": "DKI Jakarta - Jakarta East",
    "jakarta utara": "DKI Jakarta - Jakarta North",
    bogor: "Jawa West - Bogor",
    bandung: "Jawa West - Bandung",
    bekasi: "Jawa West - Bekasi",
    depok: "Jawa West - Depok",
    cirebon: "Jawa West - Cirebon",
    tasikmalaya: "Jawa West - Tasikmalaya",
    tangerang: "Banten - Tangerang",
    "tangerang selatan": "Banten - Tangerang South",
    serang: "Banten - Attack",
    semarang: "Jawa Middle - Semarang",
    solo: "Jawa Middle - Solo",
    surakarta: "Jawa Middle - Surakarta",
    yogyakarta: "DI Yogyakarta",
    jogja: "DI Yogyakarta",
    surabaya: "Jawa East - Surabaya",
    malang: "Jawa East - Malang",
    sidoarjo: "Jawa East - Sidoarjo",
    gresik: "Jawa East - Gresik",
    medan: "Sumatera North - Medan",
    palembang: "Sumatera South - Palembang",
    pekanbaru: "Riau - Pekanbaru",
    padang: "Sumatera West - Field",
    banda_aceh: "Aceh - Banda Aceh",
    lampung: "Lampung - Bandar Lampung",
    batam: "Kepulauan Riau - Batam",
    balikpapan: "Kalimantan East - Balikpapan",
    samarinda: "Kalimantan East - Samarinda",
    pontianak: "Kalimantan West - Pontianak",
    banjarmasin: "Kalimantan South - Banjarmasin",
    makassar: "Sulawesi South - Makassar",
    manado: "Sulawesi North - Manado",
    palu: "Sulawesi Middle - Hammer",
    bali: "Bali - Denpasar",
    denpasar: "Bali - Denpasar",
    mataram: "Nusa Tenggara West - Mataram",
    kupang: "Nusa Tenggara East - Kupang",
    jayapura: "Papua - Jayapura",
    manokwari: "Papua West - Manokwari",
    ambon: "Maluku - Ambon",
  };
  
  const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
  
  async function editMsg(sock, chat, key, text) {
    await sock.sendMessage(chat, { text, edit: key });
  }
  
  function normalizeQuery(q) {
    return q.toLowerCase().trim().replace(/\s+/g, " ");
  }
  
  function findRegion(query) {
    const q = normalizeQuery(query);
    if (PLN_REGIONS[q]) return PLN_REGIONS[q];
    for (const [key, val] of Object.entries(PLN_REGIONS)) {
      if (q.includes(key) || key.includes(q)) return val;
    }
    return null;
  }
  
  function buildProgressBar(step, total = 4) {
    const filled = "█".repeat(step);
    const empty = "░".repeat(total - step);
    const percent = Math.round((step / total) * 100);
    return `[${filled}${empty}] ${percent}%`;
  }
  
  function buildStatusIcon(status) {
    const s = (status || "").toLowerCase();
    if (s.includes("selesai") || s.includes("normal") || s.includes("pulih")) return "✅";
    if (s.includes("proses") || s.includes("berlangsung") || s.includes("perbaikan")) return "🔧";
    if (s.includes("direncanakan") || s.includes("jadwal") || s.includes("planned")) return "📅";
    return "⚠️";
  }
  
  function formatDate(dateStr) {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr);
      return d.toLocaleString("id-ID", {
        day: "2-digit", month: "long", year: "numeric",
        hour: "2-digit", minute: "2-digit", timeZone: "Asia/Makassar",
      }) + " WITA";
    } catch {
      return dateStr;
    }
  }
  
  async function fetchGangguanPLN(wilayah) {
    const results = [];
    const keyword = encodeURIComponent(wilayah);
    const stripHtml = (s) =>
      s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").trim();
  
    const plnUrls = [
      `https://www.pln.co.id/pelanggan/gangguan-listrik?search=${keyword}`,
      `https://web.pln.co.id/pelanggan/gangguan-listrik?search=${keyword}`,
    ];
  
    for (const url of plnUrls) {
      try {
        const res = await fetch(url, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
              "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
            Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "id-ID,id;q=0.9,en;q=0.8",
            "Cache-Control": "no-cache",
            Referer: "https://www.pln.co.id/",
          },
          timeout: 10000,
        });
  
        if (!res.ok) continue;
  
        const html = await res.text();
        const lower = html.toLowerCase();
        const hasContent =
          html.includes("gangguan") || html.includes("padam") || html.includes("pemeliharaan");
        const isJsSkeleton =
          html.length < 3000 ||
          (lower.includes("__next") && !hasContent) ||
          (lower.includes("react") && !hasContent);
  
        if (isJsSkeleton) continue;
  
        if (
          lower.includes("tidak ada gangguan") ||
          lower.includes("tidak ditemukan") ||
          lower.includes("no data") ||
          lower.includes("data tidak tersedia")
        ) {
          return { success: true, source: "PLN.co.id", data: [], noGangguan: true };
        }
  
        const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
        let rowMatch;
        let count = 0;
        while ((rowMatch = rowRegex.exec(html)) !== null && count < 5) {
          const cells = [];
          let tdMatch;
          const tdRe = /<td[^>]*>([\s\S]*?)<\/td>/gi;
          while ((tdMatch = tdRe.exec(rowMatch[1])) !== null) {
            cells.push(stripHtml(tdMatch[1]));
          }
          if (cells.length >= 3 && cells[0].length > 3) {
            results.push({
              lokasi: cells[0] || "-",
              keterangan: cells[1] || "-",
              mulai: cells[2] || null,
              selesai: cells[3] || null,
              status: cells[4] || "Info PLN",
              unit: cells[5] || "-",
            });
            count++;
          }
        }
  
        if (results.length === 0) {
          const cardRegex =
            /class="[^"]*(?:card|gangguan|outage|padam)[^"]*"[^>]*>([\s\S]*?)<\/(?:div|article|section)>/gi;
          let cardMatch;
          while ((cardMatch = cardRegex.exec(html)) !== null && results.length < 5) {
            const text = stripHtml(cardMatch[1]);
            if (text.length > 20) {
              results.push({
                lokasi: wilayah,
                keterangan: text.slice(0, 200),
                mulai: null,
                selesai: null,
                status: "Info PLN",
                unit: "-",
              });
            }
          }
        }
  
        if (results.length > 0) {
          return { success: true, source: "PLN.co.id", data: results };
        }
      } catch (_) {
        continue;
      }
    }
  
    const nitterInstances = [
      `https://nitter.poast.org/pln_123`,
      `https://nitter.privacydev.net/pln_123`,
    ];
  
    for (const nitterUrl of nitterInstances) {
      try {
        const res = await fetch(nitterUrl, {
          headers: {
            "User-Agent": "Mozilla/5.0 (compatible; InfoBot/1.0)",
            Accept: "text/html",
          },
          timeout: 8000,
        });
  
        if (!res.ok) continue;
  
        const html = await res.text();
        const wilayahLower = wilayah.toLowerCase();
        const tweetRegex =
          /<div[^>]*class="[^"]*tweet-content[^"]*"[^>]*>([\s\S]*?)<\/div>/gi;
        let tweetMatch;
  
        while ((tweetMatch = tweetRegex.exec(html)) !== null && results.length < 3) {
          const text = stripHtml(tweetMatch[1]).trim();
          if (
            (text.toLowerCase().includes(wilayahLower) ||
              text.toLowerCase().includes("padam") ||
              text.toLowerCase().includes("gangguan")) &&
            text.length > 30
          ) {
            results.push({
              lokasi: wilayah,
              keterangan: text.slice(0, 300),
              mulai: null,
              selesai: null,
              status: "Info via @PLN_123",
              unit: "-",
            });
          }
        }
  
        if (results.length > 0) {
          return { success: true, source: "Twitter @PLN_123", data: results };
        }
      } catch (_) {
        continue;
      }
    }
  
    try {
      const searchUrl = `https://news.google.com/rss/search?q=mati+lampu+${keyword}+PLN&hl=id&gl=ID&ceid=ID:id`;
      const res = await fetch(searchUrl, {
        headers: { "User-Agent": "Mozilla/5.0" },
        timeout: 8000,
      });
  
      if (res.ok) {
        const xml = await res.text();
        const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
        const titleRegex = /<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/i;
        const descRegex = /<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>/i;
        const pubRegex = /<pubDate>([\s\S]*?)<\/pubDate>/i;
        let itemMatch;
  
        while ((itemMatch = itemRegex.exec(xml)) !== null && results.length < 3) {
          const item = itemMatch[1];
          const title = (item.match(titleRegex)?.[1] || "").trim();
          const desc = stripHtml(item.match(descRegex)?.[1] || "").trim();
          const pub = (item.match(pubRegex)?.[1] || "").trim();
  
          if (title.length > 5) {
            results.push({
              lokasi: wilayah,
              keterangan: title + (desc ? ` — ${desc.slice(0, 150)}` : ""),
              mulai: pub || null,
              selesai: null,
              status: "News Terkini",
              unit: "Google News",
            });
          }
        }
  
        if (results.length > 0) {
          return { success: true, source: "Google News", data: results };
        }
      }
    } catch (_) {}
  
    return { success: false, data: [] };
  }
  
  async function handler(m, { sock, args }) {
    const query = args.join(" ").trim();
  
    if (!query) {
      return m.reply(
        `❌ *Format ghalat hai!*\n\n` +
        `Istemal karein: \`${m.prefix}matilampu <kota/wilayah>\`\n\n` +
        `📌 *Misaal:*\n` +
        `› \`${m.prefix}matilampu Jakarta South\`\n` +
        `› \`${m.prefix}matilampu Bandung\`\n` +
        `› \`${m.prefix}matilampu Surabaya\`\n` +
        `› \`${m.prefix}matilampu Medan\`\n\n` +
        `💡 Supporting sab City bada Indonesia mein`
      );
    }
  
    const wilayah = query;
    const regionLabel = findRegion(query) || wilayah;
  
    const sent = await sock.sendMessage(
      m.chat,
      {
        text:
          `🔍 *ᴄᴇᴋ ɪɴꜰᴏ ᴍᴀᴛɪ ʟᴀᴍᴘᴜ ᴘʟɴ*\n\n` +
          `${buildProgressBar(0)}\n` +
          `> Start kar raha hai talash...`,
      },
      { quoted: m }
    );
  
    const msgKey = sent.key;
  
    await sleep(700);
    await editMsg(sock, m.chat, msgKey,
      `🔍 *ᴄᴇᴋ ɪɴꜰᴏ ᴍᴀᴛɪ ʟᴀᴍᴘᴜ ᴘʟɴ*\n\n` +
      `${buildProgressBar(1)}\n` +
      `> Contacting server PLN...`
    );
  
    await sleep(700);
    await editMsg(sock, m.chat, msgKey,
      `🔍 *ᴄᴇᴋ ɪɴꜰᴏ ᴍᴀᴛɪ ʟᴀᴍᴘᴜ ᴘʟɴ*\n\n` +
      `${buildProgressBar(2)}\n` +
      `> Fetch kar raha hai data Issue ke liye *${regionLabel}*...`
    );
  
    const result = await fetchGangguanPLN(wilayah);
  
    await sleep(500);
    await editMsg(sock, m.chat, msgKey,
      `🔍 *ᴄᴇᴋ ɪɴꜰᴏ ᴍᴀᴛɪ ʟᴀᴍᴘᴜ ᴘʟɴ*\n\n` +
      `${buildProgressBar(3)}\n` +
      `> Processing nateeja...`
    );
  
    await sleep(500);
  
    const now = new Date().toLocaleString("id-ID", {
      day: "2-digit", month: "long", year: "numeric",
      hour: "2-digit", minute: "2-digit", timeZone: "Asia/Makassar",
    });
  
    if (!result.success) {
      await editMsg(sock, m.chat, msgKey,
        `⚡ *ɪɴꜰᴏ ᴍᴀᴛɪ ʟᴀᴍᴘᴜ ᴘʟɴ*\n\n` +
        `╭┈┈⬡「 🔎 *ᴘᴇɴᴄᴀʀɪᴀɴ* 」\n` +
        `┃ 📍 Region : *${regionLabel}*\n` +
        `┃ 🕐 Waqt   : ${now} WITA\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `╭┈┈⬡「 ⚠️ *ɢᴀɢᴀʟ* 」\n` +
        `┃ Nahi sakta hai Connected server par PLN\n` +
        `┃ Koshish karein kuch waqt dobara\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `> Check karein seedha: pln.co.id/Customer/Issue-Electricity`
      );
      return;
    }
  
    if (result.noGangguan || result.data.length === 0) {
      await editMsg(sock, m.chat, msgKey,
        `⚡ *ɪɴꜰᴏ ᴍᴀᴛɪ ʟᴀᴍᴘᴜ ᴘʟɴ*\n\n` +
        `╭┈┈⬡「 🔎 *ᴘᴇɴᴄᴀʀɪᴀɴ* 」\n` +
        `┃ 📍 Region : *${regionLabel}*\n` +
        `┃ 🕐 Updated : ${now} WITA\n` +
        `┃ 🌐 Source : ${result.source || "PLN.co.id"}\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `╭┈┈⬡「 ✅ *sᴛᴀᴛᴜs* 」\n` +
        `┃ 🟢 Nahi maujood hai Issue Electricity\n` +
        `┃ jo Registered mein Region ye\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `> Info Official: pln.co.id/Customer/Issue-Electricity`
      );
      await m.react("✅");
      return;
    }
  
    const gangguanList = result.data;
    let gangguanText = "";
  
    gangguanList.forEach((item, i) => {
      const icon = buildStatusIcon(item.status);
      gangguanText +=
        `┃\n` +
        `┃ ${icon} *Issue #${i + 1}*\n` +
        `┃ 📍 Location : ${item.lokasi}\n` +
        `┃ 📝 Info    : ${item.keterangan}\n`;
      if (item.mulai) gangguanText += `┃ 🕐 Shuru karein   : ${formatDate(item.mulai)}\n`;
      if (item.selesai) gangguanText += `┃ 🕓 Estimasi: ${formatDate(item.selesai)}\n`;
      if (item.unit && item.unit !== "-") gangguanText += `┃ 🏢 Unit PLN: ${item.unit}\n`;
      gangguanText += `┃ 🔖 Status  : ${item.status}\n`;
    });
  
    await editMsg(sock, m.chat, msgKey,
      `⚡ *ɪɴꜰᴏ ᴍᴀᴛɪ ʟᴀᴍᴘᴜ ᴘʟɴ*\n\n` +
      `╭┈┈⬡「 🔎 *ᴘᴇɴᴄᴀʀɪᴀɴ* 」\n` +
      `┃ 📍 Region : *${regionLabel}*\n` +
      `┃ ⚠️ Issue : *${gangguanList.length} mila*\n` +
      `┃ 🕐 Updated: ${now} WITA\n` +
      `┃ 🌐 Source : ${result.source || "PLN.co.id"}\n` +
      `╰┈┈┈┈┈┈┈┈⬡\n\n` +
      `╭┈┈⬡「 ⚡ *ᴅᴀꜰᴛᴀʀ ɢᴀɴɢɢᴜᴀɴ* 」\n` +
      gangguanText +
      `╰┈┈┈┈┈┈┈┈⬡\n\n` +
      `╭┈┈⬡「 📞 *ᴋᴏɴᴛᴀᴋ ᴘʟɴ* 」\n` +
      `┃ 📱 Call Center : *123*\n` +
      `┃ 🌐 Website    : pln.co.id\n` +
      `┃ 📲 App : PLN Mobile\n` +
      `╰┈┈┈┈┈┈┈┈⬡\n\n` +
      `> Data bersumber seedha se ${result.source || "PLN.co.id"}`
    );
  
    await m.react("⚡");
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
