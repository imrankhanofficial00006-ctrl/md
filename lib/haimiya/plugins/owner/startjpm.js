// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

const { loadJPM, setRunning } = require('../../library/jpm')
const { startJPMScheduler } = require('../../library/jpmScheduler')

let handler = async (m, { KUREZA, isCreator, Reply, prefix }) => {
    if (!isCreator) return Reply('❌ Ye Feature sirf Owner ke liye hai Bot!')

    startJPMScheduler(KUREZA)

    const pfx = prefix || '.'
    const db = loadJPM()

    if (!db.enabled) return Reply(`❌ Auto JPM abhi nahi enabled!\n\nEnable karein pehle ke sath: ${pfx}autojpm on`)
    if (!db.jobs || db.jobs.length === 0) return Reply(`❌ Abhi nahi maujood hai paigham!\n\nAdd karein ke sath: ${pfx}addjpm <paigham>`)

    setRunning(true)
    return Reply('▶️ Auto JPM continued. Schedule Message hoga walking wapas automatically.')
}

handler.command = ['startjpm']
handler.owner = true

module.exports = handler
