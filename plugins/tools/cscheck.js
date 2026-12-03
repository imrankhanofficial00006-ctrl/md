// cr: Abdul MD
module.exports = {
  name: 'cscheck',
  command: ['cscheck','ccheck','channelcheck'],
  category: 'tools',
  desc: 'Check karein kya bot sakta hai posting mein channel',
  run: async ({ sock, from, args, reply }) => {
    let url = args[0] || "";
    if (!url) return reply("Method: .cscheck https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d");
    
    try {
      // Abdul MD purana nahi maujood hai newsletterCanPostStatus, hum check karein manual
      const id = url.split('/')[4] || url.split('/').pop();
      if (!sock.newsletterMetadata) {
        return reply("❌ Baileys lu abhi nahi support channel.\nJalanin: npm i @whiskeysockets/baileys@latest");
      }
      
      const meta = await sock.newsletterMetadata("invite", id).catch(() => null) || 
                   await sock.newsletterMetadata("jid", id+"@newsletter").catch(() => null);
      
      if (!meta) return reply("❌ Channel nahi mila / invite ghalat");
      
      let canPost = meta.role === "ADMIN" || meta.role === "OWNER" || meta.viewer_metadata?.role === "ADMIN";
      
      return reply(`✅ *CSCHECK*

ID: ${meta.id}
Name: ${meta.name}
Followers: ${meta.subscribers}
Role lu: ${meta.role || meta.viewer_metadata?.role || "GUEST"}
Sakta hai posting: ${canPost ? "✅ SAKTA" : "❌ NAHI KAR SAKTE (jadiin bot admin channel pehle)"}`);
    } catch (e) {
      return reply(`❌ Error: ${e.message}\n\nFix: update baileys -> npm i @whiskeysockets/baileys@latest`);
    }
  }
};
