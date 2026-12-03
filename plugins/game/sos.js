// cr: Abdul MD
// game/sos — ek file: metadata + code feature (gabungan se engine1/plugins/game/sos.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "sos",
  "command": [
    "sos",
    "sosgame",
    "mainsos"
  ],
  "category": "game",
  "desc": "Game SOS! banayein Word S-O-S mein Board ke liye Win. Size Board select ho sakta hai (3x3 tak 10x10).",
  "usage": ".sos [@Opponent] [ooncha] [chauda]",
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
module.exports = __hm.plugin("game/sos", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sos.js'
  const module = { exports: {} }; const exports = module.exports;
  const { createCanvas } = require('@napi-rs/canvas')
  
  const pluginConfig = {
      name: 'sos',
      alias: ['sosgame', 'mainsos'],
      category: 'game',
      description: 'Game SOS! Banayein Word S-O-S mein Board ke liye jeet gaye. Size Board sakta hai selected (3x3 tak 10x10).',
      usage: '.sos [@Opponent] [ooncha] [chauda]',
      example: '.sos @user 5 7',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  // ─────────────────────────────────────────────
  //  KONSTANTA
  // ─────────────────────────────────────────────
  
  const sessions = new Map()
  const MIN_SIZE = 3
  const MAX_SIZE = 10
  
  // ─────────────────────────────────────────────
  //  HELPER — normalisasi JID
  // Hilangkan part :device is liye 628xxx:2@s.whatsapp.net → 628xxx@s.whatsapp.net
  // ─────────────────────────────────────────────
  
  function normalizeJid(jid) {
      if (!jid) return jid
      return jid.replace(/:\d+@/, '@')
  }
  
  // Lein number saaf se JID ke liye caption mention
  function jidToNum(jid) {
      if (!jid) return ''
      return jid.replace(/:\d+@/, '@').split('@')[0]
  }
  
  // ─────────────────────────────────────────────
  //  SETUP GAME
  // ─────────────────────────────────────────────
  
  /**
 * Ke liye Board empty Size rows x cols
 */
  function createBoard(rows, cols) {
      return Array.from({ length: rows }, () => Array(cols).fill(null))
  }
  
  /**
 * createGame — Board sakta rows x cols (nahi zaroori square)
 */
  function createGame(p1, p2, firstTurn, rows, cols, vsBot = false, p1Name = null, p2Name = null) {
      return {
          p1, p2,
          p1Name: p1Name || p1.split('@')[0],
          p2Name: p2Name || (vsBot ? 'Bot' : p2.split('@')[0]),
          board: createBoard(rows, cols),
          rows,
          cols,
          get size() { return this.rows },
          turn: firstTurn,
          moveCount: 0,
          p1Score: 0,
          p2Score: 0,
          sosList: [],
          status: 'playing',
          vsBot,
          lastBoardKey: null
      }
  }
  
  // ─────────────────────────────────────────────
  //  LOGIKA GAME SOS
  // ─────────────────────────────────────────────
  
  /**
 * Check karein kitna SOS naya jo terbentuk ke baad meletakkan Letter mein (row, col)
 * Return array of SOS sequences { cells: [[r,c],[r,c],[r,c]] }
 */
  function checkNewSOS(board, row, col) {
      const rows = board.length
      const cols = board[0].length
      const found = []
  
      const directions = [
          [0, 1],   // horizontal right
          [1, 0],   // vertikal neeche
          [1, 1],   // diagonal right-neeche
          [1, -1],  // diagonal left-neeche
      ]
  
      function inBounds(r, c) {
          return r >= 0 && r < rows && c >= 0 && c < cols
      }
  
      for (const [dr, dc] of directions) {
          // Check karein kya (row, col) hai S start
          if (board[row][col] === 'S') {
              const mr = row + dr, mc = col + dc
              const er = row + 2 * dr, ec = col + 2 * dc
              if (
                  inBounds(mr, mc) && inBounds(er, ec) &&
                  board[mr][mc] === 'O' && board[er][ec] === 'S'
              ) {
                  found.push({ cells: [[row, col], [mr, mc], [er, ec]] })
              }
          }
  
          // Check karein kya (row, col) hai O middle
          if (board[row][col] === 'O') {
              const sr = row - dr, sc = col - dc
              const er = row + dr, ec = col + dc
              if (
                  inBounds(sr, sc) && inBounds(er, ec) &&
                  board[sr][sc] === 'S' && board[er][ec] === 'S'
              ) {
                  found.push({ cells: [[sr, sc], [row, col], [er, ec]] })
              }
          }
  
          // Check karein kya (row, col) hai S end
          if (board[row][col] === 'S') {
              const sr = row - 2 * dr, sc = col - 2 * dc
              const mr = row - dr, mc = col - dc
              if (
                  inBounds(sr, sc) && inBounds(mr, mc) &&
                  board[sr][sc] === 'S' && board[mr][mc] === 'O'
              ) {
                  found.push({ cells: [[sr, sc], [mr, mc], [row, col]] })
              }
          }
      }
  
      return found
  }
  
  /**
 * Filter SOS naya jo abhi maujood nahi hai mein sosList
 */
  function filterNewSOS(newSOS, existingSOS) {
      return newSOS.filter(ns => {
          const key = ns.cells.map(c => c.join(',')).join('|')
          return !existingSOS.some(es => {
              const esKey = es.cells.map(c => c.join(',')).join('|')
              return esKey === key
          })
      })
  }
  
  /**
 * Check karein kya Board full ho chuka hai
 */
  function isBoardFull(board) {
      return board.every(row => row.every(cell => cell !== null))
  }
  
  /**
 * Calculate karein total Cell jo abhi fill nahi hua
 */
  function countEmpty(board) {
      let count = 0
      for (const row of board)
          for (const cell of row)
              if (cell === null) count++
      return count
  }
  
  // ─────────────────────────────────────────────
  //  AI ENGINE Ke liye BOT
  // ─────────────────────────────────────────────
  
  function simulatePlacement(board, row, col, letter, existingSOS) {
      const newBoard = board.map(r => [...r])
      newBoard[row][col] = letter
      const newSOS = checkNewSOS(newBoard, row, col)
      return filterNewSOS(newSOS, existingSOS).length
  }
  
  function countOpponentThreats(board, oppLetter, existingSOS) {
      const rows = board.length
      const cols = board[0].length
      let maxThreats = 0
      for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
              if (board[r][c] !== null) continue
              const score = simulatePlacement(board, r, c, oppLetter, existingSOS)
              if (score > maxThreats) maxThreats = score
          }
      }
      return maxThreats
  }
  
  function getBotMove(game) {
      const rows = game.rows
      const cols = game.cols
      const board = game.board
      const existingSOS = game.sosList
  
      let bestScore = -Infinity
      let bestMoves = []
  
      for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
              if (board[r][c] !== null) continue
  
              for (const letter of ['S', 'O']) {
                  const botSOS = simulatePlacement(board, r, c, letter, existingSOS)
  
                  const tempBoard = board.map(row => [...row])
                  tempBoard[r][c] = letter
                  const threatS = countOpponentThreats(tempBoard, 'S', existingSOS)
                  const threatO = countOpponentThreats(tempBoard, 'O', existingSOS)
                  const oppThreat = Math.max(threatS, threatO)
  
                  let score = botSOS * 10 - oppThreat * 5
  
                  // Bonus Position middle
                  const centerR = (rows - 1) / 2
                  const centerC = (cols - 1) / 2
                  const distCenter = Math.abs(r - centerR) + Math.abs(c - centerC)
                  score += (Math.max(rows, cols) - distCenter) * 0.1
  
                  score += Math.random() * 0.5
  
                  if (score > bestScore) {
                      bestScore = score
                      bestMoves = [{ r, c, letter }]
                  } else if (Math.abs(score - bestScore) < 0.3) {
                      bestMoves.push({ r, c, letter })
                  }
              }
          }
      }
  
      if (bestMoves.length === 0) return null
      return bestMoves[Math.floor(Math.random() * bestMoves.length)]
  }
  
  // ─────────────────────────────────────────────
  // RENDER BOARD (supporting TxL)
  // ─────────────────────────────────────────────
  
  async function renderBoard(game) {
      const rows = game.rows
      const cols = game.cols
      // Sesuaikan Size cell agar Board nahi bohot bada hai/chota
      const maxDim = Math.max(rows, cols)
      const CELL = Math.max(40, Math.min(60, Math.floor(480 / maxDim)))
      const PAD = 32
      const LABEL_PAD = 22
      const BOARD_W = cols * CELL
      const BOARD_H = rows * CELL
      const W = BOARD_W + PAD * 2 + LABEL_PAD
      const H = BOARD_H + PAD * 2 + LABEL_PAD + 50
  
      const canvas = createCanvas(W, H)
      const ctx = canvas.getContext('2d')
  
      // Background
      ctx.fillStyle = '#0f0f1a'
      ctx.fillRect(0, 0, W, H)
  
      // Collection Cell jo Included SOS
      const sosHighlight = new Map()
      const sosColors = [
          '#ff4d4d', '#4dff91', '#4da6ff', '#ffdd4d',
          '#ff4dff', '#4dffff', '#ff944d', '#a64dff'
      ]
      game.sosList.forEach((sos, idx) => {
          const color = sosColors[idx % sosColors.length]
          sos.cells.forEach(([r, c]) => {
              sosHighlight.set(`${r},${c}`, color)
          })
      })
  
      // Label Column (A, B, C, ...)
      ctx.fillStyle = '#888899'
      ctx.font = `bold ${Math.floor(CELL * 0.28)}px monospace`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      for (let c = 0; c < cols; c++) {
          const x = PAD + LABEL_PAD + c * CELL + CELL / 2
          ctx.fillText(String.fromCharCode(65 + c), x, PAD + 10)
      }
  
      // Label Row (1, 2, 3, ...)
      for (let r = 0; r < rows; r++) {
          const y = PAD + LABEL_PAD + r * CELL + CELL / 2
          ctx.fillText((r + 1).toString(), PAD + 10, y)
      }
  
      // Tasveer Cell Board
      for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
              const x = PAD + LABEL_PAD + c * CELL
              const y = PAD + LABEL_PAD + r * CELL
              const key = `${r},${c}`
  
              let bg
              if (sosHighlight.has(key)) {
                  bg = sosHighlight.get(key) + '33'
              } else {
                  bg = (r + c) % 2 === 0 ? '#1e1e35' : '#252540'
              }
              ctx.fillStyle = bg
              ctx.fillRect(x, y, CELL, CELL)
  
              ctx.strokeStyle = '#3a3a5c'
              ctx.lineWidth = 1
              ctx.strokeRect(x, y, CELL, CELL)
  
              if (sosHighlight.has(key)) {
                  ctx.strokeStyle = sosHighlight.get(key)
                  ctx.lineWidth = 2.5
                  ctx.strokeRect(x + 1.5, y + 1.5, CELL - 3, CELL - 3)
              }
  
              const letter = game.board[r][c]
              if (letter) {
                  const fontSize = Math.floor(CELL * 0.52)
                  ctx.font = `bold ${fontSize}px monospace`
                  ctx.textAlign = 'center'
                  ctx.textBaseline = 'middle'
  
                  ctx.fillStyle = 'rgba(0,0,0,0.5)'
                  ctx.fillText(letter, x + CELL / 2 + 1.5, y + CELL / 2 + 1.5)
  
                  if (sosHighlight.has(key)) {
                      ctx.fillStyle = sosHighlight.get(key)
                  } else if (letter === 'S') {
                      ctx.fillStyle = '#7ec8ff'
                  } else {
                      ctx.fillStyle = '#ffcc66'
                  }
                  ctx.fillText(letter, x + CELL / 2, y + CELL / 2)
              }
          }
      }
  
      // Border Board
      ctx.strokeStyle = '#5555aa'
      ctx.lineWidth = 2.5
      ctx.strokeRect(PAD + LABEL_PAD, PAD + LABEL_PAD, BOARD_W, BOARD_H)
  
      // ── Info bar neeche ──
      const infoY = PAD + LABEL_PAD + BOARD_H + 14
      ctx.font = `bold ${Math.floor(CELL * 0.28)}px sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
  
      const p1Name = game.p1Name
      const p2Name = game.p2Name
      const turnName = game.turn === 'p1' ? p1Name : p2Name
  
      ctx.fillStyle = '#cccccc'
      ctx.fillText(
          `${p1Name}: ${game.p1Score}  vs  ${p2Name}: ${game.p2Score} | Turn: ${turnName}  Move#${game.moveCount + 1}`,
          W / 2, infoY + 10
      )
  
      return canvas.toBuffer('image/png')
  }
  
  // ─────────────────────────────────────────────
  // PARSE NOTASI BOARD
  // ─────────────────────────────────────────────
  
  /**
 * Parse "A1" → [0, 0], "C5" → [4, 2]
 * Abhi validasi use kar raha hai rows & cols taur par Separate
 */
  function parseNotation(str, rows, cols) {
      if (!str || str.length < 2) return null
      const col = str[0].toUpperCase().charCodeAt(0) - 65
      const row = parseInt(str.slice(1)) - 1
      if (isNaN(row) || col < 0 || col >= cols || row < 0 || row >= rows) return null
      return [row, col]
  }
  
  function toNotation(r, c) {
      return String.fromCharCode(65 + c) + (r + 1)
  }
  
  // ─────────────────────────────────────────────
  // BOT HANDLER — eksekusi Turn bot
  // ─────────────────────────────────────────────
  
  async function executeBotTurn(chatId, game, sock, m, prefix) {
      const humanPlayer = game.p1
  
      const thinkImg = await renderBoard(game)
      if (game.lastBoardKey) {
          try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
      }
      const thinkMsg = await sock.sendMessage(chatId, {
          image: thinkImg,
          caption: `🤖 *Bot ho raha soch raha hai...*\n_Menganalisis Board ${game.rows}x${game.cols}..._`,
          mentions: [humanPlayer]
      }, { quoted: m })
      game.lastBoardKey = thinkMsg?.key || null
  
      await new Promise(resolve => setTimeout(resolve, 8000))
  
      const move = getBotMove(game)
  
      if (!move) return
  
      const { r, c, letter: botLetter } = move
      game.board[r][c] = botLetter
      game.moveCount++
  
      const rawNew = checkNewSOS(game.board, r, c)
      const newSOS = filterNewSOS(rawNew, game.sosList)
  
      let scored = false
      if (newSOS.length > 0) {
          newSOS.forEach(s => {
              s.by = 'p2'
              game.sosList.push(s)
          })
          game.p2Score += newSOS.length
          scored = true
      }
  
      const full = isBoardFull(game.board)
  
      if (full) {
          const img = await renderBoard(game)
          if (game.lastBoardKey) {
              try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          }
          sessions.delete(chatId)
  
          let resultText
          if (game.p1Score > game.p2Score) {
              resultText =
                  `🏆 *GAME Khatam!*\n\n` +
                  `🎉 @${jidToNum(game.p1)} *Jeet gaye melawan BOT!*\n` +
                  `📊 Score: @${jidToNum(game.p1)} *${game.p1Score}* vs Bot *${game.p2Score}*\n\n` +
                  `_Total ${game.moveCount} gerakan_`
          } else if (game.p2Score > game.p1Score) {
              resultText =
                  `🏆 *GAME Khatam!*\n\n` +
                  `🤖 *BOT Jeet gaye!*\n` +
                  `📊 Score: Bot *${game.p2Score}* vs @${jidToNum(game.p1)} *${game.p1Score}*\n\n` +
                  `_Total ${game.moveCount} gerakan_`
          } else {
              resultText =
                  `🏆 *GAME Khatam!*\n\n` +
                  `🤝 *SERI!*\n` +
                  `📊 Score: @${jidToNum(game.p1)} *${game.p1Score}* vs Bot *${game.p2Score}*\n\n` +
                  `_Total ${game.moveCount} gerakan_`
          }
  
          await sock.sendMessage(chatId, {
              image: img,
              caption: resultText,
              mentions: [humanPlayer]
          }, { quoted: m })
          return
      }
  
      if (scored) {
          const img = await renderBoard(game)
          if (game.lastBoardKey) {
              try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          }
          const sentMsg = await sock.sendMessage(chatId, {
              image: img,
              caption:
                  `🤖 *Bot taruh [${botLetter}] di ${toNotation(r, c)}*\n` +
                  `✨ *Bot sakta hai +${newSOS.length} SOS!* (total: ${game.p2Score})\n` +
                  `🔄 *Bot main dobara kyunke banayein SOS!*\n\n` +
                  `📊 Score: @${jidToNum(game.p1)} *${game.p1Score}* vs Bot *${game.p2Score}*`,
              mentions: [humanPlayer]
          }, { quoted: m })
          game.lastBoardKey = sentMsg?.key || null
  
          await new Promise(resolve => setTimeout(resolve, 8000))
          await executeBotTurn(chatId, game, sock, m, prefix)
          return
      }
  
      game.turn = 'p1'
  
      const img = await renderBoard(game)
      if (game.lastBoardKey) {
          try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
      }
      const sentMsg = await sock.sendMessage(chatId, {
          image: img,
          caption:
              `🤖 *Bot taruh [${botLetter}] di ${toNotation(r, c)}*\n\n` +
              `📊 Score: @${jidToNum(game.p1)} *${game.p1Score}* vs Bot *${game.p2Score}*\n` +
              `🟡 Giliranmu, @${jidToNum(game.p1)}!\n` +
              `_Gerak: \`${prefix}sos [Position] S/O\` misaal: \`${prefix}sos B3 S\`_`,
          mentions: [humanPlayer]
      }, { quoted: m })
      game.lastBoardKey = sentMsg?.key || null
  }
  
  // ─────────────────────────────────────────────
  //  HANDLER Bunyadi
  // ─────────────────────────────────────────────
  
  async function handler(m, { sock, config: botConfig, db }) {
      const chatId = m.chat
      // Normalize senderId agar nahi maujood hai :device suffix
      const senderId = m.sender
      const prefix = botConfig.command?.prefix || '.'
      const rawBody = (m.body || '').trim()
      const args = rawBody.split(/\s+/).slice(1)
      const sub = args[0]?.toLowerCase()
  
      // Number bot (normalize)
      const botNumber = normalizeJid(sock.user?.id || '')
      const isMentioningBot = (m.mentionedJid || []).some(jid =>
          normalizeJid(jid) === botNumber
      )
  
      // ── .sos resign ──
      if (sub === 'resign' || sub === 'nyerah' || sub === 'stop') {
          const game = sessions.get(chatId)
          if (!game) return m.reply('❌ *Ehh~* Nahi maujood hai game SOS jo ho raha walking yahan~ 🥺')
          if (game.p1 !== senderId && game.p2 !== senderId)
              return m.reply('❌ *Ehh~* Aap nahi ho raha main yahan~ 🥺')
  
          const winner = game.p1 === senderId ? game.p2 : game.p1
          const img = await renderBoard(game)
          if (game.lastBoardKey) {
              try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          }
          sessions.delete(chatId)
  
          if (game.vsBot && winner === botNumber) {
              return sock.sendMessage(chatId, {
                  image: img,
                  caption:
                      `🏳️ @${jidToNum(senderId)} menyerah!\n` +
                      `🤖 *BOT Jeet gaye!* Hahaha 😏\n\n` +
                      `📊 Score end: @${jidToNum(senderId)} *${game.p1Score}* vs Bot *${game.p2Score}*`,
                  mentions: [senderId]
              }, { quoted: m })
          }
  
          return sock.sendMessage(chatId, {
              image: img,
              caption:
                  `🏳️ @${jidToNum(senderId)} menyerah!\n` +
                  `🏆 @${(winner === game.p1 ? jidToNum(game.p1) : jidToNum(game.p2))} *Jeet gaye!*\n\n` +
                  `📊 Score end: ${game.p1Score} vs ${game.p2Score}`,
              mentions: [senderId, winner]
          }, { quoted: m })
      }
  
      // ── Abhi nahi maujood hai game → shuru karein ──
      if (!sessions.has(chatId)) {
          const mentioned = m.mentionedJid?.[0]
              || m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
  
          let opponent = null
          if (mentioned) {
              const num = mentioned.replace(/:\d+@/, '@').split('@')[0]
              if (/^\d{10,}$/.test(num)) opponent = mentioned  // save karein as-is ke liye mention
          }
  
          if (!opponent || opponent === senderId) {
              return m.reply(
                  `🔤 *GAME SOS*\n\n` +
                  `Aturan:\n` +
                  `• Har Turn freely chunein chahte hain taruh *S* ya *O*\n` +
                  `• Shape Word *S-O-S* mein Board (horizontal, vertikal, diagonal)\n` +
                  `• Har SOS jo aap banayein = +1 Points & Turn ekstra!\n` +
                  `• Board bhara hua → jo Points Most *Jeet gaye!*\n\n` +
                  `Shuru karein vs Player: *${prefix}sos @Opponent [Size]*\n` +
                  `Ya Board square lamba: *${prefix}sos @Opponent [ooncha] [chauda]*\n` +
                  `Shuru karein vs bot: *${prefix}sos @bot [Size]*\n` +
                  `Size: 3–10 (default 5), misaal: \`${prefix}sos @user 4 6\` = Board 4 Row 6 Column\n\n` +
                  `Gerak: *${prefix}sos [Position] [S/O]*\n` +
                  `Misaal: \`${prefix}sos B3 S\` ya \`${prefix}sos B3 O\`\n\n` +
                  `Surrender: *${prefix}sos resign*`
              )
          }
  
          // Lein Size Board se args
          // Filter mention (@xxx) pehle, phir parse number
          // Support: "5" | "3 6" | "3x6" | "3X6" | "3×6"
          const sizeArgs = args.filter(a => !a.startsWith('@') && !/^\d{10,}$/.test(a))
          const nums = []
          for (const arg of sizeArgs) {
              const splitMatch = arg.match(/^(\d+)[xX×*](\d+)$/)
              if (splitMatch) {
                  const a = parseInt(splitMatch[1])
                  const b = parseInt(splitMatch[2])
                  if (a >= MIN_SIZE && a <= MAX_SIZE) nums.push(a)
                  if (b >= MIN_SIZE && b <= MAX_SIZE) nums.push(b)
                  break
              }
              const n = parseInt(arg)
              if (!isNaN(n) && n >= MIN_SIZE && n <= MAX_SIZE) nums.push(n)
          }
  
          let boardRows = 5
          let boardCols = 5
  
          if (nums.length >= 2) {
              boardRows = nums[0]
              boardCols = nums[1]
          } else if (nums.length === 1) {
              boardRows = nums[0]
              boardCols = nums[0]
          }
  
          const isVsBot = opponent === botNumber || isMentioningBot
  
          const firstTurn = Math.random() < 0.5 ? 'p1' : 'p2'
          const firstPlayer = firstTurn === 'p1' ? senderId : opponent
  
          const sizeLabel = boardRows === boardCols
              ? `${boardRows}x${boardCols}`
              : `${boardRows} Row x ${boardCols} Column`
  
          if (isVsBot) {
              const game = createGame(senderId, botNumber, firstTurn, boardRows, boardCols, true, m.pushName || null, 'Bot')
              sessions.set(chatId, game)
  
              const img = await renderBoard(game)
              const sentMsg = await sock.sendMessage(chatId, {
                  image: img,
                  caption:
                      `🔤 *GAME SOS vs BOT STARTED!*\n\n` +
                      `📏 Size Board: *${sizeLabel}*\n` +
                      `🎲 Turn pehla: ${firstTurn === 'p1' ? `@${jidToNum(senderId)}` : '🤖 Bot'}\n\n` +
                      `*Khelne ka tareeqa:* \`${prefix}sos [Position] [S/O]\`\n` +
                      `Misaal: \`${prefix}sos B3 S\` ya \`${prefix}sos B3 O\`\n\n` +
                      `_Tiap Turn freely chunein chahte hain taruh S ya O!_\n` +
                      `_Buat Word SOS → sakta hai Points & Turn ekstra!_\n` +
                      `_Poin Most waqt Board bhara hua = Jeet gaye!_ 🏆`,
                  mentions: [senderId]
              }, { quoted: m })
              game.lastBoardKey = sentMsg?.key || null
  
              if (firstTurn === 'p2') {
                  await executeBotTurn(chatId, game, sock, m, prefix)
              }
              return
          }
  
          // ── VS HUMAN MODE ──
          const game = createGame(senderId, opponent, firstTurn, boardRows, boardCols, false, m.pushName || null, null)
          sessions.set(chatId, game)
  
          const img = await renderBoard(game)
          const sentMsg = await sock.sendMessage(chatId, {
              image: img,
              caption:
                  `🔤 *GAME SOS STARTED!*\n\n` +
                  `📏 Size Board: *${sizeLabel}*\n` +
                  `🎲 Turn pehla: @${(firstTurn === 'p1' ? jidToNum(game.p1) : jidToNum(game.p2))}\n\n` +
                  `*Khelne ka tareeqa:* \`${prefix}sos [Position] [S/O]\`\n` +
                  `Misaal: \`${prefix}sos B3 S\` ya \`${prefix}sos B3 O\`\n\n` +
                  `_Tiap Turn freely chunein chahte hain taruh S ya O!_\n` +
                  `_Buat Word SOS → sakta hai Points & Turn ekstra!_\n` +
                  `_Poin Most waqt Board bhara hua = Jeet gaye!_ 🏆`,
              mentions: [senderId, opponent]
          }, { quoted: m })
          game.lastBoardKey = sentMsg?.key || null
          return
      }
  
      // ── Game walking → Process Movement ──
      const game = sessions.get(chatId)
      const currentPlayer = game.turn === 'p1' ? game.p1 : game.p2
  
      if (senderId !== currentPlayer) {
          const isBot = currentPlayer === botNumber
          return m.reply(
              `⏳ Nahi hai giliranmu! Intezar karein ${isBot ? '🤖 Bot' : `@${(currentPlayer === game.p1 ? jidToNum(game.p1) : jidToNum(game.p2))}`} dulu.`,
              { mentions: isBot ? [] : [currentPlayer] }
          )
      }
  
      // Update naam WA Player har baar wo bhejein paigham (taake naam Latest Saved)
      if (m.pushName) {
          if (senderId === game.p1) game.p1Name = m.pushName
          else if (senderId === game.p2) game.p2Name = m.pushName
      }
  
      // Agar nahi maujood hai arg → dikhayein info
      if (!args[0] || args[0].toLowerCase() === 'info') {
          const empty = countEmpty(game.board)
          const sizeLabel = game.rows === game.cols
              ? `${game.rows}x${game.cols}`
              : `${game.rows}x${game.cols}`
          return m.reply(
              `🔤 *INFO GAME SOS*\n\n` +
              `📏 Board: ${sizeLabel} | Remaining Cell: ${empty}\n` +
              `📊 Score: @${jidToNum(game.p1)} *${game.p1Score}* vs ${game.vsBot ? '🤖Bot' : `@${jidToNum(game.p2)}`} *${game.p2Score}*\n\n` +
              `_Gerak: \`${prefix}sos [Position] [S/O]\` misaal: \`${prefix}sos B3 S\`_`
          )
      }
  
      // Parse Position aur Letter se args
      const pos = parseNotation(args[0], game.rows, game.cols)
      if (!pos) {
          return m.reply(
              `❌ Position ghalat hai! Istemal karein format jaise *A1*, *C5*, wagera.\n` +
              `Column: A–${String.fromCharCode(64 + game.cols)}, Row: 1–${game.rows}`
          )
      }
  
      const letterArg = args[1]?.toUpperCase()
      if (!letterArg || (letterArg !== 'S' && letterArg !== 'O')) {
          return m.reply(
              `❌ Letter ghalat hai! Likhein *S* ya *O* baad Position.\n` +
              `Misaal: \`${prefix}sos B3 S\` ya \`${prefix}sos B3 O\``
          )
      }
      const myLetter = letterArg
  
      const [row, col] = pos
      if (game.board[row][col] !== null) {
          return m.reply(`❌ *Ehh~* Cell *${toNotation(row, col)}* ho chuka filled! Chunein Cell doosra~ 🥺`)
      }
  
      // ── Karein Movement ──
      game.board[row][col] = myLetter
      game.moveCount++
  
      const rawNew = checkNewSOS(game.board, row, col)
      const newSOS = filterNewSOS(rawNew, game.sosList)
  
      let scored = false
      if (newSOS.length > 0) {
          newSOS.forEach(s => {
              s.by = game.turn
              game.sosList.push(s)
          })
          if (game.turn === 'p1') game.p1Score += newSOS.length
          else game.p2Score += newSOS.length
          scored = true
      }
  
      // Check karein Board bhara hua
      const full = isBoardFull(game.board)
      if (full) {
          const img = await renderBoard(game)
          if (game.lastBoardKey) {
              try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          }
          sessions.delete(chatId)
  
          const p1Name = jidToNum(game.p1)
          const p2Name = jidToNum(game.p2)
          const mentions = game.vsBot ? [game.p1] : [game.p1, game.p2]
  
          let resultCaption
          if (game.p1Score > game.p2Score) {
              resultCaption =
                  `🏆 *GAME SOS Khatam!*\n\n` +
                  `🎉 @${p1Name} *Jeet gaye!*\n` +
                  `📊 Score: @${p1Name} *${game.p1Score}* vs ${game.vsBot ? '🤖Bot' : `@${p2Name}`} *${game.p2Score}*\n\n` +
                  `_Total ${game.moveCount} gerakan_`
          } else if (game.p2Score > game.p1Score) {
              resultCaption =
                  `🏆 *GAME SOS Khatam!*\n\n` +
                  (game.vsBot
                      ? `🤖 *BOT Jeet gaye!*\n😔 @${p1Name} haar gaye se bot!\n`
                      : `🎉 @${p2Name} *Jeet gaye!*\n`) +
                  `📊 Score: ${game.vsBot ? `🤖Bot *${game.p2Score}*` : `@${p2Name} *${game.p2Score}*`} vs @${p1Name} *${game.p1Score}*\n\n` +
                  `_Total ${game.moveCount} gerakan_`
          } else {
              resultCaption =
                  `🏆 *GAME SOS Khatam!*\n\n` +
                  `🤝 *SERI!* Doosra Player sama strong!\n` +
                  `📊 Score: @${p1Name} *${game.p1Score}* vs ${game.vsBot ? '🤖Bot' : `@${p2Name}`} *${game.p2Score}*\n\n` +
                  `_Total ${game.moveCount} gerakan_`
          }
  
          await sock.sendMessage(chatId, {
              image: img,
              caption: resultCaption,
              mentions
          }, { quoted: m })
          return
      }
  
      // Agar sakta hai SOS → main dobara (Turn ekstra)
      if (scored) {
          const img = await renderBoard(game)
          if (game.lastBoardKey) {
              try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          }
  
          const myScore = game.turn === 'p1' ? game.p1Score : game.p2Score
  
          const sentMsg = await sock.sendMessage(chatId, {
              image: img,
              caption:
                  `🎉 *@${jidToNum(senderId)} taruh [${myLetter}] di ${toNotation(row, col)}*\n` +
                  `✨ *+${newSOS.length} SOS terbentuk!* (total: ${myScore})\n` +
                  `🔄 *Turn ekstra! Main dobara kyunke banayein SOS!*\n\n` +
                  `📊 Score: @${jidToNum(game.p1)} *${game.p1Score}* vs ${game.vsBot ? '🤖Bot' : `@${jidToNum(game.p2)}`} *${game.p2Score}*\n\n` +
                  `_Gerak: \`${prefix}sos [Position] S/O\` misaal: \`${prefix}sos B3 S\`_`,
              mentions: [senderId, game.p1, game.p2].filter((v, i, a) => v && a.indexOf(v) === i)
          }, { quoted: m })
          game.lastBoardKey = sentMsg?.key || null
          return
      }
  
      // ── Badlein Turn ──
      game.turn = game.turn === 'p1' ? 'p2' : 'p1'
      const nextPlayer = game.turn === 'p1' ? game.p1 : game.p2
      const isNextBot = game.vsBot && nextPlayer === botNumber
  
      if (isNextBot) {
          const img = await renderBoard(game)
          if (game.lastBoardKey) {
              try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          }
          const sentMsg = await sock.sendMessage(chatId, {
              image: img,
              caption:
                  `✅ *@${jidToNum(senderId)} taruh [${myLetter}] di ${toNotation(row, col)}*\n\n` +
                  `📊 Score: @${jidToNum(game.p1)} *${game.p1Score}* vs 🤖Bot *${game.p2Score}*\n\n` +
                  `🤖 *Bot ho raha soch raha hai...*`,
              mentions: [senderId]
          }, { quoted: m })
          game.lastBoardKey = sentMsg?.key || null
  
          await executeBotTurn(chatId, game, sock, m, prefix)
          return
      }
  
      // ── Aage barhein vs human ──
      const img = await renderBoard(game)
      if (game.lastBoardKey) {
          try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
      }
  
      const sentMsg = await sock.sendMessage(chatId, {
          image: img,
          caption:
              `✅ *@${jidToNum(senderId)} taruh [${myLetter}] di ${toNotation(row, col)}*\n\n` +
              `📊 Score: @${jidToNum(game.p1)} *${game.p1Score}* vs @${jidToNum(game.p2)} *${game.p2Score}*\n\n` +
              `🟡 Turn: @${(nextPlayer === game.p1 ? jidToNum(game.p1) : jidToNum(game.p2))}\n` +
              `_Gerak: \`${prefix}sos [Position] S/O\` misaal: \`${prefix}sos B3 S\`_`,
          mentions: [senderId, game.p1, game.p2, nextPlayer].filter((v, i, a) => v && a.indexOf(v) === i)
      }, { quoted: m })
      game.lastBoardKey = sentMsg?.key || null
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
