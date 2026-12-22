import test from 'node:test';
import assert from 'node:assert/strict';
import {createVoice,britishVoices} from '../wyrm/voice.js';
const uk={name:'British',lang:'en-GB',voiceURI:'gb',localService:true},us={name:'American',lang:'en-US',voiceURI:'us',localService:true},pl={name:'Polish',lang:'pl-PL',voiceURI:'pl'};
class Utterance {constructor(text){this.text=text;}}
function mock(){const spoken=[];let cancels=0;const synth={getVoices:()=>[pl,us,uk],speak:u=>spoken.push(u),cancel:()=>{cancels++}};return {synth,spoken,get cancels(){return cancels}};}
test('British voices first and non-English voices filtered',()=>assert.deepEqual(britishVoices([pl,us,uk]),[uk,us]));
test('speech is opt-in and prefers British English with measured delivery',()=>{const m=mock(),v=createVoice({synth:m.synth,Utterance});assert.equal(v.speak('Hello'),false);assert.equal(m.spoken.length,0);v.setEnabled(true);assert.equal(v.speak('Good evening.'),true);assert.equal(m.spoken[0].voice,uk);assert.equal(m.spoken[0].lang,'en-GB');assert.equal(m.spoken[0].rate,.88);});
test('selected voice is respected and new lines cancel existing audio',()=>{const m=mock(),v=createVoice({synth:m.synth,Utterance,preferred:'us'});v.setEnabled(true);v.speak('First');assert.equal(m.spoken[0].voice,us);v.speak('Second');assert.equal(m.cancels,1);v.setEnabled(false);assert.equal(m.cancels,2);assert.equal(v.speak('Third'),false);});
test('missing browser voices gracefully falls back to en-GB',()=>{const m=mock();m.synth.getVoices=()=>[];const v=createVoice({synth:m.synth,Utterance});v.setEnabled(true);v.speak('Test');assert.equal(m.spoken[0].lang,'en-GB');});
test('unsupported device retains silent operation and errors are reported',()=>{const v=createVoice({synth:null,Utterance:null});assert.equal(v.supported,false);assert.equal(v.setEnabled(true),false);assert.equal(v.speak('Test'),false);const m=mock();let error;const w=createVoice({synth:m.synth,Utterance,onError:e=>error=e});w.setEnabled(true);w.speak('Test');m.spoken[0].onerror({error:'not-allowed'});assert.equal(error,'not-allowed');});
