const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const offline='<!doctype html>\n'+document.documentElement.outerHTML;
const saveKey='feebelette.sable.v1';
let cfg={...START},saved=[],memory=true,preferred=null;
function read(){
 try{
  let data=JSON.parse(localStorage.getItem(saveKey));
  if(Array.isArray(data?.items)){
   saved=data.items.filter(x=>valid(x?.settings)&&typeof x.title==='string'&&typeof x.id==='string');
   preferred=saved.find(item=>item.id===data.active)||null;
   if(preferred)cfg={...preferred.settings}
  }
 }catch{memory=false}
}
function persist(){
 try{
  localStorage.setItem(saveKey,JSON.stringify({items:saved,active:preferred?.id||null}));memory=true
 }catch{memory=false}
}
read();
const paint=createSand($('#sand'),$('#space')),audio=new Instrument();
let state='idle',position=0,generation=0,unmute=cfg.volume||25,notification=0,lastTone='',lastSecond=-1;
const timeLabel=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
const playing=()=>state==='playing';
const elapsed=()=>playing()?Math.min(cfg.duration,Math.max(0,audio.time-audio.origin)):position;
function say(msg){
 clearTimeout(notification);
 $('#notice').textContent=msg;$('#notice').hidden=false;
 notification=setTimeout(()=>$('#notice').hidden=true,3400)
}
function setIcon(btn,name){btn.querySelector('use').setAttribute('href','#i-'+name)}
function textAt(node,value){if(node.textContent!==value)node.textContent=value}
function eq(a,b){return Object.keys(START).every(k=>a[k]===b[k])}
function updateBookmark(){
 const found=saved.some(o=>eq(o.settings,cfg));
 $('#save').classList.toggle('active',found);
 const title=found?'Voir mes partitions':'Enregistrer ma partition';
 $('#save').title=title;$('#save').setAttribute('aria-label',title)
}
function volumeUI(){
 $('#level').value=cfg.volume;$('#level').style.setProperty('--fill',cfg.volume+'%');
 $('#percent').textContent=cfg.volume+' %';
 $('#mute').setAttribute('aria-label',cfg.volume?'Couper le son':'Réactiver le son');setIcon($('#mute'),cfg.volume?'sound':'mute');
 audio.volume(cfg.volume);updateBookmark();coach.changed()
}
function ui(){
 coach.ready();showSession();collectionLock();
 $('#duration').value=cfg.duration;$('#breath').value=cfg.breath;
 $('#duration').disabled=['playing','paused','starting'].includes(state);
 $('#stop').hidden=['idle','done'].includes(state);
 $('#journey').setAttribute('aria-checked',String(cfg.auto));
 $('#play').disabled=state==='starting';
 setIcon($('#play'),playing()?'pause':'play');
 $('#play').setAttribute('aria-label',({idle:'Lancer la séance',playing:'Mettre en pause',starting:'Ouverture du son',paused:'Reprendre',done:'Rejouer'})[state]);
 volumeUI();lastTone='';lastSecond=-1;draw(performance.now())
}
const aurora=$('#aurora'),veil=$('#veil'),still=matchMedia('(prefers-reduced-motion: reduce)');
$('#glow').onclick=()=>{aurora.showModal();lastSecond=-1;draw(performance.now())};
$('#lightPlay').onclick=()=>$('#play').click();
$('#lightStop').onclick=()=>stop();
function paintLight(t,pattern,breath){
 // Use only the slow breathing envelope or a 16-second tide, never the audio waveform.
 const k=still.matches ? .5:pattern?breath.scale:.5-.5*Math.cos(t*Math.PI/8);
 const v=still.matches?0:Math.sin(t*Math.PI/18);
 veil.style.opacity=String(.46+.46*k);
 veil.style.transform='translate3d('+(v*7)+'%,'+(6-k*12)+'%,0) scale('+(1+k*.12)+')'
}
function draw(ms){
 let t=elapsed();
 if(playing()&&t>=cfg.duration){stop(true);return}
 const key=stage(cfg,t),tone=SOUNDS[key],second=Math.floor(t),pattern=PATTERNS[cfg.breath],b=breathe(pattern,t);
 if(lastTone!==key){
  for(const btn of $$('[data-tone]'))btn.setAttribute('aria-pressed',String(btn.dataset.tone===key));
  $('#hint').textContent=cfg.auto?'108, 190 puis 198 Hz · Durée égale pour chaque son.':tone.hint?tone.hint:key==='duo'?'Casque · Gauche 190 Hz, droite 198 Hz.':'Commence à faible volume.';
  lastTone=key;lastSecond=-1
 }
 if(second!==lastSecond){
  let hz=tone.meta|| (key==='duo'?'190 + 198 Hz · Écart de 8 Hz':tone.freq[0]+' Hz · Son pur');
  let title=tone.label,detail=hz;
  if(playing()&&b.name){
   title=key==='hum'&&b.name==='Expire'?'Fredonne « mmm »':b.name;
   detail=b.left+' s  ·  '+tone.label+(tone.group?'':'  ·  '+(key==='duo'?'190 + 198 Hz':tone.freq[0]+' Hz'))
  }
  if(key==='bowl'&&playing()&&!b.name)detail='Frappe '+(1+Math.floor(t/50))+' sur '+Math.ceil(cfg.duration/50)+' · Laisse résonner';
  if(key==='bowl'&&!playing())detail='Une frappe toutes les 50 s';
  if(state==='paused'){title='En pause';detail=tone.group?tone.label:tone.label+' · '+hz}
  if(state==='done'){title='Séance terminée';detail='À ton rythme, reviens doucement.'}
  if(cfg.auto&&state!=='done')detail=(PATH.indexOf(key)+1)+'/3  ·  '+detail;
  textAt($('#phase'),title);textAt($('#detail'),detail);
  const remaining=timeLabel(Math.ceil(cfg.duration-t));
  textAt($('#play span'),({idle:'Lancer la séance',starting:'Ouverture du son…',playing:'Pause  ·  '+remaining,paused:'Reprendre  ·  '+remaining,done:'Rejouer la séance'})[state]);
  $('#play i').style.transform='scaleX('+(state==='done'?0:t/cfg.duration)+')';
  if(aurora.open){
   textAt($('#lightPhase'),title);textAt($('#lightSub'),detail);
   textAt($('#lightPlay span'),$('#play span').textContent);
   setIcon($('#lightPlay'),playing()?'pause':'play');
   $('#lightPlay').disabled=$('#play').disabled;
   $('#lightStop').hidden=$('#stop').hidden
  }
  lastSecond=second
 }
 if(aurora.open){paintLight(t,pattern,b);return}
 paint(ms,key,pattern&&['playing','paused'].includes(state)?b.scale:.7,['playing','paused'].includes(state))
}
function frame(ms){draw(ms);requestAnimationFrame(frame)}
function pause(){
 if(!playing()&&state!=='starting')return;
 position=elapsed();generation++;audio.clear();state='paused';ui()
}
function stop(done=false){
 if(aurora.open)aurora.close();
 generation++;audio.clear();state=done?'done':'idle';position=done?cfg.duration:0;ui();coach.finish(done)
}
async function start(){
 if(state==='starting')return;
 if(state==='done')position=0;
 const attempt=++generation;state='starting';ui();
 try{
  await audio.unlock(window.AudioContext||window.webkitAudioContext);
  if(generation!==attempt)return;
  audio.ctx.onstatechange=()=>{if(playing()&&audio.ctx.state!=='running')pause()};
  audio.schedule(cfg,position);state='playing';coach.begin();ui()
 }catch{
  if(attempt!==generation)return;
  stop();say('Le son est indisponible ici. Essaie dans ton navigateur avec le son autorisé.')
 }
}
function settings(change,replay=false){
 const t=elapsed();
 Object.assign(cfg,change);
 if(state==='done')stop();
 else if(playing()&&replay)audio.schedule(cfg,t);
 ui()
}
$('#play').onclick=()=>playing()?pause():start();
$('#stop').onclick=()=>stop();
for(const btn of $$('[data-tone]'))btn.onclick=()=>{
 if(!cfg.auto&&btn.dataset.tone===cfg.tone&&state!=='done')return;
 settings({tone:btn.dataset.tone,auto:false},true)
};
$('#journey').onclick=()=>settings({auto:!cfg.auto},true);
$('#duration').onchange=e=>settings({duration:+e.target.value});
$('#breath').onchange=e=>settings({breath:e.target.value});
$('#level').oninput=e=>{cfg.volume=+e.target.value;if(cfg.volume)unmute=cfg.volume;volumeUI()};
$('#mute').onclick=()=>{if(cfg.volume){unmute=cfg.volume;cfg.volume=0}else cfg.volume=unmute;volumeUI()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('pagehide',pause);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog[open]'))pause()});
function summarize(o){
 let mode=o.auto?'Parcours auto':SOUNDS[o.tone].label;
 let breath=PATTERNS[o.breath]?.filter(Boolean).join(' · ')||'Libre';
 return [mode,timeLabel(o.duration),breath,o.volume+' %'].join('  /  ')
}
function list(){
 const holder=$('#list');
 holder.replaceChildren();let msg=document.createElement('p');
 msg.textContent=saved.length?'Choisis une partition pour retrouver ses réglages.':'Le marque-page à côté de « Sable sonore » te permet de garder tes réglages préférés.';
 holder.append(msg);
 for(const item of saved){
  let row=document.createElement('div'),pick=document.createElement('button'),remove=document.createElement('button');
  row.className='row';pick.className='pick';pick.textContent=item.title;
  let sub=document.createElement('span');sub.className='muted';sub.textContent=summarize(item.settings);pick.append(sub);
  pick.onclick=()=>{
   stop();cfg={...item.settings};preferred=item;unmute=cfg.volume||25;persist();
   ui();$('#libraryPanel').close();say('Partition chargée · '+item.title)
  };
  remove.className='icon';remove.setAttribute('aria-label','Supprimer '+item.title);
  remove.innerHTML='<svg><use href="#i-trash"/></svg>';
  remove.onclick=()=>{
   if(!remove.dataset.confirm){
    remove.dataset.confirm='yes';remove.textContent='Effacer ?';remove.className='secondary';
    setTimeout(()=>{if(remove.isConnected)list()},5000);return
   }
   saved=saved.filter(o=>o.id!==item.id);if(preferred?.id===item.id)preferred=null;
   persist();list();updateBookmark()
  };
  row.append(pick,remove);holder.append(row)
 }
 $('#storage').textContent=memory?'Sur ce navigateur uniquement. La dernière partition choisie sera reprise à la prochaine ouverture.':'Stockage local indisponible. Les changements ne sont conservés que dans cet onglet.'
}
function openDialog(id){pause();$(id).showModal()}
$('#library').onclick=()=>{list();openDialog('#libraryPanel')};
$('#help').onclick=()=>openDialog('#about');
$('#save').onclick=()=>{
 if(saved.some(i=>eq(cfg,i.settings))){$('#library').click();return}
 $('#summary').textContent=summarize(cfg);$('#name').value=(cfg.auto?'Parcours auto':SOUNDS[cfg.tone].label)+' · '+timeLabel(cfg.duration);
 openDialog('#naming');$('#name').focus();$('#name').select()
};
$('#saveForm').onsubmit=e=>{
 e.preventDefault();const title=$('#name').value.trim();if(!title){$('#name').focus();return}
 preferred={title,id:Date.now().toString(36),settings:{...cfg}};
 saved.unshift(preferred);persist();updateBookmark();$('#naming').close();
 say(memory?'Partition enregistrée sur cet appareil.':'Partition gardée pour cet onglet seulement.')
};
for(const el of $$('dialog')){
 el.querySelector('.close').onclick=()=>el.close();
 el.addEventListener('click',e=>{if(e.target===el){
  let b=el.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)el.close()
 }})
}
$('#download').onclick=()=>{
 const link=document.createElement('a');
 link.download='Fee-Belette-Sable-sonore.html';
 link.href=URL.createObjectURL(new Blob([offline],{type:'text/html;charset=utf-8'}));
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),40000)
};
