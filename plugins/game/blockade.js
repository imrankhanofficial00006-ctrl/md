// cr: Abdul MD
// game/blockade — ek file: metadata + code feature (gabungan se engine1/plugins/game/blockade.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "blockade",
  "command": [
    "blockade",
    "bade",
    "gembok"
  ],
  "category": "game",
  "desc": "Game lock kar raha hai Stone Opponent! Key tamam Stone Opponent ke liye Win.",
  "usage": ".blockade [@Opponent]",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.plugin("game/blockade", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/blockade.js'
  const module = { exports: {} }; const exports = module.exports;
  const { createCanvas } = require('@napi-rs/canvas')
  
  const pluginConfig = {
      name: 'blockade',
      alias: ['bade', 'gembok'],
      category: 'game',
      description: 'Game lock kar raha hai Stone Opponent! Key sab Stone Opponent ke liye jeet gaye.',
      usage: '.blockade [@Opponent]',
      example: '.blockade @user',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  const CONNECTIONS = {
      0: [1, 3, 4],
      1: [0, 2, 4],
      2: [1, 4, 5],
      3: [0, 4, 6],
      4: [0, 1, 2, 3, 5, 6, 7, 8],
      5: [2, 4, 8],
      6: [3, 4, 7],
      7: [6, 4, 8],
      8: [5, 4, 7]
  }
  
  const NODE_POS = [
      [80,  80],
      [240, 80],
      [400, 80],
      [80,  240],
      [240, 240],
      [400, 240],
      [80,  400],
      [240, 400],
      [400, 400],
  ]
  
  const LINES = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
  ]
  
  const FORBIDDEN_LINE_P1 = [0, 1, 2]
  const FORBIDDEN_LINE_P2 = [6, 7, 8]
  
  function isForbiddenLine(line, turn) {
      const forbidden = turn === 'p1' ? FORBIDDEN_LINE_P1 : FORBIDDEN_LINE_P2
      return line.length === forbidden.length && line.every((n, i) => n === forbidden[i])
  }
  
  const sessions = new Map()
  
  function createGame(p1, p2, firstTurn, vsBot = false) {
      return {
          p1, p2,
          stonesP1: [0, 1, 2],
          stonesP2: [6, 7, 8],
          turn: firstTurn,
          selected: null,
          moveCount: 0,
          status: 'playing',
          lastBoardKey: null,
          vsBot
      }
  }
  
  function getOccupied(game) {
      return new Set([...game.stonesP1, ...game.stonesP2])
  }
  
  function canMove(nodeIdx, occupied) {
      return CONNECTIONS[nodeIdx].some(n => !occupied.has(n))
  }
  
  function allBlocked(stones, occupied) {
      return stones.every(n => !canMove(n, occupied))
  }
  
  function isLoser(stones, occupied) {
      const blockedCount = stones.filter(n => !canMove(n, occupied)).length
      return blockedCount >= 2
  }
  
  function getAlignedLine(stones, turn) {
      const stoneSet = new Set(stones)
      return LINES.find(line =>
          line.every(n => stoneSet.has(n)) && !isForbiddenLine(line, turn)
      ) || null
  }
  
  // ─────────────────────────────────────────────
  //  BOT AI - MINIMAX
  // ─────────────────────────────────────────────
  
  // Evaluasi Board ke liye bot (p2 = Blue)
  function evaluateState(stonesP1, stonesP2) {
      const occupied = new Set([...stonesP1, ...stonesP2])
  
      // Check karein Victory seedha
      const p2Line = getAlignedLine(stonesP2, 'p2')
      if (p2Line) return 1000
  
      const p1Line = getAlignedLine(stonesP1, 'p1')
      if (p1Line) return -1000
  
      const p2Blocked = stonesP2.filter(n => !canMove(n, occupied)).length
      const p1Blocked = stonesP1.filter(n => !canMove(n, occupied)).length
  
      if (p1Blocked >= 2) return 900   // bot jeet gaye key
      if (p2Blocked >= 2) return -900  // bot haar gaye key
  
      let score = 0
  
      // Bonus: bot ke paas hai Stone beech mein (node 4)
      if (stonesP2.includes(4)) score += 30
      if (stonesP1.includes(4)) score -= 30
  
      // Bonus mobilitas: makin bohot gerak bot makin accha
      const p2Mobility = stonesP2.reduce((acc, n) => acc + CONNECTIONS[n].filter(x => !occupied.has(x)).length, 0)
      const p1Mobility = stonesP1.reduce((acc, n) => acc + CONNECTIONS[n].filter(x => !occupied.has(x)).length, 0)
      score += (p2Mobility - p1Mobility) * 2
  
      // Bonus: bot mendekati sejajar
      for (const line of LINES) {
          if (isForbiddenLine(line, 'p2')) continue
          const p2InLine = line.filter(n => stonesP2.includes(n)).length
          const p1InLine = line.filter(n => stonesP1.includes(n)).length
          if (p1InLine === 0) score += p2InLine * 10
          if (p2InLine === 0) score -= p1InLine * 10
      }
  
      // Bonus: bot mengancam key Opponent
      score += p1Blocked * 15
      score -= p2Blocked * 15
  
      return score
  }
  
  // Hasil karein sab step valid ke liye ek set Stone
  function getValidMoves(stones, occupied) {
      const moves = []
      for (let si = 0; si < stones.length; si++) {
          const from = stones[si]
          for (const to of CONNECTIONS[from]) {
              if (!occupied.has(to)) {
                  moves.push({ si, from, to })
              }
          }
      }
      return moves
  }
  
  function minimaxBot(stonesP1, stonesP2, depth, alpha, beta, isMaximizing) {
      const occupied = new Set([...stonesP1, ...stonesP2])
  
      // Terminal checks
      if (getAlignedLine(stonesP2, 'p2')) return { score: 1000 + depth }
      if (getAlignedLine(stonesP1, 'p1')) return { score: -1000 - depth }
      if (stonesP1.filter(n => !canMove(n, occupied)).length >= 2) return { score: 900 + depth }
      if (stonesP2.filter(n => !canMove(n, occupied)).length >= 2) return { score: -900 - depth }
  
      if (depth === 0) return { score: evaluateState(stonesP1, stonesP2) }
  
      if (isMaximizing) {
          // Bot Turn (p2)
          const moves = getValidMoves(stonesP2, occupied)
          if (moves.length === 0) return { score: -900 }
  
          let best = { score: -Infinity, move: null }
          for (const mv of moves) {
              const newP2 = [...stonesP2]
              newP2[mv.si] = mv.to
              const result = minimaxBot(stonesP1, newP2, depth - 1, alpha, beta, false)
              if (result.score > best.score) {
                  best = { score: result.score, move: mv }
              }
              alpha = Math.max(alpha, best.score)
              if (beta <= alpha) break
          }
          return best
      } else {
          // Player Turn (p1)
          const moves = getValidMoves(stonesP1, occupied)
          if (moves.length === 0) return { score: 900 }
  
          let best = { score: Infinity, move: null }
          for (const mv of moves) {
              const newP1 = [...stonesP1]
              newP1[mv.si] = mv.to
              const result = minimaxBot(newP1, stonesP2, depth - 1, alpha, beta, true)
              if (result.score < best.score) {
                  best = { score: result.score, move: mv }
              }
              beta = Math.min(beta, best.score)
              if (beta <= alpha) break
          }
          return best
      }
  }
  
  function getBotMove(game) {
      const depth = 6
      const result = minimaxBot(
          [...game.stonesP1],
          [...game.stonesP2],
          depth,
          -Infinity,
          Infinity,
          true
      )
      return result.move || null
  }
  
  // Comment bot baad moving
  function getBotComment(won, isWinning, moveCount) {
      if (won) return pick([
          '😏 Sudah kuprediksi dari awal.',
          '🧠 Har langkahmu ho chuka main kalkulasi.',
          '🤖 Ye Result se strategy jo ripe.',
      ])
      if (isWinning) return pick([
          '😌 Posisimu semakin terjepit.',
          '📊 Taur par matematis, Aap pehle hi taqreeban Lose.',
          '🎯 Ek step dobara...',
      ])
      return pick([
          '🤔 Pikirkan baik-baik langkah berikutnya.',
          '⏱️ Main wait karein. Lekin hasilnya ho chuka sakta kutebak.',
          '📐 Har langkahku ho chuka diperhitungkan.',
          '🎲 Keberuntunganmu nahi hoga sirf melawanku.',
      ])
  }
  
  function pick(arr) {
      return arr[Math.floor(Math.random() * arr.length)]
  }
  
  // ─────────────────────────────────────────────
  // RENDER BOARD
  // ─────────────────────────────────────────────
  
  async function renderBoard(game, highlightNode = null, winLine = null) {
      const SIZE = 500
      const canvas = createCanvas(SIZE, SIZE)
      const ctx = canvas.getContext('2d')
  
      ctx.fillStyle = '#1a1a2e'
      ctx.fillRect(0, 0, SIZE, SIZE)
  
      ctx.fillStyle = '#e0e0e0'
      ctx.font = 'bold 18px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('♟ BLOCKADE GAME ♟', SIZE / 2, 35)
  
      if (winLine) {
          for (const nodeIdx of winLine) {
              const [x, y] = NODE_POS[nodeIdx]
              ctx.beginPath()
              ctx.arc(x, y, 32, 0, Math.PI * 2)
              ctx.fillStyle = 'rgba(255, 215, 0, 0.25)'
              ctx.fill()
          }
          const [n0, n1, n2] = winLine
          ctx.beginPath()
          ctx.moveTo(NODE_POS[n0][0], NODE_POS[n0][1])
          ctx.lineTo(NODE_POS[n1][0], NODE_POS[n1][1])
          ctx.lineTo(NODE_POS[n2][0], NODE_POS[n2][1])
          ctx.strokeStyle = '#ffd700'
          ctx.lineWidth = 6
          ctx.stroke()
      }
  
      ctx.strokeStyle = '#4a90d9'
      ctx.lineWidth = 3
      const drawn = new Set()
      for (let i = 0; i < 9; i++) {
          for (const j of CONNECTIONS[i]) {
              const key = [Math.min(i,j), Math.max(i,j)].join('-')
              if (drawn.has(key)) continue
              drawn.add(key)
              const [x1, y1] = NODE_POS[i]
              const [x2, y2] = NODE_POS[j]
              ctx.beginPath()
              ctx.moveTo(x1, y1)
              ctx.lineTo(x2, y2)
              ctx.stroke()
          }
      }
  
      const occupied = getOccupied(game)
  
      for (let i = 0; i < 9; i++) {
          const [x, y] = NODE_POS[i]
          if (occupied.has(i)) continue
          ctx.beginPath()
          ctx.arc(x, y, 14, 0, Math.PI * 2)
          ctx.fillStyle = highlightNode === i ? '#f6f669' : '#2d3561'
          ctx.fill()
          ctx.strokeStyle = '#4a90d9'
          ctx.lineWidth = 2
          ctx.stroke()
          ctx.fillStyle = '#aaaaaa'
          ctx.font = 'bold 14px sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText((i + 1).toString(), x, y)
      }
  
      for (let idx = 0; idx < game.stonesP1.length; idx++) {
          const node = game.stonesP1[idx]
          const [x, y] = NODE_POS[node]
          const isSelected = game.selected !== null && game.turn === 'p1' && game.selected === idx
          const blocked = !canMove(node, occupied)
          const onWinLine = winLine && winLine.includes(node)
  
          ctx.beginPath()
          ctx.arc(x, y, 22, 0, Math.PI * 2)
          ctx.fillStyle = blocked ? '#7a1a1a' : (isSelected ? '#ff6b6b' : '#e63946')
          ctx.fill()
          ctx.strokeStyle = onWinLine ? '#ffd700' : (isSelected ? '#ffff00' : '#ff9999')
          ctx.lineWidth = onWinLine ? 5 : (isSelected ? 4 : 2)
          ctx.stroke()
          ctx.fillStyle = '#ffffff'
          ctx.font = 'bold 18px sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(blocked ? 'X' : 'O', x, y)
      }
  
      for (let idx = 0; idx < game.stonesP2.length; idx++) {
          const node = game.stonesP2[idx]
          const [x, y] = NODE_POS[node]
          const isSelected = game.selected !== null && game.turn === 'p2' && game.selected === idx
          const blocked = !canMove(node, occupied)
          const onWinLine = winLine && winLine.includes(node)
  
          ctx.beginPath()
          ctx.arc(x, y, 22, 0, Math.PI * 2)
          ctx.fillStyle = blocked ? '#1a1a7a' : (isSelected ? '#6bc5ff' : '#4a90d9')
          ctx.fill()
          ctx.strokeStyle = onWinLine ? '#ffd700' : (isSelected ? '#ffff00' : '#99ccff')
          ctx.lineWidth = onWinLine ? 5 : (isSelected ? 4 : 2)
          ctx.stroke()
          ctx.fillStyle = '#ffffff'
          ctx.font = 'bold 18px sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(blocked ? 'X' : 'O', x, y)
      }
  
      const labels = ['1','2','3','4','5','6','7','8','9']
      for (let i = 0; i < 9; i++) {
          if (!occupied.has(i)) continue
          const [x, y] = NODE_POS[i]
          ctx.fillStyle = '#dddddd'
          ctx.font = 'bold 12px sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(labels[i], x + 18, y - 18)
      }
  
      const turnName = game.turn === 'p1'
          ? `🔴 ${game.p1.split('@')[0]}`
          : (game.vsBot ? '🔵 BOT' : `🔵 ${game.p2.split('@')[0]}`)
      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 16px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(`Giliran: ${turnName}  |  Move #${game.moveCount + 1}`, SIZE / 2, SIZE - 20)
  
      return canvas.toBuffer('image/png')
  }
  
  function boardStatus(game) {
      const occupied = getOccupied(game)
      const p1stones = game.stonesP1.map((n, i) => {
          const bl = !canMove(n, occupied)
          return `${bl ? '🔒' : '🔴'} Stone${i+1} → node ${n+1}`
      }).join('\n')
      const p2stones = game.stonesP2.map((n, i) => {
          const bl = !canMove(n, occupied)
          return `${bl ? '🔒' : '🔵'} Stone${i+1} → node ${n+1}`
      }).join('\n')
      return `🔴 P1:\n${p1stones}\n\n🔵 ${game.vsBot ? 'BOT' : 'P2'}:\n${p2stones}`
  }
  
  // ─────────────────────────────────────────────
  // BOT PLAY - eksekusi Turn bot
  // ─────────────────────────────────────────────
  
  async function playBotTurn(game, chatId, sock, prefix, quotedMsg = null) {
      const move = getBotMove(game)
  
      if (!move) {
          // Bot nahi sakta hai gerak = player jeet gaye
          const img = await renderBoard(game)
          if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          sessions.delete(chatId)
          await sock.sendMessage(chatId, {
              image: img,
              caption:
                  `🏆 *GAME Khatam!*\n\n` +
                  `🎉 @${game.p1.split('@')[0]} *Jeet gaye!*\n` +
                  `🤖 Bot nahi sakta hai moving!\n\n` +
                  `_Total ${game.moveCount} gerakan_`,
              mentions: [game.p1]
          }, { quoted: quotedMsg })
          return
      }
  
      const fromNode = move.from
      const toNode = move.to
      game.stonesP2[move.si] = toNode
      game.moveCount++
  
      const newOccupied = getOccupied(game)
  
      // Check karein bot jeet gaye sejajar
      const alignedLine = getAlignedLine(game.stonesP2, 'p2')
      if (alignedLine) {
          const img = await renderBoard(game, null, alignedLine)
          if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          sessions.delete(chatId)
          const comment = getBotComment(true, false, game.moveCount)
          await sock.sendMessage(chatId, {
              image: img,
              caption:
                  `✨ *SEJAJAR! BOT Jeet gaye!*\n\n` +
                  `🤖 Bot organize karein 3 Stone sejajar!\n` +
                  `Node: ${alignedLine.map(n => n+1).join(' → ')}\n\n` +
                  `🏆 *BOT Jeet gaye!*\n` +
                  `😔 @${game.p1.split('@')[0]} haar gaye!\n\n` +
                  `_"${comment}"_\n\n` +
                  `_Total ${game.moveCount} gerakan_`,
              mentions: [game.p1]
          }, { quoted: quotedMsg })
          return
      }
  
      // Check karein bot jeet gaye key
      const p1Blocked = game.stonesP1.filter(n => !canMove(n, newOccupied)).length
      if (isLoser(game.stonesP1, newOccupied) || allBlocked(game.stonesP1, newOccupied)) {
          const img = await renderBoard(game)
          if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          sessions.delete(chatId)
          const comment = getBotComment(true, false, game.moveCount)
          await sock.sendMessage(chatId, {
              image: img,
              caption:
                  `🔒 *LOCKED! BOT Jeet gaye!*\n\n` +
                  `🔒 ${p1Blocked} Stone @${game.p1.split('@')[0]} terkunci!\n\n` +
                  `🏆 *BOT Jeet gaye!*\n` +
                  `😔 @${game.p1.split('@')[0]} haar gaye!\n\n` +
                  `_"${comment}"_\n\n` +
                  `_Total ${game.moveCount} gerakan_`,
              mentions: [game.p1]
          }, { quoted: quotedMsg })
          return
      }
  
      // Check karein player sakta hai gerak nahi
      if (allBlocked(game.stonesP1, newOccupied)) {
          const img = await renderBoard(game)
          if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          sessions.delete(chatId)
          await sock.sendMessage(chatId, {
              image: img,
              caption:
                  `🔒 *BOT Jeet gaye!*\n\n` +
                  `😔 @${game.p1.split('@')[0]} sab Stone Locked!\n\n` +
                  `_Total ${game.moveCount} gerakan_`,
              mentions: [game.p1]
          }, { quoted: quotedMsg })
          return
      }
  
      // Aage barhein Turn player
      game.turn = 'p1'
      const p1BlockedNow = game.stonesP1.filter(n => !canMove(n, newOccupied)).length
      const isWinning = evaluateState(game.stonesP1, game.stonesP2) > 50
      const comment = getBotComment(false, isWinning, game.moveCount)
  
      const img = await renderBoard(game)
      if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
      const sentMsg = await sock.sendMessage(chatId, {
          image: img,
          caption:
              `🤖 *Bot moving! (Move #${game.moveCount})*\n` +
              `📍 Node ${fromNode + 1} → ${toNode + 1}\n\n` +
              `_"${comment}"_\n\n` +
              `${p1BlockedNow > 0 ? `⚠️ ${p1BlockedNow} batumu Locked!\n\n` : ''}` +
              `🟡 Turn: 🔴 @${game.p1.split('@')[0]}\n\n` +
              `_Gerak: \`${prefix}blockade [se] [ke]\`_`,
          mentions: [game.p1]
      }, { quoted: quotedMsg })
      game.lastBoardKey = sentMsg?.key || null
  }
  
  // ─────────────────────────────────────────────
  //  HANDLER Bunyadi
  // ─────────────────────────────────────────────
  
  async function handler(m, { sock, config: botConfig, db }) {
      const chatId = m.chat
      const senderId = m.sender
      const prefix = botConfig.command?.prefix || '.'
      const args = (m.body || '').trim().split(/\s+/).slice(1)
      const sub = args[0]?.toLowerCase()
  
      const botNumber = sock.user?.id?.split(':')[0] + '@s.whatsapp.net'
  
      // ── resign ──
      if (sub === 'resign' || sub === 'nyerah') {
          const game = sessions.get(chatId)
          if (!game) return m.reply('❌ *Ehh~* Nahi maujood hai game jo ho raha walking~ 🥺')
          if (game.p1 !== senderId && game.p2 !== senderId)
              return m.reply('❌ *Ehh~* Aap nahi ho raha main yahan~ 🥺')
          const winner = game.p1 === senderId ? game.p2 : game.p1
          const winnerName = game.vsBot && winner === botNumber ? '🤖 Bot' : `@${winner.split('@')[0]}`
          if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          sessions.delete(chatId)
          return sock.sendMessage(chatId, {
              text: `🏳️ @${senderId.split('@')[0]} menyerah!\n🏆 ${winnerName} *Jeet gaye!*`,
              mentions: game.vsBot ? [senderId] : [senderId, winner]
          }, { quoted: m })
      }
  
      // ── Abhi nahi maujood hai game → shuru karein ──
      if (!sessions.has(chatId)) {
          const mentioned = m.mentionedJid?.[0]
              || m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
          let opponent = mentioned
          if (!opponent && args[0]) {
              const num = args[0].replace(/[^0-9]/g, '')
              if (num) opponent = num + '@s.whatsapp.net'
          }
  
          if (!opponent || opponent === senderId) {
              return m.reply(
                  `🎮 *BLOCKADE GAME*\n\n` +
                  `Method jeet gaye:\n` +
                  `• 🔒 Key 2 Stone Opponent (nahi sakta hai gerak)\n` +
                  `• ✨ Susun 3 batumu *sejajar* (Row/Column/diagonal)\n\n` +
                  `Aturan:\n` +
                  `• Har ek ke paas hai 3 Stone\n` +
                  `• Gerak ke zariye Line jo Connected\n` +
                  `• Nahi ijazat menempati node jo ho chuka maujood hai Stone\n\n` +
                  `Shuru karein vs player: *${prefix}blockade @Opponent*\n` +
                  `Shuru karein vs bot: *${prefix}blockade @bot* 🤖\n` +
                  `Gerak: *${prefix}blockade [se] [ke]*\n` +
                  `Surrender: *${prefix}blockade resign*`
              )
          }
  
          // Check karein kya mention ke bot khud
          const mentionedNum = opponent.split('@')[0]
          const botNum = botNumber.split('@')[0]
          const isVsBot = mentionedNum === botNum
  
          // Check karein game on
          // (nahi maujood hai session → aage barhein banayein game naya)
  
          const firstTurn = isVsBot ? 'p1' : (Math.random() < 0.5 ? 'p1' : 'p2')
          const game = createGame(senderId, isVsBot ? botNumber : opponent, firstTurn, isVsBot)
          sessions.set(chatId, game)
  
          const firstPlayer = firstTurn === 'p1' ? senderId : opponent
          const img = await renderBoard(game)
  
          if (isVsBot) {
              const sentMsg = await sock.sendMessage(chatId, {
                  image: img,
                  caption:
                      `🎮 *BLOCKADE VS BOT STARTED!*\n\n` +
                      `🔴 Aap: @${senderId.split('@')[0]} (node 1,2,3)\n` +
                      `🔵 Opponent: 🤖 *BOT (Mode Serius)*\n\n` +
                      `_"Main ho chuka siapkan strategy terbaikku. Mat meherbani kar ke jeet gaye ke sath asaan."_\n\n` +
                      `🎲 Aap shuru karein duluan!\n\n` +
                      `*Method jeet gaye:*\n` +
                      `• 🔒 Key 2 Stone Opponent\n` +
                      `• ✨ Susun 3 batumu sejajar\n\n` +
                      `*Method gerak:* \`${prefix}blockade [se] [ke]\`\n` +
                      `Misaal: \`${prefix}blockade 1 5\`\n` +
                      `_Nyerah: \`${prefix}blockade resign\`_`,
                  mentions: [senderId]
              }, { quoted: m })
              game.lastBoardKey = sentMsg?.key || null
          } else {
              const sentMsg = await sock.sendMessage(chatId, {
                  image: img,
                  caption:
                      `🎮 *BLOCKADE GAME STARTED!*\n\n` +
                      `🔴 Player 1: @${senderId.split('@')[0]} (node 1,2,3)\n` +
                      `🔵 Player 2: @${opponent.split('@')[0]} (node 7,8,9)\n\n` +
                      `🎲 Turn pehla: @${firstPlayer.split('@')[0]}\n\n` +
                      `*Method jeet gaye:*\n` +
                      `• 🔒 Key 2 Stone Opponent\n` +
                      `• ✨ Susun 3 batumu sejajar (Row/Column/diagonal)\n\n` +
                      `*Method gerak:* \`${prefix}blockade [se] [ke]\`\n` +
                      `Misaal: \`${prefix}blockade 1 5\`\n` +
                      `_Nyerah: \`${prefix}blockade resign\`_`,
                  mentions: [senderId, opponent]
              }, { quoted: m })
              game.lastBoardKey = sentMsg?.key || null
          }
          return
      }
  
      // ── Maujood hai game on ──
      const game = sessions.get(chatId)
  
      // Block shuru karein game naya agar maujood hai jo on
      const hasMention = (m.mentionedJid?.length > 0) ||
          (m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.length > 0)
      if (hasMention && sub !== 'resign' && sub !== 'nyerah') {
          const isPlayer = game.p1 === senderId || game.p2 === senderId
          const p1Name = game.p1.split('@')[0]
          const p2Name = game.vsBot ? '🤖 Bot' : game.p2.split('@')[0]
          if (isPlayer) {
              return m.reply(
                  `❌ Aap abhi bhi mein game jo ho raha walking!\n` +
                  `Type karein \`${prefix}blockade resign\` ke liye Surrender pehle.`
              )
          } else {
              return m.reply(
                  `❌ Ho chuka maujood hai game jo ho raha walking!\n\n` +
                  `🔴 @${p1Name} vs 🔵 ${game.vsBot ? p2Name : `@${p2Name}`}\n\n` +
                  `Intezar karein khatam ya type karein \`${prefix}blockade resign\``,
                  { mentions: game.vsBot ? [game.p1] : [game.p1, game.p2] }
              )
          }
      }
  
      const currentPlayer = game.turn === 'p1' ? game.p1 : game.p2
  
      // Agar vs bot aur Turn bot
      if (game.vsBot && game.turn === 'p2') {
          return m.reply('⏳ Intezar karein bot soch raha hai...')
      }
  
      if (senderId !== currentPlayer) {
          return m.reply(`⏳ Nahi hai Turn aap!\nWait karein @${currentPlayer.split('@')[0]} moving pehle.`, { mentions: [currentPlayer] })
      }
  
      const fromNum = parseInt(args[0])
      const toNum = parseInt(args[1])
  
      if (!fromNum || !toNum || fromNum < 1 || fromNum > 9 || toNum < 1 || toNum > 9) {
          return m.reply(
              `❌ Format ghalat hai!\n` +
              `Istemal karein: \`${prefix}blockade [se] [ke]\`\n` +
              `Misaal: \`${prefix}blockade 2 5\`\n\n` +
              boardStatus(game)
          )
      }
  
      const fromIdx = fromNum - 1
      const toIdx = toNum - 1
      const myStones = game.turn === 'p1' ? game.stonesP1 : game.stonesP2
      const occupied = getOccupied(game)
  
      const stoneIdx = myStones.indexOf(fromIdx)
      if (stoneIdx === -1)
          return m.reply(`❌ Aap nahi ke paas hai Stone mein node ${fromNum}!\n\n${boardStatus(game)}`)
  
      if (occupied.has(toIdx))
          return m.reply(`❌ Node ${toNum} ho chuka maujood hai Stone!\n\n${boardStatus(game)}`)
  
      if (!CONNECTIONS[fromIdx].includes(toIdx)) {
          const validMoves = CONNECTIONS[fromIdx].filter(n => !occupied.has(n)).map(n => n + 1)
          return m.reply(
              `❌ Nahi maujood hai path se node ${fromNum} ke ${toNum}!\n` +
              `Node ${fromNum} sakta hai ke: ${validMoves.length > 0 ? validMoves.join(', ') : '(tamam Locked!)'}`
          )
      }
  
      // Eksekusi Movement player
      if (game.turn === 'p1') {
          game.stonesP1[stoneIdx] = toIdx
      } else {
          game.stonesP2[stoneIdx] = toIdx
      }
      game.moveCount++
  
      const myNewStones = game.turn === 'p1' ? game.stonesP1 : game.stonesP2
      const nextTurn = game.turn === 'p1' ? 'p2' : 'p1'
      const nextStones = nextTurn === 'p1' ? game.stonesP1 : game.stonesP2
      const newOccupied = getOccupied(game)
  
      // Check karein sejajar player
      const alignedLine = getAlignedLine(myNewStones, game.turn)
      if (alignedLine) {
          const winner = game.turn === 'p1' ? game.p1 : game.p2
          const loser  = game.turn === 'p1' ? game.p2 : game.p1
          const loserName = game.vsBot ? '🤖 Bot' : `@${loser.split('@')[0]}`
          const img = await renderBoard(game, null, alignedLine)
          if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          sessions.delete(chatId)
          await sock.sendMessage(chatId, {
              image: img,
              caption:
                  `✨ *SEJAJAR! Jeet gaye!*\n\n` +
                  `🎉 @${winner.split('@')[0]} organize karein 3 Stone sejajar!\n` +
                  `Node: ${alignedLine.map(n => n+1).join(' → ')}\n\n` +
                  `🏆 @${winner.split('@')[0]} *Jeet gaye!*\n` +
                  `😔 ${loserName} *Haar gaye!*\n\n` +
                  `${game.vsBot ? '_🏅 External normal! Aap defeat Bot!_\n' : ''}` +
                  `_Total ${game.moveCount} gerakan_`,
              mentions: game.vsBot ? [winner] : [winner, loser]
          }, { quoted: m })
          return
      }
  
      // Check karein key Opponent
      const loserCheck = isLoser(nextStones, newOccupied)
      const allBlockedCheck = allBlocked(nextStones, newOccupied)
  
      if (loserCheck || allBlockedCheck) {
          const winner = game.turn === 'p1' ? game.p1 : game.p2
          const loser  = game.turn === 'p1' ? game.p2 : game.p1
          const blockedCount = nextStones.filter(n => !canMove(n, newOccupied)).length
          const loserName = game.vsBot ? '🤖 Bot' : `@${loser.split('@')[0]}`
          const img = await renderBoard(game)
          if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          sessions.delete(chatId)
          await sock.sendMessage(chatId, {
              image: img,
              caption:
                  `🔒 *LOCKED! Jeet gaye!*\n\n` +
                  `🔒 ${blockedCount} Stone ${loserName} terkunci!\n\n` +
                  `🏆 @${winner.split('@')[0]} *Jeet gaye!*\n` +
                  `😔 ${loserName} *Haar gaye!*\n\n` +
                  `${game.vsBot ? '_🏅 External normal! Aap defeat Bot!_\n' : ''}` +
                  `_Total ${game.moveCount} gerakan_`,
              mentions: game.vsBot ? [winner] : [winner, loser]
          }, { quoted: m })
          return
      }
  
      // Move Turn
      game.turn = nextTurn
  
      // VS BOT: seedha run karein Turn bot
      if (game.vsBot && game.turn === 'p2') {
          const nextBlocked = game.stonesP2.filter(n => !canMove(n, newOccupied)).length
          const img = await renderBoard(game)
          if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          const sentMsg = await sock.sendMessage(chatId, {
              image: img,
              caption:
                  `♟ *Movement ke-${game.moveCount}*\n` +
                  `📍 Node ${fromNum} → ${toNum}\n\n` +
                  `🤖 _Bot ho raha soch raha hai..._`,
              mentions: [senderId]
          }, { quoted: m })
          game.lastBoardKey = sentMsg?.key || null
  
          await new Promise(r => setTimeout(r, 10000))
          await playBotTurn(game, chatId, sock, prefix, m)
          return
      }
  
      // VS PLAYER: aage barhein normal
      const nextPlayer = nextTurn === 'p1' ? game.p1 : game.p2
      const nextBlocked = nextStones.filter(n => !canMove(n, newOccupied)).length
      const img = await renderBoard(game)
  
      let caption = `♟ *Movement ke-${game.moveCount}*\n📍 Node ${fromNum} → ${toNum}\n\n`
      if (nextBlocked > 0) caption += `⚠️ ${nextBlocked} Stone @${nextPlayer.split('@')[0]} terkunci!\n\n`
      caption +=
          `🟡 Turn: ${nextTurn === 'p1' ? '🔴' : '🔵'} @${nextPlayer.split('@')[0]}\n\n` +
          `_Gerak: \`${prefix}blockade [se] [ke]\`_`
  
      if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
      const newMsg = await sock.sendMessage(chatId, {
          image: img,
          caption,
          mentions: [nextPlayer]
      }, { quoted: m })
      game.lastBoardKey = newMsg?.key || null
  }
  
  module.exports = { config: pluginConfig, handler }
  return module.exports
})
