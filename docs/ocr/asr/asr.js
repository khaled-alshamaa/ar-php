// SPDX-License-Identifier: GPL-3.0-or-later
let asrWorker;
function transcribe(audio,status){
  if(audio.length<4000)throw Error('اختر تسجيلًا مدته ربع ثانية على الأقل.');
  if(!audio.some(v=>Math.abs(v)>.001))throw Error('لم يُسمع صوت واضح.');
  if(!asrWorker){
    status('تحميل نموذج الإملاء…');
    asrWorker=new Worker('asr/worker.js?v=dialects1');
  }
  return new Promise((resolve,reject)=>{
    function fail(message){
      asrWorker.terminate();asrWorker=null;
      reject(Error(message));
    }
    asrWorker.onerror=e=>fail(e.message);
    asrWorker.onmessage=({data})=>{
      if(data.ready)status('تحويل الكلام إلى نص…');
      else if(data.error)fail(data.error);
      else resolve(data.text);
    };
    asrWorker.postMessage({audio, dialect: $('dialect').value}, [audio.buffer]);
  });
}

// Use the same editable field as OCR. No microphone access until a user gesture.
(() => {
  const record=$('record'), picker=$('audioFile'), status=msg=>$('asrStatus').textContent=msg;
  const cancel=$('cancelMic');
  let stream, recorder, timer, disabled=[],discard=false;
  function source(audio){
    $('imagePane').hidden=audio;
    $('dictation').hidden=!audio;
    $('imageTab').setAttribute('aria-pressed',String(!audio));
    $('audioTab').setAttribute('aria-pressed',String(audio));
  }
  $('imageTab').onclick=()=>source(false);
  $('audioTab').onclick=()=>source(true);
  $('pickAudio').onclick=()=>picker.click();
  function lock(){
    disabled=Array.from(document.querySelectorAll('button:enabled,input:enabled,select:enabled,textarea:enabled'));
    for(const el of disabled)el.disabled=true;
    $('player').pause();
  }
  function releaseMic(){
    clearInterval(timer);
    stream?.getTracks().forEach(track=>track.stop());
    stream=null;recorder=null;cancel.hidden=true;
    record.textContent='بدء التسجيل';record.classList.remove('live');
  }
  function finish(){
    releaseMic();
    for(const el of disabled)el.disabled=false;
    disabled=[];
  }
  async function recognize(blob,recorded=false){
    try{
      if(!blob.size || blob.size>24*1024*1024)throw Error('اختر تسجيلًا قصيرًا بحجم أقل من ٢٤ ميغابايت.');
      status('تجهيز التسجيل…');
      const ctx=new OfflineAudioContext(1,1,16000);
      const sound=await ctx.decodeAudioData(await blob.arrayBuffer());
      if(!recorded&&sound.duration>20.05)throw Error('اختر تسجيلًا مدته ٢٠ ثانية أو أقل.');
      const pcm=new Float32Array(Math.min(320000,sound.length));
      for(let c=0;c<sound.numberOfChannels;c++){
        const data=sound.getChannelData(c);
        for(let i=0;i<pcm.length;i++)pcm[i]+=data[i]/sound.numberOfChannels;
      }
      const text=await transcribe(pcm,status);
      if(!text)throw Error('لم يُكتشف كلام واضح. جرّب مجددًا.');
      const out=$('out');
      out.value+=(out.value && !out.value.endsWith('\n')?'\n':'')+text;
      out.dispatchEvent(new Event('input',{bubbles:true}));
      out.scrollTop=out.scrollHeight;
      status('اكتمل التفريغ. راجع النص قبل التشكيل.');
    }catch(e){
      console.error(e);
      status(/[\u0600-\u06ff]/.test(e.message)?e.message:'تعذّر تحويل التسجيل. تحقّق من صيغة الملف وتوفّر ملفات النموذج.');
    }finally{finish()}
  }
  picker.onchange=()=>{
    const file=picker.files[0];picker.value='';
    if(file){lock();recognize(file)}
  };
  function stop(abort){
    if(!recorder||recorder.state==='inactive')return;
    discard=abort;record.disabled=cancel.disabled=true;recorder.stop();
  }
  cancel.onclick=()=>stop(true);
  window.addEventListener('pagehide',()=>{stop(true);stream?.getTracks().forEach(t=>t.stop())});
  record.onclick=async()=>{
    if(recorder){stop(false);return}
    if(!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder){
      status('يتطلب التسجيل متصفحًا داعمًا واتصال HTTPS أو localhost. يمكنك اختيار ملف صوتي.');return;
    }
    lock();discard=false;status('بانتظار إذن الميكروفون…');
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1},video:false});
      const parts=[];
      const r=recorder=new MediaRecorder(stream);
      r.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
      r.onerror=()=>{discard=true;status('تعذّر التسجيل.');finish()};
      r.onstop=()=>{
        if(recorder!==r)return;
        record.disabled=cancel.disabled=true;
        releaseMic();
        if(discard){status('أُلغي التسجيل.');finish();return}
        recognize(new Blob(parts,{type:r.mimeType}),true);
      };
      r.start();
      record.disabled=cancel.disabled=cancel.hidden=false;
      record.classList.add('live');record.textContent='إيقاف وتحويل إلى نص';
      const start=performance.now();
      status('جارٍ التسجيل…');
      timer=setInterval(()=>{
        const sec=Math.floor((performance.now()-start)/1000);
        if(sec>=20)stop(false);else status('جارٍ التسجيل… '+sec+' / 20');
      },250);
    }catch(e){status('تعذّر الوصول إلى الميكروفون. راجع الإذن أو اختر ملفًا صوتيًا.');finish()}
  };
})();
