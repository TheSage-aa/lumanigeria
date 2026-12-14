(() => {
'use strict';
const $ = id => document.getElementById(id);
const canvas = $('world');
const ctx = canvas.getContext('2d', {alpha:false});
const dialog = $('scene'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
const missions = [
  {label:'Inform',person:'Sade',place:'Noticeboard',x:-3.6,z:1.05,ink:'#793a04',color:'#f49437',shirt:'#e49047',skin:'#8d4d36',
   title:'Would you forward it?',prompt:'A group chat says the student help desk has moved. Kemi is already running late and asks where to go. What do you do?',
   choices:['Forward the message so Kemi can decide.','Check the official notice or ask the desk, then share the confirmed directions.','Tell Kemi to follow the crowd.'],answer:1,
   good:'Right. Checking the source first gives Kemi directions they can use and keeps the rumor from spreading.',
   wrong:['Forwarding it can send Kemi to the wrong place. Can you confirm the change first?','','A crowd might be headed somewhere else. Look for a source that can confirm the room and time.']},
  {label:'Advocate',person:'Tari',place:'Student forum',x:2.65,z:-2.98,ink:'#234ba0',color:'#4779e4',shirt:'#3d6cd6',skin:'#6d382a',
   title:'Ask for a change',prompt:'Students keep missing the accessible entrance to the forum. What would make it easier to find next week?',
   choices:['Ask campus staff for a clear sign at the junction. Show them where people get lost and agree on a date to check it.','Post that the campus is impossible to navigate and leave it there.','Send everyone the same directions without asking what barriers they encountered.'],answer:0,
   good:'Yes. You’ve named a barrier, proposed a specific fix, and made it possible to follow up.',
   wrong:['','That describes the frustration, but doesn’t tell anyone what to fix. Make the request specific.','The same instructions may not work for everyone. Learn where the problem is and ask for a change people can use.']},
  {label:'Belong',person:'Amina',place:'Courtyard',x:3.15,z:2.42,ink:'#94244c',color:'#df5688',shirt:'#bc4972',skin:'#a8664d',
   title:'Make room',prompt:'A student hangs back while everyone gathers in the courtyard. There’s one empty chair. What do you do?',
   choices:['Ask why they’re standing alone, loudly enough for the group to hear.','Move the chair into the circle and tell them they have to join.','Offer them the chair without pressure: “You’re welcome to join if you’d like.”'],answer:2,
   good:'Exactly. An invitation makes space for the person without putting them on the spot or deciding for them.',
   wrong:['That might put them on the spot. Try a quiet invitation instead.','A seat helps, but it should still be their choice.','']}
];
const player={x:-.25,z:4.9,step:0,angle:0}, done=new Set(), keys=new Set();
let target=null,route=[],active=-1,focusReturn=null,finishedShown=false,w=0,h=0,scale=1,ox=0,oy=0,ratio=1,last=0;
const C=.8660254,S=.5,H=.452,UP=.92, depth=(x,z)=>x*S+z*C;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function project(x,y,z){return [ox+(x*C-z*S)*scale,oy+(depth(x,z)*H-y*UP)*scale]}
function unproject(px,py){const a=(px-ox)/scale,b=(py-oy)/(scale*H);return [a*C+b*S,-a*S+b*C]}
function poly(pts,fill){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
function plane(x,z,dx,dz,fill,y=0){poly([[x,y,z],[x+dx,y,z],[x+dx,y,z+dz],[x,y,z+dz]].map(p=>project(...p)),fill)}
function shade(hex,f){const val=parseInt(hex.slice(1),16);return 'rgb('+[val>>16,(val>>8)&255,val&255].map(v=>clamp(Math.round(v*f),0,255)).join(',')+')'}
function softRect(x,y,wid,hei,r,fill){ctx.beginPath();ctx.roundRect(x,y,wid,hei,r);ctx.fillStyle=fill;ctx.fill();}
function box(x,y,z,dx,dy,dz,c){
 const a=project(x,y+dy,z),b=project(x+dx,y+dy,z),d=project(x+dx,y+dy,z+dz),e=project(x,y+dy,z+dz);
 const f=project(x+dx,y,z),g=project(x+dx,y,z+dz),j=project(x,y,z+dz);
 poly([b,d,g,f],shade(c,.77));poly([e,d,g,j],shade(c,.89));poly([a,b,d,e],shade(c,1.14));
}
function shadow(x,z,rx,rz,op=.17){
 const p=project(x,0,z);ctx.beginPath();ctx.ellipse(p[0],p[1],rx*scale,rz*scale,0,0,7);ctx.fillStyle='rgba(46,61,42,'+op+')';ctx.fill()
}
const objects=[],obstacles=[];
function obj(x,z,draw,offset=0){objects.push({x,z,d:depth(x,z)+offset,draw})}
function obstacle(x,z,dx,dz){obstacles.push({x,z,dx,dz})}
function building(x,z,dx,dz,kind){
 obstacle(x,z,dx,dz);
 obj(x+dx/2,z+dz/2,()=>{
  shadow(x+dx/2,z+dz/2,dx*.59,dz*.30);
  box(x-.07,0,z-.07,dx+.14,.13,dz+.14,'#cbc5b1');
  const wall=kind==='forum'?'#d5a787':'#e7d4a1', roof=kind==='forum'?'#89695d':'#476a5e', high=kind==='forum'?1.37:1.23;
  box(x,.13,z,dx,high,dz,wall);
  box(x-.09,high+.1,z-.09,dx+.18,.13,dz+.18,roof);
  box(x+.10,high+.23,z+.11,dx-.20,.06,dz-.22,roof);
  for(let i=0;i<3;i++){
   const px=x+.25+i*(dx-.35)/3;
   box(px,.49,z+dz,.39,.53,.03,'#587573'); box(px+.16,.5,z+dz+.032,.035,.48,.012,'#b2b99b');
   box(px-.045,.46,z+dz+.04,.47,.06,.05,'#d4baa0');
  }
  box(x+dx,.40,z+.46,.028,.57,Math.min(.54,dz-.56),'#688786');
  if(kind==='forum'){
   box(x+dx*.51,.11,z+dz+.03,.50,.88,.065,'#625446');
   box(x+dx*.48,.05,z+dz+.11,.58,.12,.22,'#d5bca3');
  }
 },.04);
}
function tree(x,z,size=1) {
 obstacle(x-.22,z-.19,.43,.41);
 obj(x,z,()=>{
 const q=size;
 shadow(x+.31*q,z+.20*q,.74*q,.22*q);
 box(x-.065*q,0,z-.065*q,.13*q,1.14*q,.13*q,'#977358');
 box(x-.49*q,.95*q,z-.45*q,.94*q,.48*q,.86*q,'#597a55');
 box(x-.57*q,1.25*q,z-.27*q,1.09*q,.39*q,.57*q,'#6c875c');
 box(x-.30*q,1.61*q,z-.32*q,.65*q,.30*q,.66*q,'#7d945f');
 box(x-.23*q,1.88*q,z-.18*q,.44*q,.16*q,.39*q,'#89a168');
 });
}
function seat(x,z,color='#966950') {
 obstacle(x,z,1.22,.3);
 obj(x+.59,z+.21,()=>{
 shadow(x+.56,z+.08,.59,.13);box(x+.09,0,z+.08,.09,.39,.19,'#68725c');box(x+1.02,0,z+.08,.09,.39,.19,'#68725c');
 box(x,.32,z,1.2,.09,.34,color);box(x+.05,.40,z+.31,1.1,.33,.10,color);
 });
}
building(-5.58,-5.37,3.9,2.12,'library');building(1.15,-5.55,3.82,1.92,'forum');
[[-5.35,4.05,1.1],[-4.93,-1.3,1.1],[5.10,.10,.96],[5.25,4.14,1.09],[-1.12,-5.0,.78],[-.28,3.45,.65],[4.83,-3.22,.74],[-5.3,1.55,.73]].forEach(p=>tree(...p));
seat(-2.12,-2.75);seat(4.15,2.96,'#988f61');seat(2.3,4.0,'#988f61');
obj(-4.32,1.15,()=>{
 shadow(-4.35,1.13,.65,.22);box(-4.92,0,.97,.084,1.42,.10,'#796548');box(-3.89,0,.97,.084,1.42,.10,'#796548');
 box(-4.96,.73,.93,1.18,.64,.17,'#846b48');box(-4.9,.80,1.10,1.05,.48,.027,'#e4d8b6');
 box(-4.84,.94,1.13,.31,.22,.012,'#faf1d3');box(-4.45,.86,1.13,.28,.35,.012,'#e5a355');box(-4.08,.89,1.13,.16,.24,.012,'#d9e2c9');
});
obstacle(-4.98,.9,1.22,.24);
obj(2.72,.18,()=>{
 shadow(2.75,.22,.94,.30);box(1.99,0,-.42,1.44,.27,1.23,'#9c9a7f');box(2.07,.26,-.34,1.28,.025,1.07,'#729da0');
 box(2.54,.27,.025,.35,.42,.32,'#a5a995');box(2.62,.68,.10,.17,.14,.17,'#b1b59c');
});obstacle(1.94,-.5,1.53,1.35);
obj(-1.01,5.48,()=>{
 box(-.99,0,5.29,.14,1.36,.20,'#7b8065');box(.86,0,5.29,.14,1.36,.20,'#7b8065');
 box(-1.07,1.29,5.23,2.15,.16,.25,'#596e53');
});
const gamePath = [[-1.25,-5.8,2.2,11.6],[-5.95,-1.78,11.9,1.63],[-5.92,1.42,4.85,1.43],[1.05,.94,4.85,3.39]];
function floor(){
 ctx.fillStyle='#dbe3d3';ctx.fillRect(0,0,w,h);
 plane(-6,-6,12,12,'#819b77',-.10);plane(-6,-6,12,12,'#96ae82',-.055);plane(-6,-6,12,12,'#a7bd91');
 for(let a=0;a<10;a++)for(let b=0;b<10;b++)if((a*17+b*29)%7===0)plane(-5.8+a*1.19,-5.8+b*1.19,1.06,.97,((a+b)%2?'#a1b689':'#acc397'),.003);
 for(const p of gamePath){plane(...p,'#9d9d7b',.004);plane(p[0]+.035,p[1]+.035,p[2]-.07,p[3]-.07,'#dcd3ac',.007)}
 for(let i=0;i<12;i++)plane(-1.18,-5.55+i*.97,2.06,.023,'#c6bc99',.012);
 for(let i=0;i<15;i++)plane(-5.84+i*.79,-1.69,.024,1.45,'#c6bc99',.013);
 for(let i=0;i<8;i++)for(let j=0;j<5;j++)if((i+j)%2===0)plane(1.2+i*.54,1.12+j*.59,.51,.56,'#e5d8af',.015);
 if(target){const goal=route.at(-1)||target,[a,b]=project(goal.x,0,goal.z);ctx.beginPath();ctx.ellipse(a,b,scale*.16,scale*.08,0,0,7);ctx.strokeStyle='#335e48';ctx.lineWidth=2;ctx.stroke();}
 for(let i=0;i<38;i++){const x=((i*123)%507)/46-5.5,z=((i*93)%487)/43-5.5;if(Math.abs(x)>2&&Math.abs(z)>2.5){plane(x,z,.055,.075,i%3?'#879e72':'#dcc795',.018)}}
}
function actor(x,z,shirt,skin,step,hero=false){
 shadow(x,z,.32,.14,.25);
 const a=hero?Math.sin(step)*.115:0,y=hero?Math.abs(Math.sin(step))*.028:0;
 const trouser=hero?'#344d68':'#444f51';
 box(x-.13,.02,z-.10+a,.10,.33+y,.12,trouser);box(x+.03,.02,z-.12-a,.10,.33+y,.12,trouser);
 box(x-.14,0,z-.13+a,.13,.075,.20,'#584d3e');box(x+.02,0,z-.15-a,.13,.075,.20,'#584d3e');
 box(x-.15,.32+y,z-.13,.31,.33,.26,shirt);
 box(x-.22,.37+y,z-.10-a*.68,.077,.23,.11,skin);box(x+.157,.37+y,z-.10+a*.68,.078,.23,.11,skin);
 box(x-.10,.63+y,z-.093,.21,.25,.20,skin);
 box(x-.115,.813+y,z-.103,.24,.082,.219,hero?'#3f302b':'#332b25');
 if(hero){
 box(x-.19,.86+y,z-.15,.39,.054,.277,'#db7449');box(x-.135,.91+y,z-.12,.27,.08,.232,'#db7449');
 box(x-.09,.36+y,z-.18,.18,.24,.08,'#edca8c');
 }
 box(x-.057,.75+y,z+.108,.024,.025,.008,'#3d2c25');box(x+.052,.75+y,z+.108,.024,.025,.008,'#3d2c25');
}
function marker(i,near){
 const m=missions[i],isDone=done.has(i);
 const [x,y]=project(m.x,1.31,m.z);
 const col=isDone?'#37664d':m.ink;
 ctx.beginPath();ctx.ellipse(...project(m.x,0,m.z),scale*.38,scale*.16,0,0,7);ctx.strokeStyle=near?col:'#f8f7eacc';ctx.lineWidth=near?3:2;ctx.stroke();
 ctx.font='800 '+(w<420?11:12)+'px system-ui';const t=(isDone?'✓ ':'')+m.label,ww=ctx.measureText(t).width+17;
 poly([[x-3,y+7],[x+3,y+7],[x,y+12]],col);softRect(x-ww/2,y-12,ww,20,5,col);
 ctx.fillStyle='#fff9ee';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y-2);
}
function draw(){
 floor();
 const layers=objects.slice();
 missions.forEach((m,i)=>layers.push({d:depth(m.x,m.z),draw:()=>actor(m.x,m.z,m.shirt,m.skin,0)}));
 layers.push({d:depth(player.x,player.z),draw:()=>actor(player.x,player.z,'#ddb35e','#81513b',player.step,true)});
 layers.sort((a,b)=>a.d-b.d).forEach(a=>a.draw());
 missions.forEach((m,i)=>marker(i,i===active));
 const [x,y]=project(player.x,1.13,player.z);
 ctx.font='800 9px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 softRect(x-15,y-8,30,14,4,'#f9f3dc');ctx.fillStyle='#253326';ctx.fillText('YOU',x,y-1);
}
function fit(){
 if(!ctx)return; const r=canvas.getBoundingClientRect();w=r.width;h=r.height;ratio=Math.min(2,devicePixelRatio||1);
 if(!w||!h)return;
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
 ctx.setTransform(ratio,0,0,ratio,0,0);scale=Math.min(w/17,h/10.35);ox=w*.50;oy=h*.57+7;
 draw();
}
function clearance(x,z){
 return Math.abs(x)<=5.62&&Math.abs(z)<=5.6&&!obstacles.some(o=>x>o.x-.22 && x<o.x+o.dx+.22&&z>o.z-.22&&z<o.z+o.dz+.22);
}
function clearSegment(a,b){
 const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.10);
 for(let i=0;i<=n;i++){
   const t=n?i/n:0;if(!clearance(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;
 }
 return true;
}
function findRoute(g){
 const start={x:player.x,z:player.z};
 if(clearSegment(start,g))return [g];
 const step=.25, count=45, min=-5.5;
 const point=id=>({x:min+(id%count)*step,z:min+Math.floor(id/count)*step});
 const closest=me=>{
  let d=Infinity,id=-1;
  for(let j=0;j<count*count;j++){const p=point(j),r=Math.hypot(p.x-me.x,p.z-me.z);if(r<d&&clearSegment(me,p)){d=r;id=j;if(r<.014)break;}}
  return id;
 };
 const at=closest(start),to=closest(g);if(at<0||to<0)return [];
 const prev=new Int32Array(count*count).fill(-1), queue=[at];prev[at]=at;
 for(let i=0;i<queue.length&&prev[to]<0;i++){
  const id=queue[i],x=id%count,z=Math.floor(id/count),a=point(id);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const xx=x+dx,zz=z+dz;if(xx<0||zz<0||xx>=count||zz>=count)continue;
   const n=xx+zz*count;if(prev[n]!==-1||!clearSegment(a,point(n)))continue;
   prev[n]=id;queue.push(n);
  }
 }
 if(prev[to]<0)return [];
 const path=[g];for(let i=to;;i=prev[i]){path.push(point(i));if(i===at)break;}path.reverse();
 const flat=[];let body=start;
 for(let i=0;i<path.length;){let j=path.length-1;while(j>i&&!clearSegment(body,path[j]))j--;body=path[j];flat.push(body);i=j+1;}
 return flat;
}
function nearest(){return missions.reduce((best,m,i)=>Math.hypot(player.x-m.x,player.z-m.z)<1.0 && (best<0||Math.hypot(player.x-m.x,player.z-m.z)<Math.hypot(player.x-missions[best].x,player.z-missions[best].z))?i:best,-1)}
function updateUI(){
 const n=nearest();
 if(n!==active){
  active=n;
  if(n<0 && document.activeElement===$('talk')&&ctx)canvas.focus();
  $('talk').hidden=n<0;
  if(n>=0){$('talk').innerHTML='Talk to '+missions[n].person+' <kbd>↵</kbd>';canvas.setAttribute('aria-description',missions[n].person+' is nearby. Press Enter to talk.');}
  else canvas.removeAttribute('aria-description');
  $('location').textContent=n<0?'EXPLORE · CAMPUS QUAD':missions[n].place.toUpperCase();
 }
 [...$('missions').children].forEach((li,i)=>{li.classList.toggle('active',active===i);li.classList.toggle('complete',done.has(i));});
}
function tick(now){
 const dt=clamp((now-last)/1000,0,.04);last=now;
 if(!dialog.open&&ctx){
  let a=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),
      b=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0),dx=0,dz=0;
  if(a||b){target=null;route=[];dx=a*C+b*S;dz=-a*S+b*C}
  else if(target){
   dx=target.x-player.x;dz=target.z-player.z;
   if(Math.hypot(dx,dz)<.07){target=route.shift()??null;dx=target?target.x-player.x:0;dz=target?target.z-player.z:0;}
  }
  const mov=Math.hypot(dx,dz);
  if(mov){
   const s=Math.min(target?1:Infinity,2.94*dt/mov),nx=player.x+dx*s,nz=player.z+dz*s,px=player.x,pz=player.z;
   if(clearance(nx,player.z))player.x=nx;
   if(clearance(player.x,nz))player.z=nz;
   if(dt>0&&player.x===px&&player.z===pz&&target){target=null;route=[];}
   else if(!reduced.matches)player.step+=dt*13;
   if(w&&h)draw();updateUI();
  }else if(player.step!==0){player.step=0;if(w&&h)draw();}
 }
 requestAnimationFrame(tick);
}
function handleMovement(e,pressed){
 if(dialog.open||document.activeElement!==canvas)return;
 const k=e.key.toLowerCase();
 if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){
   e.preventDefault();pressed?keys.add(k):keys.delete(k);
 }
 if(!pressed)return;
 if((k==='enter'||k===' ')&&active>=0){e.preventDefault();showScene(active,canvas)}
}
function hitCanvas(e){
 const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
 const hit=missions.findIndex(m=>{const p=project(m.x,1.28,m.z);return Math.abs(x-p[0])<33&&Math.abs(y-p[1])<22});
 canvas.focus({preventScroll:true});
 if(hit===active&&hit>=0){showScene(hit,canvas);return}
 let [wx,wz]=hit>=0?[missions[hit].x,missions[hit].z+.45]:unproject(x,y),px=clamp(wx,-5.62,5.62),pz=clamp(wz,-5.6,5.6);
 if(clearance(px,pz)){route=findRoute({x:px,z:pz});target=route.shift()??null;draw();}
}
function showScene(i,from){
 if(i<0||dialog.open)return;keys.clear();target=null;route=[];focusReturn=from;const m=missions[i],feedback=$('feedback'),next=$('next');
 $('scene-kicker').textContent=m.label+' · '+m.person;$('scene-title').textContent=m.title;$('scene-prompt').textContent=m.prompt;
 $('options').replaceChildren(); feedback.className='';feedback.textContent='';next.hidden=true;next.textContent='Keep exploring';next.dataset.action='close';
 if(done.has(i)){feedback.className='good';feedback.textContent=m.good;next.hidden=false}
 else m.choices.forEach((label,j)=>{
   const button=document.createElement('button');button.type='button';button.textContent=label;$('options').append(button);
   button.addEventListener('click',()=>{
    if(j!==m.answer){feedback.className='retry';feedback.textContent=m.wrong[j];return}
    done.add(i);$('progress').textContent=done.size+' / 3';updateUI();feedback.className='good';feedback.textContent=m.good;
    [...$('options').children].forEach(b=>b.disabled=true);next.hidden=false;
    if(done.size===3&&!finishedShown){next.textContent='See your field notes';next.dataset.action='finish';}
    if(ctx&&w&&h)draw();
    next.focus();
   });
 });
 dialog.showModal();$('close').focus();
}
function showFinish(){
 finishedShown=true;$('scene-kicker').textContent='CAMPUS QUEST · COMPLETE';$('scene-title').textContent='You made the route better.';
 $('scene-prompt').textContent='You checked before sharing, asked for a change people can use, and offered a seat without putting anyone on the spot.';
 $('options').replaceChildren();$('feedback').className='good';$('feedback').textContent='Try it beyond the game: what’s one place at school or in your community where clearer information or a warmer invitation would help?';
 const next=$('next');next.textContent='Back to campus';next.dataset.action='close';next.focus();
}
missions.forEach((m,i)=>{
 const btn=document.createElement('button');btn.type='button';btn.textContent=m.label+' · '+m.person;
 btn.addEventListener('click',()=>{player.x=m.x;player.z=m.z+.43;updateUI();if(ctx&&w&&h)draw();showScene(i,btn)});
 $('travel').append(btn);
});
$('talk').onclick=()=>showScene(active,$('talk'));
$('close').onclick=()=>dialog.close();
$('next').onclick=()=>{if($('next').dataset.action==='finish')showFinish();else dialog.close()};
dialog.addEventListener('close',()=>{if(focusReturn?.isConnected)focusReturn.focus({preventScroll:true});});
$('restart').onclick=()=>{
 keys.clear(); target=null;route=[];done.clear();finishedShown=false;player.x=-.25;player.z=4.9;player.step=0;updateUI();
 $('progress').textContent='0 / 3';$('location').textContent='START · SOUTH GATE';
 if(ctx&&w&&h){draw();canvas.focus({preventScroll:true})}else $('travel').firstElementChild.focus();
};
if(ctx){
 canvas.addEventListener('pointerup',hitCanvas);
 canvas.addEventListener('blur',()=>keys.clear());
 window.addEventListener('keydown',e=>handleMovement(e,true));window.addEventListener('keyup',e=>handleMovement(e,false));window.addEventListener('blur',()=>keys.clear());
 new ResizeObserver(fit).observe(canvas);fit();requestAnimationFrame(tick);
}else{canvas.hidden=true;document.querySelector('.travel').open=true;}
})();
