// Standalone Node test. No real camera, LED, speaker or vibration motor is opened.
import assert from 'node:assert/strict';
import {RotasLamp} from '../phare.mjs';
import {HapticChannel} from '../haptics.mjs';
import {mountEffects} from '../effects.mjs';

let now=0,id=0;
const jobs=new Map(), calls=[], motor=[];
globalThis.window={isSecureContext:true,addEventListener(){}};
globalThis.document={hidden:false};
Object.defineProperty(globalThis,'performance',{value:{now:()=>now},configurable:true});
Object.defineProperty(globalThis,'navigator',{value:{mediaDevices:{},vibrate:v=>{motor.push(v);return true}},configurable:true});
globalThis.setTimeout=(fn,ms)=>{jobs.set(++id,{fn,at:now+ms});return id};
globalThis.clearTimeout=i=>jobs.delete(i);
const flush=()=>new Promise(resolve=>setImmediate(resolve));
async function advance(ms){
  const end=now+ms;
  while(true){
    const job=Array.from(jobs).sort((a,b)=>a[1].at-b[1].at)[0];
    if(!job||job[1].at>end)break;
    jobs.delete(job[0]);now=job[1].at;job[1].fn();await flush();
  }
  now=end;
}
function camera(){
  let lit=false,stopped=false;
  const track={
    readyState:'live',muted:false,
    getCapabilities:()=>({torch:[false,true]}),
    getSettings:()=>({torch:lit,facingMode:'environment'}),
    applyConstraints:async ({advanced})=>{assert.ok(!stopped);lit=advanced[0].torch;calls.push([now,lit])},
    stop(){stopped=true;lit=false}
  };
  return {track,getTracks:()=>[track],getVideoTracks:()=>[track],stopped:()=>stopped,lit:()=>lit}
}
let message='',allowed=true;
const make=()=>new RotasLamp(()=>allowed,(label,msg)=>{message=msg});
let stream=camera(),lamp=make(),requests=0;
function grant(opts){
  requests++;
  assert.equal(opts.audio,false);
  assert.equal(opts.video.facingMode.exact,'environment');
  return Promise.resolve(stream);
}
navigator.mediaDevices.getUserMedia=grant;
assert.equal(lamp.active,false);
document.hidden=true;await lamp.start();document.hidden=false;
allowed=false;await lamp.start();allowed=true;
assert.equal(requests,0);
await lamp.start();await lamp.start();assert.equal(requests,1);
assert.ok(stream.lit());
await advance(160000);
assert.deepEqual(calls,Array.from({length:6},(_,i)=>[[30000*i,true],[30000*i+10000,false]]).flat());
assert.ok(stream.stopped()&&!lamp.active);
assert.equal(jobs.size,0);

stream=camera();lamp=make();
await lamp.start();lamp.stop();assert.ok(stream.stopped()&&!stream.lit());
await lamp.start();assert.ok(!lamp.active);assert.match(message,/repos/);
await advance(20000);
stream=camera();await lamp.start();stream.track.onmute();assert.ok(stream.stopped());
stream=camera();lamp=make();
stream.track.getCapabilities=()=>({torch:[false]});
await lamp.start();assert.ok(stream.stopped()&&!lamp.active);
stream=camera();lamp=make();
stream.track.getSettings=()=>({torch:false});
await lamp.start();assert.ok(stream.stopped()&&!lamp.active);
stream=camera();lamp=make();
stream.track.applyConstraints=()=>new Promise(()=>{});
void lamp.start();await flush();await advance(1801);
assert.ok(stream.stopped()&&!lamp.active);
let approve;
navigator.mediaDevices.getUserMedia=()=>new Promise(resolve=>{approve=resolve});
lamp=make();stream=camera();
const late=lamp.start();lamp.stop();approve(stream);await late;
assert.ok(stream.stopped()&&!lamp.active);
navigator.mediaDevices.getUserMedia=async()=>{throw Object.assign(new Error('Denied'),{name:'NotAllowedError'})};
lamp=make();await lamp.start();assert.match(message,/refusée/);assert.ok(!lamp.active);
assert.equal(jobs.size,0);

const hand=new HapticChannel(), free={name:''}, profiles=new Set();
for(const key of ['bowl','hum','rose','spring','piano','sa','djed','ra','duo']){
  const p=hand.phase(key,free,0).period;
  assert.ok(p>=10);
  assert.equal(hand.phase(key,free,0).level,0);
  assert.equal(hand.phase(key,free,p/2).level,1);
  motor.length=0;hand.start({enabled:true});
  for(let i=0;i<200;i++){
    const elapsed=p*i/100;
    hand.update({key,elapsed,remaining:50,inhaling:hand.phase(key,free,elapsed).up});
  }
  assert.equal(motor.filter(Boolean).length,4);
  profiles.add(JSON.stringify(motor.filter(Boolean)));
  hand.stop();assert.equal(motor.at(-1),0);
}
assert.equal(profiles.size,9);
assert.ok(hand.phase('hum',{name:'Pause douce',scale:1},4).hold);
assert.equal(hand.phase('hum',{name:'Expire',scale:.7},5).level,.7);
assert.equal(hand.phase('keys',free,0).period,12.8);

// Exercise the real consent logic with a minimal UI and the same fake hardware.
const elements=new Map(),events={};
function el(name){
  if(!elements.has(name))elements.set(name,{
    open:false,hidden:false,checked:false,textContent:'',disabled:false,
    classList:{toggle(){}},querySelectorAll:()=>[],setAttribute(){},addEventListener(){},
    insertAdjacentHTML(){},focus(){},click(){this.onclick?.()},close(){this.open=false},showModal(){this.open=true}
  });
  return elements.get(name);
}
document.getElementById=el;
document.addEventListener=(name,action)=>{events[name]=action};
const view=el('aurora'), panel=el('effects');
const controls=mountEffects({pulses:hand,Lamp:RotasLamp,view,reduced:el('media'),refresh(){},wake(){}});
const frame=state=>controls.update(0,300,'bowl',free,state);
el('glow').onclick=()=>{view.open=true;frame('idle')};
el('play').onclick=()=>{frame('starting');frame('playing')};
navigator.mediaDevices.getUserMedia=grant;
requests=0;stream=camera();frame('idle');
el('openEffects').click();el('prepareLamp').click();el('startLamp').click();
assert.equal(requests,0);assert.ok(panel.open&&el('startLamp').disabled);
function confirm(){
  el('wallOK').checked=true;el('wallOK').onchange();el('startLamp').click();
}
confirm();await flush();assert.equal(requests,1);
assert.ok(stream.lit()&&view.open&&!el('lampOff').hidden);
frame('paused');assert.ok(stream.stopped()&&el('lampOff').hidden);
frame('playing');assert.equal(requests,1);
await advance(21000);stream=camera();
el('lightEffects').click();el('prepareLamp').click();confirm();await flush();
assert.ok(stream.lit());
document.hidden=true;events.visibilitychange();
assert.ok(stream.stopped()&&el('lampOff').hidden);
assert.equal(motor.at(-1),0);
console.log('OK · 9 motifs, cycles de lumière, consentement, arrêt, délais, refus, pause et masquage simulés.');
