// Only this GitHub Pages project's opt-in shelf belongs to this worker.
'use strict';
const root = self.registration.scope;
const shelf = 'wonder-library-v1:' + root;
const db = root + '__shelf__/';
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

// WebKit probes audio with bytes=0-1, then requests additional ranges for playback/seek.
async function partial(response, range, size) {
  const parts = /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
  if (!parts || (!parts[1] && !parts[2])) return response;
  const start = parts[1] ? Number(parts[1]) : Math.max(0, size - Number(parts[2]));
  const end = parts[1] && parts[2] ? Math.min(Number(parts[2]), size-1) : size-1;
  if (start > end || start >= size)
    return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  const headers = new Headers(response.headers);
  headers.set('Content-Range','bytes '+start+'-'+end+'/'+size);
  headers.set('Content-Length', String(end-start+1));
  headers.set('Accept-Ranges','bytes');
  const data = await response.blob();
  return new Response(data.slice(start,end+1,data.type),{status:206,headers});
}

async function cached(path, request) {
  const cache = await caches.open(shelf);
  // A single JSON entry switches releases only when the entire download is verified.
  const record = await cache.match(db+'current');
  if (!record) return;
  const {files} = await record.json();
  if (!Object.prototype.hasOwnProperty.call(files, path)) return;
  const [size,hash] = files[path];
  const hit = await cache.match(db+hash);
  if (!hit) return;
  const range = request.headers.get('range');
  return range ? partial(hit,range,size) : hit;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method!=='GET' || !req.url.startsWith(root)) return;
  const url = new URL(req.url);
  // Reader URLs have independent ?v=... tags. Use one coherent version per download.
  if (url.searchParams.has('shelf-file')) return;
  const path = url.pathname.slice(new URL(root).pathname.length) || 'index.html';
  if (path==='offline-library.json' || path==='shelf-worker.js' ||
      !/^(?:books\/|icons\/|[\w.-]+\.(?:js|css|html|webmanifest)$)/.test(path)) return;
  event.respondWith((async()=>{
    let asset;
    try { asset = await cached(path,req); } catch { /* online fallback */ }
    if (asset) return asset;
    try { return await fetch(req); } catch {
      if (req.mode !== 'navigate') return Response.error();
      return new Response('<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>奇想故事館</title><body style="font:18px/1.8 system-ui;background:#101b30;color:#fff8e9;padding:8vw"><h2>奇想故事館</h2><p>這份內容還沒下載完成。請連上網路，回書架繼續下載。</p><a style="color:#f5cb79" href="./">回到書架</a></body></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
    }
  })());
});
