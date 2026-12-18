export const INTRO = [
{symbol:'❦',title:'La résonance du vivant',subtitle:'Tout commence par une oscillation.',body:"Dans la cosmologie de la Fée Belette, chaque être possède sa propre signature harmonique. Sable sonore invite à l’explorer."},
{symbol:'△',title:'Le principe ternaire',subtitle:'Entendre. Voir. Ressentir.',body:'Le son, la lumière et les vibrations partagent un même rythme. Trois expressions sensorielles d’une seule expérience.'},
{symbol:'◎',title:'Votre harmonie personnelle',subtitle:'Il n’existe pas de fréquence universelle.',body:'Explorez les tonalités et textures qui vous procurent le plus de confort. Votre harmonie est une préférence personnelle, non un diagnostic.'},
{symbol:'✧',title:'Entre science et imaginaire',subtitle:'Une expérience, pas une prescription.',body:'Inspiré par la psychoacoustique, la perception multisensorielle et la respiration lente. Les correspondances symboliques relèvent de la fiction. Aucun effet thérapeutique spécifique des fréquences proposées n’est établi. Commencez à faible volume. Arrêtez en cas d’inconfort. Aucun flash rapide.'}
];
export function showIntro({force=false}={}){
 const key='sable-sonore-intro-v1';
 try{if(!force&&localStorage.getItem(key))return null}catch{}
 const d=document.createElement('dialog');d.setAttribute('aria-labelledby','sable-intro-title');
 d.style.cssText='max-width:min(420px,85vw);padding:28px;border:1px solid #a68b59;border-radius:22px;background:#09232c;color:#eee5d3;font:16px/1.6 system-ui;box-shadow:0 0 45px #143d44;text-align:center';
 let i=0;const previous=document.activeElement;
 function close(){try{localStorage.setItem(key,'1')}catch{}d.close()}
 function render(){
 d.replaceChildren();
 const add=(tag,txt,style='')=>{const el=document.createElement(tag);el.textContent=txt;el.style.cssText=style;d.append(el);return el};
 add('small','FEUCH INSTITUT · '+(i+1)+' / '+INTRO.length,'letter-spacing:2px;color:#a6c8c4');
 add('div',INTRO[i].symbol,'font:54px Georgia;color:#e8ca91');
 const h=add('h2',INTRO[i].title,'font:28px Georgia;color:#e8ca91');h.id='sable-intro-title';
 add('p',INTRO[i].subtitle,'color:#9ce1d7;font-style:italic');add('p',INTRO[i].body);
 const button=(label,fn)=>{const b=add('button',label,'padding:10px 16px;margin:6px;border:1px solid #a68b59;border-radius:20px;background:#153941;color:#f2dfb6;cursor:pointer');b.type='button';b.onclick=fn;return b};
 if(i>0)button('Précédent',()=>{i--;render()});
 button(i===INTRO.length-1?'Entrer':'Continuer',()=>{if(i===INTRO.length-1)close();else{i++;render()}}).focus();
 button('Passer',close);
 }
 d.addEventListener('close',()=>{d.remove();previous?.focus()},{once:true});
 document.body.append(d);d.showModal();render();return d;
}
