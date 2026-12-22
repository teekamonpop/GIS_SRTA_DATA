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
  const fur=0x292733, dark=0x201c29, skin=0xab7961, white=0xfffafa;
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
    ball(arm,fur,0,-.39,0,.52,.68,.52);
    ball(arm,dark,0,-1,.13,.45,.45,.46);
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
    brows.push(ball(head,dark,i*.45,.16,.98,.35,.115,.11));
  }
  ball(head,skin,0,-.53,.79,.83,.5,.36);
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
  // Survey props share geometry and materials across the field routine.
  const boxGeo=new T.BoxGeometry(), tubeGeo=new T.CylinderGeometry(1,1,1,20);
  function part(p,geo,c,x,y,z,w,h,d) {
    if(!mats.has(c)) mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.48}));
    const m=new T.Mesh(geo,mats.get(c));
    m.position.set(x,y,z); m.scale.set(w,h,d); p.add(m); return m;
  }
  const tube=(p,c,x,y,z,r,h)=>part(p,tubeGeo,c,x,y,z,r,h,r);
  const box=(p,c,...dims)=>part(p,boxGeo,c,...dims);
  const yellow=0xffb409, steel=0xc0d3dc, blue=0x153c56;
  const pole=group(scene);
  tube(pole,dark,0,-.17,0,.062,3.98);
  for(let i=0;i<5;i++) tube(pole,i%2?white:0xf04a25,0,-1.88+i*.31,0,.069,.31);
  tube(pole,steel,0,1.67,0,.1,.32);
  tube(pole,blue,0,1.86,0,.38,.19);
  tube(pole,yellow,0,1.99,0,.44,.15);
  ball(pole,white,0,2.06,0,.43,.13,.43);
  box(pole,dark,-.19,-.25,.12,.56,.7,.15);
  box(pole,0x68eeff,-.19,-.19,.21,.42,.43,.03);
  const led=ball(pole,0x18ff7c,0,1.86,.38,.055,.055,.055);
  const target=ball(scene,0xffcf38,1.36,-2.23,.86,.4,.06,.33);
  const tag=document.createElement('div');
  tag.hidden=true;
  tag.style.cssText='position:absolute;bottom:0;left:50%;transform:translate(-50%,92%);font-size:12px;color:white;padding:3px 8px;border-radius:10px;white-space:nowrap;pointer-events:none';
  root.append(tag);
  const tripod=group(scene,.78,-.19,1.36);
  for(const i of [-1,0,1]){
    const leg=group(tripod,0,0,0);
    leg.rotation.z=i*.39;leg.rotation.x=i?-.06:.38;
    tube(leg,yellow,0,-.65,0,.085,1.3);
    tube(leg,steel,0,-1.54,0,.058,1.05);
    tube(leg,dark,0,-1.15,0,.1,.14);
  }
  tube(tripod,dark,0,0,0,.51,.16);
  const scope=group(tripod);
  box(scope,yellow,0,.21,0,1,.29,.61);
  for(const i of [-1,1])box(scope,yellow,i*.41,.65,0,.18,.88,.55);
  box(scope,dark,0,1.13,0,.95,.1,.32);
  const lens=group(scope,0,.69,0);
  lens.rotation.x=Math.PI/2;
  tube(lens,dark,0,0,0,.33,.9);
  tube(lens,steel,0,.46,0,.29,.08);
  tube(lens,blue,0,.51,0,.235,.06);
  ball(lens,0x6cdcff,-.07,.55,-.08,.09,.03,.08);
  const pad=group(scene,0,-.65,1.32);
  box(pad,dark,0,0,0,1.4,.94,.14);
  box(pad,0x63cdd6,0,0,.08,1.23,.78,.04);
  for(const i of [-1,0,1])box(pad,white,-.14,.2*i,.115,.74,.047,.018);
  const down=new T.Vector3(0,-1,0), aim=new T.Vector3();
  function reach(arm,x,y,z){
    aim.set(x,y,z); body.worldToLocal(aim); aim.sub(arm.position);
    arm.scale.y=Math.min(1.45,Math.max(.7,aim.length()));
    arm.quaternion.setFromUnitVectors(down,aim.normalize());
  }
  const kit={};
  for(const name of ['hammer','tape','drone','paper','dog','coffee','wipe','phone','smoke']) kit[name]=group(scene);
  const {hammer,tape,drone,paper,dog,coffee,wipe,phone,smoke}=kit;
  const stake=group(hammer,1.38,-1.72,1.25);
  tube(stake,steel,0,0,0,.105,1.12);
  tube(stake,0xff4220,0,.54,0,.18,.15);
  const mallet=group(hammer,1,-.42,1.36);
  tube(mallet,0xab602d,0,.25,0,.085,1.23);
  box(mallet,0x344957,0,.88,0,.76,.34,.34);
  const strip=box(tape,yellow,0,-.75,1.51,1,.21,.08);
  const reel=ball(tape,0xff8700,0,-.75,1.51,.38,.38,.23);
  const ticks=Array.from({length:10},()=>box(tape,dark,0,-.79,1.57,.027,.12,.04));
  const craft=group(drone);
  box(craft,white,0,0,0,.76,.3,.51);
  ball(craft,blue,0,-.21,.19,.15,.15,.15);
  const blades=[];
  for(const i of [-1,1]){
    box(craft,steel,i*.52,0,0,.72,.09,.12);
    tube(craft,dark,i*.84,.1,0,.11,.26);
    blades.push(box(craft,dark,i*.84,.25,0,.83,.045,.1));
  }
  box(drone,dark,0,-.77,1.3,1.24,.45,.32);
  for(const i of [-1,1])tube(drone,dark,i*.45,-.42,1.29,.036,.52);
  const sheets=[];
  for(const i of [-1,1]){
    const page=group(paper);sheets.push(page);
    box(page,0xfff1c7,i*.64,0,0,1.26,1.46,.05);
    box(page,0x65b693,i*.74,.15,.04,.62,.67,.025).rotation.z=i*.35;
    box(page,0x468ac2,i*.62,-.27,.07,1.32,.11,.025).rotation.z=i*.32;
  }
  paper.position.set(0,-.77,1.59);
  const tan=0xc86a27;
  ball(dog,tan,0,0,0,.7,.32,.34);
  ball(dog,tan,-.58,.35,0,.45,.44,.4);
  ball(dog,0xffdb9d,-.94,.24,.12,.31,.2,.24);
  ball(dog,dark,-1.19,.3,.18,.105,.095,.1);
  const paws=[];
  for(const i of [-1,1]){
    ball(dog,dark,-.68,.44,i*.34,.064,.072,.055);
    ball(dog,0x763619,-.4,.65,i*.2,.14,.33,.12).rotation.z=-.39;
    for(const j of [-1,1])paws.push(ball(dog,tan,i*.4,-.31,j*.17,.12,.34,.12));
  }
  const tail=ball(dog,tan,.77,.26,0,.12,.49,.12);
  const mug=group(coffee);
  tube(mug,0x922541,0,0,0,.34,.67);
  tube(mug,white,0,.34,0,.36,.07);
  tube(mug,0x553529,0,.38,0,.29,.015);
  ball(mug,0x922541,.35,0,0,.17,.22,.1);
  box(wipe,0xa6efff,0,0,0,.78,.43,.16);
  box(phone,dark,0,0,0,.72,1.13,.15);
  box(phone,0x56beff,0,0,.09,.58,.9,.04);
  for(const i of [-1,1])box(phone,white,i*.05,i*.2,.13,.35,.11,.02);
  const cig=group(smoke);
  box(cig,white,0,0,0,.74,.09,.09);
  const ember=ball(cig,0xff4800,.37,0,0,.07,.07,.07);
  const bin=group(smoke,1.54,-1.86,1.4);
  tube(bin,steel,0,0,0,.34,.71);tube(bin,dark,0,.36,0,.36,.08);
  const puffs=[0,1,2].map(()=>ball(smoke,0xc4cbd2,0,0,0,.07,.1,.07));
  const captions={hammer:'ตอกหมุด',tape:'วัดระยะ',drone:'บินสำรวจ',paper:'ตรวจผังแปลง',dog:'พี่หลวง! หมาไล่!',coffee:'พักกาแฟ',wipe:'ร้อนอย่างแรง!',phone:'ดูมือถือแป๊บนึง',smoke:'แอบสูบอีกแล้ว'};
  let caught='',caughtAt=0;
  function catchBreak(e){
    const a=canvas.dataset.activity;
    if(a!=='phone'&&a!=='smoke')return;
    e.stopImmediatePropagation();
    if(caught)return;
    caught=a;caughtAt=performance.now();
    tag.textContent=a==='phone'?'เก็บแล้วครับพี่!':'ดับแล้วครับพี่!';
  }
  pet.addEventListener('click',catchBreak,true);
  const style=document.createElement('style');
  style.textContent=`
    :host(.live){right:18px;transition:none;will-change:transform}
    :host(.live:not(.small)) #pet{width:124px}
    :host(.live:not(.small)) svg,:host(.small) canvas{display:none}
    canvas{display:block;width:100%;pointer-events:none}
    :host(.live) #bubble{left:auto;right:0}
    :host(.live.near-left) #bubble{left:0;right:auto}

    :host(.live.busy){visibility:hidden}
    @media(max-width:650px){:host(.live:not(.small)) #pet{width:77px}}
  `;
  let prev=0, elapsed=0, lastMood='', moodAt=0, pause=false;
  let x=0,overrideUntil=0,from=0,to=0;
  const updateBusy = e => { pause=e.detail; host.classList.toggle('busy',pause); };
  document.addEventListener('tong-busy',updateBusy);
  function dispose(){
    pet.removeEventListener("click",catchBreak,true);
    document.removeEventListener('tong-busy',updateBusy);
    host.classList.remove('live','near-left','high','busy');
    host.style.transform=''; tag.remove();canvas.remove(); style.remove();
    boxGeo.dispose();tubeGeo.dispose();sphere.dispose(); mats.forEach(m=>m.dispose()); renderer.dispose();
  }
  function frame(now){
    if(reduced.matches||renderer.getContext().isContextLost()){dispose();return;}
    requestAnimationFrame(frame);
    if(now-prev<40)return;
    const dt=Math.min(.08,(now-prev)/1000);prev=now;
    if(host.classList.contains('small')){
      caught='';tag.hidden=true;canvas.dataset.activity='';host.style.transform='';elapsed=0;overrideUntil=0;return;
    }
    if(document.hidden||pause)return;
    const lifted=host.classList.contains('lifted');
    const mood=lifted?'lift':pet.className;
    if(mood!==lastMood){
      moodAt=now;lastMood=mood;
      if(mood==='walk'){from=x;to=x>.5?0:1;overrideUntil=now+1000;}
    }
    const reacting=now-moodAt<1900 && ['wave','mad'].includes(mood);
    const rest=mood==='sleep'||mood==='eat';
    if(!lifted&&!caught&&!reacting&&!rest&&now>overrideUntil&&!pet.matches(':hover,:focus-visible'))elapsed+=dt;
    // Walk a third of the route, lower the pole, observe, then lift before moving.
    const t=now/1000, phase=elapsed%110;
    const local=(phase-56)%6;
    const extra=['dog','hammer','tape','drone','paper','coffee','wipe','phone','smoke'][Math.floor((phase-56)/6)];
    const clamp=n=>Math.min(1,Math.max(0,n));
    const ease=n=>{const u=clamp(n);return u*u*(3-2*u);};
    const field=phase>=1&&phase<34;
    const station=Math.floor((phase-1)/11);
    const legTime=(phase-1)%11, stop=legTime-5;
    const walkingOut=field&&stop<0;
    const returning=phase>=34&&phase<46;
    let walk=false;
    if(lifted){overrideUntil=0;}else if(now<overrideUntil){
      x=from+(to-from)*clamp(1-(overrideUntil-now)/1000);walk=true;
      elapsed=to?34:0;
    }else if(!rest){
      walk=(walkingOut||returning)&&!reacting&&!pet.matches(':hover,:focus-visible');
      x=field?(station+ease(legTime/5))/3:phase<1?0:1-ease((phase-34)/12);
    }

    if(!lifted&&extra==='dog'&&!rest&&now>=overrideUntil)x=ease(1-Math.abs(local-3)/3);
    const room=Math.max(0,innerWidth-host.offsetWidth-38);
    const dx=-x*room;
    if(!host.classList.contains('thrown')) host.style.transform='translate3d('+dx+'px,0,0)';
    host.classList.toggle('near-left',x>.5);
    const step=Math.sin(t*6), angry=reacting&&mood==='mad';
    body.position.y=(walk||angry?Math.abs(step)*.09:Math.sin(t*2.6)*.045);
    body.rotation.z=angry?step*.13:walk?step*.06:0;
    body.rotation.y=walk?(now<overrideUntil?Math.sign(from-to):walkingOut?-1:1)*.68:Math.sin(t*.9)*.14;
    head.rotation.x=mood==='sleep'?.32:Math.sin(t*2)*.05;
    head.rotation.z=reacting?.09:Math.sin(t*1.2)*.045;
    banana.visible=mood==='eat'; banana.position.y=-.4+Math.sin(t*6)*.19;
    mouth.scale.y=angry?.19:mood==='eat'?.09+.055*Math.sin(t*6):.055;
    arms.forEach((a,j)=>{
      const i=j?1:-1;
      eyes[j].scale.y=mood==='sleep'||t%4.8<.14?.09:1;
      brows[j].rotation.z=i*(angry?.64:.35);
      a.scale.y=1; a.rotation.set(0,0,0);
      a.rotation.z=angry?-i*(.85+.38*step):reacting&&j?2.25+.36*Math.sin(t*12):banana.visible&&j?-.5:i*.18;
      a.rotation.x=angry?-.9:walk?step*i*.63:banana.visible&&j?-1.35:-.12;
      legs[j].rotation.x=walk?step*i*.57:0;
    });
    const working=!lifted&&!rest&&!reacting&&now>=overrideUntil;
    const survey=working&&field;
    const sight=working&&phase>=46&&phase<51;
    const note=working&&phase>=51&&phase<56;
    const action=survey?(walkingOut?'carry':stop<1.25?'plant':stop<4?'measure':stop<5?'fixed':'lift')
      :sight?'scope':note?'record':working&&extra?extra:walk?'walk':'idle';
    if(canvas.dataset.activity!==action){
      canvas.dataset.activity=action;
      tag.hidden=!survey||walkingOut;
      if(!tag.hidden){
        tag.textContent='จุด '+(station+1)+' · '+({plant:'ตั้งโพล',measure:'เก็บพิกัด',fixed:'ได้แล้ว ✓',lift:'ถอนโพล'})[action];
        tag.style.background=action==='fixed'?'#126447':'#532231';
      }
    }
    pole.visible=survey; tripod.visible=sight; pad.visible=note;
    target.visible=survey&&!walkingOut&&stop<5.85;
    body.position.x=sight?-.58:survey?-.29:0;
    head.rotation.y=0;led.visible=true;
    if(survey){
      const straight=ease(stop/.75)-ease((stop-5.45)/.55);
      const downAmount=ease((stop-.65)/.6)-ease((stop-5)/.45);
      const read=ease((stop-1.2)/.7)-ease((stop-4.55)/.55);
      const tilt=(1-straight)*(.31+.018*step);
      pole.rotation.z=tilt;
      pole.position.set(1.36-.53*(1-straight),.24-.31*downAmount+.035*step*(1-straight),.86);
      target.scale.setScalar(action==='measure'?1+.17*Math.sin(t*6):1);
      target.material.color.set(stop>=4?0x39ee94:0xffcf38);
      led.visible=action!=='measure'||Math.sin(t*10)>0;
      body.rotation.y=-.36*(1-straight)+.52*straight;
      body.rotation.z-=read*.12;
      head.rotation.y=.25*straight;
      head.rotation.x=.12+.3*read+.07*Math.sin(t*4)*read;
      reach(arms[1],pole.position.x+.46*Math.sin(tilt),pole.position.y-.46,.83);
      if(read>.15)reach(arms[0],.55+.17*Math.sin(t*5),-.41,1.12);
    }
    if(sight){
      scope.rotation.y=Math.sin(t*1.75)*.65;
      lens.rotation.x=Math.PI/2+.18*Math.cos(t*2);
      head.rotation.y=.59; head.rotation.z=-.21;
      body.rotation.y=.36;
      reach(arms[1],.46,.12,1.11);
    }
    if(note){
      head.rotation.x=.32+.08*Math.sin(t*4);
      reach(arms[0],-.69,-.65,1.17);
      reach(arms[1],.25+.29*Math.sin(t*5),-.54+.12*Math.cos(t*8),1.39);
    }
    for(const [name,obj] of Object.entries(kit))obj.visible=name===action;
    if(captions[action]&&!caught){
      tag.hidden=false;tag.textContent=captions[action];tag.style.background='#532231';
    }
    const beat=(Math.sin(t*3)+1)/2;
    if(action==='hammer'){
      const hit=Math.pow(Math.sin(local*2.1),4);
      stake.position.y=-1.68-.055*Math.floor(local*2.1/Math.PI+.5);
      mallet.position.set(.96,-.26-.26*hit,1.28);
      mallet.rotation.z=-.3-2.36*hit;
      reach(arms[1],.96,mallet.position.y,1.2);
      head.rotation.x=.18+.16*hit;
    }else if(action==='tape'){
      const w=.55+2.45*Math.sin(local*Math.PI/6);
      strip.scale.x=w;reel.position.x=w/2;
      ticks.forEach((m,i)=>m.position.x=(i/10-.5)*w);
      for(const i of [0,1])reach(arms[i],(i-.5)*w,-.75,1.22);
      head.rotation.x=.32;
    }else if(action==='drone'){
      const flight=Math.sin(local*Math.PI/6);
      craft.position.set(1.25*Math.cos(local*1.3),-1.78+3.88*flight,1.66);
      craft.rotation.z=.1*Math.sin(t*4);
      blades.forEach(m=>m.rotation.y=t*43);
      head.rotation.x=.26-.58*flight;
      for(const i of [0,1])reach(arms[i],i-.5,-.83,1.19);
    }else if(action==='paper'){
      const open=Math.min(1,local,6-local);
      sheets.forEach((page,i)=>page.rotation.y=(i?1:-1)*(1.42-open*1.21));
      for(const i of [0,1])reach(arms[i],(i?1:-1)*(.25+.98*open),-.74,1.28);
      head.rotation.x=.31;head.rotation.y=.32*Math.sin(t*2);
    }else if(action==='dog'){
      const run=Math.sin(t*17);
      const dir=local<3?1:-1;
      body.position.x=-.81*dir;body.position.y=Math.abs(run)*.19;
      body.rotation.y=-dir*.93;head.rotation.y=dir*(.64+.54*beat);
      mouth.scale.y=.22;
      dog.position.set(1.25*dir,-1.63+.27*Math.abs(run),1.31);
      dog.rotation.y=dir===1?.24:Math.PI-.24;
      tail.rotation.z=-.75+.46*run;
      paws.forEach((m,i)=>m.rotation.z=(i%2?1:-1)*run);
      legs.forEach((m,i)=>m.rotation.x=(i?1:-1)*run);
      arms.forEach((m,i)=>m.rotation.x=(i?-1:1)*run);
    }else if(action==='coffee'){
      body.position.y=-.4;legs.forEach(m=>m.rotation.x=-1.35);
      mug.position.set(.8-.69*beat,-1.07+.56*beat,1.53);
      mug.rotation.z=.53*beat;head.rotation.x=-.17*beat;
      reach(arms[1],mug.position.x+.22,mug.position.y,1.25);
    }else if(action==='wipe'){
      wipe.position.set(.74*Math.sin(t*4),.9,1.39);
      head.rotation.z=.15*Math.sin(t*4);
      reach(arms[1],wipe.position.x,.79,1.16);
    }else if(action==='phone'){
      const hide=caught?ease((now-caughtAt)/390):ease((local-5.45)/.55);
      phone.position.set(.32+.48*hide,-.49-1.15*hide,1.51);
      phone.scale.setScalar(1-hide);
      head.rotation.x=.4*(1-hide);
      reach(arms[1],phone.position.x+.23,phone.position.y,1.28);
      reach(arms[0],.12,-.62+.15*Math.sin(t*8),1.41);
    }else if(action==='smoke'){
      const drop=caught?ease((now-caughtAt)/490):ease((local-5.35)/.65);
      cig.position.set(.45+1.09*drop,-.03-1.68*drop,1.48);
      cig.rotation.z=-1.56*drop;ember.visible=drop<.06;cig.visible=drop<.9;
      reach(arms[1],cig.position.x,cig.position.y,1.2);
      puffs.forEach((m,i)=>{const u=(t+i/3)%1;m.visible=drop===0;m.position.set(.86+.21*Math.sin(u*5),u*1.26,1.52);m.scale.setScalar(.105*(1-u));});
    }
    if(caught&&now-caughtAt>560){elapsed+=6-local;caught='';}
    if(lifted){
      tag.hidden=true;canvas.dataset.activity='lift';
      body.rotation.y=0;body.rotation.z=.11*Math.sin(t*8);
      mouth.scale.y=.21;
      arms.forEach((arm,j)=>arm.rotation.z=(j?1:-1)*(2.47+.19*Math.sin(t*13)));
      legs.forEach((leg,j)=>leg.rotation.x=(j?1:-1)*.72*Math.sin(t*15));
    }
    if(host.classList.contains('impact')){
      canvas.dataset.activity='impact';
      body.position.y=-.28;body.rotation.z=.09;
      head.rotation.x=.47;mouth.scale.y=.27;
      arms.forEach((a,j)=>{a.rotation.set(-.25,0,(j?1:-1)*1.38);});
      legs.forEach((leg,j)=>leg.rotation.set(-1.12,0,(j?1:-1)*.92));
      eyes.forEach(eye=>eye.scale.y=.08);
    }else legs.forEach(leg=>leg.rotation.z=0);
    renderer.render(scene,camera);
  }
  root.append(style); pet.append(canvas); host.classList.add('live');
  requestAnimationFrame(frame);
}
