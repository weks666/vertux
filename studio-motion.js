// Each animated scene owns one cancellable clock. Reset the elapsed frame on
// visibility changes so a background tab never has to catch up.
window.studioMotion = (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function scene(element, draw, fps = 30) {
    let id = 0, last = 0, visible = false;
    function frame(now) {
      id = 0;
      if (document.hidden || !visible) return;
      const delta = last ? now - last : 1000/fps;
      if (delta >= 1000/fps-2 || reduced.matches) {
        last = now;
        const loop = draw(Math.min(delta,60)/1000);
        if (!loop || reduced.matches) return;
      }
      id = requestAnimationFrame(frame);
    }
    function refresh() {
      cancelAnimationFrame(id);
      last = 0;
      if (visible && !document.hidden) id = requestAnimationFrame(frame);
    }
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    }).observe(element);
    new ResizeObserver(refresh).observe(element);
    document.addEventListener('visibilitychange', refresh);
    reduced.addEventListener('change', refresh);
    return refresh;
  }
  return {scene,reduced};
})();

(() => {
  const { reduced, scene } = window.studioMotion;
  const deck = document.querySelector('.deck');
  const cards = [...deck.children];
  const count = document.querySelector('.deck-count b');
  let active = 0, drag = null, suppress = false;
  function flatten(card) {
    card.classList.remove('turning','dragging');
    for (const key of ['--shift','--pitch','--yaw']) card.style.removeProperty(key);
  }
  function choose(index, focus = false) {
    active = (index + cards.length) % cards.length;
    cards.forEach((card, i) => {
      flatten(card);
      const offset = (i-active+4)%3-1;
      const previous = Number(card.dataset.offset);
      card.classList.toggle('behind', Math.abs(offset-previous)===2);
      card.dataset.offset = offset;
      const action = card.querySelector('a');
      action.inert = offset!==0;
      if (focus && !offset) action.focus({ preventScroll:true });
    });
    count.textContent = String(active+1).padStart(2,'0');
  }
  function labelSides() {
    cards.forEach(card => {
      const button = card.querySelector('.choose-service');
      let label = button.querySelector('b');
      if (!label) {
        label = document.createElement('b');
        button.prepend(label);
      }
      label.textContent=card.querySelector('strong').textContent;
    });
  }
  labelSides();
  document.addEventListener('studio-language',labelSides);
  choose(0);
  deck.classList.add('ready');
  cards.forEach((card,i) => {
    card.querySelector('.choose-service').addEventListener('click', event => choose(i,!event.detail));
    card.addEventListener('pointermove', event => {
      if (reduced.matches || i!==active || drag || event.pointerType!=='mouse') return;
      const b = card.getBoundingClientRect();
      card.classList.add('turning');
      card.style.setProperty('--pitch', (0.5-(event.clientY-b.top)/b.height)*10+'deg');
      card.style.setProperty('--yaw', ((event.clientX-b.left)/b.width-0.5)*14+'deg');
    });
    card.addEventListener('pointerleave', () => { if (!drag) flatten(card); });
  });
  document.querySelectorAll('[data-shift]').forEach(button => {
    button.addEventListener('click', () => choose(active+Number(button.dataset.shift)));
  });
  document.querySelector('.services').addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    choose(active+(event.key==='ArrowRight'?1:-1), deck.contains(event.target));
  });
  deck.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary) return;
    suppress=false;
    drag={ id:e.pointerId, x:e.clientX, y:e.clientY, delta:0 };
  });
  deck.addEventListener('pointermove', e => {
    if (!drag || drag.id!==e.pointerId) return;
    const dx = e.clientX-drag.x;
    if (!suppress && (Math.abs(dx)<7 || Math.abs(dx)<Math.abs(e.clientY-drag.y))) return;
    if (!suppress) deck.setPointerCapture(e.pointerId);
    suppress=true;
    drag.delta=dx;
    if (reduced.matches) return;
    const current=cards[active];
    const shift=Math.max(-130,Math.min(130,dx*.58));
    current.classList.add('dragging');
    current.style.setProperty('--shift', shift+'px');
    current.style.setProperty('--yaw', shift*.13+'deg');
  });
  function release(event) {
    // Touch starts with implicit capture on the child. Its loss bubbles when
    // capture transfers to the deck and must not end the same swipe.
    if (event.type==='lostpointercapture' && event.target!==deck) return;
    if (!drag || drag.id!==event.pointerId) return;
    const dx=drag.delta;
    drag=null;
    flatten(cards[active]);
    if (event.type==='pointerup' && Math.abs(dx)>46) choose(active-Math.sign(dx));
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) deck.addEventListener(type,release);
  deck.addEventListener('click', e => {
    if (suppress && e.detail) { e.preventDefault(); e.stopPropagation(); }
    suppress=false;
  },true);

  // One-shot entrances never hold content hidden if scripting or motion is disabled.
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal.unobserve(entry.target);
      if (reduced.matches || entry.target.matches(':focus-within')) continue;
      const el = entry.target;
      if (el.matches('.deck')) {
        el.animate([{transform:'perspective(1200px) rotateX(14deg) translateY(55px)', opacity: .35},
          {transform:'perspective(1200px) rotateX(0) translateY(0)',opacity:1}],
          {duration:850,easing:'cubic-bezier(.2,.75,.2,1)'});
      } else {
        el.animate([{clipPath:'inset(0 0 80% 0 round 12px)',translate:'0 22px',opacity:.3},
          {clipPath:'inset(-8% -5% -8% -5% round 12px)',translate:'0 0',opacity:1}],
          {duration:730,fill:'backwards',easing:'cubic-bezier(.2,.72,.22,1)'});
      }
    }
  }, {rootMargin:'0px 0px -16px'});
  document.querySelectorAll('.deck, .concepts h2, .deck-head h2, .contact h2, .faq-intro h2').forEach(el=>reveal.observe(el));

  // A pair of translucent light ribbons behind the enquiry form.
  const silk = document.querySelector('.silk');
  const context = silk.getContext('2d');
  let time=0, target=0, lift=0;
  silk.parentElement.addEventListener('pointermove', event => {
    const bounds=silk.getBoundingClientRect();
    target = (event.clientY-bounds.top)/bounds.height-.5;
  },{passive:true});
  silk.parentElement.addEventListener('pointerleave',()=>{target=0;});
  if (!context) return;
  scene(silk,(dt)=>{
    const w=silk.clientWidth, h=silk.clientHeight;
    const narrow = w<=740;
    const scale=Math.min(devicePixelRatio,1.5,Math.sqrt(1300000/(w*h)));
    if (silk.width!==Math.round(w*scale) || silk.height!==Math.round(h*scale)) {
      silk.width=Math.round(w*scale);
      silk.height=Math.round(h*scale);
    }
    const g=context;
    g.setTransform(scale,0,0,scale,0,0);
    g.clearRect(0,0,w,h);
    time += dt*.67;
    lift+=(target-lift)*(1-Math.exp(-dt*3));
    const y0=narrow ? 376 : h*.74;
    const hh=narrow ? 275 : h*.89;
    const light=g.createRadialGradient(w*.34,y0,0,w*.34,y0,Math.max(w*.49,420));
    light.addColorStop(0,'#6224e56e');light.addColorStop(.5,'#47259220');light.addColorStop(1,'#160f2c00');
    g.fillStyle=light;
    g.fillRect(0,0,w,h);
    g.globalCompositeOperation='lighter';
    const waves=narrow?72:112;
    for(let pass=0;pass<2;pass++){
      const phase=time+pass*2.5;
      const line=g.createLinearGradient(0,0,w,0);
      line.addColorStop(0,pass?'#6930e9':'#9b6cff');
      line.addColorStop(.22,pass?'#5418ff':'#7130f7');
      line.addColorStop(.39,pass?'#8144ff':'#beacff');
      line.addColorStop(.66,pass?'#7450ff':'#5122b7');
      line.addColorStop(1,pass?'#7242fc':'#c7a9ff');
      g.strokeStyle=line;
      for(let i=0;i<waves;i++){
        const k=i/waves;
        const fold=Math.sin(phase+k*3.1);
        const start=y0+(.31*(k-.6)+Math.sin(phase)*.095)*hh;
        const end=y0-(.48+.12*Math.cos(phase)+.31*k)*hh;
        const cross=y0+(.18*fold+.08*k+lift*.26)*hh;
        g.beginPath();
        g.moveTo(-w*.08,start);
        g.bezierCurveTo(.13*w,start+hh*(.25*Math.sin(phase+1.3)+.11),.26*w,cross+.07*hh,.43*w,cross);
        g.bezierCurveTo(.64*w,cross-.08*hh,.64*w,end+.44*hh*fold,1.15*w,end);
        g.globalAlpha=(.081+.38*(1-k)**4+.065*fold**2)*(pass ? .72 : 1);
        g.lineWidth=i%4 ? 1.08 : 1.75;
        g.stroke();
      }
    }
    g.globalCompositeOperation='source-over';
    g.globalAlpha=1;
    return true;
  },24);
})();
