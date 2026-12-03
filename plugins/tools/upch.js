// cr: Abdul MD
// misc/upch — ek file: metadata + code feature (gabungan se engine2/plugins/misc/upch.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "sendch"
  ],
  "category": "tools",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature sendch (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/misc").split('\\').join('/')
module.exports = __hm.plugin("misc/upch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/upch.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const ffmpeg = __hmDef(require("fluent-ffmpeg"));
  const { tmpdir } = require("os");
  const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
  
  const CH_ID = '120363424132521336@newsletter'
  
  async function streamToBuffer(stream) {
    let buffer = Buffer.from([])
  
    for await (const chunk of stream) {
      buffer = Buffer.concat([buffer, chunk])
    }
  
    return buffer
  }
  
  function convertToOpus(input, output) {
    return new Promise((resolve, reject) => {
      ffmpeg(input)
        .audioCodec('libopus')
        .audioBitrate('')
        .format('opus')
        .on('end', resolve)
        .on('error', reject)
        .save(output)
    })
  }
  
  let handler = async (m, { conn, usedPrefix, command }) => {
    const quoted =
      m.message?.extendedTextMessage
        ?.contextInfo
        ?.quotedMessage
  
    if (!quoted) {
      return m.reply(
        `❌ Reply media pehle!\n\n` +
        `Misaal:\n${usedPrefix + command}`
      )
    }
  
    let media = null
    let type = ''
    let mimetype = ''
  
    const caption =
      quoted.imageMessage?.caption ||
      quoted.videoMessage?.caption ||
      m.quoted?.text ||
      ''
  
    if (quoted.imageMessage) {
      media = quoted.imageMessage
      type = 'image'
      mimetype = media.mimetype
  
    } else if (quoted.videoMessage) {
      media = quoted.videoMessage
      type = media.ptv ? 'ptv' : 'video'
      mimetype = media.mimetype
  
    } else if (quoted.audioMessage) {
      media = quoted.audioMessage
      type = 'audio'
      mimetype = media.mimetype
  
    } else if (quoted.stickerMessage) {
      media = quoted.stickerMessage
      type = 'sticker'
      mimetype = 'image/webp'
    }
  
    if (!media) {
      return m.reply('❌ Media nahi supported!')
    }
  
    const ext =
      mimetype?.split('/')[1]?.split(';')[0] ||
      'bin'
  
    const filename = `${Date.now()}`
  
    const inputPath = path.join(tmpdir(), `${filename}.${ext}`)
    const opusPath = path.join(tmpdir(), `${filename}.opus`)
  
    try {
      await m.reply(`🔄 Process kiya ja raha hai ${type}...`)
  
      const stream = await downloadContentFromMessage(
        media,
        type === 'image'
          ? 'image'
          : type === 'video' || type === 'ptv'
          ? 'video'
          : type === 'audio'
          ? 'audio'
          : 'sticker'
      )
  
      const buffer = await streamToBuffer(stream)
  
      fs.writeFileSync(inputPath, buffer)
  
      switch (type) {
        case 'image':
          await conn.sendMessage(CH_ID, {
            image: fs.readFileSync(inputPath),
            caption
          })
        break
  
        case 'video':
          await conn.sendMessage(CH_ID, {
            video: fs.readFileSync(inputPath),
            caption
          })
        break
  
        case 'ptv':
          await conn.sendMessage(CH_ID, {
            video: fs.readFileSync(inputPath),
            ptv: true,
            caption
          })
        break
  
        case 'sticker':
          await conn.sendMessage(CH_ID, {
            sticker: fs.readFileSync(inputPath)
          })
        break
  
        case 'audio': {
          const isOpus =
            mimetype.includes('opus') ||
            mimetype.includes('ogg')
  
          if (isOpus) {
            fs.copyFileSync(inputPath, opusPath)
          } else {
            await convertToOpus(inputPath, opusPath)
          }
  
          await conn.sendMessage(CH_ID, {
            audio: fs.readFileSync(opusPath),
            mimetype: 'audio/ogg; codecs=opus',
            ptt: true
          })
        }
        break
      }
  
      await m.reply(`✅ ${type} kamyab diupload ke channel!`)
  
    } catch (e) {
      console.error(e)
  
      m.reply(
        `❌ Error\n\n${e.message || e}`
      )
  
    } finally {
      try {
        if (fs.existsSync(inputPath)) {
          fs.unlinkSync(inputPath)
        }
      } catch {}
  
      try {
        if (fs.existsSync(opusPath)) {
          fs.unlinkSync(opusPath)
        }
      } catch {}
    }
  }
  
  handler.help = ['upch']
  handler.tags = ['owner']
  handler.command = /^(upch|sendch)$/i
  handler.owner = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
