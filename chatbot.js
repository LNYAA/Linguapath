/* chatbot.js: asisten LinguaPath (bulat kecil di kanan bawah). Jawaban berbasis aturan, tanpa server. */
(function () {
  var TOPICS = [
    { k: /mulai|daftar|login|masuk|google/, a: 'Klik Get Started, lalu masuk dengan Continue with Google. Setelah itu pilih bahasa di menu Kursus dan mulai dari Bab 1.' },
    { k: /kursus|course|bahasa|inggris|jepang|mandarin/, a: 'Ada 3 kursus: Bahasa Inggris, Jepang, dan Mandarin. Masing-masing punya 6 sub-bab dengan materi, latihan, dan Quiz Bab.' },
    { k: /xp|poin|streak|kalender/, a: function () { return (window.LP && LP.S && LP.S.xp !== undefined) ? 'XP kamu sekarang ' + LP.S.xp + ' dengan streak ' + LP.streak() + ' hari. XP didapat dari latihan dan quiz.' : 'XP didapat dari latihan dan quiz. Belajar setiap hari untuk menjaga streak.'; } },
    { k: /sertifikat|certificate/, a: 'Sertifikat terbuka setelah minimal 5 sub-bab dalam satu kursus selesai. Lihat di My Account & Certificates.' },
    { k: /jadwal|live|pengajar|guru|reminder|notif/, a: 'Ambil sesi di menu Jadwal, lalu ngobrol dengan pengajar di menu Live Chat. Reminder sesi muncul di ikon lonceng.' },
    { k: /quiz|latihan|lulus|kunci|terkunci/, a: 'Latihan terbuka setelah materi ditandai selesai. Quiz Bab terbuka setelah semua latihan lulus, dan bab berikutnya terbuka setelah Quiz Bab lulus.' },
    { k: /diskusi|tanya/, a: 'Setiap sub-bab punya ruang diskusi di sidebar halaman materi.' },
    { k: /halo|hai|hi\b|hello/, a: 'Halo! Ada yang bisa kubantu?' },
    { k: /terima kasih|makasih|thanks/, a: 'Sama-sama! Selamat belajar.' }
  ];
  var CHIPS = ['Cara mulai belajar', 'Jadwal live chat', 'XP dan streak', 'Sertifikat'];

  function answer(q) {
    q = q.toLowerCase();
    for (var i = 0; i < TOPICS.length; i++) {
      if (TOPICS[i].k.test(q)) return typeof TOPICS[i].a === 'function' ? TOPICS[i].a() : TOPICS[i].a;
    }
    return 'Aku belum paham pertanyaan itu. Coba pilih salah satu topik di bawah.';
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function init() {
    if (document.getElementById('cb-fab')) return;
    var el = document.createElement('div');
    el.innerHTML =
      '<button type="button" id="cb-fab" class="cb-fab" aria-label="Buka chatbot"><i class="bi bi-headset"></i></button>' +
      '<div id="cb-panel" class="cb-panel" role="dialog" aria-label="Asisten LinguaPath" hidden>' +
        '<div class="cb-head"><span class="cb-ico"><i class="bi bi-headset"></i></span><div><strong>Asisten LinguaPath</strong><small>Online</small></div><button type="button" id="cb-close" aria-label="Tutup">&times;</button></div>' +
        '<div class="cb-body" id="cb-body"></div>' +
        '<div class="cb-chips" id="cb-chips"></div>' +
        '<form class="cb-form" id="cb-form" autocomplete="off"><input id="cb-input" placeholder="Tulis pertanyaan..." aria-label="Pertanyaan"><button type="submit" aria-label="Kirim"><i class="bi bi-send-fill"></i></button></form>' +
      '</div>';
    while (el.firstChild) document.body.appendChild(el.firstChild);
    var $ = window.jQuery, fab = document.getElementById('cb-fab'), panel = document.getElementById('cb-panel'),
      body = document.getElementById('cb-body'), input = document.getElementById('cb-input');
    function add(text, me) {
      var d = document.createElement('div'); d.className = 'cb-msg' + (me ? ' me' : ''); d.innerHTML = '<div>' + esc(text) + '</div>';
      body.appendChild(d); body.scrollTop = body.scrollHeight; return d;
    }
    function ask(q) {
      q = q.trim(); if (!q) return;
      add(q, true);
      var t = add('...'); t.className += ' typing';
      setTimeout(function () { body.removeChild(t); add(answer(q)); }, 600);
    }
    document.getElementById('cb-chips').innerHTML = CHIPS.map(function (c) { return '<button type="button">' + esc(c) + '</button>'; }).join('');
    add('Halo! Aku asisten LinguaPath. Mau tanya apa?');
    function toggle(open) { panel.hidden = !open; fab.classList.toggle('open', open); if (open) input.focus(); }
    fab.addEventListener('click', function () { toggle(panel.hidden); });
    document.getElementById('cb-close').addEventListener('click', function () { toggle(false); });
    document.getElementById('cb-chips').addEventListener('click', function (e) { if (e.target.tagName === 'BUTTON') ask(e.target.textContent); });
    document.getElementById('cb-form').addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); input.value = ''; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
