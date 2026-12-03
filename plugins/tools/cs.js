// cr: Abdul MD
module.exports = {
  name: 'cs',
  command: ['cs','channelsend','cstatus'],
  category: 'tools',
  desc: 'Bhejein status ke channel',
  owner: true,
  run: async ({ sock, msg, from, args, text, reply }) => {
    if (!text) return reply("Method: .cs tes | ya .cs <teks> | <link channel>\nExample: .cs Salam guys https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d");
    
    let parts = text.split('|');
    let pesan = parts[0].trim();
    let channelUrl = parts[1] ? parts[1].trim() : (args[args.length-1]?.includes('whatsapp.com/channel') ? args[args.length-1] : null);
    
    if (!channelUrl) {
      // koshish karein lein se args aakhri agar nahi use |
      if (args.length > 1 && args[args.length-1].includes('whatsapp.com')) {
        channelUrl = args[args.length-1];
        pesan = args.slice(0,-1).join(' ');
      } else {
        return reply("Link channel kahan? Misaal: .cs Salam | https://whatsapp.com/channel/...");
      }
    }
    
    try {
      if (!sock.newsletterCreateTextPost) {
        return reply("❌ Function newsletterCreateTextPost nahi maujood hai. Update:\nnpm i @whiskeysockets/baileys@latest\n\nBaileys lu Version purana.");
      }
      
      const invite = channelUrl.split('/')[4] || channelUrl.split('/').pop();
      const meta = await sock.newsletterMetadata("invite", invite);
      if (!meta) return reply("❌ Channel nahi mila");
      
      const jid = meta.id;
      // Bhejein text ke channel
      await sock.newsletterCreateTextPost(jid, pesan);
      return reply(`✅ Kamyab bhejein status ke channel: ${meta.name}\n\nPesan: ${pesan}`);
      
    } catch (e) {
      console.error(e);
      return reply(`❌ Nakaam Bhejein STATUS:\n${e.message}\n\nPossibility:\n1. Bot abhi nahi toh admin channel\n2. Baileys abhi nahi update\nFix: npm i @whiskeysockets/baileys@latest`);
    }
  }
};
