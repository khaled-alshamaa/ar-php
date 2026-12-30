// LGPL-3.0-or-later OR Waqf Public License 2.0. See ../licenses.html.
let kitabReady;
function loadKitab(){
  return kitabReady ??= initKitab().catch(error=>{
    kitabReady=undefined;
    throw error;
  });
}
async function initKitab(){
  const bytes=await unpack('tashkeel/tashkeel-kitab.js.gz');
  const url=URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}));
  const script=document.createElement('script');
  try{
    await new Promise((resolve,reject)=>{
      script.onload=resolve;
      script.onerror=()=>reject(Error('تعذّر تحميل مكتبة التشكيل.'));
      script.src=url;
      document.head.appendChild(script);
    });
    return await window.TashkeelKitab.load();
  }finally{
    script.remove();
    URL.revokeObjectURL(url);
  }
}

$('caseEnding').onchange=()=>{
 resetVoice(false);
 if(!$('out').value.trim()){
  $('formInfo').textContent='استخرج النص أو الصقه في الحقل الأول، ثم اضغط «تشكيل النص».';
  return;
 }
 if(manuallyEdited){
  $('formInfo').textContent='احتفظنا بتعديلاتك للنطق. اضغط «تشكيل النص» لاستبدالها بتشكيل جديد وفق الخيار المحدد.';
  return;
 }
 speak(false);
};
dia.addEventListener('input', () => {
 if(dia.value) loadKitab().catch(error => console.warn('Using the default display font',error));
}, {once:true});

$('form').onclick=()=>speak(false);
