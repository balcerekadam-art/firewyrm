import {pack,unpack} from './data.js';
const KEY='firewyrm.collections.v1';
export function readArchive(storage=localStorage){
  const s=storage.getItem(KEY);return s===null?[]:unpack(s,{fresh:false});
}
export function saveArchive(rows,storage=localStorage){storage.setItem(KEY,JSON.stringify(pack(rows)));}
