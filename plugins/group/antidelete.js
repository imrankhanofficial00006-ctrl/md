// cr: Abdul MD
// Unified AntiDelete Command — combines .antidelete / .antidel / .antiremove / .antihapus
// Modes:
//   .antidelete on / .antidelete chat -> Deleted messages usi chat mein dikhaye
//   .antidelete inbox                 -> Deleted messages aap ki personal chat (inbox) mein bheje
//   .antidelete off                   -> AntiDelete band
'use strict'

const ad = require('../../lib/antidelete.js')

const MODE_BADGE = {
  chat: '💬 ON (Usi Chat Mein)',
  inbox: '📩 INBOX (Personal Chat Mein)',
  off: '❌ OFF (Band)'
}

module.exports = {
  name: 'antidelete',
  command: ['antidelete', 'antidel', 'antiremove', 'antihapus'],
  category: 'group',
  emoji: '🗑️',
  plain: true,
  desc: 'Deleted messages recover karein — usi chat mein (.antidelete on/chat), personal inbox mein (.antidelete inbox), ya band (.antidelete off)',
  usage: '<on|chat|inbox|off>',
  example: '.antidelete inbox',
  run: async ({ sock, msg, from, args, prefix, reply, isOwner, isAdmin, isGroup }) => {
    const p = prefix || '.'
    const sub = String(args[0] || '').trim().toLowerCase()
    const canGlobal = isOwner || !!msg?.key?.fromMe
    const stats = ad.getStats(sock, from)

    // No args or status -> show current mode & commands guide
    if (!sub || sub === 'status' || sub === 'info') {
      const lines = [
        '╭───「 🗑️ *ABDUL MD — ANTIDELETE* 」───╮',
        `│ ▸ *Global Mode:* ${MODE_BADGE[stats.globalMode] || stats.globalMode}`,
        `│ ▸ *Is Chat Mein:* ${MODE_BADGE[stats.effectiveMode] || stats.effectiveMode}`,
        `│ ▸ *Cached Msgs:* ${stats.cachedMessages} (Media: ${stats.cachedMedia})`,
        '├────────────────────────────────────┤',
        `│ • *${p}antidelete on* ya *${p}antidelete chat*`,
        '│   ↳ Deleted messages usi chat mein dikhaye',
        `│ • *${p}antidelete inbox*`,
        '│   ↳ Deleted messages aap ki personal chat (inbox) mein bheje',
        `│ • *${p}antidelete off*`,
        '│   ↳ AntiDelete band kar de',
        '╰────────────────────────────────────╯'
      ]
      return reply(lines.join('\n'))
    }

    // Mode 1: ON / CHAT -> show deleted messages in the same chat
    if (['on', 'chat', 'here', 'same', 'group', 'gc', 'enable', '1'].includes(sub)) {
      if (canGlobal) {
        ad.clearGroupOverride(from)
        ad.setGlobalMode(sock, 'chat')
        return reply(
          '✅ *AntiDelete ON (Chat Mode)* 💬\n' +
          'Ab koi bhi deleted message (Text, Photo, Video, Voice Note, Sticker, Document) *usi chat mein* foran show ho jayega.'
        )
      }
      if (isGroup && isAdmin) {
        ad.setGroupMode(from, 'chat')
        return reply(
          '✅ *AntiDelete ON (Is Group Mein)* 💬\n' +
          'Ab is group mein koi bhi deleted message *usi group chat mein* show ho jayega.'
        )
      }
      return reply('🔒 Ye command sirf *Owner* ya *Group Admin* use kar sakte hain.')
    }

    // Mode 2: INBOX -> send deleted messages to personal chat (You / Inbox)
    if (['inbox', 'dm', 'pm', 'private', 'personal', 'me', 'you', 'owner', 'ib'].includes(sub)) {
      if (!canGlobal) {
        return reply('🔒 *AntiDelete Inbox Mode* sirf *Owner / Bot Account* use kar sakta hai.')
      }
      ad.clearGroupOverride(from)
      ad.setGlobalMode(sock, 'inbox')
      const inboxJid = ad.getPersonalInboxJid(sock)
      const inboxNum = inboxJid ? `+${String(inboxJid).split('@')[0]}` : '(You) Personal Chat'
      return reply(
        '✅ *AntiDelete INBOX Mode ON* 📩\n' +
        `Ab kisi bhi group ya chat se delete hone wala message seedha aap ki *Personal Chat / Inbox* (${inboxNum}) mein bheja jayega.`
      )
    }

    // Mode 3: OFF -> turn off antidelete
    if (['off', 'disable', 'stop', 'band', '0'].includes(sub)) {
      if (canGlobal) {
        ad.setGlobalMode(sock, 'off')
        return reply('❌ *AntiDelete OFF* kar diya gaya hai. Ab deleted messages recover nahi honge.')
      }
      if (isGroup && isAdmin) {
        ad.setGroupMode(from, 'off')
        return reply('❌ Is group ke liye *AntiDelete OFF* kar diya gaya hai.')
      }
      return reply('🔒 Ye command sirf *Owner* ya *Group Admin* use kar sakte hain.')
    }

    return reply([
      '⚠️ *Ghalat Option!* Sahi command istemal karein:',
      `• *${p}antidelete on* ya *${p}antidelete chat* — deleted messages usi chat mein dikhaye`,
      `• *${p}antidelete inbox* — aap ki personal chat (inbox) mein bheje`,
      `• *${p}antidelete off* — band karein`
    ].join('\n'))
  }
}
