// cr: Abdul MD
// ───────── gens-potion ─────────
// Dipecah se plugins/game/genshin.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensPotion = rpgCmd(["gens-potion"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Module *genshin-db* abhi nahi Installed. Run karein: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} squirrel fish*\nPlease dein naam Potion ya Food.`)
              try {
                let result = await genshindb.foods(text);
                if (result) {
                  let response = `*Potion ya Food Mila: ${result.name}*\n\n`;
                  response += `_${result.description || "Description available nahi hai"}_\n\n`;
                  response += `*Rarity:* ${result.rarity || "Data available nahi hai"}\n`;
                  response += `*Efek:* ${result.effect || "Data available nahi hai"}`;
                  reply(response);
                } else {
                  reply(`Potion ya Food '${text}' nahi mila.`);
                }
              } catch (error) {
                console.error(error);
                try {
                  let availableFoods = await genshindb.foods("names", {
                    matchCategories: true
                  });
                  reply(`*List ${text} foods :*\n\n- ${availableFoods.join("\n- ")}`);
                } catch (error) {
                  console.error(error);
                  let availableFoods = await genshindb.foods("names", {
                    matchCategories: true
                  });
                  reply(`*Not Found*\n\n*Available foods is :*\n${availableFoods.join(", ")}`);
                }
              }
            };
            break
    }
}, { tags: 'genshin' })

// ek command = naam file
export default oneCommand(cmdGensPotion, 'gens-potion')
