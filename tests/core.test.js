import test from 'node:test';
import assert from 'node:assert/strict';
import {parsePairs,collection,pack,unpack,quizQuestions,sample,shuffle} from '../core/data.js';
import {readArchive,saveArchive} from '../core/storage.js';
test('parses three separators, Polish characters and CRLF',()=>assert.deepEqual(parsePairs('Hose\tWąż\r\nExit | Wyjście\nMask; Maska'),[{prompt:'Hose',answer:'Wąż'},{prompt:'Exit',answer:'Wyjście'},{prompt:'Mask',answer:'Maska'}]));
test('rejects malformed, ambiguous and undersized sets',()=>{assert.throws(()=>parsePairs('only one'));assert.throws(()=>collection({title:'T',items:[{prompt:'a',answer:'b'}]}));assert.throws(()=>collection({title:'T',items:parsePairs('a|b\nA|c')}));assert.throws(()=>collection({title:'T',items:parsePairs('a|b\nc|B')}));});
test('pack roundtrip preserves content and fresh import gets new IDs',()=>{const c=sample();const s=JSON.stringify(pack([c]));assert.deepEqual(unpack(s,{fresh:false}),[c]);const [copy]=unpack(s);assert.notEqual(copy.id,c.id);assert.notEqual(copy.items[0].id,c.items[0].id);assert.equal(copy.items[0].answer,c.items[0].answer);assert.throws(()=>unpack('{"version":2}'));});
test('quiz has unique options and exactly one correct answer',()=>{const c=sample();for(const q of quizQuestions(c)){assert.equal(q.options.length,4);assert.equal(new Set(q.options.map(x=>x.id)).size,4);assert.equal(q.options.filter(x=>x.id===q.item.id).length,1)}assert.equal(quizQuestions(collection({title:'Small',items:parsePairs('a|b\nc|d')}))[0].options.length,2);});
test('shuffle retains items without modifying input',()=>{const a=[1,2,3];assert.deepEqual(shuffle(a,()=>0).sort(),a);assert.deepEqual(a,[1,2,3]);});
test('archive persists and validates stored data',()=>{const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};assert.deepEqual(readArchive(storage),[]);const c=sample();saveArchive([c],storage);assert.deepEqual(readArchive(storage),[c]);map.set('firewyrm.collections.v2','bad');assert.throws(()=>readArchive(storage));});

import {parseRows,serialiseRows,isAccepted,grammarSample,choiceSample} from '../core/data.js';
test('typed vocab supports aliases, case, whitespace and curly apostrophes',()=>{
 const c=collection({title:'Vocabulary',group:'SPBW3',items:parseRows("Fire hose | Wąż pożarniczy | wąż\nDon\u2019t | do not | don't",'vocabulary')});
 assert.equal(c.type,'vocabulary');assert.equal(c.group,'SPBW3');
 assert.ok(isAccepted(c.items[0],' WĄŻ  POŻARNICZY '));assert.ok(isAccepted(c.items[1],"DON’T"));
 assert.equal(isAccepted(c.items[1],"dont"),false);assert.equal(isAccepted(c.items[1],' '),false);
 assert.deepEqual(parseRows(serialiseRows(c),'vocabulary'),c.items.map(({prompt,answer,alternatives})=>({prompt,answer,alternatives})));
});
test('grammar supports one item, repeated answers across prompts and explicit alternatives',()=>{
 const c=collection({title:'Grammar',type:'gapfill',items:parseRows("I ___ completed it. | have\nThey ___ arrived. | have\nShe ___ called. | has not | hasn't",'gapfill')});
 assert.equal(c.items.length,3);assert.ok(isAccepted(c.items[2],"hasn’t"));assert.equal(c.targetLanguage,'English');
 assert.equal(collection({type:'gapfill',title:'One',items:parseRows('I ___ ready. | am','gapfill')}).items.length,1);
 assert.throws(()=>collection({type:'gapfill',title:'Bad',items:parseRows('I am ready. | am','gapfill')}));
 assert.throws(()=>collection({type:'gapfill',title:'Bad',items:parseRows('I ___ and ___ ready. | am','gapfill')}));
 assert.throws(()=>collection({type:'vocabulary',title:'Overlap',items:parseRows('A|x|y\nB|y','vocabulary')}));
});
test('authored quiz options stay attached to each question and always have one correct answer',()=>{
 const c=collection({type:'choice',title:'True or false',items:parseRows('Water is wet. | True | False\nFire is cold. | False | True','choice')});
 for(const q of quizQuestions(c)){assert.equal(q.options.length,2);assert.equal(q.options.filter(o=>o.id===q.item.id).length,1);assert.deepEqual(new Set(q.options.map(o=>o.answer)),new Set([q.item.answer,...q.item.distractors]));}
 assert.throws(()=>parseRows('Question|answer','choice'));
 assert.throws(()=>collection({type:'choice',title:'Duplicate',items:parseRows('Question|answer|ANSWER','choice')}));
 assert.deepEqual(unpack(JSON.stringify(pack([grammarSample(),choiceSample()])),{fresh:false}).map(c=>c.type),['gapfill','choice']);
});
test('v1 archives migrate on read and are preserved after v2 save',()=>{
 const old={format:'firewyrm.pack',version:1,collections:[{id:'legacy',title:'Legacy',sourceLanguage:'English',targetLanguage:'Polish',updatedAt:'2026-12-01',items:[{id:'a',prompt:'Hose',answer:'Wąż'},{id:'b',prompt:'Exit',answer:'Wyjście'}]}]};
 const raw=JSON.stringify(old),map=new Map([['firewyrm.collections.v1',raw]]),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 const rows=readArchive(storage);assert.equal(rows[0].id,'legacy');assert.equal(rows[0].type,'vocabulary');assert.equal(rows[0].items[0].id,'a');assert.equal(map.has('firewyrm.collections.v2'),false);
 saveArchive([...rows,grammarSample()],storage);assert.equal(map.get('firewyrm.collections.v1'),raw);assert.equal(readArchive(storage).length,2);
 assert.equal(JSON.parse(map.get('firewyrm.collections.v2')).version,2);
 map.set('firewyrm.collections.v2','bad');assert.throws(()=>readArchive(storage));assert.equal(map.get('firewyrm.collections.v1'),raw);
});
