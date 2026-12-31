// SPDX-License-Identifier: GPL-3.0-or-later
// TinyASR single-threaded file API. Keep inference off the UI thread.
let x, model;
const bytes=()=>new Uint8Array(x.memory.buffer);
function read(p){
  const a=bytes();
  return new TextDecoder().decode(a.subarray(p,a.indexOf(0,p)));
}
async function unzip(name){
  const r=await fetch(name+'.gz');
  if(!r.ok)throw Error(name+' '+r.status);
  return r.headers.get('Content-Encoding')==='gzip'?r.body:r.body.pipeThrough(new DecompressionStream('gzip'));
}
// Stream directly into WASM memory to avoid another full model buffer.
async function loadBytes(name,size){
  const reader=(await unzip(name)).getReader();
  const ptr=x.tinyasr_alloc(size);
  let n=0;
  while(true){
    const {value,done}=await reader.read();
    if(done)break;
    if(n+value.length>size)throw Error(name);
    bytes().set(value,ptr+n);
    n+=value.length;
  }
  if(n!==size)throw Error(name);
  return [ptr,size];
}
async function init(){
  const wasm=await new Response(await unzip('tinyasr.wasm')).arrayBuffer();
  const {instance}=await WebAssembly.instantiate(wasm,{env:{now:()=>performance.now()/1000}});
  x=instance.exports;
  const ar=await loadBytes('ar.tzf',47732701);
  const vad=await loadBytes('silero_vad.onnx',2204103);
  const err=x.tinyasr_alloc(512);
  model=x.tinyasr_load(...ar,...vad,err,512);
  if(!model)throw Error(read(err));
  x.tinyasr_dealloc(...ar);
  x.tinyasr_dealloc(...vad);
  x.tinyasr_dealloc(err,512);
}
function decode(pcm, dialect = 'ar'){
  // TinyASR takes one null-terminated language code per recording.
  const code=new TextEncoder().encode(dialect+'\0');
  const lang=x.tinyasr_alloc(code.length),err=x.tinyasr_alloc(512);
  bytes().set(code,lang);
  const f=x.tinyasr_file_new(model,lang,1,err,512);
  const message=f ? '' : read(err);
  x.tinyasr_dealloc(lang,code.length);
  x.tinyasr_dealloc(err,512);
  if(!f)throw Error(message);
  const words=[],ptr=x.tinyasr_alloc(pcm.byteLength);
  function drain(){
    for(let p;(p=x.tinyasr_file_next(f));)words.push(...JSON.parse(read(p)));
  }
  try{
    bytes().set(new Uint8Array(pcm.buffer),ptr);
    for(let i=0;i<pcm.length;i+=80000){
      x.tinyasr_file_push(f,ptr+4*i,Math.min(80000,pcm.length-i));
      drain();
    }
    x.tinyasr_file_finish(f);
    drain();
    return words.map(w=>w.text).join(' ').trim();
  }finally{
    x.tinyasr_dealloc(ptr,pcm.byteLength);
    x.tinyasr_file_free(f);
  }
}
onmessage=async({data})=>{
  try{
    if(!model)await init();
    postMessage({ready:true});
    postMessage({text:decode(data.audio, data.dialect)});
  }catch(e){postMessage({error:String(e)})}
};
