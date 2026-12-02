/* schedule.js: jadwal sesi live chat untuk User dan pengelolaan jadwal oleh Admin. */
(function () {
  function dateAfter(days) {
    var date = new Date();
    date.setDate(date.getDate() + days);
    return date.getFullYear() + '-' + ('0' + (date.getMonth() + 1)).slice(-2) + '-' + ('0' + date.getDate()).slice(-2);
  }

  function readList(key, fallback) {
    var value = LP.safeParse(localStorage.getItem(key), fallback);
    return Array.isArray(value) ? value : fallback;
  }

  function getSlots() {
    var slots = readList('lp_schedules', null);
    if (slots) return slots;
    slots = [
      { id: 'slot-1', course: 'Bahasa Inggris', teacher: 'Sarah Amelia', topic: 'Practice: Greetings', date: dateAfter(1), time: '19:00', capacity: 8 },
      { id: 'slot-2', course: 'Bahasa Jepang', teacher: 'Kenji Watanabe', topic: 'Percakapan salam dasar', date: dateAfter(2), time: '19:30', capacity: 8 },
      { id: 'slot-3', course: 'Bahasa Mandarin', teacher: 'Li Mei', topic: 'Latihan empat nada', date: dateAfter(3), time: '18:30', capacity: 6 },
      { id: 'slot-4', course: 'Bahasa Inggris', teacher: 'Sarah Amelia', topic: 'Daily conversation', date: dateAfter(4), time: '20:00', capacity: 8 }
    ];
    localStorage.setItem('lp_schedules', JSON.stringify(slots));
    return slots;
  }

  function getBookings() {
    return readList('lp_bookings', []);
  }

  function saveSlots(slots) {
    localStorage.setItem('lp_schedules', JSON.stringify(slots));
  }

  function saveBookings(bookings) {
    localStorage.setItem('lp_bookings', JSON.stringify(bookings));
  }

  function formatDay(value) {
    var date = new Date(value + 'T00:00:00');
    return date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  function renderUserSchedule() {
    var user = LP.user();
    var slots = getSlots().slice().sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
    var bookings = getBookings();
    var mine = bookings.filter(function (booking) { return user && booking.email === user.email; });
    var html = slots.map(function (slot) {
      var count = bookings.filter(function (booking) { return booking.slotId === slot.id; }).length;
      var booked = mine.some(function (booking) { return booking.slotId === slot.id; });
      var full = count >= Number(slot.capacity || 8);
      return '<div class="schedule-card"><div class="schedule-date"><strong>' + LP.esc(slot.date.slice(8, 10)) + '</strong><span>' + LP.esc(new Date(slot.date + 'T00:00:00').toLocaleDateString('id-ID', { month: 'short' })) + '</span></div>' +
        '<div class="schedule-info"><span class="eyebrow">' + LP.esc(slot.course) + '</span><h3>' + LP.esc(slot.topic) + '</h3><p><i class="bi bi-calendar3"></i> ' + LP.esc(formatDay(slot.date)) + ' · <i class="bi bi-clock"></i> ' + LP.esc(slot.time) + '</p><small><i class="bi bi-person-video3"></i> ' + LP.esc(slot.teacher) + ' · ' + count + '/' + LP.esc(String(slot.capacity || 8)) + ' tempat terisi</small></div>' +
        '<div class="schedule-action">' + (booked ? '<button class="btn-lp ghost" data-cancel-slot="' + LP.esc(slot.id) + '">Batalkan</button>' : '<button class="btn-lp" data-book-slot="' + LP.esc(slot.id) + '"' + (full ? ' disabled' : '') + '>' + (full ? 'Penuh' : 'Ambil jadwal') + '</button>') + '</div></div>';
    }).join('');
    $('#user-schedule-list').html(html || '<div class="empty"><i class="bi bi-calendar-x"></i><p>Belum ada jadwal live chat. Silakan cek kembali nanti.</p></div>');
    $('#my-bookings').html(mine.length ? mine.map(function (booking) {
      var slot = slots.filter(function (item) { return item.id === booking.slotId; })[0];
      if (!slot) return '';
      return '<li><strong>' + LP.esc(slot.topic) + '</strong><span>' + LP.esc(formatDay(slot.date)) + ' · ' + LP.esc(slot.time) + '</span><a class="chat-link" href="livechat.html?slot=' + LP.esc(slot.id) + '"><i class="bi bi-chat-dots-fill"></i> Buka live chat</a></li>';
    }).join('') : '<li class="text-muted">Kamu belum mengambil jadwal.</li>');
  }

  $(document).on('click', '[data-book-slot]', function () {
    var slotId = $(this).attr('data-book-slot');
    var user = LP.user();
    if (!user) return;
    var bookings = getBookings();
    if (bookings.some(function (booking) { return booking.slotId === slotId && booking.email === user.email; })) return;
    var slot = getSlots().filter(function (item) { return item.id === slotId; })[0];
    var count = bookings.filter(function (booking) { return booking.slotId === slotId; }).length;
    if (!slot || count >= Number(slot.capacity || 8)) return;
    bookings.push({ slotId: slotId, email: user.email, name: user.name, bookedAt: new Date().toISOString() });
    saveBookings(bookings);
    renderUserSchedule();
  });

  $(document).on('click', '[data-cancel-slot]', function () {
    var slotId = $(this).attr('data-cancel-slot');
    var user = LP.user();
    if (!user) return;
    saveBookings(getBookings().filter(function (booking) { return !(booking.slotId === slotId && booking.email === user.email); }));
    renderUserSchedule();
  });

  LP.pages.schedule = function () {
    renderUserSchedule();
  };

  function renderAdminSchedule() {
    var slots = getSlots().slice().sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
    var bookings = getBookings();
    $('#admin-schedule-list').html(slots.map(function (slot) {
      var count = bookings.filter(function (booking) { return booking.slotId === slot.id; }).length;
      return '<tr><td><strong>' + LP.esc(slot.topic) + '</strong><div class="small text-muted">' + LP.esc(slot.course) + '</div></td><td>' + LP.esc(slot.teacher) + '</td><td>' + LP.esc(formatDay(slot.date)) + '</td><td>' + LP.esc(slot.time) + '</td><td>' + count + '/' + LP.esc(String(slot.capacity || 8)) + '</td><td><button class="btn btn-xs btn-danger" data-delete-schedule="' + LP.esc(slot.id) + '">Hapus</button></td></tr>';
    }).join('') || '<tr><td colspan="6" class="text-center text-muted">Belum ada jadwal.</td></tr>');
    $('#schedule-course').html(C.map(function (course) { return '<option value="' + LP.esc(course.name) + '">' + LP.esc(course.name) + '</option>'; }).join(''));
    var teachers = [];
    C.forEach(function (course) { if (teachers.indexOf(course.teacher) < 0) teachers.push(course.teacher); });
    var custom = readList('lp_teachers', []);
    custom.forEach(function (teacher) { if (teacher.name && teachers.indexOf(teacher.name) < 0) teachers.push(teacher.name); });
    $('#schedule-teacher').html(teachers.map(function (name) { return '<option value="' + LP.esc(name) + '">' + LP.esc(name) + '</option>'; }).join(''));
  }

  LP.pages['admin-schedule'] = function () {
    renderAdminSchedule();
    var today = dateAfter(0);
    $('#schedule-date').attr('min', today);
  };

  $(document).on('submit', '#add-schedule-form', function (event) {
    event.preventDefault();
    var date = $('#schedule-date').val();
    var time = $('#schedule-time').val();
    var topic = $.trim($('#schedule-topic').val());
    if (!date || !time || !topic) return;
    var slots = getSlots();
    slots.push({
      id: 'slot-' + Date.now(), course: $('#schedule-course').val(), teacher: $('#schedule-teacher').val(),
      topic: topic, date: date, time: time, capacity: Math.max(1, Number($('#schedule-capacity').val()) || 8)
    });
    saveSlots(slots);
    this.reset();
    $('#schedule-date').attr('min', dateAfter(0));
    renderAdminSchedule();
  });

  $(document).on('click', '[data-delete-schedule]', function () {
    var id = $(this).attr('data-delete-schedule');
    saveSlots(getSlots().filter(function (slot) { return slot.id !== id; }));
    saveBookings(getBookings().filter(function (booking) { return booking.slotId !== id; }));
    renderAdminSchedule();
  });
})();
