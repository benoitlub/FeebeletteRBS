const SOUNDS={
 sa:{label:'Boucle Sa',freq:[108,108]},
 djed:{label:'Pilier Djed',freq:[190,190]},
 ra:{label:'Disque de Râ',freq:[198,198]},
 duo:{label:'Duo binaural',freq:[190,198]}
};
const PATH=['sa','djed','ra'];
const PATTERNS={free:null,even:[5,0,5],soft:[4,0,6],fairy:[4,2,6],short:[3,1,4]};
const START={tone:'djed',auto:false,duration:180,breath:'soft',volume:25};
function valid(o){
 return o && Object.hasOwn(SOUNDS,o.tone)&&typeof o.auto==='boolean'&&
 [30,60,180,240,300,420].includes(o.duration)&&Object.hasOwn(PATTERNS,o.breath)&&
 Number.isInteger(o.volume)&&o.volume>=0&&o.volume<=100
}
function stage(cfg,t){
 return cfg.auto?PATH[Math.min(2,Math.floor(t*3/cfg.duration))]:cfg.tone
}
function breathe(pattern,t){
 if(!pattern)return {name:'',scale:0};
 let [a,b,c]=pattern, u=t%(a+b+c);
 if(u<a)return {name:'Inspire',left:Math.ceil(a-u),scale:(1-Math.cos(Math.PI*u/a))*.5};
 if(u<a+b)return {name:'Pause douce',left:Math.ceil(a+b-u),scale:1};
 return {name:'Expire',left:Math.ceil(a+b+c-u),scale:(1+Math.cos(Math.PI*(u-a-b)/c))*.5}
}
function volumeFor(v){return 0.14*(v/100)**1.35}
class Instrument{
 constructor(){this.voices=[];this.ctx=null}
 async unlock(Ctor){
  if(!this.ctx){
   const ctx=this.ctx=new Ctor();
   this.bus=ctx.createGain();this.bus.gain.value=0;
   this.bus.connect(ctx.destination)
  }
  if(this.ctx.state!=='running')await this.ctx.resume();
  if(this.ctx.state!=='running')throw Error('audio')
 }
 get time(){return this.ctx.currentTime}
 volume(v){if(this.ctx)this.bus.gain.setTargetAtTime(volumeFor(v),this.time,.032)}
 sound(key,at,end,fadeIn,fadeOut,offset=0,buffer=null){
  if(end-at<.005)return;
  const ctx=this.ctx, gain=ctx.createGain(),merger=ctx.createChannelMerger(2);
  const dur=end-at, startFade=Math.min(dur*.45,fadeIn), tail=Math.min(dur*.45,fadeOut);
  const level=gain.gain;
  level.setValueAtTime(0,at);
  level.linearRampToValueAtTime(1,at+startFade);
  level.setValueAtTime(1,end-tail);
  level.linearRampToValueAtTime(0,end);
  merger.connect(gain);gain.connect(this.bus);
  const voice={gain,merger,at,end,startFade,tail,nodes:[]};
  this.voices.push(voice);
  const register=(node,delay=0)=>{
   voice.nodes.push(node);
   node.onended=()=>{
    node.disconnect();voice.nodes=voice.nodes.filter(x=>x!==node);
    if(!voice.nodes.length){
     merger.disconnect();gain.disconnect();
     this.voices=this.voices.filter(x=>x!==voice)
    }
   };
   if(node.buffer)node.start(at,delay);else node.start(at);
   node.stop(end+.01)
  }

  // AudioBufferSource preserves both stereo channels. Pure tones use a discrete merger.
  if(buffer){
   const loop=ctx.createBufferSource();loop.buffer=buffer;loop.loop=true;
   loop.connect(gain);register(loop,offset%buffer.duration)
  }
  const theta=key==='rose'||key==='bare';
  const frequencies=theta?[250,244]:SOUNDS[key].freq;
  if(frequencies){
   if(theta){
    const trim=ctx.createGain();trim.gain.value=.29;
    merger.disconnect();merger.connect(trim);trim.connect(gain)
   }
   frequencies.forEach((hz,ch)=>{
    const node=ctx.createOscillator();node.type='sine';node.frequency.value=hz;
    node.connect(merger,0,ch);register(node)
   })
  }
 }
 clear(){
  if(!this.ctx)return;
  const now=this.time;
  for(const v of this.voices.splice(0)){
   const param=v.gain.gain;
   const amp=Math.max(0,Math.min(1,(now-v.at)/v.startFade,(v.end-now)/v.tail));
   param.cancelScheduledValues(now);
   param.setValueAtTime(amp,now);param.linearRampToValueAtTime(0,now+.075);
   v.nodes.forEach(node=>node.stop(now+.08))
  }
 }
 schedule(cfg,elapsed){
  this.clear();
  const isPreset=!cfg.auto&&SOUNDS[cfg.tone].group;
  if(isPreset&&this.cachedKey!==cfg.tone){
   this.buffer=soundBuffer(this.ctx,cfg.tone);
   this.cachedKey=cfg.tone
  }
  const now=this.time;
  this.origin=now-elapsed;this.volume(cfg.volume);
  const sequence=cfg.auto?PATH:[cfg.tone],len=cfg.duration/sequence.length;
  sequence.forEach((key,i)=>{
   const a=i*len,b=a+len;
   if(b<=elapsed)return;
   const attack=key==='bowl' ? .025 : (key==='hum'||key==='air') ? .08 : .46;
   this.sound(key,now+Math.max(0,a-elapsed),now+(b-elapsed),attack,i===sequence.length-1?1.2:.49,
    Math.max(0,elapsed-a),isPreset?this.buffer:null)
  })
 }
}
