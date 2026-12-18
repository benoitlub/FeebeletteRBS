// The original instrument owns the clock, stereo mix and breath cycle.
// Do not start a second SoundChannel or requestAnimationFrame loop.
import { showIntro } from './intro.mjs';
import { HapticChannel } from './haptics.mjs';
import { LivingGlyph } from './particles.mjs';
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

  let waves, glyph, icon, last = null, lastAudio = -1, broken = false;
  let wasGuided = false;
  function paint(ms,t,duration,shape,breath,running) {
    if (!waves) {
      waves = new LiquidLight(makeLayer('v2Waves'),{grains:800});
      glyph = new LivingGlyph(makeLayer('v2Glyph'),{count:1500});
    }
    const w = innerWidth, h = innerHeight;
    const density = Math.min(devicePixelRatio || 1, 1.6, 1600 / Math.max(w,h));
    const size = Math.round(Math.min(w*.8,h*.24) * density);
    const changed = waves.canvas.width !== Math.round(w*density)
      || waves.canvas.height !== Math.round(h*density) || glyph.canvas.width !== size;
    if (changed) {
      waves.canvas.width = Math.round(w*density);
      waves.canvas.height = Math.round(h*density);
      glyph.canvas.width = glyph.canvas.height = size;
    }
    if (last !== null && !changed && icon === shape && (lastAudio === t || ms-last < 1000/25)) return;
    if (icon !== shape) {
      const points = glyphPoints(shape);
      if (points.length) glyph.setGlyph(points);
      icon = shape;
    }
    const dt = last === null || !running ? 0 : Math.min(.05,Math.max(0,ms-last)/1000);
    if (last === null || !running) glyph.transition = 1;
    last = ms;
    lastAudio = t;
    const frame = {
      dt,
      breath: breath.name ? breath.scale : .5-.5*Math.cos(t*Math.PI/8),
      immersion: Math.min(1, t/5, Math.max(0,duration-t)/5)
    };
    waves.draw(frame);
    glyph.draw(frame);
  }

  return function update(ms,t,duration,key,toneIcon,breath,running,open) {
    const guided = running && vibration.checked && Boolean(breath.name);
    if (guided && !wasGuided) pulses.start({enabled:true});
    if (guided && breath.name !== 'Pause douce') {
      pulses.update({elapsed:t,inhaling:breath.name === 'Inspire',remaining:duration-t});
    }
    if (!guided && wasGuided) pulses.stop();
    wasGuided = guided;
    if (!open || broken || reduced.matches) {
      last = null;
      return;
    }
    try {
      paint(ms,t,duration,toneIcon || key,breath,running);
    } catch (error) {
      // An unsupported canvas or SVG path must never interrupt the sound or controls.
      broken = true;
      for (const layer of [waves,glyph]) layer?.canvas.remove();
      console.warn('Lueur · Effets supplémentaires indisponibles',error);
    }
  };
}
