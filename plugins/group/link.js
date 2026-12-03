// cr: Abdul MD
// group/link — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "grouplink"
  ],
  "category": "group",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature grouplink",
  "usage": ".grouplink"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/group/link", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/link.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  let handler = async (m, { conn, groupMetadata }) => {
      try {
          const invite = await conn.groupInviteCode(m.chat);
          const link = `https://chat.whatsapp.com/${invite}`;
          const groupName = groupMetadata?.subject || 'Unknown Group';
          const info = `🔗 *LINK Group WHATSAPP*\n\n` +
                       `📛 *Naam Group:* ${groupName}\n` +
                       `🔑 *Group ID:* \`\`\`${m.chat}\`\`\`\n` +
                       `🌐 *Link Invitation:*\n${link}`;
  
          try {
              await conn.sendButton(m.chat, {
                  text: info,
                  title: "Group Link",
                  footer: "Istemal karein Button neeche ke liye copy kar raha hai link group",
                  buttons: [
                      {
                          name: "cta_copy",
                          buttonParamsJson: JSON.stringify({
                              display_text: "📋 Copy karein Group Link",
                              copy_code: link,
                          }),
                      },
                  ],
                  hasMediaAttachment: false,
              }, { quoted: m });
          } catch {
              await m.reply(info);
          }
      } catch (e) {
          conn.logger?.error(e);
          m.reply(typeof e === 'string' ? e : (e.message || String(e)));
      }
  };
  
  handler.help = ["grouplink", "linkgc"];
  handler.tags = ["group"];
  handler.command = /^(grouplink|link|linkgc)$/i;
  handler.group = true;
  handler.botAdmin = true;
  
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
