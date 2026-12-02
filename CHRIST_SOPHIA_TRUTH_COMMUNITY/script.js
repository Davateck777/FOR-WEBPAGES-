/* =====================================================================
   SHARED SCRIPT — runs on every page. Each module no-ops if its
   section isn't on the current page.

   CONFIG — edit these 5 lines once and the whole site is live.
   Get form IDs at https://formspree.io  (New Form -> copy the endpoint id)
   ===================================================================== */
const CONFIG = {
  WHATSAPP_GROUP_LINK : "https://chat.whatsapp.com/REPLACE_WITH_YOUR_GROUP_INVITE_CODE",
  FORM_CONTACT : "https://formspree.io/f/REPLACE_CONTACT_FORM_ID", // name + email + whatsapp
  FORM_POST    : "https://formspree.io/f/REPLACE_POST_FORM_ID",    // "post valuable info"
  FORM_COMMENT : "https://formspree.io/f/REPLACE_COMMENT_FORM_ID", // comments
  FORM_SESSION : "https://formspree.io/f/REPLACE_SESSION_FORM_ID"  // visitor-session tracking
};

const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
/* per-page key so each page keeps its own comments + likes */
const PAGE = (location.pathname.split('/').pop() || 'index.html').replace('.html','');
const store = {
  get:(k,d)=>{try{return JSON.parse(localStorage.getItem('mwc_'+k)) ?? d}catch(e){return d}},
  set:(k,v)=>{try{localStorage.setItem('mwc_'+k,JSON.stringify(v))}catch(e){}}
};
const pkey = k => PAGE+'_'+k;
function toast(msg){const t=$('#toast'); if(!t)return;
  t.textContent=msg;t.classList.add('show');
  clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),3200);}

/* wire endpoints from CONFIG */
if($('#contactForm')) $('#contactForm').action = CONFIG.FORM_CONTACT;
if($('#postForm'))    $('#postForm').action    = CONFIG.FORM_POST;
if($('#commentForm')) $('#commentForm').action = CONFIG.FORM_COMMENT;
if($('#waLink'))      $('#waLink').href        = CONFIG.WHATSAPP_GROUP_LINK;

/* ========== 1. HERO COUNTER (gender-gap page) ========== */
(function(){
  const el=$('#countMen'); if(!el)return;
  let n=0; const target=42, step=target/60;
  const t=setInterval(()=>{n+=step; if(n>=target){n=target;clearInterval(t)}
    el.textContent=Math.round(n);},18);
})();

/* ========== 2. HERO PARTICLE CANVAS ========== */
(function(){
  const c=$('#fx'); if(!c)return;
  const x=c.getContext('2d'); let w,h,pts=[];
  function size(){w=c.width=c.offsetWidth*devicePixelRatio;h=c.height=c.offsetHeight*devicePixelRatio;
    const n=Math.min(70,Math.round(w*h/90000)); pts=[...Array(n)].map(()=>({
      x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,
      r:(Math.random()*2+1)*devicePixelRatio, m:Math.random()<.503}));}
  function loop(){x.clearRect(0,0,w,h);
    for(let i=0;i<pts.length;i++){const p=pts[i];p.x+=p.vx;p.y+=p.vy;
      if(p.x<0||p.x>w)p.vx*=-1; if(p.y<0||p.y>h)p.vy*=-1;
      for(let j=i+1;j<pts.length;j++){const q=pts[j],d=Math.hypot(p.x-q.x,p.y-q.y);
        if(d<120*devicePixelRatio){x.strokeStyle=`rgba(120,150,230,${.13*(1-d/(120*devicePixelRatio))})`;
          x.lineWidth=devicePixelRatio;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke();}}
      x.fillStyle=p.m?'rgba(79,140,255,.85)':'rgba(255,111,174,.85)';
      x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill();}
    requestAnimationFrame(loop);}
  size();addEventListener('resize',size);loop();
})();

/* ========== 3. 100-PEOPLE DOT GRID ========== */
(function(){
  const box=$('#dots'); if(!box)return;
  let html='';
  for(let i=0;i<100;i++){html+=`<span style="animation-delay:${i*14}ms">${i<50?'👨':'👩'}</span>`;}
  box.innerHTML=html;
})();

/* ========== 4. SCROLL REVEAL ========== */
(function(){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
  $$('.reveal').forEach(e=>io.observe(e));
})();

/* ========== 5. SLIDER ========== */
(function(){
  const track=$('#slideTrack'); if(!track)return;
  const slides=$$('.slide'), nav=$('#dotsNav');
  slides.forEach((_,i)=>{const b=document.createElement('button');b.onclick=()=>go(i);nav.appendChild(b)});
  const btns=[...nav.children];
  function go(i){const s=slides[i];track.scrollTo({left:s.offsetLeft-track.offsetLeft-12,behavior:'smooth'})}
  function sync(){const c=track.scrollLeft+track.clientWidth/2;
    let best=0,bd=1e9;slides.forEach((s,i)=>{const d=Math.abs(s.offsetLeft+s.clientWidth/2-track.offsetLeft-c);
      if(d<bd){bd=d;best=i}});btns.forEach((b,i)=>b.classList.toggle('on',i===best));return best;}
  track.addEventListener('scroll',()=>{clearTimeout(track._t);track._t=setTimeout(sync,60)});
  if($('#next')) $('#next').onclick=()=>go(Math.min(slides.length-1,sync()+1));
  if($('#prev')) $('#prev').onclick=()=>go(Math.max(0,sync()-1));
  addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&$('#next'))$('#next').click();if(e.key==='ArrowLeft'&&$('#prev'))$('#prev').click()});
  sync();
})();

/* ========== 6. "BARE BRANCHES" SIMULATOR (gender-gap page) ========== */
(function(){
  const c=$('#sim'); if(!c)return;
  const x=c.getContext('2d'); let w,h,agents=[];
  const rRatio=$('#rRatio'), rJobs=$('#rJobs');
  function size(){w=c.width=c.offsetWidth*devicePixelRatio;h=c.height=c.offsetHeight*devicePixelRatio;}
  function build(){
    const ratio=+rRatio.value, jobs=+rJobs.value, N=220;
    const males=Math.round(N*ratio/(ratio+100));
    agents=[...Array(N)].map((_,i)=>{
      const male=i<males;
      const bare=male && Math.random()*100 > jobs;
      return {x:Math.random()*w,y:Math.random()*h,
        vx:(Math.random()-.5)*(bare?1.8:.6)*devicePixelRatio,
        vy:(Math.random()-.5)*(bare?1.8:.6)*devicePixelRatio,
        r:(bare?3.2:2.4)*devicePixelRatio, male, bare};
    });
    const surplus=males-(N-males), bare=agents.filter(a=>a.bare).length;
    $('#oRatio').textContent=ratio; $('#oJobs').textContent=jobs;
    $('#mSurplus').textContent=Math.max(0,surplus);
    $('#mBare').textContent=bare;
    const score=bare/N*100 + Math.max(0,surplus)/N*60;
    const lab = score>42?'Severe':score>30?'High':score>18?'Elevated':'Low';
    const el=$('#mRisk'); el.textContent=lab;
    el.style.color = score>42?'#ff5d5d':score>30?'#ffa23d':score>18?'#ffc247':'#5be5a3';
  }
  function loop(){
    x.clearRect(0,0,w,h);
    agents.forEach(a=>{
      a.x+=a.vx;a.y+=a.vy;
      if(a.x<a.r||a.x>w-a.r)a.vx*=-1; if(a.y<a.r||a.y>h-a.r)a.vy*=-1;
      if(a.bare){x.shadowBlur=12*devicePixelRatio;x.shadowColor='#ff5d5d';x.fillStyle='#ff5d5d';}
      else {x.shadowBlur=0;x.fillStyle=a.male?'#4f8cff':'#ff6fae';}
      x.beginPath();x.arc(a.x,a.y,a.r,0,7);x.fill();
    });
    x.shadowBlur=0;
    requestAnimationFrame(loop);
  }
  size();build();loop();
  addEventListener('resize',()=>{size();build()});
  [rRatio,rJobs].forEach(r=>r&&r.addEventListener('input',build));
})();

/* ========== 6b. HEARTBEAT / FLATLINE CANVAS (Christa Pike page) ========== */
(function(){
  const c=$('#pulse'); if(!c)return;
  const x=c.getContext('2d'); let w,h,t=0,trail=[];
  function size(){w=c.width=c.offsetWidth*devicePixelRatio;h=c.height=c.offsetHeight*devicePixelRatio;trail=[];}
  function beat(p){
    const cyc=p%140;
    if(cyc<4)  return -cyc*5;
    if(cyc<10) return -20+(cyc-4)*9;
    if(cyc<16) return 34-(cyc-10)*11;
    if(cyc<22) return -32+(cyc-16)*5.4;
    return 0;
  }
  function loop(){
    t+=1.6*devicePixelRatio;
    const amp = (Math.sin(t/260)*0.5+0.5)*0.9+0.1;
    trail.push({x:(t%w), y:h/2 - beat(t/1.6)*amp*devicePixelRatio});
    if(trail.length>Math.round(w/(1.6*devicePixelRatio))) trail.shift();
    x.clearRect(0,0,w,h);
    x.strokeStyle='rgba(255,255,255,.06)';x.lineWidth=devicePixelRatio;
    x.beginPath();x.moveTo(0,h/2);x.lineTo(w,h/2);x.stroke();
    x.lineWidth=2*devicePixelRatio;x.lineJoin='round';
    x.shadowBlur=10*devicePixelRatio;x.shadowColor='#ff5d5d';
    x.strokeStyle='#ff5d5d';x.beginPath();
    let started=false;
    for(let i=1;i<trail.length;i++){
      if(trail[i].x < trail[i-1].x){started=false;continue}
      if(!started){x.moveTo(trail[i].x,trail[i].y);started=true}
      else x.lineTo(trail[i].x,trail[i].y);
    }
    x.stroke();x.shadowBlur=0;
    requestAnimationFrame(loop);
  }
  size();addEventListener('resize',size);loop();
})();

/* ========== 6c. LIFE PATH & RISK SIMULATOR (gen-z page) ========== */
(function(){
  const c=$('#pathCanvas'); if(!c)return;
  const x=c.getContext('2d'); let w,h;
  const slRisk=$('#slRisk'), slMoat=$('#slMoat');
  function size(){w=c.width=c.offsetWidth*devicePixelRatio;h=c.height=c.offsetHeight*devicePixelRatio;}
  
  function updateOutputs(risk, moat){
    if($('#valRisk')) $('#valRisk').textContent = risk + '%';
    if($('#valMoat')) $('#valMoat').textContent = moat + '%';
    const defNW = Math.round(18000 + (100 - risk) * 50);
    const sovNW = Math.round(15000 + Math.pow(risk, 2.1) * (moat / 40) * 18);
    const freedom = Math.round(risk * 0.45 + moat * 0.55);
    if($('#outDefault')) $('#outDefault').textContent = '$' + defNW.toLocaleString();
    if($('#outSovereign')) $('#outSovereign').textContent = '$' + sovNW.toLocaleString();
    if($('#outFreedom')) $('#outFreedom').textContent = freedom + ' / 100';
  }

  function draw(){
    if(!slRisk||!slMoat) return;
    const risk=+slRisk.value, moat=+slMoat.value;
    updateOutputs(risk, moat);
    x.clearRect(0,0,w,h);

    // Grid lines
    x.strokeStyle='rgba(255,255,255,0.05)';
    x.lineWidth=devicePixelRatio;
    for(let i=1;i<5;i++){
      const y = h * (i/5);
      x.beginPath();x.moveTo(40*devicePixelRatio,y);x.lineTo(w-20*devicePixelRatio,y);x.stroke();
    }

    // Default Treadmill Line (Gray / Stagnant)
    x.strokeStyle='#64748b';
    x.lineWidth=2.5*devicePixelRatio;
    x.beginPath();
    const startY = h * 0.75;
    x.moveTo(40*devicePixelRatio, startY);
    for(let t=0; t<=10; t++){
      const px = 40*devicePixelRatio + (t/10)*(w - 60*devicePixelRatio);
      const py = startY - (t * 2.8 * devicePixelRatio) + Math.sin(t*1.5)*3*devicePixelRatio;
      x.lineTo(px, py);
    }
    x.stroke();

    // Sovereign Unconventional Curve (Vibrant Gold/Green)
    x.strokeStyle='#25d366';
    x.lineWidth=3.5*devicePixelRatio;
    x.shadowBlur=12*devicePixelRatio;
    x.shadowColor='rgba(37,211,102,0.6)';
    x.beginPath();
    x.moveTo(40*devicePixelRatio, startY);
    for(let t=0; t<=10; t++){
      const px = 40*devicePixelRatio + (t/10)*(w - 60*devicePixelRatio);
      // early dip/exploration, then exponential compounding
      const dip = (t < 3) ? (t * 5 * devicePixelRatio) : 0;
      const comp = (t >= 3) ? Math.pow(t - 2.5, 2.2) * (risk/40) * (moat/50) * 2.2 * devicePixelRatio : 0;
      const py = Math.max(20*devicePixelRatio, startY + dip - comp);
      x.lineTo(px, py);
    }
    x.stroke();
    x.shadowBlur=0;

    // Labels
    x.fillStyle='#94a3b8';
    x.font=`${11*devicePixelRatio}px Inter,sans-serif`;
    x.fillText('Year 0', 40*devicePixelRatio, h - 8*devicePixelRatio);
    x.fillText('Year 5', w/2 - 15*devicePixelRatio, h - 8*devicePixelRatio);
    x.fillText('Year 10', w - 50*devicePixelRatio, h - 8*devicePixelRatio);

    x.fillStyle='#94a3b8';
    x.fillText('Default 9-to-5 Escalator', 50*devicePixelRatio, startY - 14*devicePixelRatio);
    x.fillStyle='#25d366';
    x.fillText('Sovereign Compounding Path 🚀', w - 210*devicePixelRatio, 35*devicePixelRatio);
  }

  size();draw();
  addEventListener('resize',()=>{size();draw();});
  [slRisk,slMoat].forEach(s=>s&&s.addEventListener('input',draw));
})();

/* ========== 6d. COLLECTIVE ACTION & 3D CHESSBOARD SIMULATOR (elite-coordination page) ========== */
(function(){
  const c=$('#coordCanvas'); if(!c)return;
  const x=c.getContext('2d'); let w,h;
  const slSol=$('#slSolidarity'), slFrac=$('#slFracture');
  let nodes=[];

  function size(){
    w=c.width=c.offsetWidth*devicePixelRatio;
    h=c.height=c.offsetHeight*devicePixelRatio;
    initNodes();
  }

  function initNodes(){
    nodes=[];
    // 6 Elite nodes (tight golden cluster at top)
    for(let i=0;i<6;i++){
      const angle = (i/6)*Math.PI*2;
      nodes.push({
        elite:true,
        cx: w*0.8 + Math.cos(angle)*28*devicePixelRatio,
        cy: h*0.28 + Math.sin(angle)*28*devicePixelRatio,
        x:0, y:0, vx:(Math.random()-.5)*0.3, vy:(Math.random()-.5)*0.3,
        r:4.5*devicePixelRatio, color:'#ffc247'
      });
    }
    // 50 Public nodes
    for(let i=0;i<45;i++){
      nodes.push({
        elite:false,
        x: Math.random()*w*0.6 + 20*devicePixelRatio,
        y: Math.random()*h*0.7 + h*0.15,
        vx:(Math.random()-.5)*0.8, vy:(Math.random()-.5)*0.8,
        r:2.6*devicePixelRatio,
        group: i%3 // 3 divided identity tribes
      });
    }
  }

  function updateOutputs(sol, frac){
    if($('#valSolidarity')) $('#valSolidarity').textContent = sol + '%';
    if($('#valFracture')) $('#valFracture').textContent = frac + '%';
    const elitePower = 96;
    const publicPower = Math.round(Math.max(5, (sol * 1.2) - (frac * 0.75)));
    const risk = publicPower > 65 ? 'Low (Solidarity Held)' : publicPower > 35 ? 'Moderate' : 'Extreme';
    if($('#outEliteCoord')) $('#outEliteCoord').textContent = elitePower + '%';
    if($('#outPublicPower')) $('#outPublicPower').textContent = publicPower + '%';
    if($('#outCaptureRisk')) {
      const el = $('#outCaptureRisk');
      el.textContent = risk;
      el.style.color = publicPower > 65 ? '#5be5a3' : publicPower > 35 ? '#ffc247' : '#ff5d5d';
    }
  }

  function loop(){
    x.clearRect(0,0,w,h);
    const sol = slSol ? +slSol.value : 40;
    const frac = slFrac ? +slFrac.value : 70;
    updateOutputs(sol, frac);

    // 1. Draw Elite Cluster Connections (Frictionless / 100% interconnected)
    const elites = nodes.filter(n=>n.elite);
    x.strokeStyle='rgba(255,194,71,0.5)';
    x.lineWidth=1.5*devicePixelRatio;
    for(let i=0;i<elites.length;i++){
      for(let j=i+1;j<elites.length;j++){
        x.beginPath();x.moveTo(elites[i].cx, elites[i].cy);x.lineTo(elites[j].cx, elites[j].cy);x.stroke();
      }
    }

    // 2. Public Nodes Logic
    const publics = nodes.filter(n=>!n.elite);
    publics.forEach(p=>{
      p.x += p.vx * (1 + frac/80);
      p.y += p.vy * (1 + frac/80);
      if(p.x < 15*devicePixelRatio || p.x > w*0.65) p.vx*=-1;
      if(p.y < 15*devicePixelRatio || p.y > h - 15*devicePixelRatio) p.vy*=-1;

      // Draw horizontal solidarity links if solidarity > threshold
      const linkDist = (sol / 100) * 75 * devicePixelRatio;
      publics.forEach(q=>{
        if(p===q) return;
        const dist = Math.hypot(p.x-q.x, p.y-q.y);
        const sameGroup = p.group === q.group;
        if(dist < linkDist && (sameGroup || frac < 40)){
          x.strokeStyle = sameGroup ? 'rgba(79,140,255,0.25)' : 'rgba(255,111,174,0.18)';
          x.lineWidth = devicePixelRatio;
          x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke();
        }
      });

      // Render node
      x.fillStyle = p.group===0?'#4f8cff':p.group===1?'#ff6fae':'#a78bfa';
      x.beginPath();x.arc(p.x,p.y,p.r,0,Math.PI*2);x.fill();
    });

    // Render Elite nodes
    elites.forEach(e=>{
      x.shadowBlur=10*devicePixelRatio;x.shadowColor='#ffc247';
      x.fillStyle='#ffc247';
      x.beginPath();x.arc(e.cx,e.cy,e.r,0,Math.PI*2);x.fill();
    });
    x.shadowBlur=0;

    // Visual labels
    x.fillStyle='#ffc247';
    x.font=`bold ${11*devicePixelRatio}px Sora,sans-serif`;
    x.fillText('⚡ The 0.01% (Frictionless Coordination)', w*0.58, h*0.14);

    x.fillStyle='#94a3b8';
    x.fillText('👥 99% Multitude (Subject to Divide & Rule)', 20*devicePixelRatio, h*0.10);

    requestAnimationFrame(loop);
  }

  size();loop();
  addEventListener('resize',size);
  [slSol,slFrac].forEach(s=>s&&s.addEventListener('input',()=>updateOutputs(+slSol.value,+slFrac.value)));
})();

/* ========== 6e. AI SALT VS MOAT SIMULATOR (the-ai-salt-paradox page) ========== */
(function(){
  const c=$('#moatCanvas'); if(!c)return;
  const x=c.getContext('2d'); let w,h,particles=[];
  const slVol=$('#slVolume'), slMoat=$('#slMoatDepth');

  function size(){
    w=c.width=c.offsetWidth*devicePixelRatio;
    h=c.height=c.offsetHeight*devicePixelRatio;
    initParticles();
  }

  function initParticles(){
    particles=[...Array(80)].map(()=>({
      x:Math.random()*w, y:Math.random()*h,
      vx:(Math.random()-.5)*1.2, vy:Math.random()*1.5 + 0.5,
      r:(Math.random()*2+1)*devicePixelRatio,
      salt: Math.random() < 0.75
    }));
  }

  function updateOutputs(vol, moat){
    if($('#valVolume')) $('#valVolume').textContent = vol + '%';
    if($('#valMoatDepth')) $('#valMoatDepth').textContent = moat + '%';
    const saltIdx = vol > 65 ? 'Hyper-Commoditized (Salt)' : vol > 35 ? 'Moderate' : 'Low Noise';
    const retention = Math.round(Math.min(98, Math.max(10, moat * 1.15 - vol * 0.25)));
    const surv = moat > 60 ? 'Unfuckwithable 🏰' : moat > 35 ? 'Vulnerable' : 'Replaced in 2027 🪦';
    if($('#outSaltIndex')) {
      const el = $('#outSaltIndex'); el.textContent = saltIdx;
      el.style.color = vol > 65 ? '#ff5d5d' : '#ffc247';
    }
    if($('#outRetention')) $('#outRetention').textContent = retention + '%';
    if($('#outSurvival')) {
      const el = $('#outSurvival'); el.textContent = surv;
      el.style.color = moat > 60 ? '#5be5a3' : '#ff5d5d';
    }
  }

  function loop(){
    x.clearRect(0,0,w,h);
    const vol = slVol ? +slVol.value : 75;
    const moat = slMoat ? +slMoat.value : 70;
    updateOutputs(vol, moat);

    // Draw Central Human Castle / Moat Shield
    const cx = w/2, cy = h/2;
    const moatRadius = (moat / 100) * 85 * devicePixelRatio + 20*devicePixelRatio;

    // Outer Moat Aura
    x.strokeStyle='rgba(37,211,102,0.4)';
    x.lineWidth=3*devicePixelRatio;
    x.shadowBlur=16*devicePixelRatio;
    x.shadowColor='#25d366';
    x.beginPath();x.arc(cx,cy,moatRadius,0,Math.PI*2);x.stroke();
    x.shadowBlur=0;

    // Fill inner sanctum
    x.fillStyle='rgba(14,42,34,0.6)';
    x.beginPath();x.arc(cx,cy,moatRadius,0,Math.PI*2);x.fill();

    // Central Human Anchor (Compass / Eye)
    x.fillStyle='#ffc247';
    x.beginPath();x.arc(cx,cy,6*devicePixelRatio,0,Math.PI*2);x.fill();

    // Floating Salt & Custom Value Particles
    particles.forEach(p=>{
      p.y += p.vy * (vol / 50);
      p.x += p.vx;
      if(p.y > h) { p.y = 0; p.x = Math.random()*w; }
      if(p.x < 0 || p.x > w) p.vx*=-1;

      const d = Math.hypot(p.x-cx, p.y-cy);
      if(d < moatRadius){
        // Repelled or absorbed by moat
        p.vx = (p.x - cx) / d * 2;
        p.vy = (p.y - cy) / d * 2;
      }

      x.fillStyle = p.salt ? 'rgba(200,210,230,0.35)' : 'rgba(37,211,102,0.9)';
      x.beginPath();x.arc(p.x,p.y,p.r,0,Math.PI*2);x.fill();
    });

    // Labeling
    x.fillStyle='#5be5a3';
    x.font=`bold ${11*devicePixelRatio}px Sora,sans-serif`;
    x.fillText('🛡️ Human Trust & Tool Moat', cx - 75*devicePixelRatio, cy + moatRadius + 18*devicePixelRatio);

    requestAnimationFrame(loop);
  }

  size();loop();
  addEventListener('resize',size);
  [slVol,slMoat].forEach(s=>s&&s.addEventListener('input',()=>updateOutputs(+slVol.value,+slMoat.value)));
})();

/* ========== 7. LIKES ========== */
function likeBtn(id,key,countId){
  const b=$(id), cEl=$(countId); if(!b)return;
  let n=store.get(pkey(key)+'_n', Math.floor(Math.random()*40)+12);
  let on=store.get(pkey(key)+'_on',false);
  function renderL(){b.classList.toggle('on',on);if(cEl)cEl.textContent=n;}
  renderL();
  b.onclick=()=>{
    on=!on; n+=on?1:-1;
    store.set(pkey(key)+'_on',on); store.set(pkey(key)+'_n',n);
    renderL(); toast(on?'Hearted ❤️':'Unhearted');
  };
}
likeBtn('#pageLike','page','#likeCount');

/* ========== 8. LIVE CHAR COUNTER ========== */
const txtInp=$('textarea[name="info"]');
if(txtInp){
  const el=$('#countChars') || (()=>{
    const d=document.createElement('span'); d.id='countChars';
    d.style.cssText='font-size:12px;color:var(--mut);display:block;margin-top:4px;';
    txtInp.parentNode.insertBefore(d,txtInp.nextSibling); return d;
  })();
  function upd(){el.textContent=`${txtInp.value.length} / 280`;}
  txtInp.addEventListener('input',upd); upd();
}

/* ========== 9. FORMSPREE SUBMISSION HELPER ========== */
async function sendForm(form,statusEl,onOk){
  const data=new FormData(form);
  statusEl.className='status'; statusEl.textContent='Sending...';
  if(form.action.includes('REPLACE_')){
    await new Promise(r=>setTimeout(r,400));
    statusEl.className='status ok'; statusEl.textContent='Sent (demo mode) ✅';
    onOk&&onOk(data); form.reset(); return;
  }
  try{
    const r=await fetch(form.action,{method:'POST',body:data,headers:{Accept:'application/json'}});
    if(r.ok){statusEl.className='status ok';statusEl.textContent='Sent. Thank you! ✅';onOk&&onOk(data);form.reset();}
    else {statusEl.className='status err';statusEl.textContent='Hmm, that did not go through. Try again? ❌';}
  }catch(e){statusEl.className='status err';statusEl.textContent='Network issue — try again. ❌';}
}

/* ========== 10. CONTACT -> INSTANT WHATSAPP LINK ========== */
if($('#contactForm')){
  $('#contactForm').addEventListener('submit',e=>{
    e.preventDefault();
    sendForm(e.target,$('#contactStatus'),()=>{
      $('#waBox').hidden=false;
      $('#waBox').scrollIntoView({behavior:'smooth',block:'center'});
      toast('WhatsApp group link unlocked 💚');
      store.set('joined',true);
    });
  });
  if($('#copyWa')) $('#copyWa').onclick=()=>{navigator.clipboard?.writeText(CONFIG.WHATSAPP_GROUP_LINK);toast('Group link copied 📋')};
  if(store.get('joined',false)) $('#waBox').hidden=false;
}

/* ========== 11. POST VALUABLE INFO ========== */
if($('#postForm')){
  $('#postForm').addEventListener('submit',e=>{
    e.preventDefault();
    const name=e.target.name.value, info=e.target.info.value, link=e.target.link.value;
    sendForm(e.target,$('#postStatus'),()=>{
      addComment({name,text:info+(link?`\n🔗 ${link}`:''),mood:'📌 Posted info',t:Date.now(),likes:0},true);
      if($('#countChars')) $('#countChars').textContent='0 / 280';
      toast('Posted to the community wall 📌');
    });
  });
}

/* ========== 12. COMMENTS (seeded per page) ========== */
const SEEDS = {
  'gender-gap':[
    {name:'Amara',mood:'📚 Source',text:'The Hudson & den Boer "bare branches" book is worth reading in full — it predicted a lot of this in 2004.',t:Date.now()-864e5*3,likes:14},
    {name:'Dmitri',mood:'🔥 Disagree',text:'Careful. Correlation is not biology. Plenty of societies with surplus men stayed peaceful because institutions held.',t:Date.now()-864e5*2,likes:21},
    {name:'Joy',mood:'💭 Thought',text:'The part that stays with me: the fix is boring. Jobs, housing, education. Not magic. 😔',t:Date.now()-864e5,likes:9}
  ],
  'christa-pike':[
    {name:'Marcus',mood:'💭 Thought',text:'I support the death penalty and this still turned my stomach. An hour of needles is not justice, it is just cruelty with paperwork.',t:Date.now()-72e5,likes:31},
    {name:'Lena',mood:'📚 Source',text:'The protocol PDF is public. Page after page of procedure, and it literally has no step for "the backup dose also failed." Read it. 📄',t:Date.now()-54e5,likes:18},
    {name:'Tobi',mood:'❓ Question',text:'Genuine question — legally, can they even try again? Would a second attempt not be a different punishment than the one she was sentenced to? 🤔',t:Date.now()-36e5,likes:26},
    {name:'Rae',mood:'🔥 Disagree',text:'Everyone has forgotten Colleen Slemmer in this conversation. She was 19. Her family is reading these headlines too.',t:Date.now()-18e5,likes:40}
  ],
  'gen-z-hypercompetition':[
    {name:'Devon',mood:'💡 Advice',text:'The biggest shift is realizing that waiting for permission in a corporate hierarchy is financial suicide. Build your own distribution first.',t:Date.now()-54e5,likes:44},
    {name:'Kavita',mood:'💭 Thought',text:'Blackstone owning entire suburban developments is the single biggest generational theft nobody talks about at dinner tables.',t:Date.now()-36e5,likes:38},
    {name:'Zack',mood:'🔥 Disagree',text:'Taking sovereign risk is great if you have zero dependents. But what about young people with families to feed immediately?',t:Date.now()-18e5,likes:27}
  ],
  'elite-coordination':[
    {name:'Tariq',mood:'📚 Source',text:'Mancur Olson’s Logic of Collective Action should be required high school reading. The math of why 50 people beat 300 million is undeniable.',t:Date.now()-72e5,likes:52},
    {name:'Elena',mood:'💡 Strategy',text:'Elite capture happens because movements focus on emotional catharsis rather than building economic balance sheets.',t:Date.now()-45e5,likes:39},
    {name:'Julian',mood:'💭 Thought',text:'When you realize the WWI kings were first cousins, modern geopolitical theater suddenly makes total sense.',t:Date.now()-20e5,likes:61}
  ],
  'the-ai-salt-paradox':[
    {name:'Kai',mood:'🛠️ Moat Idea',text:'The Salt analogy hits home. If your entire value prop can be replicated with a 10-word prompt, you don’t have a business, you have a temporary demo.',t:Date.now()-60e5,likes:58},
    {name:'Sarah',mood:'⚡ AI Experiment',text:'Mark Tilbury sending free video samples first before asking for a penny is how commerce has worked for 5,000 years. Generosity builds leverage.',t:Date.now()-38e5,likes:47},
    {name:'Darnell',mood:'💭 Thought',text:'Connecting Claude directly to custom domain workflows is where the real value is. PDFs are dead; autonomous agents are alive.',t:Date.now()-15e5,likes:35}
  ]
};

const SEED = SEEDS[PAGE] || [];
function fmt(t){const d=(Date.now()-t)/6e4;
  if(d<1)return'just now';if(d<60)return Math.floor(d)+'m ago';
  if(d<1440)return Math.floor(d/60)+'h ago';return Math.floor(d/1440)+'d ago';}
function esc(s){return String(s).replace(/[<>&]/g,m=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[m]))}
function render(){
  const box=$('#commentList'); if(!box)return;
  const list=store.get(pkey('comments'),SEED);
  if(!list.length){box.innerHTML='<p class="empty">No comments yet — be the first 💬</p>';return}
  box.innerHTML=list.map((c,i)=>`<div class="cmt">
      <div class="top"><span class="who">${esc(c.name)}</span>
        <span class="tag">${esc(c.mood||'💭 Thought')}</span><span>· ${fmt(c.t)}</span></div>
      <p>${esc(c.text)}</p>
      <button class="clike ${c.liked?'on':''}" data-i="${i}">${c.liked?'❤️':'🤍'} ${c.likes||0}</button>
    </div>`).join('');
  $$('.clike').forEach(b=>b.onclick=()=>{
    const l=store.get(pkey('comments'),SEED); const i=+b.dataset.i;
    l[i].liked=!l[i].liked; l[i].likes=(l[i].likes||0)+(l[i].liked?1:-1);
    store.set(pkey('comments'),l); render();
  });
}
function addComment(c,top){
  const l=store.get(pkey('comments'),SEED);
  top?l.unshift(c):l.push(c); store.set(pkey('comments'),l); render();
}
if($('#commentForm')){
  $('#commentForm').addEventListener('submit',e=>{
    e.preventDefault();
    const name=$('#cName').value,text=$('#cText').value,mood=$('#cMood').value;
    sendForm(e.target,document.createElement('p'),()=>{});
    addComment({name,text,mood,t:Date.now(),likes:0},true);
    e.target.reset(); toast('Comment posted 💬');
  });
}
render();

/* ========== 13. VISITOR SESSION TRACKING (Formspree, no UTM) ========== */
(function(){
  const id = store.get('sid',null) || (()=>{const v='s_'+Math.random().toString(36).slice(2,10)+Date.now().toString(36);store.set('sid',v);return v})();
  const visits = store.get('visits',0)+1; store.set('visits',visits);
  const seen = store.get('pages_seen',[]); if(!seen.includes(PAGE)){seen.push(PAGE);store.set('pages_seen',seen)}
  const start = Date.now();
  let maxScroll = 0;
  addEventListener('scroll',()=>{
    const p=Math.round((scrollY+innerHeight)/document.body.scrollHeight*100);
    if(p>maxScroll)maxScroll=Math.min(100,p);
  },{passive:true});

  function send(){
    if(CONFIG.FORM_SESSION.includes('REPLACE_')) return;
    const payload={
      _subject:'Visitor session — '+PAGE,
      session_id:id, visit_number:visits,
      page:PAGE, page_title:document.title,
      pages_seen:seen.join(', '),
      seconds_on_page:Math.round((Date.now()-start)/1000),
      scroll_depth_percent:maxScroll,
      screen:`${innerWidth}x${innerHeight}`,
      device:innerWidth<760?'phone':'laptop/desktop',
      language:navigator.language,
      referrer:document.referrer||'direct',
      joined_whatsapp:!!store.get('joined',false)
    };
    const blob=new Blob([JSON.stringify(payload)],{type:'application/json'});
    (navigator.sendBeacon && navigator.sendBeacon(CONFIG.FORM_SESSION,blob)) ||
      fetch(CONFIG.FORM_SESSION,{method:'POST',body:blob,keepalive:true});
  }
  addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')send()});
  addEventListener('pagehide',send);
})();
