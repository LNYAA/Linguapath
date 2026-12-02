/* admin.js: fungsi pengelolaan kursus, profil pengajar, dan laporan. */
(function () {
  function uniqueTeachers() {
    var saved = LP.safeParse(localStorage.getItem('lp_teachers'), []);
    var names = C.map(function (course) { return course.teacher; });
    if (Array.isArray(saved)) {
      saved.forEach(function (teacher) {
        if (teacher && teacher.name && names.indexOf(teacher.name) < 0) names.push(teacher.name);
      });
    }
    return names;
  }

  function customCourses() {
    var saved = LP.safeParse(localStorage.getItem('lp_custom_courses'), []);
    return Array.isArray(saved) ? saved : [];
  }

  LP.pages['admin-dashboard'] = function () {
    var certCount = 0;
    Object.keys(LP.S.certs).forEach(function (email) { certCount += Object.keys(LP.S.certs[email]).length; });
    var teachers = uniqueTeachers();
    $('#admin-stats').html([
      ['Role sistem', '2'], ['Profil pengajar', teachers.length], ['Kursus aktif', C.length], ['Sertifikat terbit', certCount]
    ].map(function (item) {
      return '<div><b>' + item[1] + '</b><span class="text-muted small">' + item[0] + '</span></div>';
    }).join(''));
    $('#user-rows').html('<tr><td>Andi Pratama</td><td><span class="pill green">User</span></td></tr>' +
      '<tr><td>Admin LinguaPath</td><td><span class="pill">Admin</span></td></tr>');
    $('#course-rows').html(C.map(function (course) {
      return '<tr><td>' + LP.esc(course.name) + '</td><td>' + LP.esc(course.teacher) + '</td><td>' + LP.esc(course.level) + '</td><td>' + LP.flatSubs(course).length + '</td></tr>';
    }).join(''));
  };

  LP.pages['admin-users'] = function () {
    $('#admin-user-list').html(
      '<tr><td>Andi Pratama</td><td>andi@gmail.com</td><td><span class="pill green">User</span></td></tr>' +
      '<tr><td>Admin LinguaPath</td><td>admin@linguapath.demo</td><td><span class="pill">Admin</span></td></tr>'
    );
  };

  function renderAdminCourses() {
    $('#admin-course-list').html(C.map(function (course) {
      var custom = course.id.indexOf('custom-') === 0;
      return '<tr><td>' + LP.esc(course.name) + (custom ? ' <span class="pill green">Custom</span>' : '') + '</td><td>' + LP.esc(course.teacher) + '</td><td>' + LP.esc(course.level) + '</td><td>' + LP.flatSubs(course).length + '</td><td>' +
        '<button class="btn btn-xs btn-default" type="button" data-edit-course="' + course.id + '">Edit</button> ' + (custom ? '<button class="btn btn-xs btn-danger" type="button" data-remove-course="' + course.id + '">Hapus</button>' : '<span class="text-muted small">Course utama</span>') + '</td></tr>';
    }).join(''));
    var teacherOptions = uniqueTeachers().map(function (name) { return '<option value="' + LP.esc(name) + '">' + LP.esc(name) + '</option>'; }).join('');
    $('#course-teacher').html(teacherOptions);
  }

  LP.pages['admin-courses'] = function () {
    renderAdminCourses();
  };

  $(document).on('submit', '#add-course-form', function (event) {
    event.preventDefault();
    var name = $.trim($('#course-name').val());
    var teacher = $('#course-teacher').val();
    var glyph = $.trim($('#course-glyph').val()) || 'Aa';
    var editingId = $('#course-id').val();
    if (!name || !teacher) return;

    if (editingId) {
      var existing = C.filter(function (course) { return course.id === editingId; })[0];
      if (!existing) return;
      existing.name = name;
      existing.glyph = glyph;
      existing.teacher = teacher;
      if (editingId.indexOf('custom-') === 0) {
        var savedCustom = customCourses().map(function (course) { return course.id === editingId ? existing : course; });
        localStorage.setItem('lp_custom_courses', JSON.stringify(savedCustom));
      } else {
        var overrides = LP.safeParse(localStorage.getItem('lp_course_overrides'), {});
        if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) overrides = {};
        overrides[editingId] = { name: name, glyph: glyph, teacher: teacher };
        localStorage.setItem('lp_course_overrides', JSON.stringify(overrides));
      }
      $('#add-course-form')[0].reset();
      $('#course-id').val('');
      $('#course-submit').text('Tambah kursus');
      renderAdminCourses();
      return;
    }

    var id = 'custom-' + Date.now();
    var words = [
      ['Hello', 'Halo'], ['Thank you', 'Terima kasih'], ['Goodbye', 'Sampai jumpa'], ['Please', 'Tolong'], ['Sorry', 'Maaf']
    ];
    var subs = words.map(function (pair, index) {
      return { t: 'Materi dasar ' + (index + 1), n: 'Pelajari kosakata dasar, perhatikan arti, lalu gunakan dalam kalimat sederhana.', v: [pair, ['How are you?', 'Apa kabar?'], ['My name is…', 'Nama saya…'], ['Yes', 'Ya']] };
    });
    var course = {
      id: id, name: name, glyph: glyph, col: '#4268e8', tint: '#edf2ff', level: 'Pemula', lang: 'en-US', teacher: teacher,
      desc: 'Kursus tambahan yang dibuat oleh Admin LinguaPath.', bab: [{ t: 'Materi pengantar', s: subs }]
    };
    var saved = customCourses();
    saved.push(course);
    localStorage.setItem('lp_custom_courses', JSON.stringify(saved));
    C.push(course);
    $('#add-course-form')[0].reset();
    renderAdminCourses();
  });

  $(document).on('click', '[data-edit-course]', function () {
    var id = $(this).attr('data-edit-course');
    var course = C.filter(function (item) { return item.id === id; })[0];
    if (!course) return;
    $('#course-id').val(course.id);
    $('#course-name').val(course.name);
    $('#course-glyph').val(course.glyph);
    $('#course-teacher').val(course.teacher);
    $('#course-submit').text('Simpan perubahan');
    $('html, body').animate({ scrollTop: $('#add-course-form').offset().top - 90 }, 250);
  });

  $(document).on('click', '#cancel-course-edit', function () {
    $('#add-course-form')[0].reset();
    $('#course-id').val('');
    $('#course-submit').text('Tambah kursus');
  });

  $(document).on('click', '[data-remove-course]', function () {
    var id = $(this).attr('data-remove-course');
    var saved = customCourses().filter(function (course) { return course.id !== id; });
    localStorage.setItem('lp_custom_courses', JSON.stringify(saved));
    C.splice(0, C.length, ...C.filter(function (course) { return course.id !== id; }));
    renderAdminCourses();
  });

  LP.pages['admin-teachers'] = function () {
    renderTeachers();
  };

  function renderTeachers() {
    var defaults = C.map(function (course) { return { name: course.teacher, email: '', source: 'course' }; });
    var saved = LP.safeParse(localStorage.getItem('lp_teachers'), []);
    if (!Array.isArray(saved)) saved = [];
    var all = [];
    defaults.concat(saved).forEach(function (teacher) {
      if (!all.some(function (item) { return item.name === teacher.name; })) all.push(teacher);
    });
    $('#teacher-list').html(all.map(function (teacher) {
      var custom = saved.some(function (item) { return item.name === teacher.name; });
      var classes = C.filter(function (course) { return course.teacher === teacher.name; }).length;
      return '<tr><td><strong>' + LP.esc(teacher.name) + '</strong></td><td>' + LP.esc(teacher.email || 'Belum diisi') + '</td><td>' + classes + ' kursus</td><td>' +
        (custom ? '<button type="button" class="btn btn-xs btn-danger" data-remove-teacher="' + LP.esc(teacher.name) + '">Hapus</button>' : '<span class="text-muted small">Pengajar course utama</span>') + '</td></tr>';
    }).join(''));
  }

  $(document).on('submit', '#add-teacher-form', function (event) {
    event.preventDefault();
    var name = $.trim($('#teacher-name').val());
    var email = $.trim($('#teacher-email').val());
    if (!name) return;
    var saved = LP.safeParse(localStorage.getItem('lp_teachers'), []);
    if (!Array.isArray(saved)) saved = [];
    if (saved.some(function (teacher) { return teacher.name.toLowerCase() === name.toLowerCase(); }) || uniqueTeachers().indexOf(name) >= 0) return;
    saved.push({ name: name, email: email });
    localStorage.setItem('lp_teachers', JSON.stringify(saved));
    this.reset();
    renderTeachers();
    renderAdminCourses();
  });

  $(document).on('click', '[data-remove-teacher]', function () {
    var name = $(this).attr('data-remove-teacher');
    var saved = LP.safeParse(localStorage.getItem('lp_teachers'), []);
    if (!Array.isArray(saved)) saved = [];
    localStorage.setItem('lp_teachers', JSON.stringify(saved.filter(function (teacher) { return teacher.name !== name; })));
    renderTeachers();
  });

  LP.pages['admin-reports'] = function () {
    var certCount = 0;
    var attempts = 0;
    var passed = 0;
    Object.keys(LP.S.certs).forEach(function (email) { certCount += Object.keys(LP.S.certs[email]).length; });
    Object.keys(LP.S.evaluation).forEach(function (key) {
      var result = LP.S.evaluation[key];
      attempts += result.attempts || 0;
      if (result.passed) passed += 1;
    });
    $('#report-done').html('<div><b>' + Object.keys(LP.S.done).filter(function (key) { return LP.S.done[key]; }).length + '</b><span>Sub-bab selesai</span></div>');
    $('#report-certs').html('<div><b>' + certCount + '</b><span>Sertifikat terbit</span></div>');
    $('#report-courses').html('<div><b>' + C.length + '</b><span>Kursus tersedia</span></div>');
    $('#report-evaluation').html('<div><b>' + attempts + '</b><span>Total percobaan latihan</span></div><div><b>' + passed + '</b><span>Sub-bab lulus</span></div>');
  };
})();
