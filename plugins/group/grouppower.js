// cr: Abdul MD
// Group Power Commands: .tagallpro, .hidetagpro, .pollpro, .rulespro
'use strict'
const st = require('../../lib/jstore.js').open('grouprules_pro', { rules: {} })

module.exports = {
  name: 'grouppower',
  command: ['tagallpro', 'hidetagpro', 'pollpro', 'rulespro'],
  category: 'group',
  emoji: '📢',
  group: true,
  plain: true,
  desc: 'Group Admin tools: Tag All (.tagallpro), Hidden Tag (.hidetagpro), Native Poll (.pollpro), Rules (.rulespro)',
  usage: '<message / Sawal | Opt1 | Opt2>',
  run: async ({ sock, from, msg, command, text, args, prefix, reply, isAdmin, isOwner, groupMetadata }) => {
    const p = prefix || '.'
    const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)

    if (command === 'rulespro') {
      if ((args[0] || '').toLowerCase() === 'set') {
        if (!isAdmin && !isOwner) return reply('❌ Rules sirf *Group Admin* ya *Owner* set kar sakte hain.')
        const body = args.slice(1).join(' ').trim()
        if (!body) return reply(`⚠️ Rules likhein.\n*Example:* \`${p}rulespro set 1. No Spam 2. Respect All\``)
        st.data.rules[from] = body
        st.save()
        return reply('✅ *Group Rules* save kar diye gaye hain!')
      }
      const cur = st.data.rules[from]
      if (!cur) return reply(`ℹ️ Is group ke koi rules set nahi hain.\nAdmin \`${p}rulespro set <rules>\` se set kar sakte hain.`)
      return reply(`╭───「 📜 *GROUP RULES* 」───╮\n\n${cur}\n\n╰──────────────────────────╯`)
    }

    if (command === 'pollpro') {
      const parts = (text || '').split('|').map((s) => s.trim()).filter(Boolean)
      if (parts.length < 3) {
        return reply(`⚠️ Poll format:\n\`${p}pollpro Aaj konsi game khelein? | PUBG | Free Fire | Ludo\``)
      }
      const [name, ...values] = parts
      await rawSend(from, { poll: { name, values: values.slice(0, 10), selectableCount: 1 } })
      return
    }

    if (!isAdmin && !isOwner) return reply('❌ Ye command sirf *Group Admin* ya *Owner* ke liye hai.')
    const meta = groupMetadata || (await sock.groupMetadata(from).catch(() => null))
    const participants = (meta?.participants || []).map((x) => x.id).filter(Boolean)
    const note = (text || '📢 Important Group Announcement!').trim()

    if (command === 'hidetagpro') {
      await rawSend(from, { text: note, mentions: participants })
      return
    }

    const list = participants.map((j) => `│ ▸ @${j.split('@')[0]}`).join('\n')
    await rawSend(from, {
      text: `╭───「 📢 *TAG ALL (${participants.length})* 」───╮\n│ *Message:* ${note}\n├─────────────────────────────┤\n${list}\n╰─────────────────────────────╯`,
      mentions: participants
    }, { quoted: msg })
  }
}
