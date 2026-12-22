'use strict';
// A local arcade event. No league requests, tickets or monthly points.
(() => {
  const panel=$('#hills'), canvas=$('#highway'), g=canvas.getContext('2d');
  const overlay=$('#hillOverlay'), start=$('#hillStart'), pause=$('#hillPause');
  const steer=all('.steer button');
  const key='srfd.hills.best.v1';
  let best=0, state='ready', distance=0, lane=0, x=0, coins=0, items=[], last=0, raf;
  let w=960,h=456;
  try { best=Number(localStorage.getItem(key))||0; }catch{}
  const bestText=()=>$('#hillBest').textContent='Рекорд — '+best;
  bestText();
  function rect(color,x,y,a,b){g.fillStyle=color;g.fillRect(x,y,a,b)}
  function polygon(color,...pts){
    g.beginPath();g.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
    g.closePath();g.fillStyle=color;g.fill();
  }
  function disk(color,x,y,r){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
  function truck(size){
    g.save();g.scale(size,size);
    g.fillStyle='#160f20a8';g.beginPath();g.ellipse(0,0,54,8,0,0,Math.PI*2);g.fill();
    for(const i of [-32,32])rect('#161421',i-10,-24,20,28);
    rect('#231529',-39,-75,78,26);rect('#f3e5be',-36,-72,72,17);
    rect('#302434',-27,-81,54,7);
    for(let i=0;i<5;i++)rect((i+Math.floor(distance/9))%2?'#ff3e33':'#ffb37c',-24+10*i,-79,8,4);
    rect('#281728',-47,-66,94,58);rect('#cf2c27',-44,-63,88,52);
    rect('#fc6951',-44,-62,88,4);rect('#3d3142',-28,-59,56,35);
    for(let y=-56;y<-25;y+=5)rect('#aea7a8',-26,y,52,3);
    for(let i=-1;i<=1;i+=2){
      const k=i*36;
      rect('#290f1b',k-6,-54,12,25);
      rect('#ff371e',k-4,-52,8,11);rect('#ffdb84',k-4,-38,8,7);
      rect('#17141e',i*50-4,-65,8,13);
      for(let j=0;j<4;j++)polygon('#ffd351',i*(j*11-1),-13,i*(j*11+8),-13,i*(j*11+13),-22,i*(j*11+5),-22);
    }
    rect('#7a6877',-46,-12,92,7);rect('#eee0c8',-46,-12,92,3);
    rect('#221b29',-15,-22,30,12);g.fillStyle='#ffe6bc';g.textAlign='center';g.font='10px Russo';g.fillText('FD',0,-13);
    g.restore();
  }
  function sky(horizon){
    const gradient=g.createLinearGradient(0,0,0,horizon);
    gradient.addColorStop(0,'#4d2b63');gradient.addColorStop(.54,'#ec5659');gradient.addColorStop(1,'#ffb450');
    rect(gradient,0,0,w,h);
    disk('#ffe49a',w*.73,horizon*.64,h*.13);
    for(let j=0;j<2;j++){
      const n=35+j*8, shift=distance*(.07+j*.06);
      for(let i=-1;i<=w/n+2;i++){
        const k=i+Math.floor(shift/n), l=i*n-shift%n, top=horizon-(12+Math.sin(k*17+2*j)*9)*(j?2:3.3);
        rect(j?'#462538':'#894052',l,top,n+1,horizon-top+4);
        if(k%3===0)rect('#56283e',l+6,top-12,9,13);
        if(j)for(let t=0;t<3;t++)rect('#d37b5e',l+7+t*11,top+6,5,4);
      }
    }
  }
  function palm(x,y,s){
    g.save();g.translate(x,y);g.scale(s,s);
    polygon('#24172b',-5,0,6,0,1,-101,-3,-101);
    for(let i=0;i<7;i++){
      g.save();g.translate(0,-98);g.rotate(i*.88);
      polygon('#26152b',0,0,18,-10,34,-8,50,5,30,-1,22,3,23,-2);g.restore();
    }
    g.restore();
  }
  function paint(){
    const horizon=h*(.34+.055*Math.sin(distance/42));
    const roadWidth=Math.min(w*.54,h*1.03), scale=Math.min(w/530,h/402);
    const bend=Math.sin(distance/78)*w*.105;
    // The truck and approaching objects share a perspective plane at depth 1.
    const project=t=>[w/2+bend*(1-t)**2,horizon+(h*.879-horizon)*t,roadWidth*(.085+.915*t)];
    sky(horizon);
    rect('#905046',0,horizon,w,h);
    for(let j=0;j<64;j++){
      const t=j/50,u=(j+1)/50;
      const [a,b,r]=project(t),[c,d,s]=project(u);
      const band=Math.floor((185*(1-Math.sqrt(t))+distance)/7);
      const strip=(left,right,color)=>polygon(color,a+r*left,b-1,a+r*right,b-1,c+s*right,d+1,c+s*left,d+1);
      for(const side of [-1,1]){
        strip(.98*side,1.26*side,'#d28a63');strip(.98*side,1.06*side,band%2?'#fcdd9f':'#e14636');
      }
      strip(-1,1,'#403643');
      if(band%2)for(const lane of [-1/3,1/3])strip(lane-.01,lane+.01,'#f9d49a');
    }
    const scenery=[];
    for(let m=30-distance%30;m<190;m+=30)scenery.push({gap:m,kind:'tree'});
    for(const it of items)if(!it.taken&&it.at-distance<180)scenery.push({...it,gap:it.at-distance});
    scenery.sort((a,b)=>b.gap-a.gap);
    for(const it of scenery){
      const t=(1-it.gap/185)**2, [cx,cy,r]=project(t);
      if(it.kind==='tree'){for(const side of [-1,1])palm(cx+side*r*1.19,cy,t*scale*1.95);continue}
      const size=(.17+.83*t)*scale;
      g.save();g.translate(cx+it.lane*r*2/3,cy);g.scale(size,size);
      if(it.kind==='coin'){
        disk('#632e21',0,-31,23);disk('#ffb72a',0,-32,21);disk('#fff393',0,-33,17);disk('#d8721c',0,-33,13);
        polygon('#fff7ab',0,-44,8,-33,0,-22,-8,-33);
      }else{
        rect('#251727',-30,-9,60,10);rect('#fd5a24',-27,-10,54,5);
        polygon('#471e21',-21,-10,-5,-63,6,-63,22,-10);
        polygon('#ff6425',-18,-10,-3,-60,4,-60,18,-10);
        polygon('#fff2ce',-10,-38,-7,-48,8,-48,11,-38);
        polygon('#fff2ce',-16,-18,-13,-28,14,-28,16,-18);
      }
      g.restore();
    }
    g.save();g.translate(w/2+x*roadWidth*2/3,h*.879);g.rotate((x-lane)*.08);truck(scale);g.restore();
    $('#metres').textContent=Math.floor(distance)+' / 1000 м';
    $('#coins').textContent='Жетоны × '+coins;
  }
  function resize(){
    if(!canvas.clientWidth)return;
    w=canvas.clientWidth;h=canvas.clientHeight;
    const d=Math.min(devicePixelRatio,2);
    canvas.width=w*d;canvas.height=h*d;g.setTransform(d,0,0,d,0,0);
    paint();
  }
  new ResizeObserver(resize).observe(canvas);
  function controls(running){
    overlay.hidden=running;pause.hidden=!running;
    for(const button of steer)button.disabled=!running;
  }
  function stop(reason){
    cancelAnimationFrame(raf);state=reason;
    const paused=state==='paused',score=Math.floor(distance)+50*coins;
    $('#hillTitle').textContent=paused?'Пауза':state==='won'?'Финиш!':'Конус на пути!';
    $('#hillInfo').textContent=Math.floor(distance)+' м • Жетоны × '+coins+' • Очки — '+score;
    start.textContent=paused?'Продолжить':'Ещё заезд';
    if(!paused&&score>best){
      best=score;bestText();
      try{localStorage.setItem(key,String(best))}catch{say('Не удалось сохранить рекорд')}
    }
    controls(false);paint();
  }
  function tick(now){
    if(state!=='running')return;
    const dt=Math.min(.06,(now-last)/1000);
    last=now;distance=Math.min(1000,distance+dt*(26+distance*.013));
    x+=Math.sign(lane-x)*Math.min(Math.abs(lane-x),dt*6.4);
    for(const it of items){
      if(it.taken||it.at>distance)continue;
      it.taken=true;
      if(Math.abs(x-it.lane)>.51)continue;
      if(it.kind==='cone'){stop('crash');return}
      coins++;
    }
    if(distance>=1000){stop('won');return}
    paint();raf=requestAnimationFrame(tick);
  }
  start.onclick=()=>{
    if(state!=='paused'){
      distance=x=lane=coins=0;items=[];
      for(let at=92;at<990;at+=57){
        const blocked=Math.floor(Math.random()*3)-1;
        items.push({at,lane:blocked,kind:'cone'},{at,lane:(blocked+2+Math.floor(Math.random()*2))%3-1,kind:'coin'});
      }
    }
    state='running';controls(true);resize();last=performance.now();raf=requestAnimationFrame(tick);
  };
  pause.onclick=()=>stop('paused');
  function turn(dx){if(state==='running')lane=Math.max(-1,Math.min(1,lane+dx))}
  steer.forEach((b,i)=>b.onclick=()=>turn(i?1:-1));
  addEventListener('keydown',e=>{
    if(panel.hidden||state!=='running'||e.metaKey||e.altKey||e.ctrlKey||e.repeat)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();turn(e.key==='ArrowRight'?1:-1);
    }else if(e.key==='Escape')stop('paused');
  });
  const suspend=()=>{if(state==='running')stop('paused')};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
  addEventListener('hashchange',()=>{if(panel.hidden)suspend()});
  addEventListener('blur',suspend);
})();
