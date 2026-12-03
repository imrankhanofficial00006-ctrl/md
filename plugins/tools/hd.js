// cr: Abdul MD
// .hd .hdr .upscale .remini .unblur — ek feature HD tasveer (gabungan hd, hd2, hd3, hd4, hd5, hd8, remini, remini2).
// Engine: lib/hdkit.js (AI online berurutan + Engine local ke taur par Reserve). Nateeja bheja gaya ke taur par tasveer Aur Document
// (Document = quality bhara hua, nahi dikompres WhatsApp).
const { getMedia } = require('../../lib/utils')
const limit = require('../../lib/limit')
const hdkit = require('../../lib/hdkit')
const { panel } = require('../../lib/uitext')

const COST = 1

module.exports = {
  name: 'hd',
  command: ['hd', 'hdr', 'upscale', 'remini', 'unblur'],
  category: 'premium', premium: true,
  emoji: '✨',
  desc: 'Jernihkan & perbesar Photo toh HD (reply tasveer). .hd = 2x, .hdr = 4x',
  usage: '[2|3|4] (reply / bhejein tasveer)',
  run: async ({ sock, msg, from, sender, isOwner, args, prefix, command, reply, react }) => {
    let media = null
    try {
      media = await getMedia(sock, msg, ['imageMessage', 'documentMessage', 'stickerMessage'])
    } catch {
      return reply('Nakaam download kar raha tasveer se paigham. Koshish karein bhejein repeat.')
    }
    const mime = String((media && media.info && media.info.mimetype) || '')
    if (!media || (media.type === 'documentMessage' && !/^image\//.test(mime))) {
      return reply(
        panel('HD PHOTO', [
          { head: '📖 *USE KARNE KA TAREEQA*', lines: [`Reply / bhejein tasveer ke sath ${prefix}hd`, `${prefix}hd  → perbesar 2x`, `${prefix}hdr → perbesar 4x (zyada tez & bada)`] },
          { head: '💡 *BAQI*', lines: [`${prefix}upscale 3 → chunein scale 2 / 3 / 4`, `${prefix}remini, ${prefix}unblur → sama ke sath ${prefix}hd`] }
        ], { tip: `💡 Use karta hai ${COST} limit. Nateeja bheja gaya bhi ke taur par Document taake kualitasnya nahi down.` })
      )
    }

    const num = parseInt(args.find((a) => /^[2-4]$/.test(a)) || '', 10)
    const scale = command === 'hdr' ? 4 : num || 2

    const lack = limit.lack(sender, COST, isOwner)
    if (lack) return reply(lack)

    await react('⏳')
    try {
      const r = await hdkit.enhanceImage(media.buffer, { scale, log: (t) => console.log(t) })
      limit.spend(sender, COST, isOwner)
      const caption =
        `✨ *HD Kamyab*\n\n` +
        `📐 Size : ${r.from.w}x${r.from.h} → ${r.to.w}x${r.to.h}\n` +
        `⚙️ Engine : ${r.engine === 'lokal' ? 'Local (penajaman)' : 'AI ' + r.engine}\n` +
        `📎 Version quality bhara hua bheja gaya ke taur par Document neeche.`
      await sock.sendMessage(from, { image: r.buffer, caption }, { quoted: msg })
      await sock.sendMessage(from, { document: r.buffer, mimetype: r.mime, fileName: `HD_${scale}x_${Date.now()}.jpg` }, { quoted: msg })
      await react('✅')
    } catch (err) {
      console.log('[HD]', err.message)
      await react('❌')
      return reply(`❌ Process karne mein nakami hui tasveer: ${String(err.message || err).slice(0, 160)}`)
    }
  }
}
