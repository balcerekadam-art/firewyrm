export const FORMAT = 'firewyrm.pack';
export const VERSION = 1;
export const uid = () => globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36)+Math.random().toString(36).slice(2);
const norm = s => s.trim().normalize('NFC').toLocaleLowerCase('en-GB');
function text(value, label, max=300) {
  if(typeof value !== 'string' || !value.trim() || value.trim().length > max) throw Error(label+': wpisz od 1 do '+max+' znaków.');
  return value.trim().normalize('NFC');
}
export function collection(raw, fresh=false) {
  if(!raw || !Array.isArray(raw.items) || raw.items.length<2 || raw.items.length>200) throw Error('Zestaw musi zawierać 2–200 par.');
  const prompts=new Set(), answers=new Set(), ids=new Set();
  const items=raw.items.map((row,i)=>{
    const prompt=text(row?.prompt,'Para '+(i+1)+' — pytanie'), answer=text(row?.answer,'Para '+(i+1)+' — odpowiedź');
    if(/[\t\r\n]/.test(prompt) || /[\t\r\n]/.test(answer)) throw Error('Każda para musi znajdować się w jednym wierszu, bez dodatkowych tabulatorów.');
    if(prompts.has(norm(prompt)) || answers.has(norm(answer))) throw Error('Para '+(i+1)+' zawiera powtórzenie pytania lub odpowiedzi. Użyj unikalnych par.');
    prompts.add(norm(prompt));answers.add(norm(answer));
    let id=fresh?uid():text(row.id??uid(),'Identyfikator elementu',100);
    if(ids.has(id)) throw Error('Powtórzony identyfikator elementu.');
    ids.add(id);return {id,prompt,answer};
  });
  return {id:fresh?uid():text(raw.id??uid(),'Identyfikator zestawu',100),title:text(raw.title,'Nazwa zestawu',100),sourceLanguage:text(raw.sourceLanguage??'English','Język pytania',40),targetLanguage:text(raw.targetLanguage??'Polish','Język odpowiedzi',40),updatedAt:fresh?new Date().toISOString():typeof raw.updatedAt==='string'?raw.updatedAt:new Date().toISOString(),items};
}
export function parsePairs(input){
  return input.split(/\r?\n/).map((line,i)=>({line:line.trim(),i})).filter(x=>x.line).map(({line,i})=>{
    const separator=line.includes('\t')?'\t':line.includes('|')?'|':';';
    const parts=line.split(separator);
    if(parts.length!==2 || parts.some(p=>!p.trim())) throw Error('Wiersz '+(i+1)+': wpisz dokładnie dwa wyrażenia oddzielone tabulatorem, | lub średnikiem.');
    return {prompt:parts[0].trim(),answer:parts[1].trim()};
  });
}
export function pack(collections){return {format:FORMAT,version:VERSION,collections:collections.map(c=>collection(c))}}
export function unpack(json,{fresh=true}={}){
  const p=JSON.parse(json);
  if(p?.format!==FORMAT || p.version!==VERSION || !Array.isArray(p.collections) || p.collections.length>500) throw Error('Nieobsługiwany lub nieprawidłowy plik FIREWYRM.');
  const rows=p.collections.map(c=>collection(c,fresh));
  if(new Set(rows.map(c=>c.id)).size!==rows.length) throw Error('Powtórzone identyfikatory zestawów.');
  return rows;
}
export function shuffle(items,rng=Math.random){
  const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
}
export function quizQuestions(c,rng=Math.random){
  return shuffle(c.items,rng).map(item=>({item,options:shuffle([item,...shuffle(c.items.filter(x=>x.id!==item.id),rng).slice(0,3)],rng)}));
}
export const sample=()=>collection({title:'Firefighting equipment',items:[
{prompt:'Fire extinguisher',answer:'Gaśnica'},{prompt:'Fire hose',answer:'Wąż pożarniczy'},{prompt:'Breathing apparatus',answer:'Aparat ochrony dróg oddechowych'},{prompt:'Fire nozzle',answer:'Prądownica'},{prompt:'Smoke detector',answer:'Czujka dymu'},{prompt:'Safety harness',answer:'Szelki bezpieczeństwa'}]});
