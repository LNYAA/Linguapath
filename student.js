/* student.js: dashboard, courses, course-detail, account, certificate */
LP.CERT_MIN_SUBS = 5;

/* ---------- komponen bersama ---------- */
LP.courseCardHtml = function (course) {
  var total = LP.flatSubs(course).length;
  var done = LP.doneCount(course);
  var percent = Math.round(done / total * 100);
  return '<div class="col-sm-6 col-md-4"><article class="card-lp course-card course-page-card">' +
    '<div class="course-cover" style="--course-color:' + course.col + ';--course-tint:' + course.tint + '">' +
      '<span class="course-glyph">' + LP.esc(course.glyph) + '</span><small>' + LP.esc(course.level) + '</small></div>' +
    '<h3>' + LP.esc(course.name) + '</h3><p>' + LP.esc(course.desc) + '</p>' +
    '<div class="course-meta"><span><i class="bi bi-person"></i> ' + LP.esc(course.teacher) + '</span><span>' + done + '/' + total + ' materi</span></div>' +
    '<div class="progress thin"><div class="progress-bar" style="width:' + percent + '%"></div></div>' +
    '<a class="btn-lp" href="course-detail.html?course=' + course.id + '">' + (done ? 'Lanjut belajar' : 'Mulai belajar') + '</a>' +
    '</article></div>';
};

LP.renderPath = function (course, $target) {
  var states = LP.pathStates(course);
  var html = '';
  var lastBab = -1;
  states.forEach(function (item) {
    if (item.b !== lastBab) {
      html += '<h3 class="path-bab">Bab ' + (item.b + 1) + ' <span>' + LP.esc(item.bab.t) + '</span></h3>';
      lastBab = item.b;
    }
    var label = LP.esc(item.sub.t);
    var locked = item.state === 'locked';
    var materialDone = !!LP.S.materialDone[item.key];
    var lessonUrl = 'lesson.html?course=' + course.id + '&bab=' + item.b + '&sub=' + item.s;
    var node = locked
      ? '<span class="path-node node-locked"><i class="bi bi-lock-fill"></i></span>'
      : '<a class="path-node node-' + item.state + '" aria-label="Buka ' + label + '" href="' + lessonUrl + (materialDone ? '#latihan' : '#materi') + '"><i class="bi ' + (item.state === 'done' ? 'bi-check-lg' : 'bi-play-fill') + '"></i></a>';
    var status = item.state === 'done' ? 'Selesai' : locked ? 'Selesaikan tahap sebelumnya' : materialDone ? 'Materi siap dilatih' : 'Materi tersedia';
    html += '<div class="path-item ' + (item.state === 'current' ? 'is-current' : '') + (locked ? ' is-locked' : '') + '">' +
      node + '<div class="path-label"><strong>' + label + '</strong><small>' + status + '</small></div></div>';
    if (item.s === item.bab.s.length - 1) {
      var quizPassed = LP.chapterQuizPassed(course, item.b);
      var quizReady = LP.chapterQuizReady(course, item.b);
      var quizLocked = !quizPassed && !quizReady;
      var quizClass = quizPassed ? 'done' : quizReady ? 'current' : 'locked';
      var quizNode = quizLocked
        ? '<span class="path-node node-locked"><i class="bi bi-lock-fill"></i></span>'
        : '<a class="path-node node-' + quizClass + '" href="lesson.html?course=' + course.id + '&quiz=' + item.b + '" aria-label="Quiz Bab ' + (item.b + 1) + '"><i class="bi ' + (quizPassed ? 'bi-check-lg' : 'bi-patch-question-fill') + '"></i></a>';
      html += '<div class="path-item chapter-quiz-path ' + (quizReady ? 'is-current' : '') + (quizLocked ? ' is-locked' : '') + '">' +
        quizNode + '<div class="path-label"><strong>Quiz Bab ' + (item.b + 1) + '</strong><small>' + (quizPassed ? 'Quiz selesai' : quizReady ? 'Uji pemahaman sebelum lanjut' : 'Selesaikan semua sub-bab terlebih dahulu') + '</small></div></div>';
    }
  });
  $target.html(html);
};

LP.userCertificates = function () {
  var user = LP.user();
  return LP.S.certs[user.email] || {};
};

/* Satu sertifikat per course per akun, hanya jika syarat sub-bab terpenuhi */
LP.claimCertificate = function (courseId) {
  var user = LP.user();
  var course = LP.course(courseId);
  var owned = LP.S.certs[user.email] = LP.S.certs[user.email] || {};
  if (!course || owned[courseId] || LP.doneCount(course) < LP.CERT_MIN_SUBS) return false;
  var serial = ('000' + Math.floor(Math.random() * 10000)).slice(-4);
  owned[courseId] = {
    no: 'LP-' + courseId.toUpperCase() + '-' + LP.dateKey(0).replace(/-/g, '') + '-' + serial,
    date: new Date().toISOString(),
    holder: user.name
  };
  LP.save();
  return true;
};

LP.formatDate = function (iso) {
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
};

/* ---------- dashboard ---------- */
function renderContinueCard(course) {
  var next = LP.nextLearningStep(course);
  var done = LP.doneCount(course);
  var total = LP.flatSubs(course).length;
  var percent = Math.round(done / total * 100);
  if (!next) {
    $('#continue').html('<div class="continue-copy"><span class="overline">Course completed</span><h2>Hebat! Semua tahap ' + LP.esc(course.name) + ' selesai.</h2><p>Lihat perkembangan dan sertifikatmu di halaman akun.</p><a class="btn-lp" href="account.html">Lihat akun</a></div><div class="continue-symbol"><i class="bi bi-trophy-fill"></i></div>');
    return;
  }
  if (next.type === 'quiz') {
    $('#continue').html('<div class="continue-copy"><span class="overline">Chapter review · ' + LP.esc(course.name) + '</span>' +
      '<h2>Quiz Bab ' + (next.bab + 1) + ': ' + LP.esc(next.chapter.t) + '</h2><p>Semua sub-bab sudah selesai. Ikuti quiz untuk membuka bab berikutnya.</p>' +
      '<a class="btn-lp" href="lesson.html?course=' + course.id + '&quiz=' + next.bab + '">Mulai quiz <i class="bi bi-arrow-right"></i></a></div>' +
      '<div class="continue-symbol"><i class="bi bi-patch-question-fill"></i></div>');
    return;
  }
  var item = next.item;
  var materialDone = !!LP.S.materialDone[item.key];
  $('#continue').html('<div class="continue-copy"><span class="overline">Continue your journey · ' + LP.esc(course.name) + '</span>' +
    '<h2>' + LP.esc(item.sub.t) + '</h2><p>' + done + ' dari ' + total + ' sub-bab selesai · ' + percent + '% progress</p>' +
    '<a class="btn-lp" href="lesson.html?course=' + course.id + '&bab=' + item.b + '&sub=' + item.s + (materialDone ? '#latihan' : '#materi') + '">' + (materialDone ? 'Lanjut latihan' : 'Lanjut materi') + ' <i class="bi bi-arrow-right"></i></a></div>' +
    '<div class="continue-symbol">' + LP.esc(course.glyph) + '</div>');
}

function renderDailyGoal() {
  var earned = LP.S.daily[LP.dateKey(0)] || 0;
  var percent = Math.min(100, Math.round(earned / LP.DAILY_GOAL * 100));
  $('#goal-text').text(earned + ' dari ' + LP.DAILY_GOAL + ' XP hari ini');
  $('#goal-bar').css('width', percent + '%');
  $('#stat-xp').text(LP.S.xp);
  $('#stat-streak').text(LP.streak());
  $('#stat-xp-top').text(LP.S.xp);
  $('#stat-streak-top').text(LP.streak());
}


function renderStreakCalendar() {
  var now = new Date();
  var year = now.getFullYear();
  var month = now.getMonth();
  var monthName = now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  var firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
  var daysInMonth = new Date(year, month + 1, 0).getDate();
  var todayKey = LP.dateKey(0);
  var cells = '<div class="streak-weekdays">' + ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(function (day) {
    return '<span>' + day + '</span>';
  }).join('') + '</div><div class="streak-days">';

  for (var blank = 0; blank < firstDay; blank++) cells += '<span class="streak-day empty" aria-hidden="true"></span>';
  for (var day = 1; day <= daysInMonth; day++) {
    var key = year + '-' + ('0' + (month + 1)).slice(-2) + '-' + ('0' + day).slice(-2);
    var active = Object.prototype.hasOwnProperty.call(LP.S.daily, key);
    var isToday = key === todayKey;
    var future = key > todayKey;
    cells += '<span class="streak-day' + (active ? ' active' : '') + (isToday ? ' today' : '') + (future ? ' future' : '') + '"' +
      (active ? ' title="Aktif belajar"' : '') + '>' + day + '</span>';
  }
  cells += '</div>';
  $('#streak-calendar').html('<div class="streak-calendar-head"><div><h2>Kalender belajar</h2><p>' + monthName + '</p></div><span class="streak-calendar-fire"><i class="bi bi-fire"></i> ' + LP.streak() + ' hari</span></div>' +
    cells + '<div class="streak-calendar-legend"><span><i class="legend-dot active"></i> Hari belajar</span><span><i class="legend-dot today"></i> Hari ini</span></div>');
}

function renderCourseProgress() {
  $('#course-progress').html(C.map(function (course) {
    var total = LP.flatSubs(course).length;
    var done = LP.doneCount(course);
    return '<p class="flex between small" style="margin:0 0 4px"><strong>' + course.name + '</strong><span>' + done + '/' + total + '</span></p>' +
      '<div class="progress thin" style="margin-bottom:14px"><div class="progress-bar" style="width:' + done / total * 100 + '%"></div></div>';
  }).join(''));
}

function renderLeaderboard() {
  var user = LP.user();
  var rows = [
    { name: 'Nadia Putri', xp: 420 }, { name: 'Rafi Akbar', xp: 310 },
    { name: 'Dina Aulia', xp: 280 }, { name: 'Fajar Ramadhan', xp: 150 },
    { name: user.name, xp: LP.S.xp, me: true }
  ].sort(function (a, b) { return b.xp - a.xp; });
  $('#leaderboard').html(rows.map(function (row, i) {
    return '<li class="' + (row.me ? 'me' : '') + '"><span>' + (i + 1) + '. ' + LP.esc(row.me ? 'Kamu' : row.name) + '</span><strong>' + row.xp + ' XP</strong></li>';
  }).join(''));
}

function renderAchievements() {
  var certCount = Object.keys(LP.userCertificates()).length;
  var badges = [
    ['bi-flag-fill', 'Langkah pertama', Object.keys(LP.S.done).length > 0],
    ['bi-fire', 'Streak 3 hari', LP.streak() >= 3],
    ['bi-lightning-charge-fill', '100 XP', LP.S.xp >= 100],
    ['bi-patch-check-fill', 'Sertifikat', certCount > 0]
  ];
  $('#badges').html(badges.map(function (b) {
    return '<div class="achv ' + (b[2] ? 'on' : '') + '"><i class="bi ' + b[0] + '"></i>' + b[1] + '</div>';
  }).join(''));
}

LP.pages.dashboard = function () {
  var course = LP.currentCourse();
  $('#greeting').text('Halo, ' + LP.user().name.split(' ')[0] + '!');
  renderContinueCard(course);
  LP.renderPath(course, $('#path'));
  renderDailyGoal();
  renderStreakCalendar();
  renderCourseProgress();
  renderLeaderboard();
  renderAchievements();
};

/* ---------- courses & course-detail ---------- */
LP.pages.courses = function () {
  $('#course-list').html(C.map(LP.courseCardHtml).join(''));
};

LP.pages['course-detail'] = function () {
  var course = LP.course(LP.param('course')) || LP.currentCourse();
  var total = LP.flatSubs(course).length;
  var done = LP.doneCount(course);
  $('#course-head').html(
    '<div class="tile" style="--course-color:' + course.col + ';--course-tint:' + course.tint + '">' + LP.esc(course.glyph) + '</div>' +
    '<div><h1>' + LP.esc(course.name) + '</h1>' +
    '<p>Pengajar ' + LP.esc(course.teacher) + ' · ' + LP.esc(course.level) + '</p></div>');
  $('#course-summary').text(done + ' dari ' + total + ' sub-bab selesai');
  $('#course-bar').css('width', Math.round(done / total * 100) + '%');
  LP.renderPath(course, $('#path'));
};

/* ---------- account & certificate ---------- */
function renderCertificates() {
  var owned = LP.userCertificates();
  var html = C.filter(function (c) { return owned[c.id]; }).map(function (course) {
    var cert = owned[course.id];
    return '<div class="flex between center wrap gap" style="padding:12px 0;border-top:2px solid var(--line)">' +
      '<div><strong>' + course.name + '</strong><div class="small text-muted">Diperoleh ' + LP.formatDate(cert.date) +
      ', <span class="text-success">Selesai</span></div></div>' +
      '<a class="btn-lp ghost" href="certificate.html?course=' + course.id + '">View Certificate</a></div>';
  }).join('');

  var claimable = C.filter(function (c) { return !owned[c.id] && LP.doneCount(c) >= LP.CERT_MIN_SUBS; });
  html += claimable.map(function (course) {
    return '<div class="flex between center wrap gap" style="padding:12px 0;border-top:2px solid var(--line)">' +
      '<div><strong>' + course.name + '</strong><div class="small text-muted">Syarat terpenuhi, sertifikat siap diklaim</div></div>' +
      '<button class="btn-lp good" data-claim="' + course.id + '">Klaim sertifikat</button></div>';
  }).join('');

  $('#certificates').html(html || '<div class="empty"><i class="bi bi-patch-check"></i>' +
    '<p style="margin:8px 0 14px">Belum ada sertifikat. Selesaikan minimal ' + LP.CERT_MIN_SUBS + ' sub-bab dalam satu course untuk mendapatkannya.</p>' +
    '<a class="btn-lp" href="courses.html">Pilih course</a></div>');
}

LP.pages.account = function () {
  var user = LP.user();
  $('#profile').html('<span class="profile-avatar">' + LP.esc(LP.initials(user.name)) + '</span>' +
    '<div><h1 class="h2" style="margin:0">' + LP.esc(user.name) + '</h1><p class="text-muted" style="margin:0">' + LP.esc(user.email) + '</p></div>');
  var subsDone = Object.keys(LP.S.done).length;
  $('#account-stats').html([['XP', LP.S.xp], ['Streak', LP.streak() + ' hari'], ['Sub-bab selesai', subsDone],
    ['Hari belajar', Object.keys(LP.S.daily).length]].map(function (s) {
    return '<div><b>' + s[1] + '</b><span class="text-muted small">' + s[0] + '</span></div>';
  }).join(''));
  renderCertificates();
};

$(document).on('click', '[data-claim]', function () {
  if (LP.claimCertificate($(this).data('claim'))) renderCertificates();
});

LP.pages.certificate = function () {
  var course = LP.course(LP.param('course'));
  var cert = course && LP.userCertificates()[course.id];
  if (!cert) {
    location.replace('account.html');   // bukan pemilik atau belum diklaim
    return;
  }
  $('#certificate').html(
    '<img src="mark.png" alt="LinguaPath"><p class="text-muted" style="margin:8px 0 0">LinguaPath Learning Platform</p>' +
    '<h1>Certificate of Completion</h1><p>Diberikan kepada</p>' +
    '<div class="who-name">' + LP.esc(cert.holder) + '</div>' +
    '<p>atas keberhasilan menyelesaikan kelas</p><h2>' + course.name + '</h2>' +
    '<p class="text-muted">Pada ' + LP.formatDate(cert.date) + '</p>' +
    '<p class="no">Nomor sertifikat ' + cert.no + '</p>');
};

$(document).on('click', '#btn-print', function () { window.print(); });


/* Evaluasi belajar: ringkasan progres dan hasil latihan per sub-bab. */
LP.pages.progress = function () {
  var total = 0;
  var done = 0;
  var evaluationRows = [];
  C.forEach(function (course) {
    var items = LP.flatSubs(course);
    total += items.length;
    done += LP.doneCount(course);
    items.forEach(function (item) {
      var result = LP.S.evaluation[item.key];
      if (result) {
        evaluationRows.push('<tr><td>' + LP.esc(course.name) + '</td><td>' + LP.esc(item.sub.t) + '</td><td>' + result.lastScore + '/' + (result.totalQuestions || 3) + '</td><td><span class="pill ' + (result.passed ? 'green' : 'yellow') + '">' + (result.passed ? 'Lulus' : 'Perlu latihan') + '</span></td><td>' + result.attempts + ' kali</td></tr>');
      }
    });
    course.bab.forEach(function (chapter, babIndex) {
      var quizResult = LP.S.evaluation[LP.chapterKey(course, babIndex)];
      if (quizResult) {
        evaluationRows.push('<tr><td>' + LP.esc(course.name) + '</td><td>Quiz Bab ' + (babIndex + 1) + ': ' + LP.esc(chapter.t) + '</td><td>' + quizResult.lastScore + '/' + (quizResult.totalQuestions || 5) + '</td><td><span class="pill ' + (quizResult.passed ? 'green' : 'yellow') + '">' + (quizResult.passed ? 'Lulus' : 'Perlu latihan') + '</span></td><td>' + quizResult.attempts + ' kali</td></tr>');
      }
    });
  });
  var percent = total ? Math.round(done / total * 100) : 0;
  $('#evaluation-summary').html([
    ['Materi selesai', done + '/' + total],
    ['Penyelesaian', percent + '%'],
    ['XP terkumpul', LP.S.xp],
    ['Hari belajar', Object.keys(LP.S.daily).length]
  ].map(function (item) { return '<div><b>' + item[1] + '</b><span class="text-muted small">' + item[0] + '</span></div>'; }).join(''));
  $('#evaluation-bar').css('width', percent + '%');
  $('#evaluation-rows').html(evaluationRows.join('') || '<tr><td colspan="5" class="text-muted text-center">Belum ada evaluasi. Selesaikan latihan sub-bab atau quiz bab untuk melihat hasilnya.</td></tr>');
};
