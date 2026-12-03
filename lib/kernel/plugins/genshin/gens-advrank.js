// cr: Abdul MD
// ───────── gens-advrank ─────────
// Dipecah se plugins/game/genshin.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensAdvrank = rpgCmd(["gens-advrank"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Module *genshin-db* abhi nahi Installed. Run karein: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
                if (!text || isNaN(parseInt(text))) {
                  return reply(`Number likhein rank petualang jo valid. Misaal: *${haimiya} 5*`);
                }
                try {
                let rankNumber = parseInt(text);
                let result = await genshindb.adventureranks(rankNumber);
                if (result) {
                  let response = `*Rank Petualang Mila ke liye Rank ${rankNumber}:*\n\n`;
                  response += `*Experience:* ${result.exp || "Data available nahi hai"}\n`;
                  response += `*Reward:* ${result.reward || "Data available nahi hai"}\n`;
                  response += `*Tafseel:* ${result.description || "Data available nahi hai"}`;
                  reply(response);
                } else {
                  reply(`Rank petualang ke liye Rank ${rankNumber} nahi mila.`);
                }
              } catch (error) {
                console.error(error);
                let availableRanks = await genshindb.adventureranks("names");
                reply(`*Nahi Mila*\n\n*Rank petualang jo Available:* ${availableRanks.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// ek command = naam file
export default oneCommand(cmdGensAdvrank, 'gens-advrank')
