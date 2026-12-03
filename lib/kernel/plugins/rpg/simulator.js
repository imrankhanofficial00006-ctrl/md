// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'

// helper local (conn default bot nahi ke paas hai sendFile / sendThumb / delay)
const delay = (ms) => new Promise(r => setTimeout(r, ms))
const sendImg = async (conn, jid, url, caption = '', quoted) => {
    try {
        return await conn.sendMessage(jid, { image: { url }, caption }, { quoted })
    } catch {
        return conn.reply(jid, caption, quoted)
    }
}
let handler = async (m, {
    conn,
    text,
    command,
    usedPrefix,
    args
}) => {
    let id = m.sender;
    let data = global.kdb.data.simulator;
    let _db = global.kdb.data.users;

    let type = (args[0] || '').toLowerCase();
    // fake quoted
    function fakes(teks = '') {
        return {
            key: {
                fromMe: false,
                participant: `0@s.whatsapp.net`,
                ...(m.chat ? {
                    remoteJid: "status@broadcast"
                } : {})
            },
            message: {
                extendedTextMessage: {
                    text: teks
                }
            }
        }
    };
    // Date
    let d = new Date(new Date + 3600000)
    let locale = 'id'
    let hari = d.toLocaleDateString(locale, { weekday: 'long' })
    let tanggal = d.toLocaleDateString(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
    // qeemat Item
const item = {
rumah: 10000,
warung: 4500,
toko: 9000,
makanan: 500,
minuman: 200
}
    // avatar profile
    const avatar_man = ['https://telegra.ph/file/.jpg', 'https://telegra.ph/file/.jpg', 'https://telegra.ph/file/.jpg'];
    const avatar_girl = ['https://telegra.ph/file/d04b6a04dbe0d4df0463a.jpg', 'https://telegra.ph/file/.jpg', 'https://telegra.ph/file/dfbba9d559d4fba2ca5e9.jpg'];

    switch (type) {
        case 'login':

            if (data[id]) return m.reply('Aap na ho chuka login😉..\nklo chahte hain logout type karein:\n*/simulator logout*');

            if (!args[1]) return conn.reply(m.chat, '*aap galat ih 😓\n\nkek gini ya:\n*/simulator login Name|cewe/cowo|Age*', fakes('example login'))
            let t1 = args[1].split('|')[0]
            let t2 = args[1].split('|')[1]
            let t3 = args[1].split('|')[2]

            if (!t1) return conn.reply(m.chat, '*Feedback Name*', fakes('Name'))

            if (t2 == 'cowo') {
         } else if (t2 == 'cewe') {
         } else conn.reply(m.chat, '*Select karein cewe/cowo*', fakes('Gender'))

            let pp
            if (t2 == 'cewe') {
                pp = await pickRandom(avatar_girl)
            } else if (t2 == 'cowo') {
                pp = await pickRandom(avatar_man)
            }
            if (!t3) return conn.reply(m.chat, '*Feedback Age*', fakes('Age'))
            if (isNaN(t3)) return conn.reply(m.chat, '*Feedback Number ke sath sahi*', fakes('Age'))

            data[id] = {
                nama: t1,
                gender: t2,
                umur: t3,
                login: true,
                profile: pp,
                suami: '',
                istri: '',
                tgl_nikah: '',
                status_nikah: 'abhi nahi Marriage',
                mas_kawin: '',
                toko_mu: 0,
                mobil_mu: 0,
                emas_mu: 0,
                perhiasan_mu: 0,
                makanan_mu: 0,
                minuman_mu: 0,
                warung_mu: 0,
                rumah_mu: 0
            };

            conn.sendMessage(m.chat, {
                text: `Horee🎉.. aap ho chuka login ke World simulator 😉, Journey ye nahi chota lho..\naap hoga enjoying simulator jo menakjubkan aur fantastis bohot😃\n\n*Biodata aap di simulator*:\n╭ [ *INFORMATION* ]\n┃ Naam: ${t1}\n┃ Gender: ${t2}\n┃ Age: ${t3}\n┃ Login: true\n╰❲ *S I M U L A T O R  V1.0* (beta) ❳`,
                contextInfo: {
                    externalAdReplyOffOffOff: {
                        showAdAttribution: true,
                        title: 'WELCOME TO WORD',
                        body: 'SIMULATOR V1.0 (beta)',
                        mediaType: 1,
                        mediaUrl: '',
                        thumbnailUrl: pp,
                        sourceUrl: '',
                        renderLargerThumbnail: true
                    }
                }
            }, {
                quoted: m
            });

            break;
        case 'logout':
        if (!data[id]) throw 'Aapne abhi nahi login ❎'

        if (data[id].login == undefined) throw 'Aapne abhi nahi login toh aap ga sakta logout ❎'

            if (args[1] == 'yes') {
                delete data[id]
                conn.reply(m.chat, '*Yah aap logout se simulator 😢*', fakes('aap ho chuka logout'))
            } else if (args[1] == 'no') {
                conn.reply(m.chat, '*Hore🎉 Aap nahi toh logout se simulator 😁*', fakes('your come back'))
            } else conn.reply(m.chat, 'Kya waqai chahte hain logout bhai? 🥲\n*/simulator logout yes/no*', fakes('confirm yes/no'))
            break
        case 'mulai':
        case 'start':
        if (!data[id]) throw 'Aapne abhi nahi login ❎'

            if (data[id].login == true) {
                const {
                    key
                } = await conn.sendMessage(m.chat, {
                    text: '*World banaya ja raha hai for your life....*'
                })
                const kata = `World jo bright⛅, aap menjalani Life naya ke sath Safe, tentram, aur sejahtera. 
Khush aamdeed to simulator aap hoga find kiya kesenangan mein simulator baar ye😉, bohot EXP Best mein simulator waqt ye, simulator jo jaise Life asal mein🎉

*Aap join ke taur par*
name: *${data[id].nama}*
Type kelamin: *${data[id].gender}*
Age: *${data[id].umur}*

*Mubarak enjoying simulator Version 1.0 (beta)* 🙏`
                await delay(1500)
                await conn.sendMessage(m.chat, {text: '*kamyab bana raha World naya*', edit: key})
                await conn.sendMessage(m.chat, {
                    image: {url: 'https://telegra.ph/file/720f729d695eef340dc0b.jpg'},
                    caption: kata,
                }, {
                    quoted: fakes('START')
                })
            } else {
                const pesan = await conn.sendMessage(m.chat, {
                    text: '*World banaya ja raha hai for your life....*'
                })
                await delay(1500)
                await conn.sendMessage(m.chat, {
                    text: 'Kelihatannya aap abhi nahi login 🙄',
                    edit: pesan.key
                }, {
                    mentions: m.sender
                })
            }
            break
            case 'buat':
            if (!data[id]) throw 'Aapne abhi nahi login ❎'

            if (data[id].login == undefined || '') throw 'Aapne abhi nahi login toh aap ga sakta create Item ❎'
            let kurang;
            if (args[1] == 'rumah') {
            if (data[id].rumah < 2) return m.reply(`*aap ho chuka rakhta hai ${data[id].rumah_mu} ${args[1]}* 🏠`)
            if (_db[id].money >= item.rumah) {
            data[id].rumah_mu += 1
            _db[id].money -= item.rumah
             m.reply('Aap ho chuka kamyab bana raha 🏡 (House) seharga Rp10.000')
            } else {
            kurang = kurangBerapa(_db[id].money, item.mobil)
            m.reply(`*yah paise kam ${kurang}/100000, jadi kamu tidak dapat membuat sebuah ${args[1]}*`)
            }
            } else if (args[1] == item.warung) {
            if (data[id].warung_mu < 3) return m.reply(`*aap ho chuka rakhta hai ${data[id].warung_mu} ${args[1]}* 🏪`)
            if (_db[id].money >= 'Shop') {
            data[id].warung_mu += 1
            _db[id].money -= item.warung
             m.reply('Aap ho chuka kamyab bana raha 🏪 (Shop) seharga Rp4.500')
            } else {
            kurang = kurangBerapa(_db[id].money, item.warung)
            m.reply(`*yah paise kam ${kurang}/${item.warung}, toh aap nahi sakta hai bana raha ek ${args[1]}*`)
            }
            } else if (args[1] == 'toko') {
            if (data[id].toko_mu < 3) return m.reply(`*aap ho chuka rakhta hai ${data[id].toko_mu} ${args[1]}* 🏬`)
            if (_db[id].money >= item.toko) {
            data[id].toko_mu += 1
            _db[id].money -= item.toko
             m.reply('Aap ho chuka kamyab bana raha 🏬 (Shop) seharga Rp9.000')
            } else {
            kurang = kurangBerapa(_db[id].money, item.toko)
            m.reply(`*yah paise kam ${kurang}/${item.toko}, toh aap nahi sakta hai bana raha ek ${args[1]}*`)
            }
            } else if (args[1] == 'makanan') {
            if (data[id].makanan_mu < 35) return m.reply(`*aap ho chuka rakhta hai ${data[id].makanan_mu} ${args[1]}* 🏬`)
            if (_db[id].money >= item.makanan) {
            data[id].makanan_mu += 1
            _db[id].money -= item.makanan
             m.reply('Aap ho chuka kamyab bana raha 🌭 (Food) seharga Rp500')
            } else {
            kurang = kurangBerapa(_db[id].money, item.makanan)
            m.reply(`*yah paise kam ${kurang}/${item.makanan}, toh aap nahi sakta hai bana raha ek ${args[1]}*`)
            }
            } else if (args[1] == 'minuman') {
            if (data[id].minuman_mu < 20) return m.reply(`*aap ho chuka rakhta hai ${data[id].minuman_mu} ${args[1]}* 🏬`)
            if (_db[id].money >= item.minuman) {
            data[id].minuman_mu += 1
            _db[id].money -= item.minuman
             m.reply('Aap ho chuka kamyab bana raha 🍹 (Drink) seharga Rp200')
            } else {
            kurang = kurangBerapa(_db[id].money, item.minuman)
            m.reply(`*yah paise kam ${kurang}/${item.minuman}, toh aap nahi sakta hai bana raha ek ${args[1]}*`)
            }
            } else conn.reply(m.chat, `List jo sakta hai banaya gaya:
			
 ❲ *Created* ❳
House: Rp10.000,
Shop: Rp4.500,
Shop: Rp9.000,
Food: Rp500,
Drink: Rp200`, fakes('Create'))
            break
            case 'cerai':
            if (data[id].login !== true) throw 'Aapne abhi nahi login toh aap ga sakta Divorce ❎'
            if (data[id].status_nikah == false) return m.reply(`Aap na abhi nahi Marriage 🙄..\n\nkya aap chahte hain Marriage?\nagar chahte hain type karein */simulator Marriage*`)
            let pcr = _db[id].pasangan
            if (data[id].gender == 'cowo') {
data[id] += {
suami: '',
istri: '',
tgl_nikah: '',
mas_kawin: '',
status_nikah: 'abhi nahi Marriage'
}
data[psgn] += {
suami: '',
istri: '',
tgl_nikah: '',
mas_kawin: '',
status_nikah: 'abhi nahi Marriage'
}
conn.reply(m.chat, `aap ho chuka bercerai ke sath ${pcr.split(`@`)[0]} 😢`, fakes('Divorce'))
} else if (data[id].gender == 'cewe') {
data[id] += {
suami: '',
istri: '',
tgl_nikah: '',
mas_kawin: '',
status_nikah: 'abhi nahi Marriage'
}
data[psgn] += {
suami: '',
istri: '',
tgl_nikah: '',
mas_kawin: '',
status_nikah: 'abhi nahi Marriage'
}
conn.reply(m.chat, `aap ho chuka bercerai ke sath ${pcr.split(`@`)[0]} 😢`, fakes('Divorce'))
}
            break
case 'nikah': case 'menikah':
if (!data[id]) throw 'Aapne abhi nahi login ❎'

if (data[id].login == undefined || '') throw 'Aapne abhi nahi login toh aap ga sakta Marriage ❎'
if (_db[id].pasangan == undefined || '') return conn.reply(m.chat, 'Aap nahi rakhta hai Partner jo chahte hain invited Marriage😢\ntry karein ge search karein Partner pehle ke sath typing kar rahe hain */jadian @tag*', fakes('jomblo ya?'))
const psgn = _db[id].pasangan
if (data[id].status_nikah == 'nikah') return m.reply(`Aap na ho chuka Marriage 🙄..\n\nkya aap chahte hain Divorce?\nagar chahte hain type karein */simulator Divorce*`)
if (data[id].emas_mu = 0) return m.reply('Aap nahi rakhta hai Gold😅\nBuy karein is tareeqe se */pabrik Buy karein Gold*')

data[id].emas_mu -= 1
if (data[id].gender == 'cowo') {
data[id] += {
suami: id,
istri: psgn,
tgl_nikah: `${hari}, ${tanggal}`,
mas_kawin: 'Gold',
status_nikah: 'Marriage'
}
data[psgn] += {
suami: id,
istri: psgn,
tgl_nikah: `${hari}, ${tanggal}`,
mas_kawin: 'Gold',
status_nikah: 'Marriage'
}
} else if (data[id].gender == 'cewe') {
data[id] += {
suami: psgn,
istri: id,
tgl_nikah: `${hari}, ${tanggal}`,
mas_kawin: 'Gold',
status_nikah: 'Marriage'
}
data[psgn] += {
suami: psgn,
istri: id,
tgl_nikah: `${hari}, ${tanggal}`,
mas_kawin: 'Gold',
status_nikah: 'Marriage'
}
}
const nikah = ['*🕐 kamu sedang mempersiapkan diri*',
'*start kar raha hai akad Wedding...*',
`*aap menyerahkan mas kawin ke sath seperangkat Tool Namaz berupa GOLD* `,
'*tamam log kaha sah*😊 !!!',
`🎉 *Mubarak abhi aap ho chuka Married ke sath ${_db[id].pasangan}*`
]

let nikahan = await conn.sendMessage(m.chat, {text: 'par din Wedding💍'})
await delay(500)
for (let i = 0; i < nikah.length; i++) {
await conn.sendMessage(m.chat, {text: nikah[i], edit: nikahan.key })
await delay(900)
}
await delay(2000)
await conn.sendMessage(m.chat, {text: `🎉 *Hore aap ho chuka Married par din ye* 😆 umeed hai langgeng ya😊, Life ye nahi hai sirf ke liye bersenang-khush sahaja lekin menjalani connection ke sath bhara hua happiness 😉.

*Wedding ${id.split(`@`)[0]} & ${psgn.split(`@`)[0]}*

Par din & tareekh: ${hari}, ${tanggal}

            ${id.split(`@`)[0]}
                     💘❤️💘
            ${psgn.split(`@`)[0]}

Tareekh Marriage: ${hari}, ${tanggal}
mas kawin: Gold

*Note*: ke liye dekh raha hai status aap sab berdua sakta hai type karein\n*/simulator status*
`,
    contextInfo: {
                    externalAdReplyOffOffOff: {
                        showAdAttribution: true,
                        title: 'WEDDING',
                        body: 'SIMULATOR V1.0 (beta)',
                        mediaType: 1,
                        mediaUrl: '',
                        thumbnailUrl: 'https://telegra.ph/file/4e844402dcacd2706c2ae.jpg',
                        sourceUrl: '',
                        renderLargerThumbnail: true
                    }
                }}, {quoted: m, mentions: m.sender, psgn})

break
case 'status':
if (!data[id]) throw 'Aapne abhi nahi login toh aap ga sakta check karein status aap ❎'
  let cowo = `*Status aap mein World simulator*

Naam: ${data[id].nama}
Umur: ${data[id].umur}
Gender: ${data[id].gender}
Pasangan: ${data[id].istri ? data[id].istri : 'Aapne abhi nahi Marriage'}💘
Status: ${data[id].status_nikah ? data[id].status_nikah : 'aap jomblo'}
Tareekh Marriage: ${data[id].tgl_nikah ? data[id].tgl_nikah : 'Aapne abhi nahi Marriage'}
`
   let cewe= `*Status aap mein World simulator*

Naam: ${data[id].nama}
Umur: ${data[id].umur}
Gender: ${data[id].gender}
Pasangan: ${data[id].suami ? data[id].suami : 'Aapne abhi nahi Marriage'}💘
Status: ${data[id].status_nikah ? data[id].status_nikah : 'aap jomblo'}
Tareekh Marriage: ${data[id].tgl_nikah ? data[id].tgl_nikah : 'Aapne abhi nahi Marriage'}
`
let stat = data[id].gender == 'cowo' ? cowo : cewe

await conn.reply(m.chat, stat, fakes('STATUS'))
break
            case 'help': case 'bantuan':
        sendImg(conn, m.chat, 'https://telegra.ph/file/133ec3d88bdd3aae31b9f.jpg', ` ❲ *SIMULATOR v1.0 (beta)* ❳

Usage feature *SIMULATOR*
*/simulator login* ke liye login kedalam World simulator🔓
*/simulator start* ke liye start kar raha hai World simulator🚀
*/simulator logout* ke liye logout se World simulator🚪
*/simulator Marriage* ke liye Married ke sath Partner aap 👰
*/simulator status* ke liye dekh raha hai status aap disimulator 🏘️

*SIMULATOR V1.0 (beta)*`, fakes('help'))
break
default:
conn.reply(m.chat, `❓command ghalat istemal karein */simulator madad* ke liye madad`, fakes('invalid'))
    }
}

handler.help = handler.command = ['simulator']
handler.tags = ['rpg']
handler.register = true
export default adapt(handler, { category: 'rpg' })
function pickRandom(list) {
    return list[Math.floor(list.length * Math.random())]
}
function kurangBerapa(nilai1, nilai2) {
  return Math.abs(nilai1 - nilai2);
}
