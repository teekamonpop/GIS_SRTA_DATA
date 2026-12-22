(() => {
  if (document.getElementById('nong-tong')) return;
  const host = document.createElement('div');
  host.id = 'nong-tong';
  document.body.append(host);
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `
  <style>
    :host{position:fixed;right:18px;bottom:96px;z-index:1150;font:14px/1.5 "IBM Plex Sans Thai",Tahoma,sans-serif;color:#30252a;pointer-events:none;transition:right .95s ease-in-out}
    :host(.away){right:calc(100% - 116px)}
    button{font:inherit;cursor:pointer;pointer-events:auto;border:0;padding:0;background:transparent;color:inherit}
    button:focus-visible{outline:3px solid #f4b62a;outline-offset:2px}
    #pet{display:block;width:88px;border-radius:45%;filter:drop-shadow(0 4px 3px #20131d40);touch-action:none;user-select:none;cursor:grab}
    svg{display:block;width:100%;overflow:visible}
    #bubble{position:absolute;bottom:100%;right:2px;background:white;border-radius:17px 17px 3px 17px;padding:11px 15px;width:max-content;max-width:min(224px,calc(100vw - 88px));box-shadow:0 5px 24px #27131b38;overflow-wrap:anywhere}
    :host(.away) #bubble{left:0;right:auto;border-radius:17px 17px 17px 3px}
    strong{display:block;font-size:12px;color:#852e3b;margin-bottom:3px}
    #fold{position:absolute;right:-5px;top:3px;background:white;border-radius:50%;box-shadow:0 2px 8px #0003;width:24px;height:24px;color:#852e3b;font:bold 17px/24px Arial}
    :host(.small) #pet{width:36px;background:#fff;box-shadow:0 2px 8px #0002}
    :host(.small) #fold,:host(.small) #bubble,:host(.small) .body,.banana{display:none}
    :host(.small) .head{transform:translate(-19px,-3px) scale(1.32)}
    .figure,.arm,.eyes,.foot{transform-box:fill-box;transform-origin:center}
    .figure{animation:breathe 3s ease-in-out infinite;transform-origin:bottom}
    .eyes{animation:blink 4.6s infinite}
    .arm{transform-origin:50% 15%}
    .wave .right{animation:wave .38s alternate 6}
    .mad .arm{animation:beat .24s alternate 8}
    .mad .left{animation-direction:alternate-reverse}
    .mad .figure{animation:shake .14s alternate 13}
    .mad .foot,.walk .figure{animation:hop .16s alternate 8}
    .eat .banana{display:block;animation:hop .6s alternate infinite;transform-origin:center}
    .sleep .eyes{animation:none;transform:scaleY(.12)}
    @keyframes breathe{50%{transform:scaleY(.97)}}
    @keyframes blink{0%,93%,98%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
    @keyframes wave{from{transform:rotate(-120deg)}to{transform:rotate(-155deg)}}
    @keyframes beat{to{transform:rotate(var(--angle))}}
    @keyframes shake{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
    @keyframes hop{to{transform:translateY(-5px)}}
    @media(max-width:650px){#pet{width:65px}:host{right:12px;bottom:82px}:host(.away){right:calc(100% - 82px)}}
    @media(prefers-reduced-motion:reduce){:host{transition:none}*{animation:none!important}}
    @media(max-height:480px){:host{bottom:74px}#pet{width:55px}} @media print{:host{display:none}}
    :host(.thrown){right:auto!important;bottom:auto!important;transform:none!important;transition:none!important;width:max-content;height:max-content}
    :host(.thrown.land-left) #bubble{left:0!important;right:auto!important}
    :host(.thrown:not(.land-left)) #bubble{right:0!important;left:auto!important}
    :host(.lifted) #pet{cursor:grabbing}
    :host(.lifted) .arm{transform:rotate(var(--angle))}
    :host(.impact) #pet{transform-origin:bottom;transform:scale(1.12,.73)}
    :host(.impact)::after{content:"";position:absolute;left:3%;bottom:1px;width:94%;height:14px;border:3px solid #ffbd39;border-radius:50%;animation:thud .18s ease-out forwards}
    @keyframes thud{to{opacity:0;transform:scale(1.6,1.4)}}
  </style>
  <div id="bubble" role="status" hidden><strong>กวางตุ้ง · กอริลลาขี้โวยวาย</strong><span></span></div>
  <button id="pet" type="button" aria-label="คุยกับกวางตุ้ง กอริลลาขี้โวยวายจากปัตตานี" title="กวางตุ้ง • ลากแล้วสะบัดได้ทุกทิศ">
  <svg viewBox="0 0 120 139" aria-hidden="true">
    <defs>
      <radialGradient id="fur" cx=".38" cy=".2" r=".83"><stop stop-color="#596071"/><stop offset="1" stop-color="#191925"/></radialGradient>
      <linearGradient id="face" x2="0" y2="1"><stop stop-color="#d5b29a"/><stop offset="1" stop-color="#ac7c66"/></linearGradient>
      <linearGradient id="hat" x2=".3" y2="1"><stop stop-color="white"/><stop offset=".65" stop-color="#f7fafc"/><stop offset="1" stop-color="#bbc8d4"/></linearGradient>
    </defs>
    <g class="figure">
      <g class="body">
        <ellipse cx="60" cy="131" rx="48" ry="5" fill="#231923" opacity=".2"/>
        <g class="foot" fill="url(#fur)"><ellipse cx="39" cy="121" rx="19" ry="12"/><ellipse cx="81" cy="121" rx="19" ry="12"/></g>
        <rect x="21" y="68" width="78" height="54" rx="24" fill="url(#fur)"/>
        <path d="M30 73L46 71 60 97 74 71 90 73 96 114Q60 128 24 114Z" fill="#ff9129" stroke="#853b23" stroke-width="2"/>
        <path d="M38 78L44 117M82 78L76 117M26 104Q60 112 94 104" stroke="#edffac" stroke-width="6" fill="none"/>
        <path d="M60 95V120" stroke="#632e29" stroke-width="3"/>
        <g class="arm left" style="--angle:-74deg"><rect x="6" y="73" width="26" height="46" rx="13" fill="url(#fur)"/><circle cx="18" cy="112" r="13" fill="#373443"/></g>
        <g class="arm right" style="--angle:74deg"><rect x="88" y="73" width="26" height="46" rx="13" fill="url(#fur)"/><circle cx="102" cy="112" r="13" fill="#373443"/></g>
      </g>
      <g class="head">
        <g fill="#ab7967" stroke="#302d39" stroke-width="6"><circle cx="17" cy="54" r="11"/><circle cx="103" cy="54" r="11"/></g>
        <rect x="14" y="14" width="92" height="76" rx="36" fill="url(#fur)"/>
        <path fill="url(#face)" d="M60 46C26 22 17 56 34 65C19 97 101 97 86 65C103 56 94 22 60 46"/>
        <g class="eyes" fill="#221c26"><ellipse cx="43" cy="54" rx="5" ry="6"/><ellipse cx="77" cy="54" rx="5" ry="6"/><g fill="white"><circle cx="44" cy="52" r="2"/><circle cx="78" cy="52" r="2"/></g></g>
        <path d="M32 40L51 48M69 48L88 40" stroke="#322433" stroke-linecap="round" stroke-width="5"/>
        <ellipse cx="60" cy="64" rx="12" ry="7" fill="#49333a"/><path d="M54 63L56 65M66 63L64 65" stroke="#19131c" stroke-width="3" stroke-linecap="round"/>
        <path id="mouth" d="M49 75Q61 82 73 73" fill="#4a2529" stroke="#4a2529" stroke-width="3" stroke-linecap="round"/>
        <path d="M18 30Q20 4 60 3Q100 4 102 30Z" fill="url(#hat)" stroke="#aeb6c4" stroke-width="2"/>
        <path d="M51 24L53 3H67L69 24" fill="white" stroke="#d8dee6" stroke-width="2"/>
        <rect x="10" y="26" width="100" height="10" rx="5" fill="url(#hat)" stroke="#aeb6c4"/>
        <circle cx="60" cy="17" r="6" fill="#852e3b"/><circle cx="60" cy="17" r="2" fill="white"/>
      </g>
      <g class="banana"><path d="M55 80Q82 96 97 73Q94 113 55 86Z" fill="#ffda35" stroke="#996320" stroke-width="2"/><path d="M96 76L100 69" stroke="#64411a" stroke-width="4"/></g>
    </g>
  </svg></button><button id="fold" type="button" aria-label="พับกวางตุ้ง" title="พับกวางตุ้ง">−</button>`;
  const get = s => root.querySelector(s);
  const pet = get('#pet'), bubble = get('#bubble');
  let hide, idle, nap, retreat, eating, last = 0, taps = 0;
  function fold(small) {
    host.classList.toggle('small', small);
    host.classList.remove('away');
    bubble.hidden = true;
    clearTimeout(retreat); clearTimeout(eating);
    pet.className = '';
    pet.setAttribute('aria-label',small ? 'เรียกกวางตุ้งกลับมา' : 'คุยกับกวางตุ้ง กอริลลาขี้โวยวายจากปัตตานี');
    try { localStorage.setItem('tong-fold',small ? '1' : '0'); } catch {}
  }
  function say(text, mood = 'wave') {
    if (host.classList.contains('small')) return;
    clearTimeout(hide);
    pet.className = mood;
    get('#mouth').setAttribute('d', mood === 'mad' ? 'M48 75Q60 69 72 75Q60 91 48 75' : 'M49 75Q61 82 73 73');
    get('span').textContent = text;
    bubble.hidden = false;
    hide = setTimeout(() => { bubble.hidden = true; }, 3700);
  }
  function resetIdle() {
    clearTimeout(idle); clearTimeout(nap);
    if (pet.className === 'sleep' || pet.className === 'eat') pet.className = '';
    idle = setTimeout(() => say('พักกินกล้วยสักลูกก่อนนิ','eat'), 130000);
    nap = setTimeout(() => say('คร่อก… ถึงปัตตานีแล้วปลุกด้วย','sleep'), 240000);
  }
  get('#fold').onclick = () => fold(true);
  const lines = ['พี่หลวง วันนี้ไปวัดที่ไหนกันดี?', 'ผมมาจากปัตตานี กล้วยอยู่ไหนนิ?', 'แลดี ๆ ตะ หมุดอยู่ตรงนี้!', 'เงินเดือนออกเป็นกล้วยได้หม้าย?'];
  // Pointer drag and throw in viewport coordinates.
  const shout = 'โยนกูลงมาทำไหร๋ เย็ดแหม่ม หัวดอ';
  let grab=null, flight=0, suppress=false, recovery=0, returning=null;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const sound=window.speechSynthesis;
  sound?.getVoices();
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  function place(g){
    g.x=clamp(g.x,6,innerWidth-host.offsetWidth-8);
    g.y=clamp(g.y,4,innerHeight-host.offsetHeight-4);
    host.style.left=g.x+'px';host.style.top=g.y+'px';
    host.classList.toggle('land-left',g.x+host.offsetWidth/2<innerWidth/2);
  }
  function restore(){
    clearTimeout(recovery); recovery=0;
    const last=host.getBoundingClientRect();
    host.classList.remove('thrown','land-left','impact','lifted');
    host.style.left='';host.style.top='';
    if(!reducedMotion.matches&&!host.classList.contains('small')){
      const dest=host.getBoundingClientRect();
      returning=host.animate([{translate:(last.left-dest.left)+'px '+(last.top-dest.top)+'px'},{translate:'0px 0px'}],{duration:750,easing:'ease-in-out'});
    }
  }
  function land(complain){
    cancelAnimationFrame(flight);flight=0;grab=null;
    host.classList.remove('impact','lifted');
    if(!complain){restore();return;}
    recovery=setTimeout(restore,2100);
    say(shout,'mad');
    const voice=sound?.getVoices().find(v=>v.localService && /^th(-|_|$)/i.test(v.lang));
    if(voice&&!sound.speaking&&!sound.pending){
      const line=new SpeechSynthesisUtterance(shout);
      line.voice=voice;line.lang=voice.lang;line.rate=1.12;line.pitch=.85;
      sound.speak(line);
    }
  }
  pet.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||grab||flight||host.classList.contains('small'))return;
    suppress=false;
    const rect=host.getBoundingClientRect();
    grab={id:e.pointerId,px:e.clientX,py:e.clientY,left:rect.left,top:rect.top,
      x:rect.left,y:rect.top,vx:0,vy:0,time:e.timeStamp};
    pet.setPointerCapture(e.pointerId);
  });
  pet.addEventListener('pointermove',e=>{
    const g=grab;
    if(!g||g.id!==e.pointerId)return;
    const dx=e.clientX-g.px,dy=e.clientY-g.py;
    if(!suppress&&Math.hypot(dx,dy)<3)return;
    if(!suppress){
      suppress=true;taps=0;clearTimeout(retreat);clearTimeout(eating);
      clearTimeout(recovery);recovery=0;returning?.cancel();
      bubble.hidden=true;pet.className='';host.classList.add('thrown','lifted');
    }
    const dt=Math.max(12,e.timeStamp-g.time)/1000;
    const oldX=g.x,oldY=g.y;
    g.x=g.left+dx;g.y=g.top+dy;place(g);
    g.vx=clamp((g.x-oldX)/dt,-2100,2100);
    g.vy=clamp((g.y-oldY)/dt,-1650,1800);
    g.time=e.timeStamp;
  });
  pet.addEventListener('pointerup',e=>{
    const g=grab;
    if(!g||g.id!==e.pointerId)return;
    grab=null;
    if(!suppress)return;
    if(e.timeStamp-g.time>95)g.vx=g.vy=0;
    if(reducedMotion.matches){g.y=innerHeight;place(g);land(true);return;}
    let last=performance.now(),hit=0,bounced=false;
    function fall(now){
      const dt=clamp((now-last)/1000,0,.035);last=now;
      const floor=innerHeight-host.offsetHeight-4;
      if(hit){
        if(now-hit<175){flight=requestAnimationFrame(fall);return;}
        host.classList.remove('impact');hit=0;
      }
      g.vy+=2700*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;
      if(g.x<6||g.x>innerWidth-host.offsetWidth-8)g.vx*=-.42;
      if(g.y<4)g.vy=Math.abs(g.vy)*.28;
      place(g);
      if(g.y>=floor){
        if(bounced){land(true);return;}
        bounced=true;hit=now;host.classList.add('impact');
        g.vy=-clamp(g.vy*.31,260,650);g.vx*=.32;
      }
      flight=requestAnimationFrame(fall);
    }
    flight=requestAnimationFrame(fall);
  });
  pet.addEventListener('click',e=>{
    if((suppress||flight)&&e.detail!==0){e.stopImmediatePropagation();e.preventDefault();}
  },true);
  function abortLift(){if(grab||flight||recovery)land(false);}
  pet.addEventListener('pointercancel',abortLift);
  pet.addEventListener('lostpointercapture',()=>{if(grab)abortLift();});
  window.addEventListener('blur',abortLift);
  window.addEventListener('resize',abortLift);
  document.addEventListener('tong-busy',abortLift);
  get('#fold').addEventListener('click',abortLift);
  pet.onclick = () => {
    if (host.classList.contains('small')) { fold(false); say('เรียกผมหล่าว!'); return; }
    const now = Date.now();
    taps = now - last < 1300 ? taps + 1 : 1;
    last = now;
    clearTimeout(retreat); clearTimeout(eating);
    if (taps === 1) say(lines[Math.floor(Math.random()*lines.length)]);
    else if (taps < 4) say(taps === 2 ? 'กดทำไหรหล่าว!' : 'โอ๊ย! ผมเป็นลิง ไม่ใช่ปุ่ม Enter!', 'mad');
    else {
      taps = 0;
      say('พอแล้วนิ! ผมไปกินกล้วยดีกว่า','mad');
      retreat = setTimeout(() => {
        host.classList.toggle('away');
        pet.className = 'walk';
        eating = setTimeout(() => say('หรอยอย่างแรง! 🍌','eat'), 1000);
      }, 650);
    }
  };
  try { if (localStorage.getItem('tong-fold') === '1') fold(true); } catch {}
  for (const name of ['keydown','pointerdown','wheel']) document.addEventListener(name, resetIdle, {passive:true});
  resetIdle();
  import("./tong-3d.js?v=drag3").then(m => m.animateTong(host, root)).catch(() => { /* Keep the animated SVG on devices without WebGL. */ });
  say('หวัดดีพี่! ผมกวางตุ้ง จากปัตตานีครับ');
  const reactions = {draw:['แลดี ๆ ตะ ตีแปลงให้ตรงนิ!','wave'],saved:['เออ! บันทึกเรียบร้อย หรอยเลย!','wave'],error:['บันทึกไม่ผ่านหล่าว! ลองเช็กข้อมูลตะ','mad']};
  document.addEventListener('tong-action', e => {
    if (Object.hasOwn(reactions,e.detail)) say(...reactions[e.detail]);
  });
})();
