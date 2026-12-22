'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const hero = $('#home');
const movie = $('#movie video'), ambience = $('#ambience');
const scenes = all('.scene'), shots = all('[data-shot]');
const viewer = $('#viewer');
let scene = 0, photo = 0;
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
}
function arrows(area, move){
  area.querySelector('.prev').onclick=()=>move(-1);
  area.querySelector('.next').onclick=()=>move(1);
  if(area===hero)return;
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
  else if(!hero.hidden&&!$('dialog[open]'))switchScene(d);
});
function openDialog(el){
  el.showModal();
  sync();
  if(el.id==='movie')movie.play().catch(()=>{});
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
});

let sound=false;
ambience.volume=.55;
function sync(){
  const visible=!hero.hidden&&!document.hidden&&!$('dialog[open]');
  $('#sound').setAttribute('aria-pressed',String(sound));
  $('#sound').setAttribute('aria-label',(sound?'Выключить':'Включить')+' музыку West Coast');
  $('#soundText').textContent=sound?'Радио вкл':'Радио выкл';
  if(sound&&visible)ambience.play().catch(()=>{if(sound&&!ambience.paused)return;sound=false;$('#sound').setAttribute('aria-pressed','false');$('#soundText').textContent='Радио выкл'});
  else ambience.pause();
}
$('#sound').onclick=()=>{sound=!sound;sync()};
document.addEventListener('visibilitychange',sync);

// Recruitment is opt-in via the department page or a direct invitation link.
const invitation=$('#callout');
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
    const mission=window.FireHall?.lookup(hash);
    const active=mission?$('#games'):pages.find(p=>'#'+p.id===hash) || hero;
    const key='#'+active.id;
    if(!mission && hash && hash!=='#invite' && key!==hash)history.replaceState(null,'','#home');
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
    sub.hidden=!group || key==='#games';
    main.dataset.page=active.id;
    document.body.dataset.page=active.id;
    document.title=active===hero?title:(mission?.name||names.get(key))+' — Saint Rose FD';
    window.FireHall?.show(mission);
    sync();
    if(!initial){
      active.tabIndex=-1;
      active.focus({preventScroll:true});
    }
    window.scrollTo({top:0,behavior:'instant'});
    if(hash==='#invite')openDialog(invitation);
  }
  addEventListener('hashchange',()=>route());
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
    if(a.hash===location.hash || (a.hash==='#home'&&!location.hash)){
      e.preventDefault();
      window.scrollTo({top:0,behavior:'instant'});
    }
  });
  route(true);
})();
