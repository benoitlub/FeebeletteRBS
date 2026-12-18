// Transparent canvas layer: existing artwork supplies normalized glyph targets.
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
export class LivingGlyph {
  constructor(canvas,{count=2200}={}){
    this.canvas=canvas;this.ctx=canvas.getContext('2d');this.time=0;this.transition=1;
    this.reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
    this.particles=Array.from({length:count},(_,i)=>({x:.5,y:.5,sx:.5,sy:.5,tx:.5,ty:.5,phase:Math.random()*Math.PI*2,r:.4+Math.random()*1.5,depth:Math.random(),color:i%11===0?'#fff5dc':i%7===0?'#75e8d0':'#e9c47d'}));
  }
  setGlyph(points){
    if(!Array.isArray(points)||!points.length||points.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)))throw new TypeError('Expected normalized glyph points');
    this.transition=this.reduced?1:0;
    this.particles.forEach((p,i)=>{const q=points[Math.floor(i*points.length/this.particles.length)];p.sx=p.x;p.sy=p.y;p.tx=clamp(q.x);p.ty=clamp(q.y)});
  }
  draw({dt=1/60,breath=.5,immersion=0}={}){
    dt=Math.max(0,Math.min(.05,dt));this.time+=this.reduced?0:dt;
    this.transition=Math.min(1,this.transition+dt/4);
    const t=this.time,m=ease(this.transition),g=this.ctx,w=this.canvas.width,h=this.canvas.height,s=Math.min(w,h);
    g.clearRect(0,0,w,h);g.save();g.globalCompositeOperation='screen';
    const drift=this.reduced?0:Math.sin(Math.PI*m)*.035;
    for(const p of this.particles){
      p.x=p.sx+(p.tx-p.sx)*m+Math.sin(p.phase+t)*drift;
      p.y=p.sy+(p.ty-p.sy)*m+Math.cos(p.phase+t)*drift;
      const scale=1+.22*clamp(immersion), shimmer=this.reduced?1:.85+.15*Math.sin(t*.8+p.phase);
      const x=w/2+(p.x-.5)*s*scale,y=h/2+(p.y-.5)*s*scale;
      g.globalAlpha=(.25+.65*p.depth)*shimmer;g.fillStyle=p.color;
      g.beginPath();g.arc(x,y,p.r*s/450,0,Math.PI*2);g.fill();
    }
    // Slow peripheral glows; no strobing or full-screen flashes.
    if(immersion>0){
      for(let i=0;i<48;i++){
        const a=i/48*Math.PI*2+(this.reduced?0:t*.045),x=w/2+Math.cos(a)*w*.49,y=h/2+Math.sin(a)*h*.49;
        const r=s*(.018+.016*(.5+.5*Math.sin(i*2.4+t*.3)));
        const glow=g.createRadialGradient(x,y,0,x,y,r);
        glow.addColorStop(0,'rgba(255,249,230,.65)');glow.addColorStop(.2,'rgba(112,229,210,.35)');glow.addColorStop(1,'rgba(45,180,160,0)');
        g.globalAlpha=clamp(immersion)*(.55+.35*clamp(breath));g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2);
      }
    }
    g.restore();
  }
}
