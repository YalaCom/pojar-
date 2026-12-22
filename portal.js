'use strict';
// Browser-only player profile. Site scores are independent of Arizona RP.
const saveKey='srfd.player.v1';
const player={nick:'',avatar:0,role:'',exam:-1,signal:0,times:[0,0,0],quests:[0,0]};
let canSave=true;
try{
  const prev=JSON.parse(localStorage.getItem(saveKey));
  if(prev&&prev.times?.length===3&&prev.quests?.length===2)Object.assign(player,prev);
}catch{canSave=false}
const say=msg=>{
  const t=$('#toast');
  t.textContent=msg;t.classList.add('show');
  clearTimeout(say.timeout);say.timeout=setTimeout(()=>t.classList.remove('show'),2800);
};
const medals=[
  ['Первый выезд','Заверши любой вызов','dispatch','firemark',()=>player.times.some(Boolean)],
  ['Весь город','Пройди все три вызова','dispatch','pad',()=>player.times.every(Boolean)],
  ['На отлично','Набери 8 из 10 на зачёте','academy','apply',()=>player.exam>=8],
  ['Связист','Пройди 5 раундов памяти','academy','radioIcon',()=>player.signal>=5],
  ['В команде','Подбери свою роль','academy','chat',()=>Boolean(player.role)]
];
function unlocked(){return medals.filter(m=>m[4]())}
function savePlayer(){
  try{localStorage.setItem(saveKey,JSON.stringify(player))}catch{canSave=false}
  if(!canSave)$('#storeMessage').textContent='Браузер ограничил хранилище. Прогресс может пропасть при обновлении страницы.';
  renderProfile();
}
$('#join .prepare').onclick=()=>$('#join').close();
all('[data-filter]').forEach((btn,i)=>btn.onclick=()=>{
  all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  shots.forEach((s,j)=>s.hidden=Math.floor(j/3)!==i);
  enter(shots.filter(s=>!s.hidden),12);
});

// Verification premium, calculated for the selected points as a whole.
const cash=n=>'$'+n.toLocaleString('ru-RU');
const crewSize=$('#crewSize'),people=$('#people'),points=$('#points');
let rate=0;
function calc(){
  const n=Number(people.value), count=Number(points.value);
  const crewOK=Number.isInteger(n)&&n>=1&&n<=9999;
  people.setAttribute('aria-invalid',String(!crewOK));
  if(crewOK)crewSize.value=n;
  crewSize.style.setProperty('--pos',(crewSize.value-crewSize.min)/(crewSize.max-crewSize.min)*100+'%');
  $('#rateRule').textContent=rate?'За точку $1 млн и ещё $50 тыс. за каждого участника.':'За точку $500 тыс. и ещё $200 тыс. за каждого участника.';
  let per=rate?1000000+50000*n:500000+200000*n;
  const pointsOK=Number.isInteger(count)&&count>0&&count<=9999;
  const valid=crewOK&&pointsOK;
  points.setAttribute('aria-invalid',String(!pointsOK));
  $('#per').textContent=crewOK?cash(per):'—';
  $('#gross').textContent=valid?cash(per*count):'—';
  $('#tax').textContent=valid?'−'+cash(per*count/10):'—';
  $('#net').textContent=valid?cash(per*count*9/10):'Укажи от 1 до 9999';
}
all('[data-rate]').forEach((btn,i)=>btn.onclick=()=>{
  if(i===rate)return;
  rate=i;
  all('[data-rate]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  // Preserve the actual team size when comparing rates.
  calc();
});
crewSize.oninput=()=>{people.value=crewSize.value;calc()};
people.oninput=points.oninput=calc;calc();

// Draw the same card on screen and in the downloaded PNG.
const sheet=new Image(),seal=new Image();
const card=document.createElement('canvas'),brush=card.getContext('2d');
card.width=1120;card.height=664;
let cardVersion=0,cardURL='';
const radioNicks=['Diego_Morales','Luna_Cortez','Andre_Brooks','Sofia_Hart','Roman_Hill','Aiden_Banks','Maya_Reyes','Max_Walker','Leo_Rivera','Alex_Ramos'];
const portraitNames=['Авиатор','Спасательница','Пожарный','Диспетчер'];
function drawCard(){
  if(!sheet.naturalWidth||!seal.naturalWidth)return;
  const g=brush;
  function box(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
  function write(txt,x,y,size,color='#141315',font='Russo',max=680){
    g.fillStyle=color;g.font=size+'px '+font+', sans-serif';g.fillText(txt,x,y,max)
  }
  box(0,0,1120,664,'#121113');box(12,12,1096,640,'#fff0cf');box(12,12,1096,118,'#ffb929');
  g.drawImage(seal,42,26,90,90);
  write('SAINT ROSE',157,88,58);
  write('FIRE DEPARTMENT',712,83,33);
  box(12,129,1096,9,'#121113');box(48,180,359,359,'#121113');
  const w=sheet.naturalWidth/2,h=sheet.naturalHeight/2;
  g.drawImage(sheet,player.avatar%2*w+5,Math.floor(player.avatar/2)*h+5,w-10,h-10,56,188,343,343);
  write('ИГРОК',454,207,23,'#78583d');
  write(window.fd?.me?.nick||player.nick.trim()||'Без позывного',450,275,56,'#141315','Russo',602);
  write('РОЛЬ В РАСЧЁТЕ',454,341,23,'#78583d');
  write(player.role||'Курсант',450,398,49,'#c23420');
  box(454,436,609,3,'#b19b7c');
  write('ВЫЕЗДЫ',454,476,21);write('ЗАЧЁТ',681,476,21);write('НАШИВКИ',879,476,21);
  write(player.times.filter(Boolean).length+' / 3',454,531,39);
  write(player.exam<0?'—':player.exam+' / 10',681,531,39);
  write(unlocked().length+' / 5',879,531,39);
  box(12,578,1096,74,'#171519');
  write('San Fierro',52,635,52,'#ffbf3e','West');
  write('ARIZONA RP   /   КАРТОЧКА ИГРОКА',552,625,26,'#fff0cf');
  window.fd?.decorate(g);
  const version=++cardVersion;
  card.toBlob(blob=>{
    if(version!==cardVersion)return;
    if(!blob){say('Не удалось собрать PNG. Повтори попытку.');return}
    const prev=cardURL;
    cardURL=URL.createObjectURL(blob);
    $('#playerCard').src=cardURL;
    $('#saveCard').href=cardURL;
    if(prev)setTimeout(()=>URL.revokeObjectURL(prev),2000);
  },'image/png');
}
sheet.onload=seal.onload=drawCard;
sheet.src='assets/roster.webp';seal.src='assets/crest.svg';
const nick=$('#nickname');nick.value=player.nick;
nick.oninput=()=>{player.nick=nick.value;savePlayer()};
$('#generateName').onclick=()=>{
  const pool=radioNicks.filter(n=>n!==nick.value);
  nick.value=pool[Math.floor(Math.random()*pool.length)];nick.oninput()
};
portraitNames.forEach((name,i)=>{
  const b=document.createElement('button');b.setAttribute('aria-label',name);
  b.style.backgroundPosition=(i%2?'right':'left')+' '+(i<2?'top':'bottom');
  b.onclick=()=>{if(window.fd?.me)return window.fd.equip('avatar',i);player.avatar=i;savePlayer()};
  $('.avatars').append(b);
});
const fontsReady=Promise.all(['42px Russo','52px West'].map(f=>document.fonts.load(f)));
fontsReady.then(drawCard);
function renderProfile(){
  all('.avatars button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===(window.fd?.me?.avatar??player.avatar))));
  $('#examRecord').textContent=player.exam<0?'':'Рекорд '+player.exam+' / 10';
  $('#roleRecord').textContent=player.role;
  $('#earned').textContent=unlocked().length+' / '+medals.length;
  $('#badges').innerHTML=medals.map(([title,hint,anchor,icon,done])=>'<a href="#'+anchor+'" class="'+(done()?'won':'')+'"><svg class="icon"><use href="#'+icon+'"/></svg><strong>'+title+'</strong><span>'+(done()?'Получено':hint)+'</span></a>').join('');
  drawCard();
}
renderProfile();
const questData=[['Шлем пожарного','Потушено пожаров',1000],['Рюкзак пожарного','Генеральных проверок',200]];
questData.forEach(([title,label,goal],i)=>{
  const box=document.createElement('article');
  box.innerHTML='<div class="loot"></div><h3>'+title+'</h3><label for="quest'+i+'">'+label+'</label><div class="counter"><button aria-label="Уменьшить — '+title+'">−1</button><input type="number" min="0" max="'+goal+'" inputmode="numeric" id="quest'+i+'"><span>/ '+goal+'</span><button aria-label="Увеличить — '+title+'">+1</button></div><progress max="'+goal+'" aria-label="'+title+'"></progress><p></p>';
  const [less,more]=box.querySelectorAll('button'),input=box.querySelector('input');
  function setCount(n,typing=false){
    n=Math.min(goal,Math.max(0,Math.floor(Number(n)||0)));
    if(!typing||input.value!=='')input.value=n;
    box.querySelector('progress').value=n;
    box.querySelector('p').textContent=goal===n?'Цель достигнута!':'Осталось '+(goal-n);
    less.disabled=!n;more.disabled=n===goal;
    if(player.quests[i]!==n){player.quests[i]=n;savePlayer()}
  }
  less.onclick=()=>setCount(player.quests[i]-1);
  more.onclick=()=>setCount(player.quests[i]+1);
  input.oninput=()=>setCount(input.value,true);input.onblur=()=>setCount(input.value);
  setCount(player.quests[i]);$('.questgrid').append(box);
});
const messages=[
  ['Выехали','Вызов принят. Выдвигаемся в район {zone}.'],
  ['На месте','Прибыли на место. Район — {zone}. Начинаем работу.'],
  ['Подмога','Нужен ещё один расчёт. Место сбора — {zone}.'],
  ['Проверка','Начинаем проверку объекта. Район — {zone}.'],
  ['Отбой','Работу завершили. Покидаем район {zone}, возвращаемся на базу.']
];
let phase=0;
function report(){
  const name=$('#callSign').value.trim()||'Первый',zone=$('#zone').value.trim()||'Догерти';
  $('#reportText').textContent='[FD] '+name+' на связи. '+messages[phase][1].replace('{zone}',()=>zone);
  all('#phases button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===phase)));
}
messages.forEach(([label],i)=>{
  const b=document.createElement('button');b.textContent=label;b.onclick=()=>{phase=i;report()};$('#phases').append(b);
});
$('#callSign').oninput=$('#zone').oninput=report;report();
$('#copyReport').onclick=async()=>{
  try{await navigator.clipboard.writeText($('#reportText').textContent);say('Доклад скопирован')}
  catch{
    const r=document.createRange();r.selectNodeContents($('#reportText'));
    const sel=getSelection();sel.removeAllRanges();sel.addRange(r);
    say('Выделил доклад. Нажми «Копировать».')
  }
};


// In-site academy. The first option is correct before shuffling.
const questions=[
 ['Где открыть меню выездных проверок?','На пикапе в здании FD','В палатке сигнализаций','У Калеба','Пикап проверок находится в здании фракции.'],
 ['Кто создаёт обычные проверки?','Система автоматически','Только начальник FD','Владелец объекта','Количество обычных заявок зависит от числа пожарных на смене.'],
 ['Кто назначает генеральные проверки?','Руководство фракции','Владелец бизнеса','Калеб','Руководство выбирает объект и настраивает условия участия.'],
 ['За какое действие на проверке начисляют премию?','За проверку точки','За посадку в машину','За открытие меню','Формула из обновления от 1 ноября применяется к каждой проверенной точке.'],
 ['Какая доля премии поступает фракции по формуле от 1 ноября?','10%','5%','20%','С каждой премии за точку 10% зачисляется на баланс фракции.'],
 ['Что изменилось 12 ноября для пожарных?','Стало проще начать проверку','Отменили обычные проверки','Закрыли базу','Разработчики сообщили об упрощении условий старта. Новые пороги в патчноуте не указаны.'],
 ['Что изменили 19 ноября в системе сигнализаций?','Снизили требования на 50%','Отменили все заявки','Удвоили срок действия','Речь шла о требованиях к сигнализациям. О скидке в 50% на покупку разработчики не сообщали.'],
 ['Где заказать сигнализацию в круглосуточной палатке?','У базы в Сан-Фиерро','В аэропорту Лос-Сантоса','У казино Лас-Вентураса','Постоянная палатка стоит у пожарной базы в Сан-Фиерро.'],
 ['Что нужно сделать для получения шлема у Калеба?','Потушить 1 000 пожаров','Купить 20 сигнализаций','Пройти 200 проверок','За тысячу потушенных пожаров Калеб выдаёт легендарный шлем.'],
 ['За что дают легендарный рюкзак пожарного?','За 200 генеральных проверок','За 200 обычных проверок','За победу в рейтинге сайта','По заданию Калеба засчитываются генеральные проверки.']
];
const roles=[
 ['Командир расчёта','Ты умеешь распределять задачи и отвечать за общий результат. Попробуй собрать группу на проверку.'],
 ['Водитель','Твоя сильная сторона — ориентация в городе. На выездах бери на себя маршрут и транспорт.'],
 ['Связист','Ты подмечаешь детали и умеешь докладывать коротко. Попробуй тренажёр сигналов и шпаргалку для рации.'],
 ['Инспектор','Тебе нравится разбираться в механиках и видеть, что ещё осталось сделать. Попробуй выездные проверки.']
];
const situations=[
 ['Начало смены. Что берёшь на себя?','Распределю роли','Проверю машину','Настрою связь','Сверю список проверок'],
 ['Новичок потерялся. Как поможешь?','Найду ему напарника','Подъеду за ним','Свяжусь по рации','Покажу, как взять задание'],
 ['Команда спешит на проверку. Твой ход?','Проверю состав','Найду короткий путь','Передам точку сбора','Посчитаю премию'],
 ['Два экипажа приехали на один объект. Что сделаешь?','Обсужу задачи со вторым расчётом','Переставлю машину','Уточню адрес по связи','Проверю список объектов'],
 ['Чем запомнится лучшая смена?','Все сработались','Чётко доехали','Ни одного пропущенного сообщения','Прошли все точки']
];
const drill=$('#drill'),bodyBox=$('#drillBody');
function panel(label,title,progress){
  $('#drillLabel').textContent=label;
  $('#drill .meter i').style.width=progress*100+'%';
  bodyBox.innerHTML='<h3 id="drillTitle" tabindex="-1"></h3>';
  $('#drillTitle').textContent=title;
  if(drill.open)$('#drillTitle').focus({preventScroll:true});
  drill.scrollTop=0;
}
function action(text,fn,cls='primary',parent=bodyBox){
  const b=document.createElement('button');b.textContent=text;b.className=cls;b.onclick=fn;parent.append(b);return b
}
function note(text){const p=document.createElement('p');p.textContent=text;bodyBox.append(p)}
function result(title,description,retry){
  panel('Академия • Итог',title,1);note(description);
  action('Моё личное дело',()=>{drill.close();location.hash='profile'});
  action('Ещё раз',retry,'again');
}
function shuffled(list){
  for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
  return list
}
function beginTest(kind){
  const exam=kind==='exam',list=exam?shuffled(questions.slice()):situations;
  let idx=0,score=0,votes=[0,0,0,0],lastVote=0;
  function next(){
    if(idx===list.length){
      if(exam){
        player.exam=Math.max(player.exam,score);
        result(score+' из '+idx,score>=8?'Зачёт сдан! Нашивка «На отлично» уже в твоём деле.':'Прочитай «Будни FD» и попробуй снова. Для нашивки нужно 8 правильных ответов.',()=>beginTest(kind))
      }else{
        const max=Math.max(...votes),role=roles[votes[lastVote]===max?lastVote:votes.indexOf(max)];
        player.role=role[0];result(role[0],role[1]+' Это роль для игры на сайте, а не должность на сервере.',()=>beginTest(kind))
      }
      savePlayer();return;
    }
    const q=list[idx++];
    panel((exam?'Зачёт':'Твоя роль')+' • '+idx+' / '+list.length,q[0],idx/list.length);
    const buttons=shuffled(exam?[1,2,3]:[1,2,3,4]).map(k=>action(q[k],()=>{
      if(!exam){lastVote=k-1;votes[lastVote]++;next();return}
      if(k===1)score++;
      buttons.forEach(b=>{b.disabled=true;b.classList.add(b.textContent===q[1]?'correct':b.textContent===q[k]?'wrong':'dim')});
      note((k===1?'Верно! ':'Мимо. ')+q[4]);
      action(idx===list.length?'Посмотреть результат':'Дальше',next).focus();
    },'answer'));
  }
  next();if(!drill.open)openDialog(drill);
}
all('[data-test]').forEach(b=>b.onclick=()=>beginTest(b.dataset.test));
let patternId=0;
drill.addEventListener('close',()=>patternId++);
const waitFor=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function signal(){
  const id=++patternId;
  let seq=[],busy=false;
  panel('Связь • 5 раундов','Запомни сигнал',0);
  note('Смотри, какие кнопки загораются, и нажимай их в том же порядке. В каждом раунде добавится один сигнал.');
  note('Твой рекорд — '+player.signal+' из 5.');
  action('Начать',playRound);
  if(!drill.open)openDialog(drill);
  async function playRound(){
    busy=true;seq.push(Math.floor(Math.random()*4));
    let pos=0;
    panel('Раунд '+seq.length+' / 5','Запоминай…',seq.length/5);
    const pads=document.createElement('div');pads.className='pads';bodyBox.append(pads);
    const keys=['A','B','C','D'].map((l,i)=>action(l,()=>{
      if(busy)return;
      if(seq[pos]!==i){
        busy=true;
        result('Сигнал потерян','Нужно было нажать '+seq.map(v=>'ABCD'[v]).join(' · ')+'. Пройдено раундов — '+(seq.length-1)+'.',signal);return;
      }
      pos++;
      $('#drillTitle').textContent='Принято '+pos+' / '+seq.length;
      if(pos===seq.length){
        busy=true;player.signal=Math.max(player.signal,seq.length);savePlayer();
        if(seq.length===5){result('Связь отличная!','Все пять раундов пройдены. Нашивка «Связист» в личном деле.',signal);return}
        setTimeout(()=>{if(id===patternId&&drill.open)playRound()},650)
      }
    },'pad',pads));
    keys.forEach(k=>k.disabled=true);
    await waitFor(560);
    for(const n of seq){
      if(id!==patternId||!drill.open)return;
      keys[n].classList.add('lit');await waitFor(570);
      keys[n].classList.remove('lit');await waitFor(210);
    }
    if(id!==patternId||!drill.open)return;
    $('#drillTitle').textContent='Повтори по порядку';keys.forEach(k=>k.disabled=false);busy=false;
  }
}
$('#openSignal').onclick=signal;

