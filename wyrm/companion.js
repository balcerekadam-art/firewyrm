import {el,button} from '../core/dom.js';
import {createDialogueEngine,WYRM_NAME} from './dialogue.js';

const PREF='firewyrm.wyrm.frequency.v1', VISITED='firewyrm.wyrm.visited.v1';
export function createCompanion(){
  const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
  const write=(k,v)=>{try{localStorage.setItem(k,v)}catch{/* session-only fallback */}};
  const seen=read(VISITED)==='yes';
  const engine=createDialogueEngine({mode:read(PREF)||'standard'});
  let panel,quote,chat,figure,select,idleTimer,lastActivity=Date.now(),idleSpoken=false,homeVisited=false,context='home',reactionTimer;
  const present=()=>panel?.isConnected;
  function paint(message=engine.current){
    if(!present())return;
    panel.dataset.mode=engine.mode;
    chat.disabled=engine.mode==='off';
    if(engine.mode==='off'){quote.textContent='Komentarze wyłączone.';quote.lang='pl';}
    else if(message){quote.textContent='“'+message.text+'”';quote.lang='en';}
    else {quote.textContent='';quote.lang='en';}
    const visuals=[figure,document.querySelector('.hero .wyrm-figure')].filter(Boolean);
    clearTimeout(reactionTimer);
    for(const node of visuals){
      node.dataset.mood=engine.mode==='off'?'calm':message?.mood??'calm';
      node.classList.remove('wyrm-react');
      if(message&&engine.mode!=='off'){void node.offsetWidth;node.classList.add('wyrm-react');}
    }
    reactionTimer=setTimeout(()=>visuals.forEach(node=>node.classList.remove('wyrm-react')),1600);
  }
  function show(message){if(message)paint(message);return message;}
  function activity(){lastActivity=Date.now();idleSpoken=false;}
  function schedule(){
    clearInterval(idleTimer);
    idleTimer=setInterval(()=>{
      if(!present()||document.hidden||engine.mode==='quiet'||engine.mode==='off'||context==='forge'||idleSpoken)return;
      if(Date.now()-lastActivity>=(engine.mode==='chatty'?35000:65000)){idleSpoken=true;show(engine.speak('idle'));}
    },5000);
  }
  document.addEventListener('pointerdown',activity,{passive:true});
  document.addEventListener('keydown',activity);
  document.addEventListener('visibilitychange',activity);
  write(VISITED,'yes');
  function mount(target,{home=false,before=null}={}){
    figure=home?null:el('div',{class:'wyrm-figure wyrm-mini','aria-hidden':'true'},el('img',{src:'assets/dragon.webp',alt:''}));
    quote=el('p',{class:'wyrm-speech',lang:'en','aria-live':'polite','aria-atomic':'true'});
    chat=button('Zaczep smoka',()=>{activity();show(engine.speak('chat'))},'quiet wyrm-chat');
    select=el('select',{'aria-label':'Częstotliwość komentarzy smoka'},
      ...[['quiet','Rzadko'],['standard','Standardowo'],['chatty','Rozmownie'],['off','Wyłączone']].map(([value,label])=>el('option',{value},label)));
    select.value=engine.mode;
    select.addEventListener('change',()=>{engine.setMode(select.value);write(PREF,engine.mode);activity();if(engine.mode!=='off'&&!engine.current)engine.speak('chat');paint();});
    panel=el('aside',{class:'wyrm-companion'+(home?' wyrm-home':''),'aria-label':'Komentarze Sir Alistaira'},figure,
      el('div',{class:'wyrm-content'},el('div',{class:'wyrm-name',lang:'en'},WYRM_NAME),quote,
        el('div',{class:'wyrm-controls'},chat,el('label',{class:'wyrm-frequency'},'Komentarze',select))));
    if(before)target.insertBefore(panel,before);else target.append(panel);
    paint();schedule();
  }
  function visit(page){
    context=page;activity();
    const event=page==='home'?(!homeVisited&&!seen?'welcome':'returning'):page;
    if(page==='home')homeVisited=true;
    engine.visit(event);
  }
  function event(type,detail={}){
    if(type==='start'){context='game';activity();show(engine.start(detail.mode,detail.retry));}
    else if(type==='answer'){activity();show(engine.answer(detail.kind));}
    else if(type==='complete'){activity();show(engine.complete(detail.perfect));}
    else if(type==='reviewStart'){activity();show(engine.start('flashcards',true));}
    else {activity();show(engine.speak(type));}
  }
  return {mount,visit,event};
}
