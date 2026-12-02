/* common.js: penyimpanan lp2, login demo, penjaga role, navbar, dan helper kursus.
   Autentikasi di sini hanya simulasi di browser. Login dan otorisasi sungguhan butuh backend. */
window.LP = { pages: {}, DAILY_GOAL: 30 };
LP.base = document.body.dataset.base;
LP.role = document.body.dataset.role;   // user | admin | public
LP.page = document.body.dataset.page;
LP.nav = document.body.dataset.nav;

LP.DEMO_USERS = {
  user: { name: 'Andi Pratama', email: 'andi@gmail.com' },
  admin: { name: 'Admin LinguaPath', email: 'admin@linguapath.demo' }
};

LP.MENUS = {
  user: [
    ['dashboard', 'Dashboard', 'dashboard.html'],
    ['courses', 'Kursus', 'courses.html'],
    ['progress', 'Evaluasi Belajar', 'progress.html'],
    ['schedule', 'Jadwal', 'schedule.html'],
    ['livechat', 'Live Chat', 'livechat.html']
  ],
  admin: [
    ['dashboard', 'Dashboard', 'admin-dashboard.html'],
    ['courses', 'Manajemen Kursus', 'admin-courses.html'],
    ['schedule', 'Jadwal', 'admin-schedule.html'],
    ['teachers', 'Pengajar', 'admin-teachers.html'],
    ['reports', 'Laporan Siswa', 'admin-reports.html'],
    ['users', 'Pengguna', 'admin-users.html']
  ]
};

/* ---------- util ---------- */
LP.safeParse = function (text, fallback) {
  try {
    var value = JSON.parse(text);
    return value === null ? fallback : value;
  } catch (error) {
    return fallback;
  }
};

LP.esc = function (text) {
  return $('<div>').text(text).html();
};

LP.initials = function (name) {
  return name.split(' ').slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase();
};

LP.param = function (name) {
  return new URLSearchParams(location.search).get(name);
};

/* Kunci tanggal lokal "YYYY-MM-DD"; daysBack=1 berarti kemarin */
LP.dateKey = function (daysBack) {
  var d = new Date();
  d.setDate(d.getDate() - (daysBack || 0));
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
};

LP.formatTime = function (iso) {
  return new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
};

/* ---------- penyimpanan lp2 (kompatibel dengan versi lama) ---------- */
function asObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

LP.loadStore = function () {
  var raw = asObject(LP.safeParse(localStorage.getItem('lp2'), {}));
  // Field baru diisi default agar data lp2 dari versi sebelumnya tetap terbaca.
  return {
    done: asObject(raw.done),
    xp: Number(raw.xp) || 0,
    msgs: asObject(raw.msgs),
    xpGiven: asObject(raw.xpGiven),
    daily: asObject(raw.daily),
    certs: asObject(raw.certs),
    evaluation: asObject(raw.evaluation),
    materialDone: asObject(raw.materialDone),
    chapterQuiz: asObject(raw.chapterQuiz)
  };
};

LP.S = LP.loadStore();
// Data versi sebelumnya menandai sub-bab selesai setelah latihan; anggap materinya juga sudah dibaca.
Object.keys(LP.S.done).forEach(function (key) { LP.S.materialDone[key] = true; });

/* Muat course tambahan yang dibuat Admin pada prototipe. */
LP.loadCustomCourses = function () {
  var saved = LP.safeParse(localStorage.getItem('lp_custom_courses'), []);
  if (!Array.isArray(saved)) return;
  saved.forEach(function (course) {
    if (course && course.id && !C.some(function (item) { return item.id === course.id; })) C.push(course);
  });
};
LP.loadCustomCourses();
LP.applyCourseOverrides = function () {
  var overrides = LP.safeParse(localStorage.getItem('lp_course_overrides'), {});
  if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) return;
  C.forEach(function (course) {
    var saved = overrides[course.id];
    if (!saved || typeof saved !== 'object') return;
    ['name', 'glyph', 'teacher'].forEach(function (field) {
      if (typeof saved[field] === 'string' && saved[field].trim()) course[field] = saved[field].trim();
    });
  });
};
LP.applyCourseOverrides();

LP.save = function () {
  localStorage.setItem('lp2', JSON.stringify(LP.S));
};

/* Catat aktivitas belajar hari ini (dipakai untuk streak) */
LP.markActivity = function () {
  var today = LP.dateKey(0);
  LP.S.daily[today] = LP.S.daily[today] || 0;
};

/* Tambah XP satu kali per kunci. Mengembalikan jumlah XP yang benar-benar ditambahkan. */
LP.addXp = function (amount, uniqueKey) {
  if (LP.S.xpGiven[uniqueKey]) return 0;
  LP.S.xpGiven[uniqueKey] = true;
  LP.S.xp += amount;
  LP.markActivity();
  LP.S.daily[LP.dateKey(0)] += amount;
  LP.save();
  LP.refreshChips();
  return amount;
};

LP.streak = function () {
  var back = LP.S.daily[LP.dateKey(0)] === undefined ? 1 : 0;
  var count = 0;
  while (LP.S.daily[LP.dateKey(back)] !== undefined) {
    count++;
    back++;
  }
  return count;
};

/* ---------- helper kursus ---------- */
LP.course = function (id) {
  return C.filter(function (c) { return c.id === id; })[0];
};

LP.subKey = function (course, bab, sub) {
  return course.id + '-' + bab + '-' + sub;
};

LP.flatSubs = function (course) {
  var list = [];
  course.bab.forEach(function (bab, b) {
    bab.s.forEach(function (sub, s) {
      list.push({ b: b, s: s, bab: bab, sub: sub, key: LP.subKey(course, b, s) });
    });
  });
  return list;
};

LP.doneCount = function (course) {
  return LP.flatSubs(course).filter(function (item) { return LP.S.done[item.key]; }).length;
};

LP.chapterKey = function (course, bab) {
  return course.id + '-chapter-' + bab;
};

LP.chapterDoneCount = function (course, bab) {
  return course.bab[bab].s.filter(function (sub, index) {
    return !!LP.S.done[LP.subKey(course, bab, index)];
  }).length;
};

LP.chapterQuizPassed = function (course, bab) {
  return !!LP.S.chapterQuiz[LP.chapterKey(course, bab)];
};

LP.chapterQuizReady = function (course, bab) {
  if (!course || !course.bab[bab]) return false;
  if (bab > 0 && !LP.chapterQuizPassed(course, bab - 1)) return false;
  return LP.chapterDoneCount(course, bab) === course.bab[bab].s.length && !LP.chapterQuizPassed(course, bab);
};

/* Satu chapter terbuka setelah quiz chapter sebelumnya lulus. */
LP.pathStates = function (course) {
  var currentFound = false;
  var previousSubDone = true;
  return LP.flatSubs(course).map(function (item) {
    var chapterUnlocked = item.b === 0 || LP.chapterQuizPassed(course, item.b - 1);
    if (LP.S.done[item.key]) {
      item.state = 'done';
    } else if (!currentFound && chapterUnlocked && previousSubDone) {
      item.state = 'current';
      currentFound = true;
    } else {
      item.state = 'locked';
    }
    if (!LP.S.done[item.key]) previousSubDone = false;
    if (item.s === item.bab.s.length - 1) previousSubDone = true;
    return item;
  });
};

LP.nextLearningStep = function (course) {
  var nextSub = LP.pathStates(course).filter(function (item) { return item.state === 'current'; })[0];
  if (nextSub) return { type: 'sub', item: nextSub };
  for (var bab = 0; bab < course.bab.length; bab++) {
    if (LP.chapterQuizReady(course, bab)) return { type: 'quiz', bab: bab, chapter: course.bab[bab] };
  }
  return null;
};

LP.currentCourse = function () {
  var started = C.filter(function (course) {
    return LP.doneCount(course) > 0 && LP.nextLearningStep(course);
  });
  var available = C.filter(function (course) { return LP.nextLearningStep(course); });
  return started[0] || available[0] || C[0];
};

/* ---------- login, logout, role guard ---------- */
LP.user = function () {
  return LP.safeParse(localStorage.getItem('lp_user'), null);
};

LP.login = function (role) {
  var account = LP.DEMO_USERS[role];
  if (!account) return;
  localStorage.setItem('lp_user', JSON.stringify(account));
  localStorage.setItem('lp_role', role);
  location.href = LP.base + (role === 'user' ? '' : 'admin-') + 'dashboard.html';
};

LP.logout = function () {
  // Hanya sesi yang dihapus. Progres (lp2) dan sertifikat tetap tersimpan.
  localStorage.removeItem('lp_user');
  localStorage.removeItem('lp_role');
};

LP.guard = function () {
  if (LP.role === 'public') return true;
  var user = LP.user();
  var role = localStorage.getItem('lp_role');
  // Migrasi ringan untuk sesi dari prototipe sebelumnya.
  if (role === 'student') { role = 'user'; localStorage.setItem('lp_role', role); }
  if (!user || !LP.MENUS[role]) {
    location.replace(LP.base + 'login.html');
    return false;
  }
  if (role !== LP.role) {
    location.replace(LP.base + (role === 'user' ? '' : 'admin-') + 'dashboard.html');
    return false;
  }
  return true;
};


/* ---------- sesi live chat: dipakai navbar, reminder, dan halaman livechat ---------- */
LP.dateAfter = function (days) {
  var d = new Date(); d.setDate(d.getDate() + days);
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
};
LP.getSlots = function () {
  var slots = LP.safeParse(localStorage.getItem('lp_schedules'), null);
  if (Array.isArray(slots)) return slots;
  slots = [
    { id: 'slot-1', course: 'Bahasa Inggris', teacher: 'Sarah Amelia', topic: 'Practice: Greetings', date: LP.dateAfter(1), time: '19:00', capacity: 8 },
    { id: 'slot-2', course: 'Bahasa Jepang', teacher: 'Kenji Watanabe', topic: 'Percakapan salam dasar', date: LP.dateAfter(2), time: '19:30', capacity: 8 },
    { id: 'slot-3', course: 'Bahasa Mandarin', teacher: 'Li Mei', topic: 'Latihan empat nada', date: LP.dateAfter(3), time: '18:30', capacity: 6 },
    { id: 'slot-4', course: 'Bahasa Inggris', teacher: 'Sarah Amelia', topic: 'Daily conversation', date: LP.dateAfter(4), time: '20:00', capacity: 8 }
  ];
  localStorage.setItem('lp_schedules', JSON.stringify(slots));
  return slots;
};
LP.slotTime = function (slot) { return new Date(slot.date + 'T' + slot.time + ':00').getTime(); };
LP.slotStatus = function (slot) {
  var start = LP.slotTime(slot), now = Date.now();
  if (now < start - 15 * 60000) return 'upcoming';
  return now <= start + 60 * 60000 ? 'live' : 'ended';
};
LP.slotWhen = function (slot) {
  var label = slot.date === LP.dateAfter(0) ? 'Hari ini' : slot.date === LP.dateAfter(1) ? 'Besok'
    : new Date(slot.date + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
  return label + ' ' + slot.time;
};
LP.mySessions = function () {
  var user = LP.user(); if (!user) return [];
  var bookings = LP.safeParse(localStorage.getItem('lp_bookings'), []);
  var slots = LP.getSlots();
  return bookings.filter(function (b) { return b.email === user.email; })
    .map(function (b) { return slots.filter(function (s) { return s.id === b.slotId; })[0]; })
    .filter(Boolean)
    .sort(function (a, b) { return LP.slotTime(a) - LP.slotTime(b); });
};
LP.reminders = function () {
  var now = Date.now();
  return LP.mySessions().filter(function (s) {
    return LP.slotStatus(s) === 'live' || (LP.slotTime(s) > now && LP.slotTime(s) - now < 48 * 3600000);
  });
};
LP.initReminders = function () {
  var list = LP.reminders();
  $('#bell-count').text(list.length).toggle(list.length > 0);
  $('#bell-list').html(list.length ? list.map(function (s) {
    return '<li><a href="' + LP.base + 'livechat.html?slot=' + LP.esc(s.id) + '"><strong>' + LP.esc(s.teacher) + '</strong><small>' + LP.esc(s.topic) + ' · ' + LP.esc(LP.slotWhen(s)) + '</small></a></li>';
  }).join('') : '<li class="bell-empty">Belum ada reminder</li>');
  var next = list[0];
  if (!next || LP.page === 'livechat') return;
  var mark = 'lp_reminded_' + next.id;
  if (sessionStorage.getItem(mark)) return;
  sessionStorage.setItem(mark, '1');
  var live = LP.slotStatus(next) === 'live';
  var $t = $('<div class="lp-toast" role="status"><i class="bi bi-bell-fill"></i><div><strong>' + (live ? 'Live chat dimulai' : 'Reminder live chat') + '</strong>' +
    '<span>' + LP.esc(next.teacher) + ' · ' + LP.esc(next.topic) + ' · ' + LP.esc(LP.slotWhen(next)) + '</span></div>' +
    '<a class="btn-lp" href="' + LP.base + 'livechat.html?slot=' + LP.esc(next.id) + '">Buka</a><button type="button" aria-label="Tutup">&times;</button></div>');
  $('body').append($t);
  setTimeout(function () { $t.addClass('show'); }, 400);
  $t.find('button').on('click', function () { $t.removeClass('show'); });
  setTimeout(function () { $t.removeClass('show'); }, 12000);
};

/* ---------- navbar sesuai role ---------- */
LP.refreshChips = function () {
  $('#chip-xp').text(LP.S.xp);
  $('#chip-streak').text(LP.streak());
};

LP.renderNavbar = function () {
  var user = LP.user();
  var items = LP.MENUS[LP.role].map(function (m) {
    var active = m[0] === LP.nav ? ' class="active"' : '';
    return '<li' + active + '><a href="' + LP.base + m[2] + '">' + m[1] + '</a></li>';
  }).join('');
  var bell = LP.role === 'user'
    ? '<li class="dropdown nav-bell"><a href="#" class="dropdown-toggle" data-toggle="dropdown" aria-label="Reminder"><i class="bi bi-bell-fill"></i><span class="bell-count" id="bell-count" style="display:none">0</span></a>' +
      '<ul class="dropdown-menu dropdown-menu-right bell-menu"><li class="dropdown-header">Reminder live chat</li><span id="bell-list"></span></ul></li>'
    : '';
  var chips = bell + (LP.role === 'user'
    ? '<li class="nav-chip fire"><i class="bi bi-fire"></i><span id="chip-streak">0</span></li>' +
      '<li class="nav-chip xp"><i class="bi bi-lightning-charge-fill"></i><span id="chip-xp">0</span></li>'
    : '');
  var dashboardUrl = LP.base + (LP.role === 'user' ? '' : 'admin-') + 'dashboard.html';
  var account = '<li><a href="' + dashboardUrl + '">My dashboard</a></li>' + (LP.role === 'user' ? '<li><a href="' + LP.base + 'account.html">My Account & Certificates</a></li>' : '');

  $('#site-nav').html(
    '<nav class="navbar lp-nav"><div class="container">' +
      '<div class="navbar-header">' +
        '<button type="button" class="navbar-toggle collapsed" data-toggle="collapse" data-target="#nav-menu">' +
          '<span class="sr-only">Menu</span><span class="icon-bar"></span><span class="icon-bar"></span><span class="icon-bar"></span></button>' +
        '<a class="navbar-brand" href="' + LP.base + 'index.html"><img src="' + LP.base + 'mark.png" alt=""><span>LinguaPath</span></a>' +
      '</div>' +
      '<div class="collapse navbar-collapse" id="nav-menu">' +
        '<ul class="nav navbar-nav">' + items + '</ul>' +
        '<ul class="nav navbar-nav navbar-right">' + chips +
          '<li class="dropdown"><a href="#" class="dropdown-toggle" data-toggle="dropdown">' +
            '<span class="me-av">' + LP.esc(LP.initials(user.name)) + '</span> <span class="hidden-xs">' + LP.esc(user.name.split(' ')[0]) + '</span> <span class="caret"></span></a>' +
            '<ul class="dropdown-menu">' +
              '<li class="dropdown-header">' + LP.esc(user.name) + '<br>' + LP.esc(user.email) + '</li>' + account +
              '<li role="separator" class="divider"></li>' +
              '<li><a href="' + LP.base + 'index.html" id="logout-link">Logout</a></li>' +
            '</ul></li>' +
        '</ul>' +
      '</div></div></nav>'
  );
  LP.refreshChips();
  if (LP.role === 'user') LP.initReminders();
  if (!document.getElementById('global-footer')) {
    $('.page').after('<footer class=\"site-footer global-footer\" id=\"global-footer\"><div class=\"container\"><div class=\"row\"><div class=\"col-sm-7\"><strong>LinguaPath</strong><p>Belajar bahasa, selangkah demi selangkah.</p></div><div class=\"col-sm-5 text-right\"><span>Belajar bahasa, selangkah demi selangkah · ' + new Date().getFullYear() + '</span></div></div></div></footer>');
  }
};

/* ---------- inisialisasi halaman ---------- */
$(document).on('click', '#logout-link', LP.logout);
$(document).on('click', '[data-login-role]', function () {
  LP.login($(this).data('login-role'));
});

$(function () {
  if (!LP.guard()) return;
  if (LP.role !== 'public') LP.renderNavbar();
  if (LP.pages[LP.page]) LP.pages[LP.page]();
});
