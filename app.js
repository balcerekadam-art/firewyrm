import {collection,sample} from './core/data.js';
import {readArchive,saveArchive} from './core/storage.js';
import {el,button,heading} from './core/dom.js';
import {editor} from './forge/editor.js';
import {archive,detail} from './archive/view.js';
import {launch} from './academy/games.js';
const root=document.querySelector('main'),globalStatus=document.querySelector('#global-status');
let rows=[],storageBlocked=false;
try{rows=readArchive()}catch(e){storageBlocked=true;globalStatus.textContent='Archive unavailable: '+e.message+'. Existing storage will not be overwritten. Restore browser storage or use another browser.';}
function persist(next){
  if(next.length>500)throw Error('Archive limit is 500 collections.');
  if(storageBlocked)throw Error('Storage unavailable; changes have not been saved.');
  saveArchive(next);rows=next;
}
function safe(fn){try{fn()}catch(e){globalStatus.textContent=e.message;}}
function nav(name){document.querySelectorAll('[data-nav]').forEach(x=>{if(x.dataset.nav===name)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current');});}
function home(){
  nav('home');root.replaceChildren(el('section',{class:'hero'},el('div',{class:'hero-copy'},el('span',{class:'eyebrow'},'THE EDUCATIONAL FORGE'),el('h1',{},'Forge knowledge. Play to learn.'),el('p',{},'Create vocabulary collections and turn them into interactive English activities. One collection, many ways to practise.'),el('div',{class:'actions'},button('Create a collection',()=>edit(),'primary'),button('Open the archive',showArchive)),el('p',{class:'muted'},'“What shall we forge today?”')),el('div',{class:'art'},el('img',{src:'assets/dragon.jpeg',alt:'Scholarly pink and black dragon reading a book with tea and a twenty-sided die'}))),el('div',{class:'template-grid'},[['Matching','Connect terms and translations.'],['Flashcards','Recall, reveal and review.'],['Multiple choice','Test your knowledge with feedback.']].map(([name,desc])=>el('article',{class:'panel'},el('h2',{},name),el('p',{},desc),button('Try with example',()=>{const c=sample();play(c,name==='Matching'?'matching':name==='Flashcards'?'flashcards':'quiz',home)},'quiet')))));
}
function edit(c){nav('forge');editor(root,c,newC=>{const next=rows.some(x=>x.id===newC.id)?rows.map(x=>x.id===newC.id?newC:x):[newC,...rows];persist(next);open(newC)},showArchive);}
function showArchive(){
  nav('archive');archive(root,rows,{create:()=>edit(),open,edit,duplicate:c=>safe(()=>{const copy=collection({...c,title:c.title.slice(0,93)+' (copy)'},true);persist([copy,...rows]);showArchive()}),remove:c=>{if(confirm('Delete “'+c.title+'” from this browser?'))safe(()=>{persist(rows.filter(x=>x.id!==c.id));showArchive()})},import:incoming=>{if(rows.length+incoming.length>500)throw Error('Archive limit is 500 collections.');persist([...incoming,...rows]);showArchive();globalStatus.textContent='Imported '+incoming.length+' collection(s).'},sample:()=>safe(()=>{persist([sample(),...rows]);showArchive()})});
}
function open(c){nav('academy');detail(root,c,{back:showArchive,edit:()=>edit(c),play:mode=>play(c,mode,()=>open(c))});}
function play(c,mode,back){nav('academy');launch(root,c,mode,back);}
function academy(){nav('academy');root.replaceChildren(heading('The Academy','Choose a collection to launch an activity.'),el('div',{class:'collection-grid'},rows.map(c=>el('article',{class:'panel'},el('h2',{},c.title),button('Choose activity',()=>open(c),'primary')))),button('Try example',()=>open(sample()),'secondary'),button('Create collection',()=>edit(),'primary'));}
const routes={home,forge:()=>edit(),archive:showArchive,academy};
document.querySelectorAll('[data-nav]').forEach(b=>b.addEventListener('click',()=>routes[b.dataset.nav]()));
home();
