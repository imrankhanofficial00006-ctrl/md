// cr: Abdul MD
// Command group izafi: antitagall/antitagsw/antivirtex/adminonly, bungkam, blacklist, intro, setwelcome/setbye, totag, pinpesan, kickme
const kit = require("../../lib/kit.js")
const { panel } = require("../../lib/uitext.js")
const { getTargets, userOf, getQuotedText } = require("../../lib/utils.js")
const A = require("../../lib/adapter/group.js")
const groups = require("../../lib/groups.js")

const bad = (m) => Object.assign(new Error('arg'), { userMessage: m })
const toggle = (key, label, desc) => ({ desc, usage: 'on|off', admin: true, run: async (c) => {
  const v = (c.args[0] || '').toLowerCase(); const g = A.G(c.from)
  if (!['on', 'off'].includes(v)) return `${label}: *${g[key] ? 'ACTIVE' : 'Dead'}*\nGunakan ${c.prefix}${c.command} on / off`
  g[key] = v === 'on'; A.st.save()
  return `✅ ${label} ${g[key] ? 'enabled' : 'turned OFF'}.${g[key] ? '\n_Bot zaroori toh Group Admin agar sakta delete kar raha hai Message._' : ''}`
} })
const text = (c) => kit.rest(c.body).trim() || getQuotedText(c.msg) || ''
// save karein bhi ke basis data engine (istemal hota hai Card welcome/goodbye, .welcome, .resetwelcome, .teswelcome)
const toExt = (t) => String(t).replace(/@user\b/gi, '{user}').replace(/@group\b/gi, '{group}')
const extSet = (jid, patch) => { try { const db = require("../../lib/ext/src/lib/haimiya-database.js").getDatabase(); db.setGroup(jid, patch); db.save && db.save() } catch {} }

const specs = {
  antitagall: toggle('antitagall', 'Anti tag-tamam', 'Message delete karein non-admin jo menandai bohot Member sekaligus'),
  antitagsw: toggle('antitagsw', 'Anti tag status Group', 'Message delete karein non-admin jo menandai Group ke zariye status'),
  antivirtex: toggle('antivirtex', 'Anti virus-Text', 'Message delete karein Text virus/bug (bohot lamba ya Character ajeeb) se non-admin'),
  adminonly: toggle('adminonly', 'Mode adminonly', 'Sirf Group Admin jo ijazat use karta hai Command bot is Group mein'),
  bungkam: { desc: 'Bungkam member: sab pesannya delete kiya gaya automatic (mention/reply). `.bungkam list` ke liye list', usage: '@user|list', admin: true, args: true, run: async (c) => {
    const g = A.G(c.from)
    if ((c.args[0] || '').toLowerCase() === 'list') return panel('DIBUNGKAM', [{ head: '🤐 *LIST*', lines: g.muted.length ? g.muted.map((x) => `@${x}`) : ['(kosong)'] }])
    const t = getTargets(c.msg, c.args); if (!t.length) throw bad('Tag/reply Member jo chahte hain dibungkam.')
    for (const j of t) if (!g.muted.includes(userOf(j))) g.muted.push(userOf(j)); A.st.save()
    await c.sock.sendMessage(c.from, { text: `🤐 ${t.map((j) => '@' + userOf(j)).join(', ')} dibungkam. Lepas ke sath ${c.prefix}unbungkam`, mentions: t }, { quoted: c.msg }); return null
  } },
  unbungkam: { desc: 'Lepaskan bungkam member', usage: '@user', admin: true, args: true, run: async (c) => {
    const t = getTargets(c.msg, c.args); const g = A.G(c.from); g.muted = g.muted.filter((x) => !t.some((j) => userOf(j) === x)); A.st.save()
    return `✅ Bungkam dilepas ke liye ${t.length} member.`
  } },
  blacklist: { desc: 'List Black group: shakhs mein blacklist automatic nikala gaya waqt dakhil hon', usage: '<number|@user> | list', admin: true, args: true, run: async (c) => {
    const g = A.G(c.from)
    if ((c.args[0] || '').toLowerCase() === 'list') return panel('BLACKLIST', [{ head: '🚫 *NUMBER*', lines: g.blacklist.length ? g.blacklist : ['(kosong)'] }])
    const t = getTargets(c.msg, c.args).map(userOf); if (!t.length) throw bad('Likhein Number (628xxx) ya tag orangnya.')
    for (const n of t) if (!g.blacklist.includes(n)) g.blacklist.push(n); A.st.save()
    return `🚫 ${t.length} number dakhil hon blacklist.`
  } },
  delblacklist: { desc: 'Delete karein number se blacklist group', usage: '<nomor|@user>', admin: true, args: true, run: async (c) => {
    const t = getTargets(c.msg, c.args).map(userOf); const g = A.G(c.from); g.blacklist = g.blacklist.filter((x) => !t.includes(x)); A.st.save(); return '✅ Deleted se blacklist.'
  } },
  setintro: { desc: 'Set karein paigham perkenalan/qawaneen jo bheja gaya ke member naya', usage: '<teks>', admin: true, args: true, run: async (c) => { A.G(c.from).intro = text(c).slice(0, 1500); A.st.save(); return '✅ Intro Group save hota hai.' } },
  intro: { desc: 'Dikhayein intro group', group: true, run: async (c) => A.G(c.from).intro || `Abhi nahi maujood hai intro. Admin: ${c.prefix}setintro <text>` },
  delintro: { desc: 'Delete karein intro group', admin: true, run: async (c) => { A.G(c.from).intro = ''; A.st.save(); return '🗑️ Intro deleted.' } },
  setwelcome: { desc: 'Set karein text sambutan member naya (@user, @group) & on karein', usage: '<teks>', admin: true, args: true, run: async (c) => { const t = text(c); groups.setGroup(c.from, { welcome: true, welcomeText: t }); extSet(c.from, { welcome: true, welcomeMsg: toExt(t) }); return '✅ Text welcome configured & enabled.\n_Placeholder: @user / {user}, @group / {group}, {count}, {date}, {time}_' } },
  setbye: { desc: 'Set karein text perpisahan member bahir niklein (@user, @group) & on karein', usage: '<teks>', admin: true, args: true, run: async (c) => { const t = text(c); groups.setGroup(c.from, { leave: true, leaveText: t }); extSet(c.from, { leave: true, goodbye: true, goodbyeMsg: toExt(t) }); return '✅ Text perpisahan configured & enabled.' } },
  setpromote: { desc: 'Set karein paigham waqt member banaya gaya admin (@user)', usage: '<teks>', admin: true, args: true, run: async (c) => { A.G(c.from).promoteText = text(c); A.st.save(); return '✅ Message promote configured.' } },
  setdemote: { desc: 'Set karein paigham waqt admin diturunkan (@user)', usage: '<teks>', admin: true, args: true, run: async (c) => { A.G(c.from).demoteText = text(c); A.st.save(); return '✅ Message demote configured.' } },
  totag: { desc: 'Bhejein repeat paigham jo mein-reply sath sath menandai sab member', admin: true, run: async (c) => {
    const ctx = c.msg.message?.extendedTextMessage?.contextInfo; const q = text(c) || ctx?.quotedMessage?.conversation || ctx?.quotedMessage?.extendedTextMessage?.text || ''
    if (!q) throw bad('Reply Message ya likhein teksnya.')
    const md = await c.sock.groupMetadata(c.from)
    await c.sock.sendMessage(c.from, { text: q, mentions: md.participants.map((p) => p.jid || p.id) }); return null
  } },
  pinpesan: { desc: 'Sematkan paigham jo di-reply (24 ghanta)', admin: true, run: async (c) => {
    const ctx = c.msg.message?.extendedTextMessage?.contextInfo; if (!ctx?.stanzaId) throw bad('Reply Message jo chahte hain disematkan.')
    await c.sock.sendMessage(c.from, { pin: { type: 1, time: 86400, key: { remoteJid: c.from, id: ctx.stanzaId, fromMe: false, participant: ctx.participant } } }); return null
  } },
  unpin: { desc: 'Lepas sematan paigham jo di-reply', admin: true, run: async (c) => {
    const ctx = c.msg.message?.extendedTextMessage?.contextInfo; if (!ctx?.stanzaId) throw bad('Reply Message jo disematkan.')
    await c.sock.sendMessage(c.from, { pin: { type: 2, time: 0, key: { remoteJid: c.from, id: ctx.stanzaId, fromMe: false, participant: ctx.participant } } }); return null
  } },
  kickme: { desc: 'Owner: suruh bot bahir niklein se group ye', group: true, run: async (c) => {
    if (!c.isOwner) throw bad('Sirf owner.')
    await c.sock.sendMessage(c.from, { text: '👋 Bot pamit. Shukriya ho chuka use karta hai!' }); await c.sock.groupLeave(c.from); return null
  } },
  statusgroup: { desc: 'Summary feature proteksi group jo on', admin: true, run: async (c) => {
    const g = A.G(c.from); const on = (v) => (v ? '✅' : '▫️')
    return panel('PROTEKSI GROUP', [{ head: '🛡️ *STATUS*', lines: [`${on(g.antitagall)} antitagall`, `${on(g.antitagsw)} antitagsw`, `${on(g.antivirtex)} antivirtex`, `${on(g.adminonly)} adminonly`, `🤐 dibungkam : ${g.muted.length}`, `🚫 blacklist : ${g.blacklist.length}`, `${on(g.intro)} intro`] }])
  } }
}
module.exports = kit.multi({ name: 'haimiya-group', category: 'group', emoji: '🛡️', desc: 'Anti tag-all/virtex, bungkam, blacklist, intro, setwelcome, totag, pin', specs, alias: { leavegc: 'kickme', out: 'kickme', tag: 'totag' } })
