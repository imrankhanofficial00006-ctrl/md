// cr: Abdul MD
// .allmenu — sab command (menu Abdul MD: `menu all`)
const zt = require('./menu')
module.exports = {
  name: 'allmenu',
  command: ['allmenu', 'menuall'],
  category: 'info',
  desc: 'Dikhayein sab command',
  run: async (ctx) => zt.run({ ...ctx, args: ['all'], text: 'all' })
}
