import {collection,parseRows,serialiseRows,TYPES,sample,grammarSample,choiceSample} from '../core/data.js?v=0.3.0';
import {el,button,heading} from '../core/dom.js?v=0.3.0';

const HELP={
  vocabulary:{title:'Pary słownictwa',syntax:'Słowo | tłumaczenie | (opcjonalny wariant)',example:sample,desc:'Jedna para w wierszu. Do pięciu dodatkowych akceptowanych odpowiedzi.'},
  gapfill:{title:'Zdania z lukami',syntax:'Zdanie z jedną luką ___ | odpowiedź | (opcjonalny wariant)',example:grammarSample,desc:'Użyj dokładnie jednej luki ___ w każdym zdaniu. Możesz dopisać wskazówkę w nawiasie. Odpowiedzi mogą się powtarzać.'},
  choice:{title:'Pytania i odpowiedzi',syntax:'Pytanie | poprawna odpowiedź | błędna odpowiedź | kolejna błędna',example:choiceSample,desc:'Podaj jedną poprawną odpowiedź oraz od jednego do trzech własnych dystraktorów. Kolejność odpowiedzi w grze jest losowa.'}
};
export function editor(root,existing,save,back){
  const title=el('input',{id:'title',required:'',maxlength:'100',placeholder:'np. Fire safety · Lesson 01'});
  const group=el('input',{id:'group',maxlength:'60',placeholder:'np. SPBW3'});
  const type=el('select',{id:'collection-type'},...Object.entries(TYPES).map(([v,n])=>el('option',{value:v},n)));
  const source=el('input',{id:'source',required:'',maxlength:'40'}),target=el('input',{id:'target',required:'',maxlength:'40'});
  const pairs=el('textarea',{id:'pairs',rows:'10',required:'',spellcheck:'false'});
  title.value=existing?.title??'';group.value=existing?.group??'';type.value=existing?.type??'vocabulary';
  source.value=existing?.sourceLanguage??'English';target.value=existing?.targetLanguage??(type.value==='vocabulary'?'Polish':'English');
  pairs.value=existing?serialiseRows(existing):'';
  const notice=el('p',{class:'status',role:'status'},''),count=el('p',{class:'muted forge-count'},'');
  const label=(caption,id,control)=>el('label',{for:id},caption,control);
  const caption=el('span',{},''),syntax=el('code',{class:'forge-format'},''),help=el('p',{class:'muted'},'');
  const preview=el('div',{class:'forge-preview',hidden:''});
  const data=()=>collection({id:existing?.id,type:type.value,title:title.value,group:group.value,sourceLanguage:source.value,targetLanguage:target.value,updatedAt:new Date().toISOString(),items:parseRows(pairs.value,type.value)});
  function refresh(){const h=HELP[type.value];caption.textContent=h.title;syntax.textContent=h.syntax;help.textContent=h.desc+' Rozdziel pola znakiem |, tabulatorem lub średnikiem; możesz wkleić kolumny z arkusza.';pairs.placeholder=serialiseRows(h.example());count.textContent=pairs.value.split(/\r?\n/).filter(s=>s.trim()).length+' wierszy · maks. 200';preview.hidden=true;}
  let previousType=type.value;
  type.addEventListener('change',()=>{
    if(pairs.value.trim()&&!confirm('Zmienić rodzaj zestawu? Wpisane wiersze zostaną zachowane, ale może być konieczna zmiana formatu.')){type.value=previousType;return;}
    if(target.value===(previousType==='vocabulary'?'Polish':'English'))target.value=type.value==='vocabulary'?'Polish':'English';
    previousType=type.value;notice.textContent='';refresh();
  });
  pairs.addEventListener('input',()=>{count.textContent=pairs.value.split(/\r?\n/).filter(s=>s.trim()).length+' wierszy · maks. 200';preview.hidden=true;notice.textContent='';});
  function example(){if(pairs.value.trim()&&!confirm('Zastąpić wpisane wiersze przykładem?'))return;const c=HELP[type.value].example();if(!title.value.trim())title.value=c.title;pairs.value=serialiseRows(c);notice.textContent='';refresh();}
  function inspect(){try{const c=data();preview.replaceChildren(el('h3',{},'Podgląd · '+c.items.length+' elementów'),...c.items.slice(0,5).map(i=>el('div',{class:'pair'},el('span',{},i.prompt),el('span',{},[i.answer,...i.alternatives].join(' / ')))));if(c.items.length>5)preview.append(el('p',{class:'muted'},'Pozostałe elementy: '+(c.items.length-5)));preview.hidden=false;notice.textContent='Zestaw jest poprawny.';}catch(err){preview.hidden=true;notice.textContent=err.message;}}
  const form=el('form',{class:'panel editor'},
    label('Rodzaj zestawu','collection-type',type),label('Nazwa zestawu','title',title),label('Grupa / semestr (opcjonalnie)','group',group),
    el('div',{class:'two'},label('Język pytania','source',source),label('Język odpowiedzi','target',target)),
    el('div',{class:'forge-instructions'},syntax,help,button('Wstaw przykład',example,'quiet')),
    el('label',{for:'pairs'},caption,pairs),count,
    notice,preview,el('div',{class:'actions'},el('button',{type:'submit',class:'primary'},'Zapisz zestaw'),button('Sprawdź zestaw',inspect),button('Anuluj',back)));
  form.addEventListener('submit',e=>{e.preventDefault();try{save(data());}catch(err){notice.textContent=err.message;}});
  root.replaceChildren(heading(existing?'Edytuj zestaw':'The Forge','Twórz słownictwo, gramatykę i własne pytania. Ten sam zestaw wykorzystasz w odpowiednich grach.'),form);refresh();title.focus();
}
