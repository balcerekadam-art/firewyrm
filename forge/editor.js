import {collection,parsePairs} from '../core/data.js';
import {el,button,heading} from '../core/dom.js';
export function editor(root,existing,save,back){
  const title=el('input',{id:'title',required:'',maxlength:'100',placeholder:'np. Fire safety · Lesson 01'});
  const source=el('input',{id:'source',required:'',maxlength:'40'}),target=el('input',{id:'target',required:'',maxlength:'40'});
  const pairs=el('textarea',{id:'pairs',rows:'10',required:'',placeholder:'Fire hose | Wąż pożarniczy\nFire extinguisher | Gaśnica',spellcheck:'false'});
  title.value=existing?.title??'';source.value=existing?.sourceLanguage??'English';target.value=existing?.targetLanguage??'Polish';
  pairs.value=existing?.items.map(i=>i.prompt+'\t'+i.answer).join('\n')??'';
  const notice=el('p',{class:'status',role:'status'},'');
  const label=(caption,id,control)=>el('label',{for:id},caption,control);
  const form=el('form',{class:'panel editor'},label('Nazwa zestawu','title',title),el('div',{class:'two'},label('Język pytania','source',source),label('Język odpowiedzi','target',target)),label('Pary słownictwa','pairs',pairs),el('p',{class:'muted'},'Jedna para w wierszu: tabulator, | lub średnik. Możesz wkleić dwie kolumny z arkusza kalkulacyjnego. Wprowadź 2–200 niepowtarzających się par.'),notice,el('div',{class:'actions'},el('button',{type:'submit',class:'primary'},'Zapisz zestaw'),button('Anuluj',back)));
  form.addEventListener('submit',e=>{e.preventDefault();try{const c=collection({id:existing?.id,title:title.value,sourceLanguage:source.value,targetLanguage:target.value,updatedAt:new Date().toISOString(),items:parsePairs(pairs.value)});save(c);}catch(err){notice.textContent=err.message;}});
  root.replaceChildren(heading(existing?'Edytuj zestaw':'The Forge','Wprowadź materiał raz i wykorzystaj go w różnych grach.'),form);title.focus();
}
