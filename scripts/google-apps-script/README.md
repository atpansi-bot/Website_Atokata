# Google Sheets as Walkthruism CMS Data-Entry Layer

Panduan integrasi Google Sheets sebagai lapisan entri data (*data-entry layer*) Walkthruism. Google Sheets digunakan murni untuk pengisian dan kurasi data, **bukan** sebagai database langsung di sisi browser (*browser-side database*). Seluruh data disinkronkan ke Walkthruism melalui webhook terautentikasi dan dikompilasi menjadi dataset statis berperforma tinggi.

---

## 22 Tab Entitas yang Didukung

Workbook Google Sheets dapat mencakup tab-tab berikut (nama tab tidak sensitif huruf besar/kecil):

1. **Games**: Data utama katalog game
2. **Publishers**: Penerbit game
3. **Developers**: Pengembang utama
4. **Studios**: Studio anak perusahaan / tim produksi
5. **Engines**: Game engine (Unreal, Unity, Decima, custom engine)
6. **Platforms**: Konsol dan sistem (PC, PS5, Switch, dsb.)
7. **Genres**: Klasifikasi genre game
8. **Tags**: Tag fitur dan mekanik
9. **Characters**: Database karakter
10. **Character_Abilities**: Skill, ultimate, dan pasif karakter
11. **Weapons**: Senjata dan perlengkapan
12. **Items**: Item, consumable, dan collectible
13. **Monsters**: Musuh standar dan elite
14. **Bosses**: Boss pertarungan
15. **Boss_Phases**: Multi-phase boss dengan HP threshold & mekanik
16. **Stages**: Stage, arena, dungeon, rute
17. **Guides**: Panduan dan walkthrough
18. **Reruns**: Jadwal rerun banner gacha / event
19. **Versions**: Riwayat versi dan patch notes
20. **Currency_Income**: Pemasukan mata uang gacha / in-game economy
21. **Tier list**: Klasifikasi peringkat karakter atau senjata
22. **Sources**: Sumber data dan tautan dokumentasi eksternal

---

## Fitur Utama Google Apps Script

1. **Pemetaan Berdasarkan Nama Header (Header-Name-Based Mapping)**:
   - Urutan kolom dapat dipindah-pindah secara bebas di spreadsheet tanpa merusak pembacaan data.
   - Variasi penamaan seperti `release_year`, `Release Year`, `Tahun Rilis` secara otomatis dinormalisasi.
2. **Keamanan Kredensial via `PropertiesService`**:
   - Webhook Secret dan Webhook URL disimpan dalam `PropertiesService.getScriptProperties()`.
   - Tidak ada token atau URL privat yang ditulis di dalam kode sumber (*source code*).
3. **Validasi Dasar Sebelum Pengiriman (Pre-flight Validation)**:
   - Memastikan baris data memiliki `id` atau `slug` dan `title`.
   - Menghentikan proses dan memberi tahu pengguna jika ditemukan kesalahan sebelum webhook dikirim.
4. **Error Handling & Retry Otomatis**:
   - Menangani kendala koneksi atau gangguan sementara dengan *exponential backoff* (retries hingga 3 kali).
   - Menghindari perulangan pada kesalahan otorisasi (401/403) atau data salah (400).
5. **Pemicu Sinkronisasi (Triggers)**:
   - Menu kustom spreadsheet: `Walkthruism CMS` -> `🚀 Sync All Data to Production`.
   - Pemicu otomatis harian berbasis waktu (*time-driven trigger*).

---

## Langkah Pemasangan di Google Sheets

1. **Buka Spreadsheet Google**:
   - Buat spreadsheet baru atau buka spreadsheet Walkthruism.
2. **Buka Script Editor**:
   - Klik menu **Extensions** > **Apps Script**.
3. **Salin Kode**:
   - Hapus kode default di `Code.gs`, lalu salin seluruh isi dari file `scripts/google-apps-script/Code.gs` ke editor tersebut.
   - Beri nama proyek, misalnya `Walkthruism CMS Sync`.
4. **Simpan**:
   - Tekan ikon disket atau `Ctrl + S`.
5. **Konfigurasi Secret melalui Dialog (PropertiesService)**:
   - Kembali ke tab Google Sheets, lalu refresh halaman.
   - Menu baru **Walkthruism CMS** akan muncul di bilah menu atas.
   - Klik **Walkthruism CMS** > **🔑 Configure Webhook & Secrets**.
   - Masukkan Webhook URL:
     ```
     https://<domain-anda>/api/walkthruism/sync-sheets
     ```
   - Masukkan Webhook Secret (token otorisasi rahasia Anda).
   - Nilai ini otomatis disimpan ke dalam `PropertiesService` spreadsheet Anda.
6. **Uji Validasi dan Sinkronisasi**:
   - Klik **Walkthruism CMS** > **🔍 Validate Data Only (Dry Run)** untuk memeriksa data.
   - Klik **Walkthruism CMS** > **🚀 Sync All Data to Production** untuk mengirim ke pipeline produksi.
