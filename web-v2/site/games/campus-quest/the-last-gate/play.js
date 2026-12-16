import {blank,chapter,choose,replayForum} from './story.js';
import {mountMap} from './campus-map.js';

const $=id=>document.getElementById(id);
const dialog=$('scene'), travel=$('travel'), heading=$('scene-title'), options=$('options');
const key='luma-campus-quest-last-gate-v1';
const places={
 board:['Noticeboard','Simi',-3.6,1.05,'#793a04','#e49047','#8d4d36'],
 ramp:['Library ramp','Dara',-4.65,-2.24,'#234ba0','#526fc2','#6d382a'],
 desk:['Gate desk','Kemi',-.25,4.24,'#3e5730','#789158','#814d37'],
 forum:['Student forum','Kemi',2.65,-2.98,'#234ba0','#587ac9','#814d37'],
 north:['North entrance','Dara',-.55,-4.35,'#335a46','#517a69','#6d382a'],
 turn:['Drainage bend','Simi',.47,-1.75,'#793a04','#e49047','#8d4d36'],
 studio:['Library studio','the host',-3.7,-1.71,'#234ba0','#547c92','#925641'],
 notice:['West gate notice','Simi',-2.87,2.47,'#793a04','#e49047','#8d4d36'],
 yard:['Courtyard','Simi',3.15,2.42,'#94244c','#bc4972','#8d4d36']
};
let run=blank(), focusReturn=travel, pending=false;
try {
 const stored=JSON.parse(localStorage.getItem(key)??'null');
 if(stored?.v===1 && stored.flags && Array.isArray(stored.history) && chapter(stored)?.title){
  run=stored;pending=stored.pending===true;
 }
}catch{}
const map=mountMap({canvas:$('world'),dialog,talk:$('talk'),location:$('location'),onScene:from=>open(from)});
function save(){try{localStorage.setItem(key,JSON.stringify({...run,pending}));}catch{}}
function refresh(reset=false){
 const c=chapter(run),[label,person,x,z,ink,shirt,skin]=places[c.place];
 const final=run.id.startsWith('end')||run.id==='week';
 $('progress').textContent=final?'Epilogue':c.chapter+' / 8';
 $('place').textContent=label;
 $('objective').textContent=c.title;
 $('status').textContent=pending?'Your choice is saved. Continue when you’re ready.':final?'See who made it, then return one week later.':'';
 travel.textContent=run.id==='start'?'Start story':final?'Read the outcome':'Quick Travel: '+label;
 map.destination(final?null:{label,place:label,person,x,z,ink,shirt,skin},run.flags,reset);
}
function para(txt){const p=document.createElement('p');p.textContent=txt;return p;}
function action(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);options.append(b);}
function paint(title,kicker,body,response=''){
 heading.textContent=title;$('scene-kicker').textContent=kicker;
 $('story').replaceChildren(...body);
 $('feedback').textContent=response;$('feedback').hidden=!response;
 options.replaceChildren();
 dialog.scrollTop=0;
}
function render(){
 const c=chapter(run);
 if(pending){
   paint('What happened next','CHOICE MADE',[para(run.response)]);
   action('Continue to '+places[c.place][0],()=>{
     pending=false;save();refresh();
     // Let the player walk to the next marker, or keep reading with Quick Travel.
     if(focusReturn!==travel&&!run.id.startsWith('end'))dialog.close();else render();
   });
 }else if(run.id==='week'){
   paint(c.title,'EPILOGUE',[para(c.text),para('Three decisions from your playthrough:')]);
   const list=document.createElement('ul');
   for(const id of ['forum','sign','chairs']){
     const entry=run.history.find(e=>e.from===id);
     if(entry){const li=document.createElement('li');li.textContent=entry.label;list.append(li);}
   }
   $('story').append(list,para('Next time, what would you do before you tell everyone where to go?'));
   action('Replay from the first message',()=>restart(false));
   action('Try a different route from the forum',()=>restart(true));
 }else if(run.id.startsWith('end')){
   paint(c.title,'ENDING '+run.id.slice(-1)+' OF 4',[para(c.text)]);
   action('See what changed a week later',()=>{run={...run,id:'week'};save();refresh();render();});
 }else{
   paint(c.title,'CHAPTER '+c.chapter+' · '+places[c.place][0],c.text.split('\n\n').map(para));
   c.choices.forEach((o,i)=>action(o.label,()=>{run=choose(run,i);pending=true;save();refresh();render();}));
 }
 if(dialog.open)heading.focus({preventScroll:true});
}
function open(from){
 focusReturn=from===travel?travel:$('world');
 render();
 if(!dialog.open){dialog.showModal();heading.focus({preventScroll:true});}
}
function restart(fromForum){
 run=fromForum?replayForum(run):blank();pending=false;save();refresh(true);
 if(dialog.open)render();else travel.focus();
}
travel.onclick=()=>open(travel);
$('close').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{if(!focusReturn.hidden)focusReturn.focus({preventScroll:true});});
$('restart').onclick=()=>{
 focusReturn=travel;
 paint('Restart the story?','CAMPUS QUEST',[para('This replaces the progress saved on this device.')]);
 action('Restart from the first message',()=>restart(false));
 action('Keep my progress',()=>dialog.close());
 dialog.showModal();heading.focus({preventScroll:true});
};
refresh();
