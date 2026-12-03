// cr: Abdul MD
// game/othello — ek file: metadata + code feature (gabungan se engine1/plugins/game/othello.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "othello",
  "command": [
    "balikbidak"
  ],
  "category": "game",
  "desc": "Game Othello! Kuasai Board ke sath flip Piece Opponent.",
  "usage": ".othello [@Opponent]",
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
module.exports = __hm.plugin("game/othello", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/othello.js'
  const module = { exports: {} }; const exports = module.exports;
  const { createCanvas } = require('@napi-rs/canvas')
  
  const pluginConfig = {
      name: 'othello',
      alias: ['reversi', 'balikbidak'],
      category: 'game',
      description: 'Game Othello! Kuasai Board ke sath flip Piece Opponent.',
      usage: '.othello [@Opponent]',
      example: '.othello @user',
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
  
  const SIZE   = 8
  const DIRS   = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]
  const COLS   = ['A','B','C','D','E','F','G','H']
  const EMPTY  = 0
  const BLACK  = 1
  const WHITE  = 2
  
  const sessions = new Map()
  
  // ─────────────────────────────────────────────
  // LOGIKA BOARD
  // ─────────────────────────────────────────────
  
  function createBoard() {
      const aiPapan = Array.from({ length: SIZE }, () => Array(SIZE).fill(EMPTY))
      aiPapan[3][3] = WHITE; aiPapan[4][4] = WHITE
      aiPapan[3][4] = BLACK; aiPapan[4][3] = BLACK
      return aiPapan
  }
  
  function inBounds(r, c) {
      return r >= 0 && r < SIZE && c >= 0 && c < SIZE
  }
  
  function getFlips(board, r, c, color) {
      if (board[r][c] !== EMPTY) return []
      const lawan = color === BLACK ? WHITE : BLACK
      const balik = []
      for (const [dr, dc] of DIRS) {
          const baris = []
          let nr = r + dr, nc = c + dc
          while (inBounds(nr, nc) && board[nr][nc] === lawan) {
              baris.push([nr, nc])
              nr += dr; nc += dc
          }
          if (baris.length > 0 && inBounds(nr, nc) && board[nr][nc] === color) {
              balik.push(...baris)
          }
      }
      return balik
  }
  
  function getValidMoves(board, color) {
      const langkah = []
      for (let r = 0; r < SIZE; r++)
          for (let c = 0; c < SIZE; c++)
              if (getFlips(board, r, c, color).length > 0)
                  langkah.push([r, c])
      return langkah
  }
  
  function applyMove(board, r, c, color) {
      const balik = getFlips(board, r, c, color)
      board[r][c] = color
      for (const [fr, fc] of balik) board[fr][fc] = color
      return balik
  }
  
  function countPieces(board) {
      let hitam = 0, putih = 0
      for (const baris of board) for (const sel of baris) {
          if (sel === BLACK) hitam++
          else if (sel === WHITE) putih++
      }
      return { black: hitam, white: putih }
  }
  
  function parseCoord(str) {
      if (!str || str.length < 2) return null
      const col = COLS.indexOf(str[0].toUpperCase())
      const row = parseInt(str[1]) - 1
      if (col === -1 || isNaN(row) || row < 0 || row >= SIZE) return null
      return [row, col]
  }
  
  function coordName(r, c) { return COLS[c] + (r + 1) }
  
  function cloneBoard(board) { return board.map(r => [...r]) }
  
  function createGame(p1, p2, vsBot = false, p1Name = '', p2Name = '') {
      return {
          p1, p2, vsBot,
          p1Name: p1Name || p1.split('@')[0],
          p2Name: p2Name || p2.split('@')[0],
          board: createBoard(),
          turn: BLACK,
          moveCount: 0,
          skipCount: 0,
          lastBoardKey: null,
          status: 'playing'
      }
  }
  
  // ─────────────────────────────────────────────
  //  BOT AI — MINIMAX + ALPHA-BETA
  // ─────────────────────────────────────────────
  
  const posisiBobot = [
      [120,-20, 20,  5,  5, 20,-20,120],
      [-20,-40, -5, -5, -5, -5,-40,-20],
      [ 20, -5, 15,  3,  3, 15, -5, 20],
      [  5, -5,  3,  3,  3,  3, -5,  5],
      [  5, -5,  3,  3,  3,  3, -5,  5],
      [ 20, -5, 15,  3,  3, 15, -5, 20],
      [-20,-40, -5, -5, -5, -5,-40,-20],
      [120,-20, 20,  5,  5, 20,-20,120],
  ]
  
  function evaluate(board, botColor) {
      const lawan = botColor === BLACK ? WHITE : BLACK
      let nilai = 0
      for (let r = 0; r < SIZE; r++)
          for (let c = 0; c < SIZE; c++) {
              if (board[r][c] === botColor) nilai += posisiBobot[r][c]
              else if (board[r][c] === lawan) nilai -= posisiBobot[r][c]
          }
      const gerakBot  = getValidMoves(board, botColor).length
      const gerakLawn = getValidMoves(board, lawan).length
      nilai += (gerakBot - gerakLawn) * 10
      const pojok = [[0,0],[0,7],[7,0],[7,7]]
      for (const [r,c] of pojok) {
          if (board[r][c] === botColor) nilai += 50
          else if (board[r][c] === lawan) nilai -= 50
      }
      return nilai
  }
  
  function minimax(board, depth, alpha, beta, isMax, botColor) {
      const giliran = isMax ? botColor : (botColor === BLACK ? WHITE : BLACK)
      const langkah = getValidMoves(board, giliran)
      if (depth === 0 || langkah.length === 0) {
          return { score: evaluate(board, botColor) }
      }
      let terbaik = { score: isMax ? -Infinity : Infinity, move: null }
      for (const [r, c] of langkah) {
          const salinan = cloneBoard(board)
          applyMove(salinan, r, c, giliran)
          const hasil = minimax(salinan, depth - 1, alpha, beta, !isMax, botColor)
          if (isMax ? hasil.score > terbaik.score : hasil.score < terbaik.score) {
              terbaik = { score: hasil.score, move: [r, c] }
          }
          if (isMax) alpha = Math.max(alpha, terbaik.score)
          else       beta  = Math.min(beta, terbaik.score)
          if (beta <= alpha) break
      }
      return terbaik
  }
  
  function getBotMove(board, botColor) {
      const { black, white } = countPieces(board)
      const total = black + white
      const kedalaman = total < 48 ? 5 : 7
      const hasil = minimax(board, kedalaman, -Infinity, Infinity, true, botColor)
      return hasil.move
  }
  
  function komentarAi(flips, isWinning) {
      if (isWinning) return pick([
          '🌟 Papan ini sudah milikku dari awal~ Makasih ya udah main sama aku!',
          '💫 Har langkahku full pyaar... aur strategy. Aap terjebak ~',
          '✨ Main hamesha pata hai jawabannya! Itulah Abdul MD~',
      ])
      if (flips >= 4) return pick([
          `💥 ${flips} bidakmu abhi bersinar ke sath warnaku~ Hehe!`,
          '🌸 Ek step full pyaar, bohot jo shamil hon! Awesome na?',
          '⚡ Ye nahi kebetulan~ Tamam ho chuka kurencanakan ke sath sepenuh Heart!',
      ])
      return pick([
          '🎵 Pikirkan baik-baik ya~ Aku tunggu dengan senyuman!',
          '💕 Corner wo milikku~ Lekin mat Surrender pehle !',
          '🌟 Main hoon idola terhebat, lekin aap bhi ke paas hai potensi lho~',
          '🎤 Pyaar wo jhoot... lekin langkahku nahi! Hehe~',
      ])
  }
  
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)] }
  
  // ─────────────────────────────────────────────
  //  RENDER CANVAS  (baghair emoji — plain text)
  // ─────────────────────────────────────────────
  
  const CELL   = 50
  const BORDER = 4
  const LABEL  = 24
  const PAD    = 16
  const INFO_H = 64
  const HEADER = 56
  
  const BOARD_PX = SIZE * CELL + (SIZE + 1) * BORDER
  const CANVAS_W = PAD + LABEL + BOARD_PX + PAD
  const CANVAS_H = HEADER + PAD + BOARD_PX + PAD + INFO_H
  
  async function renderBoard(game, validMoves = [], winMsg = '') {
      const kanvas = createCanvas(CANVAS_W, CANVAS_H)
      const ctx    = kanvas.getContext('2d')
  
      // ── Latar peeche ──
      ctx.fillStyle = '#1a0a2e'
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)
  
      // ── Header — gradient idol pink-Purple ──
      const gradHeader = ctx.createLinearGradient(0, 0, CANVAS_W, 0)
      gradHeader.addColorStop(0,   '#1a0a2e')
      gradHeader.addColorStop(0.5, '#3d1060')
      gradHeader.addColorStop(1,   '#1a0a2e')
      ctx.fillStyle = gradHeader
      ctx.fillRect(0, 0, CANVAS_W, HEADER)
  
      // Unwan plain (baghair emoji)
      ctx.fillStyle = '#f7c6e0'
      ctx.font = 'bold 20px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('* Abdul MD — OTHELLO *', CANVAS_W / 2, HEADER / 2)
  
      // ── Board ──
      const ox = PAD + LABEL
      const oy = HEADER + PAD
  
      // Label Column A-H
      ctx.font = 'bold 13px sans-serif'
      ctx.fillStyle = '#d4a0cc'
      ctx.textBaseline = 'middle'
      for (let c = 0; c < SIZE; c++) {
          const cx = ox + BORDER + c * (CELL + BORDER) + CELL / 2
          ctx.textAlign = 'center'
          ctx.fillText(COLS[c], cx, oy - 10)
      }
  
      // Label Row 1-8
      for (let r = 0; r < SIZE; r++) {
          const cy = oy + BORDER + r * (CELL + BORDER) + CELL / 2
          ctx.textAlign = 'center'
          ctx.fillText((r + 1).toString(), PAD + LABEL / 2, cy)
      }
  
      // Background Board — Purple andhera
      ctx.fillStyle = '#2d1050'
      ctx.fillRect(ox, oy, BOARD_PX, BOARD_PX)
  
      const validSet = new Set(validMoves.map(([r,c]) => `${r},${c}`))
  
      for (let r = 0; r < SIZE; r++) {
          for (let c = 0; c < SIZE; c++) {
              const cx = ox + BORDER + c * (CELL + BORDER)
              const cy = oy + BORDER + r * (CELL + BORDER)
  
              // Cell Board
              ctx.fillStyle = '#3a1468'
              ctx.fillRect(cx, cy, CELL, CELL)
  
              const cx2 = cx + CELL / 2
              const cy2 = cy + CELL / 2
              const sel = game.board[r][c]
  
              if (sel === BLACK) {
                  // Piece Black — andhera mengkilap
                  const gradBidak = ctx.createRadialGradient(cx2 - 6, cy2 - 6, 2, cx2, cy2, CELL / 2 - 4)
                  gradBidak.addColorStop(0, '#4a4a5a')
                  gradBidak.addColorStop(1, '#0d0d1a')
                  ctx.beginPath()
                  ctx.arc(cx2, cy2, CELL / 2 - 4, 0, Math.PI * 2)
                  ctx.fillStyle = gradBidak
                  ctx.fill()
                  ctx.strokeStyle = '#6a6a8a'
                  ctx.lineWidth = 1.5
                  ctx.stroke()
              } else if (sel === WHITE) {
                  // Piece White — pink idol
                  const gradBidak = ctx.createRadialGradient(cx2 - 6, cy2 - 6, 2, cx2, cy2, CELL / 2 - 4)
                  gradBidak.addColorStop(0, '#ffd6f0')
                  gradBidak.addColorStop(1, '#d060a0')
                  ctx.beginPath()
                  ctx.arc(cx2, cy2, CELL / 2 - 4, 0, Math.PI * 2)
                  ctx.fillStyle = gradBidak
                  ctx.fill()
                  ctx.strokeStyle = '#ff9fd4'
                  ctx.lineWidth = 1.5
                  ctx.stroke()
              } else if (validSet.has(`${r},${c}`)) {
                  // Step valid — dot pink naram
                  ctx.beginPath()
                  ctx.arc(cx2, cy2, 8, 0, Math.PI * 2)
                  ctx.fillStyle = 'rgba(255, 150, 210, 0.55)'
                  ctx.fill()
              }
  
              // Grid line
              ctx.strokeStyle = '#1e0840'
              ctx.lineWidth = 0.5
              ctx.strokeRect(cx, cy, CELL, CELL)
          }
      }
  
      // Dot referensi klasik
      const titikReferensi = [[2,2],[2,5],[5,2],[5,5]]
      for (const [r,c] of titikReferensi) {
          const cx2 = ox + BORDER + c * (CELL + BORDER) + CELL / 2
          const cy2 = oy + BORDER + r * (CELL + BORDER) + CELL / 2
          ctx.beginPath()
          ctx.arc(cx2, cy2, 3, 0, Math.PI * 2)
          ctx.fillStyle = '#1e0840'
          ctx.fill()
      }
  
      // ── Info neeche ──
      const { black, white } = countPieces(game.board)
      const infoY = oy + BOARD_PX + 8
  
      ctx.fillStyle = 'rgba(255,200,240,0.06)'
      ctx.fillRect(PAD, infoY, CANVAS_W - PAD * 2, INFO_H - 6)
  
      if (winMsg) {
          ctx.fillStyle = '#f7c6e0'
          ctx.font = 'bold 15px sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(winMsg, CANVAS_W / 2, infoY + INFO_H / 2 - 6)
      } else {
          ctx.font = 'bold 14px sans-serif'
          ctx.textBaseline = 'middle'
  
          // Black — label "[H]" singkatan Black
          const namaP1 = game.p1Name
          ctx.fillStyle = game.turn === BLACK ? '#f7c6e0' : '#8a7a90'
          ctx.textAlign = 'left'
          ctx.fillText(`[H] ${namaP1} : ${black}`, PAD + 8, infoY + 18)
  
          // White — label "[P]" singkatan Pink/White
          const namaP2 = game.vsBot ? '[AI]' : game.p2Name
          ctx.fillStyle = game.turn === WHITE ? '#f7c6e0' : '#8a7a90'
          ctx.textAlign = 'right'
          ctx.fillText(`${white} : ${namaP2} [P]`, CANVAS_W - PAD - 8, infoY + 18)
  
          // Turn
          const labelGiliran = game.turn === BLACK
              ? `Turn: [H] ${namaP1}`
              : (game.vsBot ? 'Turn: [AI] Abdul MD' : `Turn: [P] ${namaP2}`)
          ctx.fillStyle = '#c09ab8'
          ctx.font = '12px sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText(labelGiliran, CANVAS_W / 2, infoY + INFO_H - 16)
      }
  
      return kanvas.toBuffer('image/png')
  }
  
  // ─────────────────────────────────────────────
  //  BOT PLAY
  // ─────────────────────────────────────────────
  
  async function playBotTurn(game, chatId, sock, prefix, quotedMsg = null) {
      const warnaBot = WHITE
      const gerak = getBotMove(game.board, warnaBot)
  
      if (!gerak) {
          game.turn = BLACK
          const langkahValid = getValidMoves(game.board, BLACK)
          if (langkahValid.length === 0) {
              await finishGame(game, chatId, sock, quotedMsg)
              return
          }
          const img = await renderBoard(game, langkahValid)
          if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          const sentMsg = await sock.sendMessage(chatId, {
              image: img,
              caption:
                  `╭┈┈⬡ ᴏᴛʜᴇʟʟᴏ — Abdul MD ᴀɪ\n` +
                  `┆\n` +
                  `┆ 🎭 Hm~ main nahi ke paas hai step baar ye!\n` +
                  `┆ Turn aap dobara ya~ 🌸\n` +
                  `┆\n` +
                  `┆ 🟡 Turn: @${game.p1.split('@')[0]}\n` +
                  `┆\n` +
                  `┆ _Langkah: \`${prefix}othello [koordinat]\`_\n` +
                  `╰┈┈⬡`,
              mentions: [game.p1]
          }, { quoted: quotedMsg })
          game.lastBoardKey = sentMsg?.key || null
          return
      }
  
      const [r, c] = gerak
      const balik = applyMove(game.board, r, c, warnaBot)
      game.moveCount++
      game.skipCount = 0
  
      const { black, white } = countPieces(game.board)
      const aiUnggul = white > black
  
      const langkahHitam = getValidMoves(game.board, BLACK)
      const langkahPutih = getValidMoves(game.board, WHITE)
  
      if (langkahHitam.length === 0 && langkahPutih.length === 0) {
          const img = await renderBoard(game, [], '')
          if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          sessions.delete(chatId)
          const { black: bAkhir, white: wAkhir } = countPieces(game.board)
          const pemenang = bAkhir > wAkhir ? 'black' : (wAkhir > bAkhir ? 'white' : 'draw')
          const komentar = komentarAi(balik.length, true)
          await sock.sendMessage(chatId, {
              image: img,
              caption:
                  `╭┈┈⬡ ᴏᴛʜᴇʟʟᴏ — Abdul MD ᴀɪ\n` +
                  `┆\n` +
                  `┆ 🤖 Main Road ke *${coordName(r,c)}*!\n` +
                  `┆ (flip ${balik.length} bidak)\n` +
                  `┆\n` +
                  `┆ _${komentar}_\n` +
                  `┆\n` +
                  (pemenang === 'white'
                      ? `┆ 🏆 Abdul MD *Jeet gaye*! 🌟\n` +
                        `┆ Makasih ho chuka main sama main~\n` +
                        `┆ @${game.p1.split('@')[0]} Work sakht lho!\n` +
                        `┆ Piece: ${bAkhir} vs ${wAkhir}`
                      : pemenang === 'draw'
                      ? `┆ 🤝 *SERI*! Hum sama strong~\n` +
                        `┆ Piece: ${bAkhir} vs ${wAkhir}`
                      : `┆ 🏆 @${game.p1.split('@')[0]} *Jeet gaye*! 🌟\n` +
                        `┆ Sugoi!! Aap defeat main~\n` +
                        `┆ Piece: ${bAkhir} vs ${wAkhir}`) +
                  `\n╰┈┈⬡`,
              mentions: [game.p1]
          }, { quoted: quotedMsg })
          return
      }
  
      game.turn = BLACK
      const komentar = komentarAi(balik.length, aiUnggul)
  
      if (langkahHitam.length === 0) {
          game.turn = WHITE
          const img = await renderBoard(game, [])
          if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          const sentMsg = await sock.sendMessage(chatId, {
              image: img,
              caption:
                  `╭┈┈⬡ ᴏᴛʜᴇʟʟᴏ — Abdul MD ᴀɪ\n` +
                  `┆\n` +
                  `┆ 🤖 Main Road ke *${coordName(r,c)}*!\n` +
                  `┆ (flip ${balik.length} bidak)\n` +
                  `┆\n` +
                  `┆ _${komentar}_\n` +
                  `┆\n` +
                  `┆ ⏭️ @${game.p1.split('@')[0]} nahi ke paas hai step~\n` +
                  `┆ Main aage barhein soch raha hai ya! 🌸\n` +
                  `╰┈┈⬡`,
              mentions: [game.p1]
          }, { quoted: quotedMsg })
          game.lastBoardKey = sentMsg?.key || null
          await new Promise(r => setTimeout(r, 10000))
          await playBotTurn(game, chatId, sock, prefix, quotedMsg)
          return
      }
  
      const img = await renderBoard(game, langkahHitam)
      if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
      const sentMsg = await sock.sendMessage(chatId, {
          image: img,
          caption:
              `╭┈┈⬡ ᴏᴛʜᴇʟʟᴏ — Abdul MD ᴀɪ\n` +
              `┆\n` +
              `┆ 🤖 Main Road ke *${coordName(r,c)}*!\n` +
              `┆ (flip ${balik.length} bidak)\n` +
              `┆\n` +
              `┆ _${komentar}_\n` +
              `┆\n` +
              `┆ ⚫ ${black} — ${white} 🌸\n` +
              `┆\n` +
              `┆ 🟡 Turn: @${game.p1.split('@')[0]} ✨\n` +
              `┆\n` +
              `┆ _Langkah: \`${prefix}othello [koordinat]\`_\n` +
              `╰┈┈⬡`,
          mentions: [game.p1]
      }, { quoted: quotedMsg })
      game.lastBoardKey = sentMsg?.key || null
  }
  
  async function finishGame(game, chatId, sock, quotedMsg) {
      const { black, white } = countPieces(game.board)
      const img = await renderBoard(game, [], '')
      if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
      sessions.delete(chatId)
  
      const namaP1  = game.p1.split('@')[0]
      const labelP2 = game.vsBot ? 'Abdul MD' : `@${game.p2.split('@')[0]}`
  
      let caption =
          `╭┈┈⬡ ᴏᴛʜᴇʟʟᴏ — Abdul MD ᴀɪ\n` +
          `┆\n` +
          `┆ 🏁 *GAME Khatam!* 🌟\n` +
          `┆\n` +
          `┆ ⚫ @${namaP1}: ${black}\n` +
          `┆ 🌸 ${labelP2}: ${white}\n` +
          `┆\n`
  
      if (black > white) {
          caption +=
              `┆ 🏆 @${namaP1} *Jeet gaye*! ✨\n` +
              (game.vsBot
                  ? `┆ Sugoi!! Aap defeat Abdul MD~ 🎉\n`
                  : `┆ ${labelP2} Work sakht lho! 💪\n`)
      } else if (white > black) {
          caption += game.vsBot
              ? `┆ 🏆 Abdul MD *Jeet gaye*! 🌟\n` +
                `┆ Makasih ho chuka main sama main~ @${namaP1}! 💕\n`
              : `┆ 🏆 ${labelP2} *Jeet gaye*! ✨\n` +
                `┆ @${namaP1} Work sakht lho! 💪\n`
      } else {
          caption += `┆ 🤝 *SERI*! Hum sama strong~ 💫\n`
      }
  
      caption +=
          `┆\n` +
          `┆ 📊 Total ${game.moveCount} gerakan\n` +
          `╰┈┈⬡`
  
      const mentions = game.vsBot ? [game.p1] : [game.p1, game.p2]
      await sock.sendMessage(chatId, { image: img, caption, mentions }, { quoted: quotedMsg })
  }
  
  // ─────────────────────────────────────────────
  //  HANDLER Bunyadi
  // ─────────────────────────────────────────────
  
  async function handler(m, { sock, config: botConfig }) {
      const chatId    = m.chat
      const senderId  = m.sender
      const prefix    = botConfig.command?.prefix || '.'
      const args      = (m.body || '').trim().split(/\s+/).slice(1)
      const sub       = args[0]?.toLowerCase()
      const botNumber = sock.user?.id?.split(':')[0] + '@s.whatsapp.net'
  
      // ── Resign ──
      if (sub === 'resign' || sub === 'nyerah') {
          const game = sessions.get(chatId)
          if (!game) return m.reply('❌ *Ehh~* Nahi maujood hai game Othello jo ho raha walking~ 🥺')
          if (game.p1 !== senderId && game.p2 !== senderId)
              return m.reply('❌ *Ehh~* Aap nahi ho raha main yahan~ 🥺')
          const pemenang = game.p1 === senderId ? game.p2 : game.p1
          const namaPemenang = game.vsBot && pemenang === botNumber
              ? 'Abdul MD'
              : `@${pemenang.split('@')[0]}`
          if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          sessions.delete(chatId)
          return sock.sendMessage(chatId, {
              text:
                  `╭┈┈⬡ ᴏᴛʜᴇʟʟᴏ — Abdul MD ᴀɪ\n` +
                  `┆\n` +
                  `┆ 🏳️ @${senderId.split('@')[0]} menyerah~\n` +
                  `┆ Makasih ho chuka main ya! 💕\n` +
                  `┆\n` +
                  `┆ 🏆 ${namaPemenang} *Jeet gaye*!\n` +
                  `╰┈┈⬡`,
              mentions: game.vsBot ? [senderId] : [senderId, pemenang]
          }, { quoted: m })
      }
  
      // ── Abhi nahi maujood hai game → shuru karein ya dikhayein Guide ──
      if (!sessions.has(chatId)) {
          const disebutkan =
              m.mentionedJid?.[0] ||
              m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
  
          let lawan = null
          if (disebutkan) {
              const num = disebutkan.split('@')[0].replace(/:\d+$/, '')
              if (/^\d{10,}$/.test(num)) lawan = disebutkan
          }
  
          if (!lawan || lawan === senderId) {
              return m.reply(
                  `╭┈┈⬡ ᴏᴛʜᴇʟʟᴏ — Abdul MD ᴀɪ\n` +
                  `┆\n` +
                  `┆ 👋 Hai hai~! Main Abdul MD, idola terhebat!\n` +
                  `┆ Yuk main Othello sama main~ 🌟\n` +
                  `┆\n` +
                  `┆ ᴄᴀʀᴀ ᴍᴀɪɴ\n` +
                  `┆ > Board 8x8, shuru karein 4 Piece beech mein\n` +
                  `┆ > ⚫ Black hamesha Road pehla\n` +
                  `┆ > Taruh Piece agar menjepit Piece Opponent\n` +
                  `┆ > Piece terjepit changed toh warnamu\n` +
                  `┆ > Penjepitan sakta hai 8 direction\n` +
                  `┆\n` +
                  `┆ ʟᴀɴɢᴋᴀʜ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ\n` +
                  `┆ > Zaroori hai menjepit min. 1 Piece Opponent\n` +
                  `┆ > Nahi maujood hai step = Turn dilewati\n` +
                  `┆\n` +
                  `┆ ᴍᴇɴᴀɴɢ\n` +
                  `┆ > Board bhara hua ya keduanya nahi sakta hai Road\n` +
                  `┆ > Sab se zyada Piece = jeet gaye!\n` +
                  `┆\n` +
                  `┆ 🌸 Dot pink = step valid ya~\n` +
                  `┆\n` +
                  `┆ ᴍᴜʟᴀɪ ɢᴀᴍᴇ\n` +
                  `┆ > Vs Player: \`${prefix}othello @Opponent\`\n` +
                  `┆ > Vs main: \`${prefix}othello @bot\` 🤖\n` +
                  `┆\n` +
                  `┆ ᴄᴀʀᴀ ᴊᴀʟᴀɴ\n` +
                  `┆ > \`${prefix}othello D3\`\n` +
                  `┆\n` +
                  `┆ 🏳️ Surrender: \`${prefix}othello resign\`\n` +
                  `╰┈┈⬡`
              )
          }
  
          const numDisebutkan = lawan.split('@')[0]
          const numBot = botNumber.split('@')[0]
          const vsBot = numDisebutkan === numBot ||
              (m.mentionedJid || []).some(j => j.replace(/:\d+@/, '@') === botNumber)
  
          const namaPengirim = m.pushName || senderId.split('@')[0]
          const namaLawan    = vsBot ? 'Abdul MD' : (m.mentionedPushName || lawan.split('@')[0])
          const game = createGame(senderId, vsBot ? botNumber : lawan, vsBot, namaPengirim, namaLawan)
          sessions.set(chatId, game)
  
          const langkahValid = getValidMoves(game.board, BLACK)
          const img = await renderBoard(game, langkahValid)
  
          if (vsBot) {
              const sentMsg = await sock.sendMessage(chatId, {
                  image: img,
                  caption:
                      `╭┈┈⬡ ᴏᴛʜᴇʟʟᴏ — Abdul MD ᴀɪ\n` +
                      `┆\n` +
                      `┆ 🎉 Kyaa~ main excited main sama aap! 🌟\n` +
                      `┆\n` +
                      `┆ ⚫ Aap: @${senderId.split('@')[0]}\n` +
                      `┆ 🌸 Opponent: Abdul MD (Mode Pro~)\n` +
                      `┆\n` +
                      `┆ _"Main ho chuka menghafal tamam Board ye~\n` +
                      `┆ Lekin main wada main sepenuh Heart ya!"_\n` +
                      `┆\n` +
                      `┆ ⚫ Black Road duluan!\n` +
                      `┆ 🌸 Dot pink = step valid~\n` +
                      `┆\n` +
                      `┆ _Cara Road: \`${prefix}othello [koordinat]\`_\n` +
                      `┆ _Misaal: \`${prefix}othello D3\`_\n` +
                      `┆ _🏳️ Surrender: \`${prefix}othello resign\`_\n` +
                      `╰┈┈⬡`,
                  mentions: [senderId]
              }, { quoted: m })
              game.lastBoardKey = sentMsg?.key || null
          } else {
              const sentMsg = await sock.sendMessage(chatId, {
                  image: img,
                  caption:
                      `╭┈┈⬡ ᴏᴛʜᴇʟʟᴏ — Abdul MD ᴀɪ\n` +
                      `┆\n` +
                      `┆ 🎤 Abdul MD hadir ke taur par Referee~ 🌟\n` +
                      `┆\n` +
                      `┆ ⚫ Player 1: @${senderId.split('@')[0]}\n` +
                      `┆ 🌸 Player 2: @${lawan.split('@')[0]}\n` +
                      `┆\n` +
                      `┆ ⚫ Black (@${senderId.split('@')[0]}) Road duluan!\n` +
                      `┆ 🌸 Dot pink = step valid~\n` +
                      `┆\n` +
                      `┆ _Cara Road: \`${prefix}othello [koordinat]\`_\n` +
                      `┆ _Misaal: \`${prefix}othello D3\`_\n` +
                      `┆ _🏳️ Surrender: \`${prefix}othello resign\`_\n` +
                      `╰┈┈⬡`,
                  mentions: [senderId, lawan]
              }, { quoted: m })
              game.lastBoardKey = sentMsg?.key || null
          }
          return
      }
  
      // ── Maujood hai game on ──
      const game = sessions.get(chatId)
  
      const adaMention = (m.mentionedJid?.length > 0) ||
          (m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.length > 0)
      if (adaMention && sub !== 'resign' && sub !== 'nyerah') {
          const pemain = game.p1 === senderId || game.p2 === senderId
          const namaP1 = game.p1.split('@')[0]
          const namaP2 = game.vsBot ? 'Abdul MD' : game.p2.split('@')[0]
          if (pemain) {
              return m.reply(
                  `❌ Aap abhi bhi mein game jo ho raha walking~\n` +
                  `Type karein \`${prefix}othello resign\` ke liye Surrender pehle ya!`
              )
          } else {
              return sock.sendMessage(chatId, {
                  text:
                      `❌ Ho chuka maujood hai game jo walking ye~\n\n` +
                      `[H] @${namaP1} vs [P] ${game.vsBot ? namaP2 : `@${namaP2}`}\n\n` +
                      `Intezar karein khatam pehle ya!`,
                  mentions: game.vsBot ? [game.p1] : [game.p1, game.p2]
              }, { quoted: m })
          }
      }
  
      if (game.vsBot && game.turn === WHITE) {
          return m.reply(
              `╭┈┈⬡ ᴏᴛʜᴇʟʟᴏ — Abdul MD ᴀɪ\n` +
              `┆\n` +
              `┆ 🤔 Sabar ya~ main ho raha soch raha hai! 🌸\n` +
              `╰┈┈⬡`
          )
      }
  
      const pemainSekarang = game.turn === BLACK ? game.p1 : game.p2
      if (senderId !== pemainSekarang) {
          return m.reply(
              `╭┈┈⬡ ᴏᴛʜᴇʟʟᴏ — Abdul MD ᴀɪ\n` +
              `┆\n` +
              `┆ ⏳ Nahi hai Turn aap~\n` +
              `┆ Intezar karein @${pemainSekarang.split('@')[0]} Road pehle ya!\n` +
              `╰┈┈⬡`,
              { mentions: [pemainSekarang] }
          )
      }
  
      const coordStr = args[0]?.toUpperCase()
      if (!coordStr || coordStr === 'RESIGN') {
          return m.reply(
              `╭┈┈⬡ ᴏᴛʜᴇʟʟᴏ — Abdul MD ᴀɪ\n` +
              `┆\n` +
              `┆ 📝 Daalein koordinat ya~\n` +
              `┆ Misaal: \`${prefix}othello D3\`\n` +
              `╰┈┈⬡`
          )
      }
  
      const coord = parseCoord(coordStr)
      if (!coord) return m.reply('❌ Koordinat ghalat hai~ Istemal karein A1–H8 ya!')
  
      const [r, c] = coord
      const warnaKu = game.turn
      const balik = getFlips(game.board, r, c, warnaKu)
  
      if (balik.length === 0) {
          return m.reply(
              `╭┈┈⬡ ᴏᴛʜᴇʟʟᴏ — Abdul MD ᴀɪ\n` +
              `┆\n` +
              `┆ ❌ Aduh~ step ${coordStr} ghalat hai!\n` +
              `┆ Nahi maujood hai Piece Opponent jo sakta hai dibalik wahan.\n` +
              `╰┈┈⬡`
          )
      }
  
      applyMove(game.board, r, c, warnaKu)
      game.moveCount++
      game.skipCount = 0
  
      const warnaLawan = warnaKu === BLACK ? WHITE : BLACK
      const langkahLawan = getValidMoves(game.board, warnaLawan)
      const langkahKu    = getValidMoves(game.board, warnaKu)
      const { black, white } = countPieces(game.board)
  
      if (langkahLawan.length === 0 && langkahKu.length === 0) {
          await finishGame(game, chatId, sock, m)
          return
      }
  
      let kosong = 0
      for (const baris of game.board) for (const sel of baris) if (sel === EMPTY) kosong++
      if (kosong === 0) {
          await finishGame(game, chatId, sock, m)
          return
      }
  
      if (langkahLawan.length === 0) {
          game.turn = warnaKu
          const img = await renderBoard(game, langkahKu)
          if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          const labelLawan = game.vsBot ? 'Abdul MD' : `@${(warnaKu === BLACK ? game.p2 : game.p1).split('@')[0]}`
          const sentMsg = await sock.sendMessage(chatId, {
              image: img,
              caption:
                  `╭┈┈⬡ ᴏᴛʜᴇʟʟᴏ — Abdul MD ᴀɪ\n` +
                  `┆\n` +
                  `┆ ✨ *${coordName(r,c)}* — flip ${balik.length} Piece! 🌸\n` +
                  `┆\n` +
                  `┆ ⚫ ${black} — ${white} 🌸\n` +
                  `┆\n` +
                  `┆ ⏭️ ${labelLawan} nahi ke paas hai step~\n` +
                  `┆ Turn dilewati! Aap Road dobara ya 🎯\n` +
                  `┆\n` +
                  `┆ _Langkah: \`${prefix}othello [koordinat]\`_\n` +
                  `╰┈┈⬡`,
              mentions: [senderId]
          }, { quoted: m })
          game.lastBoardKey = sentMsg?.key || null
          return
      }
  
      game.turn = warnaLawan
  
      if (game.vsBot && game.turn === WHITE) {
          const img = await renderBoard(game, [])
          if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
          const sentMsg = await sock.sendMessage(chatId, {
              image: img,
              caption:
                  `╭┈┈⬡ ᴏᴛʜᴇʟʟᴏ — Abdul MD ᴀɪ\n` +
                  `┆\n` +
                  `┆ ✨ *${coordName(r,c)}* — flip ${balik.length} Piece! 🌸\n` +
                  `┆\n` +
                  `┆ ⚫ ${black} — ${white} 🌸\n` +
                  `┆\n` +
                  `┆ 🤔 Main ho raha soch raha hai~ Intezar karein ya! 💫\n` +
                  `╰┈┈⬡`,
              mentions: [senderId]
          }, { quoted: m })
          game.lastBoardKey = sentMsg?.key || null
          await new Promise(resolve => setTimeout(resolve, 10000))
          await playBotTurn(game, chatId, sock, prefix, m)
          return
      }
  
      const pemainBerikut = game.turn === BLACK ? game.p1 : game.p2
      const img = await renderBoard(game, langkahLawan)
      if (game.lastBoardKey) try { await sock.sendMessage(chatId, { delete: game.lastBoardKey }) } catch(e) {}
      const sentMsg = await sock.sendMessage(chatId, {
          image: img,
          caption:
              `╭┈┈⬡ ᴏᴛʜᴇʟʟᴏ — Abdul MD ᴀɪ\n` +
              `┆\n` +
              `┆ ✨ *${coordName(r,c)}* — flip ${balik.length} Piece! 🌸\n` +
              `┆\n` +
              `┆ ⚫ ${black} — ${white} 🌸\n` +
              `┆\n` +
              `┆ 🟡 Turn: @${pemainBerikut.split('@')[0]}\n` +
              `┆\n` +
              `┆ _Langkah: \`${prefix}othello [koordinat]\`_\n` +
              `╰┈┈⬡`,
          mentions: [pemainBerikut]
      }, { quoted: m })
      game.lastBoardKey = sentMsg?.key || null
  }
  
  module.exports = { config: pluginConfig, handler }
  return module.exports
})
