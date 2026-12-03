// cr: Abdul MD
// ───────── gens-food ─────────
// Dipecah se plugins/game/genshin.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensFood = rpgCmd(["gens-food"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Module *genshin-db* abhi nahi Installed. Run karein: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} temptation*\nPlease dein naam Food.`);
              try {
                let result = await genshindb.foods(text);
                if (result) {
                  let response = `*Food Mila: ${result.name}*\n\n`;
                  response += `_"${result.description}"_\n\n`;
                  response += `*Rarity:* ${result.rarity}\n`;
                  response += `*Type:* ${result.foodtype}\n`;
                  response += `*Category:* ${result.foodfilter} (${result.foodcategory})\n\n`;
                  if (result.effect) {
                    response += `*Effect:*\n${result.effect}\n\n`;
                  }
                  if (result.suspicious) {
                    response += `*Suspicious:*\n${result.suspicious.effect}\n_"${result.suspicious.description}"_\n\n`;
                  }
                  if (result.normal) {
                    response += `*Normal:*\n${result.normal.effect}\n_"${result.normal.description}"_\n\n`;
                  }
                  if (result.delicious) {
                    response += `*Delicious:*\n${result.delicious.effect}\n_"${result.delicious.description}"_\n\n`;
                  }
                  reply(response);
                } else {
                  reply("Food nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.foods("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Food jo Available:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// ek command = naam file
export default oneCommand(cmdGensFood, 'gens-food')
