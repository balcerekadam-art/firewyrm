import {el,button} from '../core/dom.js?v=0.3.0';
import {createDialogueEngine,WYRM_NAME} from './dialogue.js?v=0.3.0';
import {createVoice,voiceId} from './voice.js?v=0.3.0';

const PREF='firewyrm.wyrm.frequency.v1', VISITED='firewyrm.wyrm.visited.v1', VOICE_PREF='firewyrm.wyrm.voice.v1';
export function createCompanion(){
  const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
  const write=(k,v)=>{try{localStorage.setItem(k,v)}catch{/* session-only fallback */}};
  const seen=read(VISITED)==='yes';
  const engine=createDialogueEngine({mode:read(PREF)||'standard'});
  let voiceButton,voiceSelect,voiceNote,pendingSpeech=null;
  const voice=createVoice({preferred:read(VOICE_PREF)||'',onError:()=>{if(voiceNote?.isConnected)voiceNote.textContent='Nie można odtworzyć głosu. Spróbuj ponownie lub wybierz inny głos.';}});
  let panel,quote,chat,figure,select,idleTimer,lastActivity=Date.now(),idleSpoken=false,homeVisited=false,context='home',reactionTimer;
  const present=()=>panel?.isConnected;
  function paint(message=engine.current){
    if(!present())return;
    panel.dataset.mode=engine.mode;
    chat.disabled=engine.mode==='off';
    if(voiceButton){voiceButton.disabled=!voice.supported||engine.mode==='off';voiceButton.textContent=voice.enabled?'Wyłącz głos':'Włącz głos';voiceButton.setAttribute('aria-pressed',String(voice.enabled));}
    if(voiceSelect)voiceSelect.disabled=engine.mode==='off';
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
  function show(message){if(message){paint(message);if(!document.hidden&&engine.mode!=='off'&&message.event!=='idle')voice.speak(message.text);}return message;}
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
  document.addEventListener('visibilitychange',()=>{activity();if(document.hidden)voice.stop();});
  function updateVoices(){
    if(!voiceSelect?.isConnected)return;
    const list=voice.voices();voiceSelect.replaceChildren(el('option',{value:''},'Automatyczny (preferowany brytyjski)'),...list.map(v=>el('option',{value:voiceId(v)},v.name+' ('+v.lang+')')));
    voiceSelect.value=list.some(v=>voiceId(v)===voice.selected)?voice.selected:'';
  }
  if(voice.supported)globalThis.speechSynthesis.addEventListener?.('voiceschanged',updateVoices);
  write(VISITED,'yes');
  function mount(target,{home=false,before=null}={}){
    figure=home?null:el('div',{class:'wyrm-figure wyrm-mini','aria-hidden':'true'},el('img',{src:'assets/dragon.webp',alt:''}));
    quote=el('p',{class:'wyrm-speech',lang:'en','aria-live':'polite','aria-atomic':'true'});
    chat=button('Zaczep smoka',()=>{activity();show(engine.speak('chat'))},'quiet wyrm-chat');
    select=el('select',{'aria-label':'Częstotliwość komentarzy smoka'},
      ...[['quiet','Rzadko'],['standard','Standardowo'],['chatty','Rozmownie'],['off','Wyłączone']].map(([value,label])=>el('option',{value},label)));
    select.value=engine.mode;
    select.addEventListener('change',()=>{engine.setMode(select.value);write(PREF,engine.mode);activity();if(engine.mode==='off')voice.setEnabled(false);if(engine.mode!=='off'&&!engine.current)engine.speak('chat');paint();});
    voiceNote=el('p',{class:'wyrm-voice-note',role:'status'},voice.supported?'Głos syntetyczny · zależy od urządzenia.':'Głos niedostępny w tej przeglądarce.');
    voiceButton=button(voice.enabled?'Wyłącz głos':'Włącz głos',()=>{
      activity();
      if(voice.enabled){voice.setEnabled(false);}
      else{voiceNote.textContent='Głos syntetyczny · zależy od urządzenia.';voice.setEnabled(true);const line=engine.current||engine.speak('chat');if(line)voice.speak(line.text);}
      paint();
    },'quiet wyrm-voice-toggle',!voice.supported);
    voiceSelect=el('select',{'aria-label':'Wybierz głos Sir Alistaira'});
    voiceSelect.addEventListener('change',()=>{voice.setVoice(voiceSelect.value);write(VOICE_PREF,voiceSelect.value);voiceNote.textContent='Głos syntetyczny · zależy od urządzenia.';if(voice.enabled&&engine.current)voice.speak(engine.current.text);});
    const voiceDetails=voice.supported?el('details',{class:'wyrm-voice-settings'},el('summary',{},'Ustawienia głosu'),el('label',{},'Głos angielski',voiceSelect)):null;
    panel=el('aside',{class:'wyrm-companion'+(home?' wyrm-home':''),'aria-label':'Komentarze Sir Alistaira'},figure,
      el('div',{class:'wyrm-content'},el('div',{class:'wyrm-name',lang:'en'},WYRM_NAME),quote,
        el('div',{class:'wyrm-controls'},chat,voiceButton,el('label',{class:'wyrm-frequency'},'Komentarze',select)),voiceDetails,voiceNote));
    if(before)target.insertBefore(panel,before);else target.append(panel);
    updateVoices();paint();schedule();
    if(pendingSpeech&&!document.hidden)voice.speak(pendingSpeech.text);pendingSpeech=null;
  }
  function visit(page){
    context=page;activity();voice.stop();
    const event=page==='home'?(!homeVisited&&!seen?'welcome':'returning'):page;
    if(page==='home')homeVisited=true;
    pendingSpeech=engine.visit(event);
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
