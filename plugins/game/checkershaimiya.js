// cr: Abdul MD
// game/checkershaimiya — ek file: metadata + code feature (gabungan se engine7/plugins/game/checkershaimiya.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "checkers",
  "command": [
    "checkers",
    "dam",
    "caturdam",
    "zerocheckers"
  ],
  "category": "game",
  "desc": "Game Chess dam / checkers Abdul MD! Eat tamam pion Opponent ke liye Win.",
  "usage": ".checkers [@Opponent]",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.plugin("game/checkershaimiya", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/checkershaimiya.js'
  const __hmExports = {};
  const { createCanvas } = require("@napi-rs/canvas");
  
  const pluginConfig = {
      name: 'checkers',
      alias: ['dam', 'caturdam', 'zerocheckers'],
      category: 'game',
      description: 'Game Chess dam / checkers Abdul MD! Eat sab pion Opponent ke liye jeet gaye.',
      usage: '.checkers [@Opponent]',
      example: '.checkers @user',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 2,
      isEnabled: true
  }
  
  // ============ Abdul MD THEME ============
  const THEME = {
      bg: '#0a050f',
      primary: '#ff2a6d',
      secondary: '#ff69b4',
      textPrimary: '#ffffff',
      textSecondary: '#ff99bb',
      glow: '#ff2a6d',
      boardDark: '#2a1a2a',
      boardLight: '#1a0b1a',
      highlight: '#ff66b5'
  }
  
  // ============ PEMETAAN PION ============
  // P1 (neeche - Red) istemal karein 🔴 aur 👑
  // P2 (upar - pink) istemal karein 💕 aur 👑
  const PIECES = {
      p1: '🔴',
      p1_king: '👑',
      p2: '💕',
      p2_king: '👑'
  }
  
  // Inisialisasi board
  function initBoard() {
      // Board 8x8
      const board = Array(8).fill().map(() => Array(8).fill(null))
      
      // Pion P2 (upar) mein Row 0-2
      for (let row = 0; row < 3; row++) {
          for (let col = 0; col < 8; col++) {
              if ((row + col) % 2 === 1) {
                  board[row][col] = 'p2'
              }
          }
      }
      
      // Pion P1 (neeche) mein Row 5-7
      for (let row = 5; row < 8; row++) {
          for (let col = 0; col < 8; col++) {
              if ((row + col) % 2 === 1) {
                  board[row][col] = 'p1'
              }
          }
      }
      
      return board
  }
  
  // Check karein kya Position valid
  function isValidPos(row, col) {
      return row >= 0 && row < 8 && col >= 0 && col < 8
  }
  
  // Check karein kya sakta hai eat
  function canCapture(board, fromRow, fromCol, toRow, toCol, player) {
      const piece = board[fromRow][fromCol]
      if (!piece || piece !== player) return false
      
      const dr = toRow - fromRow
      const dc = toCol - fromCol
      
      // Zaroori hai jump 2 step diagonal
      if (Math.abs(dr) !== 2 || Math.abs(dc) !== 2) return false
      
      const midRow = (fromRow + toRow) / 2
      const midCol = (fromCol + toCol) / 2
      const midPiece = board[midRow][midCol]
      
      // Zaroori hai maujood hai pion Opponent beech mein
      if (!midPiece) return false
      if (player === 'p1' && midPiece === 'p1') return false
      if (player === 'p2' && midPiece === 'p2') return false
      
      // Pion normal sirf sakta hai maju
      if (!piece.includes('king')) {
          if (player === 'p1' && dr > 0) return false // P1 maju upar (dr negatif)
          if (player === 'p2' && dr < 0) return false // P2 maju neeche (dr positif)
      }
      
      return true
  }
  
  // Check karein kya sakta hai Road normal
  function canMove(board, fromRow, fromCol, toRow, toCol, player) {
      const piece = board[fromRow][fromCol]
      if (!piece || piece !== player) return false
      
      const dr = toRow - fromRow
      const dc = toCol - fromCol
      
      // Zaroori hai diagonal 1 step
      if (Math.abs(dr) !== 1 || Math.abs(dc) !== 1) return false
      
      // Destination zaroori hai khali
      if (board[toRow][toCol]) return false
      
      // Pion normal sirf sakta hai maju
      if (!piece.includes('king')) {
          if (player === 'p1' && dr > 0) return false // P1 maju upar (dr negatif)
          if (player === 'p2' && dr < 0) return false // P2 maju neeche (dr positif)
      }
      
      return true
  }
  
  // Check karein kya player ke paas hai capture jo Available
  function hasAnyCapture(board, player) {
      for (let row = 0; row < 8; row++) {
          for (let col = 0; col < 8; col++) {
              if (board[row][col] === player) {
                  for (let dr of [-2, 2]) {
                      for (let dc of [-2, 2]) {
                          const toRow = row + dr
                          const toCol = col + dc
                          if (isValidPos(toRow, toCol)) {
                              if (canCapture(board, row, col, toRow, toCol, player)) {
                                  return true
                              }
                          }
                      }
                  }
              }
          }
      }
      return false
  }
  
  // Eksekusi Movement
  function makeMove(board, fromRow, fromCol, toRow, toCol, player) {
      const piece = board[fromRow][fromCol]
      const isCapture = Math.abs(toRow - fromRow) === 2
      
      // Move pion
      board[toRow][toCol] = piece
      board[fromRow][fromCol] = null
      
      // Delete karein pion jo eaten
      if (isCapture) {
          const midRow = (fromRow + toRow) / 2
          const midCol = (fromCol + toCol) / 2
          board[midRow][midCol] = null
      }
      
      // Upgrade toh King
      if (!piece.includes('king')) {
          if (player === 'p1' && toRow === 0) {
              board[toRow][toCol] = 'p1_king'
          } else if (player === 'p2' && toRow === 7) {
              board[toRow][toCol] = 'p2_king'
          }
      }
      
      return isCapture
  }
  
  // Calculate karein pion player
  function countPieces(board, player) {
      let count = 0
      for (let row = 0; row < 8; row++) {
          for (let col = 0; col < 8; col++) {
              if (board[row][col] === player || board[row][col] === `${player}_king`) {
                  count++
              }
          }
      }
      return count
  }
  
  // Render board ke canvas
  async function renderBoard(game, selectedPos = null, validMoves = [], lastMove = null) {
      const W = 600
      const H = 650
      const canvas = createCanvas(W, H)
      const ctx = canvas.getContext('2d')
      const cellSize = 65
      const offsetX = 20
      const offsetY = 80
  
      // Background
      const grad = ctx.createLinearGradient(0, 0, W, H)
      grad.addColorStop(0, '#0a050f')
      grad.addColorStop(1, '#1a0b1a')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, W, H)
  
      // Header
      ctx.fillStyle = THEME.primary
      ctx.font = 'bold 22px "Segoe UI"'
      ctx.textAlign = 'center'
      ctx.shadowColor = THEME.glow
      ctx.shadowBlur = 10
      ctx.fillText('🦋 Abdul MD CHECKERS 🦋', W/2, 45)
      ctx.shadowBlur = 0
  
      ctx.fillStyle = THEME.textSecondary
      ctx.font = '12px "Segoe UI"'
      ctx.fillText('"Chess Dam - Eat tamam pion Opponent!"', W/2, 70)
  
      // Tasveer board
      for (let row = 0; row < 8; row++) {
          for (let col = 0; col < 8; col++) {
              const x = offsetX + col * cellSize
              const y = offsetY + row * cellSize
              const isDark = (row + col) % 2 === 1
              
              // Color cell
              ctx.fillStyle = isDark ? THEME.boardDark : THEME.boardLight
              ctx.fillRect(x, y, cellSize, cellSize)
              
              // Highlight selected
              if (selectedPos && selectedPos.row === row && selectedPos.col === col) {
                  ctx.strokeStyle = THEME.highlight
                  ctx.lineWidth = 4
                  ctx.shadowBlur = 0
                  ctx.strokeRect(x + 2, y + 2, cellSize - 4, cellSize - 4)
              }
              
              // Highlight valid moves
              if (validMoves.some(m => m.row === row && m.col === col)) {
                  ctx.fillStyle = `${THEME.highlight}40`
                  ctx.fillRect(x, y, cellSize, cellSize)
              }
              
              // Tasveer pion
              const piece = game.board[row][col]
              if (piece) {
                  let emoji = ''
                  if (piece === 'p1') emoji = '🔴'
                  else if (piece === 'p1_king') emoji = '👑'
                  else if (piece === 'p2') emoji = '💕'
                  else if (piece === 'p2_king') emoji = '👑'
                  
                  ctx.font = 'bold 36px "Segoe UI"'
                  ctx.fillStyle = piece === 'p1' || piece === 'p1_king' ? THEME.primary : THEME.secondary
                  ctx.fillText(emoji, x + cellSize/2, y + cellSize/2 + 10)
              }
          }
      }
  
      // Label koordinat
      ctx.fillStyle = THEME.textSecondary
      ctx.font = 'bold 12px "Segoe UI"'
      ctx.textAlign = 'center'
      for (let i = 0; i < 8; i++) {
          ctx.fillText(String.fromCharCode(65 + i), offsetX + i * cellSize + cellSize/2, offsetY - 10)
          ctx.fillText((8 - i).toString(), offsetX - 15, offsetY + i * cellSize + cellSize/2 + 5)
      }
  
      // Score
      const p1Count = countPieces(game.board, 'p1')
      const p2Count = countPieces(game.board, 'p2')
      
      ctx.fillStyle = THEME.primary
      ctx.font = 'bold 16px "Segoe UI"'
      ctx.fillText(`🔴 P1: ${p1Count} pion`, 150, H - 25)
      ctx.fillStyle = THEME.secondary
      ctx.fillText(`💕 P2: ${p2Count} pion`, W - 200, H - 25)
  
      // Turn
      const turnName = game.turn === 'p1' ? game.p1.split('@')[0] : game.p2.split('@')[0]
      ctx.fillStyle = game.turn === 'p1' ? THEME.primary : THEME.secondary
      ctx.font = 'bold 14px "Segoe UI"'
      ctx.fillText(`🎮 Turn: @${turnName}`, W/2, H - 25)
  
      // Footer
      ctx.fillStyle = `${THEME.primary}80`
      ctx.font = '10px "Segoe UI"'
      ctx.fillText('❥ Abdul MD', W - 70, H - 8)
  
      return canvas.toBuffer('image/png')
  }
  
  // Sessions
  const sessions = new Map()
  
  function createGame(p1, p2) {
      return {
          p1, p2,
          board: initBoard(),
          turn: Math.random() < 0.5 ? 'p1' : 'p2',
          lastBoardKey: null,
          mustCapture: false,
          captureFrom: null
      }
  }
  
  // Parse notasi (misaal: A3, B4)
  function parseNotation(notation) {
      if (!notation || notation.length < 2) return null
      const col = notation.charCodeAt(0) - 65
      const row = 8 - parseInt(notation[1])
      if (col >= 0 && col < 8 && row >= 0 && row < 8) {
          return { row, col }
      }
      return null
  }
  
  async function handler(m, { sock, config: botConfig }) {
      try {
          const chatId = m.chat
          const senderId = m.sender
          const prefix = botConfig.command?.prefix || '.'
          const text = m.text?.trim() || ''
          const args = text.split(/\s+/).slice(1)
          const sub = args[0]?.toLowerCase()
  
          // Resign
          if (sub === 'resign' || sub === 'nyerah') {
              const game = sessions.get(chatId)
              if (!game) return m.reply('❌ Nahi maujood hai game checkers jo Road, darling~')
              if (game.p1 !== senderId && game.p2 !== senderId)
                  return m.reply('❌ Darling, aap nahi main yahan~')
              
              const winner = game.p1 === senderId ? game.p2 : game.p1
              sessions.delete(chatId)
              return m.reply(
                  `🏳️ @${senderId.split('@')[0]} menyerah!\n\n` +
                  `🏆 @${winner.split('@')[0]} *Jeet gaye!*\n\n` +
                  `🦋 *Abdul MD:* Aduh darling~ agli baar mat Surrender ! 💕`
              )
          }
  
          // Movement (misaal: .checkers A3 B4)
          if (args.length >= 2 && sessions.has(chatId)) {
              const game = sessions.get(chatId)
              const currentPlayer = game.turn === 'p1' ? game.p1 : game.p2
              
              if (senderId !== currentPlayer) {
                  return m.reply(`⏳ Nahi hai Turn aap, darling!\nWait karein @${currentPlayer.split('@')[0]} gerak pehle~ 🦋`)
              }
              
              const fromPos = parseNotation(args[0].toUpperCase())
              const toPos = parseNotation(args[1].toUpperCase())
              
              if (!fromPos || !toPos) {
                  return m.reply(`❌ Format ghalat hai!\nMisaal: *${prefix}checkers A3 B4*\n\nColumn: A-H | Row: 1-8`)
              }
              
              const piece = game.board[fromPos.row][fromPos.col]
              const playerPiece = game.turn === 'p1' ? 'p1' : 'p2'
              
              if (!piece || (piece !== playerPiece && piece !== `${playerPiece}_king`)) {
                  return m.reply(`❌ Aap nahi ke paas hai pion mein ${args[0].toUpperCase()}!`)
              }
              
              // Check karein kya mandatory capture
              const hasCapture = hasAnyCapture(game.board, playerPiece)
              
              if (hasCapture) {
                  // Mandatory capture
                  if (Math.abs(toPos.row - fromPos.row) !== 2 || Math.abs(toPos.col - fromPos.col) !== 2) {
                      return m.reply(`❌ Aap *MANDATORY* eat pion Opponent! Gerak jump 2 step diagonal ke liye capture.`)
                  }
                  
                  if (!canCapture(game.board, fromPos.row, fromPos.col, toPos.row, toPos.col, playerPiece)) {
                      return m.reply(`❌ Capture ghalat hai! Make sure karein maujood hai pion Opponent beech mein.`)
                  }
              } else {
                  // Gerak normal
                  if (!canMove(game.board, fromPos.row, fromPos.col, toPos.row, toPos.col, playerPiece)) {
                      return m.reply(`❌ Movement ghalat hai! Pion sirf sakta hai Road 1 step diagonal.`)
                  }
              }
              
              // Eksekusi Movement
              const isCapture = makeMove(game.board, fromPos.row, fromPos.col, toPos.row, toPos.col, playerPiece)
              
              // Check karein kya abhi bhi maujood hai capture dobara se Position naya
              let mustCaptureAgain = false
              let captureFrom = null
              
              if (isCapture) {
                  const newPiece = game.board[toPos.row][toPos.col]
                  if (newPiece === playerPiece || newPiece === `${playerPiece}_king`) {
                      // Check karein kya se Position naya sakta hai capture dobara
                      for (let dr of [-2, 2]) {
                          for (let dc of [-2, 2]) {
                              const newRow = toPos.row + dr
                              const newCol = toPos.col + dc
                              if (isValidPos(newRow, newCol)) {
                                  if (canCapture(game.board, toPos.row, toPos.col, newRow, newCol, playerPiece)) {
                                      mustCaptureAgain = true
                                      captureFrom = { row: toPos.row, col: toPos.col }
                                      break
                                  }
                              }
                          }
                          if (mustCaptureAgain) break
                      }
                  }
              }
              
              // Check karein Victory
              const p1Count = countPieces(game.board, 'p1')
              const p2Count = countPieces(game.board, 'p2')
              
              if (p1Count === 0 || p2Count === 0 || !hasAnyCapture(game.board, 'p1') || !hasAnyCapture(game.board, 'p2')) {
                  let winner = null
                  if (p1Count === 0) winner = game.p2
                  else if (p2Count === 0) winner = game.p1
                  else if (!hasAnyCapture(game.board, game.turn === 'p1' ? 'p1' : 'p2')) {
                      // Player kena stalemate (nahi sakta hai gerak)
                      winner = game.turn === 'p1' ? game.p2 : game.p1
                  }
                  
                  if (winner) {
                      const img = await renderBoard(game)
                      sessions.delete(chatId)
                      return sock.sendMessage(chatId, {
                          image: img,
                          caption: `🎉 *GAME OVER!* 🎉\n\n🏆 @${winner.split('@')[0]} *Jeet gaye!*\n\n📊 Score end: ${p1Count} vs ${p2Count}\n\n🦋 *Abdul MD:* Mubarak darling~ ${winner.split('@')[0]} pinter bohot! 💕`,
                          mentions: [winner]
                      }, { quoted: m })
                  }
              }
              
              // Badlein Turn ya aage barhein capture
              if (mustCaptureAgain) {
                  game.mustCapture = true
                  game.captureFrom = captureFrom
                  // Fixed Turn sama kyunke abhi bhi sakta hai capture
              } else {
                  game.turn = game.turn === 'p1' ? 'p2' : 'p1'
                  game.mustCapture = false
                  game.captureFrom = null
              }
              
              const nextPlayer = game.turn === 'p1' ? game.p1 : game.p2
              const img = await renderBoard(game)
              
              if (game.lastBoardKey) {
                  try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
              }
              
              let caption = `♟ *Movement:* ${args[0].toUpperCase()} → ${args[1].toUpperCase()}\n`
              if (isCapture) caption += `🍽️ *Capture!* Pion Opponent eaten!\n`
              if (mustCaptureAgain) caption += `✨ *LANJUTAN!* Aap abhi bhi sakta hai capture dobara! Gerakkan pion jo sama.\n`
              caption += `\n🎮 Turn @${nextPlayer.split('@')[0]}`
              
              const sentMsg = await sock.sendMessage(chatId, {
                  image: img,
                  caption: caption,
                  mentions: [nextPlayer]
              }, { quoted: m })
              game.lastBoardKey = sentMsg?.key || null
              return
          }
  
          // Start new game
          if (!sessions.has(chatId)) {
              const mentioned = m.mentionedJid?.[0] || m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
              let opponent = mentioned
              if (!opponent && args[0]) {
                  const num = args[0].replace(/[^0-9]/g, '')
                  if (num) opponent = num + '@s.whatsapp.net'
              }
  
              if (!opponent || opponent === senderId) {
                  return m.reply(
                      `🎲 *Abdul MD CHECKERS* 🎲\n\n` +
                      `🦋 *Khelne ka tareeqa:*\n` +
                      `• Pion Road diagonal aage 1 step\n` +
                      `• Sakta hai "eat" pion Opponent ke sath jumping 2 step\n` +
                      `• Agar pahunch gaya end seberang, toh KING (👑) sakta hai gerak mundur\n` +
                      `• Target: Habiskan sab pion Opponent!\n\n` +
                      `📌 *Format gerak:*\n` +
                      `• Column: A-H | Row: 1-8\n` +
                      `• Misaal: ${prefix}checkers A3 B4\n\n` +
                      `💕 *Shuru karein:* ${prefix}checkers @Opponent\n` +
                      `🏳️ *Surrender:* ${prefix}checkers resign`
                  )
              }
  
              const game = createGame(senderId, opponent)
              sessions.set(chatId, game)
  
              const firstPlayer = game.turn === 'p1' ? senderId : opponent
              const img = await renderBoard(game)
              
              const sentMsg = await sock.sendMessage(chatId, {
                  image: img,
                  caption: `🎲 *Abdul MD CHECKERS STARTED!* 🎲\n\n` +
                      `🔴 *Player 1:* @${senderId.split('@')[0]}\n` +
                      `💕 *Player 2:* @${opponent.split('@')[0]}\n\n` +
                      `🎮 *Turn pehla:* @${firstPlayer.split('@')[0]}\n\n` +
                      `🦋 *Abdul MD:* ${['Ayo main dam, darling~', 'Kaun jo jago strategy ye?', 'Jangan lupa promosi jadi raja ya~'][Math.floor(Math.random() * 3)]} 💕\n\n` +
                      `📌 *Method gerak:* ${prefix}checkers A3 B4`,
                  mentions: [senderId, opponent, firstPlayer]
              }, { quoted: m })
              game.lastBoardKey = sentMsg?.key || null
              return
          }
  
          // Status game
          const game = sessions.get(chatId)
          const img = await renderBoard(game)
          const currentPlayer = game.turn === 'p1' ? game.p1 : game.p2
          return sock.sendMessage(m.chat, {
              image: img,
              caption: `🎲 *CHECKERS Chalu hai*\n\n` +
                  `🔴 ${game.p1.split('@')[0]}: ${countPieces(game.board, 'p1')} pion\n` +
                  `💕 ${game.p2.split('@')[0]}: ${countPieces(game.board, 'p2')} pion\n\n` +
                  `🎮 Turn @${currentPlayer.split('@')[0]}\n\n` +
                  `📌 ${prefix}checkers A3 B4 - ke liye gerak\n` +
                  `🏳️ ${prefix}checkers resign - Surrender`,
              mentions: [currentPlayer]
          }, { quoted: m })
          
      } catch (err) {
          console.error('[CHECKERS] ERROR:', err)
          await m.reply(`❌ Koi error aa gaya hai: ${err.message}\n\nTry karein dobara ya darling~ 🦋`)
      }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
