// cr: Abdul MD
// tools/web2zip — ek file: metadata + code feature (gabungan se engine7/plugins/tools/web2zip.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "web2zip",
  "command": [
    "web2zip",
    "saveweb2zip"
  ],
  "category": "tools",
  "desc": "Copy karein website ban gaya file ZIP",
  "usage": ".web2zip <url>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 30,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/web2zip", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/web2zip.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const COPY_API = 'https://copier.saveweb2zip.com/api';
  
  const pluginConfig = {
    name: 'web2zip',
    alias: ['saveweb2zip'],
    category: 'tools',
    description: 'Copy karein website ban gaya file ZIP',
    usage: '.web2zip <url>',
    example: '.web2zip https://example.com',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 3,
    isEnabled: true
  };
  
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  
  async function cloneSite(inputUrl) {
    const url = /^https?:\/\//i.test(inputUrl) ? inputUrl : `https://${inputUrl}`;
    const { data } = await axios.post(`${COPY_API}/copySite`, {
      url,
      renameAssets: true,
      saveStructure: true,
      alternativeAlgorithm: false,
      mobileVersion: false
    }, {
      timeout: 30000,
      headers: {
        accept: '*/*',
        'content-type': 'application/json',
        origin: 'https://saveweb2zip.com',
        referer: 'https://saveweb2zip.com/'
      }
    });
    if (!data?.md5) throw new Error('Nakaam start kar raha hai Process cloning website.');
  
    for (let attempt = 0; attempt < 60; attempt++) {
      const { data: status } = await axios.get(`${COPY_API}/getStatus/${data.md5}`, {
        timeout: 15000,
        headers: { accept: '*/*', referer: 'https://saveweb2zip.com/' }
      });
      if (status?.isFinished) {
        if (status.errorCode && status.errorCode !== 0) throw new Error(status.errorText || `Error ${status.errorCode}`);
        return {
          url,
          files: status.copiedFilesAmount,
          downloadUrl: `${COPY_API}/downloadArchive/${status.md5 || data.md5}`
        };
      }
      await delay(2000);
    }
    throw new Error('Timeout, Process cloning bohot zyada purana.');
  }
  
  async function handler(m, { sock, text }) {
    const input = text?.trim();
    if (!input) return m.reply('🌐 *WEB2ZIP*\n\nSend karein link website jo chahte hain dicopy.\n\nExample:\n.web2zip https://example.com');
    try {
      await m.react?.('🌐');
      const result = await cloneSite(input);
      const safeName = result.url.replace(/^https?:\/\//i, '').replace(/[^a-z0-9._-]+/gi, '_').slice(0, 80) || 'website';
      await sock.sendMessage(m.chat, {
        document: { url: result.downloadUrl },
        mimetype: 'application/zip',
        fileName: `${safeName}.zip`,
        caption: `╭───┈ *WEB CLONER* ┈───\n│ 🌐 *URL:* ${result.url}\n│ 📂 *Total File:* ${result.files ?? '-'}\n│ 💾 *Status:* Kamyab\n╰─────────────────────`
      }, { quoted: m });
      await m.react?.('✅');
    } catch (err) {
      console.error('[web2zip]', err);
      await m.react?.('❌');
      return m.reply(`❌ Nakaam copy kar raha hai website: ${err.message}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
