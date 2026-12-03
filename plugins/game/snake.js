// cr: Abdul MD
// .snake — game Snake bergiliran. Type karein kuch direction sekaligus, mis. ".snake ddss".
const { sessions, reward, rp } = require('../../lib/gamesession')

const S = sessions()
const N = 8
const VEC = { w: [-1, 0], s: [1, 0], a: [0, -1], d: [0, 1] }
const NAME = { atas: 'w', bawah: 's', kiri: 'a', kanan: 'd' }

function placeApple(st) {
  const taken = new Set(st.body.map(([r, c]) => `${r},${c}`))
  const free = []
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!taken.has(`${r},${c}`)) free.push([r, c])
  st.apple = free.length ? free[Math.floor(Math.random() * free.length)] : null
}
function render(st) {
  const g = Array.from({ length: N }, () => Array(N).fill('⬛'))
  if (st.apple) g[st.apple[0]][st.apple[1]] = '🍎'
  st.body.forEach(([r, c], i) => { g[r][c] = i === 0 ? '🟢' : '🟩' })
  return g.map((r) => r.join('')).join('\n')
}
function parseMoves(args) {
  const raw = args.join('').toLowerCase()
  if (NAME[raw]) return [NAME[raw]]
  if (!/^[wasd]+$/.test(raw)) return null
  return raw.split('').slice(0, 6)
}
function finish(from, sender, st, why) {
  S.del(from, sender)
  const prize = Math.min(60000, st.score * 4000)
  const bal = prize ? reward(sender, prize) : null
  return `${render(st)}\n\n💀 *${why}*\nScore: *${st.score}* Apple • Lamba Snake ${st.body.length}${prize ? `\nHadiah: ${rp(prize)} (saldo ${rp(bal)})` : ''}`
}

module.exports = {
  name: 'snake',
  command: ['snake', 'ular'],
  category: 'game',
  emoji: '🐍',
  desc: 'Game Snake: eat Apple baghair menabrak Wall ya Body khud',
  usage: '[naya] | <w|a|s|d ...> | stop',
  run: async ({ from, sender, args, prefix, reply }) => {
    const first = (args[0] || '').toLowerCase()
    let st = S.get(from, sender)
    if (first === 'stop') {
      if (!st) return reply('Nahi maujood hai game Snake jo walking.')
      return reply(finish(from, sender, st, 'GAME STOP'))
    }
    if (!st || first === 'baru') {
      st = S.set(from, sender, { body: [[3, 4], [3, 3], [3, 2]], dir: 'd', score: 0, apple: null })
      placeApple(st)
      return reply(`🐍 *SNAKE*\n${render(st)}\n\nDirection: w (upar) a (left) s (neeche) d (right). Sakta hai bohot step sekaligus (Max 6): ${prefix}snake ddss\nReward: ${rp(4000)} per Apple.`)
    }
    const moves = parseMoves(args)
    if (!moves) return reply(`${render(st)}\n\nGerak: ${prefix}snake w/a/s/d (ijazat digabung, mis. ${prefix}snake dds)`)
    let ate = 0
    for (const m of moves) {
      const opp = { w: 's', s: 'w', a: 'd', d: 'a' }[st.dir]
      const dir = m === opp && st.body.length > 1 ? st.dir : m // nahi ijazat play karein back
      st.dir = dir
      const [dr, dc] = VEC[dir]
      const head = [st.body[0][0] + dr, st.body[0][1] + dc]
      if (head[0] < 0 || head[0] >= N || head[1] < 0 || head[1] >= N) return reply(finish(from, sender, st, 'MENABRAK WALL'))
      const grow = st.apple && head[0] === st.apple[0] && head[1] === st.apple[1]
      const tail = grow ? st.body : st.body.slice(0, -1)
      if (tail.some(([r, c]) => r === head[0] && c === head[1])) return reply(finish(from, sender, st, 'MENABRAK BODY KHUD'))
      st.body = [head, ...tail]
      if (grow) { st.score++; ate++; placeApple(st); if (!st.apple) return reply(finish(from, sender, st, 'BOARD FULL — AAP HEBAT!')) }
    }
    return reply(`${render(st)}\n\nScore: *${st.score}*${ate ? ` (+${ate} 🍎)` : ''} • Lamba ${st.body.length}`)
  }
}
