/* Diskusi per sub-bab. Data lokal untuk prototipe; bukan chat real-time lintas perangkat. */
(function () {
  var replyTimer = null;

  function parseKey(key) {
    var parts = key.split('-');
    var course = LP.course(parts[0]);
    if (!course) return null;
    var item = LP.flatSubs(course).filter(function (entry) { return entry.key === key; })[0];
    return item ? { course: course, item: item } : null;
  }

  function seedThread(key) {
    var info = parseKey(key);
    if (!info) return [];
    var names = ['Nadia Putri', 'Rafi Akbar', 'Dina Aulia', 'Fajar Ramadhan'];
    var student = names[(info.item.b * 2 + info.item.s) % names.length];
    var phrase = info.item.sub.v[0][0].split(' (')[0];
    var base = Date.now() - 3600000;
    return [
      { w: 'user', n: student, t: 'Aku masih bingung dengan “' + phrase + '”. Bisa dijelaskan kapan kata ini digunakan?', at: new Date(base).toISOString() },
      { w: 'teacher-demo', n: info.course.teacher, t: 'Tentu! ' + info.item.sub.n, at: new Date(base + 480000).toISOString() }
    ];
  }

  function getMessages(key) {
    if (!Array.isArray(LP.S.msgs[key])) {
      LP.S.msgs[key] = seedThread(key);
      LP.save();
    } else {
      LP.S.msgs[key] = LP.S.msgs[key].map(function (message) {
        if (message.w === 's') message.w = 'user';
        if (message.w === 't') message.w = 'teacher-demo';
        return message;
      });
    }
    return LP.S.msgs[key];
  }

  function isOwn(message) {
    var user = LP.user();
    if (!user) return false;
    if (LP.role === 'admin') return message.w === 'admin' && message.n === user.name;
    return message.w === 'user' && message.n === user.name;
  }

  function renderMessage(message) {
    var own = isOwn(message);
    var tag = message.w === 'teacher-demo'
      ? '<span class="tag-t">Pengajar</span>'
      : (message.w === 'admin' ? '<span class="tag-admin">Admin</span>' : '');
    var initials = (message.n || '?').split(' ').slice(0, 2).map(function (part) { return part.charAt(0); }).join('').toUpperCase();
    var avatarClass = message.w === 'teacher-demo' || message.w === 'admin' ? ' t' : '';
    return '<div class="msg ' + message.w + (own ? ' me' : '') + '"><div class="av' + avatarClass + '">' + LP.esc(initials) + '</div>' +
      '<div><div class="who">' + (own ? 'Kamu' : LP.esc(message.n)) + tag + '</div><div class="bub">' + LP.esc(message.t) + '</div><div class="time">' + LP.formatTime(message.at) + '</div></div></div>';
  }

  function renderMessages(key, selector) {
    var $chat = $(selector);
    if (!$chat.length) return;
    $chat.html(getMessages(key).map(renderMessage).join(''));
    $chat.scrollTop($chat[0].scrollHeight);
  }

  function makeReply(key) {
    var info = parseKey(key);
    if (!info) return null;
    if (LP.role === 'user') {
      return { w: 'teacher-demo', n: info.course.teacher, t: 'Terima kasih sudah bertanya. Coba hubungkan contoh tadi dengan kosakata pada materi “' + info.item.sub.t + '”. Kalau masih bingung, tulis bagian yang ingin kamu bahas lebih lanjut.' };
    }
    return { w: 'user', n: 'Nadia Putri', t: 'Terima kasih, penjelasannya membantu!' };
  }

  function sendMessage(key, inputSelector, errorSelector, chatSelector) {
    var text = $.trim($(inputSelector).val());
    $(errorSelector).prop('hidden', !!text);
    $(inputSelector).closest('.form-group').toggleClass('has-error', !text);
    if (!text) return;

    var user = LP.user();
    var name = user ? user.name : 'Pengguna';
    var messageRole = LP.role === 'admin' ? 'admin' : 'user';
    getMessages(key).push({ w: messageRole, n: name, t: text, at: new Date().toISOString() });
    LP.save();
    $(inputSelector).val('');
    renderMessages(key, chatSelector);

    if (replyTimer) clearTimeout(replyTimer);
    replyTimer = setTimeout(function () {
      var reply = makeReply(key);
      if (reply) {
        reply.at = new Date().toISOString();
        getMessages(key).push(reply);
        LP.save();
        renderMessages(key, chatSelector);
      }
    }, 1000);
  }

  LP.initInlineDiscussion = function (key) {
    renderMessages(key, '#sub-discussion-thread');
    $('#sub-discussion-form').off('submit').on('submit', function (event) {
      event.preventDefault();
      sendMessage(key, '#sub-chat-input', '#sub-chat-error', '#sub-discussion-thread');
    });
  };
})();
