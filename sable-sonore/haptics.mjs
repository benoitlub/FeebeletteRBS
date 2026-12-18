// Optional Web Vibration API channel. No claim of frequency/amplitude control.
export class HapticChannel {
  constructor(){this.enabled=false;this.lastPhase=null;this.lastPulse=-Infinity;}
  get supported(){return typeof navigator!=='undefined'&&typeof navigator.vibrate==='function'}
  start({enabled=false}={}){
    this.stop();this.enabled=Boolean(enabled)&&this.supported;
    return this.enabled;
  }
  update({elapsed, inhaling, remaining}={}){
    if(!this.enabled||!this.supported||!Number.isFinite(elapsed)||typeof inhaling!=='boolean'||document.hidden)return;
    if(remaining<=.5){this.stop();return}
    if(this.lastPhase===inhaling)return;
    this.lastPhase=inhaling;
    if(elapsed-this.lastPulse<1)return;
    this.lastPulse=elapsed;
    try{if(!navigator.vibrate(inhaling?[35,90,35]:[65]))this.enabled=false}catch{this.enabled=false}
  }
  stop(){
    this.enabled=false;this.lastPhase=null;this.lastPulse=-Infinity;
    if(this.supported){try{navigator.vibrate(0)}catch{}}
  }
}
