export function mountEffects({pulses, Lamp, view, reduced, wake, refresh}){
  const el=id=>document.getElementById(id);
  const panel=el('effects'), choices=[...panel.querySelectorAll('[data-depth]')];
  const icon='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/></svg>';
  el('glow').insertAdjacentHTML('afterend','<button id="openEffects" aria-haspopup="dialog">'+icon+'Effets</button>');
  view.insertAdjacentHTML('beforeend','<button class="icon" id="lightEffects" aria-label="Effets de séance" title="Effets de séance" aria-haspopup="dialog">'+icon+'</button><button id="lampOff" hidden></button><div id="lampNotice" role="status" hidden></div>');
  const load=(key,fallback)=>{try{return localStorage.getItem('sable.'+key)||fallback}catch{return fallback}};
  const save=(key,value)=>{try{localStorage.setItem('sable.'+key,value)}catch{}};
  const off=el('lampOff'), notice=el('lampNotice'), hand=el('handOn');
  let depth=load('edge','wide'), vibrate=pulses.supported && load('hand','on')==='on';
  if(!choices.some(b=>b.dataset.depth===depth))depth='wide';
  let key='djed', period=0, state='idle', armed=false, ticking=false, timer, lampMessage='', failed=false;
  const lamp=new Lamp(()=>state==='playing'&&view.open&&!panel.open,(label,message)=>{
    clearTimeout(timer);
    off.hidden=!label;
    off.textContent=label;
    view.classList.toggle('hasLamp',!!label);
    lampMessage=message;
    notice.hidden=!message;
    notice.textContent=message;
    if(message)timer=setTimeout(()=>{notice.hidden=true},6500);
    wake();
  });
  const lampInfo=()=>lamp.available?
    'Le Phare de Rotas éclaire un mur par plages de 10 s, avec ton accord.':
    'Torche indisponible ici. Ouvre la version HTTPS dans un navigateur mobile compatible.';
  function handStatus(){
    hand.disabled=!pulses.supported;
    hand.setAttribute('aria-checked',String(vibrate));
    el('tryHand').disabled=!pulses.supported;
    el('handHint').textContent=!pulses.supported?'Ce navigateur ne propose pas de vibrations.':
      failed?'Vibration refusée par le navigateur. Vérifie les réglages de ton appareil.':
      vibrate?'Chaque son a son motif, calé sur le souffle ou la vague.':'Les vibrations sont désactivées.';
  }
  function showDepth(){
    for(const btn of choices){
      btn.disabled=reduced.matches;
      btn.setAttribute('aria-pressed',String(btn.dataset.depth===(reduced.matches?'fixed':depth)));
    }
    el('edgeHint').textContent=reduced.matches?'L’appareil demande de réduire les animations. Le pourtour reste fixe.':
      depth==='fixed'?'Le pourtour reste immobile.':period?'Une vague de lumière toutes les '+String(period).replace('.',',')+' s.':
      'La lumière monte à l’inspiration et redescend à l’expiration.';
  }
  function clearConsent(){
    el('wallOK').checked=false;
    el('startLamp').disabled=true;
  }
  function options(){
    clearConsent();
    panel.setAttribute('aria-labelledby','effectTitle');
    el('lampWarning').hidden=true;
    el('effectOptions').hidden=false;
    el('prepareLamp').disabled=!lamp.available;
    el('lampHint').textContent=lampMessage||lampInfo();
    handStatus();showDepth();
    panel.scrollTop=0;
  }
  function disarm(message=''){
    armed=false;
    lamp.stop(message);
  }
  function open(){
    disarm('Phare arrêté à l’ouverture des réglages.');
    options();
    panel.showModal();
    panel.scrollTop=0;
  }
  off.onclick=()=>disarm('Phare arrêté.');
  el('openEffects').onclick=el('lightEffects').onclick=open;
  el('effectsDone').onclick=()=>panel.close();
  panel.addEventListener('close',()=>{clearConsent();wake()});
  for(const btn of choices)btn.onclick=()=>{
    depth=btn.dataset.depth;save('edge',depth);showDepth();refresh();
  };
  reduced.addEventListener('change',showDepth);
  hand.onclick=()=>{
    vibrate=!vibrate;save('hand',vibrate?'on':'off');failed=false;
    pulses.stop();ticking=false;handStatus();
  };
  el('tryHand').onclick=()=>{
    failed=!pulses.play(key,true); handStatus();
    if(!failed)el('handHint').textContent='Motif demandé. Si tu ne sens rien, vérifie les vibrations du téléphone.';
  };
  el('prepareLamp').onclick=()=>{
    clearConsent();
    el('effectOptions').hidden=true;
    el('lampWarning').hidden=false;
    panel.setAttribute('aria-labelledby','lampTitle');
    el('startLamp').textContent=state==='playing'?'Autoriser la caméra et allumer':'Autoriser la caméra et lancer';
    el('lampTitle').focus();panel.scrollTop=0;
  };
  el('wallOK').onchange=()=>{el('startLamp').disabled=!el('wallOK').checked};
  el('backEffects').onclick=()=>{options();el('prepareLamp').focus()};
  el('startLamp').onclick=()=>{
    if(!panel.open||el('lampWarning').hidden||!el('wallOK').checked||document.hidden)return;
    clearConsent();panel.close();
    if(!view.open)el('glow').click();
    if(!view.open)return;
    if(state==='playing')lamp.start();
    else if(state!=='starting'){armed=true;el('play').click()}
  };
  view.addEventListener('close',()=>{if(!view.open)disarm()});
  function suspend(){
    disarm();pulses.stop();ticking=false;
    if(panel.open){clearConsent();panel.close()}
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
  window.addEventListener('pagehide',suspend);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')disarm()});
  return {
    get depth(){return reduced.matches?'fixed':depth},
    update(t,duration,tone,breath,next){
      const ended=state==='playing'&&(next==='idle'||next==='done');
      state=next;key=tone;
      const cue=pulses.phase(key,breath,t);
      period=cue.period;
      const active=state==='playing'&&!document.hidden;
      if(ended&&panel.open)panel.close();
      if(!view.open||document.hidden||(!active&&state!=='starting'))disarm();
      if(armed&&active){armed=false;lamp.start()}
      const play=active&&vibrate&&!failed&&duration-t>.5;
      if(play&&!ticking)pulses.start({enabled:true});
      if(!play&&ticking)pulses.stop();
      ticking=play;
      if(play&&!cue.hold&&pulses.update({key,elapsed:t,inhaling:cue.up,remaining:duration-t})===false){
        failed=true;handStatus();
      }
      return cue.level;
    }
  };
}
