// AB Tech Supports — motion layer: Lenis smooth scrolling + GSAP / ScrollTrigger animations.
// Loads after main.js. If the CDN libraries are missing, or the visitor prefers reduced motion,
// it does nothing and the site keeps its simple CSS fade-ins.
(()=>{
  if(!window.gsap||!window.ScrollTrigger)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const {gsap,ScrollTrigger}=window;
  gsap.registerPlugin(ScrollTrigger);
  const root=document.documentElement;
  root.classList.add('motion');               // switches off the CSS .rv fade so GSAP owns reveals
  const q=s=>[...document.querySelectorAll(s)];

  // ---------- Lenis smooth scrolling, driven by GSAP's ticker ----------
  let lenis=null;
  if(window.Lenis){
    lenis=new Lenis({duration:1.15,easing:t=>Math.min(1,1.001-Math.pow(2,-10*t)),smoothWheel:true});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(t=>lenis.raf(t*1000));
    gsap.ticker.lagSmoothing(0);
    window.__lenis=lenis;
    // in-page anchors and "back to top" glide with Lenis
    q('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
      const id=a.getAttribute('href');
      if(id==='#'||a.classList.contains('top-link')){e.preventDefault();e.stopImmediatePropagation();lenis.scrollTo(0);return}
      const el=document.querySelector(id);if(el){e.preventDefault();lenis.scrollTo(el,{offset:-90})}
    },true));
  }

  // ---------- split headings into words (gradient spans stay whole) ----------
  const split=el=>{
    if(el.dataset.split)return [];el.dataset.split='1';
    const words=[];
    const wrap=node=>{const w=document.createElement('span');w.className='sw';const i=document.createElement('span');i.className='swi';i.appendChild(node);w.appendChild(i);words.push(i);return w};
    [...el.childNodes].forEach(n=>{
      if(n.nodeType===3){
        const frag=document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part=>{
          if(!part)return;
          if(/^\s+$/.test(part))frag.appendChild(document.createTextNode(' '));
          else frag.appendChild(wrap(document.createTextNode(part)));
        });
        el.replaceChild(frag,n);
      }else if(n.nodeType===1&&n.tagName!=='BR'){
        const ph=document.createTextNode('');el.replaceChild(ph,n);el.replaceChild(wrap(n),ph);
      }
    });
    return words;
  };

  // ---------- hero intro (home) ----------
  const hero=document.querySelector('.hero');
  if(hero){
    const h1=hero.querySelector('h1'),row=hero.querySelector('.hero-row'),orb=document.getElementById('orb');
    const tl=gsap.timeline({defaults:{ease:'power4.out'}});
    if(h1)tl.from(split(h1),{yPercent:115,rotate:4,duration:1.1,stagger:.07},.15);
    if(row)tl.from(row.children,{y:28,opacity:0,duration:.9,stagger:.12},'-=.7');
    if(orb)tl.from(orb,{opacity:0,scale:1.08,duration:1.6,ease:'power2.out'},0);
    // parallax as the content slides up over the hero
    const pinned=innerWidth>=900; // phones scroll the hero normally, so its text must stay readable
    if(pinned&&h1)gsap.to('.hero-copy',{yPercent:-18,opacity:.25,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});
    if(pinned&&orb)gsap.to(orb,{yPercent:-6,scale:1.14,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});
  }

  // ---------- inner page header intro ----------
  const ph=document.querySelector('.page-hero');
  if(ph){
    const tl=gsap.timeline({defaults:{ease:'power4.out'}});
    const crumbs=ph.querySelectorAll('.crumb,.svc-code');
    if(crumbs.length)tl.from(crumbs,{y:14,opacity:0,duration:.7,stagger:.08},.1);
    const h1=ph.querySelector('h1');if(h1)tl.from(split(h1),{yPercent:115,rotate:3,duration:1.05,stagger:.07},.2);
    const p=ph.querySelector('p');if(p)tl.from(p,{y:22,opacity:0,duration:.9},'-=.75');
  }

  // ---------- section headings: word-by-word reveal on scroll ----------
  q('main h2').forEach(h=>{
    if(h.closest('.hero,.page-hero'))return;
    const w=split(h);if(!w.length)return;
    gsap.from(w,{yPercent:115,rotate:3,duration:1,ease:'power4.out',stagger:.06,
      scrollTrigger:{trigger:h,start:'top 88%',once:true}});
  });

  // ---------- small labels + intro paragraphs ----------
  q('.sh .tag,.sh p,.tl-head .tag,.tl-head p,.faq .tag,.contact .mono,.contact > div > p,.careers .side p,.careers .side li').forEach(el=>{
    gsap.from(el,{y:24,opacity:0,duration:.9,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 90%',once:true}});
  });

  // ---------- cards and blocks: staggered rise ----------
  const groups=['.grid .card','.svc-list .svc','.tl-item','.stats .stat','.works .work','.quick > *','.pn a','.detail-side > *','.faq details','.contact .info > div','.profile > *','.term','.cta-band','.form-card','.map','.detail-img','.detail-text'];
  groups.forEach(sel=>{
    const els=q(sel);if(!els.length)return;
    ScrollTrigger.batch(els,{start:'top 90%',once:true,
      onEnter:b=>gsap.fromTo(b,{y:50,opacity:0},{y:0,opacity:1,duration:1,ease:'power3.out',stagger:.1,overwrite:true,clearProps:'transform,opacity'})});
    gsap.set(els,{opacity:0,y:50});
  });

  // ---------- support timeline: line fills from dot to dot while scrolling ----------
  q('.tl-fill').forEach(f=>gsap.to(f,{scaleY:1,ease:'none',
    scrollTrigger:{trigger:f.parentElement,start:'top 65%',end:'bottom 65%',scrub:true}}));

  // ---------- image parallax inside frames ----------
  q('.card .thumb img,.svc-img img,.work img,.detail-img img,.profile .pic img').forEach(img=>{
    gsap.fromTo(img,{yPercent:-6,scale:1.12},{yPercent:6,scale:1.12,ease:'none',
      scrollTrigger:{trigger:img.parentElement,start:'top bottom',end:'bottom top',scrub:true}});
  });

  // ---------- home slider: gentle zoom-out as it scrolls in ----------
  const slider=document.getElementById('slider');
  if(slider){
    gsap.fromTo(slider,{scale:.9,borderRadius:'48px'},{scale:1,borderRadius:'28px',ease:'none',
      scrollTrigger:{trigger:slider,start:'top bottom',end:'top 30%',scrub:true}});
  }

  // ---------- big footer word drifts in ----------
  const bw=document.querySelector('.big-word');
  if(bw)gsap.from(bw,{xPercent:-8,opacity:0,ease:'none',scrollTrigger:{trigger:bw,start:'top bottom',end:'top 55%',scrub:true}});

  // recalc once fonts and images settle
  addEventListener('load',()=>ScrollTrigger.refresh());
  if(document.fonts)document.fonts.ready.then(()=>ScrollTrigger.refresh());
})();
