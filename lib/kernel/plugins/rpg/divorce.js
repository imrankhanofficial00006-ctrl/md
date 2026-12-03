// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';

const pluginConfig = {
  name: 'divorce',
  alias: [],
  category: "rpg",
  description: "Bercerai se Partner",
  usage: ".divorce",
  example: ".divorce",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 60,
  energi: 0,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const db = getDatabase();
  const user = db.getUser(m.sender);

  if (!user.rpg) user.rpg = {};

  if (!user.rpg.spouse) {
    return m.reply(`Halu level ooncha... Marriage sirf abhi nahi Period ho chuka chahte hain Divorce? 😂💔\nSearch karein Partner pehle gih use \`.marry @user\``);
  }

  const spouseJid = user.rpg.spouse;
  const partner = db.getUser(spouseJid);

  const divorceCost = 25000;
  if ((user.koin || 0) < divorceCost) {
    return m.reply(`Aduh, Fee Lawyer banayein Divorce Expensive bos! 😭\nZaroorat hai *Rp 25.000* banayein Signature Letter Divorce, Money lu sirf *Rp ${(user.koin || 0).toLocaleString("id-ID")}*.\nTahan pehle sirf berantemnya!`);
  }

  user.koin -= divorceCost;
  user.rpg.spouse = null;
  user.rpg.marriedAt = null;

  if (partner && partner.rpg) {
    partner.rpg.spouse = null;
    partner.rpg.marriedAt = null;
  }

  db.save();

  await m.react("💔");

  let txt = `⛈️ *SIDANG PERCERAIAN Khatam* ⛈️\n\n`;
  txt += `Hammer ho chuka diketuk. Ke sath bhaari Heart, connection darmiyan:\n`;
  txt += `💔 @${m.sender.split("@")[0]}\n`;
  txt += `         -- PUTUS Ke sath --\n`;
  txt += `💔 @${spouseJid.split("@")[0]}\n\n`;
  txt += `😭 *OFFICIAL ENDED! ABHI AAP SAB Wapis JOMBLO!* 😭\n\n`;
  txt += `💸 Fee Lawyer/Sidang: *Rp -${divorceCost.toLocaleString("id-ID")}*\n\n`;
  txt += `> _"Ho chuka ho chuka... nangisnya mein pojokan sirf. Life zaroori hai go on..." - Judge Bot_ 🥀🚬`;

  await m.reply(txt, { mentions: [m.sender, spouseJid] });
}

export default rpgPlugin(pluginConfig, handler);
