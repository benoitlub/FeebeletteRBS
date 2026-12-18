// Shared monotonic session clock. No UI dependencies or automatic flash.
export class ResonanceEngine {
  constructor({onFrame=()=>{}, onStop=()=>{}, duration=180, inhale=4, exhale=6}={}) {
    if (![duration,inhale,exhale].every(v=>Number.isFinite(v)&&v>0)) throw new RangeError('Invalid timing');
    Object.assign(this,{onFrame,onStop,duration,inhale,exhale});
    this.running=false; this.frame=null; this.elapsed=0;
    this.visibility=()=>{if(document.hidden)this.stop('hidden')};
  }
  start(){
    if(this.running)return;
    this.running=true; this.elapsed=0; this.origin=performance.now();
    document.addEventListener('visibilitychange',this.visibility);
    const tick=(now)=>{
      if(!this.running)return;
      this.elapsed=Math.min(this.duration,Math.max(0,(now-this.origin)/1000));
      const cycle=this.inhale+this.exhale, phase=this.elapsed%cycle;
      const breath=phase<this.inhale?phase/this.inhale:1-(phase-this.inhale)/this.exhale;
      const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
      try {this.onFrame({elapsed:this.elapsed,remaining:this.duration-this.elapsed,breath:smooth(breath),inhaling:phase<this.inhale,immersion:smooth(this.elapsed/5)*smooth((this.duration-this.elapsed)/5)});}
      catch(error){this.stop('error');throw error}
      if(!this.running)return;
      if(this.elapsed>=this.duration)this.stop('complete');
      else this.frame=requestAnimationFrame(tick);
    };
    this.frame=requestAnimationFrame(tick);
  }
  stop(reason='manual'){
    if(!this.running)return;
    this.running=false;cancelAnimationFrame(this.frame);this.frame=null;
    document.removeEventListener('visibilitychange',this.visibility);
    if(typeof navigator.vibrate==='function')navigator.vibrate(0);
    this.onStop(reason);
  }
}
