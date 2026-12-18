function createCoach(){
 const panel=$('#harmony'),opener=$('#harmonyOpen');
 const scales=[
  {name:'Énergie',words:['À plat','Faible','Moyenne','Haute','Débordante']},
  {name:'Tension',words:['Relâché','Légère','Modérée','Forte','Très forte']}
 ];
 let notes=[],local=true,armed=null,active=null,after=null,selection=[0,0],result='',offer=null;
 try{notes=readNotes(localStorage)}catch{local=false}
 function storeNotes(list){
  notes=list.slice(0,MAX_NOTES);
  try{
   if(notes.length)localStorage.setItem(HARMONY_KEY,JSON.stringify(notes));
   else localStorage.removeItem(HARMONY_KEY);
   local=true
  }catch{local=false}
 }
 function syncNotes(){
  try{notes=readNotes(localStorage);local=true}catch{local=false}
  if(!panel.open||after)return;
  if($('#history').hidden)preflight();else showHistory()
 }
 // Keep one tab from reintroducing a deleted entry in another.
 window.addEventListener('storage',e=>{
  if(e.key===HARMONY_KEY||e.key===null)syncNotes()
 });
 window.addEventListener('pageshow',e=>{if(e.persisted&&local)syncNotes()});
 function append(note){
  if(local){try{notes=readNotes(localStorage)}catch{local=false}}
  storeNotes([note,...notes])
 }
 function summary(o){
  const key=o.auto?'Parcours auto':SOUNDS[o.tone].group?SOUNDS[o.tone].label:o.tone==='duo'?'Binaural':SOUNDS[o.tone].freq[0]+' Hz';
  const air=PATTERNS[o.breath]?.filter(Boolean).join(' · ');
  return key+'  /  '+(o.duration<60?o.duration+' s':o.duration/60+' min')+'  /  '+(air?'Souffle '+air+' s':'Souffle libre')
 }
 function arming(){
  const live=['starting','playing','paused'].includes(state);
  opener.disabled=live;
  opener.classList.toggle('on',!!(armed||active));
  $('#harmonyOpen span').textContent=live?(active||armed?'Bilan en fin de séance':'Séance libre'):(armed?'Mon harmonie · Suivi prêt':'Mon harmonie')
 }
 function preflight(){
  offer=null;$('#keepChoice').hidden=true;
  const ready=isMoment(selection);
  $('#anchor').disabled=!ready;$('#prepare').disabled=!ready;
  $('#plan').hidden=!ready;
  $('#prepare').textContent='Préparer ma séance';
  $('#disarm').hidden=!armed;
  $('#privacy').textContent=local?'Suivi facultatif dans ce navigateur, sans capteur.':'Stockage indisponible. Tes réponses resteront dans cet onglet.';
  if(!ready){
   $('#comparison').textContent='Indique tes deux sensations. La Fée te demandera ton ressenti à la fin de la séance.';return
  }
  const m=matchMoment(notes,selection);
  $('#comparison').textContent={
   empty:'Pas encore de repère. Tu peux en garder un dès que tu te sens bien.',
   exact:'Tu t’es déjà senti bien avec ces deux notes.',
   near:'Tu es à un cran d’un de tes repères d’harmonie.',
   new:'Cet état est différent de tes repères récents.'
  }[m.kind];
  offer=advice(notes,selection,cfg);
  $('#keepChoice').hidden=recipe(offer.settings)===recipe(cfg);
  $('#keepChoice').textContent='Garder mon choix · '+(cfg.auto?'Parcours auto':SOUNDS[cfg.tone].label);
  $('#suggestLabel').textContent={current:'Tes réglages',personal:'Suggestion de la Fée',trial:'Une autre piste',manual:'À toi de choisir'}[offer.source];
  $('#suggestion').textContent=summary(offer.settings);
  let why='Tu pourras ajuster ces réglages avant de lancer la séance.';
  if(offer.source==='personal'){
   why=offer.total===1?'Un retour positif avec un état de départ '+(offer.exact?'identique.':'voisin.'):
     offer.good+' retour'+(offer.good>1?'s':'')+' positif'+(offer.good>1?'s':'')+' sur '+offer.total+' séances avec un départ similaire.';
   if(['duo','rose','bare'].includes(offer.settings.tone)&&!offer.settings.auto)why+=' Casque stéréo conseillé.';
   $('#prepare').textContent='Préparer cette suggestion'
  }else if(offer.source==='trial')why='Une piste à explorer au vu de tes derniers retours.';
  else if(offer.source==='manual')why='Aucun réglage ne ressort. Change de son ou de rythme avant de commencer.';
  $('#reason').textContent=why
 }
 function update(){
  scales.forEach((s,i)=>{
   const n=selection[i];const caption=$('#sense'+i+' .readout');
   caption.textContent=n?s.words[n-1]:'';
   $$('#sense'+i+' button').forEach((btn,idx)=>btn.setAttribute('aria-pressed',String(n===idx+1)))
  });
  if(after){
   for(const btn of $$('[data-result]'))btn.setAttribute('aria-pressed',String(result===btn.dataset.result));
   $('#remember').disabled=!isMoment(selection)||!result
  }else preflight()
 }
 for(const [i,s] of scales.entries()){
  const group=document.createElement('fieldset');group.id='sense'+i;
  group.innerHTML='<legend>'+s.name+' <span class="readout"></span></legend><div class="steps"></div><div class="ends"><span>'+s.words[0]+'</span><span>'+s.words[4]+'</span></div>';
  for(const [k,word] of s.words.entries()){
   const b=document.createElement('button');b.textContent=k+1;b.setAttribute('aria-label',s.name+' '+(k+1)+' sur 5, '+word);
   b.onclick=()=>{selection[i]=k+1;update()};
   group.querySelector('.steps').append(b)
  }
  $('#levels').append(group)
 }
 function view(history=false){
  $('#prelude').hidden=!!after;
  $('#afterIntro').hidden=!after;
  $('#hTitle').textContent=after?'Et maintenant ?':'Mon harmonie';
  $('#checkIn').hidden=!!after;$('#checkOut').hidden=!after;
  $('#nowTab').setAttribute('aria-pressed',String(!history));
  $('#pastTab').setAttribute('aria-pressed',String(history));
  $('.feel .intro').hidden=history;
  $('#history').hidden=!history;$('#senses').hidden=history;
  $('#confirmWipe').hidden=true;
  if(history)showHistory();else update();
  panel.scrollTop=0
 }
 function open(){
  after=null;selection=armed?armed.slice():[0,0];view();panel.showModal()
 }
 opener.onclick=open;
 $('#nowTab').onclick=()=>view();
 $('#pastTab').onclick=()=>view(true);
 $('#disarm').onclick=()=>{armed=null;arming();panel.close();say('Suivi annulé. Tes réglages restent en place.')};
 $('#prepare').onclick=()=>{
  if(!isMoment(selection)||!offer)return;
  armed=selection.slice();
  settings({...offer.settings,volume:cfg.volume});
  arming();panel.close();$('#play').focus({preventScroll:true});
  if($('#play').getBoundingClientRect().bottom>innerHeight)$('#play').scrollIntoView({block:'nearest'});
  say('Suivi prêt. Lance la séance à ton rythme.')
 };
 $('#keepChoice').onclick=()=>{
  if(offer){offer.settings={...cfg};$('#prepare').click()}
 };
 $('#anchor').onclick=()=>{
  if(!isMoment(selection))return;
  append({kind:'anchor',after:selection.slice(),at:Date.now()});
  armed=null;arming();view(true);
  $('#pastIntro').textContent='Repère ajouté. Tu peux retrouver plusieurs formes d’équilibre.'
 };
 for(const btn of $$('[data-result]'))btn.onclick=()=>{result=btn.dataset.result;update()};
 $('#remember').onclick=()=>{
  if(!after||!isMoment(selection)||!result)return;
  const mixed=after.mixed;
  append({...after,kind:'session',after:selection.slice(),at:Date.now(),verdict:result});
  after=null;selection=[0,0];view(true);
  $('#pastIntro').textContent=(result==='home'?'Nouvel équilibre enregistré. ':'Ressenti enregistré. ')+(mixed?'Cette écoute ne servira pas à choisir un son.':'La Fée en tiendra compte pour un départ similaire.')
 };
 $('#noThanks').onclick=()=>panel.close();
 panel.addEventListener('close',()=>{after=null;result='';selection=[0,0];offer=null});
 function map(){
  const points=harmonySamples(notes);
  $('#mapWrap').hidden=!points.length;
  const grid=$('.gridMap');grid.replaceChildren();
  const labels=[];
  function cell(text,cls){
   const el=document.createElement('span');el.textContent=text;el.className=cls;grid.append(el)
  }
  for(let y=5;y>0;y--){
   cell(y,'tick');
   for(let x=1;x<=5;x++){
    let count=points.filter(m=>proximity(m,[x,y])===0).length;
    if(count)labels.push('Énergie '+x+', tension '+y+', '+count+' fois');
    const close=points.some(m=>proximity(m,[x,y])===1);
    cell(count||'',count?'hit':close?'adjacent':'blank')
   }
  }
  cell('','tick');for(let x=1;x<=5;x++)cell(x,'tick');
  grid.setAttribute('aria-label','Mes équilibres des 90 derniers jours. '+labels.join('. '));
  $('#mapCount').textContent=points.length+' repère'+(points.length>1?'s':'');
  $('#mapText').textContent='Sur 90 jours. Les chiffres indiquent combien de fois tu t’es senti bien.'
 }
 function showHistory(){
  const holder=$('#timeline');holder.replaceChildren();map();
  $('#pastIntro').textContent=!notes.length?'Quand tu te sens bien, garde un premier repère dans « Mon état ». Tu peux aussi faire une séance et décrire ton ressenti.':
   harmonySamples(notes).length?'Ta carte d’harmonie':'Tes retours guident les prochaines séances. Pour créer un repère, indique un moment où tu te sens bien.';
  $('#historyNote').textContent=local?'60 derniers relevés au maximum, dans ce navigateur.':'Stockage indisponible. Les changements ne sont conservés que dans cet onglet.';
  $('#wipe').hidden=!notes.length;$('#confirmWipe').hidden=true;
  const fmt=new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  for(const n of notes){
   const row=document.createElement('div');row.className='row';
   const body=document.createElement('div');body.className='entry';
   const anchor=n.kind==='anchor';
   const title=anchor?'Repère libre':FEELINGS[n.verdict];
   const when=fmt.format(n.at);
   const report=(i)=>anchor?n.after[i]:n.before[i]+' → '+n.after[i];
   const parts=[title+' · '+when,'Énergie '+report(0)+'   /   Tension '+report(1)];
   if(!anchor)parts.push(n.mixed?'Écoute modifiée ou muette':summary(n.settings));
   parts.forEach(str=>{const el=document.createElement('span');el.textContent=str;body.append(el)});
   const remove=document.createElement('button');
   remove.className='icon';remove.setAttribute('aria-label','Supprimer le relevé du '+when);
   remove.innerHTML='<svg><use href="#i-trash"/></svg>';
   remove.onclick=()=>{
    if(!remove.dataset.confirm){
     remove.dataset.confirm='yes';remove.textContent='Effacer ?';remove.className='secondary';
     remove.setAttribute('aria-label','Confirmer la suppression du relevé');
     return
    }
    storeNotes(notes.filter(note=>note!==n));showHistory()
   };
   row.append(body,remove);holder.append(row)
  }
 }
 $('#wipe').onclick=()=>{$('#wipe').hidden=true;$('#confirmWipe').hidden=false;$('#cancelWipe').focus()};
 $('#cancelWipe').onclick=()=>{$('#confirmWipe').hidden=true;$('#wipe').hidden=false;$('#wipe').focus()};
 $('#yesWipe').onclick=()=>{
  storeNotes([]);armed=null;selection=[0,0];arming();showHistory();
  $('#pastIntro').textContent=local?'Historique effacé. Tes partitions sont intactes.':'Effacement local impossible. Vérifie les réglages de stockage du navigateur.'
 };
 return {
  ready:arming,
  begin(){
   if(armed){active={before:armed,settings:{...cfg},mixed:cfg.volume===0};armed=null}
   arming()
  },
  changed(){
   if(active&&(recipe(active.settings)!==recipe(cfg)||!cfg.volume))active.mixed=true
  },
  finish(complete){
   const prior=active;active=null;arming();
   if(!prior)return;
   if(!complete){say('Séance interrompue. Aucun ressenti enregistré.');return}
   after=prior;selection=[0,0];result='';
   $('#afterIntro').textContent='Au départ, énergie '+prior.before[0]+'/5 et tension '+prior.before[1]+'/5. Comment te sens-tu après l’écoute ?';
   $('#afterHelp').textContent=prior.mixed?'Tu as modifié le son ou le souffle, ou coupé le volume. Ton ressenti sera gardé sans associer le résultat à un réglage.':'« En harmonie » ajoute cet état à tes repères. Les autres réponses aident à choisir la prochaine séance.';
   view();panel.showModal()
  }
 }
}
const coach=createCoach();
ui();requestAnimationFrame(frame);
