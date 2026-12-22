import {el,button,heading,download} from '../core/dom.js';
import {pack,unpack} from '../core/data.js';
import {modes} from '../academy/games.js';
export function archive(root,rows,actions){
  const file=el('input',{type:'file',accept:'.json,application/json',id:'import-file',class:'visually-hidden'});
  const note=el('p',{role:'status',class:'status'},'');
  file.addEventListener('change',async()=>{try{const f=file.files[0];if(!f)return;if(f.size>10000000)throw Error('Pack exceeds 10 MB.');actions.import(unpack(await f.text()));}catch(e){note.textContent='Import failed: '+e.message;}finally{file.value='';}});
  root.replaceChildren(heading('The Archive','Your reusable content collections, saved in this browser.'),el('div',{class:'actions'},button('New collection',actions.create,'primary'),button('Export all',()=>download(pack(rows),'firewyrm-backup.json'),'secondary',!rows.length),button('Import JSON',()=>file.click()),file),note);
  if(!rows.length)root.append(el('div',{class:'panel empty'},el('h2',{},'Your archive is empty'),el('p',{},'Create a collection or try the included example.'),button('Add example collection',actions.sample,'primary')));
  const grid=el('div',{class:'collection-grid'});
  for(const c of rows)grid.append(el('article',{class:'panel collection'},el('span',{class:'eyebrow'},c.items.length+' pairs · '+c.sourceLanguage+' → '+c.targetLanguage),el('h2',{},c.title),el('div',{class:'actions'},button('Open',()=>actions.open(c),'primary'),button('Edit',()=>actions.edit(c)),button('Duplicate',()=>actions.duplicate(c)),button('Export',()=>download(pack([c]),'firewyrm-collection.json')),button('Delete',()=>actions.remove(c),'danger'))));
  root.append(grid);
}
export function detail(root,c,actions){
  root.replaceChildren(button('← The Archive',actions.back,'quiet'),heading(c.title,c.items.length+' pairs · '+c.sourceLanguage+' → '+c.targetLanguage),el('div',{class:'template-grid'},modes.map(([id,name,desc])=>el('article',{class:'panel'},el('h2',{},name),el('p',{},desc),button('Play '+name,()=>actions.play(id),'primary')))),el('div',{class:'actions'},button('Edit collection',actions.edit),button('Export JSON',()=>download(pack([c]),'firewyrm-collection.json'))),el('section',{class:'panel'},el('h2',{},'Vocabulary'),el('div',{class:'pair-list'},c.items.map(i=>el('div',{class:'pair'},el('span',{},i.prompt),el('span',{},i.answer))))));
}
