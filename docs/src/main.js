import { configure, assemble } from './assembly.js';
const text = document.querySelector('#loadText');
const bar = document.querySelector('#loadBar');
const retry = document.querySelector('#retry');
const install = document.querySelector('#install');
const requested = new URLSearchParams(location.search).get('model');
const selection = Array.from(document.querySelectorAll('#modelNav [data-model]'))
  .find(link => link.dataset.model === requested) || document.querySelector('#modelNav [aria-current]');
const modelId = selection.dataset.model;
const title = selection.getAttribute('aria-label');
const profile = { id: modelId, title, combined: modelId === requested };

document.querySelector('#modelNav [aria-current]')?.removeAttribute('aria-current');
selection.setAttribute('aria-current', 'page');
document.body.dataset.model = modelId;
document.title = title + ' · 五兽合体';
document.querySelector('#robotName').textContent = title;
document.querySelector('#model').setAttribute('aria-label', title + '三维模型，拖动旋转，滚轮缩放，点选部位调整姿势');
document.querySelector('#loading .logo').replaceWith(selection.querySelector('svg').cloneNode(true));
text.textContent = '正在载入' + title + '…';
if (modelId === 'icarus') {
  document.querySelector('#bookFoot').textContent = '步骤按照本模型的关节与转轴安排。可在「变形合体」中点选单只神兽，拖动进度查看折叠过程。';
  document.querySelector('#wingControls').hidden = false;
} else if (modelId === 'gaoking') {
  document.querySelector('#bookFoot').textContent = '参考万代 SMP 说明书第 9–10 页。兽王战车可单独查看，各神兽的折叠动作可在「变形合体」中细调。';
  document.querySelector('#kingControls').hidden = false;
  document.querySelector('#carrier').hidden = false;
}

configure(profile);

retry.addEventListener('click', () => location.reload());
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  install.hidden = false;
  install.onclick = async () => {
    install.hidden = true;
    try { await event.prompt(); } catch (error) { console.warn(error); }
  };
});
window.addEventListener('appinstalled', () => { install.hidden = true; });

async function get(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Could not load ' + url + ' (' + response.status + ')');
  return response;
}

function decodeBase64(text) {
  if (typeof Uint8Array.fromBase64 === 'function') return Uint8Array.fromBase64(text);
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function loadModel() {
  const path=key=>'./assets/'+(key==='gaogod'?'':key+'/');
  const assetRoot=path(modelId);
  const rig=await assemble(profile,async key=>(await get(path(key)+'rig.json')).json());
  const groups = new Map();
  let loaded = 0;
  // JSON is served as a normal page resource even with download managers installed.
  await Promise.all(Object.entries(rig.units).map(async ([name, unit]) => {
    const asset = await (await get(unit.url || assetRoot + unit.file)).json();
    if (asset.unit !== name || asset.data.length !== unit.encoded) {
      throw new Error('Incomplete model group: ' + name);
    }
    const stream = new Blob([decodeBase64(asset.data)]).stream()
      .pipeThrough(new DecompressionStream('gzip'));
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    if (bytes.length !== unit.bytes) throw new Error('Geometry length mismatch: ' + name);
    groups.set(name, { bytes, read: 0 });
    loaded += bytes.length;
    bar.value = Math.round(95 * loaded / rig.unpackedBytes);
    text.textContent = '正在载入神兽 · ' + groups.size + ' / ' + Object.keys(rig.units).length;
  }));

  // Restore the exact draw order and joint references from the Blender export.
  const buffer = new Uint8Array(rig.unpackedBytes);
  let offset = 0;
  for (const part of rig.parts) {
    const group = groups.get(part.unit);
    const end = group.read + part.byteLength;
    buffer.set(group.bytes.subarray(group.read, end), offset);
    offset += part.byteLength;
    group.read = end;
  }
  if (offset !== buffer.length || [...groups.values()].some(g => g.read !== g.bytes.length)) {
    throw new Error('Model layout mismatch');
  }
  text.textContent = '正在装配'+(profile.count||'五')+'只神兽…';
  return { rig, geometry: buffer.buffer };
}

async function start() {
  if (!('DecompressionStream' in window)) throw new Error('DecompressionStream unavailable');
  const [{ mount }, model] = await Promise.all([import('./viewer.js'), loadModel()]);
  bar.value = 99;
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  mount(model.rig, model.geometry, profile);
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
      .catch(error => console.warn('无法启用离线缓存', error));
  }
}

start().catch(error => {
  console.error(error);
  bar.hidden = true;
  text.textContent = /WebGL/i.test(error.message)
    ? '无法启动 3D 视图，请检查浏览器的硬件加速设置。'
    : /DecompressionStream/.test(error.message)
      ? '请使用支持解压模型的新版浏览器。'
      : '模型载入失败，请检查网络后重试。';
  retry.hidden = false;
});
