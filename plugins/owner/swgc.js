// cr: Abdul MD
// .swgc — Status Group (border Green) ke sath Chunein Group. Gabungan swgc / swgcv2 / swgcall / swgcv2all / swgcv3all.
//
// Method istemal karein (owner):
//   .swgc Text | Red | 2 -> show list group bernomor, phir reply karein: .swgc --chunein 1,3,5-8   (ya: all / cancel)
//   .swgc Text -gc 1,3,5-8 -> seedha posting Group mein number 1,3,5-8
//   .swgc Text -gc naam:promo -> seedha ke sab group jo namanya mengandung "promo"
//   .swgc ... -gc ? -> sirf show kar raha hai list group
//   .pilihgc 1,3,5-8 -> save karein Options; .swgc agla / Next seedha memakainya
//   .swgcall / .swgcv2all / .swgcv3all-> sab group (siwaye maujood hai -gc)
// Bhejein/reply tasveer, video, audio, Sticker bhi sakta hai (caption = text).
const gs = require('../../lib/groupstatus')
const gcsel = require('../../lib/gcselect')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const PENDING_TTL = 10 * 60 * 1000
const pending = new Map() // sender -> { prep, ts }

const ALL_CMDS = new Set(['swgcall', 'swgcbc', 'groupstoryall', 'upswgcall', 'swgcv2all', 'statusgrupv2all', 'swgcv3all', 'statusgrupv3all'])

async function fetchGroups(sock) {
  const { fetchGroupsSafe } = require('../../lib/ext/src/lib/jpmHelper.js')
  return fetchGroupsSafe(sock)
}

async function broadcast(sock, reply, react, prep, groups) {
  const list = Object.values(groups)
  if (!list.length) return reply('Bot abhi nahi join ho gaya Group mein kahan pun.')
  await react('⏳')
  await reply(`📣 Start kar raha hai status group ke ${list.length} group (±${Math.max(1, Math.ceil((list.length * 3) / 60))} minute)…`)
  let ok = 0
  const fail = []
  for (const g of list) {
    try {
      for (const p of prep.payloads) {
        await gs.postStatus(sock, g.id, p.content, prep.style)
        if (prep.payloads.length > 1) await sleep(1500)
      }
      ok++
    } catch (err) {
      fail.push(`${String(g.subject || g.id).slice(0, 30)} (${String(err.message).slice(0, 40)})`)
    }
    await sleep(2500 + Math.floor(Math.random() * 1000))
  }
  await reply(`✅ Khatam\nSuccess: ${ok} group\nGagal: ${fail.length} Group${fail.length ? `\n\n${fail.slice(0, 10).map((f) => `• ${f}`).join('\n')}${fail.length > 10 ? `\n…aur ${fail.length - 10} baqi` : ''}` : ''}`)
}

module.exports = {
  name: 'swgc',
  command: ['swgc', 'statusgrup', 'swgroup', 'groupstory', 'toswgc', 'swgcv2', 'statusgrupv2', ...ALL_CMDS],
  category: 'owner',
  emoji: '📣',
  desc: 'Posting Status Group Group mein OPTIONS (owner)',
  usage: '<text> | [Color] | [font] [-gc 1,3,5-8] — ya bhejein/reply media',
  owner: true,
  run: async ({ sock, msg, from, sender, text, prefix, command, reply, react }) => {
    if (!gs.supported()) return reply('Version Baileys Bot mein ye abhi nahi supporting Status Group. Update baileys phir restart bot.')
    const cmd = String(command || '').toLowerCase()
    const key = String(sender || from)

    // ---- lanjutan: .swgc --chunein 1,3  /  all  /  cancel
    const cont = String(text || '').trim().match(/^(?:--pilih|pilih|--batal|batal)\b\s*(.*)$/i)
    if (cont) {
      const p = pending.get(key)
      if (/^(--)?batal/i.test(text.trim())) {
        pending.delete(key)
        return reply('Dibatalkan.')
      }
      if (!p || Date.now() - p.ts > PENDING_TTL) {
        pending.delete(key)
        return reply(`Nahi maujood hai status jo waiting (Expired 10 minute). Bhejein repeat ${prefix}${cmd} <text/media> pehle.`)
      }
      const groups = await fetchGroups(sock)
      const sel = await gcsel.apply(groups, { sender, spec: cont[1].trim() || '?', reply })
      if (!sel) return
      pending.delete(key)
      return broadcast(sock, reply, react, p.prep, sel)
    }

    // ---- siapkan Content
    const { text: clean, spec } = gcsel.extract(text)
    const prep = await gs.prepare(sock, msg, clean, async (t) => reply(t))
    if (prep.error) return reply(`❌ ${prep.error}`)
    if (prep.help) {
      return reply(
        `*Status Group*\n\nSend karein/reply media ya likhein text.\nMisaal: ${prefix}${cmd} Info important | Red | 2\n\n` +
        `Chunein group:\n• baghair Option → appeared list, phir reply karein ${prefix}${cmd} --chunein 1,3,5-8\n• ${prefix}${cmd} text -gc 1,3,5-8\n• ${prefix}${cmd} text -gc naam:promo\n• save karein permanen: ${prefix}pilihgc 1,3,5-8`
      )
    }

    const groups = await fetchGroups(sock)
    if (!Object.keys(groups).length) return reply('Bot abhi nahi join ho gaya Group mein kahan pun.')

    // command "…all" = sab group, siwaye maujood hai -gc
    if (ALL_CMDS.has(cmd) && !spec) return broadcast(sock, reply, react, prep, groups)

    const saved = gcsel.getSaved(sender)
    if (spec || (saved && saved.length)) {
      const sel = await gcsel.apply(groups, { sender, spec, reply })
      if (!sel) return
      return broadcast(sock, reply, react, prep, sel)
    }

    // abhi nahi maujood hai Options → dikhayein list & intezar karein
    pending.set(key, { prep, ts: Date.now() })
    const list = gcsel.sortedList(groups)
    await reply(
      `📋 *Chunein group Destination (${list.length})*\n\n${gcsel.formatList(list, [])}\n\n` +
      `Reply karein ke sath:\n• ${prefix}${cmd} --chunein 1,3,5-8\n• ${prefix}${cmd} --chunein naam:promo\n• ${prefix}${cmd} --chunein all\n• ${prefix}${cmd} cancel\n\n_Berlaku 10 minute._`
    )
  }
}
