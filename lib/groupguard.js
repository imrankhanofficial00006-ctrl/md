// cr: Abdul MD
// lib/groupguard.js — penjaga group: anti-kudeta, antifake, aur Schedule kholein-band karein automatic.
// Dipanggil se lib/groups.js (event member/admin changed) aur lib/scheduler.js (ghanta walking).
const { createStore } = require('./store')
const { userOf, isBot } = require('./utils')
const owners = require('./owners')

const TZ = 'Asia/Jakarta'
const store = createStore('groupguard', { groups: {} })

const DEF = () => ({
  kudeta: { on: false, mode: 'demote', strict: false, trust: [] },
  fake: { on: false, allow: ['62'] },
  auto: { open: null, close: null, lastOpen: '', lastClose: '' }
})

// Lein settings group (dilengkapi default). Object jo returned ijazat tabdeel kiya gaya phir panggil save().
function cfg(gid) {
  const g = (store.data.groups[gid] ||= DEF())
  const d = DEF()
  g.kudeta = { ...d.kudeta, ...g.kudeta }
  g.fake = { ...d.fake, ...g.fake }
  g.auto = { ...d.auto, ...g.auto }
  return g
}
const save = () => store.save()

// ---------------------------------------------------------------- Identity (number / LID)
const aliasesOf = (p) =>
  typeof p === 'string'
    ? [userOf(p)]
    : [...new Set([p.id, p.jid, p.lid, p.phoneNumber, p.phone_number].filter(Boolean).map(userOf))]

const intersects = (a, b) => a.some((x) => b.includes(x))

// List member group ke sath sab pengenalnya (number aur LID) taake sakta hai dicocokkan
function membersOf(meta) {
  return (meta.participants || []).map((p) => ({ raw: p, ids: aliasesOf(p), admin: p.admin || null }))
}

function superIds(meta) {
  const ids = membersOf(meta).filter((m) => m.admin === 'superadmin').flatMap((m) => m.ids)
  return [...new Set([...ids, meta.owner, meta.ownerPn].filter(Boolean).map(userOf))]
}

// Perluas ek set pengenal ke sath pengenal doosra ka member jo sama (LID <-> number)
function expand(ids, members) {
  const out = new Set(ids)
  for (const m of members) if (intersects(m.ids, ids)) m.ids.forEach((x) => out.add(x))
  return [...out]
}

// Trusted = Creator group (superadmin), Bot Owner, ya list trust group ye
function isTrusted(ids, g, meta) {
  if (!ids.length) return false
  if (intersects(ids, superIds(meta))) return true
  if (ids.some((x) => owners.isOwner(`${x}@s.whatsapp.net`))) return true
  return g.kudeta.trust.some((t) => intersects(ids, t.ids))
}

const tag = (jid) => `@${userOf(jid)}`

// Kya bot khud admin Group mein ye?
function botIsAdmin(sock, meta) {
  const mine = [sock.user?.id, sock.user?.lid].filter(Boolean).map(userOf)
  return membersOf(meta).some((m) => m.admin && intersects(m.ids, mine))
}

// ---------------------------------------------------------------- event member / admin changed
async function onParticipants(sock, ev) {
  const gid = ev && ev.id
  if (!gid || !String(gid).endsWith('@g.us')) return
  const act = ev.action
  const g = cfg(gid)
  const kudetaOn = g.kudeta.on && (act === 'promote' || act === 'demote' || act === 'remove')
  const fakeOn = g.fake.on && act === 'add'
  if (!kudetaOn && !fakeOn) return

  const author = ev.author || ''
  if (author && isBot(sock, author)) return // Action bot khud (mis. returning admin) mat processed dobara

  const meta = await sock.groupMetadata(gid)
  const members = membersOf(meta)
  const botAdmin = botIsAdmin(sock, meta)

  const actorIds = expand([author, ev.authorPn].filter(Boolean).map(userOf), members)
  const parts = (ev.participants || []).map((p) => ({
    jid: typeof p === 'string' ? p : p.id || p.jid,
    raw: p,
    ids: expand(aliasesOf(p), members)
  }))
  const say = (text, jids) => sock.sendMessage(gid, { text, mentions: jids.filter(Boolean) }).catch(() => {})

  // ---------------- ANTI KUDETA ----------------
  if (kudetaOn) {
    if (!author) return // pelaku nahi known (mis. member bahir niklein khud)
    if (isTrusted(actorIds, g, meta)) return // Creator group / owner / trust ijazat change admin

    // pelaku khud jo bahir niklein (nahi hai nikala gaya)
    if (act === 'remove' && parts.every((p) => intersects(p.ids, actorIds))) return

    const punish = async () => {
      const how = g.kudeta.mode === 'kick' ? 'remove' : 'demote'
      try {
        await sock.groupParticipantsUpdate(gid, [author], how)
        return how === 'remove' ? 'removed se Group' : 'dicopot se admin'
      } catch {
        return 'Failed dihukum (bot nahi berhak)'
      }
    }

    if (act === 'demote' || act === 'remove') {
      const victims = parts.filter((p) => isTrusted(p.ids, g, meta))
      if (!victims.length) return
      if (!botAdmin) {
        return say(`⚠️ *ANTI-KUDETA*\n${tag(author)} ${act === 'demote' ? 'mencopot' : 'removing'} ${victims.map((v) => tag(v.jid)).join(', ')}, lekin bot nahi hai admin is liye nahi sakta hai returning.`, [author, ...victims.map((v) => v.jid)])
      }
      const back = []
      const failed = []
      for (const v of victims) {
        try {
          const res = await sock.groupParticipantsUpdate(gid, [v.jid], act === 'demote' ? 'promote' : 'add')
          const st = String(res?.[0]?.status ?? '200')
          st === '200' ? back.push(v.jid) : failed.push(v.jid)
        } catch {
          failed.push(v.jid)
        }
      }
      const result = await punish()
      return say(
        [
          '> ―――《 ❝ ANTI-KUDETA ❞ 》―――',
          `> 🚨 ${tag(author)} trying ${act === 'demote' ? 'mencopot admin' : 'removing Member'} jo protected.`,
          '',
          '> [ 🛡️ *TINDAKAN BOT* ]',
          back.length && `> ➥ Returned : ${back.map(tag).join(', ')}`,
          failed.length && `> ➥ Nakaam returned : ${failed.map(tag).join(', ')}${act === 'remove' ? ' (shayad privasi Invitation, add karein manual)' : ''}`,
          `> ➥ Pelaku : ${tag(author)} ${result}`
        ]
          .filter(Boolean)
          .join('\n'),
        [author, ...back, ...failed]
      )
    }

    if (act === 'promote' && g.kudeta.strict) {
      const promoted = parts.filter((p) => !isTrusted(p.ids, g, meta))
      if (!promoted.length) return
      if (!botAdmin) return say(`⚠️ *ANTI-KUDETA (ketat)*\n${tag(author)} add kar raha admin baghair Permission, lekin bot nahi hai admin is liye nahi sakta hai cancel kar raha hai.`, [author])
      let ok = 0
      for (const p of promoted) {
        try {
          await sock.groupParticipantsUpdate(gid, [p.jid], 'demote')
          ok++
        } catch {}
      }
      return say(
        ['> ―――《 ❝ ANTI-KUDETA ❞ 》―――', `> 🚨 ${tag(author)} add kar raha admin baghair Permission Creator group.`, '', '> [ 🛡️ *TINDAKAN BOT* ]', `> ➥ Cancelled : ${ok} se ${promoted.length} Promo`, '> ➥ Mode ketat: hanya pembuat grup / daftar trust yang boleh menambah admin'].join('\n'),
        [author]
      )
    }
    return
  }

  // ---------------- ANTIFAKE ----------------
  if (fakeOn) {
    if (!botAdmin) return console.log('[GUARD] antifake: bot nahi hai admin, dilewati')
    // member jo shamil kiya gaya seedha ki taraf se admin dianggap disengaja
    const authorMember = author && members.find((m) => intersects(m.ids, actorIds))
    if (authorMember?.admin && !parts.every((p) => intersects(p.ids, actorIds))) return

    const out = []
    for (const p of parts) {
      if (isBot(sock, p.jid)) continue
      const pnJid = [p.raw?.phoneNumber, p.raw?.jid, p.jid].find((j) => typeof j === 'string' && j.endsWith('@s.whatsapp.net'))
      if (!pnJid) {
        console.log('[GUARD] antifake: number nahi sakta hai read kiya gaya (LID), dilewati')
        continue
      }
      const number = userOf(pnJid)
      if (g.fake.allow.some((pre) => number.startsWith(pre))) continue
      if (owners.isOwner(pnJid)) continue
      try {
        await sock.groupParticipantsUpdate(gid, [p.jid], 'remove')
        out.push({ jid: p.jid, number })
      } catch {}
    }
    if (out.length) {
      await say(
        ['> ―――《 ❝ ANTIFAKE ❞ 》―――', `> 🚫 ${out.length} number nikala gaya automatic.`, '', '> [ 📋 *DETAIL* ]', ...out.map((o) => `> ➥ +${o.number}`), `> ➥ Code Country jo allowed : ${g.fake.allow.map((x) => '+' + x).join(', ')}`].join('\n'),
        []
      )
    }
  }
}

// ---------------------------------------------------------------- Schedule kholein-band karein automatic
let sockRef = null
let started = false

function nowWib(now = new Date()) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(now)
  const v = (t) => p.find((x) => x.type === t).value
  return { date: `${v('year')}-${v('month')}-${v('day')}`, hm: `${v('hour')}:${v('minute')}` }
}
const mins = (hm) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3, 5))

// Run karein Schedule jo waktunya ho chuka pahuncha (toleransi 15 minute agar bot naya menyala). now sakta hai filled ke liye uji.
async function tick(now = new Date(), sock = sockRef) {
  if (!sock) return
  const { date, hm } = nowWib(now)
  for (const [gid, raw] of Object.entries(store.data.groups)) {
    if (!raw.auto || (!raw.auto.open && !raw.auto.close)) continue
    const g = cfg(gid)
    for (const kind of ['close', 'open']) {
      const t = g.auto[kind]
      const last = kind === 'close' ? 'lastClose' : 'lastOpen'
      if (!t || g.auto[last] === date) continue
      const diff = mins(hm) - mins(t)
      if (diff < 0 || diff >= 15) continue
      g.auto[last] = date // tandai pehle taake nahi repeat kar raha hai agar nakaam
      save()
      try {
        await sock.groupSettingUpdate(gid, kind === 'close' ? 'announcement' : 'not_announcement')
        const other = kind === 'close' ? g.auto.open : g.auto.close
        await sock.sendMessage(gid, {
          text:
            kind === 'close'
              ? `🔒 *Group CLOSED Automatic*\nSchedule band karein ${t} WIB. Sirf admin jo sakta hai bhej raha paigham.${other ? `\nOpened dobara hit ${other} WIB.` : ''}`
              : `🔓 *Group OPENED Automatic*\nSchedule kholein ${t} WIB. Sab member sakta hai bhej raha paigham.${other ? `\nClosed dobara hit ${other} WIB.` : ''}`
        })
      } catch (err) {
        console.log(`[AUTOGC] nakaam ${kind} ${gid}:`, err.message)
      }
    }
  }
}

// Dipanggil har Connection Open; interval sirf banaya gaya bohot
function start(sock) {
  sockRef = sock
  try {
    require('./compat').logOnce(sock) // summary kompatibilitas Baileys mein konsol (bohot)
  } catch {}
  if (started) return
  started = true
  setInterval(() => tick().catch((e) => console.log('[AUTOGC]', e.message)), 20000)
}

module.exports = { cfg, save, botIsAdmin, onParticipants, start, tick, nowWib, aliasesOf, membersOf, superIds, expand, isTrusted, intersects, TZ }
