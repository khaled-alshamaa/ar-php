// LGPL-3.0-or-later OR Waqf Public License 2.0. See ../licenses.html.
// Shared gzip loader and ONNX Runtime Web initialization for OCR and TTS.
ort.env.wasm.numThreads = 1;
async function unpack(path) {
  const r = await fetch(path);
  if (!r.ok) throw Error(path + ' ' + r.status);
  if (r.headers.get('Content-Encoding') === 'gzip') return r.arrayBuffer();
  const stream = r.body.pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}
let runtime;
function wasmReady() {
  return (runtime ??= unpack('onnx/ort-wasm-simd-threaded.wasm.gz')
    .then((data) => {
      ort.env.wasm.wasmBinary = new Uint8Array(data);
    })
    .catch((e) => {
      runtime = null;
      throw e;
    }));
}
