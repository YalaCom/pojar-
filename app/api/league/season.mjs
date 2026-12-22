// Scores and inventory come only from the site database, never from browser storage.
const jobs = [[1,1,25,100],[2,2,22,200],[3,2,20,300]];
const slots = {avatar:[4,12],rim:[13,18],border:[19,24],emblem:[25,30]};
const fields = 'id,nick,avatar,rim,border,emblem';
const calendar = time => new Date(time + 10800000).toISOString().slice(0,10);
const rank = `WITH totals AS (
 SELECT d.season,d.who,coalesce(sum(w.points),0) points,count(w.job) wins,
        coalesce(max(w.at),d.joined) stamp
 FROM duty d LEFT JOIN wins w ON w.who=d.who AND w.day BETWEEN d.season||'-01' AND d.season||'-31'
 GROUP BY d.season,d.who
), ranked AS (
 SELECT *,row_number() OVER (PARTITION BY season ORDER BY points DESC,stamp,who) place FROM totals
)`;
function check(ok,error,status=400){if(!ok)throw Object.assign(new Error(error),{status})}
function validTrace(job,trace,duration){
 const [rounds,hp,limit]=jobs[job];
 if(!Array.isArray(trace)||duration>limit*1000+4000||duration<0||trace.length!==4*hp*rounds)return false;
 let prev=-1;
 for(let r=0;r<rounds;r++){
   const hits=[0,0,0,0];
   for(const event of trace.slice(r*4*hp,(r+1)*4*hp)){
     if(!Array.isArray(event))return false;
     const [i,t]=event;
     if(!Number.isInteger(i)||i<0||i>3||++hits[i]>hp||!Number.isInteger(t)||t<0||t<prev||t>limit*1000||t>duration+350)return false;
     prev=t;
   }
 }
 return prev>=trace.length*35;
}
export async function league(db,uid,input={},now=Date.now()){
 const {action='view',job}=input;
 const day=calendar(now), current=day.slice(0,7);
 const q=(sql,...args)=>db.prepare(sql).bind(...args);
 const rows=async(...args)=>(await q(...args).all()).results;
 if(action!=='view')check(uid,'Сессия истекла. Войди в профиль ещё раз.',401);
 if(action==='register'){
   const nick=typeof input.nick==='string'?input.nick.trim():'';
   check(/^[A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё0-9_]{2,23}$/.test(nick),'Ник от 3 до 24 символов. Начни с буквы, используй буквы, цифры и _.');
   await q('INSERT OR IGNORE INTO members(uid,nick,handle) VALUES(?,?,?)',uid,nick,nick.toLowerCase()).run();
 }
 const me=uid?await q('SELECT '+fields+' FROM members WHERE uid=?',uid).first():null;
 if(action==='register')check(me&&me.nick===input.nick.trim(),'Этот ник уже занят или у тебя уже есть личное дело.',409);
 if(action!=='view')check(me,'Сначала выбери ник.',409);
 if(action==='start'){
   check(Number.isInteger(job)&&jobs[job],'Неизвестный выезд.');
   const ticket=crypto.randomUUID();
   await q('INSERT OR REPLACE INTO runs(who,ticket,job,since) VALUES(?,?,?,?)',me.id,ticket,job,now).run();
   return {ticket};
 }
 let gained,drop;
 if(action==='finish'){
   const run=await q('SELECT * FROM runs WHERE who=?',me.id).first();
   check(run&&run.ticket===input.ticket&&run.job===job&&calendar(run.since)===day&&validTrace(job,input.trace,now-run.since),'Выезд не засчитан. Начни новый выезд без паузы.',409);
   const points=jobs[job][3];
   const [,win]=await db.batch([
     q('INSERT OR IGNORE INTO duty VALUES(?,?,?)',current,me.id,now),
     q('INSERT OR IGNORE INTO wins SELECT ?,who,job,?,? FROM runs WHERE who=? AND ticket=?',day,points,now,me.id,run.ticket),
     q('DELETE FROM runs WHERE who=? AND ticket=?',me.id,run.ticket)
   ]);
   gained=win.meta.changes?points:0;
 }else if(action==='open'){
   // Evaluate the final standings inside the insert. One immutable roll per finished season.
   check(typeof input.season==='string'&&/^\d{4}-\d{2}$/.test(input.season)&&input.season<current,'Месяц ещё не завершён.');
   const sql=rank+`, pool(item) AS (VALUES `+Array.from({length:27},(_,i)=>'('+(i+4)+')').join(',')+`),
    choices AS (SELECT item FROM pool WHERE item NOT IN (SELECT item FROM prizes WHERE who=?) ORDER BY random() LIMIT 1)
    INSERT OR IGNORE INTO prizes(season,who,item)
    SELECT season,who,coalesce((SELECT item FROM choices),31+(SELECT count(*) FROM prizes WHERE who=ranked.who))
    FROM ranked WHERE season=? AND who=? AND place=1 AND points>0`;
   const result=await q(sql,me.id,input.season,me.id).run();
   check(result.meta.changes,'Сундук уже открыт или принадлежит другому игроку.',409);
   drop=(await q('SELECT item FROM prizes WHERE season=?',input.season).first()).item;
 }else if(action==='equip'){
   const {slot,item}=input;
   check(typeof slot==='string'&&Object.hasOwn(slots,slot)&&Number.isInteger(item),'Предмет не найден.');
   const [lo,hi]=slots[slot];
   const base=item===0||(slot==='avatar'&&item>0&&item<4);
   check(base||(item>=lo&&item<=hi&&await q('SELECT 1 FROM prizes WHERE who=? AND item=?',me.id,item).first()),'Этот приз ещё закрыт.',403);
   await q('UPDATE members SET '+slot+'=? WHERE id=?',item,me.id).run();
   me[slot]=item;
 }else if(action==='register'||action==='checkin'){
   await q('INSERT OR IGNORE INTO duty VALUES(?,?,?)',current,me.id,now).run();
 }else check(action==='view','Действие не найдено.');
 const months=(await rows('SELECT DISTINCT season FROM duty WHERE season<? ORDER BY season DESC',current)).map(x=>x.season);
 const season=months.includes(input.season)&&action==='view'?input.season:current;
 const table=await rows(rank+` SELECT id,nick,avatar,rim,border,emblem,points,wins,place,
   (SELECT count(*) FROM duty WHERE who=id AND season<?) tokens,
   (SELECT count(*) FROM prizes WHERE who=id) rewards
   FROM ranked JOIN members ON id=who WHERE season=? ORDER BY place`,current,season);
 if(me){
   me.history=await rows(rank+` SELECT r.season,r.place,r.points,r.wins,p.item FROM ranked r
     LEFT JOIN prizes p ON r.season=p.season AND r.who=p.who WHERE r.who=? AND r.season<? ORDER BY r.season DESC`,me.id,current);
   me.today=(await rows('SELECT job FROM wins WHERE day=? AND who=?',day,me.id)).map(x=>x.job);
   me.stats=await q(rank+' SELECT place,points,wins FROM ranked WHERE season=? AND who=?',current,me.id).first();
 }
 return {signed:Boolean(uid),day,season,current,months,me,table,gained,drop};
}
