// cr: Abdul MD
// .antikudeta — protect group se pengambilalihan ki taraf se admin doosra
const gg = require('../../lib/groupguard')
const { getTargets, userOf } = require('../../lib/utils')
const { panel } = require('../../lib/uitext')

module.exports = {
  name: 'antikudeta',
  command: ['antikudeta', 'antitakeover', 'anticoup'],
  category: 'group',
  emoji: '🛡️',
  desc: 'Anti kudeta: balikkan admin jo dicopot/nikala gaya & Law pelakunya',
  usage: 'on|off|mode demote|kick|strict on|off|trust @user|untrust @user|list',
  group: true,
  admin: true,
  run: async ({ sock, msg, from, sender, args, isOwner, prefix, reply }) => {
    const meta = await sock.groupMetadata(from)
    const members = gg.membersOf(meta)
    const me = gg.expand(gg.aliasesOf(sender), members)
    const isSuper = gg.intersects(me, gg.superIds(meta))
    const manage = isOwner || isSuper
    const g = gg.cfg(from)
    const k = g.kudeta
    const sub = (args[0] || 'status').toLowerCase()
    const botAdmin = gg.botIsAdmin(sock, meta)
    const deny = () => reply('Sirf *Creator group* (superadmin) ya Bot Owner jo ijazat change settings ye, taake admin doosra nahi sakta hai mematikannya.')

    if (sub === 'status' || sub === 'list') {
      const sup = gg.superIds(meta)
      return sock.sendMessage(
        from,
        {
          text: panel(
            'ANTI-KUDETA',
            [
              { head: '⚙️ *SETTINGS*', lines: [`Status : ${k.on ? '✅ Active' : '❌ Dead'}`, `Penalty pelaku : ${k.mode === 'kick' ? 'Removed' : 'Dicopot se admin'}`, `Mode ketat : ${k.strict ? 'Active' : 'Dead'}`, `Bot admin : ${botAdmin ? 'Ya' : '⚠️ Nahi (nahi kar sakte menindak)'}`] },
              { head: '🛡️ *PROTECTED*', lines: [`Creator group : ${sup.length ? sup.map((x) => `@${x}`).join(', ') : '-'}`, ...(k.trust.length ? k.trust.map((t) => `Trust : @${t.label}`) : ['Trust : (kosong)'])] },
              { head: '📖 *COMMAND*', lines: [`${prefix}antikudeta on | off`, `${prefix}antikudeta mode demote | kick`, `${prefix}antikudeta strict on | off`, `${prefix}antikudeta trust @user  /  untrust @user`] }
            ],
            { tip: '💡 Sirf Creator Group & Bot Owner jo sakta change Settings.' }
          ),
          mentions: [...sup, ...k.trust.map((t) => t.label)].map((n) => `${n}@s.whatsapp.net`)
        },
        { quoted: msg }
      )
    }

    if (!manage) return deny()

    if (sub === 'on' || sub === 'off') {
      k.on = sub === 'on'
      gg.save()
      return reply(k.on ? `🛡️ Anti-kudeta *on*.${botAdmin ? '' : '\n⚠️ Jadikan bot admin taake sakta menindak.'}\nJo protected: Creator group + list trust (${prefix}antikudeta trust @user).` : 'Anti-kudeta turned OFF.')
    }
    if (sub === 'mode') {
      const m = (args[1] || '').toLowerCase()
      if (!['demote', 'kick'].includes(m)) return reply(`Chunein mode Penalty:\n${prefix}antikudeta mode demote  → pelaku dicopot se admin\n${prefix}antikudeta mode kick  → pelaku nikala gaya`)
      k.mode = m
      gg.save()
      return reply(`Penalty pelaku: ${m === 'kick' ? 'removed se Group' : 'dicopot se admin'}.`)
    }
    if (sub === 'strict') {
      const v = (args[1] || '').toLowerCase()
      if (!['on', 'off'].includes(v)) return reply(`Mode ketat: sirf Creator group & trust jo ijazat add kar raha admin; Promo se admin doosra cancelled.\n${prefix}antikudeta strict on | off`)
      k.strict = v === 'on'
      gg.save()
      return reply(`Mode ketat ${k.strict ? 'enabled' : 'turned OFF'}.`)
    }
    if (sub === 'trust' || sub === 'untrust') {
      const targets = getTargets(msg, args.slice(1))
      if (!targets.length) return reply(`Tag ya reply orangnya.\nMisaal: ${prefix}antikudeta ${sub} @user`)
      let n = 0
      for (const t of targets) {
        const ids = gg.expand([userOf(t)], members)
        const label = ids.find((x) => members.some((m) => m.raw.phoneNumber && userOf(m.raw.phoneNumber) === x)) || userOf(t) // utamakan number HP
        if (sub === 'trust') {
          if (!k.trust.some((x) => gg.intersects(x.ids, ids))) {
            k.trust.push({ ids, label })
            n++
          }
        } else {
          const before = k.trust.length
          k.trust = k.trust.filter((x) => !gg.intersects(x.ids, ids))
          n += before - k.trust.length
        }
      }
      gg.save()
      return reply(n ? `List trust updated (${sub === 'trust' ? '+' : '-'}${n}).` : sub === 'trust' ? 'Log wo pehle se maujood hai mein list trust.' : 'Log wo maujood nahi hai mein list trust.')
    }
    return reply(`Command nahi known. Type karein ${prefix}antikudeta ke liye dekh raha hai settings.`)
  }
}
