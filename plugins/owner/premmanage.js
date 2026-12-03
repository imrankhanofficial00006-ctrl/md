// cr: Abdul MD
// Owner Premium Plan Management (.prem <number> <days> / .addprem / .delprem / .listprem)
'use strict'
const premx = require('../../lib/premx.js')

function normalizeNumber(raw) {
  let num = String(raw || '').replace(/\D/g, '')
  if (!num) return ''
  // Auto-convert Pakistani local format 03xxxxxxxxx -> 923xxxxxxxxx
  if (/^03\d{9}$/.test(num)) num = '92' + num.slice(1)
  return num
}

function parseDays(raw) {
  if (raw === undefined || raw === null || raw === '') return null
  const clean = String(raw).trim().toLowerCase().replace(/(days?|din|hari|d)$/i, '')
  const val = parseFloat(clean)
  if (!Number.isFinite(val) || val <= 0) return null
  return val
}

module.exports = {
  name: 'premmanage',
  command: ['prem', 'addprem', 'delprem', 'listprem', 'addpremium', 'delpremium', 'listpremium'],
  category: 'owner',
  emoji: '👑',
  desc: 'Owner ke liye kisi bhi number ko dinon ke hisab se Premium Plan dena, hatana ya list dekhna',
  usage: '.prem <number> <days> | .prem del <number> | .prem list | .prem check <number>',
  owner: true,
  plain: true,
  run: async ({ sock, msg, command, args, prefix, reply }) => {
    const p = prefix || '.'
    const cmd = String(command || '').toLowerCase()
    const sub = String(args[0] || '').toLowerCase()

    // LIST ACTIVE PREMIUM USERS
    if (cmd === 'listprem' || cmd === 'listpremium' || (cmd === 'prem' && ['list', 'all', 'users'].includes(sub))) {
      premx.sweep()
      const entries = Object.entries(premx.st.data.exp || {}).filter(([, t]) => t > Date.now())
      if (!entries.length) return reply('ℹ️ Abhi koi active Premium user nahi hai.')
      const lines = entries.map(([u, t], i) => `│ ${i + 1}. +${u.split('@')[0]} — *${premx.fmt(t - Date.now())}*`)
      return reply(`╭───「 💎 *ACTIVE PREMIUM USERS (${entries.length})* 」
${lines.join('\n')}
╰────────────────────────────────────`)
    }

    // CHECK PREMIUM STATUS OF A NUMBER
    if (cmd === 'prem' && ['check', 'cek', 'info', 'status'].includes(sub)) {
      const target = normalizeNumber(args[1] || msg?.message?.extendedTextMessage?.contextInfo?.participant || '')
      if (!target || target.length < 10) {
        return reply(`Number likhein.
Misaal: *${p}prem check 923XXXXXXXXX*`)
      }
      const left = premx.left(target)
      if (!left || left <= 0) {
        return reply(`ℹ️ *+${target}* ka koi active Premium Plan nahi hai.`)
      }
      return reply(`💎 *+${target}* ka Premium Plan active hai!
▸ Baqi waqt: *${premx.fmt(left)}*`)
    }

    // DELETE / REMOVE PREMIUM
    if (cmd === 'delprem' || cmd === 'delpremium' || (cmd === 'prem' && ['del', 'delete', 'remove', 'rm', 'off'].includes(sub))) {
      const rawTarget = (cmd === 'prem') ? args[1] : args[0]
      const quotedNum = msg?.message?.extendedTextMessage?.contextInfo?.participant || ''
      const target = normalizeNumber(rawTarget || quotedNum)
      if (!target || target.length < 10) {
        return reply(`Number likhein.
Misaal: *${p}prem del 923XXXXXXXXX* ya *${p}delprem 923XXXXXXXXX*`)
      }
      const had = premx.clear(target)
      return reply(had
        ? `✅ *+${target}* ka Premium Plan khatam kar diya gaya hai.`
        : `ℹ️ *+${target}* pehle se Premium list mein nahi tha.`
      )
    }

    // HELP / USAGE WHEN NO ARGS PROVIDED
    if (!args.length && !msg?.message?.extendedTextMessage?.contextInfo?.participant) {
      return reply([
        '╭───「 👑 *OWNER PREMIUM PLAN SYSTEM* 」───╮',
        `│ • *${p}prem <number> <days>* — Premium plan dein`,
        `│ • *${p}prem del <number>* — Premium khatam karein`,
        `│ • *${p}prem check <number>* — Status check karein`,
        `│ • *${p}prem list* — Tamam active users dekhein`,
        '├─────────────────────────────────────────┤',
        `│ Misaal: *${p}prem 923XXXXXXXXX 30*`,
        `│ Ya local: *${p}prem 03XXXXXXXXX 7*`,
        '╰─────────────────────────────────────────╯'
      ].join('\n'))
    }

    // ADD PREMIUM: .prem <number> <days> OR .addprem <number> <days>
    // Also supports replying to a user's message: .prem <days>
    let target = normalizeNumber(args[0])
    let daysRaw = args[1]

    if ((!target || target.length < 10) && msg?.message?.extendedTextMessage?.contextInfo?.participant) {
      target = normalizeNumber(msg.message.extendedTextMessage.contextInfo.participant)
      daysRaw = args[0]
    }

    if (!target || target.length < 10 || target.length > 15) {
      return reply(`❌ Sahi WhatsApp number likhein.
Misaal: *${p}prem 923XXXXXXXXX 30*`)
    }

    const days = parseDays(daysRaw)
    if (!days) {
      return reply(`❌ Din (days) likhein.
Misaal: *${p}prem ${target} 30*`)
    }

    const expAt = premx.give(target, days)
    const totalLeft = premx.fmt(expAt - Date.now())
    const expDate = new Date(expAt).toLocaleString('en-PK', {
      timeZone: 'Asia/Karachi',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })

    // Notify the user directly on WhatsApp that their Premium Plan is activated
    const activeSock = sock || global.sock
    if (activeSock && typeof activeSock.sendMessage === 'function') {
      activeSock.sendMessage(`${target}@s.whatsapp.net`, {
        text: [
          '╭───「 💎 *PREMIUM PLAN ACTIVATED!* 」───╮',
          `│ 🎉 Mubarak ho! Owner ne aap ko *Abdul MD Premium* de diya hai!`,
          `│ 📱 *Number*   : +${target}`,
          `│ ⏳ *Duration* : *${days} Din* (Total baqi: ${totalLeft})`,
          `│ 📅 *Expiry*   : ${expDate}`,
          '├─────────────────────────────────────────┤',
          `│ ▸ VIP Commands dekhein: *${p}premmenu*`,
          `│ ▸ AutoView ON karein: *${p}autoview on*`,
          '╰─────────────────────────────────────────╯'
        ].join('\n')
      }).catch(() => {})
    }

    return reply([
      '╭───「 ✅ *PREMIUM PLAN DE DIYA GAYA!* 」───╮',
      `│ 📱 *Number*   : +${target}`,
      `│ 💎 *Added*    : *${days} Din*`,
      `│ ⏳ *Total*    : *${totalLeft}*`,
      `│ 📅 *Expiry*   : ${expDate}`,
      '│ 📩 *Notice*   : User ko WhatsApp par inform kar diya gaya hai!',
      '╰──────────────────────────────────────────╯'
    ].join('\n'))
  }
}
