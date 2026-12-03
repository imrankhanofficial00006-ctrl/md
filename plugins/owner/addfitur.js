// cr: Abdul MD
const pm = require('../../lib/pluginmgr')
const { getMedia, getQuotedText } = require('../../lib/utils')

module.exports = {
  name: 'addfitur',
  command: ['addfitur', 'addplugin', 'pasangfitur'],
  category: 'owner',
  desc: 'Install karein/badlein plugin seedha se WhatsApp (baghair restart)',
  usage: '[category/]<naam> [-f] + code (paste karein / reply / bhejein file .js)',
  owner: true,
  run: async (ctx) => {
    try {
      return await runAdd(ctx)
    } catch (e) {
      console.log('[ADDFITUR] error:', e && e.stack || e)
      return ctx.reply(`❌ Nakaam installing feature: ${String(e && e.message || e).slice(0, 200)}`)
    }
  }
}

async function runAdd({ sock, msg, body, args, prefix, plugins, reloadPlugins, reply }) {
  {
    if ((args[0] || '').toLowerCase() === 'template') return reply(`*TEMPLATE PLUGIN*\n\n\`\`\`${pm.TEMPLATE}\`\`\`\n\nSave karein ke taur par file phir bhejein: ${prefix}addfitur naam`)

    const force = args.includes('-f')
    const words = args.filter((a) => a !== '-f')
    const spec = words[0] || ''
    if (!spec) {
      return reply(
        `*INSTALL KAREIN Feature*\n\n1) Paste karein code baad command:\n${prefix}addfitur tools/Salam\n<kode plugin>\n\n2) Paigham ko reply karein contains code / bhejein file .js ke sath caption:\n${prefix}addfitur tools/Salam\n\n• Baghair category → following field category mein code\n• Timpa jo ho chuka maujood hai: add karein -f\n• Example kerangka: ${prefix}addfitur template\n• Delete karein: ${prefix}delfitur <command> • Lein file: ${prefix}getfitur <command> • Load karein repeat sab: ${prefix}reloadfitur\n\n⚠️ Plugin walking ke sath Access bhara hua server par. Install karein sirf code jo aap yaqeen.`
      )
    }
    const [maybeCat, maybeName] = spec.includes('/') ? spec.split('/') : [null, spec]
    const name = (maybeName || '').replace(/\.js$/i, '')
    const category = maybeCat || null
    if (category && !pm.validName(category)) return reply('Naam category ghalat hai.')

    // Source code: file .js > paigham jo mein-reply > text baad Row pehla command
    let raw = ''
    const doc = await getMedia(sock, msg, ['documentMessage']).catch(() => null)
    if (doc) raw = doc.buffer.toString('utf8')
    if (!raw) raw = getQuotedText(msg)
    if (!raw) {
      const nl = String(body || '').indexOf('\n')
      if (nl !== -1) raw = body.slice(nl + 1)
    }
    if (!raw.trim()) return reply(`Code nahi mila. Paste karein code mein Row baad command, reply paigham contains code, ya bhejein file .js.\nExample kerangka: ${prefix}addfitur template`)

    const r = pm.install({ code: pm.cleanCode(raw), category, name, force, current: plugins, reload: reloadPlugins })
    if (r.error) return reply(`❌ ${r.error}`)

    await reply(
      [
        `✅ *Feature ${r.overwritten ? 'change kiya ja sakta hai' : 'Installed'}!*`,
        '',
        `▬ *File:* plugins/${r.cat}/${r.name}.js`,
        `▬ *Command:* ${r.cmds.map((c) => prefix + c).join(', ')}`,
        r.plugin.desc && `▬ *Tafseel:* ${r.plugin.desc}`,
        r.backup && `▬ *Reserve purana:* database/plugin-backup/${r.backup}`,
        '',
        'Langsung aktif, tidak perlu restart.'
      ].filter(Boolean).join('\n')
    )
  }
}
