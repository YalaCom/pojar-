'use strict';
// Each challenge supplies a fresh simulation and a renderer in a 600 × 540 space.
window.FireHall=(()=>{
 const el=id=>document.getElementById('fg-'+id);
 const catalog=[
 ['airdrop','Огненный фронт','Тушение','Сброс воды с самолёта',65,airdrop,'Погаси 5 лесных пожаров. Нажми на поле или пробел для сброса. Вода летит вперёд по инерции. Ориентируйся на белую метку на земле.'],
 ['stream','Стена огня','Тушение','Управление брандспойтом',45,stream,'Зажми палец или мышь на огне и веди струю по окнам. Потуши 12 очагов. Отпускай, чтобы пополнить бак.'],
 ['hydrant','Подай воду','Логика','Сборка трубопровода',100,hydrant,'Поворачивай секции касанием. Соедини голубой ввод слева с выходом справа. Подай воду на трёх схемах.'],
 ['catch','Прыжок веры','Спасение','Спасательный батут',40,cushion,'Передвигай батут пальцем, мышью или стрелками. Поймай 8 человек. Красная стрелка покажет, откуда прыгнут. Можно пропустить двоих.'],
 ['pilot','Сквозь дым','Техника','Пилотирование вертолёта',50,pilot,'Зажми поле или пробел для подъёма, отпусти для снижения. Пройди 10 просветов. Дым отнимает жизнь и 8 секунд. У тебя три жизни.'],
 ['thermal','Тепловизор','Спасение','Поиск в задымлённом здании',55,thermal,'Веди сканер по плану здания. Чем ближе человек, тем ярче сигнал. Удерживай прицел на цели до полного круга. Найди пятерых.'],
 ['exit','Выход из огня','Спасение','Лабиринт с огненными ловушками',80,escape,'Забери троих и доберись до зелёного выхода. Нажимай на соседние клетки или используй стрелки. Пережди огонь, пока проход не откроется.'],
 ['pump','Под давлением','Техника','Балансировка насоса',45,pump,'Зажми поле или пробел, чтобы поднять давление. Отпусти для снижения. Удерживай стрелку в зелёной зоне суммарно 12 секунд. Цель смещается.'],
 ['radio','Смена 911','Техника','Распределение экипажей',45,operator,'По тексту заявки выбери одну из трёх машин. Сверяйся с подписями. Отправь 12 экипажей, допустив не больше двух ошибок. Клавиши 1, 2, 3 или касание.'],
 ['forest','Огненный рубеж','Логика','Пошаговая защита леса',120,forest,'Защити дом 9 ходов или отрежь огню все пути к нему. Нажми на дерево, чтобы сделать просеку. За ход огонь продвигается на клетку по вертикали и горизонтали.'],
 ['harbor','Горящий порт','Тушение','Водный арканоид',100,harbor,'Двигай катер пальцем, мышью или стрелками. Отбивай каплю воды в горящие контейнеры. Удар краем катера меняет угол. Разбей все блоки за три попытки.'],
 ['power','Короткое замыкание','Логика','Головоломка с переключателями',100,power,'Погаси все индикаторы на трёх щитках. Нажатие переключает выбранный индикатор и его соседей сверху, снизу, слева и справа.']
 ].map(([id,name,genre,subtitle,limit,create,help],index)=>({id,name,genre,subtitle,limit,create,help,index}));
 const old=[
 {id:'dispatch',genre:'Тушение',name:'На вызов',subtitle:'Выезды в зачёт топа месяца',art:'crew'},
 {id:'hills',genre:'Техника',name:'Горки',subtitle:'Заезд по холмам на пожарной машине',art:'engine'},
 {id:'signal',genre:'Логика',name:'Запомни сигнал',subtitle:'Проверка памяти • 5 раундов',art:'shot0'}
 ];
 const genres=['Все','Тушение','Спасение','Техника','Логика'];
 const palette=['','#ffbb49','#71e6c6','#8acbff','#c6acff'];
 const games=[...catalog,...old],hall=document.getElementById('hall'),arena=document.getElementById('arena');
 const key='srfd.rescue.records.1',records={};
 let storage=true;
 try{
   const saved=JSON.parse(localStorage.getItem(key)||'{}');
   for(const m of catalog)if(Number.isFinite(saved?.[m.id])&&saved[m.id]>0&&saved[m.id]<=m.limit)records[m.id]=saved[m.id];
 }catch{storage=false}
 const stars=(m,t)=>'★'.repeat(t<=m.limit*.50?3:t<=m.limit*.75?2:1);
 const clock=s=>s.toFixed(1).replace('.',',')+' с';
 const cover=m=>m.art?'<img alt="" src="assets/'+m.art+'.webp">':'<i class="fg-art" style="background-position:'+((m.index%3)*50)+'% '+(Math.floor(m.index/3)*100/3)+'%"></i>';
 const list=el('list'),tabs=el('tabs');
 let filter=0;
 function library(){
   const count=Object.keys(records).length;
   el('progress').textContent=count+' / '+catalog.length;
   hall.querySelector('.hall-total b').style.width=count/catalog.length*100+'%';
   [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===filter)));
   list.innerHTML=games.filter(m=>!filter||genres[filter]===m.genre).map(m=>{
     const r=records[m.id],tone=palette[genres.indexOf(m.genre)];
     return '<a class="fg-tile" href="#'+m.id+'" style="--fg:'+tone+'"><div class="fg-pic">'+cover(m)+'<small>'+m.genre+'</small>'+(r?'<strong>'+stars(m,r)+' · '+clock(r)+'</strong>':'')+'</div><div class="fg-caption"><div><h3>'+m.name+'</h3><span>'+m.subtitle+'</span></div><b><svg class="icon"><use href="#play"/></svg></b></div></a>';
   }).join('');
 }
 for(const [i,name] of genres.entries()){
   const b=document.createElement('button');b.textContent=name+'  '+games.filter(m=>!i||m.genre===name).length;
   b.onclick=()=>{filter=i;library()};tabs.append(b);
 }
 library();
 const board=el('board'),g=board.getContext('2d',{alpha:false}),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const tau=Math.PI*2, sin=Math.sin,cos=Math.cos,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),rand=(a,b)=>a+Math.random()*(b-a),int=n=>Math.floor(Math.random()*n);
 const white='#fff6df',gold='#ffc049',blue='#6be4ff',green='#72f8bf',red='#ff643e',ink='#10111d';
 const shuffle=a=>{for(let i=a.length-1;i;i--){const j=int(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const near=(x,y,a,b)=>Math.hypot(x-a,y-b);
 const ui={x:300,y:275,held:false,left:false,right:false};
 let m,sim,mode='idle',time=0,last=0,raf=0,fx=[],audio,beeps=false,contact=null;
 function sound(freq=580,seconds=.1){
   if(!beeps||!audio)return;
   const o=audio.createOscillator(),v=audio.createGain(),now=audio.currentTime;
   o.type='sine';o.frequency.value=freq;v.gain.setValueAtTime(.055,now);v.gain.exponentialRampToValueAtTime(.0001,now+seconds);
   o.connect(v);v.connect(audio.destination);o.start();o.stop(now+seconds);
 }
 el('audio').onclick=()=>{
   try{audio??=new AudioContext();audio.resume();beeps=!beeps;el('audio').setAttribute('aria-pressed',String(beeps));sound()}
   catch{el('audio').disabled=true}
 };
 function rect(x,y,w,h,c,r=0){
   g.fillStyle=c;if(!r){g.fillRect(x,y,w,h);return}
   g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
 }
 function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 function arc(x,y,r,a,b,c,w){g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function poly(c,...p){g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
 function line(x,y,a,b,c,w=3){g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
 function txt(s,x,y,size=23,c=white,align='center',max=560){g.font='700 '+size+'px Golos, sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y,max)}
 function local(x,y,scale,fn,angle=0){g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);fn();g.restore()}
 function gradient(top,bottom,y=540){const p=g.createLinearGradient(0,0,0,y);p.addColorStop(0,top);p.addColorStop(1,bottom);return p}
 function glow(x,y,r,c){const p=g.createRadialGradient(x,y,0,x,y,r);p.addColorStop(0,c);p.addColorStop(1,c.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,p)}
 function city(sunset=false){
   rect(0,0,600,540,gradient(sunset?'#533053':'#072445',sunset?'#ff8b43':'#725070',340));
   dot(458,122,56,sunset?'#ffda88':'#ffeece');glow(458,122,110,'#ffb06c66');
   for(let j=0;j<2;j++)for(let i=0;i<15;i++){
     const x=42*i-j*15,y=250+j*76+55*sin(i*7.45+j*23);
     rect(x,y,44,540-y,j?'#17233b':'#392d49');if(i%3===0)rect(x+9,y-20,7,23,'#20203a');
     for(let k=0;k<6;k++)rect(x+6+13*(k%3),y+9+15*Math.floor(k/3),6,9,(k+i)%3?'#ffc98588':'#6aaac777');
   }
 }
 function tree(x,y,s,c='#10433e'){
   rect(x-3*s,y-15*s,6*s,16*s,'#432834');
   for(let i=0;i<3;i++){const w=(20-i*4)*s,b=y-(9+i*14)*s;poly(c,x-w,b,x+w,b,x,b-36*s)}
 }
 function fire(x,y,s=1){
   const f=reduced.matches?0:time,w=sin(f*8+x)*5;
   local(x,y,s,()=>{
     glow(0,-24,67,'#ff5400a8');
     for(let k=0;k<3;k++){
       const h=[69,47,25][k]+sin(f*10+y+k)*4;
       g.fillStyle=['#ff431b','#ff9d19','#ffed81'][k];g.beginPath();
       g.moveTo(0,0);g.bezierCurveTo(-40,0,-13,-h*.7,-23,-h*.8);
       g.quadraticCurveTo(-8,-h*.75,-8,-h*.5);
       g.quadraticCurveTo(6,-h*.8,w,-h);
       g.bezierCurveTo(32,-h*.68,34,-1,0,0);g.fill();
       g.scale(.74,1);
     }
   });
 }
 function pop(x,y,color=blue){
   sound(color===red?150:720);
   if(reduced.matches)return;
   for(let i=0;i<12;i++)fx.push({x,y,vx:rand(-135,135),vy:rand(-180,20),age:0,color});
 }
 function person(x,y,s=1,c=gold){
   local(x,y,s,()=>{
     line(-5,5,-10,21,ink,8);line(6,5,11,21,ink,8);line(-17,-10,0,1,c,7);line(17,-10,0,1,c,7);
     rect(-10,-8,20,20,c,5);rect(-10,3,20,4,white);dot(0,-16,11,'#362436');dot(0,-15,8,'#ffc399');rect(-12,-25,24,7,c,3);
   });
 }
 function meter(value){const s=String(value);if(el('meter').textContent!==s)el('meter').textContent=s}
 function hint(value){if(el('status').textContent!==value)el('status').textContent=value}
 function progress(n,goal,name){meter(name+'  '+n+' / '+goal);if(n>=goal)finish(true)}
 function pb(){const v=records[m.id];el('best').textContent=v?stars(m,v)+'  '+clock(v):'—'}
 function release(){ui.held=ui.left=ui.right=false;contact=null}
 function overlay(title,text,button){
   el('result').textContent=title;el('report').textContent=text;el('start').textContent=button;
   el('curtain').hidden=false;el('pause').disabled=true;el('next').hidden=mode!=='end';
 }
 function finish(won,msg='Время вышло'){
   if(mode!=='play')return;
   mode='end';release();cancelAnimationFrame(raf);
   let body=msg;
   if(won){
     const score=Math.max(.1,Math.ceil(time*10)/10),record=!records[m.id]||score<records[m.id];
     if(record){
       records[m.id]=score;
       try{localStorage.setItem(key,JSON.stringify(records))}catch{storage=false}
       pb();library();
     }
     body=stars(m,score)+'  ·  '+clock(score)+(record?'  ·  Новый рекорд':'')+(!storage?'  ·  Только до перезагрузки':'');
   }
   sound(won?1040:120,.36);overlay(won?'Задание выполнено':'Попробуй ещё',body,'Ещё раз');
 }
 function pause(){
   if(mode!=='play')return;
   mode='pause';release();cancelAnimationFrame(raf);overlay('Пауза',m.name,'Продолжить');
 }
 function paint(dt=0){
   g.save();g.lineCap='round';g.lineJoin='round';sim.draw();
   fx=fx.filter(p=>{
     p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=380*dt;
     if(p.age>.45)return false;
     dot(p.x,p.y,5*(1-p.age/.45),p.color);return true;
   });
   g.restore();
   const sec=Math.ceil(m.limit-time);
   if(el('time').textContent!==sec+' с')el('time').textContent=sec+' с';
 }
 function resize(){
   if(!m||arena.hidden||!board.clientWidth)return;
   const w=Math.min(1500,Math.round(board.clientWidth*Math.min(devicePixelRatio,2)));
   board.width=w;board.height=Math.round(w*.9);g.setTransform(w/600,0,0,board.height/540,0,0);paint();
 }
 function tick(now){
   if(mode!=='play')return;
   const dt=Math.max(0,Math.min((now-last)/1000,.08));last=now;
   const steps=Math.max(1,Math.ceil(dt*120));
   for(let i=0;i<steps&&mode==='play';i++){
     time=Math.min(m.limit,time+dt/steps);sim.step(dt/steps);
     if(time>=m.limit)finish(false);
   }
   paint(dt);
   if(mode==='play')raf=requestAnimationFrame(tick);
 }
 function prepare(){
   cancelAnimationFrame(raf);mode='ready';release();time=0;fx=[];ui.x=300;ui.y=275;
   sim=m.create();resize();overlay(m.name,m.help,'Начать');
 }
 function play(){
   if(mode==='end')prepare();
   if(mode!=='pause'&&mode!=='ready')return;
   mode='play';el('rules').open=false;el('curtain').hidden=true;el('pause').disabled=false;
   board.focus({preventScroll:true});last=performance.now();raf=requestAnimationFrame(tick);sound();
 }
 el('rules').ontoggle=()=>{if(el('rules').open)pause()};
 el('start').onclick=play;el('pause').onclick=pause;el('reset').onclick=()=>{prepare();play()};
 new ResizeObserver(resize).observe(board);
 function point(e){
   const r=board.getBoundingClientRect();
   ui.x=clamp(600*(e.clientX-r.left)/r.width,0,600);
   ui.y=clamp(540*(e.clientY-r.top)/r.height,0,540);
   sim.move?.(ui.x,ui.y);
 }
 board.onpointerdown=e=>{
   if(mode!=='play'||contact!==null||e.button!==0)return;
   board.setPointerCapture(e.pointerId);contact=e.pointerId;ui.held=true;
   point(e);sim.tap?.(ui.x,ui.y);if(mode==='end')paint();
 };
 board.onpointermove=e=>{if(mode==='play'&&(e.pointerId===contact||(contact===null&&e.pointerType==='mouse')))point(e)};
 board.onlostpointercapture=board.onpointercancel=board.onpointerup=e=>{if(e.pointerId===contact)release()};
 addEventListener('keydown',e=>{
   if(mode!=='play'||e.ctrlKey||e.altKey||e.metaKey)return;
   if(e.key==='Escape'||e.code==='KeyP'){pause();return}
   if(e.target!==board||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','Digit1','Digit2','Digit3'].includes(e.code))return;
   e.preventDefault();if(e.repeat)return;
   if(e.code==='Space'){ui.held=true;sim.tap?.(ui.x,ui.y)}
   if(e.code==='ArrowLeft')ui.left=true;
   if(e.code==='ArrowRight')ui.right=true;
   sim.key?.(e.code);if(mode==='end')paint();
 });
 addEventListener('keyup',e=>{
   if(e.code==='Space')ui.held=false;
   if(e.code==='ArrowLeft')ui.left=false;
   if(e.code==='ArrowRight')ui.right=false;
 });
 addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 function show(mission){
   if(!mission){
     pause();hall.hidden=false;arena.hidden=true;
     return;
   }
   hall.hidden=true;arena.hidden=false;
   el('title').textContent=mission.name;el('help').textContent=mission.help;
   el('cover').innerHTML=cover(mission);el('next').href='#'+catalog[(mission.index+1)%catalog.length].id;
   board.setAttribute('aria-label',mission.name);
   if(m!==mission){
     m=mission;
     el('rules').open=false;
     el('goal').textContent='★★★ до '+clock(m.limit*.5)+'   ·   ★★ до '+clock(Math.floor(m.limit*7.5)/10);
     pb();prepare();
   }else resize();
 }


 // Air tanker. The drop inherits the aircraft's velocity.
 function airdrop(){
   let x=40,dir=1,target=360,n=0,drop=null;
   const speed=()=>145+15*n;
   const reset=()=>{x=dir>0?-36:636};
   hint('Нажми для сброса • Белая метка показывает место падения');meter('Очаги  0 / 5');
   return {
     tap(){if(!drop){drop={x,y:127,vx:dir*speed(),vy:0};sound(330)}},
     step(dt){
       x+=dt*dir*speed();
       if(x>665||x< -65){dir*=-1;reset()}
       if(!drop)return;
       drop.x+=drop.vx*dt;drop.vy+=700*dt;drop.y+=drop.vy*dt;
       if(drop.y>=430){
         if(Math.abs(drop.x-target)<49){
           pop(target,424);n++;progress(n,5,'Очаги');
           target=target>300?rand(102,238):rand(362,498);
           hint('Точно в цель! Следующий очаг на другом склоне.');
         }else{pop(drop.x,428,red);hint('Мимо! Совмести белую метку с огнём.')}
         drop=null;
       }
     },
     draw(){
       rect(0,0,600,540,gradient('#237ca3','#ffd693',400));
       dot(482,82,52,'#ffeaa0');glow(482,82,115,'#ffe79499');
       for(let j=0;j<3;j++){
         g.beginPath();g.moveTo(0,540);
         for(let a=0;a<=600;a+=6)g.lineTo(a,290+j*55+48*sin(a/67+j*2)+11*cos(a/24));
         g.lineTo(600,540);g.fillStyle=['#486884','#30556a','#193f47'][j];g.fill();
       }
       for(let i=0;i<32;i++)tree(i*20,430+sin(i)*10,1.15+.28*cos(i*4),i%2?'#153b3e':'#246357');
       rect(0,430,600,110,'#142d37');
       for(let i=0;i<14;i++)tree(i*48,540+18*sin(i),1.6+.5*sin(i),'#0d2028');
       for(let i=0;i<5;i++){const f=(time*.55+i*.2)%1;dot(target+f*35,365-156*f,18+31*f,'#46303b55')}
       for(let i=-1;i<=1;i++)fire(target+i*23,428,1.25-Math.abs(i)*.45);
       const mark=drop?drop.x+drop.vx*((Math.sqrt(drop.vy**2+1400*(430-drop.y))-drop.vy)/700):x+dir*speed()*.93;
       rect(target-48,436,96,7,gold,3);
       poly(white,mark,448,mark-12,468,mark+12,468);line(mark,455,mark,480,white,5);
       local(x,112,1,()=>{
         g.scale(dir,1);
         poly('#c12321',-58,-6,-73,-39,-53,-39,-32,-8);
         rect(-58,-10,120,28,'#fff5d5',14);rect(-19,9,65,16,'#b52f20',6);
         rect(28,-9,21,11,'#172a43',3);rect(-54,2,112,7,'#ef4624',3);
         poly('#e73421',-14,6,-45,41,-25,41,20,6);rect(0,-17,23,11,'#ae3025',4);
         line(62,-15,62,20,'#ffffffaa',4);dot(62,2,5,ink);
       },-.045*dir);
       if(drop)for(let k=6;k>=0;k--)dot(drop.x-k*drop.vx*.018,drop.y-k*drop.vy*.018,14-k*1.6,k%2?white:blue);
     }
   };
 }
 function facade(){
   rect(0,0,600,540,gradient('#30283b','#713435'));
   for(let j=0;j<3;j++)for(let i=0;i<4;i++){
     const x=84+144*i,y=87+139*j;
     rect(x-55,y-52,110,108,'#bc7863',5);rect(x-50,y-47,100,99,'#101529',3);
     rect(x-45,y-41,90,88,gradient('#284164','#101225',320));
     line(x,y-42,x,y+44,'#141829',5);line(x-46,y,x+46,y,'#141829',5);
     rect(x-60,y+49,120,10,'#ed9966',2);
   }
   rect(0,429,600,111,ink);rect(0,425,600,7,'#d58c60');
 }
 function stream(){
   let n=0,tank=100,dry=false;
   const spots=Array.from({length:12},(_,i)=>({x:84+i%4*144,y:87+Math.floor(i/4)*139,hp:.73}));
   meter('Очаги  0 / 12');hint('Удерживай струю на огне • Отпусти для заправки');
   return {
     step(dt){
       if(!ui.held){tank=Math.min(100,tank+dt*47);dry=false;return}
       if(dry)return;
       tank=Math.max(0,tank-16*dt);
       if(!tank){dry=true;hint('Бак пуст! Отпусти, чтобы набрать воду.');return}
       for(const p of spots)if(p.hp>0&&near(p.x,p.y,ui.x,ui.y)<54){
         p.hp-=dt;
         if(p.hp<=0){pop(p.x,p.y);progress(++n,12,'Очаги')}
       }
     },
     draw(){
       facade();
       for(const p of spots){
         if(p.hp>0){fire(p.x,p.y+37,.62+p.hp*.95);rect(p.x-38,p.y+43,p.hp*104,5,blue)}
         else txt('✓',p.x,p.y,36,green);
       }
       rect(23,501,554,17,'#363e52',8);rect(23,501,5.48*tank,17,tank<20?red:blue,8);
       txt('Бак  '+Math.ceil(tank)+'%',26,467,22,white,'left');
       if(!ui.held&&tank>0&&tank<100)hint('Вода пополняется • Можно продолжать');
       if(ui.held&&!dry){
         for(let i=0;i<12;i++){
           g.beginPath();g.moveTo(300,488);g.quadraticCurveTo((300+ui.x)/2,ui.y-5,ui.x+sin(time*28+i)*17,ui.y+cos(time*35+i*4)*20);
           g.lineWidth=i%3?4:6;g.strokeStyle=i%3?'#5ddaff8c':'#def9ffb5';g.stroke();
         }
       }
       local(300,486,1,()=>{rect(-14,-38,28,44,'#af3330',5);rect(-19,-42,38,12,'#bec9d0',3);rect(-20,-14,40,9,gold)},Math.atan2(ui.x-300,486-ui.y));
     }
   };
 }
 // A reciprocal port is required on both ends of a connection.
 function hydrant(){
   const N=4,paths=[[0,1,5,9,10,6,7,11,15],[0,4,8,9,5,1,2,3,7,6,10,14,15],[0,1,2,6,5,4,8,12,13,9,10,11,15]];
   const rotate=v=>((v<<1)&15)|(v>>3);
   let level=0,pipes=[],flow=new Set(),delay=0;
   function trace(){
     flow=new Set();const q=pipes[0]&8?[0]:[];
     while(q.length){
       const i=q.pop();if(flow.has(i))continue;flow.add(i);
       [-4,1,4,-1].forEach((d,k)=>{
         if(k===1&&i%N===3||k===3&&i%N===0)return;
         if((pipes[i]&(1<<k))&&(pipes[i+d]&(1<<((k+2)%4))))q.push(i+d);
       });
     }
     return flow.has(15)&&(pipes[15]&2);
   }
   function next(){
     pipes=Array.from({length:16},()=>[3,5,6,9,12,10][int(6)]);
     const path=paths[level];
     path.forEach((v,i)=>{
       const bit=n=>({1:2,'-1':8,4:4,'-4':1})[n-v];
       pipes[v]=(i?bit(path[i-1]):8)|(i===path.length-1?2:bit(path[i+1]));
       for(let j=int(4);j;j--)pipes[v]=rotate(pipes[v]);
     });
     if(trace()){pipes[0]=6;trace()}
     meter('Схема  '+(level+1)+' / 3');hint('Поворот на 90° • Соедини вход и выход');
   }
   next();
   return {
     tap(x,y){
       if(delay)return;
       const a=Math.floor((x-60)/120),b=Math.floor((y-30)/120);
       if(a<0||b<0||a>=4||b>=4)return;
       const i=a+4*b;pipes[i]=rotate(pipes[i]);sound(310,.05);
       if(trace()){delay=.6;pop(550,450);hint('Вода пошла!')}
     },
     step(dt){if(delay>0&&(delay-=dt)<=0){delay=0;if(++level===3)finish(true);else next()}},
     draw(){
       rect(0,0,600,540,gradient('#152633','#081726'));
       rect(0,73,71,34,blue);rect(528,433,72,34,delay?blue:red);
       for(let i=0;i<16;i++){
         const x=120+120*(i%4),y=90+120*Math.floor(i/4),wet=flow.has(i);
         rect(x-57,y-57,114,114,wet?'#19566c':'#2d3849',10);
         for(const a of [-47,47])for(const b of [-47,47])dot(x+a,y+b,3,'#101927');
         for(const [w,c] of [[42,'#0e1624'],[32,wet?blue:'#8d9aae'],[11,wet?'#d9fcff':'#bcc5d4']]){
           for(let k=0;k<4;k++)if(pipes[i]&1<<k)line(x,y,x+sin(k*tau/4)*51,y-cos(k*tau/4)*51,c,w);
         }
         dot(x,y,15,wet?blue:'#b5bfd0');dot(x,y,7,wet?white:'#657487');
       }
       txt('›',26,88,44,ink);if(!delay)fire(571,431,.77);
     }
   };
 }
 function cushion(){
   let x=300,aim=x,n=0,lost=0,stage=0,side=1,y=135,timer=1.2;
   function spawn(){side=int(4);stage=0;timer=Math.max(.55,1.14-n*.065);y=135}
   hint('Веди батут под падающего человека');meter('Спасено  0 / 8');
   return {
     move(px){aim=px},
     step(dt){
       if(ui.left||ui.right)aim=x+(ui.right?1:-1)*600*dt;
       x=clamp(x+clamp(aim-x,-690*dt,690*dt),69,531);
       if(!stage){if((timer-=dt)<=0)stage=1;return}
       y+=dt*(148+24*n+(y-135)*.51);
       if(y<453)return;
       if(Math.abs(84+144*side-x)<81){pop(x,462,green);progress(++n,8,'Спасено')}
       else{pop(x,462,red);if(++lost===3)finish(false,'Три пропуска');hint('Пропуски  '+lost+' / 3')}
       spawn();
     },
     draw(){
       facade();
       const px=84+side*144;
       for(let i=0;i<4;i++)if(i!==side)fire(84+i*144,130,1.25);
       if(!stage){txt('▼',px,47,37,red);person(px,102,1.3)}
       else person(px,y,1.35);
       person(x-59,479,1.28);person(x+59,479,1.28);
       rect(x-72,453,144,24,'#c53732',9);rect(x-69,451,138,12,white,7);
       for(let i=-2;i<=2;i++)rect(x-6+26*i,451,12,12,red);
       for(let i=0;i<3;i++)dot(270+i*30,520,8,i<lost?'#392e3c':green);
     }
   };
 }
 function pilot(){
   let y=270,vy=0,d=0,hp=3,passed=0;
   const gates=Array.from({length:10},(_,i)=>({at:455+290*i,y:270+sin(i*1.7)*78,hit:false,done:false}));
   meter('Просветы  0 / 10');hint('Зажми для подъёма • Отпусти для снижения');
   return {
     step(dt){
       d+=dt*(112+passed*5);
       vy+=((ui.held?-370:290)-vy*1.85)*dt;
       y+=vy*dt;if(y<30||y>510){y=clamp(y,30,510);vy=0}
       for(const o of gates){
         const x=o.at-d;
         if(!o.hit&&Math.abs(x-121)<48&&Math.abs(y-o.y)>89){
           o.hit=true;pop(121,y,red);time=Math.min(m.limit,time+8);hint('Дым  −8 с • Осталось жизней: '+(hp-1));if(--hp===0){finish(false,'Вертолёт трижды попал в дым');return}
         }
         if(!o.done&&x<70){o.done=true;progress(++passed,10,'Просветы')}
       }
     },
     draw(){
       city(true);
       for(const o of gates){
         const x=o.at-d;if(x< -70||x>680)continue;
         for(const sign of [-1,1]){
           const edge=o.y+112*sign;
           for(let j=24;j<460;j+=34){
             dot(x+sin(j)*9,edge+sign*j,32,'#252131');dot(x-9,edge+sign*j,24,'#483747');
           }
           rect(x-36,edge-4,72,8,o.hit?red:gold,4);
         }
         txt('›',x,o.y,48,'#fff4c9a8');
       }
       local(121,y,1,()=>{
         line(-52,-12,-5,0,'#cf2926',12);line(-50,-22,-52,0,white,4);
         line(0,-23,0,0,ink,7);line(-43,-22,43,-22,ink,4);
         line(-35*sin(28*time),-25,35*sin(28*time),-25,white,3);
         line(-20,21,30,21,ink,4);line(-9,21,-9,0,ink,4);line(14,21,14,0,ink,4);
         rect(-26,-15,60,31,'#ed402d',16);rect(-21,-10,50,12,'#172942',7);
         rect(1,-11,4,16,white);rect(-20,5,49,5,white);dot(-52,-11,6,gold);
       },vy/760);
       rect(14,12,108,36,ink,9);for(let i=0;i<3;i++)dot(39+i*29,30,8,i<hp?green:'#573744');
     }
   };
 }


 function thermal(){
   let n=0,capture=0,target={x:156,y:140};
   const dist=()=>near(ui.x,ui.y,target.x,target.y);
   meter('Найдено  0 / 5');hint('Веди сканер по плану • Ищи тёплое пятно');
   return {
     step(dt){
       capture=clamp(capture+(dist()<57?1.55:-3)*dt,0,1);
       if(capture<1)return;
       pop(target.x,target.y,green);progress(++n,5,'Найдено');
       const spots=[];
       for(let a=0;a<5;a++)for(let b=0;b<4;b++){
         const x=88+a*106,y=91+b*119;
         if(near(x,y,ui.x,ui.y)>170)spots.push({x,y});
       }
       target=spots[int(spots.length)];capture=0;
     },
     draw(){
       rect(0,0,600,540,gradient('#172055','#34094a'));
       for(let i=0;i<20;i++){
         const x=36+i%5*106,y=34+Math.floor(i/5)*119;
         rect(x,y,101,114,'#2854a2',4);rect(x+4,y+4,93,106,'#152663',3);
         rect(x+10,y+12,42,18,'#304589');rect(x+68,y+42,16,56,'#243d7e');
       }
       for(let y=0;y<540;y+=7)rect(0,y,600,2,'#1703253a');
       const heat=1-Math.min(1,dist()/370),c=heat>.8?gold:heat>.55?'#ff8b67':blue;
       glow(ui.x,ui.y,140,heat>.6?'#ff325469':'#1cd4ff44');
       if(dist()<130){
         g.save();g.beginPath();g.arc(ui.x,ui.y,89,0,tau);g.clip();
         glow(target.x,target.y,86,'#ff334dff');glow(target.x,target.y,59,'#ffb900ff');person(target.x,target.y,1.4,'#fff380');g.restore();
       }
       arc(ui.x,ui.y,90,0,tau,c,3);arc(ui.x,ui.y,94,-tau/4,-tau/4+capture*tau,green,9);
       line(ui.x-16,ui.y,ui.x+16,ui.y,white);line(ui.x,ui.y-16,ui.x,ui.y+16,white);
       rect(40,511,520,14,ink,7);rect(40,511,Math.max(4,heat*520),14,c,7);
     }
   };
 }
 const adjacent=(a,b,n)=>Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n))===1;
 function cell(x,y,n=7){
   const col=Math.floor((x-55)/(490/n)),row=Math.floor((y-25)/(490/n));
   return col>=0&&col<n&&row>=0&&row<n?col+row*n:-1;
 }
 function grid(fn){for(let i=0;i<49;i++)fn(i,90+(i%7)*70,60+Math.floor(i/7)*70)}
 function escape(){
   const walls=[1,3,4,11,13,16,18,22,23,29,31,33,38,40],hazards=[14,17,25,36,46],people=new Set([2,20,42]);
   let pos=0,px=90,py=60,hp=3;
   const hot=i=>hazards.includes(i)&&(time+i)%4<1.85;
   meter('Спасено  0 / 3');hint('Собери всех людей • Зелёная дверь справа внизу');
   function walk(i){
     if(i<0||i>48||walls.includes(i)||!adjacent(pos,i,7))return;
     if(hot(i)){pop(px,py,red);hint('Пережди огонь! Осталось попыток — '+(--hp));if(!hp)finish(false,'Три попадания в огонь');return}
     pos=i;
     if(people.delete(i)){pop(90+i%7*70,60+Math.floor(i/7)*70,green);meter('Спасено  '+(3-people.size)+' / 3')}
     if(i===48&&!people.size)finish(true);
     else if(i===48)hint('Остались люди! Собери все голубые фигурки.');
     else if(!people.size)hint('Все спасены! Иди к зелёной двери.');
   }
   return {
     tap(x,y){walk(cell(x,y))},
     key(k){walk(pos+({ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[k]||0))},
     step(dt){const t=1-Math.exp(-dt*30);px+=(90+pos%7*70-px)*t;py+=(60+Math.floor(pos/7)*70-py)*t},
     draw(){
       rect(0,0,600,540,gradient('#281c31','#14172a'));
       grid((i,x,y)=>{
         rect(x-33,y-33,66,66,walls.includes(i)?'#0c1121':adjacent(pos,i,7)?'#6a6048':'#414250',4);
         if(walls.includes(i)){rect(x-31,y-32,62,55,'#1c2633',4);rect(x-28,y-29,56,4,'#404a57')}
         if(i===48){rect(x-25,y-27,50,54,green,6);txt('→',x,y,40,ink)}
         if(people.has(i)){glow(x,y,46,'#49bfff85');person(x,y,1.04,blue)}
         if(hot(i))fire(x,y+24,.75);else if(hazards.includes(i))arc(x,y,21,0,tau,'#f9936b',3);
       });
       glow(px,py,50,'#fca73aab');person(px,py,1.18);
     }
   };
 }
 function pump(){
   let pressure=18,total=0;
   const goal=()=>51+23*sin(time*.78),ok=()=>Math.abs(goal()-pressure)<12,angle=p=>Math.PI*(.77+p*.0146);
   hint('Удерживай для роста давления • Цель движется');
   return {
     step(dt){
       pressure=clamp(pressure+(ui.held?39:-28)*dt,0,100);
       if(ok())total+=dt;
       if(total>=12)finish(true);
     },
     draw(){
       meter('В зоне  '+Math.min(12,total).toFixed(1).replace('.',',')+' / 12 с');
       rect(0,0,600,540,gradient('#453338','#1b1924'));
       for(let i=0;i<2;i++){const x=i?567:33;rect(x-23,0,46,540,'#952b23');rect(x-6,0,12,540,'#dc6446');for(let j=0;j<4;j++)rect(x-31,j*145+48,62,28,'#8997a4',5)}
       dot(300,257,224,'#10121d');dot(300,257,212,'#b4b1a7');dot(300,257,201,'#152332');
       arc(300,257,168,angle(0),angle(100),'#465363',29);
       arc(300,257,168,angle(goal()-12),angle(goal()+12),green,29);
       for(let i=0;i<=100;i+=5){
         const a=angle(i),r=i%10?141:130;
         line(300+cos(a)*r,257+sin(a)*r,300+cos(a)*151,257+sin(a)*151,white,3);
         if(i%20===0)txt(i,300+cos(a)*104,257+sin(a)*104,20);
       }
       const a=angle(pressure);
       line(300,257,300+171*cos(a),257+171*sin(a),ok()?green:red,8);
       dot(300,257,22,ink);dot(300,257,12,gold);
       txt(Math.round(pressure)+'%',300,327,41);txt(ok()?'СТАБИЛЬНО':pressure>goal()?'ОТПУСТИ':'ЗАЖМИ',300,390,24,ok()?green:gold);
       rect(100,495,400,15,ink,8);rect(100,495,Math.min(400,total*400/12),15,green,8);
     }
   };
 }
 function operator(){
   const names=['Автолестница','Автоцистерна','Катер'],labels=['Высота','Земля','Вода'];
   const tasks=[['Крыша отеля','Балкон на 8-м этаже','Верхушка башни','Крыша небоскрёба'],['Сухая трава в парке','Стоянка грузовиков','Пламя на поле','Горит гараж'],['Катер в заливе','Баржа в море','Яхта в бухте','Лодка на реке']];
   const pile=shuffle(Array.from({length:12},(_,i)=>i));
   let n=0,miss=0,until=0;
   meter('Заявки  0 / 12');hint('Выбери машину • Касание или клавиши 1, 2, 3');
   function choose(j){
     if(time<until||j<0||j>2)return;
     until=time+.22;
     if(j===pile[n]%3){
       pop(107+j*193,339,green);progress(++n,12,'Заявки');hint('Принято • Ошибки  '+miss+' / 3');
     }else{
       pop(107+j*193,360,red);hint('Нужна другая машина • Ошибки  '+(++miss)+' / 3');
       if(miss>=3)finish(false,'Три ошибочных назначения');
     }
   }
   return {
     tap(x,y){if(y>292)choose(clamp(Math.floor((x-10)/193),0,2))},
     key(k){if(/^Digit[123]$/.test(k))choose(+k.slice(-1)-1)},
     step(){},
     draw(){
       const id=pile[n]??pile[11];
       rect(0,0,600,540,gradient('#102937','#131828'));
       for(let i=0;i<19;i++){line(i*35,0,i*35,540,'#ffffff0d',1);line(0,i*35,600,i*35,'#ffffff0d',1)}
       rect(20,27,560,237,ink,16);txt('РАЦИЯ   •   ВЫЗОВ '+(Math.min(11,n)+1),300,70,21,gold);
       txt(tasks[id%3][Math.floor(id/3)],300,135,36,white,'center',516);
       for(let i=0;i<67;i++){const h=6+Math.abs(sin(i*.23+time*3)*cos(i*.87-time*4))*39;rect(67+i*7,210-h/2,4,h,green,2)}
       for(let j=0;j<3;j++){
         const x=107+193*j;rect(x-89,296,178,215,'#263a4a',12);
         txt(j+1,x,325,21,blue);
         local(x,380,1,()=>{
           if(j===2){poly('#f83e30',-68,1,64,1,34,25,-52,25);rect(-27,-22,58,22,white);rect(-20,-18,42,11,'#1b4562');line(-65,30,65,30,blue,4)}
           else{
             rect(-63,-13,128,39,'#de302a',6);rect(22,-29,38,33,red,4);rect(29,-23,25,19,ink,3);rect(-60,8,117,6,white);
             for(const a of [-38,40]){dot(a,25,12,ink);dot(a,25,5,white)}
             if(!j){line(-57,-20,32,-49,white,4);line(-57,-10,32,-39,white,4);for(let t=0;t<9;t++)line(-55+t*10,-19-t*3.3,-55+t*10,-9-t*3.3,white,3)}
             else rect(-65,-25,81,35,'#adbecb',14);
           }
         });
         txt(names[j],x,444,20,white,'center',164);txt(labels[j],x,480,21,gold);
       }
     }
   };
 }


 function forest(){
   const home=24,blocks=new Set([9,12,30,39]),burn=new Set(int(2)?[0,48]:[6,42]);
   let turns=0;
   meter('Ход  0 / 9');hint('Создай просеку касанием • Один ход за раз');
   return {
     tap(x,y){
       const i=cell(x,y);if(i<0||blocks.has(i)||burn.has(i)||i===home)return;
       blocks.add(i);pop(x,y,green);turns++;
       const edge=[...burn];
       for(const a of edge)for(const b of [a-7,a+7,a-1,a+1]){
         if(b<0||b>48||!adjacent(a,b,7)||blocks.has(b))continue;
         if(b===home){finish(false,'Огонь добрался до дома на ходу '+turns);return}
         burn.add(b);
       }
       // Finish immediately if the house is completely separated from the fire.
       const safeZone=new Set([home]);
       for(const a of safeZone)for(const b of [a-7,a+7,a-1,a+1]){
         if(b>=0&&b<49&&adjacent(a,b,7)&&!blocks.has(b)&&!burn.has(b))safeZone.add(b);
       }
       if(![...burn].some(i=>[i+7,i-7,i+1,i-1].some(j=>safeZone.has(j)&&adjacent(i,j,7)))){
         meter('Дом защищён');hint('Огонь изолирован • Ходов — '+turns);finish(true);
       }else progress(turns,9,'Ход');
     },
     step(){},
     draw(){
       rect(0,0,600,540,gradient('#163535','#0e2525'));
       grid((i,x,y)=>{
         rect(x-33,y-33,66,66,blocks.has(i)?'#6a5341':burn.has(i)?'#5b2a25':i%2?'#225c4b':'#1f5346',5);
         if(i===home){
           rect(x-20,y-5,40,26,white);poly(gold,x-29,y,x,y-25,x+29,y);rect(x-6,y+5,12,16,ink);
         }else if(blocks.has(i)){rect(x-18,y-5,36,13,'#9b7952',4);dot(x+15,y+1,7,'#e1ba7a')}
         else if(burn.has(i))fire(x,y+24,.75);
         else{tree(x,y+24,.8,'#75bf74');tree(x+15,y+22,.53,'#418760')}
       });
     }
   };
 }
 function harbor(){
   const bricks=Array.from({length:18},(_,i)=>({x:48+i%6*86,y:81+Math.floor(i/6)*52,alive:true}));
   let x=300,aim=300,bx=300,by=421,vx=142,vy=-294,n=0,lives=3;
   hint('Перемещай катер • Палец, мышь или стрелки');meter('Сбито  0 / 18');
   return {
     move(px){aim=px},
     step(dt){
       if(ui.left||ui.right)aim=x+(ui.right?1:-1)*485*dt;
       x=clamp(x+clamp(aim-x,-750*dt,750*dt),68,532);
       const oldY=by;
       by+=vy*dt;bx+=vx*dt;
       if(bx<12||bx>588){vx*=-1;bx=clamp(bx,12,588)}
       if(by<13){by=13;vy=Math.abs(vy)}
       for(const b of bricks){
         if(!b.alive||bx<b.x-10||bx>b.x+84||by<b.y-10||by>b.y+50)continue;
         if(oldY<b.y-10||oldY>b.y+50)vy=-vy;else vx=-vx;
         b.alive=false;pop(b.x+35,b.y+14);progress(++n,18,'Сбито');break;
       }
       if(vy>0&&oldY<455&&by>=455&&Math.abs(bx-x)<83){
         vx=clamp((bx-x)*3.1,-242,242);vy=-Math.sqrt((342+n*4)**2-vx*vx);sound(270,.06);
       }
       if(by>553){
         if(--lives===0){finish(false,'Все три капли потеряны');return}
         bx=x;by=420;vx=x>300?-151:151;vy=-288;
         hint('Осталось капель — '+lives);
       }
     },
     draw(){
       city();rect(0,407,600,140,gradient('#1b6c8c','#0a395a'));
       for(let i=0;i<30;i++)rect((i*121+time*34)%680-80,419+i%7*18,64,3,'#77c6d661',1);
       for(const b of bricks)if(b.alive){
         rect(b.x,b.y,75,40,'#b5352b',4);
         for(let j=0;j<6;j++)rect(b.x+6+j*11,b.y+4,5,32,'#852121',2);
         fire(b.x+38,b.y+28,.5);
       }
       for(let i=0;i<lives;i++)dot(25+i*24,25,8,blue);
       poly('#ff5133',x-78,484,x+78,484,x+57,511,x-57,511);
       rect(x-47,468,94,19,white,5);rect(x-33,473,66,10,ink);
       rect(x-73,462,146,8,green,5);
       glow(bx,by,32,'#00bfffb5');dot(bx,by,13,blue);dot(bx-3,by-4,5,white);
     }
   };
 }
 function power(){
   let level=0,lit=new Set(),cool=0,moves=0;
   function flip(i){
     for(const a of [i-3,i-1,i,i+1,i+3]){
       if(a<0||a>=9||(a!==i&&!adjacent(i,a,3)))continue;
       if(lit.has(a))lit.delete(a);else lit.add(a);
     }
   }
   function next(){
     for(const i of shuffle([0,1,2,3,4,5,6,7,8]).slice(0,level+2))flip(i);
     meter('Щиток  '+(level+1)+' / 3');hint('Погаси все индикаторы • Нажатия — '+moves);
   }
   next();
   return {
     tap(x,y){
       if(cool)return;
       const i=cell(x,y,3);if(i<0)return;
       flip(i);moves++;hint('Погаси все индикаторы • Нажатия — '+moves);sound(273,.04);
       if(!lit.size){cool=.55;pop(300,270,green)}
     },
     step(dt){if(cool>0&&(cool-=dt)<=0){cool=0;if(++level===3)finish(true);else next()}},
     draw(){
       rect(0,0,600,540,gradient('#263749','#0a1322'));
       for(let i=0;i<9;i++){
         const on=lit.has(i),x=137+i%3*163,y=107+Math.floor(i/3)*163;
         rect(x-74,y-74,148,148,ink,13);rect(x-70,y-70,140,136,'#344358',10);
         for(const a of [-58,58])for(const b of [-58,54])dot(x+a,y+b,5,ink);
         rect(x-38,y-15,76,64,'#111925',9);rect(x-31,y+(on?-10:14),62,30,on?red:'#9ca8b6',5);
         rect(x-25,y+(on?-4:20),50,4,'#ffffff8c',2);
         dot(x,y-42,18,ink);dot(x,y-42,12,on?'#ff8b31':'#465462');
         if(on){glow(x,y-42,48,'#ff522ac4');dot(x,y-42,7,'#fff686')}
       }
     }
   };
 }
 return {lookup:hash=>catalog.find(m=>hash==='#'+m.id),show};
})();

