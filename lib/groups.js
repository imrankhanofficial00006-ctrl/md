// cr: Abdul MD
// Settings per group (antilink, welcome, leave) + handler member dakhil hon/bahir niklein
const fs = require('fs')
const path = require('path')
const { userOf, isBot } = require('./utils')

const dir = path.join(__dirname, '..', 'database')
const file = path.join(dir, 'groups.json')

let data = {}
try {
  data = JSON.parse(fs.readFileSync(file, 'utf8'))
} catch {}

let timer = null
function save() {
  clearTimeout(timer)
  timer = setTimeout(() => {
    try {
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(file, JSON.stringify(data, null, 2))
    } catch (err) {
      console.log('[GROUPS] nakaam save kar raha hai:', err.message)
    }
  }, 1000)
}

const DEFAULTS = {
  antilink: 'off', // 'off' | 'wa' (link group WhatsApp) | 'all' (sab link)
  welcome: false,
  leave: false,
  welcomeText: 'Salam @user, Khush Aamdeed *@group*! 👋',
  leaveText: 'Mubarak rehta hai @user 👋'
}

const getGroup = (jid) => ({ ...DEFAULTS, ...(data[jid] || {}) })

const listGroups = () => Object.entries(data)

function setGroup(jid, patch) {
  data[jid] = { ...(data[jid] || {}), ...patch }
  save()
}

// ---------- Plugin welcome / leave (pattern sama, farq label) ----------
function greetingPlugin(kind, label, desc) {
  const textKey = `${kind}Text`
  return {
    name: kind,
    command: [kind],
    category: 'group',
    desc,
    usage: 'on|off|set <text>',
    admin: true,
    run: async ({ from, args, body, prefix, reply }) => {
      const sub = (args[0] || '').toLowerCase()
      const g = getGroup(from)

      if (sub === 'on' || sub === 'off') {
        setGroup(from, { [kind]: sub === 'on' })
        return reply(`Paigham ${label} ${sub === 'on' ? 'enabled' : 'turned OFF'}.`)
      }

      if (sub === 'set') {
        const text = body.match(/^\S+\s+set\s+([\s\S]+)/i)?.[1]?.trim()
        if (!text) {
          return reply(`Fill karein teksnya.\nMisaal: ${prefix}${kind} set ${DEFAULTS[textKey]}`)
        }
        setGroup(from, { [textKey]: text })
        return reply(`Text ${label} tabdeel kiya gaya.`)
      }

      await reply(
        [
          `*Paigham ${label.toUpperCase()}*`,
          `Status: ${g[kind] ? 'Active' : 'Dead'}`,
          `Text: ${g[textKey]}`,
          '',
          `${prefix}${kind} on | off`,
          `${prefix}${kind} set <text>`,
          'Placeholder: @user, @group'
        ].join('\n')
      )
    }
  }
}

// ---------- Event member dakhil hon / bahir niklein ----------
async function handleParticipants(sock, ev) {
  // Penjaga group (anti-kudeta, antifake) — walking zyada pehle, nahi mengganggu welcome/leave
  try {
    await require('./groupguard').onParticipants(sock, ev)
  } catch (err) {
    console.log('[GUARD] nakaam:', err.message)
  }
  const { id, participants, action } = ev
  if (action !== 'add' && action !== 'remove') return
  const kind = action === 'add' ? 'welcome' : 'leave'
  const g = getGroup(id)

  // Path bunyadi: Card welcome/goodbye engine (read karta hai basis data engine: .welcome on/off, .setwelcome, .setwelcometype, wagera.)
  let extGroup = null
  try { extGroup = require('./ext/src/lib/haimiya-database.js').getDatabase().getGroup(id) } catch {}
  const extOn = !!extGroup && (kind === 'welcome' ? extGroup.welcome === true : extGroup.leave === true || extGroup.goodbye === true)
  if (extOn) {
    try {
      const meta = await sock.groupMetadata(id)
      const send = kind === 'welcome'
        ? require('./ext/plugins/e8/group/welcome.js').sendWelcomeMessage
        : require('./ext/plugins/e8/group/goodbye.js').sendGoodbyeMessage
      let okAll = true
      for (const p of participants) {
        const jid = typeof p === 'string' ? p : p.id || p.jid
        if (!jid || isBot(sock, jid)) continue
        const r = await send(sock, id, jid, meta)
        if (r === false) okAll = false
      }
      if (okAll) return
    } catch (err) {
      console.log(`[${kind.toUpperCase()}] Card engine nakaam, istemal karein text normal:`, err.message)
    }
  }
  if (!g[kind] && !extOn) return

  let subject = ''
  try {
    subject = (await sock.groupMetadata(id)).subject
  } catch {}

  for (const p of participants) {
    const jid = typeof p === 'string' ? p : p.id || p.jid
    if (!jid || isBot(sock, jid)) continue

    const rawText = (extGroup && (kind === 'welcome' ? extGroup.welcomeMsg : extGroup.goodbyeMsg)) || g[`${kind}Text`]
    const text = String(rawText)
      .replace(/@user\b|\{user\}|\{number\}/gi, `@${userOf(jid)}`)
      .replace(/@group\b|\{group\}/gi, subject)

    let photo
    try {
      photo = await sock.profilePictureUrl(jid, 'image')
    } catch {}

    try {
      if (photo) {
        await sock.sendMessage(id, { image: { url: photo }, caption: text, mentions: [jid] })
        continue
      }
    } catch {}
    await sock.sendMessage(id, { text, mentions: [jid] })
  }
}

module.exports = { listGroups, getGroup, setGroup, greetingPlugin, handleParticipants }
