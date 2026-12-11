const assert=require('node:assert')
const test=(level=1)=>new Match(level,[0,1,2,3,4,5,6,7])
let m=test();m.botAt=200;m.units=[];assert.equal(m.play(0,0,1200,222),false);assert.equal(m.mana[0],7)
m.hurt(m.tower(1,0),1650)
assert(m.legal(0,0,1010,222));assert(!m.legal(0,0,1010,580))
assert.equal(m.score[0],1)
m.hurt(m.tower(1,2),2850);assert.equal(m.result,0);assert.equal(m.score[0],3)
m=test();m.units=[];m.botAt=200;m.t=119.99;m.step(.1);assert(m.overtime);assert.equal(m.result,null)
m.hurt(m.tower(0,0),2000);assert.equal(m.result,1)
m=test();m.botAt=200;m.units=[];m.t=119.99;m.step(.1);m.hurt(m.tower(1,1),2);m.t=149.99;m.step(.1);assert.equal(m.result,0)
m=test();m.botAt=200;m.units=[];m.t=119.99;m.step(.1);m.t=149.99;m.step(.1);assert.equal(m.result,2)
for(let i=0;i<8;i++){
m=test();m.units=[];m.botAt=200
m.decks[0]=[i,...m.decks[0].filter(v=>v!==i)]
assert(m.play(0,0,cards[i].spell?1257:666,261))
assert.equal(new Set(m.decks[0]).size,8);assert.equal(m.decks[0][7],i)
for(let f=0;f<900;f++)m.step(1/60)
console.log(cards[i].name,m.damage[0])
}
console.log('Overtime, tiebreaker, draw, deployment, rotation, keep capture passed')
