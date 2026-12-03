// cr: Abdul MD
// Feature owner/sp2 — manajemen plugin + bhejein code plugin taur par privat Group mein (BPR)
//   .sp2 + <[category/]naam> (reply code / file .js) -> install karein plugin
//   .sp2 - <command>                                    -> delete karein plugin (dicadangkan)
//   .sp2 ? <command> -> lein code plugin
//   .sp2 @user <command> -> bhejein code ke user wo sirf, mein mein group
const fs = require('fs')
const path = require('path')
const pm = require('../../lib/pluginmgr')
const { getMedia, getQuotedText, getContextInfo } = require('../../lib/utils')
const { sendBatchPrivateRelayUnified } = require('../../lib/privrelay')

const ROOT = path.join(__dirname, '..', '..')

// file stub engine -> code aslinya maujood hai mein engine/<pack>/plugins/<rel>.js
function sourceOf(file) {
  const raw = fs.readFileSync(file, 'utf8')
  const m = raw.match(/lib\/engine\/(engine\d+)'\)\.(?:plugin|hook)\(\s*["']([^"']+)["']/)
  if (m) {
    const real = path.join(ROOT, 'engine', m[1], 'plugins', m[2] + '.js')
    if (fs.existsSync(real)) return { code: fs.readFileSync(real, 'utf8'), file: real }
  }
  return { code: raw, file }
}

const find = (plugins, q) => plugins.find((p) => pm.commandsOf(p).includes(q) || String(p.name).toLowerCase() === q || (p.__file && path.basename(p.__file, '.js').toLowerCase() === q))

module.exports = {
  name: 'sp2',
  command: ['sp2', 'sp'],
  category: 'owner',
  emoji: '🛠️',
  desc: 'Manajemen plugin (add karein, delete karein, lein) + bhejein code plugin privat Group mein via BPR',
  usage: 'sp2 + naam | sp2 - command | sp2 ? command | sp2 @user command',
  owner: true,
  run: async ({ sock, msg, from, args, body, prefix, command, isGroup, plugins, reloadPlugins, reply }) => {
    const ci = getContextInfo(msg) || {}
    const mentioned = ci.mentionedJid || []
    const target = mentioned[0] || (ci.quotedMessage && ci.participant) || null
    const op = args[0] && ['+', '-', '?'].includes(args[0][0]) ? args[0][0] : null

    if (!op && !target) {
      return reply(`🛠️ *PLUGIN MANAGER*\n\nFormat: \`${prefix}${command} [Option] [naam/command]\`\n\n*Option:*\n  \`+\` add karein/save karein plugin (reply code / file .js)\n  \`-\` delete karein plugin\n  \`?\` lein code plugin\n\n*Bhejein privat (BPR, Group mein):*\n  \`${prefix}${command} @user Command\``)
    }

    const words = (op ? args.slice(1) : args).filter((a) => !a.startsWith('@') && a !== '-f')
    const query = (words[0] || '').toLowerCase().replace(/^[./!#]/, '')
    if (!query) return reply('❌ Naam likhein ya command plugin.')

    if (op === '+') {
      const spec = words[0]
      const [cat, nm] = spec.includes('/') ? spec.split('/') : [null, spec]
      const name = nm.replace(/\.(js|cjs)$/i, '')
      let raw = ''
      const doc = await getMedia(sock, msg, ['documentMessage']).catch(() => null)
      if (doc) raw = doc.buffer.toString('utf8')
      if (!raw) raw = getQuotedText(msg)
      if (!raw) { const nl = String(body || '').indexOf('\n'); if (nl !== -1) raw = body.slice(nl + 1) }
      if (!raw.trim()) return reply('❌ Paigham ko reply karein contains code ya bhejein file .js ke liye save hota hai.')
      const r = pm.install({ code: pm.cleanCode(raw), category: cat, name, force: args.includes('-f'), current: plugins, reload: reloadPlugins })
      if (r.error) return reply(`❌ ${r.error}`)
      return reply(`✅ *Plugin ${r.overwritten ? 'change kiya ja sakta hai' : 'Installed'}!*\n\n📍 plugins/${r.cat}/${r.name}.js\n⚙️ Command: ${r.cmds.map((c) => prefix + c).join(', ')}\n\n> Seedha on, baghair restart.`)
    }

    const plugin = find(plugins, query)
    if (!plugin || !plugin.__file) {
      const similar = plugins.filter((p) => p.__file && (String(p.name).includes(query) || pm.commandsOf(p).some((c) => c.includes(query)))).slice(0, 5).map((p) => `> • ${path.relative(pm.PDIR, p.__file)}`)
      return reply(`❌ Plugin \`${query}\` nahi mila.${similar.length ? `\n\n*Shayad Meaning aap:*\n${similar.join('\n')}` : ''}`)
    }

    if (op === '-') {
      const r = pm.remove({ plugin, reload: reloadPlugins })
      if (r.error) return reply(`❌ ${r.error}`)
      return reply(`🗑️ *Plugin \`${r.file}\` delete kiya gaya.*\nReserve: database/plugin-backup/${r.backup}`)
    }

    const src = sourceOf(plugin.__file)
    const rel = path.relative(pm.PDIR, plugin.__file)

    if (op === '?') {
      return sock.sendMessage(from, { document: Buffer.from(src.code), mimetype: 'text/javascript', fileName: path.basename(src.file) }, { quoted: msg })
    }

    // bhejein privat via BPR
    if (!isGroup) return reply('❌ *Bhejein privat via BPR sirf sakta hai Group mein.*')
    await sock.sendMessage(from, { react: { text: '⏳', key: msg.key } }).catch(() => {})
    try {
      const payload = {
        interactiveMessage: {
          header: { title: '', hasMediaAttachment: false },
          body: { text: '' },
          footer: { text: `Code plugin \`${rel}\`:` },
          nativeFlowMessage: { buttons: [{ name: 'cta_copy', buttonParamsJson: JSON.stringify({ display_text: 'copy karein code', id: 'copy_plugin_code', copy_code: src.code }) }] },
          contextInfo: { mentionedJid: [target] }
        }
      }
      await sendBatchPrivateRelayUnified(sock, from, [target], payload, {
        msgForOthers: '🔒 _[Koi shakhs send kar raha hai source code plugin taur par secret]_',
        additionalNodes: [{ tag: 'biz', attrs: {}, content: [{ tag: 'interactive', attrs: { type: 'native_flow', v: '1' }, content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }] }] }]
      })
      await sock.sendMessage(from, { react: { text: '✅', key: msg.key } }).catch(() => {})
    } catch (e) {
      console.log('[SP2] BPR:', e.message)
      await sock.sendMessage(from, { react: { text: '❌', key: msg.key } }).catch(() => {})
      return reply(`⚠️ Bhejne mein nakami hui code via BPR: ${e.message}`)
    }
  }
}
