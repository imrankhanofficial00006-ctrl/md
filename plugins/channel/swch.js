// cr: Abdul MD
// .swch — Status Channel (Channel Status). System sama jaise .swgc (status group), tujuannya Channel.
//   .swch text -> status text (Color Random)
//   .swch text | Blue -> status text Color Blue
//   reply/bhejein tasveer/video + .swch caption
//   reply audio + .swch             -> awaz note
//   .swch <link saluran> text -> ke Channel doosra (default: Channel se .setch)
//   .swch check karein -> check karein Skill bot & Permission Channel
const ch = require('../../lib/channels')
const cs = require('../../lib/channelstatus')
const { getMedia, getQuotedText } = require('../../lib/utils')
const { panel } = require('../../lib/uitext')

module.exports = {
  name: 'swch',
  command: ['swch', 'statusch', 'statussaluran', 'upswch', 'postch', 'updatech'],
  category: 'channel',
  emoji: '📣',
  desc: 'Status Channel (text colored, tasveer, video, audio) jaise swgc lekin ke liye Channel',
  usage: '[link Channel] <text> [| Color] | bhejein/reply media | check karein',
  owner: true,
  run: async ({ sock, msg, body, prefix, reply }) => {
    let raw = String(body || '').replace(/^\S+\s*/, '')
    try {
      const word = raw.trim().split(/\s+/)[0]?.toLowerCase()
      const cap = cs.capabilities(sock)

      if (word === 'cek' || word === 'check') {
        const cur = ch.getCurrent()
        let izin = 'nahi checked (bot ke paas abhi nahi hai newsletterCanPostStatus)'
        if (cur && cap.canPost) {
          const p = await cs.check(sock, cur.id)
          izin = p?.error ? `nakaam check karein: ${p.error}` : p?.canPost ? 'ijazat' : 'ijazat nahi hai'
        }
        return reply(panel('CHECK KAREIN STATUS CHANNEL', [
          { head: '📡 *SKILL BOT*', lines: [`Bhejein status Channel : ${cap.status ? 'maujood hai' : 'MAUJOOD NAHI HAI'}`, `Check karein Permission status : ${cap.canPost ? 'maujood hai' : 'maujood nahi hai'}`, `List status : ${cap.list ? 'maujood hai' : 'maujood nahi hai'}`] },
          { head: '📌 *CHANNEL DESTINATION*', lines: cur ? [`Naam : ${cur.name}`, `Role bot : ${cur.role ? cur.role.toLowerCase() : 'nahi known'}`, `Permission status : ${izin}`] : [`Abhi nahi configured. Istemal karein ${prefix}setch <link saluran>`] }
        ], { tip: cap.status ? '💡 Ready memposting status Channel.' : '💡 Update Package baileys taake status Channel sakta sent.' }))
      }

      // mode post normal (opsional, agar baileys abhi nahi ke paas hai API status)
      let allowPlain = false
      if (word === 'post') { allowPlain = true; raw = raw.replace(/^\S+\s*/, '') }

      const t = await ch.pickTarget(sock, raw)
      let media = null
      try { media = await getMedia(sock, msg, ['imageMessage', 'videoMessage', 'audioMessage']) }
      catch (err) { console.log('[CH] swch download karein media:', err.message); return reply('Nakaam download kar raha media. Koshish karein bhejein repeat tasveer/videonya.') }

      // broken "text | Color"
      const parts = t.rest.split('|').map((v) => v.trim()).filter(Boolean)
      let text = ''
      let colorName = ''
      for (const p of parts) {
        if (!colorName && cs.COLORS[p.toLowerCase()] && text) colorName = p.toLowerCase()
        else text = text ? `${text} | ${p}` : p
      }

      let kind
      const opts = { allowPlain }
      if (media) {
        if (media.type === 'imageMessage') { kind = 'image'; opts.buffer = media.buffer; opts.caption = text }
        else if (media.type === 'videoMessage') { kind = 'video'; opts.buffer = media.buffer; opts.caption = text }
        else { kind = 'audio'; opts.buffer = await cs.toVN(media.buffer) }
      } else {
        text = text || getQuotedText(msg) || ''
        if (!text) {
          return reply(panel('STATUS CHANNEL', [
            { head: '📖 *USE KARNE KA TAREEQA*', lines: [`${prefix}swch <text> → status text`, `${prefix}swch <text> | Blue → chunein Color`, `Bhejein/reply tasveer ya video + ${prefix}swch <caption>`, `Reply audio + ${prefix}swch → awaz note`, `${prefix}swch <link saluran> <text> → Channel doosra`, `${prefix}swch check karein → check karein Skill & Permission`] },
            { head: '🎨 *COLOR*', lines: [cs.colorNames().join(', ')], plain: true }
          ], { tip: ch.getCurrent() ? `💡 Destination waqt ye: ${ch.getCurrent().name}` : `💡 Set karein Destination pehle: ${prefix}setch <link saluran>` }))
        }
        if (text.length > 2000) return reply('Text bohot lamba hai (Max 2000 Character).')
        kind = 'text'; opts.text = text; opts.color = cs.pickColor(colorName)
      }

      ch.assertCanPost(t)
      const r = await cs.post(sock, t.id, kind, opts)
      const label = { text: 'Text', image: 'Image', video: 'video', audio: 'audio' }[kind]
      if (r.mode === 'status') return reply(`✅ Status Channel (${label}) Sent ke *${t.name}*.${r.id ? `\nID status: ${r.id}` : ''}\nShow 24 ghanta.`)
      return reply(`✅ Sent ke taur par *post normal* (${label}) mein Channel *${t.name}*.\nNote: ye nahi hai Status Channel kyunke baileys Bot mein abhi nahi ke paas hai feature statusnya.`)
    } catch (err) {
      console.log('[CH] swch:', err.message)
      await reply(`❌ ${ch.explain(err)}`)
    }
  }
}
