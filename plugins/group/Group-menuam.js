// cr: Abdul MD
// group/Group-menuam — ek file: metadata + code feature (gabungan se engine2/plugins/group/Group-menuam.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "ammenu",
    "menuam"
  ],
  "category": "group",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature ammenu (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/Group-menuam", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/Group-menuam.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /*
  ==========================================================
  Plugins By © Abdul MD — Alight Motion Menu (HQ UI)
  ==========================================================
  */
  
  const sharp = __hmDef(require("sharp"));
  const { prepareWAMessageMedia } = require("@whiskeysockets/baileys");
  
  const THUMB_URL = (/^https?:\/\//.test(String(global.thumbnail || '')) && global.thumbnail) || 'https://img3.pixhost.to/images/6927/798844258_media_1793795404996.jpg' // Sakta hai change kiya ja sakta hai URL tasveer doosra
  const URL = 'https://api.kyzzz.xyz/'
  
  let handler = async (m, { conn, usedPrefix }) => {
    // Inisialisasi database chat jaga-jaga
    global.db.data.chats[m.chat] = global.db.data.chats[m.chat] || {}
    let chat = global.db.data.chats[m.chat]
    let isAmMode = chat.am_mode
  
    let statusMode = isAmMode ? "🟢 ACTIVE (Freely Access)" : "🔴 INACTIVE (Sirf Premium)"
  
    const caption = `🎨 *───「 AM PREMIUM MENU 」───* 🎨
  
  📊 *Status AM Mode:* ${statusMode}
  📍 *Group:* ${conn.getName(m.chat)}
 
 Salam bhai! Neeche diye gaye hai list layanan Alight Motion Premium. Agar ghalat ek server ho raha error/Issue, meherbani kar ke istemal karein server alternatif baqi neeche ye:
 
 *🏢 SERVER 1 (Bunyadi)*
 ◦ Bhejein Link: \`${usedPrefix}ampremium <email>\`
   ◦ Verifikasi: \`${usedPrefix}amverify <email> | <link>\`
  
  *🏢 SERVER 2 (Direct/Bypass)*
   ◦ Bhejein Link: \`${usedPrefix}amprem-send <email>\`
   ◦ Verifikasi: \`${usedPrefix}amprem-verif <email> | <link>\`
  
  *🏢 SERVER 3 (Neonode API)*
   ◦ Bhejein Link: \`${usedPrefix}amprem2 <email>\`
   ◦ Verifikasi: \`${usedPrefix}ampverify <link>\`
 
 💡 *Info:*
 Agar *AM Mode* ho raha **On**, toh koi bhi Group mein ye sakta hai use kar raha hai feature upar taur par Free agarche nahi hai user premium Bot mein!
 
 _Engine System by Abdul MD_`
  
    const thumb = await getThumbUrl(THUMB_URL)
    const highQualityThumbnail = await createHighQualityThumbnail(conn, thumb)
    const invisible = '\u200B'.repeat(400)
  
    await conn.sendMessage(
      m.chat,
      {
        text: `${URL}${invisible}\n\n${caption}`,
        linkPreview: {
          'matched-text': URL,
          matchedText: URL,
          canonicalUrl: URL,
          title: '「 𝐀𝐥𝐢𝐠𝐡𝐭 𝐌𝐨𝐭𝐢𝐨𝐧 𝐏𝐫𝐞𝐦𝐢𝐮𝐦 𝐕𝐈𝐏 」',
          description: 'Powered by KyzzAPI & Abdul MD',
          previewType: 0,
          jpegThumbnail: thumb,
          highQualityThumbnail,
          thumbnailUrl: THUMB_URL,
          linkPreviewMetadata: {
            linkMediaDuration: 0,
            socialMediaPostType: 4
          }
        },
        favicon: {
          url: THUMB_URL
        }
      },
      {
        quoted: global.fmeta || m
      }
    )
  }
  
  handler.help = ["ammenu"]
  handler.tags = ["main"]
  handler.command = /^(ammenu|menuam)$/i
  
  const __hmDefault = handler
  
  // ==========================================
  // COLLECTION FUNCTION HELPER Ke liye THUMBNAIL HQ
  // ==========================================
  
  async function getThumbUrl(url) {
    try {
      const res = await fetch(url)
      const raw = Buffer.from(await res.arrayBuffer())
  
      return await sharp(raw)
        .resize(1280, 720, {
          fit: 'cover',
          position: 'center'
        })
        .jpeg({ quality: 90 })
        .toBuffer()
    } catch {
      return Buffer.alloc(0)
    }
  }
  
  async function createHighQualityThumbnail(conn, thumb) {
    try {
      if (!thumb.length) return null
  
      const { imageMessage } = await prepareWAMessageMedia(
        { image: thumb },
        {
          upload: conn.waUploadToServer,
          mediaTypeOverride: 'thumbnail-link'
        }
      )
  
      imageMessage.width = 1280
      imageMessage.height = 720
  
      return imageMessage
    } catch {
      return null
    }
  }
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
