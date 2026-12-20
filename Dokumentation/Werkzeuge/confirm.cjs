module.exports=async ctx=>{
 await require('./more.cjs')(ctx)
 await ctx.run('paused=true;showSlots780()')
 const old=await ctx.run('slot780(4).found700.includes("hunger780")')
 console.log('saved',old)
}
