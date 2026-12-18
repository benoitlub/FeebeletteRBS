// Artistic sound synthesis, not a medical treatment.
export class SoundChannel {
  constructor(){this.context=null;this.voices=[];this.master=null;this.level=.15;}
  async start({frequency=190,binaural=0,volume=.15}={}){
    if(!Number.isFinite(frequency)||frequency<40||frequency>1000||!Number.isFinite(binaural)||binaural<0||binaural>30)throw new RangeError('Invalid frequency');
    this.stop();
    const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
    if(!Audio)throw new Error('Web Audio unavailable');
    const ctx=new Audio();this.context=ctx;
    try{await ctx.resume();if(this.context!==ctx)return;
      this.master=ctx.createGain();this.master.gain.value=0;this.master.connect(ctx.destination);
      this.level=Math.max(0,Math.min(.25,Number(volume)||0));
      for(const [hz,pan] of binaural?[[frequency,-1],[frequency+binaural,1]]:[[frequency,0]]){
        const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=hz;gain.gain.value=binaural?.5:1;osc.connect(gain);
        if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;gain.connect(p);p.connect(this.master)}else gain.connect(this.master);
        osc.start();this.voices.push(osc);
      }
      this.master.gain.setTargetAtTime(this.level,ctx.currentTime,.5);
    }catch(e){if(this.context===ctx)this.stop();throw e}
  }
  update({breath=1,immersion=1}={}){
    if(!this.context||!this.master)return;
    const clamp=v=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;
    this.master.gain.setTargetAtTime(this.level*(.65+.35*clamp(breath))*(.2+.8*clamp(immersion)),this.context.currentTime,.15);
  }
  stop(){
    const ctx=this.context,master=this.master,voices=this.voices;
    this.context=null;this.master=null;this.voices=[];
    if(!ctx)return;
    if(master&&ctx.state==='running'){
      const now=ctx.currentTime;master.gain.cancelScheduledValues(now);master.gain.setTargetAtTime(0,now,.04);
      for(const osc of voices){try{osc.stop(now+.25)}catch{}}
      setTimeout(()=>ctx.close().catch(()=>{}),300);
    }else ctx.close().catch(()=>{});
  }
}
