// cr: Abdul MD
// Feature owner/badge — kelola Sticker badge. Har Sticker ke paas hai Amount bhejein khud (baghair limit).
// reply Sticker + .badge add 50 -> Sticker wo bheja gaya 50x har paigham dakhil hon
// reply Sticker doosra + .badge add 20 -> Sticker wo 20x
const st = require('../../lib/badge')
const { getMedia, getContextInfo } = require('../../lib/utils')
const { normalizeMessageContent } = require('@whiskeysockets/baileys')

const react = (sock, from, msg, text) => sock.sendMessage(from, { react: { text, key: msg.key } }).catch(() => {})
const fmt = (n) => Number(n).toLocaleString('id-ID')

module.exports = {
  name: 'badge',
  command: ['badge', 'badgerealtime', 'badgecount'],
  category: 'owner',
  emoji: '🏷️',
  desc: 'Badge realtime: Sticker badge automatic mein har paigham dakhil hon, Amount per Sticker freely (baghair limit)',
  usage: 'badge add <jumlah> (reply Sticker) | badge set <no> <jumlah> | badge list | badge del <no> | badge reset | badgecount <jumlah> | badgerealtime on/off',
  owner: true,
  run: async ({ sock, msg, from, args, command, prefix, reply }) => {
    const d = st.data
    const help = () => reply(
`*BADGE REALTIME*
Status : ${d.enabled ? 'ON' : 'OFF'}
Sticker : ${fmt(d.list.length)} | Total bhejein/paigham : ${fmt(st.total())}

*Add karein Sticker (reply Sticker)*
• ${prefix}badge add 50 → Sticker ye bahir niklein 50x
• ${prefix}badge add → istemal karein Amount default (${fmt(d.count)}x)
• ${prefix}badge 30 → badlein sab ke sath Sticker ye (30x)

*Set karein*
• ${prefix}badge set <no> <jumlah> → tabdeel karein Amount Sticker
• ${prefix}badge all <jumlah> → samakan sab Sticker
• ${prefix}badgecount <jumlah> → Amount default
• ${prefix}badge list | del <no> | reset
• ${prefix}badgerealtime on/off`)

    if (command === 'badgerealtime') {
      const a = String(args[0] || '').toLowerCase()
      if (!['on', 'off'].includes(a)) return reply(`Badge Realtime: *${d.enabled ? 'ON' : 'OFF'}*\nStiker: ${fmt(d.list.length)} | Total bhejein/paigham: ${fmt(st.total())}\n\n${prefix}badgerealtime on / off`)
      const next = a === 'on'
      if (d.enabled === next) return reply(`Badge Realtime ho chuka ${next ? 'Active' : 'Inactive'}.`)
      if (next && !d.list.length) return reply(`Abhi nahi maujood hai Sticker badge. Reply Sticker ke sath *${prefix}badge add <jumlah>* pehle.`)
      d.enabled = next
      st.save()
      return reply(`Badge Realtime ${next ? 'enabled' : 'disabled'}.`)
    }

    if (command === 'badgecount') {
      if (String(args[0] || '').toLowerCase() === 'all') {
        const n = st.parseN(args[1])
        if (!n) return reply(`Misaal: ${prefix}badgecount all 25`)
        for (const it of d.list) it.n = n
        st.save()
        return reply(`Sab ${fmt(d.list.length)} Sticker abhi bheja gaya ${fmt(n)}x per paigham.`)
      }
      const n = st.parseN(args[0])
      if (!n) return reply(`Amount default abhi: *${fmt(d.count)}*\nUsed ki taraf se Sticker jo abhi nahi ke paas hai Amount khud.\n\nChange karein: ${prefix}badgecount <jumlah>\nSamakan sab: ${prefix}badgecount all <jumlah>`)
      d.count = n
      st.save()
      return reply(`Amount default toh *${fmt(n)}x*. Sticker jo ke paas hai Amount khud nahi changed.`)
    }

    const sub = String(args[0] || '').toLowerCase()
    if (sub === 'help' || sub === 'bantuan') return help()

    if (sub === 'list') {
      if (!d.list.length) return reply('Abhi nahi maujood hai Sticker badge.')
      return reply(`*Sticker badge (${fmt(d.list.length)})*\nTotal bhejein/paigham: ${fmt(st.total())}\n\n${d.list.map((x, i) => `${i + 1}. ${x.isAnimated ? 'Animation' : 'Statis'} | ${fmt(st.countOf(x))}x | ${(Buffer.from(x.b64, 'base64').length / 1024).toFixed(1)} KB${x.n ? '' : ' (bawaan)'}`).join('\n')}\n\nChange karein Amount: ${prefix}badge set <no> <jumlah>\nDelete karein: ${prefix}badge del <no>`)
    }
    if (sub === 'reset') {
      d.list = []; d.enabled = false; d.buffer = ''; st.save()
      return reply('Sab Sticker badge delete kiya gaya aur Badge Realtime turned OFF.')
    }
    if (sub === 'del' || sub === 'hapus') {
      const i = parseInt(args[1]) - 1
      if (!(i >= 0 && i < d.list.length)) return reply(`Number ghalat hai. Dekhein list: ${prefix}badge list`)
      d.list.splice(i, 1)
      if (!d.list.length) d.enabled = false
      st.save()
      return reply(`Sticker no ${i + 1} delete kiya gaya. Remaining: ${fmt(d.list.length)}.`)
    }
    if (sub === 'set' || sub === 'jumlah') {
      const i = parseInt(args[1]) - 1
      const n = st.parseN(args[2])
      if (!(i >= 0 && i < d.list.length) || !n) return reply(`Misaal: ${prefix}badge set 2 50\n(Sticker no 2 bheja gaya 50x). Dekhein number: ${prefix}badge list`)
      d.list[i].n = n
      st.save()
      return reply(`Sticker no ${i + 1} abhi bheja gaya ${fmt(n)}x per paigham. Total: ${fmt(st.total())}.`)
    }
    if (sub === 'all' || sub === 'semua') {
      const n = st.parseN(args[1])
      if (!n) return reply(`Misaal: ${prefix}badge all 25`)
      for (const it of d.list) it.n = n
      st.save()
      return reply(`Sab ${fmt(d.list.length)} Sticker abhi bheja gaya ${fmt(n)}x per paigham.`)
    }

    // add [Amount] | [Amount] (badlein sab)
    const add = sub === 'add' || sub === 'tambah'
    const nArg = add ? args[1] : args[0]
    const n = nArg === undefined ? null : st.parseN(nArg)
    if (nArg !== undefined && !n) return reply(`Amount zaroori hai number round 1 upar. Misaal: ${prefix}badge add 50`)
    const quoted = normalizeMessageContent(getContextInfo(msg)?.quotedMessage)
    if (!quoted?.stickerMessage) return help()
    await react(sock, from, msg, '⏱️')
    try {
      const media = await getMedia(sock, msg, ['stickerMessage'])
      if (!media?.buffer?.length) throw new Error('Download karne mein nakami hui file Sticker.')
      const b64 = media.buffer.toString('base64')
      const isAnimated = !!media.info?.isAnimated
      let status
      const same = add ? d.list.find((x) => x.b64 === b64) : null
      if (same) { if (n) same.n = n; status = 'updated' }
      else {
        const item = { b64, isAnimated }
        if (n) item.n = n
        if (add) d.list.push(item); else d.list = [item]
        status = add ? 'added' : 'change kiya ja sakta hai'
      }
      d.buffer = ''; d.updatedAt = Date.now()
      st.save()
      await react(sock, from, msg, '✅')
      const cur = same || d.list[d.list.length - 1]
      return reply(`*Badge ${status}*\n\nType : ${isAnimated ? 'Animation' : 'Statis'}\nAmount Sticker ye : ${fmt(st.countOf(cur))}x per paigham${n ? '' : ' (bawaan)'}\nTotal Sticker : ${fmt(d.list.length)}\nTotal bhejein/paigham : ${fmt(st.total())}\n\n${prefix}badgerealtime on → on karein\n${prefix}badge add 20 (reply Sticker doosra) → add karein ke sath Amount doosra`)
    } catch (err) {
      await react(sock, from, msg, '❌')
      return reply(`Nakaam save kar raha hai badge: ${err.message}`)
    }
  }
}
