export function el(tag,props={},...children){
  const e=document.createElement(tag);
  for(const [k,v] of Object.entries(props)){
    if(k==='class')e.className=v;
    else if(k==='onClick')e.addEventListener('click',v);
    else if(k==='text')e.textContent=v;
    else if(k==='disabled')e.disabled=v;
    else e.setAttribute(k,v);
  }
  e.append(...children.flat().filter(c=>c!=null));return e;
}
export const button=(label,fn,cls='secondary',disabled=false)=>el('button',{type:'button',class:cls,onClick:fn,disabled},label);
export const heading=(title,desc)=>el('div',{class:'section-head'},el('h1',{},title),el('p',{},desc));
export function download(data,name){
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const a=el('a',{href:url,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
