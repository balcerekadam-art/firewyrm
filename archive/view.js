import {el,button,heading,download} from '../core/dom.js';
import {pack,unpack} from '../core/data.js';
import {modes} from '../academy/games.js';
export function archive(root,rows,actions){
  const file=el('input',{type:'file',accept:'.json,application/json',id:'import-file',class:'visually-hidden'});
  const note=el('p',{role:'status',class:'status'},'');
  file.addEventListener('change',async()=>{try{const f=file.files[0];if(!f)return;if(f.size>10000000)throw Error('Plik przekracza 10 MB.');actions.import(unpack(await f.text()));}catch(e){note.textContent='Nie udało się zaimportować: '+e.message;}finally{file.value='';}});
  root.replaceChildren(heading('The Archive','Twoje zestawy zapisane w tej przeglądarce.'),el('div',{class:'actions'},button('Nowy zestaw',actions.create,'primary'),button('Eksportuj wszystko',()=>download(pack(rows),'firewyrm-backup.json'),'secondary',!rows.length),button('Importuj JSON',()=>file.click()),file),note);
  if(!rows.length)root.append(el('div',{class:'panel empty'},el('h2',{},'Archiwum jest puste'),el('p',{},'Stwórz zestaw lub wypróbuj przykład.'),button('Dodaj przykładowy zestaw',actions.sample,'primary')));
  const grid=el('div',{class:'collection-grid'});
  for(const c of rows)grid.append(el('article',{class:'panel collection'},el('span',{class:'eyebrow'},c.items.length+' par · '+c.sourceLanguage+' → '+c.targetLanguage),el('h2',{},c.title),el('div',{class:'actions'},button('Otwórz',()=>actions.open(c),'primary'),button('Edytuj',()=>actions.edit(c)),button('Powiel',()=>actions.duplicate(c)),button('Eksportuj',()=>download(pack([c]),'firewyrm-collection.json')),button('Usuń',()=>actions.remove(c),'danger'))));
  root.append(grid);
}
export function detail(root,c,actions){
  root.replaceChildren(button('← Archiwum',actions.back,'quiet'),heading(c.title,c.items.length+' par · '+c.sourceLanguage+' → '+c.targetLanguage),el('div',{class:'template-grid'},modes.map(([id,name,desc])=>el('article',{class:'panel'},el('h2',{lang:'en'},name),el('p',{},desc),button('Zagraj: '+name,()=>actions.play(id),'primary')))),el('div',{class:'actions'},button('Edytuj zestaw',actions.edit),button('Eksportuj JSON',()=>download(pack([c]),'firewyrm-collection.json'))),el('section',{class:'panel'},el('h2',{},'Słownictwo'),el('div',{class:'pair-list'},c.items.map(i=>el('div',{class:'pair'},el('span',{},i.prompt),el('span',{},i.answer))))));
}
