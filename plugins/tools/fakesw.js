// cr: Abdul MD
// tools/fakesw — ek file: metadata + code feature (gabungan se engine7/plugins/tools/fakesw.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakesw",
  "command": [
    "fakesw",
    "fsw",
    "swfake"
  ],
  "category": "tools",
  "desc": "Generate Image Fake Status WhatsApp",
  "usage": ".fakesw sw|views|caption (Reply Image)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/fakesw", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakesw.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "fakesw",
    alias: ["fsw", "swfake"],
    category: "tools",
    description: "Generate tasveer Fake Status WhatsApp",
    usage: ".fakesw sw|views|caption (Reply Tasveer)",
    example: ".fakesw My Contact|1250|Dobara chill ye (ke sath reply Image)",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  // Function madad upload tasveer baghair zaroorat hai package izafi (murni Axios + Buffer)
  async function uploadImageBuffer(buffer) {
    // Option 1: Tmpfiles via Axios
    try {
      const FormData = (await import('form-data')).default;
      const form = new FormData();
      form.append('file', buffer, { filename: 'image.jpg' });
  
      const res = await axios.post('https://tmpfiles.org/api/v1/upload', form, {
        headers: form.getHeaders()
      });
      if (res.data?.data?.url) {
        return res.data.data.url.replace('tmpfiles.org/', 'tmpfiles.org/dl/');
      }
    } catch (e) {}
  
    // Option 2: Catbox via Axios
    try {
      const FormData = (await import('form-data')).default;
      const form = new FormData();
      form.append('reqtype', 'fileupload');
      form.append('fileToUpload', buffer, { filename: 'image.jpg' });
  
      const res = await axios.post('https://catbox.moe/user/api.php', form, {
        headers: form.getHeaders()
      });
      if (res.data && typeof res.data === 'string' && res.data.startsWith('http')) {
        return res.data.trim();
      }
    } catch (e) {}
  
    throw new Error('Sab server uploader nakaam merespon.');
  }
  
  async function handler(m, { sock, text, command, prefix }) {
    if (!text || !text.includes('|')) {
      return await sock.sendMessage(
        m.chat,
        {
          text: `⚠️ *Format Ghalat*\n\n📌 *Reply Tasveer di WA:*\nReply tasveer ke sath caption:\n\`${prefix || '.'}${command} Naam|Views|Caption\`\n\n📌 *Istemal karein URL Tasveer:*\n\`${prefix || '.'}${command} Naam|URL_Gambar|Views|Caption\``,
        },
        { quoted: m }
      );
    }
  
    const args = text.split('|').map(a => a.trim());
    let sw, img, views, caption;
  
    // Agar user reply/bhejein tasveer seedha mein WA
    if (m.isMedia || m.hasQuotedMedia) {
      if (args.length < 3) {
        return await sock.sendMessage(
          m.chat,
          { text: `⚠️ *Parameter Kam*\nFormat reply tasveer: \`${prefix || '.'}${command} Naam|Views|Caption\`` },
          { quoted: m }
        );
      }
      
      await m.react('⏰');
      
      try {
        const buffer = m.isQuoted ? await m.quoted.download() : await m.download();
        if (!buffer) throw new Error('Nakaam downloading tasveer se WA.');
  
        // Upload tasveer use kar raha hai Function axios fallback
        img = await uploadImageBuffer(buffer);
  
        sw = args[0];
        views = args[1];
        caption = args[2];
      } catch (e) {
        console.error('[FAKESW UPLOAD ERROR]', e);
        await m.react('❌');
        return await sock.sendMessage(
          m.chat, 
          { text: `❌ *Nakaam Upload Tasveer:* ${e.message}` }, 
          { quoted: m }
        );
      }
    } else {
      // Format manual ke sath URL
      if (args.length < 4) {
        return await sock.sendMessage(
          m.chat,
          { text: `⚠️ *Parameter Kam*\nFormat manual: \`${prefix || '.'}${command} Naam|URL_Gambar|Views|Caption\`` },
          { quoted: m }
        );
      }
      sw = args[0];
      img = args[1];
      views = args[2];
      caption = args[3];
      await m.react('⏰');
    }
  
    try {
      const apiUrl = `https://kyzznekoo.zone.id/api/canvas/fakesw?sw=${encodeURIComponent(sw)}&img=${encodeURIComponent(img)}&views=${encodeURIComponent(views)}&caption=${encodeURIComponent(caption)}`;
  
      const response = await axios.get(apiUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36',
          'Content-Type': 'application/json'
        },
        responseType: 'arraybuffer'
      });
  
      const imageBuffer = Buffer.from(response.data, 'binary');
  
      await sock.sendMessage(
        m.chat,
        {
          image: imageBuffer,
          mimetype: 'image/png',
          caption: `✅ *Fake SW Canvas Nateeja*\n\n👤 *Naam:* ${sw}\n👁️ *Views:* ${views}\n💬 *Caption:* ${caption}`,
        },
        { quoted: m }
      );
  
      await m.react('✅');
    } catch (err) {
      console.error('[FAKE SW ERROR]', err);
      await m.react('❌');
      
      await sock.sendMessage(
        m.chat,
        {
          text: `❌ *Nakaam bana raha tasveer Fake SW*\n\n> ${err.message}`,
        },
        { quoted: m }
      );
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
