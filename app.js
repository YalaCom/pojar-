'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const hero = $('#home');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let motion = !reduced.matches, inView = true;
const movie = $('#movie video'), fire = $('.fire'), ambience = $('#ambience');
const scenes = all('.scene'), shots = all('[data-shot]');
const viewer = $('#viewer');
let scene = 0, photo = 0;
function enter(elements, offset=22) {
  if (motion && window.anime) anime({targets:elements,translateY:[offset,0],opacity:[0,1],duration:750,delay:anime.stagger(95),easing:'easeOutCubic'});
}
enter(all('.intro .rise, h1, .controls'));
const onScreen = new IntersectionObserver(items => {
  for (const i of items) {
    if(i.target === hero) {inView=i.isIntersecting && !hero.hidden; sync();}
  }
});



const calls = [
  ['San Fierro','Первый расчёт, на выезд!',-5,-2],
  ['Doherty','Едем через Догерти. Дайте проезд!',-19,-11],
  ['Easter Basin','Пожар на складе. Подаём воду!',-29,16]
];
function switchScene(step){
  scene=(scene+step+scenes.length)%scenes.length;
  scenes.forEach((s,i)=>s.classList.toggle('current',i===scene));
  $('#count').textContent='0'+(scene+1);
  $('.track em').style.width=((scene+1)*100/scenes.length)+'%';
  const [place, report, x, y] = calls[scene];
  $('#district').textContent=place;
  $('#report').textContent=report;
  $('.radar img').style.transform='translate('+x+'%, '+y+'%)';
  hero.dataset.view=scene;
  enter([$('#count'),$('.comms')],8);
  if(motion)burst();
}
function showPhoto(n){
  photo=(n+shots.length)%shots.length;
  all('[data-filter]').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===Math.floor(photo/3))));
  shots.forEach((card,i)=>card.hidden=Math.floor(photo/3)!==Math.floor(i/3));
  const shot=shots[photo], image=$('#viewer img');
  image.src=shot.querySelector('img').src;
  image.alt=shot.textContent;
  $('#viewer span').textContent=shot.textContent;
  $('#wallpaper').href=image.src;
  enter([image],10);
}
function arrows(area, move){
  area.querySelector('.prev').onclick=()=>move(-1);
  area.querySelector('.next').onclick=()=>move(1);
  let start;
  area.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
  area.addEventListener('touchend',e=>{
    if(!start)return;
    const touch=e.changedTouches[0], dx=start.clientX-touch.clientX;
    if(Math.abs(dx)>55 && Math.abs(dx)>1.6*Math.abs(start.clientY-touch.clientY))move(Math.sign(dx));
    start=null;
  },{passive:true});
}
arrows(hero,switchScene);
arrows(viewer,d=>showPhoto(photo+d));
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea'))return;
  if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey)return;
  const d=e.key==='ArrowRight'?1:-1;
  if(viewer.open)showPhoto(photo+d);
  else if(!$('dialog[open]')&&scrollY<hero.offsetHeight*.6)switchScene(d);
});
function openDialog(el){
  rememberWelcome();
  el.showModal();
  sync();
  if(el.id==='movie')movie.play().catch(()=>{});
  if(motion&&window.anime)anime({targets:el,opacity:[0,1],scale:[.97,1],duration:280,easing:'easeOutQuad'});
}
shots.forEach((b,i)=>b.onclick=()=>{showPhoto(i);openDialog(viewer)});
all('[data-open]').forEach(b=>b.onclick=()=>openDialog($('#'+b.dataset.open)));
all('dialog').forEach(el=>{
  el.querySelector('.close').onclick=()=>el.close();
  el.onclick=e=>{
    if(e.target!==el)return;
    const rect=el.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)el.close();
  };
  el.onclose=()=>{
    if(el.id==='movie'){movie.pause();movie.currentTime=0;}
    sync();
  };
});
const jobArt=[['crew','Расчёт тушит пожар у склада'],['engine','Пожарная машина в пути'],['shot0','Пожарный с рацией'],['watch','Сотрудник FD в Сан-Фиерро']];
all('.duties details').forEach((el,i)=>el.ontoggle=()=>{
  if(!el.open)return;
  const pic=$('.feature img');
  pic.src='assets/'+jobArt[i][0]+'.webp';pic.alt=jobArt[i][1];
  if(motion&&window.anime){anime.remove(pic);anime({targets:pic,opacity:[.5,1],scale:[1.08,1],duration:650,easing:'easeOutCubic'})}
});

// Sparks use a small pre-rendered glow and a hot core. The plume drifts with the pointer.
const canvas=$('#sparks'), ctx=canvas.getContext('2d');
const ember=document.createElement('canvas');
ember.width=ember.height=42;
const ec=ember.getContext('2d'),fade=ec.createRadialGradient(21,21,0,21,21,21);
fade.addColorStop(0,'#ffb537');fade.addColorStop(.14,'#ff6212b0');fade.addColorStop(1,'#ff340000');
ec.fillStyle=fade;ec.fillRect(0,0,42,42);
let W,H,wind=0,target=0,particles=[],frame=0,last=0;
function spark(seed=false){
  const z=Math.random()**3;
  return {x:Math.random()*W*1.35,y:seed?Math.random()*H:H+15,
    v:24+z*98+Math.random()*40,r:.4+z*1.45,a:Math.random()*6.28,life:Math.random()*8};
}
function resize(){
  W=hero.clientWidth;H=hero.clientHeight;
  const d=Math.min(devicePixelRatio,1.5);
  canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0);
  particles=Array.from({length:Math.min(180,Math.floor(W*.12)+36)},()=>spark(true));
}
function burst(){
  for(let i=0;i<42;i++)particles.push({...spark(),v:120+Math.random()*240,fast:true,x:W*(.54+Math.random()*.6)});
}
function draw(t){
  frame=requestAnimationFrame(draw);
  if(t-last<24)return;
  const dt=Math.min(.06,(t-last)*.001);last=t;
  wind+=(target-wind)*dt*3;
  ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='lighter';
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];
    p.life+=dt; p.a+=dt*2;
    const vx=-.42+wind*.55+.33*Math.sin(p.a);
    p.x+=dt*vx*p.v;p.y-=p.v*dt;
    if(p.y<0||p.x<-30){if(p.fast)particles.splice(i,1);else particles[i]=spark();continue;}
    const r=p.r;
    ctx.globalAlpha=Math.max(0,Math.min(1,p.y/120))*(.6+.38*Math.sin(p.life*4))*(p.x<W*.47?.57:1);
    ctx.drawImage(ember,p.x-r*6,p.y-r*6,r*12,r*12);
    ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+vx*r*r*2,p.y-r*r*2);
    ctx.strokeStyle=r>1.3?'#ff8b38':'#ff6114';ctx.lineWidth=r;ctx.stroke();
  }
}
hero.addEventListener('pointermove',e=>{target=(e.clientX/W-.5)*2});
hero.addEventListener('pointerleave',()=>target=0);
new ResizeObserver(resize).observe(hero);
resize();
let sound=false;
ambience.volume=.55;
function sync(){
  const visible=inView&&!document.hidden&&!$('dialog[open]');
  document.body.classList.toggle('still',!motion);
  const control=$('#motion');
  control.setAttribute('aria-label',motion?'Остановить анимацию':'Включить анимацию');
  control.querySelector('use').setAttribute('href',motion?'#pause':'#play');
  if(motion&&visible){
    if(!frame)frame=requestAnimationFrame(draw);
    fire.muted=true;fire.play().catch(()=>{});
  }else{
    cancelAnimationFrame(frame);frame=0;fire.pause();
  }
  $('#sound').setAttribute('aria-pressed',String(sound));
  $('#sound').setAttribute('aria-label',(sound?'Выключить':'Включить')+' музыку West Coast');
  $('#soundText').textContent=sound?'Радио вкл':'Радио выкл';
  if(sound&&visible)ambience.play().catch(()=>{if(sound&&!ambience.paused)return;sound=false;$('#sound').setAttribute('aria-pressed','false');$('#soundText').textContent='Радио выкл'});
  else ambience.pause();
}
$('#motion').onclick=()=>{motion=!motion;sync()};
$('#sound').onclick=()=>{sound=!sound;sync()};
reduced.addEventListener('change',()=>{motion=!reduced.matches;sync()});
document.addEventListener('visibilitychange',sync);
onScreen.observe(hero);sync();

// A single welcome per tab, replayable from the recruitment page.
const invitation = $('#callout');
const inviteKey = 'srfd.welcome.v1';
let welcomeTimer;
function welcomeSeen() {
  try { return sessionStorage.getItem(inviteKey) === 'shown'; }
  catch { return false; }
}
function rememberWelcome() {
  clearTimeout(welcomeTimer);
  try { sessionStorage.setItem(inviteKey, 'shown'); } catch {}
}
function showWelcome(manual = false) {
  if ($('dialog[open]')) return;
  if (!manual && ((location.hash && location.hash!=='#home') || welcomeSeen() || document.hidden || scrollY > 60 ||
      document.activeElement !== document.body)) return;
  openDialog(invitation);
}
function routeWelcome() {
  if (location.hash !== '#invite') return false;
  showWelcome(true);
  return true;
}
$('#say-yes').onclick = () => {
  invitation.close();
  openDialog($('#join'));
  const field=$('#entry input');
  if(field && $('#arrival').value){field.value=$('#arrival').value.trim();field.focus()}
};
$('#maybe-later').onclick = () => invitation.close();
invitation.addEventListener('close', () => {
  if (location.hash === '#invite') history.replaceState(null, '', location.pathname + location.search);
});

if (!welcomeSeen() && (!location.hash || location.hash === '#home')) {
  const ready = $('#callout img').decode().catch(() => {});
  Promise.all([ready, document.fonts.ready]).then(() => {
    if (!welcomeSeen()) welcomeTimer = setTimeout(() => showWelcome(), 2200);
  });
}
const chiefObserver=new IntersectionObserver(([entry])=>{
  entry.target.classList.toggle('on-air',entry.isIntersecting);
});
chiefObserver.observe($('#chief'));

// One visible screen per URL. Keep the sections mounted to preserve edits and game state.
(() => {
  const pages = all('main > section');
  const main = $('main');
  const tabs = all('#links a');
  const sub = $('#subnav');
  const title = document.title;
  const names = new Map([...tabs,...all('.directory a')].map(a=>[a.hash,a.querySelector('span')?.textContent || a.textContent]));
  const groups = all('.directory article').map(card=>[...card.querySelectorAll('a')]);
  if ('scrollRestoration' in history) history.scrollRestoration='manual';
  function route(initial=false) {
    const hash=location.hash;
    const active=pages.find(p=>'#'+p.id===hash) || hero;
    const key='#'+active.id;
    if(hash && hash!=='#invite' && key!==hash)history.replaceState(null,'','#home');
    all('dialog[open]').forEach(d=>d.close());
    for(const p of pages)p.hidden=p!==active;
    const group=groups.find(links=>links.some(a=>a.hash===key));
    const tab=tabs.find(a=>a.hash===key) || tabs.find(a=>a.hash===(group===groups[0]?'#games':key==='#collection'||key==='#quests'?'#profile':'#sections'));
    for(const a of tabs){
      a.classList.toggle('active',a===tab);
      if(a===tab)a.setAttribute('aria-current',a.hash===key?'page':'location');
      else a.removeAttribute('aria-current');
    }
    const subLinks=(group||[]).map(a=>{
      const copy=document.createElement('a');
      copy.href=a.hash;copy.textContent=a.textContent;
      if(a.hash===key)copy.setAttribute('aria-current','page');
      return copy;
    });
    sub.firstElementChild.replaceChildren(...subLinks);
    sub.hidden=!group;
    main.dataset.page=active.id;
    document.body.dataset.page=active.id;
    document.title=active===hero?title:names.get(key)+' — Saint Rose FD';
    inView=active===hero;
    sync();
    if(!initial){
      active.tabIndex=-1;
      active.focus({preventScroll:true});
      if(motion)active.animate([{opacity:.55,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'});
    }
    window.scrollTo({top:0,behavior:'instant'});
    routeWelcome();
  }
  addEventListener('hashchange',()=>route());
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
    if(a.hash===location.hash){
      e.preventDefault();
      window.scrollTo({top:0,behavior:'instant'});
    }
  });
  route(true);
})();
