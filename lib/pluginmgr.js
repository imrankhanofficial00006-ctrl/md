// cr: Abdul MD
// Pemasangan plugin se WhatsApp (.addfitur). Code diuji pehle folder mein staging pehle sahi-sahi installed.
const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')

const ROOT = path.join(__dirname, '..')
const PDIR = path.join(ROOT, 'plugins')
const STAGE = path.join(PDIR, '.stage') // sedalam plugins/<category>/ agar require('../../lib/..') Fixed sahi
const BACKUP = path.join(ROOT, 'database', 'plugin-backup')
const MAX_BYTES = 200 * 1024
const PROTECTED = new Set(['addfitur', 'delfitur', 'getfitur', 'reloadfitur', 'menu', 'restart'])

let busy = false

const TEMPLATE = `module.exports = {
 name: 'example',
 command: ['example', 'cth'],
 category: 'tools',
 desc: 'Tafseel singkat feature',
 usage: '<teks>',
 // owner: true, // sirf owner
 // group: true, // sirf Group mein
 // admin: true, // sirf admin group
 run: async ({ sock, msg, from, sender, args, text, prefix, reply }) => {
 if (!text) return reply(\`Example: \${prefix}example Salam\`)
    await reply(\`Aap likh raha hai: \${text}\`)
  }
}`

const commandsOf = (p) => (Array.isArray(p.command) ? p.command : [p.command]).map((c) => String(c).toLowerCase())
const validName = (s) => /^[a-z0-9][a-z0-9_-]{0,38}$/i.test(s || '')
const categories = () => {
  const dirs = fs.existsSync(PDIR) ? fs.readdirSync(PDIR, { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith('.')).map((e) => e.name) : []
  return [...new Set([...require('./categories').ORDER, ...dirs])].filter((c) => c !== 'system') // 'system' = hook baghair command, nahi hai category menu
}

// Buang Fence code ``` jo aksar shamil hon tertempel se chat
function cleanCode(raw) {
  let c = String(raw || '').replace(/\r\n/g, '\n').trim()
  const m = c.match(/^```[a-z]*\n([\s\S]*?)\n?```$/i)
  if (m) c = m[1]
  return c.replace(/^\u200b|\u200b$/g, '').trim() + '\n'
}

function diagnose(code) {
  if (/^\s*(import\s.+from\s|export\s+(default|const|function|async))/m.test(code)) {
    return 'Code use karta hai import/export (ESM). Plugin zaroori hai CommonJS: istemal karein require(...) aur module.exports = { ... }.'
  }
  if (!/module\.exports|exports\./.test(code)) {
    return 'Ye Script mandiri, nahi hai plugin. Bungkus mein module.exports = { name, command, category, desc, run }. Dekhein misaal: .addfitur template'
  }
  return null
}

function syntaxCheck(file) {
  const r = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8', timeout: 15000 })
  if (r.status === 0) return null
  const lines = String(r.stderr).split('\n').map((l) => l.trim()).filter(Boolean)
  const where = lines.find((l) => /:\d+$/.test(l)) || ''
  const msg = lines.find((l) => /Error/.test(l)) || lines[0] || 'error sintaks'
  return `${msg}${where ? ` (${path.basename(where).replace(/^[^:]*:/, 'Row ')})` : ''}`
}

// opts: { code, category?, name, force?, current: [plugin...], reload: () => nateeja }
function install({ code, category, name, force = false, current, reload }) {
  if (busy) return { error: 'Ho raha maujood hai Process pemasangan doosra. Koshish karein thora dobara.' }
  if (!validName(name)) return { error: 'Naam file ghalat hai. Istemal karein Letter/number/_/- sirf (Max 39 Character).' }
  if (Buffer.byteLength(code) > MAX_BYTES) return { error: `Code bohot bada hai (Max ${MAX_BYTES / 1024} KB).` }
  const hint = diagnose(code)
  if (hint) return { error: hint }

  busy = true
  fs.mkdirSync(STAGE, { recursive: true })
  const staged = path.join(STAGE, `${Date.now()}-${name}.js`)
  let target
  try {
    fs.writeFileSync(staged, code)

    const syn = syntaxCheck(staged)
    if (syn) return { error: `Error sintaks: ${syn}` }

    // load karein bohot ke liye checking bentuknya
    let plugin
    try {
      delete require.cache[require.resolve(staged)]
      plugin = require(staged)
    } catch (e) {
      const mod = String(e.paigham).match(/Nahi kar sakte find module '([^'./][^']*)'/)
      return { error: mod ? `Module "${mod[1]}" abhi nahi Installed. Run karein server par: npm install ${mod[1]}` : `Failed! Load nahi ho saka code: ${String(e.message).slice(0, 160)}` }
    } finally {
      delete require.cache[staged]
    }
    if (!plugin || typeof plugin.run !== 'function' || !plugin.command) return { error: 'Format plugin ghalat: mandatory maujood hai run (Function) aur command. Dekhein misaal: .addfitur template' }
    const cmds = commandsOf(plugin)

    const cat = category || (categories().includes(require('./categories').canon(plugin.category)) ? require('./categories').canon(plugin.category) : 'custom')
    if (!validName(cat)) return { error: 'Naam category/folder ghalat hai.' }
    target = path.join(PDIR, cat, `${name}.js`)
    if (!target.startsWith(PDIR + path.sep)) return { error: 'Location nahi allowed.' }
    if (PROTECTED.has(name) || cmds.some((c) => PROTECTED.has(c))) return { error: 'Naam/command wo protected aur nahi ijazat ditimpa.' }

    // bentrok command ke sath plugin doosra
    const clash = []
    for (const c of cmds) {
      const owner = current.find((p) => commandsOf(p).includes(c) && p.__file !== target)
      if (owner) clash.push(`.${c} (${path.relative(PDIR, owner.__file || '?')})`)
    }
    if (clash.length) return { error: `Command ho chuka used plugin doosra: ${clash.join(', ')}. Change karein command-.` }

    const existed = fs.existsSync(target)
    if (existed && !force) return { error: `Plugin ${cat}/${name}.js pehle se maujood hai. Add karein -f ke liye menimpa (purana wala dicadangkan).` }
    let backup = null
    if (existed) {
      fs.mkdirSync(BACKUP, { recursive: true })
      backup = path.join(BACKUP, `${cat}-${name}-${Date.now()}.js`)
      fs.copyFileSync(target, backup)
    }

    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.renameSync(staged, target)
    let res
    try {
      res = reload() || { nakaam: [] }
    } catch (e) {
      // reload melempar error: return karein Condition semula taake nahi maujood hai plugin damaged tertinggal
      if (backup) fs.copyFileSync(backup, target)
      else fs.rmSync(target, { force: true })
      try { reload() } catch {}
      return { error: `Pemuatan repeat Failed (${String(e && e.message || e).slice(0, 160)}). Returned jaise semula.` }
    }
    const bad = (res.nakaam || []).find((f) => path.join(PDIR, f.file) === target)
    if (bad) {
      // nakaam baad installed: return karein Condition semula
      if (backup) fs.copyFileSync(backup, target)
      else fs.rmSync(target, { force: true })
      reload()
      return { error: `Failed loaded ke baad installed (${String(bad.error).slice(0, 120)}). Returned jaise semula.` }
    }
    return { ok: true, cat, name, cmds, overwritten: existed, backup: backup && path.basename(backup), plugin }
  } finally {
    fs.rmSync(staged, { force: true })
    busy = false
  }
}

function remove({ plugin, reload }) {
  const file = plugin.__file
  if (!file || !file.startsWith(PDIR + path.sep)) return { error: 'Location plugin nahi recognized.' }
  const base = path.basename(file, '.js')
  if (PROTECTED.has(base) || commandsOf(plugin).some((c) => PROTECTED.has(c))) return { error: 'Plugin inti protected aur nahi ijazat delete kiya gaya.' }
  fs.mkdirSync(BACKUP, { recursive: true })
  const backup = path.join(BACKUP, `${path.basename(path.dirname(file))}-${base}-${Date.now()}.js`)
  fs.copyFileSync(file, backup)
  fs.rmSync(file, { force: true })
  try {
    reload()
  } catch (e) {
    // file ho chuka dicadangkan & delete kiya gaya; report karein sirf, mat lempar error raw
    return { ok: true, file: path.relative(PDIR, file), backup: path.basename(backup), warn: `reload Failed: ${String(e && e.message || e).slice(0, 160)}` }
  }
  return { ok: true, file: path.relative(PDIR, file), backup: path.basename(backup) }
}

module.exports = { install, remove, cleanCode, TEMPLATE, commandsOf, categories, validName, PDIR, BACKUP, PROTECTED }
