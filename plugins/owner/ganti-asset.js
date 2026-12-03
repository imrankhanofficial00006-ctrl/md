// cr: Abdul MD
// owner/badlein-asset — ek file: metadata + code feature (gabungan se engine3/plugins/owner/badlein-asset.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ganti-asset",
  "command": [
    "ganti-asset",
    "gantiasset",
    "setasset"
  ],
  "category": "owner",
  "desc": "All-in-one tools ke liye change karein asset taur par interaktif",
  "usage": ".ganti-asset (reply media)",
  "owner": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/ganti-asset", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-asset.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { updateAssetUrl } = require("../../lib/ext/src/lib/haimiya-uploader.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
      name: 'ganti-asset',
      alias: ['gantiasset', 'setasset'],
      category: 'owner',
      description: 'All-in-one tools ke liye badlein asset taur par interaktif',
      usage: '.badlein-asset (reply media)',
      example: '.ganti-asset',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  };
  
  if (!global.gantiAssetSessions) {
      global.gantiAssetSessions = {};
  }
  
  async function handler(m, { sock }) {
      try {
          const isImage = m.isImage || (m.quoted && m.quoted.isImage);
          const isVideo = m.isVideo || (m.quoted && m.quoted.isVideo);
          const isAudio = m.isAudio || (m.quoted && m.quoted.isAudio);
          const isDocument = m.isDocument || (m.quoted && m.quoted.isDocument);
  
          const isMedia = isImage || isVideo || isAudio || isDocument;
  
          if (!isMedia) {
              return m.reply(`🖼️ *ɢᴀɴᴛɪ ᴀssᴇᴛ*\n\n> Meherbani kar ke reply media (tasveer/video/audio/document) ke sath paigham \`${m.prefix}ganti-asset\``);
          }
  
          m.react('🕕');
  
          let buffer;
          if (m.quoted && m.quoted.isMedia) {
              buffer = await m.quoted.download();
          } else if (m.isMedia) {
              buffer = await m.download();
          }
  
          if (!buffer) {
              return m.reply('❌ Nakaam downloading media.');
          }
  
          const assets = config.assets || {};
          const keys = Object.keys(assets);
          if (keys.length === 0) {
              return m.reply('❌ Nahi maujood hai asset di config.js.');
          }
  
          const imageKeys = [];
          const videoKeys = [];
          const audioKeys = [];
          const fontKeys = [];
          const otherKeys = [];
  
          keys.forEach(k => {
              const pathUrl = assets[k].toLowerCase();
              if (pathUrl.endsWith('.jpg') || pathUrl.endsWith('.png') || pathUrl.endsWith('.jpeg') || pathUrl.endsWith('.webp')) {
                  imageKeys.push(k);
              } else if (pathUrl.endsWith('.mp4')) {
                  videoKeys.push(k);
              } else if (pathUrl.endsWith('.mp3') || pathUrl.endsWith('.ogg') || pathUrl.endsWith('.wav')) {
                  audioKeys.push(k);
              } else if (pathUrl.endsWith('.ttf') || pathUrl.endsWith('.otf')) {
                  fontKeys.push(k);
              } else {
                  otherKeys.push(k);
              }
          });
  
          const orderedKeys = [...imageKeys, ...videoKeys, ...audioKeys, ...fontKeys, ...otherKeys];
  
          let listText = `📂 *Chunein ASSET Jo Chahte hain CHANGE KIYA JA SAKTA HAI*\n\n`;
          listText += `_Silakan reply paigham ye ke sath number (1-${orderedKeys.length})_\n\n`;
  
          let idx = 1;
          if (imageKeys.length > 0) {
              listText += `*🖼️ Image Assets:*\n`;
              imageKeys.forEach(k => { listText += `> ${idx++}. ${k}\n`; });
              listText += `\n`;
          }
          if (videoKeys.length > 0) {
              listText += `*🎥 Video Assets:*\n`;
              videoKeys.forEach(k => { listText += `> ${idx++}. ${k}\n`; });
              listText += `\n`;
          }
          if (audioKeys.length > 0) {
              listText += `*🎵 Audio Assets:*\n`;
              audioKeys.forEach(k => { listText += `> ${idx++}. ${k}\n`; });
              listText += `\n`;
          }
          if (fontKeys.length > 0) {
              listText += `*🔤 Font Assets:*\n`;
              fontKeys.forEach(k => { listText += `> ${idx++}. ${k}\n`; });
              listText += `\n`;
          }
          if (otherKeys.length > 0) {
              listText += `*📁 Other Assets:*\n`;
              otherKeys.forEach(k => { listText += `> ${idx++}. ${k}\n`; });
              listText += `\n`;
          }
  
          global.gantiAssetSessions[m.chat] = {
              sender: m.sender,
              buffer,
              isImageUpload: isImage,
              isVideoUpload: isVideo,
              isAudioUpload: isAudio,
              isFontUpload: isDocument,
              keys: orderedKeys,
              imageKeys,
              videoKeys,
              audioKeys,
              fontKeys
          };
  
          await m.reply(listText.trim());
  
          setTimeout(() => {
              if (global.gantiAssetSessions[m.chat]) {
                  delete global.gantiAssetSessions[m.chat];
              }
          }, 120000);
  
          m.react('✅');
      } catch (error) {
          m.react('☢');
          await m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  async function gantiAssetAnswerHandler(m, sock) {
      if (!m.body) return false;
      if (!global.gantiAssetSessions) return false;
  
      const session = global.gantiAssetSessions[m.chat];
      if (!session) return false;
      if (session.sender !== m.sender) return false;
  
      const num = parseInt(m.body.trim());
      if (isNaN(num)) return false;
  
      if (num < 1 || num > session.keys.length) {
          if (m.quoted && m.quoted.fromMe) {
              await m.reply(`❌ Number ghalat hai. Chunein darmiyan 1-${session.keys.length}.`);
          }
          return false;
      }
  
      const selectedKey = session.keys[num - 1];
  
      const isImageUpload = session.isImageUpload;
      const isVideoUpload = session.isVideoUpload;
      const isAudioUpload = session.isAudioUpload;
      const isFontUpload = session.isFontUpload;
  
      if (session.imageKeys && session.imageKeys.includes(selectedKey) && !isImageUpload) {
          await m.reply(`❌ Format nahi ke mutabiq!\n> Asset *${selectedKey}* needs file tasveer (Image).`);
          return true;
      }
      if (session.videoKeys && session.videoKeys.includes(selectedKey) && !isVideoUpload) {
          await m.reply(`❌ Format nahi ke mutabiq!\n> Asset *${selectedKey}* needs file video.`);
          return true;
      }
      if (session.audioKeys && session.audioKeys.includes(selectedKey) && !isAudioUpload) {
          await m.reply(`❌ Format nahi ke mutabiq!\n> Asset *${selectedKey}* needs file audio.`);
          return true;
      }
      if (session.fontKeys && session.fontKeys.includes(selectedKey) && !isFontUpload) {
          await m.reply(`❌ Format nahi ke mutabiq!\n> Asset *${selectedKey}* needs file Document font (.ttf/.otf).`);
          return true;
      }
  
      let ext = '.jpg';
      if (isVideoUpload) ext = '.mp4';
      else if (isAudioUpload) ext = '.mp3';
      else if (isFontUpload) ext = '.ttf';
  
      const filename = selectedKey + ext;
  
      await m.react('🕕');
  
      try {
          const newPath = await updateAssetUrl(selectedKey, session.buffer, filename);
          await m.reply(`✅ *Kamyab*\n\n> Asset *${selectedKey}* ho chuka change kiya ja sakta hai ke:\n> ${newPath}\n> Config ho chuka diupdate taur par realtime!`);
          delete global.gantiAssetSessions[m.chat];
          await m.react('✅');
      } catch (e) {
          await m.react('❌');
          await m.reply(`❌ Nakaam change kar raha hai asset: ${e.message}`);
      }
  
      return true;
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "gantiAssetAnswerHandler", { enumerable: true, get: () => gantiAssetAnswerHandler });
  return __hmExports
})
