const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n2=x=>String(x).padStart(2,'0'),kini=()=>{const d=new Date();return`${d.getFullYear()}-${n2(d.getMonth()+1)}-${n2(d.getDate())}`},panjang=t=>{const[y,m,d]=t.split('-');return`${+d} ${BLN[m-1]} ${y}`};
const sah=t=>/^\d{4}-\d\d-\d\d$/.test(t||'')&&!isNaN(new Date(t+'T00:00'))&&+t.slice(8)===new Date(t+'T00:00').getDate();
let db,lap=null,foto=[],ctx=null,pasang=null;

/* ---------- Penyimpanan: satu laporan per kapal per tanggal, hanya di HP ini ---------- */
const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function buka(){const r=indexedDB.open('daily-report-engine',1);r.onupgradeneeded=()=>{r.result.createObjectStore('laporan');r.result.createObjectStore('foto')};db=await req(r)}
const st=(n='laporan')=>db.transaction(n).objectStore(n),rentang=k=>IDBKeyRange.bound(k+'|',k+'|\uffff');
function tulis(fn,n='laporan'){return new Promise((ok,no)=>{const t=db.transaction(n,'readwrite');fn(t.objectStore(n));t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)})}
const galat=x=>pesan(x?.name==='QuotaExceededError'?'Penyimpanan HP penuh. Hapus laporan lama yang sudah dikirim.':'Gagal menyimpan: '+(x?.message||x));
const simpan=()=>tulis(s=>s.put(lap,ctx.key)).catch(galat);
let pt;function pesan(m){const p=$('#pesan');p.textContent=m;p.hidden=false;clearTimeout(pt);pt=setTimeout(()=>p.hidden=true,4000)}
async function semua(k){const s=st(),[a,b]=await Promise.all([req(s.getAllKeys(rentang(k))),req(s.getAll(rentang(k)))]);return a.map((x,i)=>({tgl:x.split('|')[1],lap:b[i]}))}

/* ---------- Kelengkapan ---------- */
const ada=k=>!!String(lap.v[k]??'').trim(),kolom=(b,[no,,,tp])=>b.kol.flatMap((_,k)=>tp==='mk'?[`${no}|${k}m`,`${no}|${k}k`]:[`${no}|${k}`]);
const BARIS=BAGIAN.flatMap(b=>b.baris.map(r=>({no:r[0],k:kolom(b,r)})));
const terisi=()=>BARIS.filter(r=>r.k.some(ada)).length;

/* ---------- Halaman ---------- */
const kepala=(j,p,balik)=>`<div class="top">${balik!=null?`<button data-ke="${e(balik)}">‹ Kembali</button>`:''}<h1>${e(j)}</h1><p>${p}</p></div>`;
const hKapal=()=>kepala('Daily Report Engine','Pemeriksaan Harian Kapal (FM.TB.406B), bisa diisi tanpa internet.')+
 `<h2>Pilih kapal</h2>${KAPAL.map(k=>`<button class="nav" data-ke="${e(k)}"><span><b>${e(k)}</b></span></button>`).join('')}
 <button class="b alt" id="pasang"${pasang?'':' hidden'}>Pasang aplikasi</button><img src="fleetone.png" alt="Developed by FleetOne" width="800" height="316" style="display:block;width:min(60vw,220px);height:auto;margin:28px auto 0;mix-blend-mode:multiply"><p class="mut" style="text-align:center">versi 2</p>`;
async function hDaftar(k){const L=(await semua(k)).reverse();
 return kepala(k,'Satu laporan untuk satu hari.','')+`<div class="it" style="margin-top:0"><label style="margin:0">Tanggal laporan<input type="date" id="tbaru" value="${kini()}"></label><button class="b" id="buka">Isi laporan</button></div>
 <h2>Laporan tersimpan di HP ini</h2>${L.map(x=>{const n=Object.keys(TTD).filter(j=>x.lap.ttd?.[j]?.foto).length;return`<button class="nav" data-ke="${e(k)}/${x.tgl}"><span><b>${panjang(x.tgl)}</b></span><span class="tag${n===NT?' ok':''}">${n===NT?'Lengkap':`Tanda tangan ${n} / ${NT}`}</span></button>`}).join('')||'<p class="mut" style="margin-top:8px">Belum ada laporan.</p>'}`}

const JAB={setuju:'KKM',tahu:'Nakhoda'},NT=Object.keys(TTD).length;
const TETAP=['me','ae1','ae2','ae3','prop'];
const pilih=(k,opsi,label)=>`<label>${label}<select data-k="${k}"><option value="">Pilih</option>${opsi.map(o=>`<option${lap.v[k]===o?' selected':''}>${o}</option>`).join('')}</select></label>`;
const kotak=(k,label,x='',mx=14)=>`<label>${label}<input data-k="${k}" value="${e(lap.v[k])}" autocomplete="off" maxlength="${mx}" ${x}></label>`,ANGKA='inputmode="decimal"';
async function hIsi(k,tgl){const fk=rentang(`${k}|${tgl}`),tf=st('foto'),[ka,fa]=await Promise.all([req(tf.getAllKeys(fk)),req(tf.getAll(fk))]);foto=ka.map((x,i)=>({k:x,...fa[i]}));
 const L=await semua(k),lama=L.find(x=>x.tgl===tgl),seb=L.filter(x=>x.tgl<tgl).pop()||(lama?null:L.filter(x=>x.tgl>tgl)[0]);
 lap=lama?.lap||{v:{},ttd:{}};
 // Laporan baru: data tetap kapal dan nama penanda tangan disalin dari laporan terdekat, tanda tangannya tidak
 if(!lama&&seb){for(const t of TETAP)if(seb.lap.v[t])lap.v[t]=seb.lap.v[t];for(const j in TTD){const{nama,jab}=seb.lap.ttd[j]||{};if(nama||jab)lap.ttd[j]={nama,jab}}}
 // Data tetap dari kapal.js mengisi kolom yang masih kosong, kecuali laporan sudah ditandatangani
 const D=DATA[k]||{};if(!teken().length)for(const t of TETAP)if(D[t]&&(!lama||!lap.v[t]))lap.v[t]=D[t];
 const acuan=(t,ks)=>{if(!seb||seb.tgl>tgl)return'';const v=ks.map(x=>seb.lap.v[x]||'-');return v.every(x=>x==='-')?'':`<p class="mut">${t} ${panjang(seb.tgl)}: ${e(v.join(' | '))}</p>`};
 const baris=(b,r)=>{const[no,nm,sat,tp]=r,g=b.kol.length===3?'two tiga':'two';
  const isi=b.kol.map((c,i)=>{const id=`${no}|${i}`;return tp==='lv'?pilih(id,LV,c):tp==='vis'?pilih(id,VIS,c):tp==='mk'?kotak(id+'m',c+' masuk',ANGKA,8)+kotak(id+'k',c+' keluar',ANGKA,8):kotak(id,c,tp==='t'?'':ANGKA)}).join('');
  return`<section class="it" data-no="${no}"><h3 style="margin:0">${no} ${nm}${sat?` <small>(${sat})</small>`:''}</h3><div class="${g}">${isi}</div>${no==='1.2'||no==='2.1'?acuan('Laporan',kolom(b,r)):''}${kotak(no+'|ket','Keterangan','',34)}</section>`};
 const bagian=b=>`<h2>${b.t}. ${b.judul}</h2>${b.baris.map(r=>baris(b,r)).join('')}`;
 return kepala('Daily Report Engine',`${e(k)}, ${panjang(tgl)}`,k)+
 `<div class="it" style="margin-top:0">${kotak('me','Tipe ME','autocapitalize="characters"',24)}${[1,2,3].map(i=>kotak('ae'+i,'Tipe AE '+i,'autocapitalize="characters"',24)).join('')}${pilih('prop',PROP,'Sistem propulsi')}</div>
 ${BAGIAN.slice(0,4).map(bagian).join('')}
 <h2>5. ROB</h2><div class="it"><h3 style="margin:0">Bahan bakar <small>(liter)</small></h3><div class="two tiga">${kotak('robawal','Total ROB awal',ANGKA)}${kotak('bunker','Volume bunker',ANGKA)}${kotak('robakhir','Total ROB akhir',ANGKA)}</div>${acuan('ROB akhir',['robakhir'])}</div>
 <div class="it"><h3 style="margin:0">Hasil sounding</h3>${TANGKI.map((t,i)=>`<div class="two">${kotak('cm'+i,t+' <small>(cm)</small>',ANGKA,8)}${kotak('lt'+i,t+' <small>(liter)</small>',ANGKA,10)}</div>`).join('')}</div>
 <div class="it"><h3 style="margin:0">Oli pelumas <small>(liter)</small></h3><div class="two">${OLI.map((t,i)=>kotak('oli'+i,t,ANGKA)).join('')}</div></div>
 ${bagian(BAGIAN[4])}
 <h2>Catatan</h2><div class="it">${kotak('catatan','Catatan tambahan, boleh dikosongkan','',110)}</div>
 <h2>Foto Engine Logbook</h2><div class="it"><p class="mut">Foto dari Kamera diberi tanggal dan jam otomatis. Foto dari Galeri tidak diubah.</p><div class="two"><div class="btn alt">📷 Kamera<input type="file" accept="image/*" capture="environment" data-foto="kamera" aria-label="Kamera untuk foto Engine Logbook"></div><div class="btn alt">🖼️ Galeri<input type="file" accept="image/*" multiple data-foto="galeri" aria-label="Galeri untuk foto Engine Logbook"></div></div><div class="ft"></div></div>
 <h2>Tanda tangan</h2><p class="mut" style="margin-top:8px">Isi laporan dulu sampai selesai. Kalau isi laporan diubah, tanda tangan terhapus dan harus diulang.</p>
 ${Object.entries(TTD).map(([j,n])=>{const v=lap.ttd[j]||{};return`<div class="it" data-t="${j}"><h3 style="margin:0">${n}${JAB[j]?` <small>(${JAB[j]})</small>`:''}</h3><label>Nama<input data-tf="nama" value="${e(v.nama)}" autocomplete="off" autocapitalize="words" maxlength="40"></label>${j==='buat'?`<label>Jabatan<input data-tf="jab" value="${e(v.jab)}" placeholder="Masinis II" autocomplete="off" autocapitalize="words" maxlength="30"></label>`:''}${j==='tahu'&&D.stempel?`<p class="mut" style="margin-top:10px">Stempel kapal tercetak otomatis di kolom ini.</p><img src="${D.stempel.file}" alt="Stempel ${e(k)}" style="display:block;height:110px;margin:6px auto 0">`:''}<div class="tt"></div></div>`}).join('')}
 <div class="bar"><p class="mut" id="stat"></p><div class="two"><button class="b" id="word" style="margin-top:4px">Unduh Word</button><button class="b" id="pdf" style="margin-top:4px">Unduh PDF</button></div></div><button class="b alt" id="hapus" style="color:#b3261e;border-color:#b3261e">Hapus laporan ini</button>`}

/* ---------- Foto Engine Logbook ---------- */
function gFoto(){$('.ft').innerHTML=foto.map((f,i)=>`<div><img src="${f.foto}" alt="Foto Engine Logbook ${i+1}"><button class="k" data-hf="${f.k}">Hapus</button></div>`).join('')}
async function kecilkan(file,cap){const u=URL.createObjectURL(file),im=new Image();im.src=u;try{await im.decode()}catch{throw new Error('Foto tidak bisa dibuka.')}finally{URL.revokeObjectURL(u)}
 // 2000 piksel supaya tulisan logbook tetap terbaca
 const k=Math.min(1,2000/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas'),w=c.width=Math.round(im.naturalWidth*k),h=c.height=Math.round(im.naturalHeight*k),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(im,0,0,w,h);
 if(cap){const z=Math.round(Math.min(w,h)*.04);g.font=`600 ${z}px system-ui,sans-serif`;const l=g.measureText(cap).width+z*1.2,t=z*1.7;g.fillStyle='rgba(1,12,40,.75)';g.fillRect(w-l,h-t,l,t);g.fillStyle='#ffc400';g.textBaseline='middle';g.fillText(cap,w-l+z*.6,h-t/2)}
 return{foto:c.toDataURL('image/jpeg',.8),w,h}}
async function tambahFoto(files,kamera){const c=ctx,l=lap;let i=0;
 for(const file of files){try{pesan('Menyimpan foto…');const d=new Date(),tg=`${n2(d.getDate())}-${n2(d.getMonth()+1)}-${d.getFullYear()}`,jam=`${n2(d.getHours())}:${n2(d.getMinutes())}`,f=await kecilkan(file,kamera?`${tg}  ${jam}`:null),k=`${c.key}|${Date.now()}${n2(i++)}`;
  await tulis(s=>s.put(f,k),'foto');
  if(ctx===c){foto.push({k,...f});batalTtd();simpan();gFoto();status()}else{for(const j in l.ttd){const{nama,jab}=l.ttd[j];l.ttd[j]={nama,jab}}await tulis(s=>s.put(l,c.key))}
  pesan(kamera?'Foto tersimpan, salinannya ada di folder Download':'Foto tersimpan');
  if(kamera)unduh(await(await fetch(f.foto)).blob(),`ENGINE LOGBOOK ${c.kapal} ${tg} ${jam.replace(':','')}${n2(d.getSeconds())}.jpg`)}catch(x){x instanceof DOMException?galat(x):pesan(x.message)}}}

/* ---------- Tanda tangan ---------- */
const teken=()=>Object.keys(TTD).filter(j=>lap.ttd[j]?.foto);
function gTtd(){$$('[data-t]').forEach(c=>{const v=lap.ttd[c.dataset.t];c.classList.toggle('ok',!!v?.foto);$('.tt',c).innerHTML=v?.foto?`<img src="${v.foto}" alt="Tanda tangan ${e(v.nama)}"><button class="k" data-ht>Hapus tanda tangan</button>`:'<button class="b alt" data-tt>✍️ Tanda tangan</button>'})}
// Tanda tangan hanya berlaku untuk isi yang dilihat saat ditandatangani
function batalTtd(j=teken()){j=j.filter(x=>lap.ttd[x]?.foto);if(!j.length)return;for(const x of j){const{nama,jab}=lap.ttd[x];lap.ttd[x]={nama,jab}}gTtd();pesan('Isi berubah, tanda tangan dihapus. Tanda tangani lagi setelah selesai.')}
const pad=$('#pad'),kv=$('#pad canvas');let garis=[],padJ='';
function lukis(g){g.lineWidth=3;g.lineCap=g.lineJoin='round';g.strokeStyle='#0b1f5c';for(const p of garis){g.beginPath();g.moveTo(...p[0]);if(p.length===1)g.lineTo(p[0][0]+.1,p[0][1]);for(let i=1;i<p.length;i++){const a=p[i],b=p[i+1]||a;g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}g.stroke()}}
function gPad(){const r=kv.getBoundingClientRect(),s=devicePixelRatio||1;kv.width=r.width*s;kv.height=r.height*s;const g=kv.getContext('2d');g.scale(s,s);lukis(g)}
function bukaPad(j){const v=lap.ttd[j]??={};if(!v.nama?.trim()){pesan('Isi nama dulu, lalu tanda tangan.');$(`[data-t=${j}] [data-tf=nama]`).focus();return}
 padJ=j;garis=[];$('#pad p').textContent=`${TTD[j]}${JAB[j]?` (${JAB[j]})`:''}: ${v.nama.trim()}`;$('#padpesan').textContent='Tanda tangan dengan jari di kotak putih.';pad.showModal();gPad()}
function simpanPad(){const t=garis.flat(),x=t.map(p=>p[0]),y=t.map(p=>p[1]),x0=Math.min(...x)-4,y0=Math.min(...y)-4,w=Math.max(...x)-x0+4,h=Math.max(...y)-y0+4;
 if(t.length<5||Math.max(w,h)<40){$('#padpesan').textContent='Tanda tangan belum terlihat jelas. Coba lagi.';return}
 const s=Math.min(3,900/w,500/h),c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);const g=c.getContext('2d');g.scale(s,s);g.translate(-x0,-y0);lukis(g);
 Object.assign(lap.ttd[padJ],{foto:c.toDataURL('image/png'),w:c.width,h:c.height});simpan();pad.close();gTtd();status();pesan('Tanda tangan tersimpan')}
{let p=null;const di=ev=>{const r=kv.getBoundingClientRect();return[ev.clientX-r.left,ev.clientY-r.top]};
 kv.addEventListener('pointerdown',ev=>{if(p)return;ev.preventDefault();kv.setPointerCapture(ev.pointerId);p={id:ev.pointerId,g:[di(ev)]};garis.push(p.g);gPad()});
 kv.addEventListener('pointermove',ev=>{if(ev.pointerId!==p?.id)return;const c=ev.getCoalescedEvents?.()||[];p.g.push(...(c.length?c:[ev]).map(di));gPad()});
 for(const n of['pointerup','pointercancel'])kv.addEventListener(n,ev=>{if(ev.pointerId===p?.id)p=null});
 pad.addEventListener('close',()=>p=null);
 addEventListener('resize',()=>pad.open&&gPad());
 $('#padulang').onclick=()=>{garis=[];gPad()};$('#padbatal').onclick=()=>pad.close();$('#padsimpan').onclick=simpanPad}

const rute=()=>location.hash.slice(2).split('/').map(decodeURIComponent);
let giliran=0;
async function gambar(){const g=++giliran,[k,t]=rute(),kapal=KAPAL.includes(k)?k:null;ctx=null;pad.close();
 const isi=kapal&&sah(t),h=isi?await hIsi(kapal,t):kapal?await hDaftar(kapal):hKapal();
 if(g!==giliran)return;$('#isi').innerHTML=h;scrollTo(0,0);if(isi){ctx={kapal,tgl:t,key:`${kapal}|${t}`};gTtd();gFoto();status()}}
function status(){for(const r of BARIS)$(`[data-no="${r.no}"]`).classList.toggle('ok',r.k.some(ada));
 $('#stat').textContent=`${terisi()} dari ${BARIS.length} pemeriksaan sudah diisi, ${foto.length} foto. Tanda tangan ${teken().length} dari ${NT}`}
function unduh(blob,nama){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nama.replace(/[\\/:*?"<>|]+/g,'-');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}

/* ---------- Kejadian ---------- */
document.addEventListener('input',ev=>{const t=ev.target;if(!ctx)return;
 if(t.dataset.tf){const j=t.closest('[data-t]').dataset.t;(lap.ttd[j]??={})[t.dataset.tf]=t.value;batalTtd([j])}
 else if(t.dataset.k){lap.v[t.dataset.k]=t.value;batalTtd()}else return;simpan();status()});
document.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.foto&&ctx){const f=[...t.files];t.value='';if(f.length)tambahFoto(f,t.dataset.foto==='kamera');return}
 if(ctx&&/^1\.1\|\d$/.test(t.dataset.k||'')&&+t.value.replace(',','.')>24)pesan('Jam kerja harian lebih dari 24 jam. Cek lagi angkanya.')});
let siap=0;
document.addEventListener('click',async ev=>{const t=ev.target.closest('button');if(!t)return;
 if(t.dataset.ke!=null){location.hash='#/'+t.dataset.ke.split('/').map(encodeURIComponent).join('/');return}
 if(t.id==='pasang'){t.hidden=true;await pasang?.prompt();pasang=null;return}
 if(t.id==='buka'){const v=$('#tbaru').value;if(sah(v))location.hash=`#/${encodeURIComponent(rute()[0])}/${v}`;else pesan('Pilih tanggal dulu.');return}
 if(!ctx)return;
 if('tt'in t.dataset)bukaPad(t.closest('[data-t]').dataset.t);
 if('ht'in t.dataset){const j=t.closest('[data-t]').dataset.t,{nama,jab}=lap.ttd[j];lap.ttd[j]={nama,jab};simpan();gTtd();status()}
 if(t.dataset.hf){if(t.dataset.y!=='1'){t.dataset.y='1';t.textContent='Yakin?';setTimeout(()=>{t.dataset.y='';t.textContent='Hapus'},3000);return}
  try{await tulis(s=>s.delete(t.dataset.hf),'foto');foto=foto.filter(f=>f.k!==t.dataset.hf);batalTtd();simpan();gFoto();status()}catch(x){galat(x)}}
 if(t.id==='hapus'){if(!siap){siap=1;t.textContent='Ketuk lagi untuk menghapus laporan dan foto';setTimeout(()=>{siap=0;t.textContent='Hapus laporan ini'},3500);return}
  siap=0;const{key,kapal}=ctx;try{await tulis(s=>s.delete(key));await tulis(s=>s.delete(rentang(key)),'foto');location.hash='#/'+encodeURIComponent(kapal);pesan('Laporan dihapus')}catch(x){galat(x)}}
 if(t.id==='word'||t.id==='pdf'){const{kapal,tgl}=ctx,pdf=t.id==='pdf',nm=pdf?'PDF':'Word';t.disabled=true;t.textContent='Membuat…';
  try{const b=await(pdf?buatPdf:buatWord)(lap,kapal,tgl,foto);unduh(b,`FM.TB.406B DAILY REPORT ENGINE_${kapal} ${tgl.split('-').reverse().join('-')}.${pdf?'pdf':'docx'}`);pesan(`Laporan ${nm} diunduh ke folder Download`)}
  catch(x){pesan(`Gagal membuat ${nm}: `+x.message)}finally{t.disabled=false;t.textContent='Unduh '+nm}}
});
addEventListener('hashchange',()=>gambar().catch(galat));
addEventListener('beforeinstallprompt',x=>{x.preventDefault();pasang=x;const b=$('#pasang');if(b)b.hidden=false});
(async()=>{try{await buka();await gambar();navigator.storage?.persist?.()}catch(x){$('#isi').innerHTML=`<div class="top"><h1>Aplikasi tidak bisa menyimpan data</h1><p>Buka lewat Chrome biasa, bukan mode penyamaran. (${e(x.message)})</p></div>`}
 if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})})();
