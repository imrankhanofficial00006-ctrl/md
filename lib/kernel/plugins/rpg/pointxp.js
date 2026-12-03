// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, args }) => {
  let user = global.kdb.data.users[m.sender];
  if (!user) throw "Data User nahi mila. Make sure karein Aap Registered!";

  // Check karein argumen
  if (!args[0]) return m.reply("Use karein format: `.expoint [type]|[Amount]`\nExample: `.expoint kahan|1`");
  const [type, jumlahStr] = args[0].split('|');
  if (!type || !jumlahStr) return m.reply("Format ghalat hai. Istemal karein format `.expoint [type]|[Amount]`.");

  let jumlah = parseInt(jumlahStr);
  if (isNaN(jumlah) || jumlah <= 0) return m.reply("Amount zaroori hai berupa number positif.");

  // List Type Points jo sakta hai bought
  const validTypes = ['mana', 'health', 'stamina'];
  if (!validTypes.includes(type)) return m.reply(`Type ghalat hai. Chunein ghalat ek: ${validTypes.join(', ')}`);

  // Qeemat per Points (tabdeel karein ke mutabiq Needs)
  const pricePerPoint = 100; // Qeemat per Points
  const totalCost = jumlah * pricePerPoint;

  // Check karein kya user rakhta hai sirf paise
  if (user.money < totalCost) {
    return m.reply(`Paise aap nahi sirf! Aap zaroorat hai Rp ${new Intl.NumberFormat('id-ID').format(totalCost)} ke liye buying ${jumlah} ${type}.`);
  }

  // Process Purchase
  user.money -= totalCost;
  user[type] = (user[type] || 0) + jumlah;

  // Reply kamyab
  m.reply(`Purchase kamyab! Aap buying ${jumlah} ${type} seharga Rp ${new Intl.NumberFormat('id-ID').format(totalCost)}.\nBalance Remaining: Rp ${new Intl.NumberFormat('id-ID').format(user.money)}.`);
};

handler.help = ['pointxp']
handler.tags = ['rpg']
handler.command = ['pointxp']

export default adapt(handler, { category: 'rpg' })
