// Naikkan angka versi ini setiap kali ada berkas yang diubah.
const C='dre-v2',F=['./','index.html','app.js','form.js','kapal.js','posisi.js','form.docx','form.pdf','jszip.min.js','pdf-lib.min.js','manifest.webmanifest','logo-192.png','logo-512.png','logo-mask.png','fleetone.png','stempel-master-satu.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('dre-')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
