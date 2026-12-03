// cr: Abdul MD
// premium/am-prem2 — ek file: metadata + code feature (gabungan se engine2/plugins/premium/am-prem2.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "alightmotionprem",
    "amprem2",
    "ampremverify2",
    "ampverify"
  ],
  "category": "premium",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature amprem2 (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/premium").split('\\').join('/')
module.exports = __hm.plugin("premium/am-prem2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/am-prem2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /* 
   * Name   : Alight Motion Prem V2 
   * Type   : ESM 
   * Url    : https://am.neonode.my.id 
   */ 
  
  const axios = __hmDef(require("axios"));
  
  const API_URL = 'https://am.neonode.my.id/api';
  
  // Session temporary ke liye save kar raha hai email user
  const sessions = new Map();
  
  /**
 * Function send karne ke liye magic link
 */
  async function sendLink(email) {
    try {
      const { data } = await axios.post(
        `${API_URL}/send-link`,
        { email },
        {
          headers: { 'content-type': 'application/json' },
          timeout: 30000
        }
      );
      return data;
    } catch (error) {
      return error.response?.data || { success: false, message: error.message };
    }
  }
  
  /**
 * Function ke liye memverifikasi magic link
 */
  async function verifyLink(email, magicLink) {
    try {
      const { data } = await axios.post(
        `${API_URL}/verify-link`,
        { email, magicLink },
        {
          headers: { 'content-type': 'application/json' },
          timeout: 30000
        }
      );
      return data;
    } catch (error) {
      return error.response?.data || { success: false, message: error.message };
    }
  }
  
  /**
 * Function ke liye memvalidasi format email
 */
  function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
  
  // Add karein isOwner mein parameter
  let handler = async (m, { conn, text, usedPrefix, command, isOwner }) => {
    // --- Izafi LOGIKA BYPASS PREMIUM ---
    let chat = global.db.data.chats[m.chat] || {};
    let user = global.db.data.users[m.sender] || {};
    let isPremium = user.premium;
    let amMode = chat.am_mode;
  
    // Agar AM Mode Dead Aur user nahi hai premium Aur nahi hai owner, reject karein aksesnya
    if (!amMode && !isPremium && !isOwner) {
        return m.reply(`❌ *Access Rejected!*\n\nFeature ye sirf user *Premium*. \nMintalah Bot Owner ke liye enabling *AM Mode* (Type karein: *${usedPrefix}ammode on*) agar feature ye Free istemal hota hai Group mein ye!`);
    }
    // ----------------------------------------
  
    text = text?.trim();
  
    /* ============================================================
       VERIFY MAGIC LINK
    ============================================================ */
    if (command === 'ampremverify2' || command === 'ampverify') {
      if (!text) {
        return m.reply(
          `❌ *Magic link abhi nahi given*\n\n` +
          `Contoh:\n` +
          `${usedPrefix}${command} https://am.neonode.my.id/...`
        );
      }
  
      const session = sessions.get(m.sender);
      if (!session) {
        return m.reply(
          `❌ *Session nahi mila*\n\n` +
          `Meherbani kar ke shuru karein repeat ke sath:\n` +
          `${usedPrefix}amprem2 email@gmail.com`
        );
      }
  
      await m.reply('⏳ Memverifikasi magic link...');
      
      const result = await verifyLink(session.email, text);
      
      if (!result?.success) {
        return m.reply(
          `❌ *Verifikasi nakaam*\n\n` +
          `${result?.message || 'Magic Link valid nahi hai ya ho chuka Expired.'}`
        );
      }
  
      // Delete karein Session baad kamyab
      sessions.delete(m.sender);
      
      // ======== FORMAT Nateeja Kamyab ========
      let resMsg = `✅ *Kamyab diverifikasi!*\n`;
      resMsg += `📝 ${result.message || 'verifikasi Success, premium Active.'}\n\n`;
      
      if (result.data) {
        const d = result.data;
        
        resMsg += `👤 *INFO ACCOUNT*\n`;
        resMsg += `• *Email:* ${d.email || '-'}\n`;
        resMsg += `• *UID:* ${d.uid || '-'}\n`;
        resMsg += `• *Status:* ${d.status || '-'}\n\n`;
        
        resMsg += `💎 *INFO PREMIUM*\n`;
        resMsg += `• *Plan:* ${d.planName || '-'}\n`;
        resMsg += `• *Type:* ${d.subscriptionType || '-'}\n`;
        resMsg += `• *Membership:* ${d.membershipStatus || '-'}\n`;
        resMsg += `• *Order ID:* ${d.orderId || '-'}\n`;
        resMsg += `• *Valid hai tak:* ${d.validUntil || '-'}`;
      }
  
      // Bhejein paigham Info Account & Premium baghair ID Token
      return m.reply(resMsg);
    }
  
    /* ============================================================
       SEND MAGIC LINK
    ============================================================ */
    if (!text) {
      return m.reply(
        `✨ *Alight Motion Premium V2*\n\n` +
        `Daalein email aap.\n\n` +
        `Contoh:\n` +
        `${usedPrefix}${command} email@gmail.com\n\n` +
        `Baad magic link received, istemal karein:\n` +
        `${usedPrefix}ampverify <magic-link>`
      );
    }
  
    const email = text.split(/\s+/)[0].trim();
    
    if (!validEmail(email)) {
      return m.reply(
        `❌ *Email ghalat hai*\n\n` +
        `Contoh:\n` +
        `${usedPrefix}${command} email@gmail.com`
      );
    }
  
    await m.reply(
      `⏳ *Bhej raha magic link...*\n\n` +
      `📧 Email: ${email}`
    );
  
    const result = await sendLink(email);
    
    if (!result?.success) {
      return m.reply(
        `❌ *Bhejne mein nakami hui magic link*\n\n` +
        `${result?.message || 'Error aa gaya hai par server.'}`
      );
    }
  
    // Save karein email ke mein Memory/session temporary
    sessions.set(m.sender, { email, createdAt: Date.now() });
    
    return m.reply(
      `✅ *Magic link kamyab bheja gaya!*\n\n` +
      `📧 Email: ${email}\n\n` +
      `📩 Meherbani kar ke check karein inbox ya folder spam.\n` +
      `🔗 Copy karein magic link jo bheja gaya.\n\n` +
      `Phir bhejein:\n` +
      `${usedPrefix}ampverify <magic-link>\n\n` +
      `⚠️ Mat share karein magic link ko shakhs doosra.`
    );
  };
  
  handler.help = ['amprem2 <email>', 'ampremverify2 <magic-link>'];
  handler.tags = ['premium'];
  handler.command = ['amprem2', 'alightmotionprem', 'ampremverify2', 'ampverify'];
  // handler.premium = true // Delete kiya gaya/dicomment agar blok bypass custom upar sakta hai dieksekusi
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
