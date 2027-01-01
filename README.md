# Daily Report Engine (PWA), developed by FleetOne

Crew mengisi Pemeriksaan Harian Kapal (FM.TB.406B Rev 01) dari HP tanpa internet.
Alur: kapal > tanggal > isi > foto Engine Logbook > tanda tangan > unduh Word atau PDF.

## Memasang (sama seperti PMS 2027)
1. Buat repository publik BARU di GitHub, misalnya `Daily-Report-Engine`. Jangan pakai repository aplikasi lain, karena nama filenya sama dan akan tertimpa.
2. Ekstrak zip ini, lalu unggah semua isinya (bukan zip-nya) lewat Add file > Upload files > Commit changes.
3. Settings > Pages > Branch: main > Save. Tunggu beberapa menit.
4. Buka alamatnya di Chrome HP saat online, tekan Pasang aplikasi.

Aplikasi, form kosong, nama kapal, dan gambar stempel ikut publik di repository. Isian, foto, dan tanda tangan hanya tersimpan di HP masing-masing.

## Aturan
- Satu laporan per kapal per tanggal. Tipe mesin, sistem propulsi, dan nama penanda tangan disalin dari laporan sebelumnya. Tanda tangannya tidak.
- Tanda tangan: Dibuat Oleh, Disetujui Oleh (KKM), dan Diketahui Oleh (Nakhoda).
- TB.MASTER SATU: tipe ME dan AE terisi otomatis, dan stempel kapal selalu tercetak di kolom Nakhoda, termasuk sebelum Nakhoda tanda tangan.
- Tanda tangan terhapus kalau isi laporan atau foto diubah.
- Foto dari Kamera diberi tanggal dan jam, dan salinannya masuk folder Download. Foto Galeri tidak diubah. Setiap foto menjadi satu halaman di belakang form.
- Huruf isian yang panjang dikecilkan supaya form tetap satu halaman.

## Memperbarui
Ubah berkas, naikkan `dre-v2` di sw.js, unggah, buka saat online, tutup, buka lagi.
- Tambah kapal: tambah satu baris di kapal.js. Tipe mesin dan stempel per kapal juga diatur di sana (DATA). Berkas stempel baru harus ditambah ke daftar di sw.js.
- Ganti revisi form: form.docx, form.pdf, dan posisi.js harus diganti bersamaan.
- PDF dibuat dengan pdf-lib, Word dengan JSZip (keduanya lisensi MIT).
