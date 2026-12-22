import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {league} from './app/api/league/season.mjs';
const store=new DatabaseSync(':memory:');
store.exec(readFileSync('drizzle/0000_tricky_anita_blake.sql','utf8'));
const db={prepare:sql=>({bind(...p){
 const q=store.prepare(sql);return {first:()=>q.get(...p),all:()=>({results:q.all(...p)}),run:()=>({meta:q.run(...p)})};
}}),batch:commands=>commands.map(c=>c.run())};
let time=Date.parse('2026-12-30T12:00Z');
const call=(uid,action='view',payload={})=>league(db,uid,{action,...payload},time);
async function win(uid,job){
 const {ticket}=await call(uid,'start',{job});
 time+=3000;
 const trace=Array.from({length:[4,16,24][job]},(_,k)=>[k%4,100*(k+1)]);
 const response=await call(uid,'finish',{job,ticket,trace});
 await assert.rejects(call(uid,'finish',{job,ticket,trace}));
 return response;
}
assert.equal((await call(null)).table.length,0);
await assert.rejects(call(null,'register',{nick:'Joe'}));
await assert.rejects(call('a','register',{nick:'<img>'}));
await call('a','register',{nick:'Joe'});
await assert.rejects(call('b','register',{nick:'joe'}));
await call('b','register',{nick:'Lee'});
assert.equal((await win('a',1)).gained,200);
assert.equal((await win('a',1)).gained,0);
await win('b',1);
assert.equal((await call('b')).table[0].nick,'Joe');
const fake=await call('a','start',{job:0});
await assert.rejects(call('a','finish',{...fake,job:0,trace:[],points:999}));
await win('b',2);
await assert.rejects(call('b','open',{season:'2026-12'}));
await assert.rejects(call('b','equip',{slot:'rim',item:14}));
time=Date.parse('2026-12-31T21:00Z');
assert.equal((await call('b')).table.length,0);
assert.equal((await call('a')).me.history[0].place,2);
assert.equal((await call('b')).me.history[0].place,1);
assert.equal((await call(null,'view',{season:'2026-12'})).table[0].points,500);
await assert.rejects(call('a','open',{season:'2026-12'}));
const collected=new Set();
for(let i=0;i<28;i++){
 const season=(await call('b')).me.history[0].season;
 const {drop}=await call('b','open',{season});
 assert(!collected.has(drop));collected.add(drop);
 await assert.rejects(call('b','open',{season}));
 assert.equal((await win('b',0)).gained,100);
 time=Date.UTC(2027,i+1,2);
}
for(const [slot,item] of Object.entries({avatar:4,rim:14,border:20,emblem:25})){
 assert.equal((await call('b','equip',{slot,item})).me[slot],item);
 await assert.rejects(call('a','equip',{slot,item}));
}
assert.equal((await call('b')).me.history.length,29);
console.log('PASS: empty league, sign-up, duplicates, ranking, daily caps, Moscow calendar, records, 28 chests, inventory and ownership');
