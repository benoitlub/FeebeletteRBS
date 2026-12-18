import {ResonanceEngine} from './resonance.mjs';
import {SoundChannel} from './audio.mjs';
import {HapticChannel} from './haptics.mjs';
import {LivingGlyph} from './particles.mjs';
import {LiquidLight} from './waves.mjs';

export class SableSession {
  constructor({glyphCanvas,waveCanvas,onFrame=()=>{},onStop=()=>{},onWarning=()=>{}}={}){
    if(!glyphCanvas||!waveCanvas||glyphCanvas===waveCanvas)throw new TypeError('Two distinct canvas layers required');
    this.glyph=new LivingGlyph(glyphCanvas);this.waves=new LiquidLight(waveCanvas);
    this.audio=new SoundChannel();this.haptics=new HapticChannel();
    Object.assign(this,{onFrame,onStop,onWarning});this.generation=0;this.clock=null;
  }
  setGlyph(points){this.glyph.setGlyph(points)}
  async start({duration=180,inhale=4,exhale=6,frequency=190,binaural=0,volume=.15,sound=true,vibration=false,light=true}={}){
    this.stop();const token=++this.generation;
    let previous=0;
    const clock=new ResonanceEngine({duration,inhale,exhale,onFrame:frame=>{
      const dt=frame.elapsed-previous;previous=frame.elapsed;
      this.audio.update(frame);this.haptics.update(frame);
      if(light){this.waves.draw({...frame,dt});this.glyph.draw({...frame,dt})}
      this.onFrame(frame);
    },onStop:reason=>{
      this.audio.stop();this.haptics.stop();this.clock=null;
      this.onFrame({immersion:0,remaining:0,elapsed:previous});
      this.onStop(reason);
    }});
    this.clock=clock;
    if(sound){try{await this.audio.start({frequency,binaural,volume})}catch(e){if(token===this.generation)this.onWarning('Audio indisponible',e)}}
    if(token!==this.generation)return false;
    if(document.hidden){this.stop();return false}
    if(vibration&&!this.haptics.start({enabled:true}))this.onWarning('Vibrations indisponibles');
    if(!light){for(const layer of [this.glyph,this.waves])(layer.g||layer.ctx).clearRect(0,0,layer.canvas.width,layer.canvas.height)}
    clock.start();return true;
  }
  stop(){
    ++this.generation;
    const clock=this.clock;this.clock=null;
    this.audio.stop();this.haptics.stop();
    if(clock?.running)clock.stop();
  }
}
