import test from 'node:test';
import assert from 'node:assert/strict';
import {createDialogueEngine,DIALOGUE,WYRM_NAME} from '../wyrm/dialogue.js';

test('canon name and substantial original dialogue catalogue',()=>{
  assert.equal(WYRM_NAME,'Sir Alistair Edmund Wyrmington');
  const all=Object.values(DIALOGUE).flat();
  assert.ok(all.length>=90);
  assert.equal(new Set(all).size,all.length);
});
test('shuffle bags visit every remark without repeating across reshuffle',()=>{
  const e=createDialogueEngine({rng:()=>0});
  const first=DIALOGUE.chat.map(()=>e.speak('chat').text);
  assert.equal(new Set(first).size,DIALOGUE.chat.length);
  assert.notEqual(e.speak('chat').text,first.at(-1));
});
test('standard has cooldown, streak milestones, difficulty and recovery',()=>{
  let t=0;const e=createDialogueEngine({now:()=>t,rng:()=>0});
  assert.equal(e.start('quiz').event,'quiz');
  assert.equal(e.answer('correct').event,'correct');
  assert.equal(e.answer('correct'),null);
  assert.equal(e.answer('correct').event,'streak');
  t+=3000;
  assert.equal(e.answer('wrong').event,'wrong');
  assert.equal(e.answer('wrong'),null);
  assert.equal(e.answer('wrong').event,'difficulty');
  assert.equal(e.answer('correct').event,'recovery');
  assert.equal(e.complete(true).event,'perfect');
  assert.equal(e.answer('correct'),null);
});
test('quiet mode suppresses answer interruptions but acknowledges finish',()=>{
  const e=createDialogueEngine({mode:'quiet'});
  assert.equal(e.start('matching').event,'matching');
  for(let i=0;i<5;i++)assert.equal(e.answer('correct'),null);
  assert.equal(e.complete(false).event,'finish');
});
test('off mode clears current remark and suppresses all automated and manual speech',()=>{
  const e=createDialogueEngine();
  e.speak('welcome');assert.ok(e.current);
  e.setMode('off');assert.equal(e.current,null);assert.equal(e.start('quiz'),null);
  assert.equal(e.answer('wrong'),null);assert.equal(e.complete(true),null);assert.equal(e.speak('chat'),null);
  assert.equal(e.setMode('invalid'),'standard');assert.ok(e.speak('chat'));
});
test('chatty mode offers more feedback but debounces rapid answers',()=>{
  let t=0;const e=createDialogueEngine({mode:'chatty',now:()=>t});
  e.start('quiz');assert.equal(e.answer('correct').event,'correct');
  assert.equal(e.answer('wrong'),null);t=700;assert.equal(e.answer('correct').event,'correct');
});
test('leaving unfinished activity generates one retreat; retries reset game state',()=>{
  const e=createDialogueEngine();e.start('flashcards');
  assert.equal(e.visit('home').event,'abandon');
  assert.equal(e.visit('archive').event,'archive');
  assert.equal(e.start('quiz',true).event,'retry');assert.equal(e.answer('correct').event,'correct');
  assert.equal(e.complete(false).event,'finish');assert.equal(e.visit('academy').event,'academy');
});
