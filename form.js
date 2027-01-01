// Isi FM.TB.406B Rev 01 (MEI 2026) dan cara mengisinya ke Word (form.docx) dan PDF (form.pdf).
// Tipe baris: 'n' angka, 'lv' High/Medium/Low, 'vis' Normal/Berubah warna, 't' teks bebas, 'mk' masuk/keluar, 'gab' kiri dan kanan dalam satu kotak.
const LV=['High','Medium','Low'],VIS=['Normal','Berubah warna'],PROP=['Z-PELLER','REX-PELLER','DUCK PELLER'];
const BAGIAN=[
 {t:1,judul:'Pemeriksaan mesin induk',kol:['Kiri','Kanan'],baris:[['1.1','Jam kerja mesin induk (harian)','jam','n'],['1.2','Total jam kerja mesin induk','jam','n'],['1.3','Volume oli mesin (sumptank)','liter, sounding','gab'],['1.4','Tekanan oli pelumasan','kg/cm²','n'],['1.5','Tekanan pendingin air laut','kg/cm²','n'],['1.6','Temperatur pendingin air tawar','°C','n'],['1.7','Temperatur gas buang','°C','n']]},
 {t:2,judul:'Pemeriksaan mesin bantu',kol:['AE 1','AE 2','AE 3'],baris:[['2.1','Total jam kerja mesin bantu','jam','n'],['2.2','Level oli mesin','','lv'],['2.3','Tekanan oli pelumasan','kg/cm²','n'],['2.4','Tekanan pendingin air laut','kg/cm²','n'],['2.5','Tekanan pendingin air tawar','kg/cm²','n'],['2.6','Temperatur pendingin air laut','°C','n'],['2.7','Temperatur pendingin air tawar','°C','n'],['2.8','Temperatur gas buang','°C','n']]},
 {t:3,judul:'Gear box',kol:['GB. 1','GB. 2'],baris:[['3.1','Level oli','','lv'],['3.2','Tekanan oli gear box','kg/cm²','n'],['3.3','Tekanan oli clutch masuk','kg/cm²','n']]},
 {t:4,judul:'Kompresor',kol:['Kom. 1','Kom. 2'],baris:[['4.1','Level oli','','lv'],['4.2','Tekanan udara pengisian','kg/cm²','n'],['4.3','Temperatur sistem pendingin air laut','°C','n'],['4.4','Tekanan udara kontrol','kg/cm²','n'],['4.5','Lama waktu pengisian','tulis satuannya, misalnya 15 menit','t']]},
 {t:6,judul:'Sistem propulsi',kol:['Kiri','Kanan'],baris:[['6.1','Level oli pelumas','','lv'],['6.2','Visual kondisi oli pelumas','','vis'],['6.3','Tekanan oli pelumas','kg/cm²','n'],['6.4','Tekanan oli kemudi/hidrolik','kg/cm²','n'],['6.5','Suhu pendingin air laut','°C','mk']]}];
const TANGKI=['Tangki 1S','Tangki 1P','Tangki 2S','Tangki 2P','Tangki C','Tangki Harian P','Tangki Harian S'],OLI=['Medripal','Meditran','Hidrolik/Turalik','Masri RG 100','Lain-lain'];
const TTD={buat:'Dibuat Oleh',setuju:'Disetujui Oleh',tahu:'Diketahui Oleh'};
const BLN='Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ');

// Letak setiap isian di form.docx: [tabel, baris, sel]
const SEL={kapal:[0,0,1],tgl:[0,0,3],bln:[0,0,5],thn:[0,0,7],me:[0,1,1],ae1:[0,1,3],ae2:[0,1,5],ae3:[0,1,7],prop:[0,2,1],robawal:[5,3,0],bunker:[5,3,1],robakhir:[5,3,2],nbuat:[7,2,1],jbuat:[7,3,1],nsetuju:[7,2,3],ntahu:[7,2,5]};
for(const b of BAGIAN)b.baris.forEach(([no,,,tp],i)=>{const n=tp==='gab'?1:b.kol.length;for(let k=0;k<n;k++)SEL[`${no}|${k}`]=[b.t,3+i,3+k];SEL[no+'|ket']=[b.t,3+i,3+n]});
TANGKI.forEach((_,i)=>{SEL[`cm${i}`]=[5,3,3+i];SEL[`lt${i}`]=[5,4,3+i]});OLI.forEach((_,i)=>SEL[`oli${i}`]=[5,7,1+i]);

// Teks yang dicetak di setiap sel. Kalau kosong, tulisan asli form (cm, L, /, Masinis …) tetap ada.
function cetak(lap,kapal,tanggal){const v=k=>String(lap.v[k]??'').replace(/\s+/g,' ').trim(),sat=(k,s)=>v(k)?`${v(k)} ${s}`:s,[y,m,d]=tanggal.split('-');
 const o={kapal,tgl:String(+d),bln:BLN[m-1].toUpperCase(),thn:y,prop:v('prop')||PROP.join('/')+' *)',robawal:sat('robawal','L'),bunker:sat('bunker','L'),robakhir:sat('robakhir','L'),
  nbuat:(lap.ttd.buat?.nama||'').trim(),jbuat:(lap.ttd.buat?.jab||'').trim()||'Masinis …',nsetuju:(lap.ttd.setuju?.nama||'').trim(),ntahu:(lap.ttd.tahu?.nama||'').trim(),catatan:v('catatan')};
 for(const k of['me','ae1','ae2','ae3'])o[k]=v(k);
 for(const b of BAGIAN)for(const[no,,,tp]of b.baris){o[no+'|ket']=v(no+'|ket');const dua=(a,c)=>v(a)||v(c)?`${v(a)||'-'} / ${v(c)||'-'}`:'';
  if(tp==='gab')o[no+'|0']=dua(no+'|0',no+'|1');else b.kol.forEach((_,k)=>o[`${no}|${k}`]=tp==='mk'?dua(`${no}|${k}m`,`${no}|${k}k`)||'/':v(`${no}|${k}`))}
 TANGKI.forEach((_,i)=>{o[`cm${i}`]=sat(`cm${i}`,'cm');o[`lt${i}`]=sat(`lt${i}`,'L')});OLI.forEach((_,i)=>o[`oli${i}`]=v(`oli${i}`));return o}

/* ---------- Ukuran huruf: dikecilkan seperlunya supaya setiap isian tetap satu baris dan form tetap satu halaman ---------- */
const muat=(src,ada)=>ada()?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(new Error(src+' tidak ditemukan'))};document.head.append(s)});
const ambil=async f=>{const r=await fetch(f);if(!r.ok)throw new Error(f+' tidak ditemukan');return r.arrayBuffer()};
const GAYA=p=>p.b?(p.i?'TimesRomanBoldItalic':'TimesRomanBold'):(p.i?'TimesRomanItalic':'TimesRoman');
async function hurufPdf(d){const F={};for(const g of['TimesRoman','TimesRomanBold','TimesRomanBoldItalic','TimesRomanItalic'])F[g]=await d.embedFont(PDFLib.StandardFonts[g]);
 const ada=new Set(F.TimesRoman.getCharacterSet());
 // Huruf yang tidak ada di font PDF (misalnya emoji) dibuang
 F.bersih=s=>[...String(s).normalize('NFC').replace(/≥/g,'>=').replace(/≤/g,'<=').replace(/℃/g,'°C')].map(c=>ada.has(c.codePointAt(0))?c:[...c.normalize('NFKD')].filter(k=>ada.has(k.codePointAt(0))).join('')).join('');
 F.pas=(s,p)=>{const w=F[GAYA(p)].widthOfTextAtSize(F.bersih(s),1);return Math.max(4,Math.min(p.z,Math.floor(2*(p.w-1)/(w||1))/2))};
 // Tipe mesin yang panjang dibagi dua baris supaya tetap terbaca di kotak yang sempit
 F.dua=(k,s,p)=>{if(!/^(me|ae\d)$/.test(k)||F.pas(s,p)>=6)return null;const q=s.split(' ');let b=null;for(let i=1;i<q.length;i++){const L=[q.slice(0,i).join(' '),q.slice(i).join(' ')],z=Math.min(5.5,...L.map(x=>F.pas(x,p)));if(!b||z>b.z)b={L,z}}return b};return F}
const PITCH=5,STEMPEL=60; // jarak dua baris dan garis tengah stempel, dalam pt

const JUDUL=(i,n)=>'FOTO ENGINE LOGBOOK'+(n>1?` (${i+1} dari ${n})`:'');
async function buatPdf(lap,kapal,tanggal,foto=[]){await muat('pdf-lib.min.js',()=>window.PDFLib);
 const d=await PDFLib.PDFDocument.load(await ambil('form.pdf')),F=await hurufPdf(d),h=d.getPage(0),o=cetak(lap,kapal,tanggal);
 for(const k in o){const p=POSISI[k],s=F.bersih(o[k]);if(!s)continue;const f=F[GAYA(p)],dua=F.dua(k,s,p);if(dua){dua.L.forEach((t,i)=>h.drawText(t,{x:p.x,y:p.y+p.z*.33+(i?-1:1)*PITCH/2-dua.z*.33,size:dua.z,font:f}));continue}const z=F.pas(s,p),w=f.widthOfTextAtSize(s,z);h.drawText(s,{x:p.a==='c'?p.x-w/2:p.a==='r'?p.x-w:p.x,y:p.y+(p.z-z)*.3,size:z,font:f})}
 const cap=DATA[kapal]?.stempel;if(cap){const p=POSISI.stempel,im=await d.embedPng(await ambil(cap.file)),w=STEMPEL*cap.w/cap.h;h.drawImage(im,{x:p.x-w/2,y:p.y-STEMPEL/2,width:w,height:STEMPEL,blendMode:PDFLib.BlendMode.Multiply})}
 for(const j in TTD){const t=lap.ttd[j];if(!t?.foto)continue;const p=POSISI['ttd_'+j],k=Math.min(p.w/t.w,p.h/t.h),im=await d.embedPng(t.foto);h.drawImage(im,{x:p.x-t.w*k/2,y:p.y-t.h*k/2,width:t.w*k,height:t.h*k})}
 // Foto Engine Logbook: satu foto per halaman, dengan kepala form yang sama
 if(foto.length){const H=h.getHeight(),L=h.getWidth(),[kop]=await d.embedPages([(await PDFLib.PDFDocument.load(await ambil('form.pdf'))).getPage(0)],[{left:0,bottom:H-75,right:L,top:H}]);
  for(const[i,f]of foto.entries()){const g=d.addPage([L,H]),s=JUDUL(i,foto.length),im=await d.embedJpg(f.foto),k=Math.min(523/f.w,670/f.h);g.drawPage(kop,{x:0,y:H-75});g.drawText(s,{x:(L-F.TimesRomanBold.widthOfTextAtSize(s,11))/2,y:H-98,size:11,font:F.TimesRomanBold});g.drawImage(im,{x:(L-f.w*k)/2,y:H-110-f.h*k,width:f.w*k,height:f.h*k})}}
 const hal=d.getPages();hal.forEach((g,i)=>{const b=[['Hal ',0],[String(i+1),1],[' dari ',0],[String(hal.length),1]].map(([s,t])=>{const f=t?F.TimesRomanBold:F.TimesRoman;return{s,f,w:f.widthOfTextAtSize(s,10)}});let x=POSISI.hal.x-b.reduce((a,q)=>a+q.w,0)/2;for(const q of b){g.drawText(q.s,{x,y:POSISI.hal.y,size:10,font:q.f});x+=q.w}});
 d.setTitle(`Daily Report Engine ${kapal} ${tanggal}`);return new Blob([await d.save()],{type:'application/pdf'})}

const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
async function buatWord(lap,kapal,tanggal,foto=[],teksUji){await Promise.all([muat('jszip.min.js',()=>window.JSZip),muat('pdf-lib.min.js',()=>window.PDFLib)]);
 const F=await hurufPdf(await PDFLib.PDFDocument.create()),zip=await JSZip.loadAsync(await ambil('form.docx')),path='word/document.xml',doc=new DOMParser().parseFromString(await zip.file(path).async('string'),'application/xml');
 const anak=(n,t)=>[...n.children].filter(c=>c.namespaceURI===W&&c.localName===t),satu=(n,t)=>anak(n,t)[0],el=(n,a={})=>{const e=doc.createElementNS(W,'w:'+n);for(const i in a)e.setAttributeNS(W,'w:'+i,a[i]);return e};
 const body=satu(doc.documentElement,'body'),T=anak(body,'tbl'),sel=([t,r,c])=>anak(anak(T[t],'tr')[r],'tc')[c],o=teksUji||cetak(lap,kapal,tanggal);
 const run=(p,s,z,tebal)=>{const r=el('r'),rp=(satu(satu(p,'pPr'),'rPr')).cloneNode(true),t=el('t');satu(rp,'u')?.remove();if(tebal===false)satu(rp,'b')?.remove();
  for(const n of['sz','szCs'])satu(rp,n)?.setAttributeNS(W,'w:val',Math.round(z*2));t.textContent=s.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'');t.setAttribute('xml:space','preserve');r.append(rp,t);p.append(r)};
 const ukuran=k=>window.POSISI?.[k]&&!teksUji?F.pas(o[k],POSISI[k]):null,z0=p=>+satu(satu(satu(p,'pPr'),'rPr'),'sz').getAttributeNS(W,'val')/2;
 for(const k in SEL){const p=satu(sel(SEL[k]),'p');
  if(k==='prop'&&!teksUji&&!lap.v.prop)continue;const miring=k==='prop';
  anak(p,'r').forEach(r=>r.remove());if(!o[k])continue;const dua=!teksUji&&F.dua(k,F.bersih(o[k]),POSISI[k]);
  if(dua){run(p,dua.L[0],dua.z);const r=p.lastElementChild,t=el('t');r.append(el('br'),t);t.textContent=dua.L[1];const q=satu(p,'pPr');satu(q,'spacing')?.remove();(satu(q,'jc')||satu(q,'rPr')).before(el('spacing',{before:0,after:0,line:PITCH*20,lineRule:'exact'}));continue}
  run(p,o[k],ukuran(k)||z0(p));
  if(miring){const rp=satu(p.lastElementChild,'rPr');satu(rp,'b').after(el('i'))}}
 if(o.catatan){const p=anak(body,'p').find(p=>/^Catatan/.test(p.textContent));run(p,' '+o.catatan,ukuran('catatan')||z0(p),false)}
 let rels='',nf=0;
 const gambar=(t,lebar,tinggi,nama)=>{const id=++nf,ext=t.foto.startsWith('data:image/png')?'png':'jpg',k=Math.min(lebar/t.w,tinggi/t.h),cx=Math.round(t.w*k),cy=Math.round(t.h*k);zip.file(`word/media/isi${id}.${ext}`,t.foto.split(',')[1],{base64:true});rels+=`<Relationship Id="rIdIsi${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/isi${id}.${ext}"/>`;
  const x=`<w:r xmlns:w="${W}"><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${3000+id}" name="${nama}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${3000+id}" name="isi${id}.${ext}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rIdIsi${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  return doc.importNode(new DOMParser().parseFromString(x,'application/xml').documentElement,true)};
 for(const j in TTD){const t=lap.ttd[j];if(!t?.foto)continue;const tc=sel([7,1,Object.keys(TTD).indexOf(j)]),ps=anak(tc,'p');ps.slice(1).forEach(p=>p.remove());const p=ps[0],q=satu(p,'pPr');
  if(!satu(q,'jc'))satu(q,'rPr').before(el('jc',{val:'center'}));
  p.append(gambar(t,1500000,410000,TTD[j]))}
 // Stempel ditambatkan di paragraf tepat di atas tabel tanda tangan, di belakang tulisan, supaya tinggi baris form tidak berubah
 const cap=DATA[kapal]?.stempel;if(cap&&!teksUji){const b=new Uint8Array(await ambil(cap.file));let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));
  const r=gambar({foto:'data:image/png;base64,'+btoa(s),w:cap.w,h:cap.h},1e9,STEMPEL*12700,'Stempel '+kapal),il=r.getElementsByTagName('wp:inline')[0],cx=+il.firstElementChild.getAttribute('cx'),ns=il.namespaceURI,
   w=(n,a={},...k)=>{const e=doc.createElementNS(ns,'wp:'+n);for(const i in a)e.setAttribute(i,a[i]);e.append(...k);return e},letak=(n,dari,x)=>{const o=w('posOffset');o.textContent=Math.round(x);return w(n,{relativeFrom:dari},o)},[uk,pr,gr]=il.children;
  il.replaceWith(w('anchor',{distT:0,distB:0,distL:0,distR:0,simplePos:0,relativeHeight:2,behindDoc:1,locked:0,layoutInCell:1,allowOverlap:1},w('simplePos',{x:0,y:0}),letak('positionH','page',POSISI.stempel.x*12700-cx/2),letak('positionV','paragraph',(POSISI.stempel.dy-STEMPEL/2)*12700),uk,w('wrapNone'),pr,gr));
  T[7].previousElementSibling.append(r)}
 const akhir=satu(body,'sectPr');
 foto.forEach((f,i)=>{for(const jd of[1,0]){const p=el('p'),q=el('pPr');if(jd)q.append(el('keepNext'),el('pageBreakBefore'));q.append(el('spacing',{before:0,after:jd?120:0}),el('jc',{val:'center'}));p.append(q);
   if(jd){const r=el('r'),rp=el('rPr'),t=el('t');rp.append(el('rFonts',{ascii:'Times New Roman',hAnsi:'Times New Roman',cs:'Times New Roman'}),el('b'),el('sz',{val:22}));t.textContent=JUDUL(i,foto.length);r.append(rp,t);p.append(r)}else p.append(gambar(f,6640000,8380000,JUDUL(i,foto.length)));akhir.before(p)}});
 zip.file(path,new XMLSerializer().serializeToString(doc));
 if(nf){const rp='word/_rels/document.xml.rels',ct='[Content_Types].xml',ty=await zip.file(ct).async('string');zip.file(rp,(await zip.file(rp).async('string')).replace('</Relationships>',rels+'</Relationships>'));
  const baru=[['jpg','jpeg'],['png','png']].filter(([x])=>!new RegExp(`Extension="${x}"`,'i').test(ty)).map(([x,m])=>`<Default Extension="${x}" ContentType="image/${m}"/>`).join('');zip.file(ct,ty.replace(/(<Types[^>]*>)/,'$1'+baru))}
 for(const k in zip.files)if(zip.files[k].dir)delete zip.files[k];
 return zip.generateAsync({type:'blob',compression:'DEFLATE',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
