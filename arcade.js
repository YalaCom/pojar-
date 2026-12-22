'use strict';
const reduceGameEffects=matchMedia('(prefers-reduced-motion: reduce)');
const jobs=[
  {name:'Калтон-Хайтс',place:'Жилой квартал',art:'hills',seconds:25,rounds:1,hp:1,
   description:'На склоне вспыхнули четыре окна. Попади струёй в каждый очаг.',
   coords:[[13,54],[30,49],[49,47],[66,51]],pin:[18,48],path:'M 240 604 L 445 540 L 298 403 L 180 320'},
  {name:'Догерти',place:'Автомастерская',art:'garage',seconds:22,rounds:2,hp:2,
   description:'В гараже две волны огня. Каждому очагу нужны два попадания.',
   coords:[[17,71],[36,63],[55,52],[82,61],[25,44],[48,68],[68,47],[89,67]],pin:[51,55],path:'M 240 604 L 445 540 L 298 403 L 402 423 L 510 367'},
  {name:'Истер-Бейсин',place:'Ночной порт',art:'port',seconds:20,rounds:3,hp:2,
   description:'В порту загорелись контейнеры. Три волны по четыре очага. Попади дважды в каждый до конца отсчёта.',
   coords:[[37,60],[55,53],[70,65],[87,58],[27,66],[47,51],[67,61],[83,42],[33,55],[51,67],[73,45],[91,61]],pin:[84,52],path:'M 240 604 L 483 532 L 526 575 Q 633 449 696 420 L 840 347'}
];
const game=$('#arcade'),stage=$('.playfield'),targets=$('#targets'),curtain=$('#curtain');
const spray=$('#water'),water=spray.getContext('2d');
let selected=0,mode='idle',wave=0,done=0,remaining=0,deadline=0,frameId=0,bursts=[];
const timeText=n=>(n/1000).toFixed(1).replace('.',',')+' с';
function pick(i){
  selected=i;
  const job=jobs[i],best=player.times[i];
  all('[data-place]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.place===i)));
  $('#roadTrace').setAttribute('d',job.path);
  $('#orders').textContent=job.description;
  $('#bestTime').textContent=best?'Лучшее время — '+timeText(best):'Время на выезд — '+job.seconds+' с';
  $('#clearCount').textContent='Пройдено '+player.times.filter(Boolean).length+' / 3';
  all('#missions button').forEach((b,k)=>b.querySelector('small').textContent=player.times[k]?'✓ '+timeText(player.times[k]):jobs[k].seconds+' с');
}
jobs.forEach((job,i)=>{
  const pin=all('.pin')[i];
  pin.style.left=job.pin[0]+'%';pin.style.top=job.pin[1]+'%';
  const btn=document.createElement('button');
  btn.dataset.place=i;
  btn.innerHTML='<span>'+job.name+'<i>'+job.place+'</i></span><small></small>';
  btn.onclick=pin.onclick=()=>pick(i);$('#missions').append(btn);
});
pick(0);
function stopLoop(){cancelAnimationFrame(frameId);bursts=[];water.clearRect(0,0,spray.width,spray.height)}
function overlay(title,text,primary,fn,extra){
  curtain.hidden=false;$('#headline').textContent=title;$('#instructions').textContent=text;
  const area=$('#playButtons');area.replaceChildren();
  const go=action(primary,fn,'primary',area);
  if(extra)action('Ещё раз',startGame,'outlined',area);
  $('#freeze').hidden=true;
  go.focus({preventScroll:true});
}
function prepare(){
  stopLoop();mode='ready';targets.replaceChildren();
  const job=jobs[selected];
  $('#sceneArt').src='assets/'+job.art+'.webp';$('#incident').textContent=job.place;
  $('#hits').textContent=job.rounds*4+(job.rounds>1?' очагов':' очага');
  $('#clock').textContent=job.seconds+' с';
  $('#record').textContent=player.times[selected]?'Рекорд '+timeText(player.times[selected]):job.name;
  if(!game.open)openDialog(game);
  overlay('Расчёт на месте',job.description+' Нажимай на пламя или используй клавиши 1–4.','Начать',startGame);
}
$('#acceptCall').onclick=prepare;
let attempt,session=0;
async function startGame(){
  const rev=++session;
  attempt=null;
  if(window.fd?.me){
    mode='loading';$('#playButtons').replaceChildren();$('#instructions').textContent='Связываемся с диспетчером…';
    const ticket=await window.fd.start(selected);
    if(rev!==session||!game.open)return;
    if(ticket)attempt={job:selected,ticket,trace:[],since:performance.now()};
    else $('#record').textContent='Без зачёта • нет связи';
  }
  const job=jobs[selected];wave=done=0;remaining=job.seconds*1000;
  targets.replaceChildren();generateWave();resume();
}
function generateWave(){
  const job=jobs[selected];
  for(let i=0;i<4;i++){
    const [x,y]=job.coords[wave*4+i];
    const b=document.createElement('button');b.className='flame';b.style.left=x+'%';b.style.top=y+'%';
    b.setAttribute('aria-label','Тушить очаг '+(i+1));
    b.innerHTML='<svg class="icon"><use href="#firemark"/></svg><b>'+(i+1)+'</b><i></i>';
    b.dataset.hp=job.hp;
    b.onclick=()=>{
      if(mode!=='play'||b.disabled)return;
      if(performance.now()>=deadline){finish(false);return}
      if(attempt)attempt.trace.push([i,Math.floor(performance.now()-attempt.since)]);
      bursts.push({x:x/100,y:y/100,at:performance.now()});
      b.dataset.hp=+b.dataset.hp-1;
      if(+b.dataset.hp)return;
      b.disabled=true;done++;
      if(done%4===0){
        wave++;
        if(wave===job.rounds){finish(true);return}
        targets.replaceChildren();generateWave();
      }
    };
    targets.append(b);
  }
}
function resizeSpray(){
  spray.width=stage.clientWidth; spray.height=stage.clientHeight;
}
new ResizeObserver(resizeSpray).observe(stage);
function waterFx(now){
  const w=spray.width,h=spray.height;
  water.clearRect(0,0,w,h);
  bursts=bursts.filter(p=>now-p.at<320);
  if(reduceGameEffects.matches)return;
  for(const p of bursts){
    const t=(now-p.at)/320,x=p.x*w,y=p.y*h;
    water.globalAlpha=Math.max(0,1-t);
    water.lineCap='round';
    for(const [color,line] of [['#2996c5',13],['#70dcff',9],['#efffff',4]]){
      water.strokeStyle=color;water.lineWidth=line;water.beginPath();
      water.moveTo(w*.5,h+8);water.quadraticCurveTo(w*.45+x*.1,y-20,x,y);water.stroke()
    }
    water.fillStyle='#ddfbff';
    for(let i=0;i<16;i++){
      const a=i*2.39,d=t*(32+(i%5)*10);
      water.beginPath();water.arc(x+Math.cos(a)*d,y+Math.sin(a)*d+32*t*t,4*(1-t),0,Math.PI*2);water.fill();
    }
  }
  water.globalAlpha=1;
}
function tick(now){
  if(mode!=='play')return;
  remaining=Math.max(0,deadline-now);
  $('#clock').textContent=timeText(remaining);
  $('#hits').textContent='Потушено '+done+' / '+jobs[selected].rounds*4;
  waterFx(now);
  if(!remaining){finish(false);return}
  frameId=requestAnimationFrame(tick);
}
function resume(){
  mode='play';curtain.hidden=true;$('#freeze').hidden=false;
  deadline=performance.now()+remaining;
  targets.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
  tick(performance.now());
}
function pause(){
  if(mode!=='play')return;
  remaining=Math.max(0,deadline-performance.now());mode='paused';stopLoop();
  const extra=attempt?' После паузы выезд идёт только в личный рекорд.':'';attempt=null;
  overlay('Пауза','Осталось '+timeText(remaining)+'.'+extra,'Продолжить',resume);
}
$('#freeze').onclick=pause;
function finish(win){
  mode='done';stopLoop();const job=jobs[selected];
  const elapsed=Math.max(1,Math.round(job.seconds*1000-deadline+performance.now()));
  $('#hits').textContent='Потушено '+done+' / '+job.rounds*4;
  if(!win){overlay('Время вышло','Погашено '+done+' из '+job.rounds*4+'. Попробуй ещё раз.','Повторить',startGame);return}
  const record=(!player.times[selected]||elapsed<player.times[selected]);
  if(record)player.times[selected]=elapsed;
  savePlayer();pick(selected);
  $('#record').textContent='Рекорд '+timeText(player.times[selected]);
  if(attempt){
    const rev=session;
    window.fd.finish(attempt).then(text=>{if(rev===session&&mode==='done')$('#instructions').textContent+=' '+text});
  }
  const next=player.times.findIndex(t=>!t);
  overlay('Пожар потушен!',(record?'Новый рекорд! ':'Твоё время — ')+timeText(elapsed)+'. '+(next<0?'Все районы пройдены. Нашивка «Весь город» в твоём деле.':'Открыто районов '+player.times.filter(Boolean).length+' из 3.'),next<0?'Личное дело':'Следующий вызов',()=>{
    if(next<0){game.close();location.hash='profile'}else{pick(next);prepare()}
  },true);
}
game.addEventListener('keydown',e=>{
  if(e.repeat||mode!=='play')return;
  if(/^[1-4]$/.test(e.key)){e.preventDefault();targets.children[+e.key-1]?.click()}
  if(e.key.toLowerCase()==='p')pause();
});
game.addEventListener('close',()=>{session++;mode='idle';stopLoop();targets.replaceChildren()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

