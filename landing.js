LP.pages.landing = function () {
  $('#footer-year').text(new Date().getFullYear());
  $('#landing-courses').html(C.map(function (course) {
    return '<div class="col-sm-6 col-md-4"><article class="card-lp course-card">' +
      '<div class="course-cover" style="--course-color:' + course.col + ';--course-tint:' + course.tint + '">' +
      '<span class="course-glyph">' + LP.esc(course.glyph) + '</span><small>' + LP.esc(course.level) + '</small></div>' +
      '<h3>' + LP.esc(course.name) + '</h3><p>' + LP.esc(course.desc) + '</p>' +
      '<div class="course-meta"><span><i class="bi bi-person"></i> ' + LP.esc(course.teacher) + '</span><span>Beginner</span></div>' +
      '<a class="btn-lp ghost" href="courses.html">Explore course</a></article></div>';
  }).join(''));

  var user = LP.user();
  var role = localStorage.getItem('lp_role');
  if (user && LP.MENUS[role]) {
    $('[data-start]').attr('href', (role === 'user' ? '' : 'admin-') + 'dashboard.html').addClass('dashboard-link').html('Masuk ke Dashboard <i class="bi bi-arrow-right"></i>');
  }
};
