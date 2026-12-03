// cr: Abdul MD
// tools/bandingkan-hp — ek file: metadata + code feature (gabungan se engine3/plugins/tools/bandingkan-hp.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "bandingkan-hp",
  "command": [
    "bandingkan-hp",
    "bandingkanhp",
    "comparehp"
  ],
  "category": "tools",
  "desc": "Membandingkan dua spesifikasi smartphone se Carisinyal.",
  "usage": ".bandingkan-hp <hp1> | <hp2>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/bandingkan-hp", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bandingkan-hp.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const cheerio = __hmNs(require("cheerio"));
  const crypto = __hmDef(require("crypto"));
  const { generateWAMessageFromContent, generateWAMessage, jidNormalizedUser } = require("../../lib/ext/src/lib/baileys.js");
  
  const pluginConfig = {
      name: 'bandingkan-hp',
      alias: ['bandingkanhp', 'comparehp'],
      category: 'tools',
      description: 'Membandingkan dua spesifikasi smartphone se Carisinyal.',
      usage: '.bandingkan-hp <hp1> | <hp2>',
      example: '.bandingkan-hp oppo a3s | vivo y91',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 2,
      isEnabled: true
  };
  
  async function request(url) {
      const { data } = await axios.get(url, {
          headers: { "User-Agent": "Mozilla/5.0" }
      });
      return data;
  }
  
  function normalize(text = "") {
      return text.toLowerCase().replace(/[^a-z0-9]/g, "");
  }
  
  function score(title, query) {
      const t = normalize(title);
      const q = normalize(query);
      let s = 0;
      if (t === q) s += 100;
      if (t.includes(q)) s += 80;
      if (q.includes(t)) s += 60;
      const words = q.match(/[a-z]+|\d+/g) || [];
      for (const w of words) if (t.includes(w)) s += 10;
      return s;
  }
  
  async function getPhoneList() {
      const html = await request("https://carisinyal.com/compare/");
      const $ = cheerio.load(html);
      const list = [];
  
      $('select[name="hp_1"] option').each((_, el) => {
          const id = $(el).attr("value");
          const title = $(el).text().trim();
          if (id && title) list.push({ id, title });
      });
  
      return list;
  }
  
  function bestMatch(list, query) {
      let best = null;
      let bestScore = -1;
      for (const item of list) {
          const s = score(item.title, query);
          if (s > bestScore) {
              bestScore = s;
              best = item;
          }
      }
      return best;
  }
  
  function extractCell($, cell) {
      const img = cell.find("img").first();
      if (img.length) {
          return img.attr("src") || img.attr("data-src") || null;
      }
  
      const items = cell.find("li");
      if (items.length) {
          return items
              .map((_, li) => $(li).text().replace(/\s+/g, " ").trim())
              .get()
              .join("; ");
      }
  
      return cell.text().replace(/\s+/g, " ").trim();
  }
  
  async function fetchCompare(id1, id2) {
      const html = await request(`https://carisinyal.com/compare/?hp_1=${id1}&hp_2=${id2}`);
      const $ = cheerio.load(html);
  
      const sections = [];
      let current = { section: "GENERAL", rows: [] };
  
      $(".ct-text-block, .ct-new-columns").each((_, el) => {
          const node = $(el);
  
          if (node.hasClass("ct-text-block")) {
              if (node.closest(".ct-new-columns").length > 0) return;
              const title = node.text().trim();
              if (!title) return;
              if (current.rows.length) sections.push(current);
              current = { section: title, rows: [] };
              return;
          }
  
          const cells = node.children(".ct-div-block");
          if (cells.length < 3) return;
  
          const label = cells.eq(0).text().replace(/\s+/g, " ").trim();
          const value1 = extractCell($, cells.eq(1));
          const value2 = extractCell($, cells.eq(2));
  
          if (!value1 && !value2) return;
  
          current.rows.push({ label: label || null, value1, value2 });
      });
  
      if (current.rows.length) sections.push(current);
  
      return sections;
  }
  
  async function handler(m, { sock, text }) {
      if (!text || !text.includes('|')) {
          return m.reply(
              `⚖️ *Feature COMPARISON HP*\n\n` +
              `Feature ye hoga membantumu membandingkan spesifikasi dua *smartphone* directly agar aap sakta hai select kar raha hai kahan jo Best!\n\n` +
              `*USE KARNE KA TAREEQA:*\n` +
              `- Type karein \`${m.prefix}bandingkan-hp <hp pertama> | <hp kedua>\`\n` +
              `- Misaal: \`${m.prefix}bandingkan-hp iphone 13 | samsung s22\`\n\n` +
              `_Pastikan aap use kar raha hai Sign Line straight (|) ke taur par pemisah darmiyan dua naam HP wo ya!_`
          );
      }
  
      try {
          await m.react('🕕');
  
          const [query1, query2] = text.split('|').map(v => v.trim());
          if (!query1 || !query2) {
              await m.react('❌');
              return m.reply(`❌ *FORMAT Ghalat*\n\nMake sure karein aap entering dua naam Mobile Phone ke sath pemisah Sign vertikal (|).`);
          }
  
          const list = await getPhoneList();
          const phone1 = bestMatch(list, query1);
          const phone2 = bestMatch(list, query2);
  
          if (!phone1 || !phone2) {
              await m.react('❌');
              let errStr = `❌ *HP Nahi Mila*\n\n`;
              if (!phone1) errStr += `- *${query1}* nahi mila database mein.\n`;
              if (!phone2) errStr += `- *${query2}* nahi mila database mein.\n`;
              errStr += `\nPlease koshish karein Word key jo different.`;
              return m.reply(errStr);
          }
  
          const sections = await fetchCompare(phone1.id, phone2.id);
  
          const images = [];
          for (const sec of sections) {
              for (const row of sec.rows) {
                  if (typeof row.value1 === 'string' && row.value1.startsWith("http")) {
                      images.push(row.value1);
                      row.value1 = "📸 (Check karein Album)";
                  }
                  if (typeof row.value2 === 'string' && row.value2.startsWith("http")) {
                      if (!images.includes(row.value2)) images.push(row.value2);
                      row.value2 = "📸 (Check karein Album)";
                  }
              }
          }
  
          let caption = `⚖️ *COMPARISON SMARTPHONE*\n\n`;
          caption += `📱 *HP 1:* ${phone1.title}\n`;
          caption += `📱 *HP 2:* ${phone2.title}\n\n`;
  
          for (const sec of sections) {
              caption += `✨ *${sec.section.toUpperCase()}*\n`;
              for (const row of sec.rows) {
                  if (!row.label) continue;
                  caption += `🔹 *${row.label}:*\n`;
                  caption += `  - *1:* ${row.value1}\n`;
                  caption += `  - *2:* ${row.value2}\n`;
              }
              caption += `\n`;
          }
  
          caption += `🔗 *Source:* Carisinyal`;
  
          await m.reply(caption);
  
          if (images.length > 0) {
              const opener = generateWAMessageFromContent(
                  m.chat,
                  {
                      messageContextInfo: { messageSecret: crypto.randomBytes(32) },
                      albumMessage: {
                          expectedImageCount: images.length,
                          expectedVideoCount: 0,
                      },
                  },
                  {
                      userJid: jidNormalizedUser(sock.user.id),
                      quoted: m,
                      upload: sock.waUploadToServer,
                  }
              );
  
              await sock.relayMessage(opener.key.remoteJid, opener.message, {
                  messageId: opener.key.id,
              });
  
              for (const imgUrl of images) {
                  const msg = await generateWAMessage(opener.key.remoteJid, { image: { url: imgUrl } }, {
                      upload: sock.waUploadToServer,
                  });
  
                  msg.message.messageContextInfo = {
                      messageSecret: crypto.randomBytes(32),
                      messageAssociation: {
                          associationType: 1,
                          parentMessageKey: opener.key,
                      },
                  };
  
                  await sock.relayMessage(msg.key.remoteJid, msg.message, {
                      messageId: msg.key.id,
                  });
              }
          }
  
          await m.react('✅');
  
      } catch (e) { globalThis.__haimiyaCatch?.(e);
          console.error(e);
          await m.react('❌');
          m.reply(`❌ *Nakaam FETCH KAR RAHA HAI DATA*\n\nSorry, System experiencing Issue waqt trying membandingkan HP se *Carisinyal*. Meherbani kar ke dobara koshish karein baad mein.`);
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
