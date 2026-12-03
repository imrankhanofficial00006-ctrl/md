// cr: Abdul MD
// .joinreq — kelola Request join ho gaya group (mode persetujuan admin)
const { userOf } = require('../../lib/utils')
const { panel } = require('../../lib/uitext')

module.exports = {
  name: 'joinreq',
  command: ['joinreq', 'reqjoin', 'permintaanmasuk'],
  category: 'group',
  emoji: '📨',
  desc: 'Dekhein, setujui, ya reject karein Request join ho gaya group',
  usage: '[approve|reject all|<no>] | mode on|off',
  group: true,
  admin: true,
  botAdmin: true,
  run: async ({ sock, msg, from, args, prefix, reply }) => {
    const sub = (args[0] || 'list').toLowerCase()

    if (sub === 'mode') {
      const v = (args[1] || '').toLowerCase()
      if (!['on', 'off'].includes(v)) return reply(`${prefix}joinreq mode on  → member naya zaroori hai disetujui admin\n${prefix}joinreq mode off → freely join ho gaya`)
      await sock.groupJoinApprovalMode(from, v)
      return reply(`Persetujuan admin ke liye member naya: *${v === 'on' ? 'Active' : 'Dead'}*.`)
    }

    let list = []
    try {
      list = (await sock.groupRequestParticipantsList(from)) || []
    } catch (err) {
      return reply(`Nakaam fetch kar raha hai list Request: ${err.message}\nMake sure karein mode persetujuan on (${prefix}joinreq mode on).`)
    }

    if (sub === 'approve' || sub === 'reject') {
      if (!list.length) return reply('Nahi maujood hai Request join ho gaya.')
      const pick = (args[1] || '').toLowerCase()
      let chosen
      if (pick === 'all' || pick === 'semua') chosen = list
      else {
        const n = parseInt(pick, 10)
        if (!(n >= 1 && n <= list.length)) return reply(`Chunein number ya "all".\nMisaal: ${prefix}joinreq ${sub} all  ya  ${prefix}joinreq ${sub} 2`)
        chosen = [list[n - 1]]
      }
      const res = await sock.groupRequestParticipantsUpdate(from, chosen.map((x) => x.jid), sub)
      const ok = (res || []).filter((r) => !r.error || String(r.status) === '200').length || chosen.length
      return reply(`${sub === 'approve' ? '✅ Disetujui' : '🚫 Rejected'}: ${ok} se ${chosen.length} permintaan.`)
    }

    if (!list.length) return reply(`Nahi maujood hai Request join ho gaya waqt ye.\nMode persetujuan configured ke zariye ${prefix}joinreq mode on|off`)
    const shown = list.slice(0, 30)
    await sock.sendMessage(
      from,
      {
        text: panel('REQUEST JOIN HO GAYA', [{ head: `📨 *${list.length} MENUNGGU*`, lines: shown.map((x, i) => `${i + 1}. @${userOf(x.jid)}`) }], {
          tip: `💡 ${prefix}joinreq approve all • ${prefix}joinreq reject all • ${prefix}joinreq approve <no>`
        }),
        mentions: shown.map((x) => x.jid)
      },
      { quoted: msg }
    )
  }
}
