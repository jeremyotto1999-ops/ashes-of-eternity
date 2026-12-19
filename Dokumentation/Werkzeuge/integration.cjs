module.exports=async ctx=>{
 ctx.pg.setDefaultTimeout(45000)
 await require('./touch.cjs')(ctx)
 await require('./zoo.cjs')(ctx)
}
