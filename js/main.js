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

// ---- service pages: video section; shows "coming soon" until the video file exists ----
$$('.video-box').forEach(box=>{
  const v=box.querySelector('video'),src=v&&v.querySelector('source');if(!src)return;
  const none=()=>box.classList.add('no-video');
  src.addEventListener('error',none);
  fetch(src.getAttribute('src'),{method:'HEAD'}).then(r=>{if(!r.ok)none()}).catch(none);
});
