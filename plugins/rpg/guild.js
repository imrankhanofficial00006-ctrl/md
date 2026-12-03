// cr: Abdul MD
// rpg/guild — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/guild.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "guild",
  "command": [
    "clan",
    "team",
    "kelompok"
  ],
  "category": "rpg",
  "desc": "System guild/clan",
  "usage": ".guild <create/join/leave/info>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/guild", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/guild.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: "guild",
    alias: ["clan", "team", "kelompok"],
    category: "rpg",
    description: "System guild/clan",
    usage: ".guild <create/join/leave/info>",
    example: ".guild create DragonSlayers",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
  };
  
  function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
  
    const args = m.args || [];
    const action = args[0]?.toLowerCase();
    const guildName = args.slice(1).join(" ");
  
    const guilds = db.db?.data?.guilds || {};
  
    if (!action || !["create", "join", "leave", "info", "list", "members", "deposit"].includes(action)) {
      let txt = `🏰 *SERIKAT GUILD RPG* 🏰\n\n`;
      txt += `Wake up ya join karein ke serikat banayein mila *benefit* bareng temen-temen lu!\n\n`;
      txt += `*List Command:*\n`;
      txt += `🗡️ \`${m.prefix}guild create <naam>\` (Banayein Guild)\n`;
      txt += `🛡️ \`${m.prefix}guild join <naam>\` (Join karein Guild)\n`;
      txt += `🏃 \`${m.prefix}guild leave\` (Bahir niklein Guild)\n`;
      txt += `📜 \`${m.prefix}guild info\` (Check karein Stats Guild)\n`;
      txt += `👥 \`${m.prefix}guild members\` (Check karein Member)\n`;
      txt += `💰 \`${m.prefix}guild deposit <amount>\` (Donate Kas)\n`;
      txt += `🏆 \`${m.prefix}guild list\` (Top Guilds)\n\n`;
  
      if (user.rpg.guildId) {
        const myGuild = guilds[user.rpg.guildId];
        txt += `📌 Status: Joined mein *${myGuild?.name || "Unknown"}*`;
      } else {
        txt += `📌 Status: *Jomblo Guild (Nahi Ke paas hai Temen)*`;
      }
      return m.reply(txt);
    }
  
    if (action === "list") {
      const guildList = Object.values(guilds);
      if (guildList.length === 0) {
        return m.reply(`Abhi nahi maujood hai guild server par ye! Banayein use \`${m.prefix}guild create <naam>\``);
      }
  
      let txt = `🏆 *List TOP GUILD* 🏆\n\n`;
      for (const g of guildList.slice(0, 10)) {
        txt += `🏰 *${g.name}* (Lv. ${g.level || 1})\n`;
        txt += `👥 Member: ${g.members?.length || 0}/50\n`;
        txt += `💰 Kas Kasir: Rp ${(g.treasury || 0).toLocaleString()}\n`;
        txt += `──────────────\n`;
      }
      return m.reply(txt);
    }
  
    if (action === "create") {
      if (user.rpg.guildId) {
        return m.reply(`Rakus lu! Na ho chuka ke paas hai guild. Leave pehle sana agar chahte hain banayein naya!`);
      }
  
      if (!guildName || guildName.length < 3) {
        return m.reply(`Naam guild Min *3 Letter* bos!`);
      }
  
      if (guildName.length > 20) {
        return m.reply(`Naam guild kepanjangan, Max *20 Letter* sirf!`);
      }
  
      const existingGuild = Object.values(guilds).find((g) => g.name.toLowerCase() === guildName.toLowerCase());
      if (existingGuild) {
        return m.reply(`Yahh, naam *${guildName}* ho chuka dipake kelompok doosra! Talash karein naam jo zyada awesome!`);
      }
  
      const createCost = 10000;
      if ((user.koin || 0) < createCost) {
        return m.reply(`Poor bohot chahte hain toh Leader? Zaroorat hai *Rp 10.000* banayein Fee administrasi pendaftaran Guild!`);
      }
  
      user.koin -= createCost;
  
      const guildId = `guild_${Date.now()}`;
      if (!db.db.data.guilds) db.db.data.guilds = {};
  
      db.db.data.guilds[guildId] = {
        id: guildId,
        name: guildName,
        leader: m.sender,
        members: [m.sender],
        treasury: 0,
        level: 1,
        exp: 0,
        createdAt: Date.now(),
      };
  
      user.rpg.guildId = guildId;
      db.save();
  
      let txt = `🎉 *GUILD OFFICIAL STAND!* 🎉\n\n`;
      txt += `Board naam *${guildName}* ho chuka installed mein markas naya!\n\n`;
      txt += `👑 Leader: @${m.sender.split("@")[0]}\n`;
      txt += `💸 Fee Building: *-Rp ${createCost.toLocaleString()}*\n\n`;
      txt += `> _Ajak temen-temen lu banayein join karein use \`.guild join ${guildName}\`!_`;
  
      return m.reply(txt, { mentions: [m.sender] });
    }
  
    if (action === "join") {
      if (user.rpg.guildId) {
        return m.reply(`Lu ho chuka ke paas hai kelompok bro! Nahi sakta hai *double agent* yahan.`);
      }
  
      if (!guildName) {
        return m.reply(`Likhein naam guild jo chahte hain dimasukin!\nMisaal: \`${m.prefix}guild join DragonSlayers\``);
      }
  
      const targetGuild = Object.values(guilds).find((g) => g.name.toLowerCase() === guildName.toLowerCase());
      if (!targetGuild) {
        return m.reply(`Guild *${guildName}* nahi mila! Typo baar lu?`);
      }
  
      if (targetGuild.members?.length >= 50) {
        return m.reply(`Sorry bang, capacity markas guild *${targetGuild.name}* ho chuka full (50/50)!`);
      }
  
      targetGuild.members = targetGuild.members || [];
      targetGuild.members.push(m.sender);
      user.rpg.guildId = targetGuild.id;
      db.save();
  
      return m.reply(`✅ Khush aamdeed mein barak! Lu abhi Official toh member guild *${targetGuild.name}*! ⚔️`);
    }
  
    if (action === "leave") {
      if (!user.rpg.guildId) {
        return m.reply(`Lu sirf abhi nahi dakhil hon guild kahan-kahan, chahte hain leave kahan se koshish karein? 😂`);
      }
  
      const myGuild = guilds[user.rpg.guildId];
      if (!myGuild) {
        user.rpg.guildId = null;
        db.save();
        return m.reply(`Guild lu lagta hai ho chuka bubar ya mein-*delete*. Data ho chuka mein-reset.`);
      }
  
      if (myGuild.leader === m.sender && myGuild.members?.length > 1) {
        return m.reply(`Woy Leader! Period chahte hain ninggalin member gitu sirf? Transfer kepemimpinan pehle ke member doosra ya kick sab anggotanya! 😡`);
      }
  
      myGuild.members = (myGuild.members || []).filter((m) => m !== m.sender);
  
      if (myGuild.members.length === 0) {
        delete guilds[user.rpg.guildId];
      }
  
      const guildName = myGuild.name;
      user.rpg.guildId = null;
      db.save();
  
      return m.reply(`🏃 Lu cabut se markas *${guildName}* aur wapis toh ronin baghair tuan!`);
    }
  
    if (action === "info") {
      if (!user.rpg.guildId) {
        return m.reply(`Lu nahi ke paas hai guild bos! Talash karein temen sana!`);
      }
  
      const myGuild = guilds[user.rpg.guildId];
      if (!myGuild) {
        return m.reply(`Guild nahi mila!`);
      }
  
      let txt = `🏰 *BOARD INFO GUILD* 🏰\n\n`;
      txt += `👑 Naam: *${myGuild.name}*\n`;
      txt += `👤 Leader: @${myGuild.leader?.split("@")[0]}\n`;
      txt += `📊 Level: *${myGuild.level || 1}*\n`;
      txt += `👥 Member: *${myGuild.members?.length || 0}/50*\n`;
      txt += `💰 Paise Kas: *Rp ${(myGuild.treasury || 0).toLocaleString()}*\n`;
  
      return m.reply(txt, { mentions: [myGuild.leader] });
    }
  
    if (action === "members") {
      if (!user.rpg.guildId) {
        return m.reply(`Cieee nahi ke paas hai guild...`);
      }
  
      const myGuild = guilds[user.rpg.guildId];
      if (!myGuild) {
        return m.reply(`Guild nahi mila!`);
      }
  
      const memberList = (myGuild.members || [])
        .map((m, i) => {
          const isLeader = m === myGuild.leader ? " 👑" : " 🗡️";
          return `${i + 1}. @${m.split("@")[0]}${isLeader}`;
        })
        .join("\n");
  
      return m.reply(`👥 *List Member ${myGuild.name}*\n\n${memberList}`, { mentions: myGuild.members });
    }
  
    if (action === "deposit") {
      if (!user.rpg.guildId) {
        return m.reply(`Lu chahte hain Donate ke panti asuhan kahan? Lu sirf nahi ke paas hai guild!`);
      }
  
      const myGuild = guilds[user.rpg.guildId];
      if (!myGuild) {
        return m.reply(`Guild nahi mila!`);
      }
  
      const amount = parseInt(args[1]) || 0;
      if (amount < 100) {
        return m.reply(`Pelit bohot! Min Donate kas *Rp 100* lah!`);
      }
  
      if ((user.koin || 0) < amount) {
        return m.reply(`Money lu kam bro banayein Donate segitu!`);
      }
  
      user.koin -= amount;
      myGuild.treasury = (myGuild.treasury || 0) + amount;
      db.save();
  
      return m.reply(`✅ *DONATE KAS Kamyab!*\n\nLu abhi masukin *Rp ${amount.toLocaleString()}* ke brankas Guild!\nTotal Kas Abhi: *Rp ${myGuild.treasury.toLocaleString()}* 🏰💰`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
