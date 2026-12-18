// The original instrument owns the clock, stereo mix and breath cycle.
// Do not start a second SoundChannel or requestAnimationFrame loop.
import { showIntro } from './intro.mjs';
import { HapticChannel } from './haptics.mjs';
import { LivingGlyph } from './particles.mjs';
import { EdgeLight } from './edge.mjs';
import { LiquidLight } from './waves.mjs';

function glyphPoints(icon) {
  // Reuse the player's 44-unit SVG paths, including those for the micro-sessions.
  const svg = document.getElementById('i-' + icon);
  const points = [];
  if (svg) {
    for (const shape of svg.children) {
      if (!shape.getTotalLength) continue;
      const length = shape.getTotalLength();
      for (let i = 0; i < length; i += .16) {
        const {x,y} = shape.getPointAtLength(i);
        points.push({x: .5 + (x-22)/56, y: .5 + (y-22)/56});
      }
    }
  }
  return points;
}

function makeLayer(id) {
  const canvas = document.createElement('canvas');
  canvas.id = id;
  canvas.setAttribute('aria-hidden','true');
  document.querySelector('#aurora').append(canvas);
  return canvas;
}

export function mountV2() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const again = document.createElement('button');
  again.className = 'secondary';
  again.textContent = 'Revoir l’introduction';
  again.onclick = () => showIntro({force:true});
  document.querySelector('#aboutTitle').after(again);

  const pulses = new HapticChannel();
  const vibration = document.createElement('input');
  vibration.type = 'checkbox';
  vibration.autocomplete = 'off';
  vibration.checked = false;
  if (pulses.supported) {
    const label = document.createElement('label');
    label.className = 'v2Haptics';
    label.append(vibration,'Vibrations du souffle guidé');
    again.after(label);
  }

  // A direct link to the collection must open one dialog only.
  window.addEventListener('DOMContentLoaded', () => {
    if (location.hash !== '#seances' && !document.querySelector('dialog[open]')) showIntro();
  }, {once:true});

  const view = document.querySelector('#aurora');
  const sand = document.querySelector('#space');
  const artwork = sand.querySelector('#sand');
  let entrance;
  const home = sand.parentElement;
  const caption = document.querySelector('.caption');
  const top = view.querySelector('.lightTitle');
  const close = view.querySelector('.close');
  const foot = view.querySelector('.lightFoot');
  const timer = document.createElement('i');
  timer.setAttribute('aria-hidden','true');
  timer.className='focusTime';
  foot.append(timer);
  top.replaceChildren(document.createTextNode('Fée Belette'));
  close.setAttribute('aria-label','Revenir aux réglages');
  close.title='Revenir aux réglages sans couper le son';
  view.setAttribute('aria-label','Sable sonore · Séance en immersion');
  const hint = foot.querySelector('p');
  const help = document.createElement('p');
  help.textContent='La séance agrandit automatiquement le médaillon. Touche l’écran pour retrouver les commandes. La croix te ramène aux réglages sans couper le son. Lueur permet de revenir à la vue immersive.';
  document.querySelector('#about h3').before(help);

  let running=false, quietAfter=0, wasGuided=false;
  let waves, glyph, edge, icon, last = null, lastAudio = -1, broken = false;
  let resizeNeeded=true;
  const wake = () => {
    quietAfter=performance.now()+3600;
    view.classList.remove('quiet');
  };
  view.addEventListener('pointerdown',wake);
  view.addEventListener('keydown',wake);
  view.addEventListener('focusin',wake);
  view.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse' && (e.movementX||e.movementY))wake();
  });
  const putBack = () => {
    if(sand.parentElement===home || view.open)return;
    entrance?.cancel();
    entrance=undefined;
    home.insertBefore(sand,caption);
    view.classList.remove('quiet','playing');
    last=null;
  };
  view.addEventListener('close',putBack);
  window.addEventListener('resize',()=>{resizeNeeded=true});
  reduced.addEventListener('change',()=>{resizeNeeded=true});
  function enter() {
    // Reparent the existing artwork. The same grains, waves and note transitions
    // are used on both screens, with no second player or hidden sound source.
    const before=sand.getBoundingClientRect();
    view.append(sand);
    const after=sand.getBoundingClientRect();
    // ResizeObserver measures #space. Animate only its child so the dimensions
    // it sees already correspond to the final size of the medallion.
    if(!reduced.matches && artwork.animate && before.width && after.width) {
      const dx=before.x+before.width/2-after.x-after.width/2;
      const dy=before.y+before.height/2-after.y-after.height/2;
      const zoom=Math.min(.83,Math.min(before.width,before.height)/Math.min(after.width,after.height));
      entrance=artwork.animate([
        {transform:'translateX(-50%) translate('+dx+'px,'+dy+'px) scale('+zoom+')',opacity:.68},
        {transform:'translateX(-50%) scale(1)',opacity:1}
      ],{duration:1350,easing:'cubic-bezier(.22,.7,.21,1)'});
    }
    wake();
    resizeNeeded=true;
  }

  function paint(ms,t,duration,shape,breath) {
    if (!edge) {
      edge = new EdgeLight(makeLayer('v2Edge'));
      waves = new LiquidLight(makeLayer('v2Waves'),{grains:740});
      glyph = new LivingGlyph(makeLayer('v2Glyph'),{count:1100});
      top.prepend(glyph.canvas);
    }
    if (!resizeNeeded && last!==null && icon===shape &&
        (lastAudio===t || reduced.matches || ms-last<1000/26)) return;
    if(resizeNeeded){
      const w=view.clientWidth,h=view.clientHeight;
      if(!w||!h)return;
      const density = Math.min(devicePixelRatio || 1, 1.65, 1850 / Math.max(w,h));
      edge.resize(w,h,density);
      waves.canvas.width=Math.round(w*density);
      waves.canvas.height=Math.round(h*density);
      glyph.canvas.width=glyph.canvas.height=112;
      resizeNeeded=false;
      last=null;
    }
    if (icon!==shape){
      const points=glyphPoints(shape);
      if(points.length)glyph.setGlyph(points);
      icon=shape;
    }
    const dt=last===null||!running?0:Math.min(.05,Math.max(0,ms-last)/1000);
    if(last===null||!running||reduced.matches)glyph.transition=1;
    last=ms;
    lastAudio=t;
    const frame={
      dt,
      breath:breath.name?breath.scale:.5-.5*Math.cos(t*Math.PI/8),
      immersion:Math.min(1,t/4,Math.max(0,duration-t)/4)
    };
    timer.style.transform='scaleX('+Math.min(1,t/duration)+')';
    edge.draw(t,frame.breath,reduced.matches);
    if (!reduced.matches) {
      waves.draw(frame);
      glyph.draw(frame);
    }
  }

  return function update(ms,t,duration,key,toneIcon,breath,state) {
    const starting=state==='playing' && !running;
    running=state==='playing';
    const guided=running && vibration.checked && Boolean(breath.name);
    if (guided && !wasGuided) pulses.start({enabled:true});
    if (guided && breath.name!=='Pause douce') {
      pulses.update({elapsed:t,inhaling:breath.name==='Inspire',remaining:duration-t});
    }
    if (!guided && wasGuided) pulses.stop();
    wasGuided=guided;
    // Open only on playback transitions, so dismissing the dialog is persistent
    // while changing a sound, switching to the automatic path, or editing volume.
    if(starting && !view.open && !document.querySelector('dialog[open]'))view.showModal();
    if(!view.open){putBack();return}
    if(sand.parentElement!==view)enter();
    if(starting)wake();
    const isPaused=state==='paused';
    const text=running?'Touche l’écran pour les commandes':isPaused?'Séance en pause':'Écran seul · Sans flash';
    if(hint.textContent!==text)hint.textContent=text;
    view.classList.toggle('playing',running);
    view.classList.toggle('guided',Boolean(breath.name));
    view.classList.toggle('quiet',running && ms>=quietAfter);
    if(broken)return;
    try {
      paint(ms,t,duration,toneIcon||key,breath);
    } catch (error) {
      broken=true;
      for(const layer of [waves,glyph,edge])layer?.canvas.remove();
      console.warn('Lueur · Effets supplémentaires indisponibles',error);
    }
  };
}
