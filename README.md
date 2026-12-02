# LinguaPath — Prototipe Website Kursus Bahasa Asing

LinguaPath adalah prototipe multi-page website pembelajaran bahasa. Project menggunakan HTML5, CSS3, JavaScript Vanilla, jQuery, dan Bootstrap 3.4.1.

## Menjalankan project

1. Ekstrak folder 
2. Buka folder tersebut di Visual Studio Code.
3. Jalankan `index.html` menggunakan ekstensi Live Server.
4. Internet diperlukan untuk memuat CDN Bootstrap, Bootstrap Icons, jQuery, dan Google Fonts. File video mini lesson tersedia secara lokal.

## Role pengguna

Website mengikuti kebutuhan proyek dengan dua role saja:

- **User**: masuk melalui tombol Continue with Google (akun demo Andi Pratama), mengakses kursus online, materi, latihan, evaluasi belajar, jadwal live chat, diskusi per sub-bab, dan sertifikat.
- **Admin**: masuk melalui tombol Login sebagai Admin, mengelola kursus, jadwal live chat, profil pengajar, pengguna demo, dan laporan pembelajaran.

Login merupakan simulasi front-end. Tidak ada autentikasi Google/OAuth atau keamanan backend.

## Fitur utama

- Landing page dengan hero, pilihan kursus, fitur, cuplikan video mini lesson, CTA, dan footer biru.
- Halaman login terpisah dengan dua opsi role: User dan Admin.
- Tiga course awal: Bahasa Inggris, Bahasa Jepang, dan Bahasa Mandarin.
- Setiap course awal memiliki enam sub-bab (lebih dari minimum lima materi).
- Setiap sub-bab berisi penjelasan, tips, fakta singkat, contoh situasi, kamus mini, tombol audio pengucapan, latihan, dan ruang diskusi sendiri.
- Sidebar materi menampilkan urutan bertingkat: sub-bab → Materi → Latihan → Quiz Bab. Latihan baru terbuka setelah materi ditandai selesai, dan bab berikutnya terbuka setelah Quiz Bab lulus.
- Setiap sub-bab harus ditandai selesai dipelajari sebelum latihan terbuka.
- Setiap bab memiliki Quiz Bab yang terbuka setelah semua latihan sub-bab di bab tersebut lulus; bab berikutnya terbuka setelah quiz bab lulus.
- Kalender streak menandai tanggal ketika pengguna memperoleh XP dari aktivitas belajar.
- XP, streak, progres, hasil latihan, nilai Quiz Bab, dan sertifikat disimpan di localStorage.
- Sertifikat tersedia melalui My Account setelah minimal lima sub-bab dalam satu course diselesaikan.
- User dapat melihat dan mengambil slot jadwal live chat.
- Admin dapat menambah/menghapus jadwal, menambah/menghapus profil pengajar, serta menambah dan mengedit kursus (kursus tambahan juga dapat dihapus).

## Struktur

Semua file berada dalam satu folder (tanpa subfolder). Halaman admin diawali `admin-`.

## Tambahan

- `livechat.html` + `livechat.js`: chat dengan pengajar untuk sesi yang sudah dipesan (balasan pengajar simulasi).
- Reminder live chat: ikon lonceng di navbar dan toast otomatis (`common.js`).
- `chatbot.js`: chatbot asisten bulat di kanan bawah (jawaban berbasis aturan, tanpa server).
