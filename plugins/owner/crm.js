// cr: Abdul MD
module.exports = {
  name: 'crm',
  command: ['crm'],
  category: 'owner',
  owner: true,
  desc: 'Banayein file CRM relay se paigham reply',
  run: async ({ sock, msg, args, prefix, reply, isOwner }) => {
    const m = msg
    const conn = sock
    const from = msg.key.remoteJid
    const usedPrefix = prefix
    const command = 'crm'

    // =========================
    // Check karein Owner (status owner se handler bot; flag owner: true bhi ho chuka memblokir non-owner)
    // =========================
    if (!isOwner) {
      return reply('Feature ye sirf Bot Owner.')
    }

    // =========================
    // Check karein REPLY
    // =========================
    const quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage
      ? { message: m.message.extendedTextMessage.contextInfo.quotedMessage, key: { id: m.message.extendedTextMessage.contextInfo.stanzaId, remoteJid: from, participant: m.message.extendedTextMessage.contextInfo.participant } }
      : null

    // agar lu istemal karein lib jo ho chuka maujood hai m.quoted
    const q = msg.quoted || quoted
    if (!q) {
      return reply(`Paigham ko reply karein target pehle, phir bhejein *${usedPrefix}${command}* ya kak~ 🌸`)
    }

    // =========================
    // Check karein VIEW ONCE
    // =========================
    function crmHasViewOnce(obj, visited = new WeakSet()) {
      if (!obj || typeof obj !== 'object') return false
      if (visited.has(obj)) return false
      visited.add(obj)
      if (obj.viewOnceMessage || obj.viewOnceMessageV2 || obj.viewOnceMessageV2Extension) {
        return true
      }
      for (const value of Object.values(obj)) {
        if (crmHasViewOnce(value, visited)) return true
      }
      return false
    }

    if (crmHasViewOnce(q)) {
      return reply('❌ Paigham view-once nahi sakta hai save hota hai.')
    }

    // =========================
    // Banayein CRM
    // =========================
    try {
      const crmPayload = JSON.parse(JSON.stringify(q))

      const crmData = {
        type: 'bot-crm-relay',
        version: 1,
        createdAt: new Date().toISOString(),
        creator: global.botname || 'Abdul MD',
        payload: crmPayload
      }

      const crmCode = `module.exports = ${JSON.stringify(crmData, null, 2)};\n`

      // =========================
      // Bhejein FILE
      // =========================
      await sock.sendMessage(from, {
        document: Buffer.from(crmCode),
        mimetype: 'application/javascript',
        fileName: 'relay.js',
        caption: `✅ *CRM kamyab banaya gaya*\n\nReply file ye phir bhejein:\n*${usedPrefix}runcrm*`
      }, { quoted: m })

      // =========================
      // REACTION
      // =========================
      await sock.sendMessage(from, {
        react: {
          text: '✅',
          key: m.key
        }
      })
    } catch (e) {
      console.error('CRM ERROR:', e)
      try {
        if (typeof global.sendAdminLog === 'function') {
          await global.sendAdminLog(conn, 'crm', m.sender?.split('@')[0] || m.sender, e)
        }
      } catch {}
      return reply('❌ Failed! Create nahi ho saka CRM.\n\n' + (e?.message || String(e)))
    }
  }
}
