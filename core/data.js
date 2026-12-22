export const FORMAT = 'firewyrm.pack';
export const VERSION = 2;
export const TYPES = {vocabulary:'Słownictwo',gapfill:'Gramatyka — luki',choice:'Pytania testowe'};
export const uid = () => globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36)+Math.random().toString(36).slice(2);
export const normaliseAnswer = s => String(s).trim().normalize('NFC').replace(/[‘’]/g,"'").replace(/\s+/g,' ').toLocaleLowerCase('en-GB');
function text(value, label, max=300) {
  if(typeof value !== 'string' || !value.trim() || value.trim().length > max) throw Error(label+': wpisz od 1 do '+max+' znaków.');
  return value.trim().normalize('NFC');
}
function optional(value,label,max){return value==null||value===''?'':text(value,label,max);}
function single(value,label,max=300){
  const v=text(value,label,max);
  if(/[\t\r\n]/.test(v))throw Error(label+': użyj jednego wiersza.');
  return v;
}
const unique=values=>new Set(values.map(normaliseAnswer)).size===values.length;
export function collection(raw, fresh=false) {
  const type=raw?.type??'vocabulary';
  if(!Object.hasOwn(TYPES,type))throw Error('Nieobsługiwany rodzaj zestawu.');
  const minimum=type==='vocabulary'?2:1;
  if(!Array.isArray(raw?.items)||raw.items.length<minimum||raw.items.length>200)throw Error('Zestaw musi zawierać '+minimum+'–200 elementów.');
  const prompts=new Set(), answers=new Set(), ids=new Set();
  const items=raw.items.map((row,i)=>{
    const label='Wiersz '+(i+1),prompt=single(row?.prompt,label+' — pytanie',500),answer=single(row?.answer,label+' — odpowiedź');
    if(prompts.has(normaliseAnswer(prompt)))throw Error(label+': pytanie się powtarza.');
    prompts.add(normaliseAnswer(prompt));
    if(type==='gapfill'&&(prompt.match(/_{3,}/g)||[]).length!==1)throw Error(label+': wpisz dokładnie jedną lukę (___).');
    const altRaw=row?.alternatives??[],wrongRaw=row?.distractors??[];
    if(!Array.isArray(altRaw)||altRaw.length>5||!Array.isArray(wrongRaw)||wrongRaw.length>3)throw Error(label+': nieprawidłowe warianty odpowiedzi.');
    if(type==='choice'&&(!wrongRaw.length||altRaw.length))throw Error(label+': wpisz 1–3 błędne odpowiedzi; test ma jedną poprawną odpowiedź.');
    if(type!=='choice'&&wrongRaw.length)throw Error(label+': błędne odpowiedzi są obsługiwane wyłącznie w pytaniach testowych.');
    const alternatives=altRaw.map(a=>single(a,label+' — akceptowany wariant'));
    const distractors=wrongRaw.map(a=>single(a,label+' — błędna odpowiedź'));
    const accepted=[answer,...alternatives];
    if(!unique([...accepted,...distractors]))throw Error(label+': odpowiedzi muszą być różne.');
    if(type==='vocabulary'){
      if(accepted.some(a=>answers.has(normaliseAnswer(a))))throw Error(label+': odpowiedź lub wariant występuje w innej parze. Użyj zestawu gramatycznego dla powtarzających się odpowiedzi.');
      accepted.forEach(a=>answers.add(normaliseAnswer(a)));
    }
    const id=fresh?uid():text(row.id??uid(),'Identyfikator elementu',100);
    if(ids.has(id))throw Error('Powtórzony identyfikator elementu.');
    ids.add(id);return {id,prompt,answer,alternatives,distractors};
  });
  return {id:fresh?uid():text(raw.id??uid(),'Identyfikator zestawu',100),
    type,title:text(raw.title,'Nazwa zestawu',100),group:optional(raw.group,'Grupa / semestr',60),
    sourceLanguage:text(raw.sourceLanguage??'English','Język pytania',40),
    targetLanguage:text(raw.targetLanguage??(type==='vocabulary'?'Polish':'English'),'Język odpowiedzi',40),
    updatedAt:fresh?new Date().toISOString():typeof raw.updatedAt==='string'?raw.updatedAt:new Date().toISOString(),items};
}
function rows(input){
  return input.split(/\r?\n/).map((line,i)=>({line:line.trim(),i})).filter(x=>x.line).map(({line,i})=>{
    const separator=line.includes('\t')?'\t':line.includes('|')?'|':';';
    const parts=line.split(separator).map(p=>p.trim());
    if(parts.length<2||parts.some(p=>!p))throw Error('Wiersz '+(i+1)+': rozdziel pola tabulatorem, | lub średnikiem.');
    return {parts,i};
  });
}
export function parsePairs(input){
  return rows(input).map(({parts,i})=>{
    if(parts.length!==2)throw Error('Wiersz '+(i+1)+': wpisz dokładnie dwa wyrażenia.');
    return {prompt:parts[0],answer:parts[1]};
  });
}
export function parseRows(input,type='vocabulary'){
  return rows(input).map(({parts,i})=>{
    if(type==='choice'&&(parts.length<3||parts.length>5))throw Error('Wiersz '+(i+1)+': pytanie | poprawna odpowiedź | 1–3 błędne odpowiedzi.');
    if(type!=='choice'&&parts.length>7)throw Error('Wiersz '+(i+1)+': do pięciu alternatywnych odpowiedzi.');
    const [prompt,answer,...extra]=parts;
    return {prompt,answer,...(type==='choice'?{distractors:extra}:{alternatives:extra})};
  });
}
export function serialiseRows(c){return c.items.map(i=>[i.prompt,i.answer,...(c.type==='choice'?i.distractors:i.alternatives)].join('\t')).join('\n');}
export function pack(collections){return {format:FORMAT,version:VERSION,collections:collections.map(c=>collection(c))}}
export function unpack(json,{fresh=true}={}){
  const p=JSON.parse(json);
  if(p?.format!==FORMAT||![1,VERSION].includes(p.version)||!Array.isArray(p.collections)||p.collections.length>500)throw Error('Nieobsługiwany lub nieprawidłowy plik FIREWYRM.');
  const rows=p.collections.map(c=>collection(p.version===1?{...c,type:'vocabulary',items:c.items?.map(i=>({id:i.id,prompt:i.prompt,answer:i.answer}))}:c,fresh));
  if(new Set(rows.map(c=>c.id)).size!==rows.length)throw Error('Powtórzone identyfikatory zestawów.');
  return rows;
}
export function shuffle(items,rng=Math.random){
  const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
}
export function acceptedAnswers(item){return [item.answer,...(item.alternatives??[])];}
export function isAccepted(item,value){return typeof value==='string'&&value.trim()!==''&&acceptedAnswers(item).some(a=>normaliseAnswer(a)===normaliseAnswer(value));}
export function quizQuestions(c,rng=Math.random){
  return shuffle(c.items,rng).map(item=>({
    item,options:shuffle([item,...(c.type==='choice'?item.distractors.map((answer,i)=>({id:item.id+':wrong:'+i,answer})):shuffle(c.items.filter(x=>x.id!==item.id),rng).slice(0,3))],rng)
  }));
}
export const sample=()=>collection({title:'Firefighting equipment',items:[
{prompt:'Fire extinguisher',answer:'Gaśnica'},{prompt:'Fire hose',answer:'Wąż pożarniczy'},{prompt:'Breathing apparatus',answer:'Aparat ochrony dróg oddechowych'},{prompt:'Fire nozzle',answer:'Prądownica'},{prompt:'Smoke detector',answer:'Czujka dymu'},{prompt:'Safety harness',answer:'Szelki bezpieczeństwa'}]});
export const grammarSample=()=>collection({type:'gapfill',title:'Conditionals & present perfect',items:[
{prompt:'If the alarm sounds during tomorrow’s drill, the crew ___ (evacuate) the building. [First conditional]',answer:'will evacuate'},
{prompt:'The firefighters ___ (already / check) the breathing apparatus.',answer:'have already checked'},
{prompt:'If water reaches 100°C, it ___ (boil).',answer:'boils'},
{prompt:'If I had more time, I ___ (train) every day.',answer:'would train'},
{prompt:'The team ___ (not / finish) the inspection yet.',answer:"has not finished",alternatives:["hasn't finished","have not finished","haven't finished"]}]});
export const choiceSample=()=>collection({type:'choice',title:'Emergency services — knowledge check',items:[
{prompt:'Which expression means checking a dangerous area for hazards?',answer:'Risk assessment',distractors:['Shift handover','Fire drill','Incident command']},
{prompt:'Which sentence is in the passive voice?',answer:'The building was evacuated.',distractors:['The crew evacuated the building.','The crew will evacuate the building.','The crew is evacuating the building.']},
{prompt:'Which word means an escape route?',answer:'Evacuation route',distractors:['Assembly point','Safety harness','Fire extinguisher']}]});
export const typeLabel=c=>TYPES[c.type]??TYPES.vocabulary;
export const summary=c=>c.items.length+' '+(c.type==='vocabulary'?'par':'zadań')+' · '+typeLabel(c)+(c.group?' · '+c.group:'');
