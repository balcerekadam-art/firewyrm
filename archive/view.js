import {el,button,heading,download} from '../core/dom.js?v=0.3.0';
import {pack,unpack,TYPES,summary,normaliseAnswer,acceptedAnswers} from '../core/data.js?v=0.3.0';
import {modesFor} from '../academy/games.js?v=0.3.0';
export function archive(root,rows,actions){
  const file=el('input',{type:'file',accept:'.json,application/json',id:'import-file',class:'visually-hidden'});
  const note=el('p',{role:'status',class:'status'},'');
  file.addEventListener('change',async()=>{try{const f=file.files[0];if(!f)return;if(f.size>10000000)throw Error('Plik przekracza 10 MB.');actions.import(unpack(await f.text()));}catch(e){note.textContent='Nie udało się zaimportować: '+e.message;}finally{file.value='';}});
  const search=el('input',{type:'search',placeholder:'Nazwa zestawu lub grupa','aria-label':'Szukaj zestawu'});
  const kind=el('select',{'aria-label':'Filtr rodzaju zestawu'},el('option',{value:''},'Wszystkie rodzaje'),...Object.entries(TYPES).map(([v,n])=>el('option',{value:v},n)));
  const filters=el('div',{class:'archive-filters'},search,kind);
  const grid=el('div',{class:'collection-grid'}),results=el('p',{class:'muted archive-count',role:'status'},'');
  root.replaceChildren(heading('The Archive','Twoje zestawy zapisane w tej przeglądarce.'),el('div',{class:'actions'},button('Nowy zestaw',actions.create,'primary'),button('Eksportuj wszystko',()=>download(pack(rows),'firewyrm-backup.json'),'secondary',!rows.length),button('Importuj JSON',()=>file.click()),file),note);
  if(!rows.length)root.append(el('div',{class:'panel empty'},el('h2',{},'Archiwum jest puste'),el('p',{},'Stwórz zestaw lub wypróbuj przykład.'),button('Dodaj przykładowy zestaw',actions.sample,'primary')));
  else root.append(filters,results,grid);
  function render(){
    const q=normaliseAnswer(search.value??''),items=rows.filter(c=>(!kind.value||c.type===kind.value)&&(!q||normaliseAnswer(c.title+' '+c.group).includes(q)));
    results.textContent='Zestawy: '+items.length+' / '+rows.length;
    grid.replaceChildren(...items.map(c=>el('article',{class:'panel collection'},el('span',{class:'eyebrow'},summary(c)),el('h2',{},c.title),el('p',{class:'muted'},c.sourceLanguage+' → '+c.targetLanguage),el('div',{class:'actions'},button('Otwórz',()=>actions.open(c),'primary'),button('Edytuj',()=>actions.edit(c)),button('Powiel',()=>actions.duplicate(c)),button('Eksportuj',()=>download(pack([c]),'firewyrm-collection.json')),button('Usuń',()=>actions.remove(c),'danger')))));
    if(!items.length&&rows.length)grid.append(el('p',{class:'muted'},'Nie znaleziono pasujących zestawów.'));
  }
  search.addEventListener('input',render);kind.addEventListener('change',render);render();
}
export function detail(root,c,actions){
  root.replaceChildren(button('← Archiwum',actions.back,'quiet'),heading(c.title,summary(c)+' · '+c.sourceLanguage+' → '+c.targetLanguage),
    el('div',{class:'template-grid'},modesFor(c).map(([id,name,desc])=>el('article',{class:'panel'},el('h2',{lang:'en'},name),el('p',{},desc),button('Zagraj: '+name,()=>actions.play(id),'primary')))),
    el('div',{class:'actions'},button('Edytuj zestaw',actions.edit),button('Eksportuj JSON',()=>download(pack([c]),'firewyrm-collection.json'))),
    el('section',{class:'panel'},el('h2',{},c.type==='vocabulary'?'Słownictwo':'Pytania i odpowiedzi'),el('div',{class:'pair-list'},c.items.map(i=>el('div',{class:'pair'},el('span',{},i.prompt),el('div',{},el('span',{},acceptedAnswers(i).join(' / ')),i.distractors.length?el('p',{class:'muted'},'Dystraktory: '+i.distractors.join(' · ')):null))))));
}
