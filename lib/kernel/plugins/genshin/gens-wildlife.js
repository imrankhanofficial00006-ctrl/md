// cr: Abdul MD
// ───────── gens-wildlife ─────────
// Dipecah se plugins/game/genshin.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensWildlife = rpgCmd(["gens-wildlife"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Module *genshin-db* abhi nahi Installed. Run karein: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} snowboar*\nPlease dein naam Animal liar.`);
              try {
                let result = await genshindb.wildlife(text);
                if (result) {
                  let response = `*Animal Liar Mila: ${result.name}*\n\n` + `_${result.description || "Data available nahi hai"}_\n\n` + `*Rarity:* ${result.rarity || "Data available nahi hai"}\n` + `*Habitat:* ${result.habitat || "Data available nahi hai"}`;
                  reply(response);
                } else {
                  reply("Animal liar nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.wildlife("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Animal liar jo Available:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// ek command = naam file
export default oneCommand(cmdGensWildlife, 'gens-wildlife')
