const gallery=$('#sessions'),variants=$('#variant');
let priorFree={...START};
function displayCollection(){
 openDialog('#sessions');gallery.scrollTop=0
}
function showSession(){
 const tone=SOUNDS[cfg.tone],inPreset=!!tone.group&&!cfg.auto;
 if(!inPreset)priorFree={...cfg};
 $('.labels').hidden=inPreset;$('.tones').hidden=inPreset;
 $('#preset').hidden=!inPreset;
 $('#explore').classList.toggle('chosen',inPreset);
 $('#breath').disabled=inPreset&&tone.group==='hum';
 if(!inPreset)return;
 const live=['playing','paused','starting'].includes(state);
 $('.listen use').setAttribute('href','#i-'+tone.icon);$('#guideText').textContent=tone.description;
 const items=Object.entries(tone.options);
 if(variants.dataset.group!==tone.group){
  variants.dataset.group=tone.group;
  variants.replaceChildren(...items.map(([id,text])=>new Option(text,id)))
 }
 variants.value=cfg.tone;variants.disabled=live;
 $('#variantBox').hidden=items.length<2;
 $('#fixedVariant').hidden=items.length>1;
 $('#fixedVariant').textContent=cfg.duration===tone.duration?'6 frappes · 5 min':'Intervalle de 50 s';
 $('#manual').disabled=live;
 $('#browse').disabled=live
}
function chooseSession(key){
 const g=SOUNDS[key];
 if(!g.group||!['idle','done'].includes(state))return;
 settings({auto:false,tone:key,duration:g.duration,breath:g.breath});
 gallery.close();$('#play').focus({preventScroll:true});
 if($('#play').getBoundingClientRect().bottom>innerHeight)$('#play').scrollIntoView({block:'nearest'})
}
for(const [key,g] of Object.entries(GUIDES)){
 const btn=document.createElement('button');btn.className='sessionItem';
 btn.innerHTML='<svg><use href="#i-'+g.icon+'"/></svg><span>'+g.label+'<small>'+g.meta+'</small></span><i>'+g.duration/60+' min</i>';
 btn.onclick=()=>chooseSession(key);$('#sessionList').append(btn)
}
$('#explore').onclick=displayCollection;$('#browse').onclick=displayCollection;
$('#manual').onclick=()=>settings({...priorFree,volume:cfg.volume});
variants.onchange=()=>settings({tone:variants.value});
$('#evidence').onclick=()=>{
 const g=SOUNDS[cfg.tone];
 $('#paperTitle').textContent=GUIDES[g.group].label;
 $('#paperType').textContent=g.evidence;
 $('#paperText').textContent=g.study;
 $('#ownTiming').textContent='Réglage proposé · '+g.duration/60+' min. '+
  (g.duration===cfg.duration&&g.breath===cfg.breath?'Tu peux modifier la durée pour une écoute personnelle.':'Tu utilises un réglage personnalisé.');
 $('#sources').replaceChildren(...g.refs.map(([name,url])=>{
  const a=document.createElement('a');a.textContent=name;a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a
 }));
 openDialog('#research')
};
$('.closeReading').onclick=()=>$('#research').close();
function collectionLock(){
 const locked=['playing','paused','starting'].includes(state);
 $('#explore').disabled=locked;
 $('#explore').title=locked?'Termine cette séance pour en choisir une autre.':'Choisir une micro-séance'
}
function followCollectionLink(){
 if(location.hash==='#seances'&&!$('dialog[open]')&&!$('#explore').disabled)displayCollection()
}
window.addEventListener('hashchange',followCollectionLink);
window.addEventListener('DOMContentLoaded',followCollectionLink);
