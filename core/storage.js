import {pack,unpack} from './data.js?v=0.3.0';
const KEY='firewyrm.collections.v2',LEGACY='firewyrm.collections.v1';
export function readArchive(storage=localStorage){
  // Read legacy without rewriting or deleting it. First successful save creates v2.
  const s=storage.getItem(KEY)??storage.getItem(LEGACY);
  return s===null?[]:unpack(s,{fresh:false});
}
export function saveArchive(rows,storage=localStorage){storage.setItem(KEY,JSON.stringify(pack(rows)));}
