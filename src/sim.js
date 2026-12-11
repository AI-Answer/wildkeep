const cards=[
 {name:'Ursan',cost:3,hp:740,damage:120,speed:83,reach:16,cd:1.04,r:29,size:83,desc:'A tough frontliner. Send him ahead of a ranged ally to absorb hits.'},
 {name:'Ranger',cost:3,hp:300,damage:92,speed:77,reach:195,cd:.89,r:20,size:75,desc:'Fires quick shots from a distance. Can target flying foes.'},
 {name:'Golem',cost:5,hp:1650,damage:202,speed:48,reach:17,cd:1.52,r:37,size:106,desc:'A slow, heavy siege giant. Ignores troops and crushes buildings.'},
 {name:'Fireball',cost:4,spell:true,damage:395,r:137,desc:'Blasts a wide area after a short delay. Deals 145 damage to buildings.'},
 {name:'Bats',cost:2,hp:89,damage:42,speed:128,reach:13,cd:.79,r:13,size:52,fly:true,desc:'Four flying attackers. Ground brawlers can’t hit them. Watch out for spells.'},
 {name:'Frost',cost:4,hp:390,damage:86,speed:69,reach:170,cd:1.2,r:22,size:76,desc:'Icy bursts hit nearby foes and slow their movement and attacks.'},
 {name:'Tusk',cost:4,hp:760,damage:155,speed:158,reach:12,cd:1.02,r:26,size:86,desc:'Charges straight for buildings. Fast enough to punish an undefended lane.'},
 {name:'Storm',cost:2,spell:true,damage:138,r:110,desc:'Instant lightning stuns foes for 1.6 seconds. Deals 55 damage to buildings.'}
];
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),rnd=(a,b)=>a+Math.random()*(b-a),other=s=>1-s,dir=s=>1-2*s,sideX=(s,x)=>s?1600-x:x;
const lanes=[261,602],mid=431;
class Match {
 constructor(level,deck,emit=()=>{}){
  this.level=level; this.emit=emit; this.t=0; this.botAt=[4,2.4,1.3][level]; this.result=null; this.overtime=false;
  this.mana=[7,7];this.decks=[[...deck],Array.from({length:8},(_,i)=>i)];
  for(let i=7;i>0;i--){let d=this.decks[1],j=Math.floor(rnd(0,i+1));[d[i],d[j]]=[d[j],d[i]]}
  this.units=[];this.towers=[];this.shots=[];this.score=[0,0];this.damage=[0,0];this.played=[0,0];
  for(let s=0;s<2;s++){
   for(let l=0;l<3;l++){
    let main=l===2,hp=main?2850:1650
    this.towers.push({s,l,main,building:true,x:sideX(s,main?156:343),y:main?448:lanes[l],hp,max:hp,r:main?77:49,reach:main?255:224,cd:main?.87:1,damage:main?95:76,wait:0,slow:0,stun:0,hit:0})
   }
   this.spawn(0,s,sideX(s,565),lanes[s],s,true)
   this.spawn(1,s,sideX(s,505),lanes[1-s],1-s,true)
  }
 }
 tower(s,l){return this.towers[s*3+l]}
 spawn(id,s,x,y,l,initial=false){
  const c=cards[id],u={...c,id,s,x,y,l,max:c.hp,wait:0,delay:initial?0:.36,slow:0,stun:0,hit:0,phase:rnd(0,6),look:dir(s),step:0,walk:false}
  this.units.push(u);if(!initial)this.emit('spawn',u)
 }
 legal(id,s,x,y){
  if(x<28||x>1572||y<105||y>688)return false
  if(cards[id].spell)return true
  const forward=sideX(s,x);return forward>=78&&forward<=(this.tower(1-s,y<mid?0:1).hp<=0?1080:741)&&!(forward>744&&forward<856)
 }
 play(s,i,x,y){
  let d=this.decks[s],id=d[i],c=cards[id]
  if(this.result!==null||!c||i>3||c.cost>this.mana[s]||!this.legal(id,s,x,y))return false
  this.mana[s]-=c.cost;this.played[s]++;d.splice(i,1,d[4]);d.splice(4,1);d.push(id);
  let l=y<mid?0:1
  if(c.spell){
   this.shots.push({s,id,x,y,spell:true,left:id===3?.56:.13,ttl:id===3?.56:.13})
  }else if(c.fly){
   for(let j=0;j<4;j++)this.spawn(id,s,x+(j%2?20:-20),y+(j>1?21:-21),l)
  }else this.spawn(id,s,x,y,l)
  this.emit('play',{s,id,x,y});return true
 }
 hurt(a,n,freeze=0,stun=0){
  if(a.hp<=0)return
  if(a.building)this.damage[1-a.s]+=Math.min(n,a.hp)
  a.hp=Math.max(0,a.hp-n);a.hit=.13;
  a.slow=Math.max(a.slow,freeze);a.stun=Math.max(a.stun,stun);
  if(!a.hp){
   if(a.building){this.score[1-a.s]=a.main?3:this.score[1-a.s]+1;if((a.main||this.overtime)&&this.result===null)this.result=1-a.s}
   this.emit('death',a)
  }
 }
 impact(p){
  if(p.spell){
   const c=cards[p.id];this.emit('blast',p)
   for(let a of [...this.units,...this.towers])if(a.s!==p.s&&a.hp>0&&dist(a,p)<c.r+a.r*.5)this.hurt(a,a.building?(p.id===3?145:55):c.damage,0,p.id===7?1.6:0)
  }else if(p.id===5){
   this.emit('ice',p)
   for(let a of [...this.units,...this.towers])if(a.s!==p.s&&a.hp>0&&dist(a,p)<72+a.r*.5)this.hurt(a,p.damage,1.55)
  }else if(p.target.hp>0){this.hurt(p.target,p.damage);this.emit('hit',p.target)}
 }
 target(a){
  const siege=a.id===2||a.id===6,air=a.building||a.fly||a.id===1||a.id===5
  const base=a.building?null:this.tower(1-a.s,a.l),goal=base&&(base.hp>0?base:this.tower(1-a.s,2))
  if(siege)return goal
  let best=null,near=a.building?a.reach:Math.max(a.reach+60,177)
  if(goal&&dist(a,goal)<=a.reach+goal.r+a.r&&a.focus===goal)return goal
  for(let b of this.units){
   if(b.s===a.s||b.hp<=0||(!air&&b.fly)||b.delay>.15)continue
   if(!a.building&&!a.fly&&a.l!==b.l&&Math.abs(a.y-b.y)>130)continue
   let d=dist(a,b)-b.r-a.r
   if(d<=near){best=b;near=d}
  }
  return best||goal
 }
 advance(a,b,dt){
  let x=b.x,y=b.y
  let f=sideX(a.s,a.x),g=sideX(a.s,x)
  if(!a.fly){
   if(f<728&&g>755){x=sideX(a.s,756);y=lanes[a.l]}
   else if(f>872&&g<845){x=sideX(a.s,844);y=lanes[a.l]}
   else if(f>=728&&f<=872&&Math.abs(x-a.x)>65){y=lanes[a.l]}
  }
  const dx=x-a.x,dy=y-a.y,r=Math.hypot(dx,dy)||1,m=Math.min(r,a.speed*dt*(a.slow>0?.56:1))
  a.x+=dx/r*m;a.y+=dy/r*m;a.step+=m*.095;a.walk=true;if(Math.abs(dx)>2)a.look=Math.sign(dx)
 }
 step(dt){
  if(this.result!==null)return
  const prev=this.t;this.t+=dt;
  if(prev<80&&this.t>=80)this.emit('double')
  if(!this.overtime&&this.t>=120){
   if(this.score[0]!==this.score[1]){this.result=this.score[0]>this.score[1]?0:1;return}
   this.overtime=true;this.emit('overtime')
  }
  if(this.t>=150){this.result=this.damage[0]===this.damage[1]?2:this.damage[0]>this.damage[1]?0:1;return}
  for(let i=0;i<2;i++)this.mana[i]=Math.min(10,this.mana[i]+dt*(this.t>=80?1.22:.61))
  if(this.t>=this.botAt)this.ai()
  for(let p of this.shots){
   p.left-=dt;if(p.target){p.x=p.target.x;p.y=p.target.y}
   if(p.left<=0&&this.result===null)this.impact(p)
  }
  this.shots=this.shots.filter(p=>p.left>0)
  for(let a of [...this.towers,...this.units]){
   if(a.hp<=0)continue
   a.walk=false;a.hit-=dt;a.stun-=dt;a.slow-=dt;
   if(a.delay>0){a.delay-=dt;continue}
   if(a.stun>0)continue
   a.wait-=dt*(a.slow>0?.62:1)
   const b=this.target(a);if(!b)continue
   const d=dist(a,b)
   if(d>a.r+b.r+a.reach+.01){if(!a.building)this.advance(a,b,dt);continue}
   if(a.wait>0)continue
   a.focus=b;a.wait=a.cd;a.look=Math.sign(b.x-a.x)||dir(a.s)
   let ranged=a.reach>40,ttl=ranged?Math.max(.15,d/755):.12
   this.shots.push({s:a.s,id:a.id,x0:a.x,y0:a.y,x:b.x,y:b.y,target:b,damage:a.damage,ttl,left:ttl,ranged})
   this.emit('attack',a)
  }
  this.units=this.units.filter(u=>u.hp>0)
  for(let a of this.units){
   for(let b of [...this.units,...this.towers]){
    if(a===b||!b.hp||(!b.building&&!!b.fly!==!!a.fly)||(a.fly&&b.building))continue
    let min=(a.r+b.r)*(a.s===b.s?.93:.84),d=dist(a,b)
    if(d>=min)continue
    if(d<.01){a.y+=1;continue}
    const m=Math.min(1,dt*(b.building?15:6))*(min-d)/d
    a.x+=(a.x-b.x)*m;a.y+=(a.y-b.y)*m
   }
   a.x=clamp(a.x,50,1550);a.y=clamp(a.y,134,678)
   if(!a.fly&&Math.abs(a.x-800)<93)a.y=clamp(a.y,lanes[a.l]-23,lanes[a.l]+23)
  }
 }
 ai(){
  const level=this.level,hand=this.decks[1].slice(0,4),mana=this.mana[1],enemies=this.units.filter(a=>!a.s),friends=this.units.filter(a=>a.s)
  let actions=[]
  for(let [i,id] of hand.entries()){
   const c=cards[id];if(c.cost>mana)continue
   if(c.spell){
    for(let a of [...enemies,...this.towers.filter(a=>!a.s&&a.hp>0)]){
     let value=0
     for(let b of enemies)if(dist(a,b)<c.r)value+=Math.min(c.damage,b.hp)/c.damage*(b.fly?1.65:1.45)
     for(let b of this.towers)if(!b.s&&b.hp&&dist(a,b)<c.r)value+=(b.hp<=(id===3?145:55)?12:1)
     if(value>=2||mana>9)actions.push({i,x:a.x,y:a.y,v:value*1.12})
    }
   }else for(let l=0;l<2;l++){
    let threat=enemies.filter(a=>a.l===l&&a.x>760),allies=friends.filter(a=>a.l===l),v=2.2+(1650-this.tower(0,l).hp)/1600
    let x=930+rnd(0,100)
    if(threat.length){
     const close=Math.max(...threat.map(a=>a.x)); x=clamp(close+(c.reach>40?155:38),895,1440)
     v+=Math.min(3,threat.length)*.74
     if(id===2||id===6)v-=2.7
     if(threat.some(a=>a.fly))v+=[1,4,5].includes(id)?1.9:-2
     if(id===4&&threat.some(a=>[0,2,6].includes(a.id)))v+=1.2
    }else{
     if(allies.some(a=>[0,2,6].includes(a.id))&&c.reach>40)v+=1.8
     if(!allies.length&&[0,2,6].includes(id))v+=1
     if(allies.length>=3)v-=1
    }
    actions.push({i,x,y:lanes[l]+rnd(-42,42),v:v+c.cost*.24})
   }
  }
  let noise=[6,3.8,1.35][level]
  for(let a of actions)a.v+=rnd(0,noise)
  actions.sort((a,b)=>b.v-a.v)
  const best=actions[0],urgent=enemies.some(a=>a.x>1030)
  if(best&&(urgent||mana>=[4,3.8,4.2][level]||best.v>9)){
   this.play(1,best.i,best.x,best.y)
   this.botAt=this.t+rnd(...[[6.4,8.5],[4.9,6.65],[1.1,2.95]][level])*(this.t>=80?.55:1)
  }else this.botAt=this.t+.38
 }
}
