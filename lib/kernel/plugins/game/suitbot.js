// cr: Abdul MD
import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdSuitbot = rpgCmd(["suitbot"], async (A) => {
    const { m, XRG, isBan, XRB, XReaction, text, reply, haimiya, botname, pushname } = A
    switch (0) {
        default:
            {
            if (!m.isGroup) return XRG()
            if (isBan) return XRB()
            await XReaction()
            				const userChoice = text.toLowerCase();
            				const choices = ['batu', 'Scissors', 'kertas'];
            				const botChoice = choices[Math.floor(Math.random() * choices.length)];
            				if (!choices.includes(userChoice)) {
            					return reply(`Chunein darmiyan *Stone*, *Scissors*, ya *Paper* ya, Bhai!\nMisaal: ${haimiya} Stone`);
            				}
            				let hasil = '';
            				if (userChoice === botChoice) {
            					hasil = `Hum Seri! aap Chunein *${botChoice}* Aur main bhi chunein *${botChoice}*`;
            				} else if (
            					(userChoice === 'batu' && botChoice === 'gunting') ||
            					(userChoice === 'gunting' && botChoice === 'kertas') ||
            					(userChoice === 'kertas' && botChoice === 'batu')
            				) {
            					hasil = `😞 ${botname} Haar gaye, ${pushname} jeet gaye 👍\nMain chunein *${botChoice}*`;
            				} else {
            					hasil = `Yess, ${botname} jeet gaye! ${botname} chunein *${botChoice}*`;
            				}
                reply(hasil);
            }

            break;
    }
}, { tags: 'game' })

const __plugin = cmdSuitbot

// ek command = naam file; command purana dibuang (alias)
export default oneCommand(__plugin, 'suitbot', { subs: false })
