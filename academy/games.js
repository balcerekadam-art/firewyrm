import {el,button,heading} from '../core/dom.js?v=0.3.0';
import {shuffle,quizQuestions,acceptedAnswers,isAccepted} from '../core/data.js?v=0.3.0';
export const modes=[['matching','Matching','Połącz słowo z tłumaczeniem.'],['flashcards','Flashcards','Przypomnij sobie słowa i powtarzaj trudne fiszki.'],['quiz','Multiple choice','Wybierz poprawną odpowiedź.'],['typing','Type the answer','Wpisz odpowiedź. Akceptowane są warianty podane przez nauczyciela.'],['cloze','Gap fill','Uzupełnij lukę w zdaniu.']];
export function modesFor(c){const ids=c.type==='choice'?['quiz']:c.type==='gapfill'?['cloze','flashcards']:['matching','flashcards','quiz','typing'];return modes.filter(m=>ids.includes(m[0]));}
export function launch(root,c,mode,back,opts={},isRetry=false){
  const emit=(type,detail={})=>opts.onEvent?.(type,detail);
  const name=modesFor(c).find(m=>m[0]===mode)?.[1];
  if(!name)throw Error('Tryb niedostępny dla tego zestawu.');
  root.replaceChildren(button('← Wróć do zestawu',back,'quiet'),heading(name,c.title));
  const game=el('section',{class:'game panel',lang:'en'});root.append(game);
  opts.mount?.(root,game);
  emit('start',{mode,retry:isRetry});
  const retry=()=>launch(root,c,mode,back,opts,true);
  if(mode==='matching') matching(game,c,retry,emit);
  if(mode==='flashcards') flashcards(game,c,retry,emit);
  if(mode==='quiz') quiz(game,c,retry,emit);
  if(mode==='typing'||mode==='cloze') written(game,c,retry,emit,mode);
}
function status(text){return el('p',{class:'status',role:'status'},text)}
function complete(root,title,detail,retry){
  root.replaceChildren(el('div',{class:'finish'},el('span',{class:'eyebrow'},'TRIAL COMPLETE'),el('h2',{},title),el('p',{},detail),button('Play again',retry,'primary')));
  root.querySelector('button').focus();
}
function matching(root,c,retry,emit){
  // Smaller rounds are manageable on phones and with large sets.
  const queue=shuffle(c.items);let offset=0,errors=0;
  function round(){
    const left=queue.slice(offset,offset+8),right=shuffle(left);
    let selected=null, matched=new Set();
    const note=status('Select a term, then its matching answer.');
    const meter=el('p',{class:'eyebrow'},'');
    const cols=el('div',{class:'match-grid'});
    const l=el('div',{class:'match-col'},el('h3',{},c.sourceLanguage)),r=el('div',{class:'match-col'},el('h3',{},c.targetLanguage));
    const lb=new Map(),rb=new Map();
    function refresh(){
      meter.textContent=(offset+matched.size)+' / '+queue.length+' matched · '+errors+(errors===1?' mistake':' mistakes');
      for(const [id,b] of lb){b.disabled=matched.has(id);b.classList.toggle('matched',matched.has(id));b.setAttribute('aria-pressed',String(selected===id));b.classList.toggle('selected',selected===id);}
      for(const [id,b] of rb){b.disabled=matched.has(id);b.classList.toggle('matched',matched.has(id));}
    }
    for(const i of left){const b=button(i.prompt,()=>{selected=i.id;note.textContent='Now select the matching answer.';refresh()},'tile');lb.set(i.id,b);l.append(b);}
    for(const i of right){const b=button(i.answer,()=>{
      if(!selected){note.textContent='Select a term first.';return;}
      if(i.id===selected){matched.add(i.id);note.textContent='Correct match!';selected=null;refresh();emit('answer',{kind:'correct'});
        if(matched.size===left.length){offset+=left.length;if(offset===queue.length){complete(root,'All pairs matched!',queue.length+' pairs · '+errors+(errors===1?' mistake':' mistakes'),retry);emit('complete',{perfect:errors===0});}else{root.append(button('Next round',round,'primary'));root.lastElementChild.focus();}}
        else [...lb.values()].find(x=>!x.disabled)?.focus();
      }else{errors++;note.textContent='Not quite. Try another answer.';refresh();emit('answer',{kind:'wrong'});}
    },'tile');rb.set(i.id,b);r.append(b);}
    cols.append(l,r);root.replaceChildren(meter,cols,note);refresh();
  }round();
}
function flashcards(root,c,retry,emit){
  let queue=shuffle(c.items),index=0,missed=[],revealed=false,known=0;
  function draw(){
    const item=queue[index];const reveal=button('Reveal answer',()=>{revealed=true;draw();root.querySelector('.rating button')?.focus()},'primary');
    const mark=good=>{if(good)known++;else missed.push(item);emit('answer',{kind:good?'correct':'review'});index++;revealed=false;if(index<queue.length){draw();root.querySelector('button').focus();}else{
      root.replaceChildren(el('h2',{},'Review complete'),status(known+' known · '+missed.length+' to review'),button('Start again',retry,'secondary'));
      emit('complete',{perfect:missed.length===0});
      if(missed.length)root.append(button('Review missed cards',()=>{queue=missed;missed=[];index=0;known=0;emit('reviewStart');draw()},'primary'));root.querySelector('button').focus();
    }};
    root.replaceChildren(el('p',{class:'eyebrow'},'CARD '+(index+1)+' / '+queue.length),el('div',{class:'flash-card'},el('span',{class:'eyebrow'},c.sourceLanguage),el('h2',{},item.prompt),revealed?el('div',{class:'reveal'},el('span',{class:'eyebrow'},c.targetLanguage),el('p',{},acceptedAnswers(item).join(' / '))):el('p',{class:'muted'},'Recall the answer before revealing it.')),revealed?el('div',{class:'rating actions'},button('Still learning',()=>mark(false)),button('I knew it',()=>mark(true),'primary')):reveal);
  }draw();
}
function quiz(root,c,retry,emit){
  const questions=quizQuestions(c);let index=0,score=0;
  function draw(){
    const q=questions[index],note=status('Choose one answer.'),options=el('div',{class:'quiz-options'});let answered=false;
    for(const opt of q.options){options.append(button(opt.answer,()=>{
      if(answered)return;answered=true;const correct=opt.id===q.item.id;if(correct)score++;
      [...options.children].forEach((b,i)=>{b.disabled=true;if(q.options[i].id===q.item.id){b.classList.add('matched');b.append(' ✓');}else if(q.options[i].id===opt.id){b.classList.add('wrong');b.append(' ✗');}});
      note.textContent=correct?'Correct!':'Not quite. Correct answer: '+q.item.answer;emit('answer',{kind:correct?'correct':'wrong'});
      root.append(button(index===questions.length-1?'View results':'Next question',()=>{index++;if(index===questions.length){complete(root,'Quiz complete',score+' / '+questions.length+' correct · '+Math.round(score/questions.length*100)+'%',retry);emit('complete',{perfect:score===questions.length});}else{draw();root.querySelector('button').focus();}},'primary'));root.lastElementChild.focus();
    },'tile'))}
    root.replaceChildren(el('p',{class:'eyebrow'},'QUESTION '+(index+1)+' / '+questions.length+' · '+score+' correct'),el('h2',{},q.item.prompt),options,note);
  }draw();
}

function written(root,c,retry,emit,mode){
  const queue=shuffle(c.items),missed=[];let index=0,score=0;
  function draw(){
    const item=queue[index],note=status(mode==='cloze'?'Complete the sentence.':'Type the answer.');
    const input=el('input',{id:'written-answer',type:'text',autocomplete:'off',autocapitalize:'none',spellcheck:'false',placeholder:'Your answer'});
    let answered=false;
    const submit=el('button',{type:'submit',class:'primary'},'Check answer');
    const form=el('form',{class:'written-form'},el('label',{for:'written-answer',class:'visually-hidden'},'Your answer'),input,submit);
    function finish(){
      root.replaceChildren(el('div',{class:'finish'},el('span',{class:'eyebrow'},'TRIAL COMPLETE'),el('h2',{},'Practice complete'),el('p',{},score+' / '+queue.length+' correct · '+Math.round(score/queue.length*100)+'%'),button('Play again',retry,'primary')));
      if(missed.length)root.append(el('div',{class:'written-review'},el('h3',{},'Review your mistakes'),...missed.map(({item,value})=>el('div',{class:'review-item'},el('strong',{},item.prompt),el('p',{class:'muted'},'Your answer: '+(value||'—')),el('p',{class:'review-correct'},'Accepted: '+acceptedAnswers(item).join(' / '))))));
      root.querySelector('button').focus();emit('complete',{perfect:score===queue.length});
    }
    function check(e){
      e.preventDefault();if(answered)return;
      const value=input.value?.trim()??'';
      if(!value){note.textContent='Enter an answer first.';input.focus();return;}
      answered=true;const correct=isAccepted(item,value);if(correct)score++;else missed.push({item,value});
      input.disabled=true;submit.disabled=true;
      note.textContent=correct?'Correct!':'Not quite. Accepted: '+acceptedAnswers(item).join(' / ');
      note.classList.add(correct?'review-correct':'review-wrong');emit('answer',{kind:correct?'correct':'wrong'});
      const next=button(index===queue.length-1?'View results':'Next question',()=>{index++;if(index===queue.length)finish();else draw()},'primary');
      root.append(next);next.focus();
    }
    form.addEventListener('submit',check);
    root.replaceChildren(el('p',{class:'eyebrow'},'QUESTION '+(index+1)+' / '+queue.length+' · '+score+' correct'),el('h2',{class:'written-prompt'},item.prompt),form,note);
    input.focus();
  }draw();
}
