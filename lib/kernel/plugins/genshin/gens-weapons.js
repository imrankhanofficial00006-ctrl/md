// cr: Abdul MD
// ───────── gens-weapons ─────────
// Dipecah se plugins/game/genshin.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGensWeapons = rpgCmd(["gens-weapons"], async (A) => {
    const { isBan, XRB, XReaction, text, reply, haimiya } = A
    const genshindb = await A.loadGenshin().catch(() => null)
    if (!genshindb) return A.reply('Module *genshin-db* abhi nahi Installed. Run karein: npm i genshin-db')
    switch (0) {
        default:
            {
            if (isBan) return XRB()
            await XReaction()
            if (!text) return reply(`Misaal: *${haimiya} claymore*\nPlease dein naam Weapon.`);
              try {
                let result = await genshindb.weapons(text);
                if (result) {
                  let response = `*Weapon Mila: ${result.name}*\n\n` + `_${result.description || "Data available nahi hai"}_\n\n` + `*Rarity:* ${result.rarity || "Data available nahi hai"}\n` + `*Type:* ${result.type || "Data available nahi hai"}\n` + `*Base ATK:* ${result.baseAttack || "Data available nahi hai"}\n` + `*Substat:* ${result.subStat || "Data available nahi hai"}\n` + `*Passive Name:* ${result.passiveName || "Data available nahi hai"}\n` + `*Passive Description:* ${result.passiveDescription || "Data available nahi hai"}\n` + (result.refinement ? `\n*Refinement (${result.refinement.refine}):* ${result.refinement.description || "Data available nahi hai"}\n` : "");
                  reply(response);
                } else {
                  reply("Weapon nahi mila.");
                }
              } catch (error) {
                console.error(error);
                let available = await genshindb.weapons("names", {
                  matchCategories: true
                });
                reply(`*Nahi Mila*\n\n*Weapon jo Available:* ${available.join(", ")}`);
              }
            };
            break
    }
}, { tags: 'genshin' })

// ek command = naam file
export default oneCommand(cmdGensWeapons, 'gens-weapons')
