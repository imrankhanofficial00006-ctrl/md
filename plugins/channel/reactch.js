// cr: Abdul MD
// plugins/channel/reactch.js — Unified Channel React (.rch / .reactch / .reactchannel / .rchboost)
// Runs Native Multi-Session Swarm (Main Bot + All Connected Sub-Bots with different emojis) + Free APIs + 2,000+ Boost Panel API
'use strict'

const chreact = require('../../lib/channelreact.js')

module.exports = {
  name: 'reactch',
  command: [
    'rch',
    'reactch',
    'reactchannel',
    'chreact',
    'rch2',
    'reactch2',
    'reactchannel2',
    'rchv2',
    'reactchv2',
    'reactchannelv2',
    'rchboost'
  ],
  category: 'channel',
  override: true,
  emoji: '🔥',
  desc: 'WhatsApp Channel post par multi-emoji reactions bhejein (All connected sessions + External APIs + 2,000+ Boost API)',
  usage: '<channel_post_url> [count>=2000] [emojis]',
  run: async ({ sock, msg, from, text, prefix, command, react, reply }) => {
    const p = prefix || '.'
    const cmd = command || 'rch'
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage
    const qtext = quoted?.conversation || quoted?.extendedTextMessage?.text || quoted?.imageMessage?.caption || quoted?.videoMessage?.caption || ''
    const input = String(text || qtext || '').trim()

    if (!input || !chreact.parsePostUrl(input)) {
      return reply([
        '╭───「 🔥 *CHANNEL REACT (MULTI-EMOJI)* 」───╮',
        `│ • *Auto Diverse Emojis:*`,
        `│   ${p}${cmd} https://whatsapp.com/channel/0029Vb.../158`,
        `│ • *Custom Emojis:*`,
        `│   ${p}${cmd} https://whatsapp.com/channel/0029Vb.../158 🔥❤️😍👑🚀`,
        `│ • *2,000+ Boost Order:*`,
        `│   ${p}${cmd} https://whatsapp.com/channel/0029Vb.../158 2000 🔥❤️😍`,
        '├──────────────────────────────────────────┤',
        '│ ⚠️ Link ke akhir mein *post ID* (e.g. /158) zaroori hai.',
        '╰──────────────────────────────────────────╯'
      ].join('\n'))
    }

    react?.('⏳')
    await reply('⏳ *Channel reactions bheji ja rahi hain...* (Different emojis across all active sessions & APIs)')

    try {
      const res = await chreact.runChannelReact(sock, input)
      if (!res.ok) {
        react?.('❌')
        const errs = [
          res.native?.error ? `Native: ${res.native.error}` : '',
          res.boost?.configured && res.boost?.error ? `Boost API: ${res.boost.error}` : '',
          res.external?.errors?.length ? `External APIs: ${res.external.errors.slice(0, 2).join(' | ')}` : ''
        ].filter(Boolean)
        return reply(`❌ *CHANNEL REACT FAIL*\n\n🔗 ${res.parsed?.url || input}\n⚠️ ${errs.join('\n⚠️ ') || res.error || 'Unknown error'}`)
      }

      const n = res.native || {}
      const b = res.boost || {}
      const ex = res.external || {}

      const uniqueEmojis = [...new Set([...(n.emojisUsed || []), ...(b.emojis || []), ...res.emojiPool.slice(0, 6)])]
      const lines = [
        '╭───「 ✅ *CHANNEL REACT COMPLETE* 」───╮',
        ...(n.channelName ? [`│ 📢 *Channel*  : ${n.channelName}`] : []),
        `│ 🔗 *Post*     : ${res.parsed.url}`,
        `│ 🎭 *Emojis*   : ${uniqueEmojis.slice(0, 12).join(' ')}`,
        '├──────────────────────────────────────┤',
        `│ 🤖 *Bot Sessions* : *${n.reacted || 0}/${n.totalSessions || 0}* accounts reacted`,
        `│ 🌐 *Bonus APIs*   : ${ex.ok ? ex.providers.join(', ') : 'Offline / Busy'}`,
        b.ok
          ? `│ 🚀 *2K+ Boost*    : ✅ *${Number(b.quantity).toLocaleString()}* queued (Order: ${b.orders.join(', ')})`
          : b.configured
            ? `│ 🚀 *2K+ Boost*    : ⚠️ ${b.error}`
            : `│ 🚀 *2K+ Boost*    : Target *${res.targetCount.toLocaleString()}+* (SMM API not set)`,
        '╰──────────────────────────────────────╯'
      ]

      if (!b.configured) {
        lines.push('')
        lines.push('ℹ️ *2,000+ Real Reactions Note:* WhatsApp ke rules ke mutabiq 1 WhatsApp account 1 post par sirf 1 reaction de sakta hai. 2,000+ different-emoji reactions ke liye Railway Variables mein `RCH_BOOST_URL`, `RCH_BOOST_KEY`, aur `RCH_BOOST_SERVICE` (SMM panel service IDs) add karein — ya zyada sub-bot sessions connect karein.')
      }

      react?.('✅')
      return reply(lines.join('\n'))
    } catch (err) {
      react?.('❌')
      return reply(`❌ *CHANNEL REACT ERROR:* ${err.message || err}`)
    }
  }
}
