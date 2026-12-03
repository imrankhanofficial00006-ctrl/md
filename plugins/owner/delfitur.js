// cr: Abdul MD
const pm = require('../../lib/pluginmgr')

module.exports = {
  name: 'delfitur',
  command: ['delfitur', 'delplugin', 'hapusfitur'],
  category: 'owner',
  desc: 'Delete karein plugin ki bunyad par perintahnya (dicadangkan pehle)',
  usage: '<perintah>',
  owner: true,
  run: async (ctx) => {
    try {
      return await runDel(ctx)
    } catch (e) {
      console.log('[DELFITUR] error:', e && e.stack || e)
      return ctx.reply(`❌ Nakaam delete kar raha feature: ${String(e && e.message || e).slice(0, 200)}`)
    }
  }
}

async function runDel({ args, prefix, plugins, reloadPlugins, reply }) {
  const q = String((args && args[0]) || '').toLowerCase().replace(/^[./!#]/, '')
  if (!q) return reply(`Format: ${prefix}delfitur <command>\nMisaal: ${prefix}delfitur Salam`)
  const list = Array.isArray(plugins) ? plugins : []
  const plugin = list.find((p) => pm.commandsOf(p).includes(q) || String(p.name).toLowerCase() === q)
  if (!plugin) return reply(`Nahi maujood hai plugin ke sath command/naam "${q}".\nCheck karein list ke sath ${prefix}menu, phir istemal karein naam command exact (baghair spasi).`)
  if (!plugin.__file) return reply(`Plugin "${q}" nahi sakta hai delete kiya gaya ke zariye chat (file asalnya nahi Recorded).`)
  const r = pm.remove({ plugin, reload: reloadPlugins })
  if (r.error) return reply(`❌ ${r.error}`)
  const warn = r.warn ? `\n⚠️ ${r.warn}` : ''
  await reply(`🗑️ Delete kiya gaya: plugins/${r.file}\nReserve: database/plugin-backup/${r.backup}\nPulihkan ke sath ${prefix}addfitur (bhejein file Reserve).${warn}`)
}
