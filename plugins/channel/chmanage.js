// cr: Abdul MD
// .chcreate / .chname / .chdesc / .chpp — banayein & kelola Channel
const ch = require('../../lib/channels')
const { getMedia } = require('../../lib/utils')

module.exports = {
  name: 'chmanage',
  command: ['chcreate', 'buatch', 'chname', 'chdesc', 'chpp'],
  category: 'channel',
  emoji: '🛠️',
  desc: 'Banayein Channel naya, tabdeel karein naam/tafseel/Photo Channel',
  usage: 'chcreate <naam> | <tafseel>  •  chname <naam>  •  chdesc <text> • chpp (reply Photo)',
  owner: true,
  run: async ({ sock, msg, command, body, prefix, reply }) => {
    const raw = String(body || '').replace(/^\S+\s*/, '')
    try {
      if (command === 'chcreate' || command === 'buatch') {
        ch.need(sock, 'newsletterCreate')
        const [name, ...d] = raw.split('|')
        const desc = d.join('|').trim()
        if (!name.trim()) return reply(`Format: ${prefix}chcreate <naam saluran> | <tafseel>\nMisaal: ${prefix}chcreate Info Abdul MD | Update feature bot`)
        if (name.trim().length > 100) return reply('Naam Channel Max 100 Character.')
        const md = ch.normalize(await sock.newsletterCreate(name.trim(), desc || undefined))
        if (!md.id) throw new ch.ChannelError('Channel created, lekin WhatsApp nahi returning datanya. Check karein mein App.')
        ch.setCurrent({ id: md.id, name: md.name || name.trim(), role: md.role || 'OWNER' })
        return reply(`✅ Channel banaya gaya: *${md.name || name.trim()}*\n🆔 ${md.id}${md.invite ? `\n🔗 ${ch.link(md.invite)}` : ''}\nHo chuka banaya gaya Channel default (${prefix}swch, ${prefix}playch).`)
      }

      const t = await ch.pickTarget(sock, raw)
      ch.assertCanPost(t)

      if (command === 'chname') {
        ch.need(sock, 'newsletterUpdateName')
        if (!t.rest) return reply(`Fill karein naam naya.\nMisaal: ${prefix}chname Info Abdul MD`)
        if (t.rest.length > 100) return reply('Naam Channel Max 100 Character.')
        await sock.newsletterUpdateName(t.id, t.rest)
        if (ch.getCurrent()?.id === t.id) ch.setCurrent({ ...ch.getCurrent(), name: t.rest })
        return reply(`✅ Naam Channel tabdeel kiya gaya ban gaya *${t.rest}*.`)
      }
      if (command === 'chdesc') {
        ch.need(sock, 'newsletterUpdateDescription')
        if (!t.rest) return reply(`Fill karein tafseel naya.\nMisaal: ${prefix}chdesc Update feature bot`)
        if (t.rest.length > 500) return reply('Tafseel Max 500 Character.')
        await sock.newsletterUpdateDescription(t.id, t.rest)
        return reply(`✅ Tafseel Channel *${t.name}* updated.`)
      }
      // chpp
      ch.need(sock, 'newsletterUpdatePicture')
      const media = await getMedia(sock, msg, ['imageMessage'])
      if (!media) return reply(`Bhejein ya reply karein ek tasveer ke sath ${prefix}chpp.`)
      await sock.newsletterUpdatePicture(t.id, media.buffer)
      return reply(`✅ Photo Channel *${t.name}* updated.`)
    } catch (err) {
      console.log(`[CH] ${command}:`, err.message)
      await reply(`❌ ${ch.explain(err)}`)
    }
  }
}
