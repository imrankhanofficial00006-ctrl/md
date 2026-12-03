// cr: Abdul MD
// tools/web2pdf — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "web2pdf",
    "url2pdf",
    "html2pdf",
    "webtopdf"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature web2pdf",
  "usage": ".web2pdf <url>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/web2pdf", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/web2pdf.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text) {
          return m.reply(`📄 *WEB TO PDF CONVERTER*\n\nChange karein Page website ban gaya Document PDF!\nMisaal:\n${usedPrefix + command} https://wikipedia.org`);
      }
  
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
  
          let url = text.trim();
          if (!url.startsWith('http://') && !url.startsWith('https://')) url = 'https://' + url;
  
          let pdfApi = `https://api.html2pdf.app/v1/generate?url=${encodeURIComponent(url)}&apiKey=public`;
          let res = await fetch(pdfApi);
  
          if (!res.ok) {
              // Fallback to webtopdf render service
              pdfApi = `https://webtopdf.xyz/api/pdf?url=${encodeURIComponent(url)}`;
              res = await fetch(pdfApi);
          }
  
          if (!res.ok) throw new Error(`Nakaam mengonversi web ke PDF (Status ${res.status})`);
  
          let pdfBuffer = await res.buffer();
          if (!pdfBuffer || pdfBuffer.length < 500) throw new Error("Document PDF jo dihasilkan khali.");
  
          let host = new URL(url).hostname;
          let fileName = `Web_${host}_${Date.now()}.pdf`;
  
          let caption = `📄 *WEB TO PDF Kamyab*\n\n`;
          caption += `🔗 *URL:* ${url}\n`;
          caption += `✅ *Request by:* ${m.pushName || 'User'}`;
  
          await conn.sendMessage(m.chat, {
              document: pdfBuffer,
              fileName: fileName,
              mimetype: 'application/pdf',
              caption: caption
          }, { quoted: m });
  
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
  
      } catch (e) {
          console.error(e);
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          m.reply(`❌ *Web2PDF Nakaam*\nError: ${e.message}`);
      }
  };
  
  handler.help = ['web2pdf <url>', 'url2pdf <url>'];
  handler.tags = ['tools'];
  handler.command = /^(web2pdf|url2pdf|html2pdf|webtopdf)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
