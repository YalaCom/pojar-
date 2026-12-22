'use strict';
(()=>{
const groups=[
 ['avatar','Аватарки',4,['Искра','Пилот','Шеф','Дым','Неон','Спасатель','Пятно','Север','Мидас']],
 ['rim','Рамки аватара',13,['Лава','Арктика','Синтвейв','Патруль','Радиоволна','Корона']],
 ['border','Рамки карточки',19,['Пожарная лента','Полярная ночь','Майами','Красный код','Изумруд','Золотой фонд']],
 ['emblem','Эмблемы',25,['Багры','Орлан','Ночной город','Дракон','Акула','Феникс']]
];
const colors=[['#ff3a18','#ffd345'],['#4599ff','#e1ffff'],['#ba4bff','#ffadde'],['#db1424','#ffeded'],['#08aa88','#b1ffe5'],['#c38012','#fff5a2']];
const titles=groups.flatMap(g=>g[3]);
const title=id=>titles[id-4]||'Звезда ветерана';
const category=id=>groups.find(g=>id>=g[2]&&id<g[2]+g[3].length);
const img=path=>{const i=new Image();i.onload=drawCard;i.src='assets/'+path+'.webp';return i};
const elite=img('elite'),badges=img('insignia');
const month=m=>{const s=new Date(m+'-01T12:00Z').toLocaleDateString('ru-RU',{year:'numeric',month:'long'}).replace(/ г\.$/,'');return s[0].toUpperCase()+s.slice(1)};
const icon=(i,base=false)=>'<i class="piece '+(base?'standard':i<9?'special':'medal')+'" style="background-position:'+((i%(base?2:3))*(base?100:50))+'% '+(Math.floor((i%9)/(base?2:3))*(base?100:50))+'%"></i>';
const face=i=>i<4?icon(i,true):icon(i-4);
const tier=r=>r.place===1&&r.points?2:r.place<=3&&r.points?1:0;
const dialog=$('#showcase'),view=$('#showBody');
let data={},group=0,requestId=0;
const me=()=>data.me, owned=id=>!!me()?.history.some(h=>h.item===id);
const swatch=id=>{const [a,b]=colors[(id-13)%6];return '--a:'+a+';--b:'+b+';--angle:'+((id-13)%6*28+10)+'deg'};
const prizeArt=id=>{
 if(id<13)return face(id);
 if(id>=31)return '<b class="star">★</b>';
 if(id>=25)return icon(id-25+12);
 const rim=id<19;
 return '<div class="trim '+(rim?'rim':'border')+'" style="'+swatch(id)+'">'+(rim?face(0):'<div><b>SAINT ROSE</b>'+face(2)+'<span>FIRE DEPT.</span></div>')+'</div>';
};
function sprite(g,pic,n,x,y,size,grid=3){
 if(!pic.naturalWidth)return;
 const w=pic.naturalWidth/grid,h=pic.naturalHeight/grid;
 g.drawImage(pic,(n%grid)*w+5,Math.floor(n/grid)*h+5,w-10,h-10,x,y,size,size);
}
function frame(g,id,x,y,w,h,t){
 if(!id)return;
 const k=(id-13)%6,[a,b]=colors[k],fill=g.createLinearGradient(x,y,x+w,y+h);
 for(let i=0;i<=12;i++)fill.addColorStop(i/12,i%3===0?a:i%3===1?b:'#271521');
 g.save();g.strokeStyle=fill;g.lineWidth=t;g.strokeRect(x+t/2,y+t/2,w-t,h-t);
 g.lineWidth=3;g.strokeStyle=b;g.strokeRect(x+t+1,y+t+1,w-2*t-2,h-2*t-2);
 for(let angle=0;angle<4;angle++){
   g.save();g.translate(x+(angle%3?w:0),y+(angle>1?h:0));g.rotate(angle*Math.PI/2);
   g.fillStyle=a;g.strokeStyle='#161119';g.lineWidth=3;
   g.beginPath();g.moveTo(0,0);g.lineTo(58,0);g.lineTo(25,25);g.lineTo(0,58);g.closePath();g.fill();g.stroke();
   g.fillStyle=b;g.font='23px Russo';g.fillText(['◆','✦','✶','✚','◈','★'][k],4,23);
   g.restore();
 }
 g.restore();
}
function decorate(g){
 const p=me();if(!p)return;
 if(p.avatar>3)sprite(g,elite,p.avatar-4,56,188,343);
 else sprite(g,sheet,p.avatar,56,188,343,2);
 frame(g,p.rim,42,174,371,371,13);
 if(p.emblem)sprite(g,badges,p.emblem-25+3,937,303,125);
 if(p.stats){
   g.fillStyle='#594234';g.font='24px Russo';g.fillText('МЕСТО  '+p.stats.place+'   /   '+p.stats.points+' ОЧК.',750,208,310)
 }
 if(p.history.length){
   g.fillStyle='#171519';g.fillRect(380,578,704,70);
   p.history.slice(0,4).forEach((h,i)=>sprite(g,badges,tier(h),392+i*67,582,62));
   g.fillStyle='#fff0cf';g.font='24px Russo';g.fillText('ЖЕТОНЫ  ×'+p.history.length+'   /   '+p.history[0].season,681,626,380);
 }
 frame(g,p.border,0,0,1120,664,16);
}
async function request(payload,season=''){
 const res=await fetch('/api/league'+(season?'?season='+encodeURIComponent(season):''),{
   cache:'no-store',signal:AbortSignal.timeout(10000),...(payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{})
 });
 if(!res.headers.get('content-type')?.includes('json'))throw Error('Для общего рейтинга открой сайт Saint Rose.');
 const body=await res.json();
 if(!res.ok)throw Error(body.error||'Нет связи с лигой.');
 return body;
}
function show(content){
 view.innerHTML=content;
 if(!dialog.open)openDialog(dialog);
 dialog.scrollTop=0;
}
function showPrize(id,won=false){
 const g=category(id),available=owned(id),on=g&&me()?.[g[0]]===id;
 show('<div class="reveal '+(won?'won':'')+'"><div class="eyebrow">'+(won?'Сундук открыт!':g?.[1]||'Победа')+'</div><div class="big-prize">'+prizeArt(id)+'</div><h3 id="prizeTitle">'+title(id)+'</h3>'+
 (!available?'<p>Закрыто. Этот предмет можно получить только за первое место по итогам месяца.</p><a class="primary" href="#players">К рейтингу</a>':
 g?'<button id="wear" class="primary">'+(on?'Снять':'Надеть')+'</button>':'<p>Полная коллекция! Звезда добавлена в твою статистику.</p>')+'</div>');
 if(won&&motion){
   for(let i=0;i<38;i++){
    const spark=document.createElement('i');spark.className='prize-spark';view.append(spark);
    const a=2*Math.PI*i/38,d=130+Math.random()*180;
    spark.style.background=colors[i%6][1];
    spark.animate([{opacity:1,transform:'rotate(0)'},{opacity:0,transform:'translate('+Math.cos(a)*d+'px,'+Math.sin(a)*d+'px) rotate(530deg)'}],{duration:900+Math.random()*800,easing:'ease-out'}).onfinish=()=>spark.remove();
   }
 }
 if($('#wear'))$('#wear').onclick=()=>equip(g[0],on?0:id);
 const link=view.querySelector('a');if(link)link.onclick=()=>dialog.close();
}
function collection(){
 $('#owned').textContent=(me()?.history.filter(h=>h.item&&h.item<=30).length||0)+' / 27';
 $('#categories').innerHTML=groups.map((g,i)=>'<button aria-pressed="'+(i===group)+'">'+g[1]+'</button>').join('');
 all('#categories button').forEach((b,i)=>b.onclick=()=>{group=i;collection();all('#categories button')[i].focus({preventScroll:true})});
 const [slot,,start,names]=groups[group];
 $('#items').innerHTML=names.map((name,i)=>{
   const id=start+i,has=owned(id);
   return '<button class="item '+(has?'found':'locked')+'"><div class="item-art">'+prizeArt(id)+'</div><strong>'+name+'</strong><span>'+(has?(me()[slot]===id?'Надето':'Надеть'):'<i class="lock"></i> Закрыто')+'</span></button>';
 }).join('');
 all('#items button').forEach((b,i)=>b.onclick=()=>showPrize(start+i));
}
async function equip(slot,item){
 try{await update({action:'equip',slot,item});dialog.close();say('Карточка обновлена');location.hash='profile'}
 catch(e){say(e.message);dialog.close()}
}
function details(p){
 const portrait=face(p.avatar);
 show('<div class="reveal"><div class="eyebrow">'+month(data.season)+' • № '+p.place+'</div><div class="big-prize"><div class="trim rim" style="'+(p.rim?swatch(p.rim):'--a:#16101c;--b:#ffbc31;--angle:45deg')+'">'+portrait+'</div></div><h3 id="prizeTitle">'+p.nick+'</h3><p>'+p.points+' очк. • Выездов за месяц — '+p.wins+'</p><p>Жетонов — '+p.tokens+' • Открыто сундуков — '+p.rewards+'</p><div class="worn">'+[p.avatar>3?p.avatar:0,p.rim,p.border,p.emblem].filter(Boolean).map(id=>'<div>'+prizeArt(id)+title(id)+'</div>').join('')+'</div></div>');
}
function standings(){
 $('#seasonStamp').textContent=month(data.season);
 $('#monthPick').innerHTML=[data.current,...data.months].map(m=>'<option value="'+m+'">'+month(m)+'</option>').join('');
 $('#monthPick').value=data.season;
 $('#ranking').innerHTML=data.table.map(p=>'<button class="rank-line '+(p.id===me()?.id?'my-line':'')+'"><b>'+p.place+'</b><span><span class="mini-face" style="'+(p.rim?swatch(p.rim):'')+'">'+face(p.avatar)+'</span><strong>'+p.nick+'</strong></span><span>'+ (p.emblem?icon(12+p.emblem-25):icon(9))+' ×'+p.tokens+' · '+p.rewards+' пр.</span><b>'+p.points+'</b></button>').join('')||
 '<div class="zero">'+icon(11)+'<h3>Первое место свободно</h3><p>Займи первую строчку. Введи ник и пройди выезд.</p></div>';
 all('#ranking button').forEach((b,i)=>b.onclick=()=>details(data.table[i]));
}
function registration(host){
 $('#arrival').hidden=!!me();
 if(!data.signed){
   host.innerHTML='<strong>Попади в топ месяца</strong><p>Войди через ChatGPT и выбери ник. Остальные игроки увидят твой ник, статистику и призы.</p><a class="primary" target="_top" href="'+data.signIn+'">Войти через ChatGPT</a>';return;
 }
 if(me()){
  try{sessionStorage.removeItem('fd.draft')}catch{}
  host.innerHTML='<div class="mine"><strong>'+me().nick+'</strong><a class="smallbtn" href="#profile">Личное дело</a></div><p>Место в этом месяце — '+(me().stats?.place||'—')+' · Очки — '+(me().stats?.points||0)+'</p><a class="primary" href="#dispatch">На вызов</a> <a class="smallbtn" target="_top" href="'+data.signOut+'">Выйти</a>';
  host.querySelectorAll('a[href^="#"]').forEach(a=>a.onclick=()=>$('#join').close());return;
 }
 const draft=host.querySelector('input')?.value||$('#arrival').value;
 host.innerHTML='<form><label>Твой игровой ник<input name="handle" placeholder="Имя_Фамилия" required minlength="3" maxlength="24" autocomplete="off" spellcheck="false"></label><p>Выбери постоянный ник. Его, статистику и награды увидят другие игроки сайта.</p><button class="primary">Войти в топ</button><p role="alert"></p></form>';
 host.querySelector('input').value=draft;
 host.querySelector('form').onsubmit=async e=>{
  e.preventDefault();const btn=host.querySelector('button');btn.disabled=true;
  try{
   await update({action:'register',nick:host.querySelector('input').value.trim()});$('#join').close();location.hash='players';say('Добро пожаловать в FD!');
  }catch(err){host.querySelector('[role=alert]').textContent=err.message;btn.disabled=false}
 };
}
function profile(){
 const p=me();
 nick.readOnly=!!p;nick.value=p?p.nick:player.nick;$('#generateName').hidden=!!p;
 $('#mySeason').innerHTML=p?'<div class="season-stats">'+[['Место',p.stats?.place||'—'],['Очки',p.stats?.points||0],['Жетоны',p.history.length],['Победы',p.history.filter(h=>tier(h)===2).length]].map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('')+'</div>':'<a class="smallbtn" href="#players">Войти в рейтинг</a>';
 const history=p?.history||[];
 $('#history').innerHTML='<div class="badges-head"><h3>Жетоны месяца</h3><a href="#collection" class="smallbtn">Коллекция</a></div>'+(history.length?history.map(h=>'<div class="token-row">'+icon(9+tier(h))+'<strong>'+month(h.season)+'</strong><span>№ '+h.place+' · '+h.points+' очк.</span>'+(h.item?'<button class="smallbtn" data-reward="'+h.item+'">'+title(h.item)+'</button>':tier(h)===2?'<button class="smallbtn" data-chest="'+h.season+'">Открыть сундук</button>':'')+'</div>').join(''):'<p>После первого месяца участия здесь и на карточке появится твой жетон.</p>');
 all('[data-reward]').forEach(b=>b.onclick=()=>showPrize(+b.dataset.reward));
 all('[data-chest]').forEach(b=>b.onclick=()=>openChest(b.dataset.chest));
 const available=history.find(h=>tier(h)===2&&!h.item);
 $('#openVault').hidden=!available;
 $('#openVault').onclick=()=>openChest(available.season);
 $('#chestHint').textContent=available?'Ты победил! Награда за '+month(available.season)+' ждёт тебя.':'Займи первое место по очкам и открой один из 27 призов без повторов.';
 $('#daily').innerHTML=jobs.map((j,i)=>'<a href="#dispatch" class="'+(p?.today.includes(i)?'done':'')+'"><span>'+j.place+'</span><b>'+(p?.today.includes(i)?'Зачтено':'+'+(i+1)*100)+'</b></a>').join('');
 all('#daily a').forEach((a,i)=>a.onclick=()=>pick(i));
 renderProfile();collection();
}
async function update(payload,season){
 const rev=++requestId;
 let state=await request(payload,season);
 if(!payload&&state.me&&!state.me.stats&&rev===requestId){
   const enrolled=await request({action:'checkin'});
   state=season&&season!==enrolled.current?await request(null,season):enrolled;
 }
 if(rev===requestId){
   data=state;standings();registration($('#desk'));registration($('#entry'));profile();
 }
 return state;
}
async function refresh(season){
 try{await update(null,season)}
 catch(e){
  if(data.current){say(e.message);return}
  $('#ranking').innerHTML='<div class="zero"><h3>Нет связи с лигой</h3><p>Личные тренировки доступны. Попробуй обновить рейтинг или <a class="smallbtn" href="https://saint-rose-fire-dept-rp.alpinejay512.chatgpt.site/#players">открой портал FD</a>.</p></div>';
 }
}
async function openChest(season){
 show('<div class="unbox"><img src="assets/vault.webp" alt=""><h3 id="prizeTitle">Открываем сундук…</h3></div>');
 try{
   const [result]=await Promise.all([update({action:'open',season}),new Promise(r=>setTimeout(r,motion?1350:0))]);
   if(dialog.open&&$('.unbox'))showPrize(result.drop,true);else say('Получено: '+title(result.drop));
 }catch(e){dialog.close();say(e.message);refresh()}
}
window.fd={get me(){return me()},decorate,equip,
 async start(job){try{return (await request({action:'start',job})).ticket}catch{return null}},
 async finish(run){try{const {gained}=await update({action:'finish',...run});return gained?'В рейтинг +'+gained+' очк.':'Сегодня этот район уже зачтён.'}catch(e){return e.message}}
};
$('#arrival').oninput=e=>{
 const value=e.target.value;
 all('.enlist input').forEach(el=>el.value=value);
 try{sessionStorage.setItem('fd.draft',value)}catch{}
};
$('#arrival').onkeydown=e=>{if(e.key==='Enter')$('#say-yes').click()};
try{$('#arrival').value=sessionStorage.getItem('fd.draft')||''}catch{}
$('#refreshLeague').onclick=()=>refresh($('#monthPick').value);
$('#monthPick').onchange=e=>refresh(e.target.value);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('dialog[open]'))refresh()});
addEventListener('hashchange',()=>{if(location.hash==='#players')refresh()});
setInterval(()=>{if(!document.hidden&&!$('dialog[open]')&&data.day&&new Date(Date.now()+10800000).toISOString().slice(0,10)!==data.day)refresh()},60000);
collection();refresh();
})();
