// cr: Abdul MD
// maker/fakech — ek file: metadata + code feature (gabungan se engine1/plugins/maker/fakech.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "fch",
  "command": [
    "fch",
    "chmaker"
  ],
  "category": "maker",
  "desc": "banayein Image Profile Channel WhatsApp Fake ke sath sentuhan Idol",
  "usage": ".fakech name|followers|desc|date (Image par reply karein)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/fakech", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakech.js'
  const module = { exports: {} }; const exports = module.exports;
  const axios = require('axios');
  const FormData = require('form-data');
  
  const pluginConfig = {
      name: ['fakechannel', 'fakech'],
      alias: ['fch', 'chmaker'],
      category: 'maker',
      description: 'Bana raha tasveer Profile Channel WhatsApp Fake ke sath sentuhan Idol',
      usage: '.fakech name|followers|desc|date (reply karein tasveer)',
      example: '.fakech Abdul MD|1M|Official Channel|20/06/26',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  };
  
  async function handler(m, context) {
      // context taken se handler.js aap
      const { sock } = context;
      const prefix = m.prefix || '.';
      const command = m.command || 'fakech';
      
      // Mein handler.js aap, text baad command aam taur par maujood hai mein m.text ya m.args
      let bodyText = m.text || ""; 
      
      try {
          // Deteksi Media se paigham jo mein-reply ya paigham wo khud
          const q = m.quoted ? m.quoted : m;
          const mime = (q.msg || q).mimetype || '';
          const isImage = /image/.test(mime) || q.type === 'imageMessage';
  
          let args = bodyText ? bodyText.split('|').map(v => v.trim()) : [];
          let url, name, followers, desc, date;
  
          // 1. Validasi Text
          if (args.length < 4) {
              return m.reply(`*Konnichiwa!* ✨ Data abhi nahi Complete, *darling*!\n\n*Format:* \`${prefix + command} name|followers|desc|date\`\n*Misaal:* \`${prefix + command} Ai Abdul MD|2.5M|Official|20/06/26\``);
          }
  
          // 2. Tentukan Source Tasveer
          if (args.length >= 5 && args[0].startsWith('http')) {
              [url, name, followers, desc, date] = args;
          } else if (isImage) {
              [name, followers, desc, date] = args;
              m.react('⏳');
              
              // Istemal karein Function download default serialize Bot mein aap
              let buffer = await q.download().catch(() => null);
              if (!buffer) throw new Error('Nakaam downloading tasveer. Koshish karein bhejein repeat gambarnya!');
              
              url = await uploadToUguu(buffer);
              if (!url) throw new Error('Nakaam uploading tasveer server par.');
          } else {
              return m.reply(`*Gomen!* 🌸 Ai zaroorat hai Photo ke liye channelnya.\n\nMeherbani kar ke type karein perintahnya sath sath **Reply karein (Reply)** ek tasveer ya!`);
          }
  
          m.react('🌟');
          await m.reply(`*Konnichiwa!* 🌸✨\n\nAi ho raha mendesain Channel impianmu... Thora intezar karein! 🎤💖`);
  
          // 3. Eksekusi API
          let api = `https://api.zenzxz.my.id/maker/fakechannel?url=${encodeURIComponent(url)}&name=${encodeURIComponent(name)}&followers=${encodeURIComponent(followers)}&desc=${encodeURIComponent(desc)}&date=${encodeURIComponent(date)}`;
          
          const response = await axios.get(api, { responseType: 'arraybuffer' });
          const resultBuffer = Buffer.from(response.data);
  
          const caption = `
  ╭━━━━━━━〔 🌟 *𝐂𝐇𝐀𝐍𝐍𝐄𝐋 𝐌𝐀𝐊𝐄𝐑* 🌟 〕━━━━━━━⬣
  ┃
  ┃ 🌸 *ꜰᴀᴋᴇ ᴄʜᴀɴɴᴇʟ ꜱᴜᴄᴄᴇꜱꜱ*
  ┃ ── 「 Abdul MD 𝐀𝐈 𝐄𝐃𝐈𝐓𝐈𝐎𝐍 」 ──
  ┃
  ┃ ✨ *Channel:* ${name}
  ┃ ✨ *Followers:* ${followers}
  ┃ ✨ *Status:* Sparkling Verified! 🎤
  ┃
  ╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━⬣
  
  💖 *Your channel looks amazing, darling!* 💫
  > SeaPRST x Abdul MD Management`.trim();
  
          await sock.sendMessage(m.chat, { 
              image: resultBuffer, 
              caption: caption,
              mentions: [m.sender]
          }, { quoted: m });
  
          m.react('✅');
  
      } catch (e) {
          console.error(e);
          m.react('❌');
          return m.reply(`*Gomen ne...* 😭💔\nError: \`${e.message}\``);
      }
  }
  
  async function uploadToUguu(buffer) {
      try {
          const form = new FormData();
          form.append("files[]", buffer, "image.jpg");
          const { data } = await axios.post("https://uguu.se/upload", form, { 
              headers: form.getHeaders() 
          });
          return data?.files?.[0]?.url || null;
      } catch {
          return null;
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  };
  return module.exports
})
