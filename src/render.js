const g=ctx,TAU=Math.PI*2,tints=['#299aff','#ff493f'],hi=['#93f5ff','#ffbf93'],dark=['#123ca5','#9d1833']
function effect(type,x,y,ttl,color,r,dx=0,dy=0){fx.push({type,x,y,left:ttl,ttl,color,r,dx,dy})}
function burst(x,y,n,color,power=1){
 for(let i=0;i<n;i++){let a=rnd(0,TAU),v=rnd(40,215)*power;effect('spark',x,y,rnd(.2,.6),i%3?color:'#fff7c0',rnd(3,10)*power,v*Math.cos(a),v*Math.sin(a)-60)}
}
function eventFX(type,a){
 switch(type){
  case 'double':toast('Double mana!',1700);tune([660,880,990]);break
  case 'overtime':toast('Sudden death!',1800);tune([330,392,494]);break
  case 'spawn':effect('ring',a.x,a.y,.48,hi[a.s],65);burst(a.x,a.y,9,tints[a.s],.68);break
  case 'play':tone(a.s?265:510,a.s?370:810,.2,.05,'triangle');if(a.id===3)noise(.19,.62,900);break
  case 'attack':if(a.reach>40)tone(a.id===5?880:560,175,.12,.021,'triangle');break
  case 'hit':burst(a.x,a.y-15,4,'#ffb93d',.5);tone(165,50,.12,.065);noise(.052,.13);break
  case 'death':{
   burst(a.x,a.y,a.building?54:15,tints[a.s],a.building?1.9:.86)
   if(a.building){shake=10;noise(.45,.88,650);tone(130,24,.75,.22)
    if(!a.main)toast(a.s?'Lane opened!':'Blue tower lost',1250)
   }else{effect('ring',a.x,a.y,.33,'#fff3cd',39);tone(340,70,.23,.034)}
   break
  }
  case 'blast':{
   let fire=a.id===3,color=fire?'#ffa127':'#9afcff'
   shake=fire?7:4;effect('blast',a.x,a.y,.46,color,cards[a.id].r)
   if(!fire)effect('bolt',a.x,a.y,.26,'#d7faff',120)
   burst(a.x,a.y,34,color,1.58);tone(fire?110:950,42,.49,.17,fire?'sine':'triangle');noise(.35,.52,fire?700:5000)
   break
  }
  case 'ice':effect('blast',a.x,a.y,.27,'#86ecff',72);burst(a.x,a.y,9,'#94faff');tone(1020,600,.28,.034);break
 }
}
function oval(x,y,w,h,fill,stroke,lw=2){
 g.beginPath();g.ellipse(x,y,Math.max(0,w),Math.max(0,h),0,0,TAU)
 if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}
}
function rect(x,y,w,h,r,fill){g.fillStyle=fill;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function gradient(y,h,...colors){let a=g.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a}
function glow(x,y,r,color){
 let z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,'#fffacb');z.addColorStop(.21,color);z.addColorStop(1,color+'00');oval(x,y,r,r,z)
}
function label(t,x,y,size,color='#fff'){
 g.font=size+'px Lilita';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
 g.strokeStyle='#15182b';g.lineWidth=size*.23;g.strokeText(t,x,y+1);g.strokeText(t,x,y);g.fillStyle=color;g.fillText(t,x,y)
}
function health(a,y,w){
 let hp=a.hp/a.max,h=a.building?19:10
 if(a.building)w=a.main?149:114
 let x=-w/2,s=a.s
 rect(x-2,y-2,w+4,h+6,7,'#16202a66');rect(x-2,y-3,w+4,h+5,7,'#131629')
 rect(x+1,y,w-2,h-1,4,'#402d42')
 if(hp>0)rect(x+1,y,Math.max(1,(w-2)*hp),h-1,4,gradient(y,h,hi[s],tints[s],tints[s],dark[s]))
 if(a.building)label(a.hp,0,y+h/2-1,24)
}
function entity(a,ghost=false){
 const [x,y]=screenPos(a.x,a.y),s=a.s,b=a.building
 g.save();g.translate(x,y);g.scale(unitScale,unitScale)
 if(ghost)g.globalAlpha=.66
 if(b){
  let main=a.main,w=main?213:155,base=main?63:36,img=images['t'+((main?0:2)+s)]
  if(!a.hp){
   oval(0,0,48,22,'#67432777')
   for(let i=0;i<14;i++){let rx=Math.sin(i*84)*37,ry=Math.cos(5*i)*15;rect(rx-10,ry-5,21,15,4,'#534547');rect(rx-10,ry-8,20,12,4,i%2?'#878490':'#a3988b')}
   g.restore();return
  }
  oval(4,base-13,main?110:57,main?36:20,'#38250955')
  oval(2,base-12,main?92:48,main?26:14,'#291c1277')
  let kick=a.hit>0?Math.sin(a.hit*55)*3:0
  g.drawImage(img,-w/2+kick,base-w,w,w)
  if(a.hit>.06){g.globalCompositeOperation='screen';g.globalAlpha=.42;g.drawImage(img,-w/2+kick,base-w,w,w);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  health(a,base-w-22)
  if(a.stun>0||a.slow>0)label(a.stun>0?'STUN':'SLOW',0,base+9,21,'#b3faff')
 }else{
  let sprite=images['u'+[0,1,2,-1,3,4,5][a.id]],size=a.size
  let jump=Math.abs(Math.sin(a.step)),time=now*3+a.phase
  const lift=a.fly?26+Math.sin(time*2)*8:a.walk?jump*7:Math.sin(time)*2
  let d=a.delay>0?(.3+.7*(1-a.delay/.36)):1
  let attack=Math.max(0,(a.wait-a.cd+.29)/.29),lunge=Math.sin(attack*Math.PI)
  let r=a.size*.415
  oval(2,2,r+4,r*.42+4,'#25151c5e')
  oval(0,0,r,r*.44,dark[s]+'a8','#211935',6)
  oval(0,-1,r,r*.44,null,tints[s],4)
  oval(0,-1,r-3,r*.44-2,null,hi[s],1.6)
  if(a.slow>0)oval(0,0,r+6,r*.47,'#72eaff5c','#d6ffff',3)
  g.save();g.translate(a.look*lunge*11,-lift+5);g.scale((port?(a.y<mid?1:-1):a.look)*d,d)
  g.rotate((port?(a.y<mid?1:-1)*(a.s?1:-1)*.19:0)+(a.stun>0?Math.sin(now*30)*.07:(a.walk?Math.sin(a.step)*.065:0)+lunge*.17))
  const h=size*(1+Math.cos(time)*.02)
  g.drawImage(sprite,-size/2,-h,size,h)
  if(a.hit>.055){g.globalCompositeOperation='screen';g.globalAlpha=.6;g.drawImage(sprite,-size/2,-h,size,h)}
  g.restore()
  if(a.stun>0){for(let j=0;j<3;j++)glow(Math.sin(now*6+2.1*j)*23,-size-lift+Math.cos(now*6+2.1*j)*7,9,'#fdf453')}
  if(!ghost&&a.hp<a.max)health(a,-size-11-(a.fly?21:0),Math.max(40,a.size*.7))
 }
 g.restore()
}
function zone(x,y,w,h,fill){
 let [a,b]=screenPos(x,y),[c,d]=screenPos(x+w,y+h)
 g.fillStyle=fill;g.fillRect(a,b,c-a,d-b)
}
function targetZone(){
 let id=game.decks[0][sel],c=cards[id]
 if(!c.spell){
  for(let l=0;l<2;l++){
   let y=l?mid:105,h=l?688-mid:mid-105
   let open=game.tower(1,l).hp<=0
   zone(78,y,663,h,'#26caff31')
   if(open)zone(856,y,224,h,'#26caff31')
   zone(open?1080:859,y,open?492:713,h,'#c7153436')
   g.save();g.setLineDash([14,10]);g.strokeStyle='#e2ffff';g.lineWidth=4
   for(let x of open?[741,856,1080]:[741]){g.beginPath();g.moveTo(...screenPos(x,y));g.lineTo(...screenPos(x,y+h));g.stroke()}
   g.restore()
  }
 }
 if(!aim)return
 const {x,y}=aim,[a,b]=screenPos(x,y),legal=game.legal(id,0,x,y)
 let col=legal?c.spell?'#ffc844':'#b0ffff':'#ff6553'
 const rx=c.spell?c.r*(port?W/900:1):47,ry=c.spell?c.r*(port?fieldH/1600:H/900):24
 oval(a,b,rx,ry,col+'44','#17243da1',7);oval(a,b,rx,ry,null,col,4)
 if(legal&&!c.spell)entity({...c,s:0,id,x,y,phase:0,look:1,step:0,wait:0},true)
 else label(legal?'+':'×',a,b,42,col)
}
function projectile(p){
 let t=1-p.left/p.ttl,[x,y]=screenPos(p.x,p.y),color=hi[p.s]
 if(p.spell){
  let r=cards[p.id].r
  oval(x,y,r*(port?W/900:1),r*(port?fieldH/1600:H/900),tints[p.s]+'32',tints[p.s],3)
  if(p.id===3){
   x-=dir(p.s)*(1-t)*230;y-=(1-t)*410
   for(let i=8;i>=0;i--)glow(x-dir(p.s)*i*6,y-i*10,48-i*4,i>4?'#ff3e00':'#ff9600')
   oval(x,y,19,19,'#fff58f','#ffca20',5)
  }
  return
 }
 if(!p.ranged)return
 let [a,b]=screenPos(p.x0,p.y0)
 b-=(p.id===undefined?76:36)*unitScale
 y-=p.target.building?50:34
 let cx=a+(x-a)*t,cy=b+(y-b)*t-Math.sin(t*Math.PI)*29
 g.beginPath();g.moveTo(cx,cy);g.lineTo(cx-(x-a)*.1,cy-(y-b)*.1+Math.cos(t*Math.PI)*9);g.strokeStyle=p.id===5?'#b4ffff':'#fff4a8';g.lineWidth=4;g.stroke()
 glow(cx,cy,p.id===5?20:13,p.id===5?'#55faff':color)
}
function effects(dt){
 for(let f of fx){
  f.left-=dt;let t=1-f.left/f.ttl,[a,b]=screenPos(f.x,f.y)
  g.save();g.globalAlpha=Math.max(0,1-t*t)
  if(f.type==='spark'){let s=t*f.ttl;oval(a+f.dx*s,b+f.dy*s+s*s*190,f.r*(1-t),f.r*(1-t),f.color)}
  else if(f.type==='ring')oval(a,b,f.r*t,f.r*t*.47,null,f.color,6*(1-t))
  else if(f.type==='blast'){
   let r=f.r*Math.sqrt(t)
   glow(a,b,r*1.35,f.color);oval(a,b,r,r*.88,f.color+'4f','#fffad1',12*(1-t))
  }else if(f.type==='bolt'){
   g.beginPath();g.moveTo(a,b);for(let i=1;i<25;i++)g.lineTo(a+rnd(-38,38),b-i*37)
   g.strokeStyle='#4badff';g.lineWidth=18;g.stroke();g.strokeStyle='#fff';g.lineWidth=6;g.stroke()
  }
  g.restore()
 }
 fx=fx.filter(f=>f.left>0)
}
function paintMap(){
 const g=$('terrain').getContext('2d')
 g.setTransform(k,0,0,k,0,0)
 if(port){
  const map=images.map
  g.save();g.translate(0,topPad);g.rotate(-Math.PI/2)
  g.scale(-1,1)
  g.drawImage(map,map.width-104,0,104,map.height,-topPad,0,topPad+1,W)
  g.drawImage(map,0,0,104,map.height,fieldH-1,0,H-topPad-fieldH+1,W)
  g.restore()
  g.fillStyle=gradient(0,topPad,'#07182c','#082230bb','#08223000')
  g.fillRect(0,0,W,topPad)
  g.save();g.translate(0,topPad+fieldH);g.rotate(-Math.PI/2);g.drawImage(images.map,0,0,fieldH,W);g.restore()
 }else g.drawImage(images.map,0,0,W,H)
 g.fillStyle=gradient(0,H,'#03173766','#02173600','#03173600','#03173600','#04142b88');g.fillRect(0,0,W,H)
}
function scene(dt){
 g.setTransform(k,0,0,k,0,0)
 if(shake>0){g.translate(rnd(-shake,shake),rnd(-shake,shake));shake=Math.max(0,shake-32*dt)}
 g.clearRect(-12,-12,W+24,H+24)
 for(let i=1;i<50;i++){
  const y=(i*147+now*34)%900
  if(Math.abs(y-250)<53||Math.abs(y-594)<56)continue
  let [a,b]=screenPos(800+Math.sin(i*913.1+Math.sin(now)*.24)*34,y)
  g.globalAlpha=.36+.35*Math.sin(now*3+i);oval(a,b,2+i%4,1.5,'#c5ffff')
 }
 g.globalAlpha=1
 if(sel>=0)targetZone()
 let all=[...game.towers,...game.units].sort((a,b)=>screenPos(a.x,a.y)[1]-screenPos(b.x,b.y)[1])
 for(let a of all)entity(a)
 for(let p of game.shots)projectile(p)
 effects(dt)
 for(let i=0;i<27;i++){
  let a=(i*331.53+now*11)%W,b=(i*213.93+Math.sin(now+i)*26)%H
  g.globalAlpha=.45+.4*Math.sin(i+now*1.7)
  glow(a,b,3+i%7,'#faff6a')
 }
 g.globalAlpha=1
}
function frame(time){
 let delta=clamp((time-last)/1000,0,.4);last=time
 if(!modal){
  now+=delta
  if(state==='live'){
   for(let remaining=delta;remaining>0;remaining-=1/60)game.step(Math.min(remaining,1/60))
   hud()
  }
  scene(delta)
  if(game.result!==null&&state==='live')finish()
 }
 requestAnimationFrame(frame)
}
resize();images.map.addEventListener('load',paintMap);window.addEventListener('resize',resize);reset()
function ready(){
 paintMap();scene(0);last=performance.now();requestAnimationFrame(frame)
}
if(document.readyState==='complete')ready()
else window.addEventListener('load',ready,{once:true})
