/* livechat.js: ruang chat dengan pengajar untuk sesi yang sudah dipesan. Balasan pengajar adalah simulasi front-end. */
(function () {
  var KEY = 'lp_livechat';
  var active = null;

  function store() { return LP.safeParse(localStorage.getItem(KEY), {}); }
  function msgKey(slot) { return slot.id + '|' + LP.user().email; }
  function getMsgs(slot) { return store()[msgKey(slot)] || []; }
  function addMsg(slot, msg) {
    var all = store(), k = msgKey(slot);
    all[k] = (all[k] || []).concat([msg]);
    localStorage.setItem(KEY, JSON.stringify(all));
  }
  function initials(name) { return name.split(' ').slice(0, 2).map(function (p) { return p.charAt(0); }).join('').toUpperCase(); }
  function clock(ts) { var d = new Date(ts); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }

  function statusInfo(slot) {
    var s = LP.slotStatus(slot);
    if (s === 'live') return { cls: 'live', text: 'Sedang berlangsung' };
    if (s === 'upcoming') return { cls: 'soon', text: LP.slotWhen(slot) };
    return { cls: 'done', text: 'Selesai' };
  }

  function reply(slot, text) {
    var t = text.toLowerCase(), first = LP.user().name.split(' ')[0];
    if (/terima kasih|makasih|thanks/.test(t)) return 'Sama-sama, ' + first + '! Semangat terus belajarnya.';
    if (/halo|hai|hi\b|selamat/.test(t)) return 'Halo ' + first + '! Siap belajar ' + slot.course + ' hari ini?';
    if (/ucap|lafal|pronun|bunyi/.test(t)) return 'Dengarkan audionya di materi, lalu tirukan pelan-pelan. Kirim kata yang masih sulit, nanti kita latih bareng.';
    if (/latihan|quiz|soal/.test(t)) return 'Ulangi materinya dulu, lalu kerjakan latihan sub-bab. Kalau ada soal yang membingungkan, tulis di sini.';
    if (/jadwal|jam|kapan/.test(t)) return 'Sesi "' + slot.topic + '" dijadwalkan ' + LP.slotWhen(slot) + '.';
    if (/arti|maksud/.test(t)) return 'Tulis kata atau kalimatnya, nanti kujelaskan artinya beserta contoh pemakaian.';
    return LP.slotStatus(slot) === 'upcoming'
      ? 'Pertanyaanmu sudah kucatat dan akan dibahas di sesi "' + slot.topic + '" ' + LP.slotWhen(slot) + '.'
      : 'Pertanyaan bagus! Coba jelaskan sedikit lebih detail, supaya aku bisa bantu lebih tepat.';
  }

  function renderList(sessions) {
    $('#lc-list').html(sessions.map(function (s) {
      var st = statusInfo(s);
      return '<button type="button" class="lc-item' + (active && s.id === active.id ? ' on' : '') + '" data-lc="' + LP.esc(s.id) + '">' +
        '<span class="lc-av">' + LP.esc(initials(s.teacher)) + '</span>' +
        '<span class="lc-meta"><strong>' + LP.esc(s.teacher) + '</strong><small>' + LP.esc(s.topic) + '</small></span>' +
        '<span class="lc-state ' + st.cls + '">' + LP.esc(st.text) + '</span></button>';
    }).join(''));
  }

  function renderRoom() {
    var slot = active, st = statusInfo(slot), msgs = getMsgs(slot);
    if (!msgs.length) {
      var hello = { from: 't', t: 'Halo ' + LP.user().name.split(' ')[0] + '! Aku ' + slot.teacher + '. Silakan tanya apa saja soal "' + slot.topic + '".', at: Date.now() };
      addMsg(slot, hello); msgs = [hello];
    }
    var body = msgs.map(function (m) {
      var me = m.from === 'u';
      return '<div class="lc-msg' + (me ? ' me' : '') + '"><div class="lc-bub">' + LP.esc(m.t) + '</div><small>' + clock(m.at) + '</small></div>';
    }).join('');
    $('#lc-room').html(
      '<div class="lc-head"><span class="lc-av big">' + LP.esc(initials(slot.teacher)) + '</span>' +
      '<div><strong>' + LP.esc(slot.teacher) + '</strong><small>' + LP.esc(slot.course) + ' · ' + LP.esc(slot.topic) + '</small></div>' +
      '<span class="lc-state ' + st.cls + '">' + LP.esc(st.text) + '</span></div>' +
      '<div class="lc-body" id="lc-body">' + body + '</div>' +
      '<div class="lc-chips"><button type="button" data-chip="Minta latihan ucapan">Latihan ucapan</button><button type="button" data-chip="Artinya apa ya?">Artinya apa?</button><button type="button" data-chip="Jadwal sesi ini kapan?">Jadwal sesi</button></div>' +
      '<form id="lc-form" class="lc-form" novalidate><input id="lc-input" class="form-control" autocomplete="off" placeholder="Tulis pesan..." aria-label="Pesan"><button class="btn-lp" type="submit" aria-label="Kirim"><i class="bi bi-send-fill"></i></button></form>');
    var b = document.getElementById('lc-body'); b.scrollTop = b.scrollHeight;
  }

  function send(text) {
    text = $.trim(text);
    if (!text || !active) return;
    var slot = active;
    addMsg(slot, { from: 'u', t: text, at: Date.now() });
    renderRoom();
    $('#lc-body').append('<div class="lc-msg"><div class="lc-bub lc-typing"><i></i><i></i><i></i></div></div>');
    var b = document.getElementById('lc-body'); b.scrollTop = b.scrollHeight;
    setTimeout(function () {
      addMsg(slot, { from: 't', t: reply(slot, text), at: Date.now() });
      if (active && active.id === slot.id) renderRoom();
    }, 900 + Math.random() * 700);
  }

  LP.pages.livechat = function () {
    var sessions = LP.mySessions();
    if (!sessions.length) {
      $('.lc-layout').html('<section class="card-lp lc-empty"><i class="bi bi-chat-dots"></i><h2 class="h4">Belum ada sesi</h2><a class="btn-lp" href="schedule.html">Pilih jadwal</a></section>');
      return;
    }
    var wanted = (location.search.match(/slot=([^&]+)/) || [])[1];
    active = sessions.filter(function (s) { return s.id === wanted; })[0] ||
      sessions.filter(function (s) { return LP.slotStatus(s) === 'live'; })[0] || sessions[0];
    renderList(sessions); renderRoom();
    $(document).on('click', '[data-lc]', function () {
      var id = $(this).attr('data-lc');
      active = sessions.filter(function (s) { return s.id === id; })[0];
      renderList(sessions); renderRoom();
    });
    $(document).on('submit', '#lc-form', function (e) { e.preventDefault(); send($('#lc-input').val()); });
    $(document).on('click', '[data-chip]', function () { send($(this).attr('data-chip')); });
  };
})();
