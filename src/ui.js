const $=id=>document.getElementById(id),world=$('world'),canvas=$('board'),ctx=canvas.getContext('2d')
const icons={
 cup:'<path fill="#ffb400" stroke="#57321b" stroke-width="2.7" d="M8 6H2Q1 21 13 22L17 26V32H10V37H30V32H23V26L27 22Q39 21 38 6H32V3H8ZM8 10L10 17Q6 16 6 10ZM32 10L30 17Q34 16 34 10Z"/><path fill="#fff49e" d="M11 5H29V8H16Q15 16 19 22Q11 20 11 5"/>',
 rook:'<path fill="#ffca37" stroke="#42231b" stroke-linejoin="round" stroke-width="3" d="M5 4H12V11H16V4H24V11H28V4H35V17L31 20V30L35 33V37H5V33L9 30V20L5 17Z"/><path fill="#fff4a8" d="M7 6H10V13H30V16H7ZM11 21H15V29H11ZM7 33H32V35H7Z"/><path fill="#713f2c" d="M17 29V24A3 3 0 0 1 23 24V29Z"/>',
 deck:'<g stroke="#131d39" stroke-width="2.4" stroke-linejoin="round"><rect x="3" y="6" width="21" height="29" rx="3" transform="rotate(-16 13 20)" fill="#f3af28"/><rect x="10" y="3" width="21" height="30" rx="3" fill="#f9fafc"/><g transform="rotate(15 25 21)"><rect x="14" y="5" width="22" height="31" rx="3" fill="#fff6bb"/><rect x="17" y="8" width="16" height="25" rx="2" fill="#3099ed" stroke="none"/><path d="M25 12L31 20L25 29L19 20Z" fill="#ffcf34" stroke-width="1.5"/></g></g>',
 sound:'<path fill="#fff" d="M2 14H9L20 5V35L9 26H2Z"/><path d="M26 13Q32 20 26 27M31 7Q43 20 31 33" stroke="white" fill="none" stroke-width="4" stroke-linecap="round"/>',
 mute:'<path fill="#fff" d="M2 14H9L20 5V35L9 26H2Z"/><path stroke="#ff977f" stroke-width="4.5" stroke-linecap="round" d="M26 15L37 26M26 26L37 15"/>',
 expand:'<path fill="none" stroke="white" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round" d="M5 14V5H14M26 5H35V14M35 26V35H26M14 35H5V26"/>',
 pause:'<rect x="7" y="4" width="10" height="32" fill="#fff" rx="2"/><rect x="23" y="4" width="10" height="32" fill="#fff" rx="2"/>'
}
const blade='<g stroke="#352439" stroke-width="1.7" stroke-linejoin="round"><path fill="#ecfaff" d="M3 2L10 4L31 27L27 31L4 10Z"/><path fill="#89b8de" stroke="none" d="M5 5L29 28L27 30L5 10Z"/><path fill="#975025" d="M27 30L31 27L38 35L35 38Z"/><path fill="#ffce35" d="M22 33L33 22L36 25L25 36Z"/></g>'
icons.cross=blade+'<g transform="translate(40 0) scale(-1 1)">'+blade+'</g>'
const svg=name=>'<svg viewBox="0 0 40 40" aria-hidden="true">'+icons[name]+'</svg>'
for(const name in icons)document.querySelectorAll('.'+name+',#'+name).forEach(n=>n.innerHTML=svg(name))
const crystal='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 52"><path stroke="#271339" stroke-width="3" stroke-linejoin="round" fill="#a726de" d="M24 2L44 14V37L24 50L4 37V14Z"/><path fill="#fa92ff" d="M24 4L42 15L34 20L24 14L14 20L6 15Z"/><path fill="#dc3cff" d="M6 15L14 20V33L6 36Z"/><path fill="#760ec4" d="M6 36L14 32L34 32L42 36L24 48Z"/><path fill="#ed5bff" d="M24 13L35 20V32L24 39L13 32V20Z"/><path fill="#fff6ff" d="M8 15L24 5L19 13L13 17Z"/></svg>'
world.style.setProperty('--crystal','url("data:image/svg+xml,'+encodeURIComponent(crystal)+'")')
const images={}
for(let k in assets){images[k]=new Image();images[k].src=assets[k]}
document.body.style.backgroundImage='url('+assets.map+')'
for(let [n,i] of [['blue',5],['red',6]])$(n).style.setProperty('--face','url('+assets['c'+i]+')')
const defaults={level:1,deck:cards.map((_,i)=>i),rating:1000,sound:true}
let prefs={...defaults}
try{Object.assign(prefs,JSON.parse(localStorage.getItem('wildkeep_v1')))}catch{}
function save(){try{localStorage.setItem('wildkeep_v1',JSON.stringify(prefs))}catch{}}
let W,H,k,port,scale,unitScale,topPad,fieldH
function resize(){
 let ratio=innerWidth/innerHeight
 port=ratio<1.09;W=port?820:1600;H=port?clamp(W/ratio,1190,1930):clamp(W/ratio,776,1190)
 world.classList.toggle('port',port)
 scale=Math.min(innerWidth/W,innerHeight/H)
 world.style.width=W+'px';world.style.height=H+'px';world.style.transform='translate(-50%,-50%) scale('+scale+')'
 k=Math.min(devicePixelRatio*scale,2)
 canvas.width=Math.round(W*k);canvas.height=Math.round(H*k)
 topPad=port?158:0;fieldH=H-(port?372:0)
 unitScale=port?clamp(fieldH/1530,.76,1.08):clamp(H/900,.88,1.1)
 $('start').style.top=(port?topPad+fieldH*.5:H*.48)+'px'
 if(!port)$('dock').style.transform='translateX(-50%) scale('+Math.min(1.09,H/900)+')'
 else $('dock').style.transform=''
 $('dock').style.transformOrigin='bottom'
 $('terrain').width=canvas.width;$('terrain').height=canvas.height
 world.classList.toggle('short',!port&&H<853)
 if(images.map.naturalWidth)paintMap()
}

const screenPos=(x,y)=>port?[y*W/900,topPad+fieldH*(1-x/1600)]:[x,y*H/900]
function coords(e){
 let box=world.getBoundingClientRect(),a=(e.clientX-box.left)/scale,b=(e.clientY-box.top)/scale
 let p=port?{x:(1-(b-topPad)/fieldH)*1600,y:a*900/W}:{x:a,y:b*900/H}
 if(sel>=0&&cards[game.decks[0][sel]].spell){
  for(let target of game.towers.slice(3)){
   const [tx,ty]=screenPos(target.x,target.y)
   if(target.hp>0&&Math.abs(tx-a)<(target.main?97:48)*unitScale&&b<ty&&ty-b<(target.main?152:116)*unitScale){
    if(port)p.x=Math.min(target.x+56,p.x)
    else p.y=Math.max(target.y-58,p.y)
   }
  }
 }
 return p
}
let audio
function unlock(){
 if(!prefs.sound)return
 try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)()
 if(audio.state==='suspended')audio.resume()}catch{}
}
function tone(hz,end,len,vol=.06,type='sine',delay=0){
 if(!audio||!prefs.sound)return
 let o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay
 o.type=type;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,t+len)
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.008);gain.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(gain);gain.connect(audio.destination);o.start(t);o.stop(t+len+.02)
}
function tune(notes){notes.forEach((v,i)=>tone(v,v,.42,.085,'triangle',i*.102))}
function noise(vol=.07,length=.19,frequency=1600){
 if(!audio||!prefs.sound)return
 const size=Math.floor(length*audio.sampleRate),buf=audio.createBuffer(1,size,audio.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<size;i++)data[i]=rnd(-1,1)*(1-i/size)**3
 let a=audio.createBufferSource(),g=audio.createGain(),f=audio.createBiquadFilter();a.buffer=buf;f.frequency.value=frequency;g.gain.value=vol;a.connect(f);f.connect(g);g.connect(audio.destination);a.start()
}
let game,state='ready',modal='',sel=-1,aim=null,drag=null,swap=-1,fx=[],shake=0,now=0,last=0,toastTimer,change=0
const levels=['Easy','Normal','Hard']
function rankings(){
 $('mode').textContent=levels[prefs.level];$('rating').textContent=prefs.rating
 $('rival').textContent=Math.max(0,prefs.rating+[-200,0,350][prefs.level])
}
function level(d){prefs.level=(prefs.level+3+d)%3;rankings();save();tone(400,600,.08)}
function reset(){
 closePanel();state='ready';game=new Match(prefs.level,prefs.deck,eventFX)
 sel=-1;aim=drag=null;fx=[];shake=0;rankings()
 $('start').hidden=false;$('pause').hidden=true;$('expand').hidden=false;$('toast').hidden=true
 hand();hud()
}
function start(){
 if(state!=='ready'||modal)return
 unlock();game.level=prefs.level;game.botAt=[4,2.4,1.3][game.level];state='live';$('start').hidden=true;$('pause').hidden=false;$('expand').hidden=true
 tune([330,494,659]);last=performance.now();hud()
}
function finish(){
 state='done';sel=-1;drag=aim=null
 let won=game.result===0,draw=game.result===2
 change=draw?0:won?[12,24,36][prefs.level]:-Math.min(prefs.rating,[10,8,6][prefs.level]);prefs.rating+=change;save()
 tune(won?[330,415,494,659,830,988]:[494,440,392,330]);hud();panel('result')
}
function toast(msg,ms=1200){
 $('toast').textContent=msg;$('toast').hidden=false;clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>$('toast').hidden=true,ms)
}
function cardHTML(id,i,deckMode=false){
 let c=cards[id]
 return '<button class="card" data-i="'+i+'" aria-label="'+c.name+', '+c.cost+' mana"><span class="art" style="background-image:url('+assets['c'+id]+')"></span><span class="cost">'+c.cost+'</span><span class="name">'+c.name+'</span>'+(deckMode?'':'<span class="key">'+(i+1)+'</span>')+'</button>'
}
function hand(){
 $('hand').innerHTML=game.decks[0].slice(0,4).map((id,i)=>cardHTML(id,i)).join('')
 let id=game.decks[0][4];$('preview').style.backgroundImage='url('+assets['c'+id]+')'
 $('preview').innerHTML='<span class="cost">'+cards[id].cost+'</span>'
}
function setText(id,v){if($(id).textContent!==String(v))$(id).textContent=v}
function hud(){
 const left=Math.max(0,Math.ceil((game.overtime?150:120)-game.t)),mana=game.mana[0]
 setText('time',Math.floor(left/60)+':'+String(left%60).padStart(2,'0'))
 $('time').style.color=left<=10?'#ff8f78':'white'
 setText('us',game.score[0]);setText('them',game.score[1])
 $('bonus').hidden=game.t<80;setText('bonus',game.overtime?'SUDDEN DEATH':'2× MANA')
 $('fill').style.width=mana*10+'%';setText('amount',Math.floor(mana)+' / 10')
 for(let [i,b] of [...$('hand').children].entries()){
  b.classList.toggle('sel',sel===i);b.classList.toggle('dim',cards[game.decks[0][i]].cost>mana)
 }
 let c=sel<0?null:cards[game.decks[0][sel]]
 let cue=c?(c.spell?'Aim '+c.name+' anywhere':'Deploy '+c.name+' on your side'):state==='live'&&!game.played[0]&&game.t<10?'Pick a card, then tap your side':''
 $('start').hidden=state!=='ready'||sel>=0;$('cue').hidden=!cue;if(cue)setText('cue',cue)
}
function choose(i){
 if(modal||state==='done')return
 unlock();aim=null
 if(sel===i){sel=-1;hud();return}
 if(cards[game.decks[0][i]].cost>game.mana[0]){toast('Need more mana',720);tone(165,90,.16);return}
 sel=i;tone(530,770,.11);hud()
}
function deploy(p){
 if(sel<0||modal)return
 let id=game.decks[0][sel]
 if(!game.legal(id,0,p.x,p.y)){toast(cards[id].spell?'Aim inside the arena':'Deploy on your side',850);return}
 if(state==='ready')start()
 if(game.play(0,sel,p.x,p.y)){
  let index=sel;sel=-1;aim=null;hand();hud()
  $('hand').children[index].animate([{transform:'translate(60px,-10px) scale(.6) rotate(9deg)',opacity:.35},{transform:'translate(0,-6px) scale(1.03)',opacity:1,offset:.77},{transform:'none'}],{duration:245,easing:'ease-out'})
 }
}
$('hand').onpointerdown=e=>{
 const b=e.target.closest('button')
 if(!b||e.button!==0||drag||modal)return
 let i=+b.dataset.i,was=sel===i;if(!was)choose(i)
 if(sel===i)drag={i,was,p:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
}
$('hand').onclick=e=>{if(e.detail===0&&e.target.closest('button'))choose(+e.target.closest('button').dataset.i)}
canvas.onpointerdown=e=>{
 if(e.button||modal||drag||sel<0)return
 aim=coords(e);drag={p:e.pointerId,moved:true,field:true}
}
window.addEventListener('pointermove',e=>{
 if(sel<0||modal||drag&&drag.p!==e.pointerId)return
 if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7)drag.moved=true
 aim=e.target===canvas||drag?.moved?coords(e):null
})
window.addEventListener('pointerup',e=>{
 if(!drag||drag.p!==e.pointerId)return
 let d=drag;drag=null;aim=null
 if(d.moved){if(document.elementFromPoint(e.clientX,e.clientY)===canvas)deploy(coords(e))}
 else if(d.was)choose(d.i)
})
window.addEventListener('pointercancel',()=>{drag=aim=null})
window.addEventListener('contextmenu',e=>{e.preventDefault();sel=-1;aim=drag=null;hud()})
function closePanel(){$('hud').inert=false;modal='';$('shade').hidden=true;last=performance.now();swap=-1}
function panel(which){
 modal=which;$('hud').inert=true;sel=-1;aim=drag=null;hud();$('shade').hidden=false;$('toast').hidden=true
 let title='',html='',actions='',close='<button class="square" id="close" aria-label="Close">×</button>'
 if(which==='guide'){
  title='How to play'
  html='<div class="guide"><p><b>Defend blue.</b> Destroy the red keep to win. Each outer tower you topple opens that lane for forward deployment.</p><p><b>Play a card.</b> Drag it onto your half or select it and tap a lane. Aim spells anywhere. New cards cycle in as you play.</p><p><b>Spend mana.</b> The purple bar refills over time and twice as fast in the final 40 seconds.</p><p><b>At 2 minutes</b> the most towers wins. A tie starts 30 seconds of sudden death. Take a tower first, or deal more total building damage.</p></div><p>'+(port?'Tap a selected card again to cancel.':'1–4 select a card  ·  Esc cancels or pauses  ·  M toggles sound')+'</p>'
  actions='<button class="gold" id="back">Got it</button>'
 }else if(which==='deck'){
  title='Battle deck';swap=-1
  html='<p>'+(state==='ready'?'First row is your opening hand. Pick two cards to swap.':'Choose a card to see what it does.')+'</p><div class="list">'+prefs.deck.map((id,i)=>cardHTML(id,i,true)).join('')+'</div><div id="detail"></div>'
 }else if(which==='pause'){
  title='Paused';html='<p>River Arena  ·  '+levels[prefs.level]+'</p>'
  actions='<button class="gold" id="back">Resume</button><div class="sub"><button id="restart">Restart</button><button id="leave">Leave battle</button></div>'
 }else{
  close='';title=['Victory!','Defeat','Draw'][game.result]
  let reason=game.score.includes(3)?'Keep destroyed':game.score[0]!==game.score[1]?'Towers destroyed':game.result===2?'Even on building damage':'Decided by building damage'
  html='<div class="big"><span style="color:#67d8ff">'+game.score[0]+'</span> – <span style="color:#ff8266">'+game.score[1]+'</span></div><p>'+reason+'</p><div class="guide"><p>Building damage &nbsp; '+game.damage[0]+' – '+game.damage[1]+'</p><p>Cards played &nbsp; '+game.played[0]+' – '+game.played[1]+'</p><p>Trophies &nbsp; '+prefs.rating+' ('+(change>0?'+':'')+change+')</p></div>'
  actions='<button class="gold" id="restart">Rematch</button><div class="sub"><button id="leave">Back to arena</button></div>'
 }
 $('panel').innerHTML=close+'<h1 id="heading">'+title+'</h1>'+html+actions
 for(let id of ['close','back'])if($(id))$(id).onclick=closePanel
 if($('restart'))$('restart').onclick=()=>{reset();start()}
 if($('leave'))$('leave').onclick=reset
 if(which==='deck'){
  function detail(i){
   let c=cards[prefs.deck[i]]
   $('detail').innerHTML='<b style="color:#ffdd6a">'+c.name+' &nbsp;·&nbsp; '+(c.spell?c.damage+' damage':c.hp+' HP &nbsp;·&nbsp; '+c.damage+' damage')+'</b><p>'+c.desc+'</p>'
  }
  detail(0)
  const list=[...document.querySelectorAll('.list .card')]
  list.forEach((b,i)=>b.onclick=()=>{
   tone(580,710,.09)
   list.forEach(b=>b.classList.remove('sel'));detail(i)
   if(swap===i){swap=-1;return}
   if(state==='ready'&&swap>=0){
    let d=prefs.deck;[d[swap],d[i]]=[d[i],d[swap]];save();game.decks[0]=[...d];hand();hud();panel('deck');detail(i)
   }else{b.classList.add('sel');swap=i}
  })
 }
}
function toggleSound(){prefs.sound=!prefs.sound;save();unlock();$('sound').innerHTML=svg(prefs.sound?'sound':'mute');tone(490,740,.2)}
async function full(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{toast('Full screen unavailable')}
}
$('sound').innerHTML=svg(prefs.sound?'sound':'mute')
$('sound').onclick=toggleSound;$('expand').onclick=full;$('battle').onclick=start
$('mode').onclick=$('harder').onclick=()=>level(1);$('easier').onclick=()=>level(-1)
$('deck').onclick=()=>panel('deck');$('help').onclick=()=>panel('guide');$('pause').onclick=()=>panel('pause')
$('shade').onclick=e=>{if(e.target===$('shade')&&modal!=='result')closePanel()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='live'&&!modal)panel('pause')})
document.addEventListener('pointerdown',unlock)
window.addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
 let key=e.key.toLowerCase()
 if(key==='m'){toggleSound();return}
 if(modal){
  if(key==='escape'||key===' '){e.preventDefault();if(modal==='result')reset();else closePanel()}
  return
 }
 if(/^[1-4]$/.test(key))choose(+key-1)
 if(key==='f')full()
 if(key==='d')panel('deck')
 if(key==='h'||key==='?')panel('guide')
 if(key==='escape'&&sel>=0){sel=-1;drag=aim=null;hud();return}
 if(key===' '||key==='escape'||key==='p'){
  e.preventDefault();if(state==='live')panel('pause');else if(key===' ')start()
 }
})
