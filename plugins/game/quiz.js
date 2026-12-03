// cr: Abdul MD
// Game Riddles ala Abdul MD: jawab ke sath typing kar rahe hain jawabannya seedha (baghair prefix)
const kit = require("../../lib/kit.js")
const sharp = require('sharp')
const Q = require("../../lib/adapter/quiz.js")
const { panel } = require("../../lib/uitext.js")
const { rp } = require("../../lib/gamesession.js")

const bad = (m) => Object.assign(new Error('arg'), { userMessage: m })
const head = (title, body, g) => panel(title, [{ head: '❓ *QUESTION*', lines: [body] }, { head: '⏱️ *INFO*', lines: [`Waqt : ${(g.ttl || 60000) / 1000} second`, `Reward : ${rp(g.prize)}`, `Jawab ke sath typing kar rahe hain jawabannya • .hint ke liye madad • .nyerah Surrender`] }])
const busy = (c) => { if (Q.games.has(c.from)) throw bad(`Abhi bhi maujood hai game walking: *${Q.games.get(c.from).title}*. Jawab ya type karein ${c.prefix}nyerah.`) }
const hintOf = (s) => String(s).replace(/[A-Za-z0-9]/g, (ch, i) => (i % 3 === 0 ? ch : '_'))

// game text simple
const text = (title, data, mapFn, prize = 3000) => async (c) => {
  busy(c)
  const r = mapFn(Q.pick(Q.load(data)))
  const g = { title, answers: Array.isArray(r.a) ? r.a : [r.a], display: r.show || (Array.isArray(r.a) ? r.a[0] : r.a), prize, question: r.q, kind: 'text' }
  await Q.start(c.sock, c.from, c.msg, g, async () => c.sock.sendMessage(c.from, { text: head(title.toUpperCase(), r.q, g) }, { quoted: c.msg }))
  return null
}
const image = (title, data, mapFn, prize = 4000) => async (c) => {
  busy(c)
  const r = mapFn(Q.pick(Q.load(data)))
  const g = { title, answers: [r.a], display: r.a, prize, question: r.q }
  await Q.start(c.sock, c.from, c.msg, g, async () => {
    const caption = head(title.toUpperCase(), r.q, g)
    try { await c.sock.sendMessage(c.from, { image: { url: r.img }, caption }, { quoted: c.msg }) } catch { await c.sock.sendMessage(c.from, { text: caption + '\n_(Image Failed loaded)_' }, { quoted: c.msg }) }
  })
  return null
}
const COLORS = [['merah', '#e53935'], ['biru', '#1e88e5'], ['hijau', '#43a047'], ['kuning', '#fdd835'], ['oranye', '#fb8c00'], ['ungu', '#8e24aa'], ['pink', '#ec407a'], ['coklat', '#6d4c41'], ['abu-abu', '#9e9e9e'], ['hitam', '#212121'], ['putih', '#fafafa'], ['tosca', '#00acc1'], ['emas', '#d4af37'], ['biru muda', '#81d4fa'], ['hijau muda', '#aed581'], ['merah muda', '#f8bbd0']]

const specs = {
  tebakgambar: { desc: 'Guess karein tasveer Boiled/Riddle visual', run: image('Guess Image', 'tebakgambar', (j) => ({ img: j.img, a: j.jawaban, q: j.deskripsi || 'Guess karein Meaning ye Image!' }), 5000) },
  tebakbenda: { desc: 'Guess karein Object se Riddle', run: text('Guess karein Object', 'tebakbenda', (j) => ({ q: j.question, a: j.answer, show: j.answer[0] })) },
  tebakbuah: { desc: 'Guess karein naam Fruit se Hint', run: text('Guess Fruit', 'tebakbuah', (j) => ({ q: j.soal, a: j.jawaban })) },
  tebaklirik: { desc: 'Lengkapi Lyrics gana jo rumpang', run: text('Guess Lyrics', 'tebaklirik', (j) => ({ q: j.soal, a: j.jawaban }), 4000) },
  susunkata: { desc: 'Susun Letter Random toh Word jo sahi', run: text('Word Scramble', 'susunkata', (j) => ({ q: `${j.soal}\nTipe: ${j.tipe}`, a: j.jawaban })) },
  siapakahaku: { desc: 'Guess karein "main kaun hoon?" se Feature-Feature', run: text('Main kaun hoon', 'siapakahaku', (j) => ({ q: j.soal, a: j.jawaban })) },
  tebakanml: { desc: 'Riddles funny ke bare mein Mobile Legends', run: text('Tebakan ML', 'tebakanml', (j) => ({ q: j.soal, a: j.jawaban }), 3500) },
  tebakkimia: { desc: 'Guess karein Symbol unsur Chemistry se namanya', run: text('Guess Chemistry', 'tebakkimia', (j) => ({ q: `Kya Symbol unsur Chemistry se *${j.unsur}*?`, a: j.lambang }), 3000) },
  tebakgame: { desc: 'Guess karein naam game se gambarnya', run: image('Guess karein Game', 'tebakgame', (j) => ({ img: j.img, a: j.jawaban, q: 'Game kya ye?' })) },
  tebaklogo: { desc: 'Guess karein Brand se logonya', run: image('Guess karein Logo', 'tebaklogo', (j) => ({ img: j.img, a: j.jawaban, q: j.deskripsi || 'Logo kya ye?' })) },
  tebaklagu: { desc: 'Guess karein unwan gana se piece audionya', run: async (c) => {
    busy(c); const j = Q.pick(Q.load('tebaklagu'))
    const g = { title: 'Guess karein Gana', answers: [j.judul], display: `${j.judul} — ${j.artis}`, prize: 5000, ttl: 90000, question: 'Dengarkan piece Song' }
    await Q.start(c.sock, c.from, c.msg, g, async () => {
      await c.sock.sendMessage(c.from, { text: head('GUESS SONG', `Artist: *${j.artis}*\nGuess karein unwan lagunya se audio neeche diye gaye!`, g) }, { quoted: c.msg })
      try { await c.sock.sendMessage(c.from, { audio: { url: j.lagu }, mimetype: 'audio/mpeg', ptt: false }, { quoted: c.msg }) } catch { await c.sock.sendMessage(c.from, { text: '⚠️ Audio nakaam loaded.' }) }
    }); return null
  } },
  tebakwarna: { desc: 'Guess karein naam Color se Box Color', run: async (c) => {
    busy(c); const [name, hex] = Q.pick(COLORS)
    const img = await sharp({ create: { width: 640, height: 360, channels: 3, background: hex } }).png().toBuffer()
    const g = { title: 'Guess karein Color', answers: [name], display: name, prize: 2500, question: 'Color kya ye?' }
    await Q.start(c.sock, c.from, c.msg, g, async () => c.sock.sendMessage(c.from, { image: img, caption: head('GUESS KAREIN COLOR', 'Color kya ye? (Language Indonesia)', g) }, { quoted: c.msg })); return null
  } },
  family100: { desc: 'Family 100: Guess karein sab jawab survei (ek per ek)', run: async (c) => {
    busy(c); const j = Q.pick(Q.load('family100'))
    const g = { title: 'Family 100', question: j.soal, answers: j.jawaban, display: j.jawaban.join(', '), prize: 10000, ttl: 180000, family: { all: j.jawaban, found: new Set() } }
    await Q.start(c.sock, c.from, c.msg, g, async () => c.sock.sendMessage(c.from, { text: head('FAMILY 100', `${j.soal}\n\nMaujood hai *${j.jawaban.length}* jawab. Guess karein ek per ek!`, g) }, { quoted: c.msg })); return null
  } },
  nyerah: { desc: 'Surrender se game Riddles jo ho raha walking', run: async (c) => {
    const g = Q.stop(c.from); if (!g) throw bad('Maujood nahi hai game jo chal raha hai.')
    return `🏳️ Aap Surrender!\n\n🎮 ${g.title}\n✅ Jawab: *${g.display}*`
  } },
  hint: { desc: 'Hint ke liye game Riddles jo ho raha walking', run: async (c) => {
    const g = Q.games.get(c.from); if (!g) throw bad('Maujood nahi hai game jo chal raha hai.')
    if (g.family) { const left = g.family.all.filter((_, i) => !g.family.found.has(i)); return `💡 Abhi bhi ${left.length} jawab. Ghalat satunya diawali *${left[0][0].toUpperCase()}* (${left[0].length} huruf).` }
    return `💡 Hint: ${hintOf(g.display)}`
  } }
}
module.exports = kit.multi({ name: 'haimiya-quiz', category: 'game', emoji: '🧠', desc: 'Guess karein tasveer/Lyrics/gana/logo/Color, Word Scramble, Family 100, wagera', specs, alias: { skip: 'Surrender', surrender: 'Surrender' } })
