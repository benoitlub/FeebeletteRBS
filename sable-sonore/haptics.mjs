// The audio clock drives the same slow cue for the light and for the hand.
// Patterns alternate durations of vibration and silence in milliseconds.
const cues={
  bowl:  [10, [60,85,24],       [25]],
  hum:   [10, [35,90,35],       [65]],
  rose:  [12, [22,70,34],       [40,82,20]],
  spring:[16, [23,100,16,75,22],[38]],
  piano: [12.8,[28,110,28],     [48,110,20]],
  sa:    [16, [28,75,20],       [40]],
  djed:  [16, [34,80,34],       [58]],
  ra:    [16, [20,65,20,65,20], [45]],
  duo:   [16, [24,110,24],      [36,100,18]]
};
const family={air:'hum',bare:'rose',pink:'rose',water:'spring',keys:'piano'};
const cue=key=>cues[family[key]||key]||cues.djed;
export class HapticChannel {
  constructor(){this.enabled=false;this.lastPhase=null;this.lastPulse=-Infinity;}
  get supported(){return typeof navigator!=='undefined'&&typeof navigator.vibrate==='function'}
  phase(key,breath,t) {
    const period=cue(key)[0];
    if(breath.name)return {level:breath.scale,up:breath.name==='Inspire',hold:breath.name==='Pause douce',period:0};
    const part=t%period/period;
    return {level:.5-.5*Math.cos(part*Math.PI*2),up:part<.5,hold:false,period};
  }
  play(key,up){
    if(!this.supported || document.hidden)return false;
    try{return navigator.vibrate(cue(key)[up?1:2].slice())}catch{return false}
  }
  start({enabled=false}={}){
    this.stop();this.enabled=Boolean(enabled)&&this.supported;
    return this.enabled;
  }
  update({elapsed, inhaling, remaining, key='djed'}={}){
    if(!this.enabled||!this.supported||!Number.isFinite(elapsed)||typeof inhaling!=='boolean'||document.hidden)return;
    if(remaining<=.5){this.stop();return}
    const phase=key+':'+inhaling;
    if(this.lastPhase===phase)return;
    this.lastPhase=phase;
    if(elapsed-this.lastPulse<1)return;
    this.lastPulse=elapsed;
    if(!this.play(key,inhaling)){this.enabled=false;return false}
    return true;
  }
  stop(){
    this.enabled=false;this.lastPhase=null;this.lastPulse=-Infinity;
    if(this.supported){try{navigator.vibrate(0)}catch{}}
  }
}
