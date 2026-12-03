// cr: Abdul MD
// ───────── gens-animals ─────────
// Dipecah se plugins/game/genshin.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensAnimals = rpgCmd(["gens-animals"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Module *genshin-db* abhi nahi Installed. Run karein: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply( `Misaal: *${haimiya} shiba*\nPlease dein naam Animal.`);
              try {
                let animal = await genshindb.animals(text);
                if (animal) {
                  let response = `*Animal Mila: ${animal.name}*\n\n`;
                  response += `"${animal.description}"\n\n`;
                  response += `*Category:* ${animal.category || ""}\n`;
                  response += `*Type Hitungan:* ${animal.counttype || ""}\n`;
                  response += `_${animal.sortorder ? `Order Sortir: ${animal.sortorder}` : ""}_`;
                  reply(response);
                } else {
                  reply("Animal nahi mila.");
                }
              } catch (error) {
                console.error(error);
                try {
                  let animalCategories = await genshindb.animals(text, {
                    matchCategories: true
                  });
                  reply(`*Category Animal ${text} :*\n\n- ${animalCategories.join("\n- ")}`);
                } catch (error) {
                  console.error(error);
                  let allAnimalNames = await genshindb.animals("names", {
                    matchCategories: true
                  });
                  reply(`*Nahi Mila*\n\n*Animal jo Available:* ${allAnimalNames.join(", ")}`);
                }
              }
            };
            break
    }
}, { tags: 'genshin' })

// ek command = naam file
export default oneCommand(cmdGensAnimals, 'gens-animals')
