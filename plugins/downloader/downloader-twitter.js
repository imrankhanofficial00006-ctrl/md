// cr: Abdul MD
// downloader/downloader-twitter — ek file: metadata + code feature (gabungan se engine2/plugins/downloader/downloader-twitter.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "tw",
    "xdl"
  ],
  "category": "downloader",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature tw (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/downloader").split('\\').join('/')
module.exports = __hm.plugin("downloader/downloader-twitter", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/downloader-twitter.js'
  const __hmExports = {};
  /**
   ╔══════════════════════
        ⧉  [Twitter] — [downloader]
  ╚══════════════════════
  
    ✺ Type     : Plugin ESM
    ✺ Creator  : Abdul MD
    ✺ Scrape      : 
    [ https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d ]
    ✺ Scrape Maker : Abdul MD
    ✺ Note    : Only Video download
  */
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      try {
          if (!text) {
              return m.reply(`*Misaal: ${usedPrefix + command} https://x.com/...*`);
          }
  
          await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });
  
          const body = new URLSearchParams({
              q: text,
              lang: 'id',
              cftoken: ''
          });
  
          const res = await fetch('https://savetwitter.net/api/ajaxSearch', {
              method: 'POST',
              headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
                  'Content-Type': 'application/x-www-form-urlencoded',
                  'X-Requested-With': 'XMLHttpRequest',
                  'Origin': 'https://savetwitter.net',
                  'Referer': 'https://savetwitter.net/id3'
              },
              body
          });
  
          const json = await res.json();
          const html = json?.data;
  
          if (!html) throw new Error('savetwitter unavailable');
  
          const title = html.match(/<h3>(.*?)<\/h3>/)?.[1]?.trim() || 'Twitter Video';
          const duration = html.match(/<p>(\d+:\d+)<\/p>/)?.[1] || '-';
          const thumbnail = html.match(/<img src="([^"]+)"/)?.[1];
  
          const mp4 = [...html.matchAll(/href="(https:\/\/dl\.snapcdn\.app\/get\?token=[^"]+)".*?MP4\s*\(([^)]+)\)/g)]
              .map(v => ({
                  quality: v[2],
                  url: v[1]
              }));
  
          if (!mp4.length) throw new Error('no mp4 from savetwitter');
  
          const best = mp4[0];
  
          let caption = `*🐦 Twitter Downloader*\n\n`;
          caption += `*📌 Unwan:* ${title}\n`;
          caption += `*⏱️ Duration:* ${duration}\n`;
          caption += `*🎞️ Quality:* ${best.quality}\n`;
  
          const dlMod = require('../../lib/downloader.js');
          const { buffer: vidBuf } = await dlMod.fetchBuffer(best.url);
          await dlMod.sendBuffer(conn, m.chat, m, vidBuf, 'video', { filename: 'twitter.mp4', caption });
  
      } catch (e) {
          try {
              const { fetchAndSend } = require('../../lib/mediadl.js');
              await fetchAndSend(conn, m.chat, m, text.trim(), { audio: false, max: 3, caption: '*🐦 Twitter Downloader*' });
          } catch (e2) {
              await m.reply(`*Twitter download fail 🍂*\n\n${e2.message || e.message}`);
          }
      } finally {
          await conn.sendMessage(m.chat, { react: { text: '', key: m.key } });
      }
  };
  
  handler.help = ['twitter'];
  handler.tags = ['downloader'];
  handler.command = /^(twitter|tw|xdl)$/i;
  handler.limit = true;
  handler.register = false; // true na agar maujood hai feature register ya list Bot mein mu.
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
