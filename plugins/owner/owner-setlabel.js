// cr: Abdul MD
// owner/owner-setlabel — ek file: metadata + code feature (gabungan se engine2/plugins/owner/owner-setlabel.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "label",
    "setlabel"
  ],
  "category": "owner",
  "owner": true,
  "group": true,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature setlabel (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/owner-setlabel", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/owner-setlabel.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  // setlabel / tag naam Group mein
  const util = __hmDef(require("util"));
  
  let handler = async (m, { conn, text, command, usedPrefix }) => {
    if (!m.isGroup) return m.reply("❌ Sirf sakta hai istemal hota hai Group mein.")
  
    let labelText = (text || "").trim()
  
    if (!labelText && m.quoted) {
      const q = m.quoted
      labelText =
        q.text ||
        q.body ||
        q.msg?.text ||
        q.msg?.caption ||
        q.msg?.conversation ||
        q.message?.extendedTextMessage?.text ||
        q.message?.conversation ||
        ""
      labelText = (labelText || "").trim()
    }
  
    if (!labelText) {
      return m.reply(
        "🏷 *Set Label Name Group mein*\n\n" +
        `• ${usedPrefix + command} Shakhs handsome\n` +
        `• Ya reply ke text phir type karein: *${usedPrefix + command}*`
      )
    }
  
    labelText = labelText.slice(0, 30)
  
    let botJid = conn.user?.id || conn.decodeJid(conn.user?.id)
  
    await groupLabel(conn, m.chat, botJid, labelText)
  
    m.reply(`✅ Label BOT Group mein ye kamyab tabdeel kiya gaya ban gaya:\n*${labelText}*`)
  }
  
  handler.help = ['setlabel', 'label']
  handler.tags = ['owner']
  handler.command = /^setlabel|label$/i
  handler.group = true
  handler.owner = true
  
  const __hmDefault = handler
  
  async function groupLabel(sock, targetGroupJid, targetJid, text) {
    try {
      const label = String(text || "").slice(0, 30)
      if (!label) return
  
      await sock.relayMessage(
        targetGroupJid,
        {
          protocolMessage: {
            type: 30,
            key: { participant: targetJid },
            memberLabel: { label }
          }
        },
        {
          additionalNodes: [
            {
              tag: "meta",
              attrs: {
                tag_reason: "user_update",
                appdata: "member_tag"
              },
              content: undefined
            }
          ]
        }
      )
    } catch (e) {
      console.error("GROUP LABEL ERROR:", e)
    }
  }
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
