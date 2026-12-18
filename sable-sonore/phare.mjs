// Rotas uses the rear LED as a steady wall light. The screen's visual
// oscillator never drives the hardware. No recording, video element or upload.
const ON_MS=10000, DARK_MS=20000, LIMIT=6;
function release(stream) {
  if(!stream)return;
  for(const tr of stream.getTracks()){
    tr.onended=tr.onmute=null;
    try{if(tr.getSettings?.().torch===true)tr.applyConstraints({advanced:[{torch:false}]}).catch(()=>{})}catch{}
    try{tr.stop()}catch{}
  }
}
export class RotasLamp {
  constructor(allowed,notify) {
    this.allowed=allowed;this.notify=notify;
    this.current=null;this.darkUntil=0;
  }
  get active(){return !!this.current}
  get available(){
    const policy=document.permissionsPolicy||document.featurePolicy;
    return Boolean(window.isSecureContext && navigator.mediaDevices?.getUserMedia &&
      policy?.allowsFeature?.('camera')!==false);
  }
  valid(s){
    if(s!==this.current)return false;
    if(document.hidden||!this.allowed()){this.stop();return false}
    return true;
  }
  stop(message=''){
    const s=this.current;
    if(!s)return;
    this.current=null;
    clearTimeout(s.guard);clearTimeout(s.next);
    if(s.lit)this.darkUntil=performance.now()+DARK_MS;
    release(s.stream);
    this.notify('',message);
  }
  async start(){
    if(this.current||document.hidden||!this.allowed())return;
    if(!this.available){this.notify('','Flash indisponible ici. Essaie un navigateur mobile en HTTPS.');return}
    if(this.darkUntil>performance.now()){
      this.notify('','Phare au repos. Réessaie dans '+Math.ceil((this.darkUntil-performance.now())/1000)+' s.');return;
    }
    const s=this.current={count:0,lit:false};
    this.notify('Annuler le phare','');
    s.guard=setTimeout(()=>{if(this.current===s)this.stop('Délai de caméra dépassé. Phare arrêté.')},30000);
    try{
      const stream=await navigator.mediaDevices.getUserMedia({
        video:{facingMode:{exact:'environment'},width:{ideal:320},height:{ideal:240}},audio:false
      });
      if(!this.valid(s)){release(stream);return}
      s.stream=stream;
      clearTimeout(s.guard);
      const tr=s.track=stream.getVideoTracks()[0];
      const cap=tr?.getCapabilities?.().torch;
      const usable=cap===true||(Array.isArray(cap)&&cap.includes(true)&&cap.includes(false));
      if(!usable || tr.getSettings().torch===true || tr.muted || tr.readyState!=='live' ||
         (tr.getSettings().facingMode && tr.getSettings().facingMode!=='environment')){
        this.stop('Flash arrière incompatible. La caméra est libérée.');return
      }
      tr.onended=tr.onmute=()=>{if(this.current===s)this.stop('Caméra interrompue. Phare arrêté.')};
      await this.switchLight(s,true);
    }catch(error){
      if(this.current===s)this.stop(error?.name==='NotAllowedError'?'Caméra refusée. La séance continue sans flash.':'Flash arrière indisponible. La séance continue.');
    }
  }
  async switchLight(s,on){
    if(!this.valid(s))return;
    if(on&&this.darkUntil>performance.now()){
      s.next=setTimeout(()=>this.switchLight(s,true),Math.ceil(this.darkUntil-performance.now()));
      return;
    }
    // A timeout or an unconfirmed setting releases the camera. Never retry a missed cue.
    s.guard=setTimeout(()=>{if(this.current===s)this.stop('Torche sans réponse. Phare arrêté.')},1800);
    if(on)s.lit=true;
    try{
      await s.track.applyConstraints({advanced:[{torch:on}]});
      if(!this.valid(s))return;
      clearTimeout(s.guard);
      if(s.track.getSettings().torch!==on)throw new Error('Unconfirmed torch');
      if(on){
        s.count++;
        this.notify('Éteindre · '+s.count+'/'+LIMIT,'');
        s.next=setTimeout(()=>this.switchLight(s,false),ON_MS);
      }else{
        s.lit=false;this.darkUntil=performance.now()+DARK_MS;
        if(s.count===LIMIT){this.stop('Phare terminé. Caméra libérée.');return}
        this.notify('Arrêter le phare','');
        s.next=setTimeout(()=>this.switchLight(s,true),DARK_MS);
      }
    }catch{
      if(this.current===s)this.stop('Commande de la torche non confirmée. Phare arrêté.');
    }
  }
}
