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
