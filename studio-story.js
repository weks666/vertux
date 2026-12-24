// The document keeps its native scroll. Only the active illustration has a clock.
(() => {
  'use strict';
  const { scene, reduced } = window.studioMotion;
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const clamp = n => Math.max(0, Math.min(1,n));
  const ease = value => { const n=clamp(value); return n*n*(3-2*n); };
  const mix = (a,b,t) => a+(b-a)*t;
  const tau = Math.PI * 2;
  const compact = matchMedia('(max-width:740px)');
  const pin = matchMedia('(min-width:961px) and (min-height:590px) and (prefers-reduced-motion:no-preference)');
  const low = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 2 || navigator.connection?.saveData;
  const nav = $('#nav'), opening = $('.opening'), examples = $('#examples');
  const [first,second] = all('.work');
  const grid = $('.work-grid');
  // Keep a cover in place only when its links also fit above the fold.
  function fitCovers() {
    const room=innerHeight-nav.offsetHeight-64;
    grid.classList.toggle('stack',!reduced.matches && Math.max(first.offsetHeight,second.offsetHeight)<room);
  }
  const coverBounds=new ResizeObserver(fitCovers);
  coverBounds.observe(first);
  coverBounds.observe(second);
  addEventListener('resize',fitCovers);
  reduced.addEventListener('change',fitCovers);
  const links = all('.project-jump a');
  const concepts = $('#concepts'), story = $('#transform'), stage = $('.build-stage');
  const art = $('.compare-art'), slider = $('#compare'), compare = $('.comparison');
  const phases = all('.phase-list button');
  const handover = $('.handover'), orbit = $('.orbit'), demo = $('#widget');
  const headerLinks = all('.nav-links a').map(link => {
    let section = $(link.hash);
    if (section.id === 'sites') section = story;
    return {link,section};
  });
  let pageFrame = 0, phase = -1, manual = false, currentWork = -1;
  let passage = [], orbitScroll = 0, lightScroll = 0, pressed = false;
  function setPhase(next) {
    if (next === phase) return;
    phase = next;
    art.dataset.phase = next;
    phases.forEach((b,i) => b.setAttribute('aria-pressed', String(i === next)));
  }
  function setSplit(value) {
    const next=String(Math.round(value));
    if(slider.value===next && art.style.getPropertyValue('--split')===next+'%') return;
    slider.value=next;
    art.style.setProperty('--split', slider.value+'%');
    art.toggleAttribute('data-edge',value<6 || value>94);
    art.style.setProperty('--knob', value<6?'24px':'-24px');
  }
  let selected=false;
  function choosePhase(i) {
    selected=true;
    manual = false;
    if (pin.matches) {
      cancelAnimationFrame(slideFrame);
      schedule();
      const top = story.getBoundingClientRect().top + scrollY - nav.offsetHeight;
      scrollTo({top:top+(story.offsetHeight-stage.offsetHeight)*[0,.5,1][i],behavior:'smooth'});
    } else {
      setPhase(i);
      const from = Number(slider.value), end = [100,0,46][i];
      const start = performance.now();
      cancelAnimationFrame(slideFrame);
      function move(now) {
        if (manual) return;
        const t = reduced.matches ? 1 : clamp((now-start)/670);
        setSplit(mix(from,end,ease(t)));
        if (t<1) slideFrame = requestAnimationFrame(move);
      }
      slideFrame = requestAnimationFrame(move);
    }
  }
  let slideFrame = 0;
  phases.forEach((b,i) => b.onclick = () => choosePhase(i));
  slider.addEventListener('pointerdown',()=>{pressed=true;});
  for (const type of ['pointerup','pointercancel']) addEventListener(type,()=>{pressed=false;});
  slider.addEventListener('input',()=>{ manual=true; setPhase(2); setSplit(Number(slider.value)); });
  function layout() {
    cancelAnimationFrame(slideFrame);
    story.classList.toggle('pinned',pin.matches);
    if (!pin.matches && !manual) {setPhase(2);setSplit(46);}
    schedule();
  }
  function words() {
    passage=[];
    for (const el of all('#handover-title > span')) {
      const words = el.textContent.split(' ');
      el.replaceChildren();
      words.forEach((word,i) => {
        if(i) el.append(' ');
        const part = document.createElement('i');
        part.textContent = word;
        el.append(part);
        passage.push(part);
      });
    }
    schedule();
  }
  function schedule() {
    if (!document.hidden && !pageFrame) pageFrame=requestAnimationFrame(scrollFrame);
  }
  function scrollFrame() {
    pageFrame=0;
    const vh=innerHeight, h=nav.offsetHeight, motion=!reduced.matches;
    const openingBox=opening.getBoundingClientRect(), a=first.getBoundingClientRect(), b=second.getBoundingClientRect();
    const gallery=concepts.getBoundingClientRect(), build=story.getBoundingClientRect();
    const bridge=handover.getBoundingClientRect(), chat=demo.getBoundingClientRect();
    const progress=clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-vh));
    let at;
    for(const item of headerLinks) if(item.section.getBoundingClientRect().top<vh*.42) at=item;
    const index=b.top<vh*.53 ? 1 : 0;
    const scale=motion && grid.classList.contains('stack') && a.bottom>h ? ease((a.top+first.offsetHeight-b.top)/first.offsetHeight) : 0;
    const ratio=pin.matches ? clamp((h-build.top)/(build.height-stage.offsetHeight)) : 0;
    for(const item of headerLinks) {
      if(item===at && !item.link.hasAttribute('aria-current')) item.link.setAttribute('aria-current','location');
      if(item!==at) item.link.removeAttribute('aria-current');
    }
    nav.style.setProperty('--read',progress);
    if (currentWork !== index) {
      currentWork=index;
      links[index].setAttribute('aria-current','true');
      links[1-index].removeAttribute('aria-current');
    }
    if (openingBox.bottom>0 || !motion) {
      lightScroll=motion?clamp((h-openingBox.top)/openingBox.height):0;
      $('.streams').style.translate='0 '+(lightScroll*61)+'%';
      $('.hero-copy').style.translate='0 '+(lightScroll*-39)+'px';
      $('.sculpture').style.translate='0 '+(lightScroll*62)+'px';
    }
    if ((a.top<vh && b.bottom>0) || !motion) {
      first.style.scale=String(1-scale*.075);
      first.style.opacity=String(1-.66*scale);
      for(const [i,rect] of [a,b].entries()){
        const work=i?second:first;
        const t=motion?ease((rect.top-vh*.28)/(vh*.76)):0;
        work.style.setProperty('--drift',(-6*t)+'%');
        work.style.setProperty('--up',(t*12)+'%');
        work.style.setProperty('--yaw', (compact.matches? -2:-5)-t*12+'deg');
        work.style.setProperty('--pitch',2+t*15+'deg');
      }
    }
    if((gallery.top<vh && gallery.bottom>0) || !motion) {
      const enter=motion ? ease((gallery.top-vh*.12)/(vh*.66)):0;
      concepts.style.setProperty('--fly',(enter*10)+'deg');
      concepts.style.setProperty('--drop',(enter*39)+'px');
    }
    if(pin.matches && !pressed && build.top<vh && build.bottom>0) {
      if(!manual) {
        setPhase(ratio<.33 ? 0: ratio<.76 ? 1:2);
        setSplit(100-100*ease((ratio-.16)/.32)+46*ease((ratio-.66)/.31));
      }
      const t=manual ? 0:1-ease(ratio/.53);
      compare.style.setProperty('--turn',(-10*t)+'deg');
      compare.style.setProperty('--lean',(7*t)+'deg');
    } else if (pin.matches && !pressed) {
      manual=false;
    } else if(!pin.matches) {
      compare.style.removeProperty('--turn');
      compare.style.removeProperty('--lean');
    }
    if((bridge.top<vh && chat.bottom>0) || !motion) {
      const t=motion ? clamp((vh-bridge.top)/(vh*.78)):1;
      passage.forEach((word,i)=>word.style.opacity=.34+.66*ease(t*(passage.length+2)-i));
      orbitScroll=motion ? ease((vh*.82-chat.top)/(vh*.57)):0;
      const panel=motion ? ease((chat.top-vh*.12)/(vh*.79)):0;
      $('.demo-station').style.transform='perspective(1300px) rotateX('+panel*20+'deg) translateY('+panel*56+'px)';
    }
  }
  // A keyboard user can always bring the rear cover back into view.
  first.addEventListener('focusin',event=>{
    if(event.target.matches(':focus-visible') && second.getBoundingClientRect().top<first.getBoundingClientRect().bottom) {
      examples.scrollIntoView({behavior:'instant'});
    }
  });
  links[0].onclick=e=>{e.preventDefault(); examples.scrollIntoView();};
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  pin.addEventListener('change',layout);
  reduced.addEventListener('change',layout);
  document.addEventListener('studio-language',words);
  document.addEventListener('visibilitychange',()=>{
    document.body.classList.toggle('page-paused',document.hidden);
    schedule();
  });
  new IntersectionObserver(([e])=>opening.classList.toggle('in-view',e.isIntersecting)).observe(opening);
  new ResizeObserver(schedule).observe(document.body);
  words();
  layout();
  const previewSweep = new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting) return;
    previewSweep.disconnect();
    if(!manual && !selected && !pin.matches && !reduced.matches) {
      setSplit(100);
      choosePhase(2);
    }
  },{threshold:.3});
  previewSweep.observe(compare);

  // Two sweeps of fine light converge just below the glass V.
  function drawLight() {
    const canvas=$('.streams'), ctx=canvas.getContext('2d');
    if(!ctx) return;
    let time=0, target=0, pointer=0;
    opening.addEventListener('pointermove',e=>{
      const bounds=opening.getBoundingClientRect();
      target=(e.clientY-bounds.top)/bounds.height-.5;
    },{passive:true});
    opening.addEventListener('pointerleave',()=>{target=0;});
    scene(canvas,dt=>{
      const w=canvas.clientWidth,h=canvas.clientHeight, phone=compact.matches;
      const dpi=Math.min(devicePixelRatio,1.5,Math.sqrt((low||phone?480000:1460000)/(w*h)));
      if(canvas.width!==Math.round(w*dpi)||canvas.height!==Math.round(h*dpi)){
        canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi);
      }
      time+=dt;
      pointer+=(target-pointer)*(1-Math.exp(-dt*3));
      const t=time*.61;
      const cx=phone?w*.52:w*.5+Math.min(w*.88,1312)*.282;
      const cy=phone?h*.81:h*.805;
      const reach=phone?h*.42:h;
      ctx.setTransform(dpi,0,0,dpi,0,0);
      ctx.clearRect(0,0,w,h);
      ctx.globalCompositeOperation='lighter';
      const fade=ctx.createRadialGradient(cx,cy,0,cx,cy,w*.61);
      fade.addColorStop(0,'#5e22e261');fade.addColorStop(.42,'#3c1b962e');fade.addColorStop(1,'#14034400');
      ctx.fillStyle=fade;
      ctx.fillRect(0,0,w,h);
      const count=low||phone ? 17 : 39;
      for(const side of [-1,1]) {
        const right=side===1;
        const len=right?w-cx+50:cx+50;
        const colors=ctx.createLinearGradient(cx,cy,cx+len*side,cy);
        colors.addColorStop(0,'#edceff');
        colors.addColorStop(.15,'#ae70ff');
        colors.addColorStop(.47,'#853afc');
        colors.addColorStop(.79,right?'#986dfa':'#7642ff7d');
        colors.addColorStop(1,right?'#7b36ff':'#7351ed33');
        ctx.strokeStyle=colors;
        for(let band=0;band<2;band++) {
          const phase=t+band*2;
          const wave=Math.sin(phase);
          const dx=side*len;
          for(let i=-2;i<count;i++) {
            const k=Math.max(i,0)/count;
            const strand=k*k+.006*Math.cos(i*81);
            const y1=cy+reach*(.028*wave+strand*.064-.035*band);
            const y2=y1+side*len*.34*(.055*wave-.04+pointer*.23);
            const y3=cy+reach*((right||phone?-.56:.033)+.12*Math.sin(phase*.85)+strand*.34+band*.13+pointer*.25);
            const y4=cy+reach*((right||phone?-.69:-.025)+.08*wave+strand*.38+band*.13+pointer*.25);
            ctx.beginPath();
            ctx.moveTo(cx,y1);
            ctx.bezierCurveTo(cx+dx*.34,y2,cx+dx*.63,y3,cx+dx,y4);
            ctx.lineWidth=i===-2?48:i===-1?12:i%5===0?1.6:.83;
            ctx.globalAlpha=(i===-2?.039:i===-1?.081:.19+.38*(1-k)**4)*(band?.73:1);
            if(i>0 && i%4===1) {
              ctx.setLineDash([len*.12,len*1.26]);
              ctx.lineDashOffset=len*((-t*(.38+k*.25)+k*15)%1.38);
              ctx.globalAlpha=.7;
            }
            ctx.stroke();
            if(i>0 && i%4===1)ctx.setLineDash([]);
          }
        }
      }
      ctx.globalAlpha=1;
      return !low;
    },compact.matches?20:30);
  }
  drawLight();

  // Shared paths for the orbit and the particle illustrations in the FAQ.
  const icons = {
    layers:'M2 7 12 2 22 7 12 12Z M2 12 12 17 22 12 M2 17 12 22 22 17',
    clock:'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20 M12 6v6l4 2',
    chat:'M4 3h16q2 0 2 2v11q0 2-2 2h-10l-6 4v-4q-2 0-2-2V5q0-2 2-2Z M7 9h10 M7 13h6',
    loop:'M3 11a9 9 0 0 1 15-6l3 3 M21 3v5h-5 M21 13a9 9 0 0 1-15 6l-3-3 M3 21v-5h5',
    key:'M13 14a6.6 6.6 0 1 0-3-3l-8 8v3h4v-3h3v-2Z M16 7h.2',
    code:'M7 6 1 12l6 6 M17 6l6 6-6 6 M14 3l-4 18',
    send:'M2 10 22 2 15 22 11 13Z M11 13 22 2',
    cursor:'M3 2 11 21 13 14 20 12Z M17 16l5 5',
    desktop:'M4 3h16q2 0 2 2v11H2V5q0-2 2-2Z M12 16v5 M7 21h10 M2 7h20',
    globe:'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20 M2 12h20 M12 2q-9 10 0 20 9-10 0-20Z',
    question:'M6 8a6 6 0 1 1 9 5q-3 1.5-3 4 M12 21v.2'
  };
  function constellation(){
    const items=[];
    for(const [n,key] of ['desktop','send','code','layers','globe','chat','cursor','clock'].entries()){
      if(n<2) {
        const ring=document.createElement('div');
        ring.className='orbit-ring';
        ring.style.cssText='--w:'+(n?87:59)+'%;--h:'+(n?67:45)+'%';
        orbit.append(ring);
      }
      const point=document.createElement('div');
      point.className='satellite';
      point.innerHTML='<svg viewBox="0 0 24 24"><path d="'+icons[key]+'"/></svg>';
      orbit.append(point);
      items.push(point);
    }
    const core=orbit.querySelector('.orbit-core');
    const rings=all('.orbit-ring');
    let time=0;
    scene(orbit,dt=>{
      time+=dt*.19;
      const w=orbit.clientWidth, h=orbit.clientHeight;
      const shift=orbitScroll;
      const phi=-.14;
      const spacing=Math.min(w*.105,106);
      items.forEach((item,i)=>{
        const r=i%2?.435:.295;
        const angle=Math.floor(i/2)*tau/4+(i%2?.65:0)+time*(i%2?1:-1);
        const x=w*r*Math.cos(angle),y=h*r*.77*Math.sin(angle);
        const px=mix(x*Math.cos(phi)-y*Math.sin(phi),spacing*(i-3.5),shift);
        const py=mix(y*Math.cos(phi)+x*Math.sin(phi),h*.25,shift);
        const s=mix(.86+.18*Math.sin(angle),.8,shift);
        item.style.transform='translate(-50%,-50%) translate3d('+px+'px,'+py+'px,0) scale('+s+') rotate('+((1-shift)*11*Math.cos(angle))+'deg)';
      });
      for(const ring of rings)ring.style.opacity=1-shift;
      core.style.transform='translateY('+(-24*shift)+'%) scale('+(1-shift*.22)+')';
      return true;
    },low?16:30);
  }
  constellation();

  // Local examples are never sent to the contact API. The live panel retains
  // its draft, history, consent notice and request lifecycle when switched out.
  function examplesChat(){
    const sample=$('#sample'), live=$('#demoPanel'), log=$('.transcript');
    const tabs=all('.demo-switch button'), choices=all('.sample-options button');
    const ru=[
      ['Нужен дом с тремя спальнями. Есть такие?', 'Да. Хотите одноэтажный дом или рассмотрите два этажа?', 'Один этаж и выход из кухни на террасу.'],
      ['Можно посчитать стоимость дома?', 'Да. Какая площадь вам нужна и где находится участок?', '120 м², рядом с Выборгом.'],
      ['Хочу увидеть готовый дом. Можно в выходные?', 'Уточню у менеджера. В какой день вам удобнее приехать?', 'В субботу после двух.']
    ];
    const en=[
      ['Do you have a house with three bedrooms?', 'Yes. Would you prefer one floor or two?', 'Just one, with a terrace off the kitchen.'],
      ['Can you estimate the cost of a house?', 'Sure. How large should it be, and where is the plot?', '120 m², near Vyborg.'],
      ['Could I visit a finished home this weekend?', 'I can check with the team. When would you like to visit?', 'Saturday after 2 pm.']
    ];
    const result=$('.sample-result');
    const outcomes=()=>copy([
      ['Планировка дома','Три спальни и кухня с выходом на террасу'],
      ['Запрос сметы','Дом 120 м², Выборгский район'],
      ['Время для просмотра','Суббота, после 14:00']
    ],[
      ['Floor plan','Three bedrooms and a kitchen with terrace access'],
      ['Estimate request','120 m² home near Vyborg'],
      ['Preferred visit time','Saturday, after 2 pm']
    ]);
    let mode=0, topic=0, elapsed=0, refresh;
    function reset(){
      elapsed=0;
      log.replaceChildren();
      result.hidden=true;
      result.dataset.topic=topic;
      const [name,info]=outcomes()[topic];
      result.querySelector('strong').textContent=name;
      result.querySelector('span').textContent=info;
      choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===topic)));
      refresh?.();
    }
    function select(index) {
      mode=index;
      tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
      sample.hidden=!!index;
      live.hidden=!index;
      if (!mode) refresh?.();
    }
    choices.forEach((b,i)=>b.onclick=()=>{topic=i;reset();});
    tabs.forEach((b,i)=>b.onclick=()=>select(i));
    $('#replay-sample').onclick=reset;
    document.addEventListener('studio-language',reset);
    reset();
    select(0);
    refresh=scene(sample,dt=>{
      if(mode) return;
      elapsed+=dt;
      const rows=copy(ru,en)[topic];
      let left=reduced.matches?100:elapsed;
      for(const [i,text] of rows.entries()){
        if(left<=0) return true;
        const message=log.children[i]||document.createElement('p');
        if(!message.parentNode) {
          message.className='msg '+(i===1?'bot':'user');
          log.append(message);
        }
        const length=text.length*.021;
        const typing=left<length;
        const value=typing ? text.slice(0,Math.max(1,Math.ceil(left/.023))) : text;
        if(message.textContent!==value)message.textContent=value;
        message.classList.toggle('typing',typing);
        left-=length+.36;
      }
      if(left<=0) return true;
      result.hidden=false;
      return false;
    },30);
  }
  examplesChat();

  // Draw a new constellation on each answer. Sort both shapes around their
  // centre to avoid a cross-screen burst when the selected question changes.
  function answers(){
    const canvas=$('.faq-symbol'), g=canvas.getContext('2d');
    if(!g || !window.Path2D) return;
    const source=document.createElement('canvas');
    source.width=source.height=160;
    const mask=source.getContext('2d',{willReadFrequently:true});
    const details=all('.questions details');
    const keys=['layers','clock','chat','loop','key','code'];
    const count=low||compact.matches ? 640 : 1450;
    const shapes=new Map();
    function shape(key){
      if(shapes.has(key)) return shapes.get(key);
      mask.setTransform(5,0,0,5,20,20);
      mask.clearRect(-4,-4,32,32);
      mask.strokeStyle='#fff';
      mask.lineJoin=mask.lineCap='round';
      mask.lineWidth=2;
      mask.stroke(new Path2D(icons[key]));
      const pixels=mask.getImageData(0,0,160,160).data;
      const points=[];
      for(let j=0;j<160*160;j++){
        if(pixels[4*j+3]<95)continue;
        const x=(j%160-80)/160, y=(Math.floor(j/160)-80)/160;
        points.push([x,y,Math.atan2(y,x)]);
      }
      points.sort((a,b)=>a[2]-b[2]);
      const result=Array.from({length:count},(_,i)=>points[Math.floor(i*points.length/count)]);
      shapes.set(key,result);
      return result;
    }
    const points=Array.from({length:count},(_,i)=> {
      const a=tau*(i/count-.5);
      return {x:Math.cos(a)*.42,y:Math.sin(a)*.42,angle:a,seed:(i*43.517)%1};
    });
    let target, time=0, queued=false;
    const refresh=scene(canvas,dt=>{
      if(!target) return false;
      const width=Math.min(780,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio)));
      if(!width)return false;
      if(canvas.width!==width)canvas.width=canvas.height=width;
      const still=reduced.matches;
      time=still ? 2 : time+dt;
      const k=still ? 1 : 1-Math.exp(-dt*9);
      g.clearRect(0,0,width,width);
      g.save();
      g.translate(width/2,width/2);
      g.scale(width,width);
      const light=g.createLinearGradient(-.12,-.36,.12,.4);
      light.addColorStop(0,'#fff6ff');light.addColorStop(.42,'#b695ff');light.addColorStop(1,'#7448f6');
      g.fillStyle=light;
      for(const [i,p] of points.entries()){
        const dest=target[i];
        p.x+=(dest[0]-p.x)*k;
        p.y+=(dest[1]-p.y)*k;
        const t=p.angle+time*.38;
        const wave=Math.sin(p.seed*84+time*1.4);
        const shift=Math.max(0,1-time*1.55)*.135*Math.sin(p.seed*31);
        const dx=p.x+Math.sin(t)*shift,dy=p.y+Math.cos(t)*shift;
        const r=(count<1000?.006:.0036)+.0046*p.seed;
        g.globalAlpha=.68+.3*wave;
        g.beginPath();
        g.arc(dx+wave*.005,dy+.006*Math.cos(t*6),r,0,tau);
        g.fill();
        if(i%5===0) {
          g.globalAlpha=.24+.21*wave;
          g.fillRect(.45*Math.cos(t),.45*Math.sin(t),r,r);
        }
      }
      g.restore();
      return !low || time<1.7;
    },low||compact.matches?18:30);
    function change(){
      queued=false;
      const next=shape(keys[details.findIndex(d=>d.open)]||'question');
      if(next===target)return;
      time=0;
      target=next;
      refresh();
    }
    details.forEach(d=>d.addEventListener('toggle',()=>{
      if(!queued)requestAnimationFrame(change);
      queued=true;
    }));
    change();
  }
  answers();
})();
