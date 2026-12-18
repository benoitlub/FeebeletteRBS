"""Generate temporary local QA pages. Never publish them."""
from pathlib import Path
src='\n'.join(Path('src/'+f+'.js').read_text() for f in ('engine','sessions','synthesis'))
Path("dist/qa.html").write_text("""<!doctype html><meta charset="utf-8"><style>body{background:#292c35;color:white;font:16px sans-serif}iframe{border:0;margin-right:15px;vertical-align:top}aside{display:inline-block;width:405px}</style>
<iframe title="Petit écran" src="./#seances" width="320" height="640"></iframe>
<iframe title="Écran standard" src="./#seances" width="393" height="852"></iframe>
<aside id="out">Vérification stéréo</aside>
<script>"""+src+"""
class Offline {
 constructor(){return new OfflineAudioContext(2,48000*3,48000)}
}
function check(v,text){
 let line=document.createElement("p");line.textContent=(v?'OK ':'ÉCHEC ')+text;line.style.color=v?'aquamarine':'salmon';out.append(line)
}
async function render(tone,auto=false,position=0){
 const inst=new Instrument();inst.ctx=new Offline();inst.bus=inst.ctx.createGain();
 inst.bus.connect(inst.ctx.destination);
 inst.schedule({tone,duration:3,volume:25,auto},position);
 return await inst.ctx.startRendering()
}
function spectral(buf,ch,hz,offset){
 const samples=buf.getChannelData(ch);let a=0,b=0;
 for(let i=0;i<24000;i++){
  const phase=i*hz*2*Math.PI/48000, v=samples[i+Math.round(offset*48000)];
  a+=Math.cos(phase)*v;b+=Math.sin(phase)*v
 }
 return Math.hypot(a,b)/12000
}
function dominant(buf,ch,offset){
 let peak=0,hz=0;
 for(let i=90;i<=264;i+=2){
  let amp=spectral(buf,ch,i,offset);if(amp>peak){hz=i;peak=amp}
 }
 return hz
}
(async()=>{
 for(const [key,f] of [['duo',[190,198]],['sa',[108,108]],['djed',[190,190]],['ra',[198,198]]]){
  const buf=await render(key);
  let l=dominant(buf,0,.7),r=dominant(buf,1,.7);
  check(l===f[0]&&r===f[1],key+' / G '+l+' Hz, D '+r+' Hz');
  if(key==='duo')check(spectral(buf,0,198,.7)<1e-6&&spectral(buf,1,190,.7)<1e-6,'Canaux sans fréquence opposée');
  check(Math.abs(buf.getChannelData(1).at(-1))<.00001,key+' / fondu final')
 }
 for(const tone of ['rose','bare']){
  let buf=await render(tone);
  check(dominant(buf,0,.7)===250&&dominant(buf,1,.7)===244,'250 G, 244 D '+tone)
 }
 for(const tone of ['hum','air','pink','spring','water','bowl','piano','keys']){
  let buf=await render(tone);
  check(buf.getChannelData(0).some(x=>Math.abs(x)>.0005)&&buf.getChannelData(1).some(x=>Math.abs(x)>.0005),'Rendu '+tone)
 }
 const seq=await render('sa',true),tones=[.25,1.25,2.25].map(x=>dominant(seq,0,x));
 check(tones.join(',')==='108,190,198', 'Parcours '+tones);
 check(dominant(await render('sa',true,1.2),0,.1)===190,'Reprise à 190 Hz');
 check(breathe([4,2,6],0).name==='Inspire'&&breathe([4,2,6],4).name==='Pause douce'&&breathe([4,2,6],6).name==='Expire'&&breathe([4,2,6],12).name==='Inspire','Cycle 4 2 6');
 check(volumeFor(0)===0&&volumeFor(100)<=.141,'Niveaux');
})().catch(err=>check(false,String(err)))
</script>""")
