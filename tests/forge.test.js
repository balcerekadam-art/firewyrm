import test from 'node:test';
import assert from 'node:assert/strict';
import {editor} from '../forge/editor.js';
import {archive} from '../archive/view.js';
import {collection,parseRows} from '../core/data.js';
class Element{
  constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.events={};this.value='';this.hidden=false;}
  setAttribute(k,v){this.attrs[k]=v;if(k==='hidden')this.hidden=true;if(k==='value')this.value=v;}
  addEventListener(k,v){this.events[k]=v;}
  append(...args){this.children.push(...args);}
  replaceChildren(...args){this.children=args;}
  focus(){}
  set textContent(s){this.children=[s];}
  get textContent(){return this.children.map(c=>typeof c==='string'?c:c.textContent).join(' ');}
}
globalThis.document={createElement:tag=>new Element(tag)};
globalThis.confirm=()=>true;
const descendants=e=>e.children.filter(c=>c instanceof Element).flatMap(c=>[c,...descendants(c)]);
const id=(e,x)=>descendants(e).find(c=>c.attrs.id===x);
const button=(e,x)=>descendants(e).find(c=>c.tag==='button'&&c.textContent===x);
const tag=(e,x)=>descendants(e).find(c=>c.tag===x);
test('Forge authors grammar with group, validates preview and saves aliases',()=>{
 const root=new Element('main');let saved;
 editor(root,undefined,c=>saved=c,()=>{});
 const type=id(root,'collection-type');type.value='gapfill';type.events.change();
 id(root,'title').value='Grammar';id(root,'group').value='SPBW3';
 id(root,'pairs').value="She ___ finished. | has not | hasn't";
 button(root,'Sprawdź zestaw').events.click();assert.match(root.textContent,/Zestaw jest poprawny/);
 tag(root,'form').events.submit({preventDefault(){}});
 assert.equal(saved.type,'gapfill');assert.equal(saved.group,'SPBW3');assert.equal(saved.targetLanguage,'English');assert.deepEqual(saved.items[0].alternatives,["hasn't"]);
});
test('editing authored quiz preserves type, group and distractors',()=>{
 const orig=collection({type:'choice',title:'Quiz',group:'IB1',items:parseRows('Question? | Right | Wrong','choice')});
 const root=new Element('main');let saved;editor(root,orig,c=>saved=c,()=>{});
 assert.equal(id(root,'collection-type').value,'choice');assert.equal(id(root,'group').value,'IB1');assert.equal(id(root,'pairs').value,'Question?\tRight\tWrong');
 tag(root,'form').events.submit({preventDefault(){}});
 assert.equal(saved.id,orig.id);assert.deepEqual(saved.items[0].distractors,['Wrong']);
});
test('Archive search and type filter operate on title and group',()=>{
 const sets=[collection({type:'choice',title:'Quiz',group:'IB1',items:parseRows('Question?|Right|Wrong','choice')}),collection({type:'gapfill',title:'Grammar',group:'SPBW3',items:parseRows('I ___ ready.|am','gapfill')})];
 const root=new Element('main');archive(root,sets,{create(){},open(){},edit(){},duplicate(){},remove(){},import(){},sample(){}});
 const search=descendants(root).find(e=>e.attrs['aria-label']==='Szukaj zestawu'),kind=descendants(root).find(e=>e.attrs['aria-label']==='Filtr rodzaju zestawu');
 const cards=()=>descendants(root).filter(e=>e.className==='panel collection');
 assert.equal(cards().length,2);search.value='spbw3';search.events.input();assert.equal(cards().length,1);assert.match(cards()[0].textContent,/Grammar/);
 kind.value='choice';kind.events.change();assert.equal(cards().length,0);search.value='';search.events.input();assert.equal(cards().length,1);assert.match(cards()[0].textContent,/Quiz/);
});
