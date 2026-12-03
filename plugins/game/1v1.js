// cr: Abdul MD
// game/1v1 — ek file: metadata + code feature (gabungan se engine8/plugins/game/1v1.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "1v1",
  "command": [
    "1v1",
    "tantang1v1"
  ],
  "category": "game",
  "desc": "Tantang player doosra duel 1v1 CS Elite Free Fire",
  "usage": ".1v1 @Opponent [nickFF]",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.plugin("game/1v1", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/1v1.js'
  const __hmExports = {};
  const { decodeJid } = require("../../lib/ext/src/lib/haimiya-serialize.e8.js");
  
  const challenges    = new Map()
  const leaderboard   = new Map()
  const pendingResult = new Map()
  
  const toSC = (t) => t.replace(/[a-zA-Z]/g, c => {
      const from = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
      const to   = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'
      const i = from.indexOf(c)
      return i >= 0 ? to[i] : c
  })
  
  const genId = () => Math.random().toString(36).slice(2, 8).toUpperCase()
  
  function getStats(jid) {
      if (!leaderboard.has(jid)) leaderboard.set(jid, { menang: 0, kalah: 0, poin: 0 })
      return leaderboard.get(jid)
  }
  
  function updateStats(winnerId, loserId) {
      const w = getStats(winnerId)
      const l = getStats(loserId)
      w.menang += 1
      w.poin   += 10
      l.kalah  += 1
      l.poin    = Math.max(0, l.poin - 5)
  }
  
  function getRank(poin) {
      if (poin >= 200) return '🏆 Grandmaster'
      if (poin >= 100) return '💎 Diamond'
      if (poin >= 50)  return '🥇 Gold'
      if (poin >= 20)  return '🥈 Silver'
      return '🥉 Bronze'
  }
  
  function isInChallenge(jid) {
      for (const [, c] of challenges) {
          if (c.status !== 'done' && c.status !== 'rejected' && c.status !== 'cancelled') {
              if (c.challenger === jid || c.opponent === jid) return true
          }
      }
      return false
  }
  
  function setAutoExpire(id, sock, chat) {
      setTimeout(() => {
          const c = challenges.get(id)
          if (c && c.status === 'pending') {
              c.status = 'cancelled'
              challenges.set(id, c)
              sock.sendMessage(chat, {
                  text: `⏰ *Challenge #${id} kedaluwarsa!*\n@${c.challenger.split('@')[0]} challenge nahi direspons mein 5 minute.`,
                  mentions: [c.challenger]
              })
          }
      }, 5 * 60 * 1000)
  }
  
  const pluginConfig = {
      name: '1v1',
      alias: ['tantang1v1'],
      category: 'game',
      description: 'Tantang player doosra duel 1v1 CS Elite Free Fire',
      usage: '.1v1 @Opponent [nickFF]',
      example: '.1v1 @Opponent Hazelight',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const sender   = decodeJid(m.sender || '')
      const mentions = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || []
      const opponent = mentions[0]
      const args     = (m.body || '').trim().split(/\s+/).slice(1)
      const nickFF   = args.filter(a => !a.startsWith('@')).join(' ') || null
  
      if (!opponent)               return m.reply('❌ Tag Opponent aap!\nExample: *.1v1 @Opponent NickFF*')
      if (opponent === sender)     return m.reply('❌ Gabisa tantang diri khud bro 💀')
      if (isInChallenge(sender))   return m.reply('⚠️ Aap abhi bhi maujood hai di challenge jo abhi nahi khatam!')
      if (isInChallenge(opponent)) return m.reply('⚠️ Opponent aap abhi bhi maujood hai mein challenge doosra!')
  
      const id = genId()
      challenges.set(id, {
          id,
          challenger: sender,
          opponent,
          nickChallenger: nickFF,
          nickOpponent: null,
          status: 'pending',
          chat: m.chat,
          roomCode: null,
          pin: null,
          time: Date.now()
      })
  
      setAutoExpire(id, sock, m.chat)
      m.react('⚔️')
  
      await sock.sendMessage(m.chat, {
          text:
  `╔══════════════════════╗
  ║  ⚔️  ${toSC('1v1 Challenge FF')}  ║
  ╚══════════════════════╝
  
  @${sender.split('@')[0]} menantang @${opponent.split('@')[0]} ke liye duel *1v1 CS Elite!*
  ${nickFF ? `\n🎮 Nick FF Challenger: *${nickFF}*` : ''}
  
  📌 *ID Challenge:* \`#${id}\`
  ⏰ Waqt intezar karein: *5 minute*
  
  @${opponent.split('@')[0]}, reply karein ke sath:
  ▸ *.gas [nickFF]* — ke liye received
 ▸ *.gamau* — ke liye rejected`,
          mentions: [sender, opponent]
      }, { quoted: m })
  }
  
  const pluginConfigTerima = {
      name: 'gas',
      alias: ['accept1v1', 'terima1v1'],
      category: 'game',
      description: 'Accept challenge 1v1 FF',
      usage: '.gas [nickFF]',
      example: '.gas Hazelight',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handlerTerima(m, { sock }) {
      const sender = decodeJid(m.sender || '')
      const args   = (m.body || '').trim().split(/\s+/).slice(1) 
      const nickFF = args.join(' ') || null
  
      let id = null
      for (const [cid, c] of challenges) {
          if (c.opponent === sender && c.status === 'pending') {
              id = cid
              break
          }
      }
  
      if (!id) return m.reply('❌ Nahi maujood hai challenge untukmu jo zaroorat hai received!')
      const c = challenges.get(id)
  
      c.nickOpponent = nickFF
      c.status = 'accepted'
      challenges.set(id, c)
      m.react('✅')
  
      await sock.sendMessage(m.chat, {
          text:
  `✅ *Challenge Received!*
 
 ⚔️ @${c.challenger.split('@')[0]} vs @${c.opponent.split('@')[0]}
  📌 ID: \`#${id}\`
  ${c.nickChallenger ? `🎮 @${c.challenger.split('@')[0]}: *${c.nickChallenger}*\n` : ''}${nickFF ? `🎮 @${c.opponent.split('@')[0]}: *${nickFF}*\n` : ''}
 ━━━━━━━━━━━━━━━━━
 Banayein room *CS Elite* mein FF, phir share kodenya:
 
 *.room ${id} <kode_room> <pin>*
  Misaal: *.room ${id} ABCDEF 1234*`,
          mentions: [c.challenger, c.opponent]
      }, { quoted: m })
  }
  
  const pluginConfigTolak = {
      name: 'gamau',
      alias: ['decline1v1', 'tolak1v1'],
      category: 'game',
      description: 'Reject karein challenge 1v1 FF',
      usage: '.gamau',
      example: '.gamau',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handlerTolak(m, { sock }) {
      const sender = decodeJid(m.sender || '')
  
      let id = null
      for (const [cid, c] of challenges) {
          if (c.opponent === sender && c.status === 'pending') {
              id = cid
              break
          }
      }
  
      if (!id) return m.reply('❌ Nahi maujood hai challenge untukmu jo zaroorat hai rejected!')
      const c = challenges.get(id)
  
      c.status = 'rejected'
      challenges.set(id, c)
      m.react('❌')
  
      await sock.sendMessage(m.chat, {
          text: `❌ *Challenge Rejected!*\n\n@${c.opponent.split('@')[0]} rejected challenge se @${c.challenger.split('@')[0]}.\n📌 ID: \`#${id}\``,
          mentions: [c.challenger, c.opponent]
      }, { quoted: m })
  }
  
  const pluginConfigRoom = {
      name: 'room',
      alias: ['roomff'],
      category: 'game',
      description: 'Share code room CS Elite FF',
      usage: '.room <id> <kode_room> <pin>',
      example: '.room ABC123 XYZABC 1234',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handlerRoom(m, { sock }) {
      const sender = decodeJid(m.sender || '')
      const args   = (m.body || '').trim().split(/\s+/).slice(1)
      const id     = args[0]?.toUpperCase()
      const kode   = args[1]
      const pin    = args[2] || '-'
  
      if (!id || !challenges.has(id)) return m.reply('❌ ID challenge nahi mila!')
      const c = challenges.get(id)
      if (c.challenger !== sender && c.opponent !== sender) return m.reply('❌ Aap nahi hai Participant challenge ye!')
      if (c.status !== 'accepted') return m.reply('❌ Challenge abhi nahi received ya ho chuka khatam.')
      if (!kode) return m.reply('❌ Sertakan code room!\nExample: *.room ABC123 XYZABC 1234*')
  
      c.status   = 'playing'
      c.roomCode = kode
      c.pin      = pin
      challenges.set(id, c)
      m.react('🎮')
  
      await sock.sendMessage(m.chat, {
          text:
  `🎮 *Room CS Elite Ready!*
 
 ⚔️ @${c.challenger.split('@')[0]} vs @${c.opponent.split('@')[0]}
  📌 ID: \`#${id}\`
 ━━━━━━━━━━━━━━━━━
 🏠 Code Room : *${kode}*
  🔐 PIN Room  : *${pin}*
 ━━━━━━━━━━━━━━━━━
 🕹️ Mode: *Custom Squad Elite | 1v1*
 ⚠️ Mat share ke shakhs doosra!
 
 Baad khatam, lapor nateeja:
 ▸ *.hasilmenang ${id}* — aap jo jeet gaye
  ▸ *.hasilkalah ${id}* — aap jo haar gaye
 
 *Doosra Player zaroori hai confirm!*`,
          mentions: [c.challenger, c.opponent]
      }, { quoted: m })
  }
  
  const pluginConfigMenang = {
      name: 'hasilmenang',
      alias: ['winff'],
      category: 'game',
      description: 'Lapor aap jeet gaye di duel 1v1 FF',
      usage: '.hasilmenang <id>',
      example: '.hasilmenang ABC123',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  const pluginConfigKalah = {
      name: 'hasilkalah',
      alias: ['loseff'],
      category: 'game',
      description: 'Lapor aap haar gaye di duel 1v1 FF',
      usage: '.hasilkalah <id>',
      example: '.hasilkalah ABC123',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handlerHasil(m, { sock }, isWin) {
      const sender = decodeJid(m.sender || '')
      const id     = (m.body || '').trim().split(/\s+/)[1]?.toUpperCase()
  
      if (!id || !challenges.has(id)) return m.reply('❌ ID challenge nahi mila!')
      const c = challenges.get(id)
      if (c.challenger !== sender && c.opponent !== sender) return m.reply('❌ Aap nahi hai Participant challenge ye!')
      if (c.status !== 'playing') return m.reply('❌ Duel abhi nahi started ya ho chuka khatam.')
  
      const winner = isWin ? sender : (sender === c.challenger ? c.opponent : c.challenger)
      const loser  = winner === c.challenger ? c.opponent : c.challenger
  
      if (!pendingResult.has(id)) {
          pendingResult.set(id, { reportedBy: sender, winner, loser })
          const lawan = sender === c.challenger ? c.opponent : c.challenger
          m.react('📋')
  
          await sock.sendMessage(m.chat, {
              text:
  `📋 *Report Nateeja Received!*
 
 📌 ID: \`#${id}\`
 🏆 Reported Winner: @${winner.split('@')[0]}
 
 ⏳ Waiting confirm se @${lawan.split('@')[0]}...
 Type karein *.hasilmenang ${id}* ya *.hasilkalah ${id}*`,
              mentions: [winner, lawan]
          }, { quoted: m })
      } else {
          const prev = pendingResult.get(id)
  
          if (prev.reportedBy === sender) return m.reply('⚠️ Aap ho chuka lapor duluan, intezar karein confirm Opponent!')
  
          if (prev.winner === winner) {
              c.status = 'done'
              challenges.set(id, c)
              pendingResult.delete(id)
  
              updateStats(winner, loser)
              const ws = getStats(winner)
              const ls = getStats(loser)
              m.react('🏆')
  
              await sock.sendMessage(m.chat, {
                  text:
  `╔══════════════════════╗
  ║  🏆  ${toSC('Result 1v1 FF')}     ║
  ╚══════════════════════╝
  
  ⚔️ @${c.challenger.split('@')[0]} vs @${c.opponent.split('@')[0]}
  📌 ID: \`#${id}\`
  ━━━━━━━━━━━━━━━━━
  🏆 *Jeet gaye:* @${winner.split('@')[0]}
 ▸ Points: *+10* (Total: ${ws.poin})
     ▸ Rank: ${getRank(ws.poin)}
     ▸ Rekord: ${ws.menang}W / ${ws.kalah}L
  
  💀 *Haar gaye:* @${loser.split('@')[0]}
 ▸ Points: *-5* (Total: ${ls.poin})
     ▸ Rank: ${getRank(ls.poin)}
     ▸ Rekord: ${ls.menang}W / ${ls.kalah}L
  ━━━━━━━━━━━━━━━━━
  GG WP! Dekhein ranking: *.lb1v1*`,
                  mentions: [winner, loser]
              }, { quoted: m })
          } else {
              c.status = 'dispute'
              challenges.set(id, c)
              pendingResult.delete(id)
              m.react('⚠️')
  
              await sock.sendMessage(m.chat, {
                  text:
  `⚠️ *Nateeja Nahi Ke mutabiq!*
 
 📌 ID: \`#${id}\`
  @${c.challenger.split('@')[0]} aur @${c.opponent.split('@')[0]} reporting nateeja different.
 
 📢 Admin, tolong resolusi ke sath:
 *.resolusi ${id} @pemenang*`,
                  mentions: [c.challenger, c.opponent]
              }, { quoted: m })
          }
      }
  }
  
  async function handlerMenang(m, { sock }) { return handlerHasil(m, { sock }, true) }
  async function handlerKalah(m, { sock })  { return handlerHasil(m, { sock }, false) }
  
  const pluginConfigResolusi = {
      name: 'resolusi',
      alias: ['resolve1v1'],
      category: 'game',
      description: '[Admin] Resolusi dispute nateeja 1v1 FF',
      usage: '.resolusi <id> @Winner',
      example: '.resolusi ABC123 @Winner',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handlerResolusi(m, { sock, isAdmin }) {
      if (!isAdmin) return m.reply('❌ Sirf admin jo sakta hai resolusi dispute!')
      const args     = (m.body || '').trim().split(/\s+/).slice(1)
      const id       = args[0]?.toUpperCase()
      const mentions = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || []
      const winner   = mentions[0]
  
      if (!id || !challenges.has(id)) return m.reply('❌ ID challenge nahi mila!')
      const c = challenges.get(id)
      if (c.status !== 'dispute') return m.reply('❌ Challenge ye nahi mein status dispute!')
      if (!winner) return m.reply('❌ Tag kaun jo Win!\nExample: *.resolusi ABC123 @Winner*')
      if (winner !== c.challenger && winner !== c.opponent) return m.reply('❌ User wo nahi hai Participant challenge ye!')
  
      const loser = winner === c.challenger ? c.opponent : c.challenger
      c.status = 'done'
      challenges.set(id, c)
      pendingResult.delete(id)
  
      updateStats(winner, loser)
      const ws = getStats(winner)
      const ls = getStats(loser)
      m.react('⚖️')
  
      await sock.sendMessage(m.chat, {
          text:
  `⚖️ *Resolusi Admin*
  
  📌 ID: \`#${id}\`
 ✅ Admin memutuskan Winner: @${winner.split('@')[0]}
  
  🏆 @${winner.split('@')[0]}: +10 Points (Total: ${ws.poin}) | ${getRank(ws.poin)}
  💀 @${loser.split('@')[0]}: -5 Points (Total: ${ls.poin}) | ${getRank(ls.poin)}`,
          mentions: [winner, loser, m.sender]
      }, { quoted: m })
  }
  
  const pluginConfigLB = {
      name: 'lb1v1',
      alias: ['leaderboard1v1', 'top1v1'],
      category: 'game',
      description: 'Dekhein leaderboard 1v1 FF group',
      usage: '.lb1v1',
      example: '.lb1v1',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  async function handlerLB(m, { sock }) {
      if (!leaderboard.size) return m.reply('📭 Abhi maujood nahi hai data leaderboard!\nMain pehle ke sath *.1v1 @Opponent*')
  
      const sorted = [...leaderboard.entries()]
          .sort((a, b) => b[1].poin - a[1].poin)
          .slice(0, 10)
  
      const medals = ['🥇','🥈','🥉','4️⃣','5️⃣','6️⃣','7️⃣','8️⃣','9️⃣','🔟']
      const rows   = sorted.map(([jid, s], i) =>
          `${medals[i]} @${jid.split('@')[0]}\n   ${getRank(s.poin)} | ${s.poin} Points | ${s.menang}W ${s.kalah}L`
      ).join('\n\n')
  
      await sock.sendMessage(m.chat, {
          text:
  `╔══════════════════════╗
  ║  🏆  ${toSC('Leaderboard 1v1 FF')} ║
  ╚══════════════════════╝
  
  ${rows}
 
 ━━━━━━━━━━━━━━━━━
 🎮 Jeet gaye: *+10 Points* | Haar gaye: *-5 Points*
 ━━━━━━━━━━━━━━━━━`,
          mentions: sorted.map(([jid]) => jid)
      }, { quoted: m })
  }
  
  const pluginConfigStat = {
      name: 'statff',
      alias: ['stats1v1', 'rank1v1'],
      category: 'game',
      description: 'Dekhein aadad-o-shumar 1v1 FF aap ya user doosra',
      usage: '.statff [@user]',
      example: '.statff @user',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handlerStat(m, { sock }) {
      const mentions = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || []
      const target   = mentions[0] || decodeJid(m.sender || '')
      const s        = getStats(target)
      const total    = s.menang + s.kalah
      const wr       = total > 0 ? ((s.menang / total) * 100).toFixed(1) : '0.0'
  
      await sock.sendMessage(m.chat, {
          text:
  `╔══════════════════════╗
  ║  📊  ${toSC('Stats 1v1 FF')}  ║
  ╚══════════════════════╝
  
  👤 @${target.split('@')[0]}
  ━━━━━━━━━━━━━━━━━
  🏅 Rank     : ${getRank(s.poin)}
 💰 Points : ${s.poin}
  🏆 Jeet gaye   : ${s.menang}
  💀 Haar gaye    : ${s.kalah}
  🎮 Total    : ${total} game
  📈 Win Rate : ${wr}%
  ━━━━━━━━━━━━━━━━━`,
          mentions: [target]
      }, { quoted: m })
  }
  
  const pluginConfigCek = {
      name: 'cek1v1',
      alias: ['cekchallenge'],
      category: 'game',
      description: 'Check karein status challenge 1v1 FF',
      usage: '.cek1v1 <id>',
      example: '.cek1v1 ABC123',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handlerCek(m) {
      const id = (m.body || '').trim().split(/\s+/)[1]?.toUpperCase()
      if (!id || !challenges.has(id)) return m.reply('❌ ID challenge nahi mila!')
      const c = challenges.get(id)
  
      const statusMap = {
          pending:   '⏳ Waiting Answer Opponent',
          accepted:  '✅ Received, abhi nahi setup room',
          playing:   '🎮 Chal raha hai',
          done:      '🏁 Complete',
          rejected:  '❌ Rejected',
          cancelled: '🚫 Cancelled / Expired',
          dispute:   '⚠️ Dispute — wait karein admin'
      }
  
      m.reply(
  `📋 *Info Challenge #${id}*
  
  ⚔️ Challenger : @${c.challenger.split('@')[0]}
  🎯 Opponent   : @${(c.opponent || '-').split('@')[0]}
  📌 Status     : ${statusMap[c.status] || c.status}
  ${c.roomCode ? `🏠 Room Code  : *${c.roomCode}*\n🔐 PIN        : *${c.pin}*\n` : ''}⏰ Banaya gaya     : ${new Date(c.time).toLocaleString('id-ID')}`)
  }
  
  const pluginConfigBatal = {
      name: 'batal1v1',
      alias: ['cancel1v1'],
      category: 'game',
      description: 'cancel karein challenge 1v1 FF (challenger/admin)',
      usage: '.batal1v1 <id>',
      example: '.batal1v1 ABC123',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handlerBatal(m, { sock, isAdmin }) {
      const sender = decodeJid(m.sender || '')
      const id     = (m.body || '').trim().split(/\s+/)[1]?.toUpperCase()
  
      if (!id || !challenges.has(id)) return m.reply('❌ ID challenge nahi mila!')
      const c = challenges.get(id)
      if (!isAdmin && c.challenger !== sender) return m.reply('❌ Sirf challenger ya admin jo sakta hai cancel kar raha hai!')
      if (c.status === 'done') return m.reply('❌ Challenge ho chuka khatam.')
  
      c.status = 'cancelled'
      challenges.set(id, c)
      pendingResult.delete(id)
      m.react('🚫')
  
      await sock.sendMessage(m.chat, {
          text: `🚫 *Challenge #${id} Cancelled*\n\nKi taraf se: @${sender.split('@')[0]}`,
          mentions: [sender, c.challenger, c.opponent].filter(Boolean)
      }, { quoted: m })
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "configTerima", { enumerable: true, get: () => pluginConfigTerima });
  Object.defineProperty(__hmExports, "gas", { enumerable: true, get: () => handlerTerima });
  Object.defineProperty(__hmExports, "configTolak", { enumerable: true, get: () => pluginConfigTolak });
  Object.defineProperty(__hmExports, "gamau", { enumerable: true, get: () => handlerTolak });
  Object.defineProperty(__hmExports, "configRoom", { enumerable: true, get: () => pluginConfigRoom });
  Object.defineProperty(__hmExports, "room", { enumerable: true, get: () => handlerRoom });
  Object.defineProperty(__hmExports, "configMenang", { enumerable: true, get: () => pluginConfigMenang });
  Object.defineProperty(__hmExports, "hasilmenang", { enumerable: true, get: () => handlerMenang });
  Object.defineProperty(__hmExports, "configKalah", { enumerable: true, get: () => pluginConfigKalah });
  Object.defineProperty(__hmExports, "hasilkalah", { enumerable: true, get: () => handlerKalah });
  Object.defineProperty(__hmExports, "configResolusi", { enumerable: true, get: () => pluginConfigResolusi });
  Object.defineProperty(__hmExports, "resolusi", { enumerable: true, get: () => handlerResolusi });
  Object.defineProperty(__hmExports, "configLB", { enumerable: true, get: () => pluginConfigLB });
  Object.defineProperty(__hmExports, "lb1v1", { enumerable: true, get: () => handlerLB });
  Object.defineProperty(__hmExports, "configStat", { enumerable: true, get: () => pluginConfigStat });
  Object.defineProperty(__hmExports, "statff", { enumerable: true, get: () => handlerStat });
  Object.defineProperty(__hmExports, "configCek", { enumerable: true, get: () => pluginConfigCek });
  Object.defineProperty(__hmExports, "cek1v1", { enumerable: true, get: () => handlerCek });
  Object.defineProperty(__hmExports, "configBatal", { enumerable: true, get: () => pluginConfigBatal });
  Object.defineProperty(__hmExports, "batal1v1", { enumerable: true, get: () => handlerBatal });
  return __hmExports
})
