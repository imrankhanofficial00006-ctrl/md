// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, text, usedPrefix, command }) => {
  let user = global.kdb.data.users[m.sender];
  if (user.money == null) user.money = 0;

  if (!user.cafe) {
    user.cafe = {
      name: "Kafe Lezat",
      level: 1,
      capacity: 10,
      stock: 50,
      maxStock: 50,
      customers: 0,
      revenue: 0,
      popularity: 5,
      upgradeCost: 1000000,
      menu: [{ item: "Black Coffee", price: 30000 }],
      facilities: ["Meja Kayu"],
      openHours: { start: 8, end: 22 },
      rating: 4.2,
    };
  }

  const cafeStatus = () => `
☕ *Status Kafe - ${user.cafe.name}*
📈 Level: ${user.cafe.level}
👥 Capacity: ${user.cafe.capacity}
📦 Stock: ${user.cafe.stock}/${user.cafe.maxStock}
Popularitas: ${user.cafe.popularity}%
⭐ Rating: ${user.cafe.rating}/5
💰 Pendapatan: Rp${user.cafe.revenue.toLocaleString()}
💵 Paise Aap: Rp${user.money.toLocaleString()}

*Command Kafe*
• ${usedPrefix}cafemenu
• ${usedPrefix}cafeupgrade
• ${usedPrefix}cafeopen
• ${usedPrefix}cafestock <jumlah>
• ${usedPrefix}cafeadd <naam> <qeemat>
• ${usedPrefix}caferename <naam>
• ${usedPrefix}cafelist
`;

  const serveCustomers = () => {
    if (user.cafe.stock < user.cafe.capacity)
      return m.reply(`Stock nahi sirf. Khareedein pehle ke sath *${usedPrefix}cafestock*`);

    let maxCustomers = Math.min(
      user.cafe.capacity,
      Math.floor(user.cafe.popularity / 10) + Math.floor(Math.random() * 5)
    );

    let totalIncome = 0;
    for (let i = 0; i < maxCustomers; i++) {
      let menuItem = user.cafe.menu[Math.floor(Math.random() * user.cafe.menu.length)];
      totalIncome += Math.floor(menuItem.price * ((user.cafe.rating / 5) + Math.random() * 0.2));
    }

    user.cafe.stock -= maxCustomers;
    user.cafe.revenue += totalIncome;
    user.money += totalIncome;
    user.cafe.popularity += Math.floor(Math.random() * 3);

    m.reply(`🍽️ Melayani ${maxCustomers} Customer\n💰 Rp${totalIncome.toLocaleString()}`);
  };

  const upgradeCafe = () => {
    if (user.money < user.cafe.upgradeCost)
      return m.reply(`Paise kaafi nahi hain! Zaroorat hai Rp${user.cafe.upgradeCost.toLocaleString()}`);

    user.money -= user.cafe.upgradeCost;
    user.cafe.level++;
    user.cafe.capacity += 10;
    user.cafe.maxStock *= 2;
    user.cafe.stock *= 2;
    user.cafe.popularity += 5;
    user.cafe.upgradeCost = Math.floor(user.cafe.upgradeCost * 1.8);

    m.reply(`☕ Kafe up level par ${user.cafe.level}`);
  };

  const buyStock = (amount) => {
    const maxBuy = user.cafe.maxStock - user.cafe.stock;
    if (amount > maxBuy) amount = maxBuy;

    const cost = amount * 15000;
    if (user.money < cost) return m.reply(`Paise kaafi nahi hain`);

    user.money -= cost;
    user.cafe.stock += amount;

    m.reply(`📦 Khareedein ${amount} Stock`);
  };

  const addMenu = (text) => {
    let args = text.trim().split(/\s+/);
    let price = parseInt(args.pop());
    let item = args.join(" ");

    if (!item || isNaN(price))
      return m.reply(`Format: ${usedPrefix}cafeadd <naam> <qeemat>`);

    user.cafe.menu.push({ item, price });
    m.reply(`Menu shamil kiya gaya: ${item}`);
  };

  const showMenu = () => {
    let list = user.cafe.menu
      .map((v, i) => `${i + 1}. ${v.item} (Rp${v.price})`)
      .join("\n");
    m.reply(`☕ *List Menu*\n${list}`);
  };

  switch (command) {
    case 'cafemenu':
      m.reply(cafeStatus());
      break;
    case 'cafeopen':
      serveCustomers();
      break;
    case 'cafeupgrade':
      upgradeCafe();
      break;
    case 'cafestock':
      buyStock(parseInt(text));
      break;
    case 'cafeadd':
      addMenu(text);
      break;
    case 'caferename':
      user.cafe.name = text.trim();
      m.reply('Naam kafe change kiya ja sakta hai');
      break;
    case 'cafelist':
      showMenu();
      break;
  }
};

handler.help = ['cafe cafemenu', 'cafe cafeopen', 'cafe cafeupgrade', 'cafe cafestock', 'cafe cafeadd', 'cafe caferename', 'cafe cafelist']
handler.tags = ['rpg']
handler.command = ['cafe', 'cafemenu', 'cafeopen', 'cafeupgrade', 'cafestock', 'cafeadd', 'caferename', 'cafelist']
handler.as = 'cafemenu'
handler.register = true;
handler.limit = true;

export default adapt(handler, { category: 'rpg' })
