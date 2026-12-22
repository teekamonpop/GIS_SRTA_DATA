import * as T from './vendor/three.module.min.js';

export function animateTong(host, root) {
  const pet = root.querySelector('#pet');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const renderer = new T.WebGLRenderer({alpha:true, antialias:true});
  renderer.setSize(210,238,false);
  const canvas = renderer.domElement;
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-2.25,2.25,2.55,-2.55,.1,40);
  camera.position.set(0,.4,10);
  camera.lookAt(0,0,0);
  scene.add(new T.HemisphereLight(0xfffaff,0xcac2ed,1.65));
  const sun = new T.DirectionalLight(0xffeed6,2.3);
  sun.position.set(-4,6,5); scene.add(sun);
  const rim = new T.DirectionalLight(0xbde6ff,2.5);
  rim.position.set(3,4,-3); scene.add(rim);
  const group = (parent,x=0,y=0,z=0) => {
    const g = new T.Group(); g.position.set(x,y,z); parent.add(g); return g;
  };
  const sphere = new T.SphereGeometry(1,20,14), mats = new Map();
  function ball(p,c,x,y,z,w,h,d) {
    if (!mats.has(c)) mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.64}));
    const m = new T.Mesh(sphere,mats.get(c));
    m.position.set(x,y,z); m.scale.set(w,h,d); p.add(m); return m;
  }
  const fur=0x353241, dark=0x201c29, skin=0xc48c6b, white=0xfffafa;
  const body=group(scene), head=group(body,0,.65,.09);
  ball(body,fur,0,-.77,0,1.04,1.06,.69);
  ball(body,0xff7519,0,-.75,.03,1.06,.86,.7);
  ball(body,0xd7f758,0,-1.05,.04,1.02,.13,.7);
  ball(body,dark,0,-.77,.74,.032,.68,.025);
  ball(head,fur,0,0,0,1.23,1.06,.91);
  const arms=[], legs=[], eyes=[], brows=[];
  for (const i of [-1,1]) {
    ball(body,0xe7ff72,i*.52,-.76,.63,.105,.71,.06).rotation.z=-i*.16;
    const arm=group(body,i*.95,-.39,0);
    arms.push(arm);
    ball(arm,fur,0,-.39,0,.42,.63,.43);
    ball(arm,dark,0,-1,.13,.39,.41,.4);
    for(let j=-1;j<=1;j++)ball(arm,0x534756,j*.18,-1.15,.44,.11,.17,.13);
    const leg=group(body,i*.53,-1.35,0); legs.push(leg);
    ball(leg,fur,0,-.24,0,.46,.49,.46);
    ball(leg,dark,0,-.58,.2,.48,.26,.58);
    ball(head,fur,i*1.16,-.04,0,.32,.37,.23);
    ball(head,skin,i*1.21,-.04,.16,.18,.22,.1);
    ball(head,skin,i*.39,-.09,.72,.56,.5,.23);
    const eye=group(head,i*.44,-.075,.95); eyes.push(eye);
    ball(eye,0x25191b,0,0,0,.135,.17,.09);
    ball(eye,white,-.04,.055,.08,.043,.043,.025);
    brows.push(ball(head,dark,i*.45,.18,.94,.29,.075,.085));
  }
  ball(head,skin,0,-.53,.79,.76,.48,.36);
  ball(head,0x503639,0,-.36,1.1,.34,.18,.14);
  for(const i of [-1,1])ball(head,dark,i*.12,-.38,1.225,.065,.05,.035);
  const mouth=ball(head,0x541e2b,0,-.68,1.14,.29,.055,.045);
  ball(head,white,0,.65,0,1.21,.69,.99);
  ball(head,0xf2f5ff,0,.42,.09,1.4,.14,1.18);
  ball(head,white,0,.83,0,.18,.56,1);
  ball(head,0x912940,0,.78,1,.19,.19,.05);
  ball(head,white,0,.78,1.05,.075,.075,.02);
  const banana=group(body,.55,-.38,1.38);
  for(let j=-4;j<=4;j++)ball(banana,j===4?0x764d17:0xffcf23,j*.12,j*j*.019,0,.14,.13,.115);
  const style=document.createElement('style');
  style.textContent=`
    :host(.live){right:18px;transition:none;will-change:transform}
    :host(.live:not(.small)) #pet{width:108px}
    :host(.live:not(.small)) svg,:host(.small) canvas{display:none}
    canvas{display:block;width:100%;pointer-events:none}
    :host(.live) #bubble{left:auto;right:0}
    :host(.live.near-left) #bubble{left:0;right:auto}
    :host(.live.high) #bubble{top:100%;bottom:auto}
    :host(.live.busy){visibility:hidden}
    :host(.live.hang)::before{content:"";position:absolute;top:-100vh;bottom:77%;left:50%;width:5px;border-radius:5px;background:repeating-linear-gradient(45deg,#9e6731 0 3px,#ffd694 3px 6px);pointer-events:none}
    @media(max-width:650px){:host(.live:not(.small)) #pet{width:77px}}
  `;
  let prev=0, elapsed=0, lastMood='', moodAt=0, pause=false;
  let x=0,y=0,overrideUntil=0,from=0,to=0;
  const updateBusy = e => { pause=e.detail; host.classList.toggle('busy',pause); };
  document.addEventListener('tong-busy',updateBusy);
  function dispose(){
    document.removeEventListener('tong-busy',updateBusy);
    host.classList.remove('live','hang','near-left','high','busy');
    host.style.transform=''; canvas.remove(); style.remove();
    sphere.dispose(); mats.forEach(m=>m.dispose()); renderer.dispose();
  }
  function frame(now){
    if(reduced.matches||renderer.getContext().isContextLost()){dispose();return;}
    requestAnimationFrame(frame);
    if(now-prev<40)return;
    const dt=Math.min(.08,(now-prev)/1000);prev=now;
    if(host.classList.contains('small')){
      host.style.transform='';host.classList.remove('hang');elapsed=0;overrideUntil=0;return;
    }
    if(document.hidden||pause)return;
    const mood=pet.className;
    if(mood!==lastMood){
      moodAt=now;lastMood=mood;
      if(mood==='walk'){from=x;to=x>.5?0:1;overrideUntil=now+1000;}
    }
    const reacting=now-moodAt<1900 && ['wave','mad'].includes(mood);
    const rest=mood==='sleep'||mood==='eat';
    if(!reacting&&!rest&&now>overrideUntil&&!pet.matches(':hover,:focus-visible'))elapsed+=dt;
    const t=now/1000, phase=elapsed%34;
    let walk=false,hang=false;
    const clamp=n=>Math.min(1,Math.max(0,n));
    if(now<overrideUntil){
      x=from+(to-from)*clamp(1-(overrideUntil-now)/1000);y=0;walk=true;
      elapsed=to?10:0;
    }else if(!rest){
      walk=phase>3&&phase<10||phase>23&&phase<30;
      hang=phase>=12&&phase<21;
      x=clamp((phase-3)/7)-clamp((phase-23)/7);
      y=clamp((phase-12)/3)-clamp((phase-18)/3);
    }else y=0;

    const room=Math.max(0,innerWidth-host.offsetWidth-38);
    const height=Math.max(0,innerHeight-host.offsetHeight-145);
    const swing=hang?Math.sin(t*3)*y:0;
    const dx=-x*room+swing*16;
    host.style.transform='translate3d('+dx+'px,'+(-height*y*.72)+'px,0)';
    host.classList.toggle('near-left',x>.5);
    host.classList.toggle('high',y>.62);
    host.classList.toggle('hang',hang);
    const step=Math.sin(t*10), angry=reacting&&mood==='mad';
    body.position.y=(walk||angry?Math.abs(step)*.18:Math.sin(t*2.6)*.045);
    body.rotation.z=angry?step*.13:hang?swing*.29:walk?step*.06:0;
    body.rotation.y=walk?(now<overrideUntil?Math.sign(from-to):phase<11?-1:1)*.68:Math.sin(t*.9)*.14;
    head.rotation.x=mood==='sleep'?.32:Math.sin(t*2)*.05;
    head.rotation.z=reacting?.09:Math.sin(t*1.2)*.045;
    banana.visible=mood==='eat'; banana.position.y=-.4+Math.sin(t*6)*.19;
    mouth.scale.y=angry?.19:mood==='eat'?.09+.055*Math.sin(t*6):.055;
    arms.forEach((a,j)=>{
      const i=j?1:-1;
      eyes[j].scale.y=mood==='sleep'||t%4.8<.14?.09:1;
      brows[j].rotation.z=i*(angry?.45:.14);
      a.rotation.z=hang?i*3.83:angry?-i*(.85+.38*step):reacting&&j?2.25+.36*Math.sin(t*12):banana.visible&&j?-.5:i*.18;
      a.rotation.x=hang?0:angry?-.9:walk?step*i*.63:banana.visible&&j?-1.35:-.12;
      legs[j].rotation.x=walk?step*i*.83:hang?i*.4*step:0;
    });
    renderer.render(scene,camera);
  }
  root.append(style); pet.append(canvas); host.classList.add('live');
  requestAnimationFrame(frame);
}
