// cr: Abdul MD
// tools/preset — ek file: metadata + code feature (gabungan se engine7/plugins/tools/preset.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "preset",
  "command": [
    "preset",
    "prst"
  ],
  "category": "tools",
  "desc": "Generate Text preset auto copy 😈",
  "usage": ".preset linkVT|link916|link11|linkXML",
  "owner": false,
  "group": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/preset", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/preset.js'
  const __hmExports = {};
  async function loadImageBuffer(url) {
      const response = await fetch(url, {
          headers: { 'User-Agent': 'Mozilla/5.0' },
          signal: AbortSignal.timeout(15000)
      });
      if (!response.ok) throw new Error(`Nakaam loading tasveer (${response.status})`);
      return Buffer.from(await response.arrayBuffer());
  }
  
  const pluginConfig = {
      name: 'preset',
      alias: ['prst'],
      category: 'tools',
      description: 'Generate text preset auto copy 😈',
      usage: '.preset linkVT|link916|link11|linkXML',
      example: '.preset https://vt|https://916|https://11|https://xml',
      cooldown: 3,
      isEnabled: true
  }
  
  function buildText(vt, l916, l11, xml) {
      return `⌜ 𝐏𝐑𝐄𝐒𝐄𝐓 𝐅𝐑𝐄𝐄 ⌟
 
 ⌁ TikTok (Preview pehle pehle istemal karein 😈) 
 → ${vt}
  
  ─────
  
  ▣ 9:16 〔 5MB 〕  
  → ${l916 || "-"}
  
  ▢ 1:1  
  → ${l11 || "-"}
  
  ⌬ XML + ALL SIZE  
  → ${xml || "-"}
  
  ─────
  
  ⟡ Group  
  → https://chat.whatsapp.com/FMD3px1d5iQ9cxY18SEkZs
  
  ─────
  
  #prsthaimiya  
  #haimiyawangyy 
 
 ⌘ talash : gm_zero_12
 
 ⌜ NOPE ⌟
 PRESET Nahi RAKHTA HAI CC Aur CG 
 CC TANGGUNG JAWAB USER 
 FORBIDDEN REUPLOAD Baghair CR 
 MANDATORY CR Waqt Istemal hota hai`
  }
  
  async function handler(m, { sock }) {
  
      const input = m.text?.trim()
      if (!input) return m.reply('Format:\n.preset linkVT|link916|link11|linkXML')
  
      const [vt, l916, l11, xml] = input.split('|')
  
      if (!vt || !l916) {
          return m.reply('Min fill karein link VT & 9:16 🗿')
      }
  
      const imgUrl = 'https://files.catbox.moe/s1fkp1.png'
      const finalText = buildText(vt, l916, l11, xml)
  
      // 💗 Load ho raha hai Paigham
      await sock.sendMessage(m.chat, {
          image: await loadImageBuffer(imgUrl),
          caption: `💗 *Abdul MD dobara nyusun preset aap...* 😈
  
  Intezar karein bentar ya darling~`
      }, { quoted: m })
  
      await new Promise(res => setTimeout(res, 2000))
  
      // 🔥 CTA COPY BUTTON
      const buttons = [
          {
              name: 'cta_copy',
              buttonParamsJson: JSON.stringify({
                  display_text: '📋 Copy Tamam Text',
                  copy_code: finalText
              })
          }
      ]
  
      // 🚀 FINAL Paigham
      await sock.sendMessage(m.chat, {
          image: await loadImageBuffer(imgUrl),
          caption: finalText,
          footer: 'Abdul MD 💗',
          interactiveButtons: buttons
      }, { quoted: m })
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
