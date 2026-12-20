module.exports=async ctx=>{
 ctx.pg.setDefaultTimeout(110000)
 await require('./dialogs.cjs')(ctx)
 await require('./zoo.cjs')(ctx)
}
