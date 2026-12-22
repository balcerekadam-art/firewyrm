import {collection,parsePairs} from '../core/data.js';
import {el,button,heading} from '../core/dom.js';
export function editor(root,existing,save,back){
  const title=el('input',{id:'title',required:'',maxlength:'100',placeholder:'e.g. Fire safety · Lesson 01'});
  const source=el('input',{id:'source',required:'',maxlength:'40'}),target=el('input',{id:'target',required:'',maxlength:'40'});
  const pairs=el('textarea',{id:'pairs',rows:'10',required:'',placeholder:'Fire hose | Wąż pożarniczy\nFire extinguisher | Gaśnica',spellcheck:'false'});
  title.value=existing?.title??'';source.value=existing?.sourceLanguage??'English';target.value=existing?.targetLanguage??'Polish';
  pairs.value=existing?.items.map(i=>i.prompt+'\t'+i.answer).join('\n')??'';
  const notice=el('p',{class:'status',role:'status'},'');
  const label=(caption,id,control)=>el('label',{for:id},caption,control);
  const form=el('form',{class:'panel editor'},label('Collection title','title',title),el('div',{class:'two'},label('Prompt label','source',source),label('Answer label','target',target)),label('Vocabulary pairs','pairs',pairs),el('p',{class:'muted'},'One pair per line: tab, | or semicolon. Paste directly from two spreadsheet columns. Use 2–200 unique pairs.'),notice,el('div',{class:'actions'},el('button',{type:'submit',class:'primary'},'Save collection'),button('Cancel',back)));
  form.addEventListener('submit',e=>{e.preventDefault();try{const c=collection({id:existing?.id,title:title.value,sourceLanguage:source.value,targetLanguage:target.value,updatedAt:new Date().toISOString(),items:parsePairs(pairs.value)});save(c);}catch(err){notice.textContent=err.message;}});
  root.replaceChildren(heading(existing?'Edit collection':'The Forge','Enter your content once. Reuse it across activities.'),form);title.focus();
}
