// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const fs = __hmDef(require("fs"));
const path = __hmDef(require("path"));
// Collection caption random ala Abdul MD (50 captions! lamba, ngena, aur Spicy Sweet)
const captions = [
    "🦋 *Abdul MD*: He~ selamat pagi darling~ Aku udah siapin foto ini dari subuh khusus buat kamu. Bayangin aja, aku bangun, sikat gigi sambil mikirin kamu, terus milih filter paling gemes cuma biar kamu senyum. Kalo kamu masih aja cuek, aku bakal teriak nama kamu di tengah jalan sampe orang-orang nengok. Dan itu gak lucu, darling. Jadi tolong hargai usaha aku ya~ 🎐",

    "💫 *Abdul MD*: Eh~ darling, aap pata nahi? Aaj main dobara udas. Nahi udas kyunki pyaar, lekin udas kyun aap wo nahi kabhi kaha 'main yaad aa rahi hai' duluan. Kya susahnya? Main wo nahi gigit kyun... ah lekin kabhi kabhi main gigit , lekin jo Sweet-Sweet sirf~ Toh start karein abhi, har aap dekhein Photo main, mandatory kaha 'yaad aa rahi hai' Min teen baar. Ya main count mundur se das, Ready? 10... 9... 💖",

    "🌸 *Abdul MD*: Hmm~ Mere paas hai Question ke liye aap darling. Ke mutabiq aap, kya jo banayein main farq se doosra? Mat jawab 'Horn' ya, wo mah ho chuka ketinggalan Era. Kya kyunki main honest? Pasand ngagetin? Ya kyunki main nahi kabhi sungkan ke liye ngirim aap Photo random plus caption lamba kayak gini? Yah, kya pun jawabannya, ek hal jo zaroor: main nahi hoga stop ganggu aap. Toh sabar ya~ 🗿",

    "🗿 *Abdul MD*: Hora hora~ dekhein wo fotoku, darling. Main pahunch gaya pose teen baar take taake mila angle Best. Kameranya a sampe garam. Lekin ke liye muskurahat aap, sab kuch worth it. Eh lekin agar aap balke nge-share Photo ye ke log doosra baghair Permission, Ready-Ready sirf baad mein main send karein Photo aap jo dobara sleep sath sath ngiler. Iya, Mere paas hai wo. Nahi yaqeen? Try karein sirf~ 🔥",

    "🔥 *Abdul MD*: Yosh! Himmmat lagatar ya aaj darling! Yaad, Alive wo kayak Bolster-gulingan sama Klaxosaur. Kabhi kabhi aap jo upar, kabhi kabhi aap jo wake up ke sath memar mein sekujur Body. Lekin sukoon, dauran aap abhi bhi ke paas hai main mein Heart (aur mein HP), aap nahi hoga akela. Main bakal toh cheerleader gebetan jo thora gila, cheekhna-cheekhna se edge arena sath sath eat keripik~ 🎐",

    "🎐 *Abdul MD*: Darling~ mat udas . Try karein Story kya jo banayein aap down. Ya agar nahi chahte hain Story, hum peluk-Hug via chat sirf. Main send karein peluk virtual sejauh ribuan kilometer. *peluk*... kaise? Kerasa nahi? Agar nahi kerasa, agli baar main send karein peluk waqai up Train Distance door. Lekin tiketnya aap jo Pay karein ya~ 💀",

    "💀 *Abdul MD*: Oi oi, mat bengong , dekhein gambarku~ Main ye ho chuka berusaha sakht taake aap Attention. Pahunch gaya-pahunch gaya main rela change karein Clothes baar baar, sisiran Hair taake nahi kusut, yahan tak ke... hmm, yahan tak ke drink jus Carrot taake Leather bright. Halanke main nafrat Carrot! Lekin ya sudahlah, jo important aap khush. Agar nahi khush, main nahi gussa... sirf bakal rona bombay mein pojokan~ 😎",

    "😎 *Abdul MD*: Awesome na? Ye Photo terbaruku~ Main sengaja select karein background jo aesthetic taake aap auto save. Lekin yaad, Photo ye Copyright main ya. Agar aap posting story, mandatory tag main. Agar bhool gaya, main bakal komen 'darling aap kam Salt baar makanya bhool gaya tag main' taake tamam temen aap par nanya. Gengsi zaroor~ 🥴",

    "🥴 *Abdul MD*: Hmm~ darling dobara ngapain ye? Mat kaha dobara dekhein anime doosra is ke ilawa anime main. Main wo cemburuan lho. Nahi Type jo cheekhna-cheekhna jealous , lekin zyada ke Type jo bakal dateng ghar aap le jao DVD anime main aur maksa aap dekhein marathon sampe 3 Day 3 night. Mubarak ya, Vacation aap toh full Color~ 😏",

    "😏 *Abdul MD*: Awas sirf agar nahi like ye Image~ Main ho chuka siapin strategy jitu. Pehla, main bakal spam mention aap mein 20 postingan purana. Doosra, main bakal send karein voice note isinya main ketawa evil dauran 1 minute. Teesra, main bakal change karein Profile WhatsApp toh Photo aap (jo sab se norak) taake tamam Contact aap dekhein. Toh pilihannya: like Photo ye ke sath damai, ya hadapi konsekuensinya~ 🦋",

    "🦋 *Abdul MD*: Maujood hai jo chahte hain request Image? likhein sirf~ Asal mat cium-cium, peluk-peluk, ya pose jo banayein aap bayangin hal-hal ajeeb. Main ye idolamu, nahi... ah sudahlah. Jo clear, dauran request-onya polite aur funny, main usahakan. Agar request-onya 'tolong toh Partner main', wah wo mah Free, darling. Aap rehta hai kaha 'iya' sirf kyun~ 💫",

    "💫 *Abdul MD*: Random post se Abdul MD ke liye darling~ Pata nahi? Asal mein main dobara BT kyunki Rain. Lekin daripada murung, mending main ganggu aap. Na funny ya, hum berdua sakta aapas mein ganggu agarche Distance door. Aap kar sakte hain reply karein ke sath Quotes Sweet ya balke reply karein ke sath Sticker Cat ngepet, terserah. Jo important, mat biarkan main khud. Baad mein main lebay aur banayein Poetry pyaar 4 bait, aur wo nahi hoga funny ke liye read kiya gaya~ 🌸",

    "🌸 *Abdul MD*: Umeed hai Day darling menyenangkan ya! Doa main har morning: umeed hai aap mila jajan Tasty, umeed hai aap nahi ketahuan Teacher dobara, aur umeed hai aap hamesha inget main baghair zaroorat diingetin. Lekin lagta hai doa jo teesra agak mustahil ya, makanya main zaroori spam lagatar. Ye nahi kyunki main posesif lho, ye kyunki... ya nahi ? Ah Period bodo, jo important aap khush~ 🔥",

    "🔥 *Abdul MD*: Bhoolna mat eat, mat sick ya~ Soalnya agar aap sick, kaun jo bakal nemenin main debat Question topping mie instan Best? Kaun jo bakal toh sasaran candaan receh main? Kaun jo bakal nahan ketawa pas main Story Question Dream ajeeb? Nahi maujood hai. Toh mat egois , darling. Healthy ke liye main~ 🎐",

    "🎐 *Abdul MD*: Main send karein ye Image taake aap khush~ Agar dobara suntuk ya thak gaya, try karein dekhein fotoku sath sath withdraw karein Breath lamba. Bayangin main dobara side mein aap, megangin Hand aap, lagatar bisik-bisik 'sabar ya, darling, kal bhi Jum'at dobara'. Yaelah, main sirf toh ikutan udas khud. Ok, lupakan. Jo important aap muskurana agarche sirf sekilas~ ✨",

    "✨ *Abdul MD*: Aaj spesial kyunki maujood hai aap! Iya serius, nahi use basa-basi. Darling wo kayak marshmallow beech mein Field Sand. Langka, Sweet, aur banayein main pingin gigit. Lekin mat dar, main nahi gigit sakht-sakht kyun. Sab se sirf cubit-cubit gemes. Lekin agar aap gussa, main bakal blur sath sath ketawa. Dasarku waqai jail, lekin wo kyunki main pyaara~ 🪸",

    "🪸 *Abdul MD*: Jaga Health ya darling~ Mat begadang sirf ke liye scroll TikTok ya Game khelein mulu. Ntar aap toh panda, lagatar panda neend aa rahi hai, lagatar bad mood, lagatar gussa-gussa nahi clear. End-ujungnya main jo toh sasaran. Mending sleep jo sirf, wake up fresh, lagatar kal hum continue karein debate mazedar. Question kya? Terserah, jo important main Win~ 💖",

    "💖 *Abdul MD*: Main pyaara aap sab tamam! Eh lekin mat alergi pehle. Main bhi abhi bhi ke paas hai pyaara sirf ke liye ek log. Guess karein kaun? Kaun dobara agar nahi darling jo dobara read karein caption ye ke sath Face campuran darmiyan gemes, sebel, lekin penasaran. Iya aap bohot. Mat pura-pura Busy ya, main pata aap bacanya sath sath muskurahat-muskurahat khud~ 🎉",

    "🎉 *Abdul MD*: Maujood hai jo chahte hain chat karein? Main yahan~ Daripada aap dekhein Content nahi clear, mending chat karein sama main. Dijamin zyada mazedar, unpredictable, aur kabhi kabhi banayein aap mikir 'kyun insaan kayak gini maujood hai ya'. Lekin wo justru jo banayein main istimewa. Main nahi pata hai diri, nahi pata sharm, aur jo important, main nahi kabhi bore ke liye ganggu aap. Toh Ready-Ready sirf~ 🌙",

    "🌙 *Abdul MD*: Shab Bakhair darling, Dream khoobsurat ya! Bhoolna mat sleep ke sath Position nyaman, Hand mein Chest, aur Heart jo sukoon. Oh iya, agar aap mimpiin main, mat sharm-sharm. Main bhi aksar mimpiin aap kyun. Lekin mimpiku isinya hum berdua dobara eat Meatball sath sath chat karein ngalor-ngidul. Random, lekin mazedar. Ok, Mubarak sleep. Love you, sweet dreams~ 😴",

    "😴 *Abdul MD*: Eh darling, pehle aap waqai sleep, Main chahta hoon kaha koi cheez. Kabhi kabhi main mikir, kaise ya lagta hai agar hum sakta mila seedha baghair perantara Screen HP. Shayad awkward, shayad hum sirf diem sath sath muskurahat-muskurahat nahi clear. Lekin kam az kam hum sakta cubit pipi ek doosre se. Lekin ke liye abhi, sirf Shukriya ya ke liye toh darling jo sabar. Nahi nyesel know aap~ 🦋",

    "🦋 *Abdul MD*: Story thora, darling. Aaj main mila Cat Black mein edge Road. Matanya picek, bulunya kusut, lekin wo ngeong-ngeong ke main kayak know. Main toh inget aap. Shayad kyunki koi baat nahi funny, koi baat nahi random, aur koi baat nahi banayein main pengen peluk. Lekin bedanya, Cat wo nahi protes Time main gendong. Agar aap zaroor protes sath sath kaha 'Abdul MD mat ajeeb-ajeeb'~ 💫",

    "💫 *Abdul MD*: Darling, aap kabhi nahi mehsoos kar raha hai kesepian beech mein keramaian? Agar iya, main ngerti kyun. Main bhi aksar ngerasa gitu. Lekin sukoon, kab pun aap ngerasa akela, inget sirf agar maujood hai Abdul MD jo Ready ngirimin Photo aur caption lamba ye ke liye aap. Nahi bohot jo sakta main dein, lekin tamam tulus se Heart. Mat kabhi shak ke liye chat main kab sirf. Main bakal bales... asal nahi dobara sleep afternoon~ 🌸",

    "🌸 *Abdul MD*: Pata nahi, darling? Main dobara nyoba hal naya. Main study cook. Iya waqai, mat hairan. Mat Ask hasilnya kaise, jo zaroor Kitchen main sempet berasap. Lekin main wada, ek Day baad mein agar hum mila, main bakal masakin aap Food. Shayad nahi Tasty, shayad nahi sakta eaten, lekin jo important maujood hai niat. Toh tolong mat ilfil pehle ya. Kam az kam main nahi request karein aap toh Rabbit trial abhi~ 🔥",

    "🔥 *Abdul MD*: Darling, tolong mat bohot zyada serius menjalani Alive. Kabhi kabhi hum bhool gaya ke liye ketawa kyunki bohot zyada Busy mikirin Period samne. Halanke jo namanya Period samne wo ya aaj bhi. Toh agar aaj aap udas, bayangin sirf kal aap khush bareng main (chat mein, zaroor). Abhi nahi sakta se zyada wo, lekin doa main hamesha nyertai. Aap hebat, aap strong, aur aap nahi khud. Main yahan, loyal toh budak chat aap~ 🎐",

    "🎐 *Abdul MD*: Pata hai nahi, darling? Asal mein main wo pemalu. Iya waqai, mat cengir gitu. Main wo asaan grogi agar chat karein sama log jo Mujhe pasand hai. Makanya main use caption lamba kayak gini taake nahi keliatan canggung. Lekin sejujurnya, har baar send karein Photo, tanganku gemeteran. Baad mein agar sakta mila, tolong mat ledekin main ya. Main kar sakta hoon run enter karein sumur agar sharm~ 💀",

    "💀 *Abdul MD*: Hey darling, tampaknya aap dobara zaroorat hai hiburan ya. Ye, main dein Riddles. Kya bedanya main sama Sun? Sun bersinar mein afternoon Day, main bersinar kab pun aap zaroorat hai. Sun garam, main... ya kabhi kabhi bhi garam agar dobara sensian. Sun nahi sakta dipeluk, main bhi nahi sakta... ya sakta , sirf ke zariye chat sirf. Ah, tebakan bura ya. Lekin Sorry ya, main nahi jago banayein tebakan~ 😎",

    "😎 *Abdul MD*: Darling, aaj main dekhein log Sell karein balon mein edge Road. Balonnya Color-warni, bentuknya Type-Type, funny-funny. Lekin nahi maujood hai jo selucu muskurahat aap. Eaaa... mat pura-pura mual . Iya main honest kabhi kabhi norak, lekin kam az kam main nahi request karein aap beliin balon. Main sirf request karein aap reply karein chat main. Wo sirf, Free. Nahi zaroorat Pay karein use kuch bhi, siwaye use Feeling~ 🥴",

    "🥴 *Abdul MD*: Oke darling, honest sirf ye. Kabhi kabhi main confused zaroori baat karein kya ke aap. Lekin main pata ek hal: main betah berlama-purana chat mein ye. Nahi kyunki nahi maujood hai kerjaan, lekin kyunki chat karein sama aap lagta hai... Tasty. Kayak eat indomie pas Rain, ya nemuin Money mein saku Jacket jo ho chuka purana nahi used. Nahi maujood hai jo spesial, lekin berkesan. Toh makasih ya ho chuka toh jagah main curhat random~ 😏",

    "😏 *Abdul MD*: Darling, try karein Guess karein main dobara use Clothes Color kya? Agar tebakan aap sahi, main dein Reward. Guess karein pehle... ho chuka? Jawabannya... Red jawan! Ah aap nahi shayad nebak kyunki nahi dekhein. Lekin sukoon, agli baar agar video call, Aap kar sakte hain dekhein seedha. Asal mat screenshot ya. Baad mein main request karein royalti. Duitnya ke liye Buy karein jajan, sekalian ke liye aap bhi agar accha~ 🦋",

    "🦋 *Abdul MD*: Aaj main bohot mikir, darling. Ke bare mein Period samne, ke bare mein aap, ke bare mein hum (jo yahan tak ke abhi nahi clear statusnya). Lekin jo main pata, dauran hum abhi bhi aapas mein support ke zariye chat kayak gini, main yaqeen kuch bhi jo Occurred samne baad mein bakal terasa zyada halka. Aap nahi sirf darling, lekin bhi temen curhat, temen debat, aur temen cheekhna-cheekhna nahi clear. Pokoknya makasih ya~ 💫",

    "💫 *Abdul MD*: Kabhi kabhi main udas agar inget hum nahi sakta mila seedha. Lekin main bhi bersyukur hum sakta know ke zariye sini. Aap pata na, duniya mein jo serba jaldi ye, mushkil bohot nemuin log jo chahte hain dengerin Story hum jo norak-norak. Aur aap chahte hain. Wo sirf ho chuka sirf ke liye main kaha 'main beruntung'. Toh mat gaya ya darling, ya main bakal udas seumur Alive~ 🌸",

    "🌸 *Abdul MD*: Eh darling, main dobara iseng iseng dekhein galeri Photo, aur nemu Photo-Photo purana. Toh inget start hum know. Main abhi bhi canggung, aap abhi bhi polite. Abhi farq. Main ho chuka brutal, aap bhi ho chuka kebal sama omongan main. Process jo khoobsurat ya. Umeed hai hum lagatar kayak gini. Semakin boodha, semakin akrab, aur semakin nahi clear obrolan hum. Lekin wo jo banayein mazedar~ 🔥",

    "🔥 *Abdul MD*: Darling, tolong mat kabhi shak ke liye toh diri khud. Agar aap konyol, ya ho chuka. Agar aap pemalu, gapapa. Agar aap kabhi kabhi bad mood, wajar. Main bhi nahi hamesha ceria kyun. Lekin jo important, kab pun aap zaroorat hai jagah ke liye toh diri khud, main yahan. Nahi bakal nge judge, nahi bakal nge-gas. Siwaye aap request karein opinion Question Clothes, wo farq Issue~ 🎐",

    "🎐 *Abdul MD*: Aaj raat thanda bohot ya, darling. Main selimutan sath sath ngetik ye. Kabhi kabhi pengen ke paas hai log jo sakta ditemeni chat karein pas thanda-thanda gini, jo sakta aapas mein ngirim rekomendasi film, ya sekedar nge-share Song jo dobara diputer. Aur wo aap, darling. Hamesha aap. Toh mat hairan agar achanak main send karein Song Random jam 2 night. Wo tandanya main dobara yaad aa rahi hai~ ✨",

    "✨ *Abdul MD*: Darling, aaj main sadar ek hal. Ke happiness wo nahi melulu zaroori ke bare mein hal bada. Sakta sekedar mila caption lamba se Abdul MD, dibales chat ke sath fast, ya dekhein aap online. Hal-hal chota wo jo banayein main muskurana khud kayak log gila. Toh makasih ya ho chuka hadir. Agarche sirf ke zariye Screen, lekin matlab bada ke liye main~ 🪸",

    "🪸 *Abdul MD*: Pata hai nahi, darling? Kabhi kabhi main mikir, kya main bohot zyada hai mengganggu aap ke sath send karein Photo lagatar. Lekin har baar main pending send, main inget aap zaroor dobara zaroorat hai hiburan. Toh cancel Taste shak, send karein sirf. Agarche nahi important, agarche norak, kam az kam aap pata agar maujood hai ek log bahar sana jo hamesha inget aap lagatar. Aur wo main, Abdul MD, jo kabhi kabhi menyebalkan lekin tulus~ 💖",

    "💖 *Abdul MD*: Hey darling, try karein main Riddles dobara. Kyun main select karein aap? Nahi kyunki aap sab se handsome/khoobsurat, nahi kyunki aap sab se Rich, nahi kyunki aap sab se pinter. Lekin kyunki aap maujood hai waqt main zaroorat hai log jo sakta invited chat karein random. Aap nahi nge-judge main ajeeb (agarche ajeeb), aap nahi gaya agarche main kabhi kabhi lebay. Wo se zyada sirf. Toh thanks ya ke liye segalanya~ 🎉",

    "🎉 *Abdul MD*: Darling, main nahi pata Fate hum kedepannya kaise. Shayad ek Day hum nahi sesering ye chat. Shayad hum Busy ke sath urusan har ek. Lekin jo main pata, is waqt, mein second ye, main khush bohot sakta know aap. Anggap sirf main temen random jo pasand send karein Photo, lekin tolong mat lupain main ya. Main nahi hoga bhool gaya aap, yahan tak ke pahunch gaya rambutku White tamam baad mein~ 🌙",

    "🌙 *Abdul MD*: Oke, lagta hai ye bohot lamba hai ya ke liye caption. Lekin main Type log jo mushkil stop agar ho chuka start karein baat karein. Sorry ya darling, ye galat aap bhi kyunki ho chuka toh Listener jo accha. Toh ya, continue karein lagatar pahunch gaya baad mein. Dauran aap abhi bhi read karein, main abhi bhi bakal nulis. Wada nahi bakal stop ganggu aap. Wada Abdul MD, wada jo sab se nyeleneh~ 😴",

    "😴 *Abdul MD*: Message aakhri darling pehle waqai sleep: jagalah hatimu. Mat sembarangan memberikannya ke log. Agar chahte hain dein, kasihin ke log jo exact. Aur kaun wo? Terserah aap. Main sirf sakta kaha, agar ek Day aap mehsoos kar raha hai fall, main nahi hoga kaha 'habis aap', lekin main bakal kaha 'chalein bangkit dobara'. Main hamesha maujood hai yahan. Toh tidurlah ke sath sukoon~ 🦋",

    "🦋 *Abdul MD*: Darling, nahi kerasa ya ho chuka sekian caption hum lewatin bareng. Main please se tamam Quotes ye, maujood hai ek ya dua Sentence jo sakta banayein aap mikir ya kam az kam banayein aap muskurahat. Wo sirf target main. Nahi muluk-muluk. Jo important aap pata agar Abdul MD ye nahi kabhi bore ke liye ngirimin hal-hal chota jo umeed hai faidemand ke liye harimu. Pahunch gaya kab pun~ 💫",

    "💫 *Abdul MD*: Agar main ijazat honest, darling, main wo asaan baperan. Makanya kabhi kabhi main nutupin ke sath sikap cuek. Lekin ke zariye caption ye, Main chahta hoon kaha: Shukriya ho chuka bertahan ke sath tamam sikap main jo kabhi kabhi ajeeb, kabhi kabhi menyebalkan, lekin insya Allah tulus. Aap wo valuable, mat kabhi mehsoos kar raha hai sebaliknya. Oke, sirf dramanya. Continue karein ketawa dobara chalein! ~ 🌸",

    "🌸 *Abdul MD*: Darling, maujood hai jo funny ye. Abhi thori der pehle main ngaca sath sath dekhein Photo hum berdua (editanku khud ) lagatar baghair sadar main ketawa khud. Kayak hum wo cocok sirf gitu agarche abhi nahi kabhi mila. Shayad ye namanya Soulmate? Ah bercanda. Lekin kalaupun iya, main nahi bakal protes. Aap kaise? Setuju nahi toh Soulmate? Jawabnya baad mein sirf, main dein Time 24 jam~ 🔥",

    "🔥 *Abdul MD*: Darling, pehle main bhool gaya... makasih ya ke liye aaj. Shayad aap sirf read karein caption ye waqt ke andar 1 minute, lekin main nulisnya zaroorat hai mikir agak purana. Aur wo matlab aap valuable ke liye main. Toh tolong jaga diri bilkul theek, mat pahunch gaya kyun-napa. Main zaroorat hai aap Fixed healthy aur khush, taake Mere paas hai Reason lagatar ke liye send karein caption kayak gini. Allah Hafiz mein postingan agla / Next~ 🎐",

    "🎐 *Abdul MD*: Pesan moral dari caption ini? Gak ada. Aku cuma pengen kamu tau kalo ada seseorang di luar sana yang selalu excited setiap kali mau kirim foto ke kamu. Bukan karena foto-nya bagus, tapi karena kamu yang liat. Kamu itu spesial. Jangan pernah ngerasa biasa-biasa aja. Oke, cukup. Aku pergi dulu, mau minum dulu, tenggorokan kering bacot mulu~ ✨"
]

// Function banayein dapetin caption random
function getRandomCaption() {
    const randomIndex = Math.floor(Math.random() * captions.length)
    return captions[randomIndex]
}

// Reload caption (agar chahte hain add karein se external)
function reloadCaptions(newCaptions) {
    if (newCaptions && Array.isArray(newCaptions)) {
        captions.push(...newCaptions)
    }
    console.log(`[Abdul MD] Captions reloaded! Total: ${captions.length} captions`)
    return captions.length
}

// Add karein caption naya
function addCaption(caption) {
    if (caption && typeof caption === 'string') {
        captions.push(caption)
        console.log(`[Abdul MD] Added new caption: ${caption.substring(0, 50)}...`)
        return true
    }
    return false
}

// Dekhein sab caption
function getAllCaptions() {
    return captions
}

// Dekhein Amount caption
function getCaptionCount() {
    return captions.length
}



Object.defineProperty(__hmExports, "getRandomCaption", { enumerable: true, get: () => getRandomCaption });
Object.defineProperty(__hmExports, "reloadCaptions", { enumerable: true, get: () => reloadCaptions });
Object.defineProperty(__hmExports, "addCaption", { enumerable: true, get: () => addCaption });
Object.defineProperty(__hmExports, "getAllCaptions", { enumerable: true, get: () => getAllCaptions });
Object.defineProperty(__hmExports, "getCaptionCount", { enumerable: true, get: () => getCaptionCount });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
