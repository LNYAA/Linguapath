/* lesson.js: materi, latihan sub-bab, dan quiz di akhir setiap bab. */
(function () {
  var PASS_SCORE = 2;
  var CHAPTER_PASS_RATIO = 0.8;
  var XP_PER_ANSWER = 10;
  var CHAPTER_QUIZ_XP = 25;
  var lesson;

  function shuffle(list) {
    return list.slice().sort(function () { return Math.random() - 0.5; });
  }

  function makeQuestions(pairs, allPairs, limit) {
    var uniquePairs = [];
    var seen = {};
    pairs.forEach(function (pair) {
      var signature = pair[0] + '|' + pair[1];
      if (!seen[signature]) {
        seen[signature] = true;
        uniquePairs.push(pair);
      }
    });

    return shuffle(uniquePairs).slice(0, limit).map(function (pair) {
      var wrong = shuffle(allPairs.filter(function (other) {
        return other[1] !== pair[1];
      }).map(function (other) { return other[1]; }).filter(function (meaning, index, list) {
        return list.indexOf(meaning) === index;
      })).slice(0, 2);
      return {
        term: pair[0],
        answer: pair[1],
        options: shuffle([pair[1]].concat(wrong))
      };
    });
  }

  function allCoursePairs(course) {
    var pairs = [];
    course.bab.forEach(function (chapter) {
      chapter.s.forEach(function (sub) {
        pairs = pairs.concat(sub.v);
      });
    });
    return pairs;
  }

  function buildSubExercise(course, item) {
    var questions = makeQuestions(item.sub.v, allCoursePairs(course), 3);
    return {
      index: 0,
      score: 0,
      selected: null,
      checked: false,
      questions: questions,
      wrongTerms: [],
      recorded: false
    };
  }

  function buildChapterQuiz(course, babIndex) {
    var chapterPairs = [];
    course.bab[babIndex].s.forEach(function (sub) {
      chapterPairs = chapterPairs.concat(sub.v);
    });
    return {
      index: 0,
      score: 0,
      selected: null,
      checked: false,
      questions: makeQuestions(chapterPairs, allCoursePairs(course), 5),
      wrongTerms: [],
      recorded: false
    };
  }

  function speak(text) {
    if (!window.speechSynthesis || !lesson) return;
    window.speechSynthesis.cancel();
    var phrase = text.split(' (')[0].replace('…', '');
    var utterance = new SpeechSynthesisUtterance(phrase);
    utterance.lang = lesson.course.lang;
    window.speechSynthesis.speak(utterance);
  }

  function renderSidebar() {
    var states = {};
    LP.pathStates(lesson.course).forEach(function (item) {
      states[item.key] = item.state;
    });

    var activeBab = lesson.mode === 'quiz' ? lesson.babIndex : lesson.item.b;
    var html = lesson.course.bab.map(function (bab, babIndex) {
      var isOpen = babIndex === activeBab ? ' in' : '';
      var subs = bab.s.map(function (sub, subIndex) {
        var key = LP.subKey(lesson.course, babIndex, subIndex);
        var state = states[key];
        var isCurrent = lesson.mode === 'lesson' && key === lesson.item.key;
        var locked = state === 'locked';
        var materialDone = !!LP.S.materialDone[key];
        var unitUrl = 'lesson.html?course=' + lesson.course.id + '&bab=' + babIndex + '&sub=' + subIndex;
        var title = locked
          ? '<div class="lesson-unit-title locked"><span class="lesson-unit-number"><i class="bi bi-lock-fill"></i></span><span>' + LP.esc(sub.t) + '</span></div>'
          : '<a class="lesson-unit-title' + (isCurrent ? ' current' : '') + '" href="' + unitUrl + '#materi"><span class="lesson-unit-number ' + (state === 'done' ? 'done' : '') + '">' +
            (state === 'done' ? '<i class="bi bi-check-lg"></i>' : (babIndex + 1) + '.' + (subIndex + 1)) +
            '</span><span>' + LP.esc(sub.t) + '</span></a>';

        var activeStep = isCurrent ? (location.hash === '#latihan' && materialDone ? 'exercise' : 'material') : '';
        var steps = locked ? '' : '<div class="lesson-unit-steps">' +
          '<a class="lesson-step' + (activeStep === 'material' ? ' active' : '') + '" href="' + unitUrl + '#materi"><i class="bi bi-journal-text"></i><span>Materi</span>' +
            (materialDone ? '<i class="bi bi-check-circle-fill step-done"></i>' : '') + '</a>' +
          (materialDone
            ? '<a class="lesson-step' + (activeStep === 'exercise' ? ' active' : '') + '" href="' + unitUrl + '#latihan"><i class="bi bi-pencil-square"></i><span>Latihan</span>' +
              (state === 'done' ? '<i class="bi bi-check-circle-fill step-done"></i>' : '') + '</a>'
            : '<span class="lesson-step step-disabled" aria-disabled="true"><i class="bi bi-lock"></i><span>Latihan</span></span>') +
          '</div>';
        return '<div class="lesson-unit' + (locked ? ' is-locked' : '') + (isCurrent ? ' is-current' : '') + '">' + title + steps + '</div>';
      }).join('');

      var quizPassed = LP.chapterQuizPassed(lesson.course, babIndex);
      var quizReady = LP.chapterQuizReady(lesson.course, babIndex);
      var quizActive = lesson.mode === 'quiz' && lesson.babIndex === babIndex;
      var quizLocked = !quizPassed && !quizReady;
      var quizUrl = 'lesson.html?course=' + lesson.course.id + '&quiz=' + babIndex;
      var quizRow = quizLocked
        ? '<div class="lesson-quiz-link locked"><span class="lesson-quiz-icon"><i class="bi bi-lock-fill"></i></span><span>Quiz Bab ' + (babIndex + 1) + '<small>Selesaikan semua latihan</small></span></div>'
        : '<a class="lesson-quiz-link' + (quizActive ? ' active' : '') + (quizPassed ? ' completed' : '') + '" href="' + quizUrl + '"><span class="lesson-quiz-icon"><i class="bi ' + (quizPassed ? 'bi-check-lg' : 'bi-patch-question-fill') + '"></i></span><span>Quiz Bab ' + (babIndex + 1) + '<small>' + (quizPassed ? 'Sudah diselesaikan' : '5 pertanyaan · Wajib lulus') + '</small></span></a>';

      return '<section class="lesson-chapter"><a class="bab-h" data-toggle="collapse" href="#bab-' + babIndex + '"><span>Bab ' + (babIndex + 1) + ' <small>' + LP.esc(bab.t) + '</small></span><i class="bi bi-chevron-down"></i></a>' +
        '<div class="collapse' + isOpen + '" id="bab-' + babIndex + '">' + subs + quizRow + '</div></section>';
    }).join('');

    var $disc = $('#discussion').detach();
    $('#lesson-sidebar').html('<div class="card-lp lesson-outline"><a class="back" href="course-detail.html?course=' + lesson.course.id + '"><i class="bi bi-arrow-left"></i> Daftar course</a>' +
      '<div class="outline-course"><span class="outline-course-glyph">' + LP.esc(lesson.course.glyph) + '</span><div><strong>' + LP.esc(lesson.course.name) + '</strong><small>Materi pembelajaran</small></div></div>' + html + '</div>');
    if ($disc.length) { $('#lesson-sidebar').append($disc); }
  }

  function renderVocabulary() {
    return lesson.item.sub.v.map(function (pair) {
      var parts = pair[0].split(' (');
      var reading = parts[1] ? '<div class="r">' + LP.esc(parts[1].slice(0, -1)) + '</div>' : '';
      return '<div class="col-sm-6" style="margin-bottom:10px"><div class="vw">' +
        '<button type="button" class="say" data-speak="' + LP.esc(pair[0]) + '" aria-label="Dengarkan ' + LP.esc(parts[0]) + '"><i class="bi bi-volume-up-fill"></i></button>' +
        '<div><div class="w">' + LP.esc(parts[0]) + '</div>' + reading + '<div class="m">' + LP.esc(pair[1]) + '</div></div></div></div>';
    }).join('');
  }

  function renderLearningNotes() {
    var notes = lesson.item.sub.notes || {};
    var example = notes.example || lesson.item.sub.v[0][0] + ' — ' + lesson.item.sub.v[0][1];
    return '<div class="lesson-note-grid">' +
      '<section class="lesson-note tip-note"><div class="lesson-note-icon"><i class="bi bi-lightbulb-fill"></i></div><div><span class="note-label">Tips penggunaan</span><p>' + LP.esc(notes.tip || lesson.item.sub.n) + '</p></div></section>' +
      '<section class="lesson-note fyi-note"><div class="lesson-note-icon"><i class="bi bi-stars"></i></div><div><span class="note-label">Tahukah kamu?</span><p>' + LP.esc(notes.fyi || 'Latih pengucapan kata secara perlahan, lalu ulangi dalam satu kalimat sederhana.') + '</p></div></section>' +
      '</div><section class="lesson-example"><div class="example-visual"><div class="example-visual-icon"><i class="' + LP.esc(notes.icon || 'bi bi-chat-square-heart-fill') + '"></i></div><span>CONTOH SITUASI</span></div><div class="example-copy"><h3>Gunakan dalam percakapan</h3><p class="example-phrase">' + LP.esc(example) + '</p><button type="button" class="say say-inline" data-speak="' + LP.esc(example.split(' — ')[0]) + '"><i class="bi bi-volume-up-fill"></i> Dengarkan contoh</button></div></section>';
  }

  function renderFeedback(activity, question, isChapterQuiz) {
    var correct = question.options[activity.selected] === question.answer;
    var xpNote = correct ? (activity.lastXp ? ' +' + activity.lastXp + ' XP' : '') : '';
    var last = activity.index + 1 >= activity.questions.length;
    var explanation = isChapterQuiz
      ? 'Ingat kembali kosakata dan contoh pada bab ini sebelum memilih jawaban.'
      : lesson.item.sub.n;
    return '<div class="fb ' + (correct ? 'ok' : 'no') + '" style="margin-top:8px"><div>' +
      '<strong><i class="bi ' + (correct ? 'bi-check-circle-fill' : 'bi-x-circle-fill') + '"></i> ' + (correct ? 'Benar!' + xpNote : 'Belum tepat') + '</strong>' +
      (correct ? '' : '<div>Jawaban yang tepat: ' + LP.esc(question.answer) + '</div>') +
      '<div class="small">' + LP.esc(explanation) + '</div></div>' +
      '<button class="btn-lp ' + (correct ? 'good' : 'bad') + '" id="btn-next">' + (last ? 'Lihat hasil' : 'Lanjut') + '</button></div>';
  }

  function renderActivity(activity, targetSelector, isChapterQuiz) {
    var done = activity.index >= activity.questions.length;
    var percent = Math.min(activity.index + (activity.checked ? 1 : 0), activity.questions.length) / activity.questions.length * 100;
    var html = '<div class="progress lesson-progress"><div class="progress-bar" style="width:' + percent + '%"></div></div>';

    if (done) {
      if (isChapterQuiz) {
        $(targetSelector).html(html + renderChapterQuizResult());
      } else {
        $(targetSelector).html(html + renderSubResult());
      }
      return;
    }

    var question = activity.questions[activity.index];
    var options = question.options.map(function (text, index) {
      var cls = activity.checked ? (text === question.answer ? 'ok' : index === activity.selected ? 'no' : '') : (index === activity.selected ? 'sel' : '');
      return '<button type="button" class="opt ' + cls + '" data-option="' + index + '"' + (activity.checked ? ' disabled' : '') + '>' + LP.esc(text) + '</button>';
    }).join('');
    var footer = activity.checked
      ? renderFeedback(activity, question, isChapterQuiz)
      : '<button class="btn-lp exercise-check" id="btn-check"' + (activity.selected === null ? ' disabled' : '') + '>Periksa jawaban</button>';
    var prompt = isChapterQuiz ? 'Pilih arti yang paling tepat dari kosakata berikut.' : 'Pilih terjemahan yang paling tepat.';
    $(targetSelector).html(html + '<div class="exercise-question"><span class="eyebrow">Pertanyaan ' + (activity.index + 1) + ' dari ' + activity.questions.length + '</span><p class="text-muted" style="margin:8px 0 4px">' + prompt + '</p><h3>' + LP.esc(question.term) + '</h3></div>' + options + footer);
  }

  function nextSubAction() {
    var next = LP.nextLearningStep(lesson.course);
    if (next && next.type === 'sub') {
      return '<a class="btn-lp" href="lesson.html?course=' + lesson.course.id + '&bab=' + next.item.b + '&sub=' + next.item.s + '#materi">Lanjut ke sub-bab berikutnya <i class="bi bi-arrow-right"></i></a>';
    }
    if (next && next.type === 'quiz') {
      return '<a class="btn-lp" href="lesson.html?course=' + lesson.course.id + '&quiz=' + next.bab + '">Lanjut ke Quiz Bab ' + (next.bab + 1) + ' <i class="bi bi-arrow-right"></i></a>';
    }
    if (LP.doneCount(lesson.course) >= LP.CERT_MIN_SUBS) {
      return '<a class="btn-lp" href="account.html">Lihat pencapaian di akun</a>';
    }
    return '<a class="btn-lp ghost" href="course-detail.html?course=' + lesson.course.id + '">Kembali ke learning path</a>';
  }

  function renderSubResult() {
    var ex = lesson.exercise;
    var passed = ex.score >= PASS_SCORE;
    var review = ex.wrongTerms.length
      ? '<p class="text-muted">Ulangi kosakata: ' + ex.wrongTerms.map(function (term) { return '<strong>' + LP.esc(term.split(' (')[0]) + '</strong>'; }).join(', ') + '.</p>' : '';
    return '<div class="text-center activity-result"><div class="trophy"><i class="bi ' + (passed ? 'bi-trophy-fill' : 'bi-arrow-repeat') + '"></i></div>' +
      '<h3>' + (passed ? 'Latihan selesai!' : 'Coba sekali lagi, ya!') + '</h3>' +
      '<p class="text-muted">' + ex.score + ' dari ' + ex.questions.length + ' jawaban benar. Minimal ' + PASS_SCORE + ' jawaban benar untuk menyelesaikan sub-bab.</p>' + review +
      '<div class="activity-result-actions"><button class="btn-lp ghost" id="btn-redo">Ulangi latihan</button>' + (passed ? nextSubAction() : '') + '</div></div>';
  }

  function renderChapterQuizResult() {
    var quiz = lesson.quiz;
    var passMark = Math.ceil(quiz.questions.length * CHAPTER_PASS_RATIO);
    var passed = quiz.score >= passMark;
    var nextChapter = lesson.babIndex + 1;
    var action = '';
    if (passed && nextChapter < lesson.course.bab.length) {
      action = '<a class="btn-lp" href="lesson.html?course=' + lesson.course.id + '&bab=' + nextChapter + '&sub=0#materi">Buka Bab ' + (nextChapter + 1) + ' <i class="bi bi-arrow-right"></i></a>';
    } else if (passed) {
      action = '<a class="btn-lp" href="course-detail.html?course=' + lesson.course.id + '">Lihat ringkasan course</a>';
    }
    return '<div class="text-center activity-result"><div class="trophy"><i class="bi ' + (passed ? 'bi-trophy-fill' : 'bi-arrow-repeat') + '"></i></div>' +
      '<h3>' + (passed ? 'Quiz bab berhasil!' : 'Belum lulus, coba lagi!') + '</h3>' +
      '<p class="text-muted">' + quiz.score + ' dari ' + quiz.questions.length + ' jawaban benar. Kamu perlu minimal ' + passMark + ' jawaban benar untuk membuka bab berikutnya.</p>' +
      '<div class="activity-result-actions"><button class="btn-lp ghost" id="btn-redo">Ulangi quiz</button>' + action + '</div></div>';
  }

  function renderExercise() {
    if (!LP.S.materialDone[lesson.item.key]) {
      $('#exercise').html('<div class="practice-locked"><i class="bi bi-lock"></i><strong>Latihan belum terbuka</strong><p>Selesaikan materi di atas terlebih dahulu. Setelah itu, latihan sub-bab ini akan terbuka.</p></div>');
      return;
    }
    renderActivity(lesson.exercise, '#exercise', false);
  }

  function renderChapterQuizPage() {
    var bab = lesson.course.bab[lesson.babIndex];
    var passed = LP.chapterQuizPassed(lesson.course, lesson.babIndex);
    $('#lesson-main').html('<a class="back" href="course-detail.html?course=' + lesson.course.id + '"><i class="bi bi-arrow-left"></i> Kembali ke course</a>' +
      '<div class="page-heading quiz-page-heading"><span class="eyebrow">Evaluasi akhir bab</span><h1 class="lesson-title">Quiz Bab ' + (lesson.babIndex + 1) + '</h1>' +
      '<p class="lesson-intro">' + LP.esc(bab.t) + '. Uji pemahamanmu sebelum membuka bab berikutnya.</p>' +
      '<div class="lesson-meta"><span><i class="bi bi-list-check"></i> ' + lesson.quiz.questions.length + ' pertanyaan</span><span><i class="bi bi-award"></i> Nilai minimal 80%</span></div></div>' +
      '<section class="card-lp quiz-card"><div class="quiz-card-head"><div><span class="eyebrow">Chapter quiz</span><h2>Seberapa jauh kamu memahami bab ini?</h2><p>Pilih satu jawaban yang paling tepat. Kamu bisa mengulang quiz jika belum mencapai nilai minimum.</p></div>' +
      '<span class="quiz-card-icon"><i class="bi bi-patch-question-fill"></i></span></div>' +
      (passed ? '<div class="quiz-already-passed"><i class="bi bi-check-circle-fill"></i> Quiz bab ini sudah pernah kamu selesaikan. Kamu tetap boleh mengulang untuk berlatih.</div>' : '') +
      '<div id="chapter-quiz"></div></section>');
    renderActivity(lesson.quiz, '#chapter-quiz', true);
  }

  function renderMain() {
    if (lesson.mode === 'quiz') {
      renderChapterQuizPage();
      return;
    }

    var item = lesson.item;
    var subCount = LP.flatSubs(lesson.course).length;
    var flatIndex = LP.flatSubs(lesson.course).findIndex(function (entry) { return entry.key === item.key; }) + 1;
    var materialDone = !!LP.S.materialDone[item.key];
    var materialAction = materialDone
      ? '<div class="material-complete-state"><i class="bi bi-check-circle-fill"></i><span>Materi sudah dipelajari. Kamu bisa mengulang bacaan kapan saja.</span></div>'
      : '<div class="material-next"><p>Sudah membaca dan memahami materi ini?</p><button type="button" class="btn-lp" id="btn-material-done">Materi selesai, lanjut ke latihan <i class="bi bi-arrow-right"></i></button></div>';
    var exerciseContent = materialDone
      ? '<div id="exercise"></div>'
      : '<div id="exercise"></div>';

    $('#lesson-sidebar #discussion').remove();
    $('#lesson-main').html(
      '<a class="back" href="course-detail.html?course=' + lesson.course.id + '"><i class="bi bi-arrow-left"></i> Kembali ke course</a>' +
      '<div class="page-heading"><span class="eyebrow">Bab ' + (item.b + 1) + ' · ' + LP.esc(item.bab.t) + '</span>' +
      '<h1 class="lesson-title">' + LP.esc(item.sub.t) + '</h1><p class="lesson-intro">' + LP.esc(item.sub.n) + '</p>' +
      '<div class="lesson-meta"><span><i class="bi bi-book"></i> Materi ' + flatIndex + ' dari ' + subCount + '</span><span><i class="bi bi-clock"></i> 5–8 menit</span></div></div>' +
      '<section class="card-lp lesson-material" id="materi"><div class="card-title-row"><div><span class="eyebrow">Pahami konsepnya</span><h2 class="h3">Materi pembelajaran</h2></div><span class="pill">READ · LISTEN · LEARN</span></div>' +
      '<p class="lesson-explanation">' + LP.esc(item.sub.n) + '</p>' + renderLearningNotes() +
      '<div class="card-title-row vocabulary-heading"><div><span class="eyebrow">Kamus mini</span><h2 class="h3">Kosakata penting</h2></div><span class="pill green">Klik ikon suara</span></div>' +
      '<div class="row vocabulary-grid">' + renderVocabulary() + '</div>' +
      '<div class="listening-hint"><i class="bi bi-headphones"></i><span>Dengarkan setiap kata, lalu tirukan pengucapannya dengan suara lantang.</span></div>' + materialAction + '</section>' +
      '<section class="card-lp exercise-section" id="latihan"><div class="card-title-row"><div><span class="eyebrow">Cek pemahamanmu</span><h2 class="h3">Latihan sub-bab</h2></div><span class="pill yellow">PRACTICE</span></div>' + exerciseContent + '</section>' +
      '<section class="sub-discussion" id="discussion"><div class="discussion-head"><div><span class="eyebrow">Belajar bersama</span><h2>Diskusi materi</h2>' +
      '<p>Tanyakan hal yang masih belum jelas pada topik ' + LP.esc(item.sub.t) + '.</p></div><span class="pill">' + LP.esc(lesson.course.name) + '</span></div>' +
      '<div id="sub-discussion-thread" class="chat" aria-live="polite"></div>' +
      '<form id="sub-discussion-form" class="chat-form" novalidate><div class="form-group" id="sub-chat-group"><input id="sub-chat-input" class="form-control" autocomplete="off" placeholder="Tulis pertanyaan atau tanggapanmu..." aria-label="Pesan diskusi"><span id="sub-chat-error" class="help-block" hidden>Pesan tidak boleh kosong.</span></div>' +
      '<button type="submit" class="btn-lp"><i class="bi bi-send"></i> Kirim</button></form></section>');

    $('#lesson-sidebar').append($('#discussion'));
    renderExercise();
    if (LP.initInlineDiscussion) LP.initInlineDiscussion(item.key);
    if (location.hash) {
      window.setTimeout(function () {
        var hash = location.hash.substring(1);
        if (hash === 'latihan' && !LP.S.materialDone[item.key]) hash = 'materi';
        var target = document.getElementById(hash);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  }

  function recordEvaluation() {
    var ex = lesson.exercise;
    if (ex.recorded) return;
    ex.recorded = true;
    var current = LP.S.evaluation[lesson.item.key] || { attempts: 0, lastScore: 0, passed: false };
    current.attempts += 1;
    current.lastScore = ex.score;
    current.totalQuestions = ex.questions.length;
    current.passed = current.passed || ex.score >= PASS_SCORE;
    current.lastAttempt = new Date().toISOString();
    LP.S.evaluation[lesson.item.key] = current;

    if (ex.score >= PASS_SCORE) {
      LP.S.done[lesson.item.key] = true;
      LP.markActivity();
    }
    LP.save();
    LP.refreshChips();
    renderSidebar();
  }

  function recordChapterQuiz() {
    var quiz = lesson.quiz;
    if (quiz.recorded) return;
    quiz.recorded = true;
    var passMark = Math.ceil(quiz.questions.length * CHAPTER_PASS_RATIO);
    var key = LP.chapterKey(lesson.course, lesson.babIndex);
    var result = LP.S.evaluation[key] || { attempts: 0, passed: false };
    result.attempts += 1;
    result.lastScore = quiz.score;
    result.totalQuestions = quiz.questions.length;
    result.passed = result.passed || quiz.score >= passMark;
    result.lastAttempt = new Date().toISOString();
    LP.S.evaluation[key] = result;

    if (quiz.score >= passMark) {
      LP.S.chapterQuiz[key] = true;
      LP.addXp(CHAPTER_QUIZ_XP, 'chapter-quiz|' + key);
      LP.markActivity();
    }
    LP.save();
    LP.refreshChips();
    renderSidebar();
  }

  function getActiveActivity() {
    return lesson.mode === 'quiz' ? lesson.quiz : lesson.exercise;
  }

  function checkAnswer() {
    var activity = getActiveActivity();
    var question = activity.questions[activity.index];
    activity.checked = true;
    activity.lastXp = 0;
    if (question.options[activity.selected] === question.answer) {
      activity.score += 1;
      if (lesson.mode === 'quiz') {
        activity.lastXp = LP.addXp(5, 'chapter-quiz-answer|' + LP.chapterKey(lesson.course, lesson.babIndex) + '|' + question.term);
      } else {
        activity.lastXp = LP.addXp(XP_PER_ANSWER, lesson.item.key + '|' + question.term);
      }
    } else {
      activity.wrongTerms.push(question.term);
    }
    if (lesson.mode === 'quiz') renderActivity(lesson.quiz, '#chapter-quiz', true);
    else renderExercise();
  }

  function nextQuestion() {
    var activity = getActiveActivity();
    activity.index += 1;
    activity.selected = null;
    activity.checked = false;
    if (activity.index >= activity.questions.length) {
      if (lesson.mode === 'quiz') recordChapterQuiz();
      else recordEvaluation();
    }
    if (lesson.mode === 'quiz') renderActivity(lesson.quiz, '#chapter-quiz', true);
    else renderExercise();
  }

  function markMaterialDone() {
    LP.S.materialDone[lesson.item.key] = true;
    LP.save();
    renderSidebar();
    renderMain();
    window.setTimeout(function () {
      var target = document.getElementById('latihan');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }

  function bindEvents() {
    $(document)
      .off('click.lesson')
      .on('click.lesson', '[data-speak]', function () { speak($(this).data('speak')); })
      .on('click.lesson', '[data-option]', function () {
        var activity = getActiveActivity();
        activity.selected = Number($(this).data('option'));
        if (lesson.mode === 'quiz') renderActivity(lesson.quiz, '#chapter-quiz', true);
        else renderExercise();
      })
      .on('click.lesson', '#btn-check', checkAnswer)
      .on('click.lesson', '#btn-next', nextQuestion)
      .on('click.lesson', '#btn-redo', function () {
        if (lesson.mode === 'quiz') {
          lesson.quiz = buildChapterQuiz(lesson.course, lesson.babIndex);
          renderActivity(lesson.quiz, '#chapter-quiz', true);
        } else {
          lesson.exercise = buildSubExercise(lesson.course, lesson.item);
          renderExercise();
        }
      })
      .on('click.lesson', '#btn-material-done', markMaterialDone);
  }

  LP.pages.lesson = function () {
    var course = LP.course(LP.param('course'));
    if (!course) {
      location.replace('courses.html');
      return;
    }

    if (LP.param('quiz') !== null) {
      var babIndex = Number(LP.param('quiz'));
      if (!course.bab[babIndex] || (!LP.chapterQuizReady(course, babIndex) && !LP.chapterQuizPassed(course, babIndex))) {
        location.replace('course-detail.html?course=' + course.id);
        return;
      }
      lesson = {
        mode: 'quiz',
        course: course,
        babIndex: babIndex,
        quiz: buildChapterQuiz(course, babIndex)
      };
    } else {
      var item = LP.pathStates(course).filter(function (entry) {
        return entry.b === Number(LP.param('bab')) && entry.s === Number(LP.param('sub'));
      })[0];
      if (!item || item.state === 'locked') {
        location.replace('course-detail.html?course=' + course.id);
        return;
      }
      lesson = {
        mode: 'lesson',
        course: course,
        item: item,
        exercise: buildSubExercise(course, item)
      };
    }

    renderSidebar();
    renderMain();
    bindEvents();
  };
})();
