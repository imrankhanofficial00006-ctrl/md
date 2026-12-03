// cr: Abdul MD
// religi/ramadhan2027 — ek file: metadata + code feature (gabungan se engine7/plugins/religi/ramadhan2027.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "ramadhan2027",
  "command": [
    "ramadhan2027",
    "ramadan2027",
    "hitungramadhan2027"
  ],
  "category": "islam",
  "desc": "Calculating mundur Time ki taraf Month suci Ramadan 2027 ala Abdul MD",
  "usage": ".ramadhan2027",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/religi").split('\\').join('/')
module.exports = __hm.plugin("religi/ramadhan2027", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ramadhan2027.js'
  const __hmExports = {};
  const { generateWAMessageFromContent, proto, prepareWAMessageMedia } = require("@whiskeysockets/baileys");
  
  const pluginConfig = {
      name: 'ramadhan2027',
      primaryName: 'ramadhan2027',
      command: 'ramadhan2027',
      alias: ['ramadan2027', 'hitungramadhan2027'],
      category: 'islam',
      description: 'Calculating mundur waqt ki taraf mahina suci Ramadan 2027 ala Abdul MD',
      usage: '.ramadhan2027',
      example: '.ramadhan2027',
      isEnabled: true
  };
  
  async function getSafeImageBuffer(url) {
      try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 7000);
          const res = await fetch(url, { signal: controller.signal });
          clearTimeout(timeoutId);
          if (!res.ok) throw new Error('Nakaam fetch');
          const arrayBuffer = await res.arrayBuffer();
          return Buffer.from(arrayBuffer);
      } catch (err) {
          const fallbackUrl = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80";
          const resFallback = await fetch(fallbackUrl);
          const bufferFallback = await resFallback.arrayBuffer();
          return Buffer.from(bufferFallback);
      }
  }
  
  async function handler(m, { sock }) {
      const chatId = m.chat;
  
      const targetDate = new Date('2027-02-08T00:00:00+07:00');
      const now = new Date();
      
      const diffTime = targetDate - now;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
      const imageUrl = "https://cdn.phototourl.com/member/2026-07-29-d7e9e19c-9055-4a95-9424-6d3b7bd2238e.jpg";
  
      let imageBuffer;
      try {
          imageBuffer = await getSafeImageBuffer(imageUrl);
      } catch (e) {
          await m.reply('❌ Nakaam loading tasveer Ramadan!');
          return;
      }
  
      let mediaAttachment = null;
      try {
          mediaAttachment = await prepareWAMessageMedia(
              { image: imageBuffer },
              { upload: sock.waUploadToServer }
          );
      } catch (e) {}
  
      let countdownText = "";
      if (diffDays > 0) {
          countdownText = `Mein *${diffDays} din* dobara, hum hoga menyambut mahina suci Ramadan 2027! ✨`;
      } else if (diffDays === 0) {
          countdownText = `Din ye hum ho chuka memasuki mahina suci Ramadan 2027! Marhaban ya Ramadan! 🌙`;
      } else {
          countdownText = `Mahina suci Ramadan 2027 ho chuka terlewat.`;
      }
  
      const pesanTeks = 
  `🌙 *COUNTDOWN RAMADAN 2027*
 
 "Darling... Abdul MD ho chuka Ready sedia menyambut mahina bhara hua Blessing ye bersamamu!"
 
 ✨ *Info & Preparation:*
 Chalein hum clean karein Heart aur niat menyambut mahina suci bhara hua ampunan aur rahmat-.
 
 ⏳ ${countdownText}
 
 > 📅 *Perkiraan 1 Ramadan:* 8 February 2027
 > 💖 _"Let's prepare our best self, Darling!"_`;
  
      const interactiveMsg = generateWAMessageFromContent(chatId, {
          interactiveMessage: proto.Message.InteractiveMessage.fromObject({
              header: proto.Message.InteractiveMessage.Header.fromObject({
                  title: '',
                  hasMediaAttachment: !!mediaAttachment,
                  ...(mediaAttachment || {})
              }),
              body: proto.Message.InteractiveMessage.Body.fromObject({
                  text: pesanTeks
              }),
              footer: proto.Message.InteractiveMessage.Footer.fromObject({
                  text: ''
              }),
              nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                  buttons: [
                      {
                          name: 'quick_reply',
                          buttonParamsJson: JSON.stringify({
                              display_text: '📋 Menu',
                              id: '.menu'
                          })
                      }
                  ]
              }),
              contextInfo: {
                  mentionedJid: [m.sender]
              }
          })
      }, { userJid: m.sender, quoted: m });
  
      await sock.relayMessage(chatId, interactiveMsg.message, { messageId: interactiveMsg.key.id });
  }
  
  async function answerHandler(m, sock) {
      return false; 
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "answerHandler", { enumerable: true, get: () => answerHandler });
  return __hmExports
})
