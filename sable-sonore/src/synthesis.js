// Stereo motifs are built locally. The short cyclic buffers bound memory on phones.
const RATE=24000,TAU=2*Math.PI;
function prng(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
function stereo(ctx,seconds){
 const buf=ctx.createBuffer(2,Math.round(seconds*RATE),RATE);
 return {buf,L:buf.getChannelData(0),R:buf.getChannelData(1)}
}
function soften(a,b){
 return Math.max(0,Math.min(1,a,b))
}
function texture(ctx,key){
 const {buf,L,R}=stereo(ctx,12),rng=prng(46783);
 let a=0,b=0,c=0,d=0,e=0,f=0,dc=0;
 for(let i=0;i<L.length;i++){
  const w=rng()*2-1;
  a=.99886*a+.0555179*w;b=.99332*b+.0750759*w;c=.969*c+.153852*w;
  d=.8665*d+.3104856*w;e=.55*e+.5329522*w;f=-.7616*f-.016898*w;
  const p=a+b+c+d+e+f+.5362*w;
  dc+=.003*(p-dc);
  const x=(p-dc)*.078*soften(i/340,(L.length-1-i)/340);
  L[i]=x;R[i]=x
 }
 return buf
}
function bowl(ctx){
 const {buf,L,R}=stereo(ctx,50),rng=prng(2168);
 // The sideband above the principal tone and the modal amplitudes are design choices.
 const modes=[[482.61,.62,14],[489.29,.21,12],[773.15,.22,7.9],[1102.56,.127,5.2],
 [1464.81,.06,2.4],[1870.86,.035,1.2],[207,.044,.14]];
 for(const [hz,vol,life] of modes){
  const step=TAU*hz/RATE,decay=Math.exp(-1/(life*RATE));
  let g=vol;
  for(let i=0;i<L.length&&g>1e-5;i++,g*=decay)L[i]+=Math.sin(i*step)*g
 }
 let tap=0;
 for(let i=0;i<L.length;i++){
  const t=i/RATE;
  if(t<.2)tap=.72*tap+(rng()-.5)*.11;else tap=0;
  let v=(L[i]+tap*Math.exp(-t*45))*soften(t/.012,50-t);
  L[i]=.81*v;R[i]=.81*v
 }
 return buf
}
function voiceCue(ctx){
 const {buf,L,R}=stereo(ctx,10);
 for(let i=0;i<L.length;i++){
  const t=i/RATE,start=t<4,u=start?t:t-4,hz=start?329.6276:246.9417,phi=TAU*hz*u;
  const v=(.335*Math.sin(phi)+.085*Math.sin(2.001*phi)+.045*Math.sin(3*phi))*Math.exp(-u*1.6)*soften(u/.075,((start?4:6)-u)*6);
  L[i]=v;R[i]=v
 }
 return buf
}
function ripples(ctx,key){
 const {buf,L,R}=stereo(ctx,32);
 for(let ch=0;ch<2;ch++){
  const rng=prng(4319+ch*173),arr=ch?R:L;
  let slow=0,fast=0,drift=0,swirl=0;
  for(let i=0;i<L.length;i++){
   let u=i/RATE,noise=rng()*2-1;
   slow+=.081*(noise-slow);fast+=.56*(noise-fast);drift+=.009*(slow-drift);
   swirl=.995*swirl+.005*(rng()-.5);
   const env=.82+.08*Math.sin(u*TAU*3/32+ch)+.095*Math.cos(u*TAU*11/32+ch)+swirl;
   arr[i]=((slow-drift)*.78+(fast-slow)*.16)*env
  }
  for(let j=0;j<1750;j++){
   const off=Math.floor(rng()*(L.length-3400)),hz=440+2300*Math.pow(rng(),1.7),v=.006+.054*rng()**4;
   for(let i=0;i<3200;i++){
    const u=i/RATE;
    arr[off+i]+=v*Math.sin(TAU*hz*u*(1+u*1.28))*Math.exp(-u*49)*soften(i/64,(3200-i)/240)
   }
  }
  // Crossfade a short correlated tail onto the beginning.
  for(let i=0;i<1600;i++){
   const j=L.length-1600+i,a=i/1600;
   arr[j]=arr[j]*Math.cos(a*Math.PI/2)+arr[1600-i]*Math.sin(a*Math.PI/2)
  }
 }
 if(key==='spring'){
  function chirp(at,duration,lo,hi,bend,level,pan,trill){
   const begin=Math.floor(at*RATE),n=Math.floor(duration*RATE);
   let phase=0;
   for(let i=0;i<n;i++){
    const t=i/n,amp=Math.sin(Math.PI*t)**1.55;
    const hz=lo+(hi-lo)*t+bend*Math.sin(t*Math.PI)+trill*Math.sin(t*TAU*4.5);
    phase+=TAU*hz/RATE;
    const v=level*amp*(Math.sin(phase)+.10*Math.sin(phase*2));
    L[begin+i]+=v*(1-pan);R[begin+i]+=v*(1+pan);
    L[begin+i+1776]+=.14*v;R[begin+i+2322]+=.15*v
   }
  }
  for(const [at,pitch,pan] of [[1.45,1,.46],[7.3,.81,-.4],[16.4,.94,.33],[25.5,.87,-.57]]){
   chirp(at,.31,1840*pitch,2390*pitch,530,.061,pan,18);
   chirp(at+.39,.145,2340*pitch,1740*pitch,-190,.056,pan,9);
   chirp(at+.6,.27,1740*pitch,2600*pitch,310,.051,pan,28);
   if(at<10)chirp(at+1.23,.44,2100*pitch,1630*pitch,350,.036,pan,57)
  }
  for(let at of [4.8,12.6,22.4,29.3]){
   for(let k=0;k<4;k++)chirp(at+k*.115,.105,3080-60*k,2560,270,.033-.003*k,-.27,0)
  }
 }
 return buf
}
function tides(ctx,key){
 const {buf,L,R}=stereo(ctx,38.4),rng=prng(109),N=L.length;
 const hz=m=>440*Math.pow(2,(m-69)/12);
 const cache=new Map();
 function note(m,at,level,pan,pulse=false){
  const f=hz(m),id=m+'-'+pulse;
  if(!cache.has(id)){
   const samples=new Float32Array(RATE*(pulse?3:5));
   for(let i=0;i<samples.length;i++){
    let t=i/RATE,w=t*TAU*f,amp=soften(t/(pulse?.18:.018),(samples.length-i)/12000);
    let wave=pulse?
      .5*(Math.sin(TAU*(f-3.335)*t)+Math.sin(TAU*(f+3.335)*t))*Math.exp(-.6*t):
      (Math.sin(w)+.26*Math.sin(1.001*w))*Math.exp(-1.06*t)+.33*Math.sin(w*2.001)*Math.exp(-1.65*t)+
      .14*Math.sin(w*3.007)*Math.exp(-2.9*t)+.052*Math.sin(w*4.016)*Math.exp(-4.3*t);
    samples[i]=wave*amp
   }
   cache.set(id,samples)
  }
  const sample=cache.get(id),start=Math.round(at*RATE);
  for(let i=0;i<sample.length;i++){
   const p=(start+i)%N,v=level*sample[i];
   L[p]+=v*(1-pan);R[p]+=v*(1+pan)
  }
 }
 // Original sixteen-bar miniature in D major. Both versions use identical note timing.
 const parts=[[38,57,61,66],[43,55,59,62],[47,54,57,62],[45,52,59,61],
 [38,54,57,64],[43,55,59,66],[40,55,59,62],[45,52,57,61]];
 const melody=[73,69,66,64,69,71,74,73,76,74,73,69,66,71,64,62];
 for(let bar=0;bar<16;bar++){
  const pos=2.4*bar,chord=parts[bar%8];
  note(chord[0],pos,.174,-.14);note(chord[1],pos+.07,.11,.08);
  note(chord[2],pos+.59,.109,-.15);
  note(chord[3],pos+1.19,.087,.24);
  if(bar%4!==3)note(chord[2],pos+1.82,.044,-.28);
  note(melody[bar],pos+.015+rng()*.06,.135,.17);
  if(bar%2===0)note(melody[bar+1],pos+1.5,.068,-.15);
  if(key==='piano')note(chord[1],pos,.125,0,true)
 }
 for(let i=0;i<N;i++){
  const a=L[i],b=R[i];L[i]=.78*a;R[i]=.78*b;
  R[(i+4630)%N]+=.112*a;L[(i+6900)%N]+=.102*b
 }
 return buf
}
function soundBuffer(ctx,key){
 switch(key){
  case 'rose':case 'pink':return texture(ctx,key);
  case 'bowl':return bowl(ctx);
  case 'hum':case 'air':return voiceCue(ctx);
  case 'spring':case 'water':return ripples(ctx,key);
  case 'piano':case 'keys':return tides(ctx,key);
  default:return null
 }
}
