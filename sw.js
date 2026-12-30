// 인터넷이 되면 새 버전을 받고, 안 되면 저장해 둔 것을 쓴다
const CACHE='dongne-v2',SDK='https://www.gstatic.com/firebasejs/';
const FILES=['./','manifest.webmanifest','icon.svg'];
const LIBS=['app','auth','firestore-lite'].map(x=>SDK+'13.5.1/firebase-'+x+'.js');
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all([c.addAll(FILES),c.addAll(LIBS).catch(()=>{})])).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('dongne-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),lib=r.url.startsWith(SDK);if(u.origin!==location.origin&&!lib&&!/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
  const net=()=>fetch(r.mode==='navigate'?new Request(r.url,{cache:'no-cache'}):r).then(res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy));}return res;});
  if(lib){e.respondWith(caches.match(r.url).then(m=>m||net()));return;} // 버전이 주소에 있어 바뀌지 않는다
  e.respondWith(net().catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('./'):Response.error()))));});
