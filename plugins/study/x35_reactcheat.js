// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "reactcheat",
  command: ["reactcheat"],
  category: "study",
  emoji: "⚛️",
  desc: "React Hooks Cheat Sheet",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("⚛️ *REACT HOOKS CHEAT SHEET*", ["useState(init) | useEffect(fn, [deps])", "useMemo, useCallback, useRef, useContext", "Keep state minimal, lift state up, key props in lists"], '📚 Abdul MD Study & Code'))
  }
}
