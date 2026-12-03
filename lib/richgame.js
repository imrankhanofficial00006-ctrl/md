// cr: Abdul MD
// Helper saath game berbasis Button (rich paigham)
const { sendRich, richOrText } = require('./interactive')
const { rp, parseAmount } = require('./game')

// Bhejein Card game. Agar paigham interaktif nakaam / richMode turned OFF, fall ke text + list command pengganti.
function sendGame(ctx, { body, buttons = [], mentions = [], media }) {
  const { sock, msg, from, config } = ctx
  const hints = buttons
    .map((b) => {
      try {
        const p = JSON.parse(b.buttonParamsJson)
        return b.name === 'quick_reply' ? `• ${p.display_text} → ${p.id}` : null
      } catch {
        return null
      }
    })
    .filter(Boolean)
  const fallback = hints.length ? `${body}\n\n${hints.join('\n')}` : body

  return richOrText(
    sock,
    from,
    msg,
    config,
    () => sendRich(sock, from, { media, body, footer: config.footer, buttons, mentions, quoted: msg }),
    fallback
  ).catch((err) => console.log('[RICHGAME] nakaam bhejein:', err.message))
}

// Validasi Bet: { bet } ya { error }
function parseBet(raw, user, { min = 100, optional = false } = {}) {
  if (raw === undefined || raw === '') {
    return optional ? { bet: 0 } : { error: `Daalein Amount Bet (Min ${rp(min)}).` }
  }
  const bet = parseAmount(raw, user.money)
  if (!bet || bet < min) return { error: `Bet Min ${rp(min)}.` }
  if (bet > user.money) return { error: `Paise aap nahi sirf. Paise: ${rp(user.money)}` }
  return { bet }
}

// Storage Session ke sath Period valid hai (mein Memory)
function createSessions(ttlMs) {
  const map = new Map()
  return {
    get(key) {
      const s = map.get(key)
      if (s && Date.now() - s.at > ttlMs) {
        map.delete(key)
        return null
      }
      return s || null
    },
    set(key, value) {
      const s = { ...value, at: Date.now() }
      map.set(key, s)
      return s
    },
    touch(key) {
      const s = map.get(key)
      if (s) s.at = Date.now()
    },
    del: (key) => map.delete(key)
  }
}

module.exports = { sendGame, parseBet, createSessions }
