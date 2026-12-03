// cr: Abdul MD
// group/group-manage — ek file: metadata + code feature (gabungan se engine2/plugins/group/group-manage.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "closegc",
    "opengc"
  ],
  "category": "group",
  "owner": false,
  "group": true,
  "admin": true,
  "botAdmin": true,
  "desc": "Feature opengc (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/group-manage", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/group-manage.js'
  const __hmExports = {};
  const handler = async (m, { text, participants, groupMetadata, command }) => {
   const target = m.quoted ? m.quoted.sender : m.mentionedJid && m.mentionedJid[0] ? m.mentionedJid[0] : text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null;
  
   const cmd = ['add', 'kick', 'promote', 'demote'];
  
   if (cmd.includes(command) && !target) return m.reply('Reply/tag kaun jo chahte hain mein Process.');
  
   const inGc = participants.some((v) => v.jid == target || v.id === target || v.phoneNumber === target);
  
   switch (command) {
    case 'add':
     {
      if (inGc) return m.reply('User ho chuka maujood hai andar group!');
      const response = await conn.groupParticipantsUpdate(m.chat, [target], 'add');
      const jpegThumbnail = await conn.profilePictureUrl(m.chat, 'image');
  
      for (const participant of response) {
       const jid = participant.content.attrs.phone_number || participant.content.attrs.jid;
       const status = participant.status;
  
       if (status === '408') {
        m.reply(`Nahi sakta hai add kar raha hai @${jid.split('@')[0]}!\nShayad @${jid.split('@')[0]} naya bahir niklein se group ye ya dikick`);
       } else if (status === '403') {
        const inviteCode = participant.content.content[0].attrs.code;
        const inviteExp = participant.content.content[0].attrs.expiration;
        await m.reply(`Inviting @${jid.split('@')[0]} use kar raha hai invite...`);
  
        await conn.sendGroupV4Invite(m.chat, jid, inviteCode, inviteExp, groupMetadata.subject, 'Invitation join karne ke liye Group mein WhatsApp main', jpegThumbnail);
       }
      }
     }
     break;
  
    case 'kick':
     if (!inGc) return m.reply('User nahi maujood hai mein group.');
     conn.groupParticipantsUpdate(m.chat, [target], 'remove');
     m.reply(`Kamyab kick: @${target.split('@')[0]}`);
     break;
  
    case 'promote':
     if (!inGc) return m.reply('User nahi maujood hai mein group!');
     conn.groupParticipantsUpdate(m.chat, [target], 'promote');
     m.reply(`Promote: @${target.split('@')[0]}`);
     break;
  
    case 'demote':
     if (!inGc) return m.reply('User nahi maujood hai mein group!');
     conn.groupParticipantsUpdate(m.chat, [target], 'demote');
     m.reply(`Demote: @${target.split('@')[0]}`);
     break;
  
    // ✅ FIXED SECTION
    case 'opengc':
     await conn.groupSettingUpdate(m.chat, 'not_announcement');
     m.reply('Group kamyab opened (sab member sakta hai chat).');
     break;
  
    case 'closegc':
     await conn.groupSettingUpdate(m.chat, 'announcement');
     m.reply('Group kamyab closed (sirf admin jo sakta hai chat).');
     break;
  
    default:
     return m.reply('Command nahi known.');
   }
  };
  
  handler.help = ['add', 'kick', 'promote', 'demote', 'opengc', 'closegc'];
  handler.tags = ['group'];
  handler.command = /^(add|kick|promote|demote|opengc|closegc)$/i;
  handler.admin = true;
  
  handler.group = true;
  handler.botAdmin = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
