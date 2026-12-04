// AB Tech Supports — shared site script (every feature is guarded, so each page only runs what it has)
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];

// ---- light / dark theme toggle (choice remembered per browser) ----
const root=document.documentElement;
const isLight=()=>root.dataset.theme==='light';
(()=>{
  const b=$('#themeBtn');if(!b)return;
  const label=()=>b.setAttribute('aria-label',isLight()?'Switch to dark mode':'Switch to light mode');
  label();
  b.addEventListener('click',()=>{
    root.dataset.theme=isLight()?'dark':'light';label();
    try{localStorage.setItem('abt-theme',root.dataset.theme)}catch(e){}
  });
})();

// ---- mobile menu ----
const nav=$('#nav'),menuBtn=$('#menuBtn');
if(nav&&menuBtn){
  menuBtn.addEventListener('click',()=>{const o=nav.classList.toggle('open');menuBtn.setAttribute('aria-expanded',o)});
  $$('#nav ul a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
}

// ---- active menu item: the page named on <body data-page="..."> ----
(()=>{
  const page=document.body.dataset.page||'home';
  $$('#nav ul a').forEach(a=>a.classList.toggle('active',a.dataset.page===page));
})();

// ---- "back to top" link ----
$$('.top-link').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();if(window.__lenis)return;scrollTo({top:0,behavior:reduce?'auto':'smooth'})}));

// ---- photo slider (home) ----
(()=>{
  const slides=$$('#slider img');if(slides.length<2)return;let cur=0;
  setInterval(()=>{slides[cur].classList.remove('on');cur=(cur+1)%slides.length;slides[cur].classList.add('on')},1000);
})();

// ---- hero visual: rotating network globe, data packets travelling between nodes (home) ----
(()=>{
  const cv=$('#orb');if(!cv)return;const ctx=cv.getContext('2d');
  let W,H,dpr,cx,cy,R;
  // repeatable random numbers, so the globe looks the same on every visit
  let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  const norm=v=>{const l=Math.hypot(...v);return v.map(c=>c/l)};
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

  // nodes spread evenly over a sphere, each linked to its nearest neighbours
  const N=170,nodes=[],edges=[],golden=Math.PI*(3-Math.sqrt(5));
  for(let i=0;i<N;i++){
    const y=1-(i+.5)/N*2,r=Math.sqrt(1-y*y),a=golden*i,j=()=>(rnd()-.5)*.13;
    nodes.push(norm([Math.cos(a)*r+j(),y+j(),Math.sin(a)*r+j()]));
  }
  nodes.forEach((n,i)=>nodes.map((m,k)=>[dot(n,m),k]).filter(e=>e[1]!==i).sort((a,b)=>b[0]-a[0]).slice(0,4)
    .forEach(([,k])=>{if(i<k||!edges.some(e=>e[0]===k&&e[1]===i))edges.push([i,k])}));

  // long raised routes between hubs
  const STEPS=40,arcs=[],hubs=new Set();
  for(let guard=0;arcs.length<13&&guard<4000;guard++){
    const i=Math.floor(rnd()*N),k=Math.floor(rnd()*N),d=dot(nodes[i],nodes[k]);
    if(d>.6||d<-.25||hubs.has(i)||hubs.has(k))continue;
    const w=Math.acos(d),line=[];
    for(let s=0;s<=STEPS;s++){
      const u=s/STEPS,a=Math.sin((1-u)*w)/Math.sin(w),b=Math.sin(u*w)/Math.sin(w),h=1+Math.sin(u*Math.PI)*.11*w;
      line.push(nodes[i].map((c,q)=>(c*a+nodes[k][q]*b)*h));
    }
    hubs.add(i);hubs.add(k);
    arcs.push({line,speed:.16+rnd()*.14,off:rnd(),red:arcs.length%3===0});
  }

  function size(){
    dpr=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    if(W>=900){cx=W*.74;cy=H*.48;R=Math.min(W*.175,H*.31,290);return}
    // phones/tablets: fit the globe in the free space between the header and the headline
    const h1=$('.hero h1'),copy=$('.hero-copy'),top=96;
    const textTop=h1&&copy?copy.offsetTop+h1.offsetTop:H*.55; // layout position, unaffected by scroll animations
    const avail=Math.max(120,textTop-top-16);
    R=Math.max(50,Math.min(W*.34,avail/2.35,170));
    cx=W*.6;cy=top+avail/2;
  }
  size();addEventListener('resize',size);
  if(document.fonts)document.fonts.ready.then(size);
  addEventListener('load',size);

  let mx=0,my=0,tx=0,ty=0;
  addEventListener('pointermove',e=>{tx=e.clientX/W-.5;ty=e.clientY/H-.5},{passive:true});
  const t0=performance.now();let vis=true;
  new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(cv);

  function frame(now){
    requestAnimationFrame(frame);
    if(!vis)return;
    const t=reduce?0:(now-t0)/1000,light=isLight();
    const blue=light?'47,91,234':'98,140,255',node=light?'31,60,150':'190,206,255',red=light?'217,53,43':'255,107,94';
    mx+=(tx-mx)*.05;my+=(ty-my)*.05;
    const ay=t*.16+mx*.7,ax=-.32+my*.35,sy=Math.sin(ay),cY=Math.cos(ay),sx=Math.sin(ax),cX=Math.cos(ax);
    // returns screen x, screen y, depth (-1 back .. 1 front)
    const proj=p=>{const x=p[0]*cY-p[2]*sy,z=p[0]*sy+p[2]*cY,y=p[1]*cX-z*sx,d=p[1]*sx+z*cX,s=R*(1+d*.1);return [cx+x*s,cy+y*s,d]};
    const fade=d=>d>0?.35+.65*d:.1+.12*(1+d); // the far side stays faintly visible
    const disc=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
    ctx.clearRect(0,0,W,H);

    // soft glow and globe body
    let g=ctx.createRadialGradient(cx,cy,R*.6,cx,cy,R*1.5);
    g.addColorStop(0,`rgba(${blue},${light?.14:.2})`);g.addColorStop(1,`rgba(${blue},0)`);disc(cx,cy,R*1.5,g);
    g=ctx.createRadialGradient(cx-R*.35,cy-R*.4,R*.1,cx,cy,R);
    g.addColorStop(0,light?'rgba(255,255,255,.95)':'rgba(40,62,140,.5)');g.addColorStop(1,light?'rgba(214,224,255,.75)':'rgba(8,11,26,.75)');disc(cx,cy,R,g);

    const P=nodes.map(proj);
    ctx.lineWidth=1;
    for(const [i,k] of edges){
      const a=P[i],b=P[k],f=fade((a[2]+b[2])/2);
      ctx.strokeStyle=`rgba(${blue},${f*.5})`;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
    }
    P.forEach((p,i)=>{
      const f=fade(p[2]),hub=hubs.has(i);
      disc(p[0],p[1],(hub?2.6:1.3)+Math.max(0,p[2])*.9,`rgba(${node},${f})`);
      if(hub&&p[2]>0){ // hubs send out a soft ping
        const u=(t*.45+i*.37)%1;
        ctx.strokeStyle=`rgba(${blue},${(1-u)*f*.8})`;ctx.beginPath();ctx.arc(p[0],p[1],4+u*13,0,Math.PI*2);ctx.stroke();
      }
    });

    for(const a of arcs){
      const c=a.red?red:blue,L=a.line.map(proj),head=((t*a.speed+a.off)%1.25)*STEPS; // short rest between packets
      for(let s=0;s<STEPS;s++){
        const p=L[s],q=L[s+1],hidden=p[2]<0&&Math.hypot(p[0]-cx,p[1]-cy)<R;
        const back=head-s,trail=back>=0&&back<11?1-back/11:0;
        ctx.strokeStyle=`rgba(${c},${hidden?.06:.3+trail*.7})`;ctx.lineWidth=hidden?1:1.2+trail*1.6;
        ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();
      }
      if(head<STEPS){
        const s=Math.floor(head),u=head-s,p=L[s],q=L[s+1],x=p[0]+(q[0]-p[0])*u,y=p[1]+(q[1]-p[1])*u;
        if(p[2]>0||Math.hypot(x-cx,y-cy)>R){disc(x,y,7,`rgba(${c},.22)`);disc(x,y,2.8,light?`rgb(${c})`:'#fff')}
      }
    }
  }
  requestAnimationFrame(frame);
})();

// ---- mission / vision / values tabs ----
$$('.tabs button').forEach(b=>b.addEventListener('click',()=>{
  $$('.tabs button').forEach(x=>x.classList.toggle('on',x===b));
  $$('.tab-body').forEach(t=>t.classList.toggle('on',t.id===b.dataset.tab));
}));


// ---- reveal on scroll ----
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.rv').forEach(el=>io.observe(el));

// ---- service desk terminal: example ticket flow ----
(()=>{
  const tb=$('#termBody'),term=$('#term');if(!tb||!term)return;
  ['<span class="t-dim">$</span> desk.open --channel phone',
   '<span class="t-b">●</span> ticket created <span class="t-dim">· single point of contact</span>',
   '<span class="t-b">●</span> routed to <span class="t-b">Level 1</span> <span class="t-dim">· first-contact resolution</span>',
   '<span class="t-r">▲</span> network issue — escalating to <span class="t-r">Level 2</span>',
   '<span class="t-b">●</span> Back Office L2 investigating <span class="t-dim">· firewall / segmentation</span>',
   '<span class="t-b">●</span> field engineer dispatched <span class="t-dim">· on-site support</span>',
   '<span class="t-g">✔</span> resolved · workstation reconfigured',
   '<span class="t-g">✔</span> ticket closed <span class="t-dim">· preventative maintenance scheduled</span>',
   '<span class="t-dim">$</span> <span class="cursor"></span>'
  ].forEach(h=>{const d=document.createElement('div');d.className='l';d.innerHTML=h;tb.appendChild(d)});
  const tio=new IntersectionObserver(es=>{if(es[0].isIntersecting){[...tb.children].forEach((l,i)=>setTimeout(()=>l.classList.add('in'),reduce?0:i*450));tio.disconnect()}},{threshold:.3});
  tio.observe(term);
})();

// ---- contact form -> email app ----
(()=>{
  const f=$('#contactForm');if(!f)return;
  f.addEventListener('submit',e=>{
    e.preventDefault();const d=new FormData(f);
    const body=`Name: ${d.get('name')}\nEmail: ${d.get('email')}\nPhone: ${d.get('phone')}\n\n${d.get('message')}`;
    location.href=`mailto:info@abtechsupports.com?subject=${encodeURIComponent(d.get('subject')||'Website enquiry')}&body=${encodeURIComponent(body)}`;
  });
})();

// ---- careers: show chosen CV file name ----
(()=>{
  const inp=$('#cvFile'),out=$('#cvName');if(!inp||!out)return;
  inp.addEventListener('change',()=>{out.textContent=inp.files[0]?inp.files[0].name:'No file chosen'});
})();
