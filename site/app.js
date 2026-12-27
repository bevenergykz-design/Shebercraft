(function () {
  var menu = document.querySelector('.menu');
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.open = false; });
  menu.addEventListener('keydown', function (e) { if (e.key === 'Escape') { menu.open = false; menu.querySelector('summary').focus(); } });
  document.addEventListener('click', function (e) { if (!menu.contains(e.target)) menu.open = false; });
  var closed = [];
  window.addEventListener('beforeprint', function () {
    closed = Array.prototype.slice.call(document.querySelectorAll('.row:not([open])'));
    closed.forEach(function (d) { d.open = true; });
  });
  window.addEventListener('afterprint', function () { closed.forEach(function (d) { d.open = false; }); });

  var docs = Array.prototype.slice.call(document.querySelectorAll('a.doc'));
  var view = document.getElementById('view'), img = document.getElementById('view-i'), title = document.getElementById('view-t');
  var current = 0;
  function show(i) {
    current = (i + docs.length) % docs.length;
    img.src = docs[current].getAttribute('href');
    document.getElementById('view-o').href = img.src;
    img.alt = docs[current].querySelector('img').alt;
    title.textContent = docs[current].querySelector('strong').textContent;
  }
  if (view.showModal) {
    docs.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault(); show(i); view.showModal(); title.focus();
      });
    });
    document.getElementById('view-p').addEventListener('click', function () { show(current - 1); });
    document.getElementById('view-n').addEventListener('click', function () { show(current + 1); });
    document.getElementById('view-c').addEventListener('click', function () { view.close(); });
    view.addEventListener('click', function (e) { if (e.target === view) view.close(); });
    view.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
    view.addEventListener('close', function () { docs[current].focus(); });
  }

  var form = document.getElementById('zapis'), fio = document.getElementById('fio'), err = document.getElementById('fio-e');
  function mark(bad) { err.hidden = !bad; if (bad) { fio.setAttribute('aria-invalid', 'true'); fio.setAttribute('aria-describedby', 'fio-e'); } else { fio.removeAttribute('aria-invalid'); fio.removeAttribute('aria-describedby'); } }
  fio.addEventListener('input', function () { if (fio.value.trim()) mark(false); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!fio.value.trim()) { mark(true); fio.focus({ preventScroll: true }); setTimeout(function () { document.querySelector('label[for=fio]').scrollIntoView({ behavior: 'instant', block: 'start' }); }, 80); return; }
    var text = 'Здравствуйте! Меня зовут ' + fio.value.trim() + '. Хочу записаться на консультацию.\nТема: ' + document.getElementById('tema').value + '.';
    var msg = document.getElementById('msg').value.trim();
    if (msg) text += '\n' + msg;
    window.open('https://wa.me/77471506840?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });
})();
