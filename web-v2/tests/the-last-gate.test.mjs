import test from 'node:test';
import assert from 'node:assert/strict';
import {blank,chapter,choose,replayForum} from '../site/games/campus-quest/the-last-gate/story.js';

const follow = (p)=>p.reduce(choose,blank());
test('the four intended routes reach four distinct endings',()=>{
 const routes=[
  [0,0,0,0,0,0,0,0],
  [1,2,2,0,0,2,1,1],
  [2,1,1,0,1,1,0,1,0,0],
  [0,0,0,2,0,1,0]
 ];
 routes.forEach((p,j)=>assert.equal(follow(p).id,'end'+(j+1)));
 const delayed=follow(routes[2]);
 assert.equal(delayed.flags.plan,'single');
 assert.match(chapter(delayed).text,/only one session/);
 assert.match(chapter(follow([0,0,0,1,0,0,0,0])).text,/second session/);
});
test('choices survive reconvergence and replay restores the forum-only checkpoint',()=>{
 const verified=follow([0,0,0]), forwarded=follow([1,0,0]);
 assert.equal(verified.id,forwarded.id);
 assert.notEqual(verified.flags.rumor,forwarded.flags.rumor);
 assert.match(chapter(follow([1])).text,/you told us not to come/);
 const restart=replayForum(follow([1,0,0,0,0,0,0,0]));
 assert.equal(restart.id,'forum');
 assert.equal(restart.flags.rumor,true);
 assert.equal(restart.flags.venue,undefined);
 assert.equal(restart.history.length,3);
 assert.equal(choose(restart,2).id,'sign');
});
test('every branch advances, has an outcome, and finishes without a retry loop',()=>{
 let total=0; const ends=new Set();
 const visit=(r)=>{
  assert.ok(r.history.length<=11,'unbounded path');
  const c=chapter(r);assert.ok(c.title&&c.text);
  if(!c.choices.length){assert.match(r.id,/^end[1-4]$/);ends.add(r.id);total++;return;}
  c.choices.forEach((_,i)=>visit(choose(r,i)));
 };
 visit(blank());assert.equal(ends.size,4);assert.ok(total>1000);
});
