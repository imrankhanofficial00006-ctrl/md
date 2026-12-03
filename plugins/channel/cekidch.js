// cr: Abdul MD
// Port se 'plugin naya' (cekidch.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const fetch = S.fetch
const sharp = require('sharp')

const handler = async (m, { sock, text, reply, example }) => {

  if (!text)
    return reply(example("linkchnya"))

  if (!text.includes("https://whatsapp.com/channel/"))
    return reply("⚠️ Link link ghalat hai!")

  try {
    const inviteCode = text.split("https://whatsapp.com/channel/")[1].trim()
    
    // 1. Lein ID channel use kar raha hai Function Baileys
    const res = await sock.newsletterMetadata("invite", inviteCode)
    if (!res?.id)
      return reply("Nahi sakta hai find kiya ID channel se link wo.")

    const channelId = res.id

    // 2. Lein naam channel asli seedha se title web WhatsApp via fetch
    let channelName = "WhatsApp Channel"
    try {
      const htmlRes = await fetch(text.trim(), {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      })
      const htmlText = await htmlRes.text()
      // Ekstrak title Page web (aam taur par formatnya "Naam Channel | WhatsApp")
      const match = htmlText.match(/<title>(.*?)<\/title>/i)
      if (match && match[1]) {
        let titleClean = match[1].replace(/<\/?[^>]+(>|$)/g, "").trim()
        // Clean karein akhiran "| WhatsApp" ya sejenisnya
        channelName = titleClean.split('|')[0].trim() || titleClean
      }
    } catch (e) {
      console.error("Nakaam scrap title web channel:", e)
    }
    
    const teks = `*• Naam Channel:* ${channelName}\n*• Channel ID:* ${channelId}`

    let thumb = null
    try {
      thumb = await require("../../lib/thumb.js").small(300)
    } catch (err) {
      console.error('[THUMB]', err?.message || err)
    }

    await S.sendLocationCard(sock, m.chat, {
      location: {
        degreesLatitude: -0,
        degreesLongitude: 0,
        address: '© ' + (global.namaBot || 'Abdul MD'),
        ...(thumb ? { jpegThumbnail: thumb } : {})
      },
      text: teks,
      footer: '© Abdul MD',
      contextInfo: { mentionedJid: [m.sender] },
      messageParams: {
        limited_time_offer: {
          text: 'ジャー',
          url: '',
        },
      },
      buttons: [
        {
          name: 'cta_copy',
          buttonParamsJson: JSON.stringify({
            display_text: 'Copy karein ID Channel',
            copy_code: channelId,
            id: 'copy_channel_id',
          }),
        },
      ]
    }, { quoted: m })

  } catch (err) {
    console.error("❌ cekidch Error:", err)
    m.reply("Koi error aa gaya hai waqt fetch kar raha hai ID channel!")
  }
}

handler.command = ["cekidch", "idch"]
handler.limit = true;

module.exports = S.wrap(handler, {"category": "channel"})
