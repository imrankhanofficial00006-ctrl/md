// cr: Abdul MD
// ───────── gens-namacard ─────────
// Dipecah se plugins/game/genshin.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensNamacard = rpgCmd(["gens-namacard"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Module *genshin-db* abhi nahi Installed. Run karein: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
              if (!text) return reply(`Misaal: *${haimiya} anemo flare*\nPlease dein naam Card naam.`);
              try {
                let result = await genshindb.namecards(text);
                if (result) {
                  let response = `*Card Naam Mila: ${result.name}*\n\n`;
                  response += `_${result.description || "Description available nahi hai"}_\n\n`;
                  response += `*Rarity:* ${result.rarity || "Data available nahi hai"}\n`;
                  response += `*Unlock:* ${result.unlock || "Data available nahi hai"}`;
                  reply(response);
                } else {
                 reply("Card naam nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.namecards("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Card naam jo Available:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// ek command = naam file
export default oneCommand(cmdGensNamacard, 'gens-namacard')
