import test from 'node:test';
import assert from 'node:assert/strict';
import {collection, parsePairs} from '../core/data.js';
import {launch} from '../academy/games.js';
class Element {
  constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.events={};this.disabled=false;const set=new Set();this.classList={add:(s)=>set.add(s),toggle:(s,v)=>v?set.add(s):set.delete(s),contains:s=>set.has(s)};}
  append(...args){this.children.push(...args)}
  replaceChildren(...args){this.children=args}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,v){this.events[k]=v}
  focus(){}
  get firstElementChild(){return this.children.find(x=>x instanceof Element)}
  get lastElementChild(){return this.children.filter(x=>x instanceof Element).at(-1)}
  get textContent(){return this.children.map(x=>typeof x==='string'?x:x.textContent).join(' ')}
  set textContent(x){this.children=[x]}
  querySelector(sel){return descendants(this).find(x=>sel==='button'?x.tag==='button':sel==='.rating button'?x.tag==='button':false)}
  click(){if(!this.disabled)this.events.click?.()}
}
function descendants(e){return e.children.filter(x=>x instanceof Element).flatMap(x=>[x,...descendants(x)])}
globalThis.document={createElement:tag=>new Element(tag)};
const get=(root,txt)=>descendants(root).find(x=>x.tag==='button'&&x.textContent===txt);
const click=(root,txt)=>{const b=get(root,txt);assert.ok(b,'missing '+txt);b.click()};
const c=collection({title:'Test',items:parsePairs('Hose|Wąż\nExit|Wyjście\nMask|Maska')});
test('matching tracks incorrect and correct attempts and can restart',()=>{const r=new Element('main');launch(r,c,'matching',()=>{});click(r,'Hose');click(r,'Maska');assert.match(r.textContent,/Not quite/);for(const i of c.items){click(r,i.prompt);click(r,i.answer)}assert.match(r.textContent,/All pairs matched/);assert.match(r.textContent,/1 mistake/);click(r,'Play again');assert.match(r.textContent,/0 mistakes/);});
test('flashcards reveal, record missed and review missed queue',()=>{const r=new Element('main');launch(r,c,'flashcards',()=>{});for(let i=0;i<3;i++){click(r,'Reveal answer');click(r,i===0?'Still learning':'I knew it')}assert.match(r.textContent,/2 known · 1 to review/);click(r,'Review missed cards');click(r,'Reveal answer');click(r,'I knew it');assert.match(r.textContent,/1 known · 0 to review/);});
test('quiz awards correct scores and gives corrective feedback',()=>{const r=new Element('main');launch(r,c,'quiz',()=>{});for(let i=0;i<3;i++){const q=descendants(r).find(x=>x.tag==='h2').textContent;const correct=c.items.find(x=>x.prompt===q);click(r,i===0?c.items.find(x=>x.id!==correct.id).answer:correct.answer);assert.match(r.textContent,i===0?/Not quite/:/Correct!/);click(r,i===2?'View results':'Next question')}assert.match(r.textContent,/2 \/ 3 correct · 67%/);});
test('matching emits exactly one start and completion, with incorrect feedback and retry',()=>{
  const r=new Element('main'),events=[];
  launch(r,c,'matching',()=>{},{onEvent:(type,detail)=>events.push([type,detail])});
  click(r,'Hose');click(r,'Maska');
  for(const i of c.items){click(r,i.prompt);click(r,i.answer)}
  assert.deepEqual(events.map(([t,d])=>[t,d.kind??d.perfect??d.mode]),[['start','matching'],['answer','wrong'],['answer','correct'],['answer','correct'],['answer','correct'],['complete',false]]);
  click(r,'Play again');assert.equal(events.at(-1)[1].retry,true);
});
test('flashcards report self-assessment and review, not incorrect answers',()=>{
  const r=new Element('main'),events=[];launch(r,c,'flashcards',()=>{},{onEvent:(type,detail)=>events.push([type,detail])});
  for(let i=0;i<3;i++){click(r,'Reveal answer');click(r,i===0?'Still learning':'I knew it')}
  assert.equal(events[1][1].kind,'review');assert.deepEqual(events.at(-1),['complete',{perfect:false}]);
  click(r,'Review missed cards');assert.equal(events.at(-1)[0],'reviewStart');
  click(r,'Reveal answer');click(r,'I knew it');assert.deepEqual(events.at(-1),['complete',{perfect:true}]);
});
test('quiz emits feedback only once per answer and reports perfect completion',()=>{
  const r=new Element('main'),events=[];launch(r,c,'quiz',()=>{},{onEvent:(type,detail)=>events.push([type,detail])});
  for(let i=0;i<3;i++){const q=descendants(r).find(x=>x.tag==='h2').textContent;const correct=c.items.find(x=>x.prompt===q);const selected=get(r,correct.answer);assert.ok(selected);selected.click();selected.click();click(r,i===2?'View results':'Next question')}
  assert.equal(events.filter(([t])=>t==='answer').length,3);assert.deepEqual(events.at(-1),['complete',{perfect:true}]);
});

import {parseRows} from '../core/data.js';
import {modesFor} from '../academy/games.js';
test('template eligibility prevents unsupported games',()=>{
 const grammar=collection({title:'Grammar',type:'gapfill',items:parseRows('I ___ ready. | am','gapfill')});
 const choice=collection({title:'Quiz',type:'choice',items:parseRows('Ready? | Yes | No','choice')});
 assert.deepEqual(modesFor(grammar).map(m=>m[0]),['flashcards','cloze']);
 assert.deepEqual(modesFor(choice).map(m=>m[0]),['quiz']);
 assert.throws(()=>launch(new Element('main'),grammar,'matching',()=>{}));
});
test('written task accepts alternatives, prevents blank submission, reports missed attempts and emits finish',()=>{
 const gr=collection({title:'Contractions',type:'gapfill',items:parseRows("She ___ called. | has not | hasn't\nThey ___ ready. | are",'gapfill')});
 const r=new Element('main'),events=[];
 launch(r,gr,'cloze',()=>{},{onEvent:(type,detail)=>events.push([type,detail])});
 const find=tag=>descendants(r).find(x=>x.tag===tag);
 for(let i=0;i<2;i++){
   const q=find('h2').textContent,item=gr.items.find(x=>x.prompt===q),input=find('input'),form=find('form');
   input.value='';form.events.submit({preventDefault(){}});assert.match(r.textContent,/Enter an answer first/);
   input.value=i===0?'incorrect':(item.alternatives[0]??item.answer);form.events.submit({preventDefault(){}});form.events.submit({preventDefault(){}});
   click(r,i===0?'Next question':'View results');
 }
 assert.match(r.textContent,/1 \/ 2 correct · 50%/);assert.match(r.textContent,/Review your mistakes/);assert.match(r.textContent,/Your answer: incorrect/);
 assert.equal(events.filter(([t])=>t==='answer').length,2);assert.deepEqual(events.at(-1),['complete',{perfect:false}]);
});
test('explicit choice gameplay uses only authored distractors',()=>{
 const q=collection({title:'Quiz',type:'choice',items:parseRows('A question | Correct | Wrong','choice')});
 const r=new Element('main');launch(r,q,'quiz',()=>{});assert.ok(get(r,'Wrong'));assert.ok(get(r,'Correct'));click(r,'Correct');click(r,'View results');assert.match(r.textContent,/1 \/ 1 correct/);
});
