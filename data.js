/* data.js: data bahasa, bab, sub-bab, dan kosakata. Tambah bahasa baru dengan menambah objek ke array C. */
const C=[
{id:'en',name:'Bahasa Inggris',glyph:'Aa',col:'#1f6fe5',tint:'#e8f1ff',level:'Pemula',lang:'en-US',teacher:'Sarah Amelia',desc:'Mulai dari sapaan, angka, sampai kebiasaan sehari-hari.',bab:[
 {t:'Sapaan dan perkenalan',s:[
  {t:'Greetings',n:'Sapaan berubah mengikuti waktu. Sebelum jam 12 siang pakai morning, lewat itu pakai afternoon atau evening.',v:[['Good morning','Selamat pagi'],['Good afternoon','Selamat siang'],['Good evening','Selamat malam'],['See you','Sampai jumpa']]},
  {t:'Introducing yourself',n:'Kenalan cukup dengan pola I am atau My name is, lalu tutup dengan Nice to meet you.',v:[['My name is…','Nama saya…'],['I am from…','Saya berasal dari…'],['Nice to meet you','Senang bertemu denganmu'],['How are you?','Apa kabar?']]}]},
 {t:'Angka dan waktu',s:[
  {t:'Numbers 1 to 10',n:'Angka 1 sampai 10 jadi dasar untuk harga, umur, dan jam.',v:[['One','Satu'],['Two','Dua'],['Three','Tiga'],['Four','Empat'],['Five','Lima'],['Six','Enam'],['Seven','Tujuh'],['Eight','Delapan'],['Nine','Sembilan'],['Ten','Sepuluh']]},
  {t:'Telling time',n:'Tanya jam dengan What time is it? Jawab dengan It is, lalu sebut angka jamnya.',v:[['What time is it?','Jam berapa sekarang?'],['Seven o’clock','Jam tujuh tepat'],['Half past','Setengah lewat'],['Early','Awal']]}]},
 {t:'Aktivitas harian',s:[
  {t:'Daily verbs',n:'Kata kerja dasar dipakai setelah I, misalnya I eat atau I study.',v:[['Wake up','Bangun tidur'],['Eat','Makan'],['Study','Belajar'],['Sleep','Tidur']]},
  {t:'How often?',n:'Always, usually, dan sometimes menunjukkan seberapa sering kamu melakukan sesuatu.',v:[['Always','Selalu'],['Usually','Biasanya'],['Sometimes','Kadang-kadang'],['Never','Tidak pernah']]}]}]},
{id:'jp',name:'Bahasa Jepang',glyph:'あ',col:'#ef476f',tint:'#ffe9ee',level:'Pemula',lang:'ja-JP',teacher:'Kenji Watanabe',desc:'Kenali salam, hiragana dasar, dan angka dalam bahasa Jepang.',bab:[
 {t:'Salam dan perkenalan',s:[
  {t:'Salam harian',n:'Orang Jepang membedakan salam pagi, siang, dan malam. Ucapan terima kasih dipakai di hampir semua situasi.',v:[['おはよう (ohayō)','Selamat pagi'],['こんにちは (konnichiwa)','Selamat siang'],['こんばんは (konbanwa)','Selamat malam'],['ありがとう (arigatō)','Terima kasih']]},
  {t:'Memperkenalkan diri',n:'Perkenalan memakai pola ○○です. Akhiri dengan よろしくおねがいします.',v:[['はじめまして (hajimemashite)','Salam kenal'],['わたしは…です (watashi wa … desu)','Saya adalah…'],['よろしくおねがいします (yoroshiku onegaishimasu)','Mohon bantuannya'],['…さん (san)','Sebutan sopan untuk nama']]}]},
 {t:'Hiragana dasar',s:[
  {t:'Baris A',n:'Hiragana punya 5 vokal. Hafalkan dulu, karena huruf lain tinggal digabung dengan konsonan.',v:[['あ (a)','a'],['い (i)','i'],['う (u)','u'],['え (e)','e']]},
  {t:'Baris K',n:'Baris K adalah konsonan k yang digabung dengan lima vokal tadi.',v:[['か (ka)','ka'],['き (ki)','ki'],['く (ku)','ku'],['け (ke)','ke'],['こ (ko)','ko']]}]},
 {t:'Angka',s:[
  {t:'Angka 1 sampai 5',n:'Angka Jepang punya dua cara baca. Mulai dari yang paling sering dipakai.',v:[['いち (ichi)','Satu'],['に (ni)','Dua'],['さん (san)','Tiga'],['よん (yon)','Empat'],['ご (go)','Lima']]},
  {t:'Angka 6 sampai 10',n:'Angka 7 bisa dibaca nana atau shichi, keduanya benar.',v:[['ろく (roku)','Enam'],['なな (nana)','Tujuh'],['はち (hachi)','Delapan'],['きゅう (kyū)','Sembilan'],['じゅう (jū)','Sepuluh']]}]}]},
{id:'zh',name:'Bahasa Mandarin',glyph:'中',col:'#d98f00',tint:'#fff4d6',level:'Pemula',lang:'zh-CN',teacher:'Li Mei',desc:'Pelajari salam, empat nada, dan angka lewat pinyin.',bab:[
 {t:'Salam dan perkenalan',s:[
  {t:'Salam dasar',n:'Salam paling umum adalah nǐ hǎo. Tambahkan xièxie untuk berterima kasih.',v:[['你好 (nǐ hǎo)','Halo'],['谢谢 (xièxie)','Terima kasih'],['再见 (zàijiàn)','Sampai jumpa'],['不客气 (bú kèqi)','Sama-sama']]},
  {t:'Memperkenalkan diri',n:'Sebut nama dengan wǒ jiào lalu nama kamu. Untuk bertanya nama, pakai nǐ jiào shénme míngzi.',v:[['我叫… (wǒ jiào…)','Nama saya…'],['你叫什么名字? (nǐ jiào shénme míngzi?)','Siapa namamu?'],['我是印尼人 (wǒ shì Yìnní rén)','Saya orang Indonesia'],['很高兴认识你 (hěn gāoxìng rènshi nǐ)','Senang berkenalan']]}]},
 {t:'Nada dan pinyin',s:[
  {t:'Empat nada',n:'Mandarin punya empat nada. Arti kata bisa berubah total hanya karena nadanya berbeda.',v:[['妈 (mā)','Ibu'],['麻 (má)','Rami'],['马 (mǎ)','Kuda'],['骂 (mà)','Memarahi']]},
  {t:'Partikel',n:'Partikel dibaca ringan tanpa nada penuh dan dipakai di akhir atau di tengah kalimat.',v:[['吗 (ma)','Partikel tanya'],['的 (de)','Partikel kepemilikan'],['了 (le)','Partikel selesai'],['吧 (ba)','Partikel ajakan']]}]},
 {t:'Angka',s:[
  {t:'Angka 1 sampai 4',n:'Angka 1 sampai 4 muncul di hampir semua percakapan soal jumlah.',v:[['一 (yī)','Satu'],['二 (èr)','Dua'],['三 (sān)','Tiga'],['四 (sì)','Empat']]},
  {t:'Angka 6 sampai 10',n:'Angka 8 dianggap membawa keberuntungan, jadi sering dipilih untuk nomor telepon.',v:[['六 (liù)','Enam'],['七 (qī)','Tujuh'],['八 (bā)','Delapan'],['九 (jiǔ)','Sembilan'],['十 (shí)','Sepuluh']]}]}]}
];


/* Catatan pendamping tiap sub-bab: contoh situasi, tips, dan fakta singkat. */
var LESSON_NOTES = {
  'en-0-0': { tip: 'Gunakan Good morning sebelum tengah hari. Setelah itu, pilih Good afternoon atau Good evening sesuai waktunya.', fyi: 'Good night biasanya dipakai saat berpamitan atau sebelum tidur, bukan sebagai sapaan ketika baru bertemu.', example: 'Good morning! — Selamat pagi!', icon: 'bi bi-sunrise-fill' },
  'en-0-1': { tip: 'Perkenalan sederhana bisa dimulai dengan My name is ... atau I am .... Setelah itu, tanyakan nama lawan bicara.', fyi: 'Nice to meet you digunakan ketika pertama kali berkenalan. Jika sudah pernah bertemu, kamu bisa mengatakan Nice to see you.', example: 'My name is Andi. Nice to meet you. — Nama saya Andi. Senang bertemu denganmu.', icon: 'bi bi-person-lines-fill' },
  'en-1-0': { tip: 'Ucapkan angka secara berurutan, lalu latih dengan menyebut umur, nomor kamar, atau jumlah benda.', fyi: 'Dalam bahasa Inggris, angka 13 sampai 19 umumnya memiliki akhiran -teen.', example: 'I have two books. — Saya punya dua buku.', icon: 'bi bi-123' },
  'en-1-1': { tip: 'Gunakan What time is it? untuk bertanya jam. Tambahkan o’clock jika waktunya tepat pada satu jam.', fyi: 'A.M. digunakan untuk waktu tengah malam sampai sebelum tengah hari, sedangkan P.M. untuk setelah tengah hari sampai sebelum tengah malam.', example: 'It is seven o’clock. — Sekarang pukul tujuh tepat.', icon: 'bi bi-clock-fill' },
  'en-2-0': { tip: 'Kata kerja dasar dapat langsung digunakan dalam pola sederhana: I + verb, misalnya I study atau I sleep.', fyi: 'Untuk he, she, dan it pada simple present, kata kerja umumnya mendapat tambahan -s atau -es.', example: 'I study English every day. — Saya belajar bahasa Inggris setiap hari.', icon: 'bi bi-calendar-check-fill' },
  'en-2-1': { tip: 'Letakkan always, usually, sometimes, atau never sebelum kata kerja utama dalam kalimat sederhana.', fyi: 'Always menunjukkan kebiasaan yang paling sering dilakukan, sedangkan never berarti tidak pernah.', example: 'I usually read at night. — Saya biasanya membaca pada malam hari.', icon: 'bi bi-arrow-repeat' },
  'jp-0-0': { tip: 'Gunakan Ohayō untuk suasana akrab pada pagi hari. Bentuk Ohayō gozaimasu terdengar lebih sopan.', fyi: 'Konnichiwa dapat digunakan sebagai sapaan siang, sementara konbanwa digunakan pada malam hari.', example: 'こんにちは。おげんきですか。 — Halo. Apa kabar?', icon: 'bi bi-sun-fill' },
  'jp-0-1': { tip: 'Pola Watashi wa ... desu dapat dipakai untuk menyebut nama atau identitas. Partikel wa ditulis は tetapi dibaca wa.', fyi: 'Dalam bahasa Jepang, nama orang lain biasanya diikuti sapaan -san sebagai bentuk kesopanan.', example: 'わたしはアンディです。 — Saya Andi.', icon: 'bi bi-person-vcard-fill' },
  'jp-1-0': { tip: 'Mulailah menghafal lima vokal hiragana: あ, い, う, え, お. Ucapkan sambil melihat bentuk hurufnya.', fyi: 'Hiragana merupakan salah satu sistem aksara Jepang dan sering dipakai untuk unsur tata bahasa serta kata asli Jepang.', example: 'あ・い・う・え・お — a, i, u, e, o', icon: 'bi bi-pencil-fill' },
  'jp-1-1': { tip: 'Baris K dibentuk dengan menambahkan bunyi k pada vokal: ka, ki, ku, ke, ko.', fyi: 'Hiragana ditulis dengan urutan goresan tertentu. Mengikuti urutan goresan membantu tulisan menjadi konsisten.', example: 'かきくけこ — ka, ki, ku, ke, ko', icon: 'bi bi-journal-text' },
  'jp-2-0': { tip: 'Latih angka satu sampai lima dengan suara lantang. Gunakan benda di sekitarmu sebagai alat bantu berhitung.', fyi: 'Pengucapan angka dalam bahasa Jepang dapat berubah tergantung konteks penghitung atau counter yang digunakan.', example: 'いち、に、さん — Satu, dua, tiga.', icon: 'bi bi-123' },
  'jp-2-1': { tip: 'Ingat pasangan angka dan bunyinya. Angka tujuh memiliki bacaan nana dan shichi; pemilihannya bergantung konteks.', fyi: 'Angka 4 dan 9 sering memiliki bacaan alternatif karena bunyi shi dan ku dapat diasosiasikan dengan makna kurang menyenangkan.', example: 'ろく、なな、はち、きゅう、じゅう — Enam sampai sepuluh.', icon: 'bi bi-calculator-fill' },
  'zh-0-0': { tip: 'Mulai percakapan dengan Nǐ hǎo. Ucapkan xièxie ketika menerima bantuan atau sesuatu dari orang lain.', fyi: 'Zàijiàn berarti sampai jumpa. Sapaan dan ungkapan sopan sangat berguna untuk percakapan sehari-hari.', example: '你好！谢谢。 — Halo! Terima kasih.', icon: 'bi bi-chat-heart-fill' },
  'zh-0-1': { tip: 'Gunakan Wǒ jiào ... untuk memperkenalkan nama. Latih dengan mengganti bagian titik-titik menggunakan namamu.', fyi: 'Dalam Mandarin, urutan nama keluarga biasanya disebut lebih dulu daripada nama pemberian.', example: '我叫安迪。 — Nama saya Andi.', icon: 'bi bi-person-lines-fill' },
  'zh-1-0': { tip: 'Latih nada dengan menjaga arah suara: datar tinggi, naik, turun-naik, lalu turun tegas.', fyi: 'Nada merupakan bagian penting dari arti kata Mandarin. Suku kata yang sama dapat memiliki arti berbeda jika nadanya berubah.', example: 'mā · má · mǎ · mà — Empat nada pada bunyi ma.', icon: 'bi bi-soundwave' },
  'zh-1-1': { tip: 'Partikel 吗 (ma) sering diletakkan di akhir kalimat untuk membentuk pertanyaan ya/tidak.', fyi: 'Partikel 的 (de) sering dipakai untuk menunjukkan kepemilikan atau hubungan antara dua kata.', example: '你好吗？ — Apa kabar?', icon: 'bi bi-chat-square-dots-fill' },
  'zh-2-0': { tip: 'Pelajari angka satu sampai empat sambil memperhatikan bentuk karakter dan nada pengucapannya.', fyi: 'Angka 二 (èr) dan 两 (liǎng) sama-sama berkaitan dengan angka dua, tetapi penggunaannya berbeda sesuai konteks.', example: '一、二、三、四 — Satu, dua, tiga, empat.', icon: 'bi bi-123' },
  'zh-2-1': { tip: 'Latih angka enam sampai sepuluh. Perhatikan bunyi akhir dan nada agar setiap angka terdengar jelas.', fyi: 'Angka delapan (八, bā) sering dianggap membawa keberuntungan dalam budaya Tionghoa.', example: '六、七、八、九、十 — Enam sampai sepuluh.', icon: 'bi bi-calculator-fill' }
};

C.forEach(function (course) {
  course.bab.forEach(function (chapter, chapterIndex) {
    chapter.s.forEach(function (sub, subIndex) {
      sub.notes = LESSON_NOTES[course.id + '-' + chapterIndex + '-' + subIndex] || {};
    });
  });
});
