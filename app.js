import {collection,sample,grammarSample,choiceSample,summary} from './core/data.js?v=0.3.0';
import {readArchive,saveArchive} from './core/storage.js?v=0.3.0';
import {el,button,heading} from './core/dom.js?v=0.3.0';
import {editor} from './forge/editor.js?v=0.3.0';
import {archive,detail} from './archive/view.js?v=0.3.0';
import {launch} from './academy/games.js?v=0.3.0';
import {createCompanion} from './wyrm/companion.js?v=0.3.0';
const wyrm=createCompanion();
const root=document.querySelector('main'),globalStatus=document.querySelector('#global-status');
let rows=[],storageBlocked=false;
try{rows=readArchive()}catch(e){storageBlocked=true;globalStatus.textContent='Archiwum jest niedostępne: '+e.message+'. Dane nie zostały nadpisane. Przywróć pamięć przeglądarki lub użyj innej przeglądarki.';}
function persist(next){
  if(next.length>500)throw Error('Limit archiwum: 500 zestawów.');
  if(storageBlocked)throw Error('Pamięć jest niedostępna. Zmiany nie zostały zapisane.');
  saveArchive(next);rows=next;
}
function safe(fn){try{fn()}catch(e){globalStatus.textContent=e.message;}}
function nav(name,context=name){if(context!=='game')wyrm.visit(context);document.querySelectorAll('[data-nav]').forEach(x=>{if(x.dataset.nav===name)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current');});}
function home(){
  nav('home');root.replaceChildren(
    el('section',{class:'hero'},
      el('div',{class:'hero-copy'},
        el('span',{class:'eyebrow',lang:'en'},'THE EDUCATIONAL FORGE'),
        el('h1',{},'Rozpal wiedzę.',el('span',{},'Graj po angielsku.')),
        el('p',{},'Twórz własne zestawy słownictwa, gramatyki i pytań, a następnie zamieniaj je w interaktywne gry. Jeden zestaw, wiele sposobów na naukę.'),
        el('div',{class:'actions'},button('Stwórz zestaw',()=>edit(),'primary'),button('Otwórz archiwum',showArchive))),
      el('div',{class:'art wyrm-figure'},el('img',{src:'assets/dragon.webp',alt:'Różowo-czarny smok w okularach, z książką, herbatą i kością do gry'}))),
    el('div',{class:'section-head home-section'},el('h2',{},'Wybierz grę'),el('p',{},'Wypróbuj gry na przykładowych zestawach.')),
    el('div',{class:'template-grid home-games'},[
      ['Matching','Połącz angielskie słowa z tłumaczeniami.','⟷','matching'],
      ['Flashcards','Przypominaj sobie słowa i powtarzaj trudniejsze fiszki.','▤','flashcards'],
      ['Multiple choice','Sprawdź wiedzę w quizie z własnymi odpowiedziami.','✓','quiz',choiceSample],
      ['Type the answer','Wpisz tłumaczenie i sprawdź pisownię.','Aa','typing'],
      ['Gap fill','Uzupełnij zdania i ćwicz gramatykę.','___','cloze',grammarSample]
    ].map(([name,desc,mark,mode,example=sample])=>el('article',{class:'panel game-preview'},el('span',{class:'game-mark','aria-hidden':'true'},mark),el('h2',{lang:'en'},name),el('p',{},desc),button('Wypróbuj grę',()=>play(example(),mode,home),'quiet')))));
  wyrm.mount(root.querySelector('.hero-copy'),{home:true});
}
function edit(c){nav('forge');editor(root,c,newC=>{const next=rows.some(x=>x.id===newC.id)?rows.map(x=>x.id===newC.id?newC:x):[newC,...rows];persist(next);open(newC);wyrm.event('saved')},showArchive);wyrm.mount(root,{before:root.querySelector('.editor')});}
function showArchive(){
  nav('archive');archive(root,rows,{create:()=>edit(),open,edit,duplicate:c=>safe(()=>{const copy=collection({...c,title:c.title.slice(0,92)+' (kopia)'},true);persist([copy,...rows]);showArchive();wyrm.event('duplicated')}),remove:c=>{if(confirm('Usunąć „'+c.title+'” z tej przeglądarki?'))safe(()=>{persist(rows.filter(x=>x.id!==c.id));showArchive();wyrm.event('deleted')})},import:incoming=>{if(rows.length+incoming.length>500)throw Error('Limit archiwum: 500 zestawów.');persist([...incoming,...rows]);showArchive();wyrm.event('imported');globalStatus.textContent='Zaimportowano zestawy: '+incoming.length+'.'},sample:()=>safe(()=>{persist([sample(),...rows]);showArchive();wyrm.event('saved')})});
  wyrm.mount(root,{before:root.children[1]});
}
function open(c){nav('academy','collection');detail(root,c,{back:showArchive,edit:()=>edit(c),play:mode=>play(c,mode,()=>open(c))});wyrm.mount(root,{before:root.children[2]});}
function play(c,mode,back){nav('academy','game');launch(root,c,mode,back,{onEvent:wyrm.event,mount:(target,game)=>wyrm.mount(target,{before:game})});}
function academy(){nav('academy');root.replaceChildren(heading('The Academy','Wybierz zestaw, aby rozpocząć grę.'),el('div',{class:'collection-grid'},rows.map(c=>el('article',{class:'panel'},el('span',{class:'eyebrow'},summary(c)),el('h2',{},c.title),button('Wybierz grę',()=>open(c),'primary')))),el('div',{class:'actions'},button('Przykład słownictwa',()=>open(sample()),'secondary'),button('Przykład gramatyki',()=>open(grammarSample()),'secondary'),button('Przykład quizu',()=>open(choiceSample()),'secondary')),button('Stwórz zestaw',()=>edit(),'primary'));wyrm.mount(root,{before:root.children[1]});}
const routes={home,forge:()=>edit(),archive:showArchive,academy};
document.querySelectorAll('[data-nav]').forEach(b=>b.addEventListener('click',()=>routes[b.dataset.nav]()));
home();
