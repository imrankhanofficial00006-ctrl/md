// cr: Abdul MD
// Auto AI: bot reply kar raha hai obrolan normal (baghair command) use karta hai AI Termai (logic-bell)
//   .autoai on | off → Alive/band karein chat mein ye (group: admin/owner)
//   .autoai on-all | off-all    → owner: sab chat
//   .autoai on-group | off-group | on-private | off-private → owner: default group / chat Private
//   .resetaichat → delete karein History ingatan AI ka aap
// Pemicu: chat Private = sab paigham | group = paigham diawali naam bot, mention bot, ya reply jawab AI.
// Opsional di config.js: global.autoai = { name, aliases: [], persona, awaz }

const axios = require('axios')
const { cfg, tJson, tImage, bard, imageEdit, minimizeImage } = require('../../lib/services/termai.cjs')
const { pickImage, reactTo } = require('../../lib/hitoshi-compat.cjs')
const { liveDoc } = require('../../lib/hitoshi-compat.cjs')
const PERSONA = require('../../lib/services/autoai-persona.cjs')

const { data: db, save } = liveDoc('autoai', { chats: {}, def: { group: false, private: false } })
const answerIds = new Set()
const lastUse = new Map()
const busy = new Set()
const COOLDOWN = 2500

const opt = () => global.autoai || {}
const botName = () => String(opt().name || global.namebot || 'Bot').trim()
const ownerName = () => String(global.ownername || 'Owner')
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const num = j => String(j || '').split('@')[0].split(':')[0]

const rememberAnswer = (id) => {
  if (!id) return
  answerIds.add(id)
  while (answerIds.size > 500) answerIds.delete(answerIds.values().next().value)
}

const isOn = (m) => {
  const v = db.chats?.[m.chat]
  if (typeof v === 'boolean') return v
  return !!db.def?.[m.isGroup ? 'group' : 'private']
}

const triggerNames = () => {
  const full = botName().toLowerCase()
  const first = full.split(/\s+/)[0]
  return [...new Set([full, first, ...(opt().aliases || []).map(a => String(a).toLowerCase())].filter(a => a.length >= 3))]
}

const isBotMentioned = (sock, m) => {
  const me = [sock.user?.id, sock.user?.lid].filter(Boolean).map(num)
  return (m.mentionedJid || []).some(j => me.includes(num(j)))
}

const buildCommands = (hasImage) => {
  const name = botName()
  const cmds = [
    { description: 'Agar zaroorat hai direspon ke sath awaz', output: { cmd: 'voice', msg: `Paigham yahan. Istemal karein gaya baat karein ${name} jo interesting aur realistis, Complete ke sath Sign read karein jo exact agar sunayi de raha hai Alive waqt diucapkan.` } },
    { description: 'Agar paigham hai Request ke liye membuatkan tasveer', output: { cmd: 'txt2img', msg: 'fill karein paigham singkat jo menyertai tasveer', cfg: { prompt: 'fill karein Text prompt jo menggambarkan Image jo desired. Likhein language mein English.' } } },
    { description: 'Agar contains paigham jo needs jawab se internet ya talash engine', output: { cmd: 'bard', cfg: { query: 'fill karein Question yg dimaksud mein Message' } } }
  ]
  if (hasImage) cmds.push({ description: 'Agar paigham hai Request kar raha hai pengeditan ya Change par tasveer', output: { cmd: 'img2img', msg: 'fill karein paigham singkat jo menyertai tasveer', cfg: { prompt: 'fill karein Text prompt jo explaining Change jo desired par Image. Likhein language mein English' } } })
  return cmds
}

// ───────── command: .autoai / .resetaichat ─────────
async function command(m, { sock, text, prefix, command: cmd, reply, isOwner, isAdmin }) {
  const p = prefix || '.'
  if (/^(resetaichat|clearsesichat)$/i.test(cmd)) {
    try {
      const r = await tJson('/api/chat/logic-bell/reset', { params: { id: num(m.sender) } })
      let msg = r?.msg || r?.message || '✅ History ingatan AI aap Success cleaned!'
      if (/not found/i.test(msg)) msg = 'ℹ️ History ingatan AI Aapne abhi nahi maujood hai ya ho chuka saaf.'
      return reply(msg)
    } catch (e) {
      return reply('ℹ️ History ingatan AI aap abhi nahi maujood hai ya ho chuka saaf.')
    }
  }

  const sub = String(text || '').trim().toLowerCase()
  const state = isOn(m) ? 'ACTIVE ✅' : 'DEAD ❌'
  const help = `*🤖 AUTO AI*\nStatus chat ye: *${state}*\n\n• *${p}autoai on* / *off* — chat ye${m.isGroup ? ' (Group Admin)' : ''}\n• *${p}autoai on-all* / *off-all* — sab chat (owner)\n• *${p}autoai on-group* / *off-group* — default group (owner)\n• *${p}autoai on-private* / *off-private* — default chat Private (owner)\n• *${p}resetaichat* — delete karein History ingatan AI aap\n\n_Di chat Private bot reply kar raha hai sab paigham. Group mein, panggil naam bot (${botName()}), mention bot, ya reply jawab AI._`
  if (!sub) return reply(help)

  const m2 = sub.match(/^(on|off)(?:-(all|group|private))?$/)
  if (!m2) return reply(help)
  const value = m2[1] === 'on'
  const scope = m2[2]

  if (scope) {
    if (!isOwner) return reply(global.mess?.owner || 'Sirf owner.')
    if (scope === 'all') { db.def.group = value; db.def.private = value; db.chats = {} }
    else db.def[scope] = value
    save()
    return reply(`✅ Auto AI ${value ? 'enabled' : 'turned OFF'} ke liye *${scope === 'all' ? 'tamam chat' : scope === 'group' ? 'tamam Group' : 'tamam chat Private'}*.`)
  }
  if (m.isGroup && !isAdmin && !isOwner) return reply(global.mess?.admin || 'Sirf Group Admin.')
  db.chats[m.chat] = value
  save()
  return reply(`✅ Auto AI ${value ? 'enabled' : 'turned OFF'} chat mein ye.${value ? (m.isGroup ? `\nPanggil ke sath mentioning "${botName()}" mein start Message, ya mention bot.` : '\nPlease chat karein seedha.') : ''}`)
}

// ───────── pasif: reply karein chat normal ─────────
async function auto(m, ctx) {
  const { sock } = ctx
  if (m.fromMe || m.chat === 'status@broadcast' || m.isNewsletter || !isOn(m)) return false

  let body = String(ctx.body || m.body || m.text || '').trim()
  if (!body) return false

  const mentioned = isBotMentioned(sock, m)
  const named = triggerNames().some(n => new RegExp(`^${esc(n)}(?![\\p{L}\\p{N}])`, 'iu').test(body))
  const replyToAi = !!(m.quoted?.fromMe && answerIds.has(m.quoted.id))
  if (m.isGroup && !(named || mentioned || replyToAi)) return false
  if (mentioned) body = body.replace(/@⁨?[^\s@⁩]*⁩?|@\d{5,}/g, botName()).trim()

  const who = num(m.sender)
  const now = Date.now()
  if (busy.has(who) || now - (lastUse.get(who) || 0) < COOLDOWN) return false
  lastUse.set(who, now); busy.add(who)

  const chat = m.chat
  const send = async (content) => {
    const sent = await sock.sendMessage(chat, content, { quoted: m })
    rememberAnswer(sent?.key?.id)
    return sent
  }

  try {
    await sock.sendPresenceUpdate?.('composing', chat).catch(() => null)

    // tasveer jo bheja gaya / mein-reply (nahi hai tasveer buatan bot khud)
    let image = null
    const pi = pickImage(m)
    if (pi && !(pi.node === m.quoted && m.quoted?.fromMe)) {
      try { image = await minimizeImage(await pi.download()) } catch (e) { console.error('[AUTOAI] tasveer', e?.message) }
    }

    const o = opt()
    const r = await tJson('/api/chat/logic-bell', {
      data: {
        text: body,
        id: who,
        fullainame: botName(),
        nickainame: botName().split(/\s+/)[0],
        senderName: m.pushName,
        ownerName: ownerName(),
        date: new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }),
        role: ctx.isOwner ? `pemilikmu, ${ownerName()}` : undefined,
        msgtype: m.mtype,
        custom_profile: o.persona || PERSONA,
        image: image || false,
        commands: buildCommands(!!image)
      }
    })

    const d = r?.data || {}
    const cmd = String(d.cmd || '').toLowerCase()
    const msg = typeof d.msg === 'string' ? d.msg.trim() : ''
    if (!r?.data && !msg) throw new Error(r?.msg || 'AI nahi de raha hai Answer.')

    if (cmd === 'voice' && msg) {
      await sock.sendPresenceUpdate?.('recording', chat).catch(() => null)
      const { url, key } = cfg()
      const res = await axios.get(`${url}/api/text2speech/elevenlabs`, { params: { key, text: msg, voice: o.voice || 'cute voice', speed: 0.9 }, responseType: 'arraybuffer', timeout: 120_000 })
      const buf = Buffer.from(res.data)
      if (/json|text/.test(String(res.headers['content-type'] || ''))) throw new Error('Nakaam bana raha awaz.')
      await send({ audio: buf, mimetype: 'audio/mpeg', ptt: true })
    } else if (cmd === 'txt2img' && d.cfg?.prompt) {
      await sock.sendPresenceUpdate?.('composing', chat).catch(() => null)
      const img = await tImage('/api/text2img/dalle3', { params: { prompt: d.cfg.prompt } })
      await send({ image: img, ...(msg ? { caption: msg } : {}) })
    } else if (cmd === 'img2img' && d.cfg?.prompt && image) {
      const img = await imageEdit(image, d.cfg.prompt)
      await send({ image: img, ...(msg ? { caption: msg } : {}) })
    } else if (cmd === 'bard' && d.cfg?.query) {
      if (msg) await send({ text: msg })
      const ans = String(await bard(d.cfg.query) || '').trim()
      if (ans) await send({ text: ans })
    } else if (msg) {
      await send({ text: msg })
    } else {
      return false
    }
    return true
  } catch (e) {
    console.error('[AUTOAI]', e)
    await send({ text: `❌ ${e?.message || e}` }).catch(() => null)
    return true
  } finally {
    busy.delete(who)
  }
}

let handler = async (m, ctx) => ctx.command ? command(m, ctx) : auto(m, ctx)

handler.command = ['autoai', 'aichat', 'resetaichat', 'clearsesichat']
handler.help = ['autoai on/off', 'resetaichat']
handler.tags = ['ai']
handler.customPrefix = /^[\s\S]+$/


module.exports = require('../../lib/hitoshi-compat.cjs').adapt(handler)