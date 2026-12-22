// Device Web Speech API; no platform API key, account or paid request.
export const voiceId=v=>v.voiceURI||v.name+'|'+v.lang;
export function britishVoices(voices=[]){
  return voices.filter(v=>/^en(?:-|_)/i.test(v.lang)||v.lang.toLowerCase()==='en')
    .sort((a,b)=>Number(/^en[-_]gb$/i.test(b.lang))-Number(/^en[-_]gb$/i.test(a.lang))||Number(!!b.localService)-Number(!!a.localService)||a.name.localeCompare(b.name));
}
export function createVoice({synth=globalThis.speechSynthesis,Utterance=globalThis.SpeechSynthesisUtterance,preferred='',onError=()=>{}}={}){
  const supported=!!(synth&&Utterance&&typeof synth.speak==='function'&&typeof synth.getVoices==='function');
  let enabled=false,current=null,selected=preferred;
  const voices=()=>supported?britishVoices(synth.getVoices()):[];
  function stop(){if(current){current=null;try{synth.cancel()}catch{}}}
  function setEnabled(v){enabled=!!v&&supported;if(!enabled)stop();return enabled;}
  function setVoice(id){selected=id;stop();}
  function speak(text){
    if(!enabled||!supported||typeof text!=='string'||!text.trim())return false;
    stop();
    try{
      const u=new Utterance(text);const options=voices();const voice=options.find(v=>voiceId(v)===selected)||options[0];
      if(voice)u.voice=voice;
      u.lang=voice?.lang||'en-GB';u.rate=.88;u.pitch=.87;u.volume=1;
      current=u;
      u.onend=()=>{if(current===u)current=null};
      u.onerror=e=>{if(current===u){current=null;onError(e.error||'unavailable')}};
      synth.speak(u);return true;
    }catch{current=null;onError('unavailable');return false;}
  }
  return {supported,voices,setVoice,setEnabled,stop,speak,get enabled(){return enabled},get selected(){return selected}};
}
