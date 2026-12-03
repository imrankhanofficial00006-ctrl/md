// cr: Abdul MD
// ───────── gens-enemy ─────────
// Dipecah se plugins/game/genshin.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensEnemy = rpgCmd(["gens-enemy"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Module *genshin-db* abhi nahi Installed. Run karein: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply( `Misaal: *${haimiya} ruin guard*\nPlease dein naam Enemy.`);
              try {
                let result = await genshindb.enemies(text);
                if (result) {
                  let response = `*Enemy Mila: ${result.name}*\n\n`;
                  response += `_${result.description || "Description available nahi hai"}_\n\n`;
                  response += `*Level:* ${result.level || "Data available nahi hai"}\n`;
                  response += `*Rarity:* ${result.rarity || "Data available nahi hai"}\n`;
                  response += `*Element:* ${result.element || "Data available nahi hai"}`;
                  reply(response);
                } else {
                  reply("Enemy nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.enemies("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Enemy jo Available:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// ek command = naam file
export default oneCommand(cmdGensEnemy, 'gens-enemy')
