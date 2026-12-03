// cr: Abdul MD
// Owner Command: .forcejoinch — Manage Auto-Follow Channels & Groups (Command + Website Gate)
'use strict'
const config = require('../../config.js')
const fj = require('../../lib/forcejoin.js')

module.exports = {
  name: 'forcejoinch',
  command: ['forcejoinch', 'forcejoingc', 'autofollow', 'autojoinch'],
  category: 'owner',
  owner: true,
  plain: true,
  emoji: '📢',
  desc: 'Owner ke liye Channels & Groups set karein jo website gate par show hon aur har paired session auto-follow kare',
  usage: '<add|addgc|del|delgc|clear|cleargc|on|off|test|verify|list> [link/jid/number]',
  run: async ({ sock, args, text, prefix, reply, isOwner }) => {
    if (!isOwner) {
      return reply(config.mess.only.owner)
    }
    const p = prefix || '.'
    const sub = (args[0] || '').toLowerCase()
    const val = (args.slice(1).join(' ') || '').trim()
    const fullText = String(text || '').trim()
    const d = fj.getData()

    const addAndResolveChannel = async (raw) => {
      const r = fj.addChannel(raw)
      if (!r.ok) return reply(`❌ ${r.error}`)
      const latest = fj.getData().channels[fj.getData().channels.length - 1]
      const resolvedJid = await fj.resolveChannelJid(sock, latest).catch(() => null)
      return reply([
        `✅ Channel add ho gaya! (${r.count}/${fj.MAX_ITEMS})`,
        `🔗 ${r.url}`,
        resolvedJid ? `🆔 Resolved JID: \`${resolvedJid}\`` : 'ℹ️ JID pairing/test ke waqt auto-resolve hoga.',
        '_Ye channel ab Website Pairing Gate par bhi show hoga aur har paired user auto-follow karega!_'
      ].join('\n'))
    }

    if ((/whatsapp\.com\/channel\//i.test(fullText) || /@newsletter$/i.test(fullText)) && !['add', 'addgc', 'del', 'delgc'].includes(sub)) {
      return addAndResolveChannel(fullText)
    }
    if (/chat\.whatsapp\.com\//i.test(fullText) && !['add', 'addgc', 'del', 'delgc'].includes(sub)) {
      const r = fj.addGroup(fullText)
      return reply(r.ok ? `✅ Group add ho gaya! (${r.count}/${fj.MAX_ITEMS})\n🔗 ${r.url}` : `❌ ${r.error}`)
    }

    if (!sub || sub === 'list') {
      const chList = d.channels.length
        ? d.channels.map((c, i) => `│ ${i + 1}. ${c.url}${c.jid ? ` (${c.jid})` : ''}`).join('\n')
        : '│ _Koi channel set nahi hai_'
      const gcList = d.groups.length
        ? d.groups.map((g, i) => `│ ${i + 1}. ${g.url}`).join('\n')
        : '│ _Koi group set nahi hai_'
      return reply([
        '╭───「 📢 *FORCEJOIN CHANNELS & GROUPS* 」───╮',
        `│ ▸ *Status*   : ${d.enabled ? '✅ ON (Site Gate + Auto-Follow)' : '❌ OFF'}`,
        `│ ▸ *Channels* : ${d.channels.length} / ${fj.MAX_ITEMS}`,
        `│ ▸ *Groups*   : ${d.groups.length} / ${fj.MAX_ITEMS}`,
        '├──────────────────────────────────────────┤',
        '│ *CHANNELS:*',
        chList,
        '├──────────────────────────────────────────┤',
        '│ *GROUPS:*',
        gcList,
        '├──────────────────────────────────────────┤',
        `│ • *${p}forcejoinch add <channel_link / jid>*`,
        `│ • *${p}forcejoinch addgc <group_link>*`,
        `│ • *${p}forcejoinch del <num>* / *delgc <num>*`,
        `│ • *${p}forcejoinch on* / *off* / *test* / *verify*`,
        '╰──────────────────────────────────────────╯'
      ].join('\n'))
    }

    if (sub === 'on' || sub === 'off') {
      const en = fj.setEnabled(sub === 'on')
      return reply(`✅ ForceJoin (Website Gate + Auto-Follow) ab *${en ? 'ON' : 'OFF'}* kar diya gaya hai.`)
    }
    if (sub === 'test' || sub === 'run') {
      await reply('⏳ Auto-Follow Channels & Auto-Join Groups test ho raha hai...')
      const res = await fj.applyToSocket(sock, { delayMs: 300, retryDelayMs: 0, noRetry: true })
      const errTxt = res.errors && res.errors.length ? `\n\n⚠️ *Errors:*\n${res.errors.map((e) => `• ${e}`).join('\n')}` : ''
      return reply(`✅ *ForceJoin Test Complete!*\n• Channels Followed: *${res.channels}/${res.totalChannels}*\n• Groups Joined: *${res.groups}/${res.totalGroups}*${errTxt}`)
    }
    if (sub === 'verify') {
      if (!d.channels.length) return reply('ℹ️ Koi channel configured nahi hai.')
      const lines = ['🔎 *Channel Follow Verification (Best-Effort):*']
      for (const ch of d.channels) {
        const v = await fj.checkChannelMembership(sock, ch)
        if (v.supported) {
          lines.push(`• ${ch.url} → ${v.following ? '✅ Following' : '❌ Not following'} (${v.role})`)
        } else {
          lines.push(`• ${ch.url} → ⚠️ API verification unavailable (${v.note})`)
        }
      }
      return reply(lines.join('\n'))
    }
    if (sub === 'add') {
      if (!val) return reply(`❌ Channel link ya @newsletter JID likhein.\nMisaal: *${p}forcejoinch add https://whatsapp.com/channel/0029Va...*`)
      if (/chat\.whatsapp\.com\//i.test(val)) {
        const r = fj.addGroup(val)
        return reply(r.ok ? `✅ Group add ho gaya! (${r.count}/${fj.MAX_ITEMS})\n🔗 ${r.url}` : `❌ ${r.error}`)
      }
      return addAndResolveChannel(val)
    }
    if (sub === 'addgc' || sub === 'addgroup') {
      if (!val) return reply(`❌ Group link likhein.\nMisaal: *${p}forcejoinch addgc https://chat.whatsapp.com/...*`)
      const r = fj.addGroup(val)
      return reply(r.ok ? `✅ Group add ho gaya! (${r.count}/${fj.MAX_ITEMS})\n🔗 ${r.url}` : `❌ ${r.error}`)
    }
    if (sub === 'del' || sub === 'delch') {
      const r = fj.delChannel(val)
      return reply(r.ok ? `✅ Channel #${val} hata diya gaya. Baqi: ${r.count}` : `❌ ${r.error}`)
    }
    if (sub === 'delgc' || sub === 'delgroup') {
      const r = fj.delGroup(val)
      return reply(r.ok ? `✅ Group #${val} hata diya gaya. Baqi: ${r.count}` : `❌ ${r.error}`)
    }
    if (sub === 'clear' || sub === 'clearch') {
      fj.clearChannels()
      return reply('✅ Tamam channels list se saaf kar diye gaye.')
    }
    if (sub === 'cleargc') {
      fj.clearGroups()
      return reply('✅ Tamam groups list se saaf kar diye gaye.')
    }
    return reply(`❌ Ghalat option. Madad ke liye *${p}forcejoinch* bhejein.`)
  }
}
