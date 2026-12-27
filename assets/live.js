// Форма заявки → /send_form.php (Telegram + почта). Ошибку показываем честно.
(function () {
  var form = document.getElementById('lead-form');
  if (!form) return;
  var KK = document.documentElement.lang === 'kk';
  var T = KK ? {
    phone: 'Телефонды көрсетіңіз — кемінде 10 сан.',
    sending: 'Жіберіп жатырмын…',
    ok: 'Рахмет! Жұмыс күні ішінде жауап беремін — әдетте тезірек.',
    fail: 'Жіберу мүмкін болмады.',
    wa: ' <a href="https://wa.me/77072506680">WhatsApp</a>-қа жазыңыз — сол жерде жауап беремін.',
    send: 'Жіберу'
  } : {
    phone: 'Укажите телефон — минимум 10 цифр.',
    sending: 'Отправляю…',
    ok: 'Спасибо! Я отвечу в течение рабочего дня — обычно быстрее.',
    fail: 'Не получилось отправить.',
    wa: ' Напишите в <a href="https://wa.me/77072506680">WhatsApp</a> — отвечу там.',
    send: 'Отправить'
  };
  var status = form.querySelector('.status');
  var btn = form.querySelector('button[type=submit]');
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var f = new FormData(form);
    var phone = String(f.get('phone') || '').replace(/\D/g, '');
    status.className = 'status';
    status.textContent = '';
    if (phone.length < 10) {
      status.textContent = T.phone;
      status.classList.add('err');
      status.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    btn.disabled = true;
    btn.textContent = T.sending;
    var ok = false, err = '';
    try {
      var res = await fetch('/send_form.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: f.get('name') || 'Не указано',
          company: f.get('company') || 'Не указана',
          phone: f.get('phone'),
          service: (f.get('service') || 'Не выбрано') + (KK ? ' (казахская версия сайта)' : ''),
          message: f.get('message') || 'Без комментария',
          page: location.href,
          website: f.get('website') || ''
        })
      });
      var data = await res.json().catch(function () { return {}; });
      ok = res.ok && data.success !== false;
      err = KK ? '' : (data.error || '');
    } catch (x) {}
    if (ok) {
      if (window.ym) ym(113697899, 'reachGoal', 'form_sent');
      form.reset();
      status.textContent = T.ok;
      status.classList.add('ok');
    } else {
      status.innerHTML = (err || T.fail) + T.wa;
      status.classList.add('err');
    }
    status.scrollIntoView({ block: 'center', behavior: 'smooth' });
    btn.disabled = false;
    btn.textContent = T.send;
  });
})();

// Калькулятор стоимости → WhatsApp / форма
(function () {
  var f = document.getElementById('calc-form');
  if (!f) return;
  var sum = document.getElementById('calc-sum'), mon = document.getElementById('calc-month');
  var wa = document.getElementById('calc-wa'), toForm = document.getElementById('calc-to-form');
  var fmt = function (n) { return n.toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' ₸'; };
  var parts = [];
  function upd() {
    var t = f.querySelector('input[name=type]:checked');
    var base = +t.value, bot = f.bot.checked ? 89000 : 0, crm = f.crm.checked ? 150000 : 0;
    var once = base + bot + crm;
    if (base && bot) once -= Math.round((base + bot) * 0.2);
    parts = [t.dataset.name];
    ['lang', 'bot', 'crm', 'seo'].forEach(function (k) { if (f[k].checked) parts.push(f[k].dataset.name); });
    sum.textContent = once ? 'от ' + fmt(once) : (f.seo.checked ? 'разово — 0 ₸' : 'посчитаю после разбора');
    mon.textContent = f.seo.checked ? '+ продвижение от 80 000 ₸ в месяц' : '';
    var msg = 'Здравствуйте! Посчитал на сайте shebercraft.kz: ' + parts.join(', ') + '. Ориентир ' + sum.textContent + (f.seo.checked ? ' + продвижение' : '') + '. Хочу узнать точную цену.';
    wa.href = 'https://wa.me/77072506680?text=' + encodeURIComponent(msg);
  }
  f.addEventListener('change', upd); upd();
  function preset(service, text) {
    var sel = document.getElementById('f-service'), m = document.getElementById('f-msg');
    if (sel) { for (var i = 0; i < sel.options.length; i++) if (sel.options[i].text === service) sel.selectedIndex = i; }
    if (m && text && !m.value) m.value = text;
  }
  toForm.addEventListener('click', function () {
    var t = f.querySelector('input[name=type]:checked').dataset.name;
    var map = { 'Сайт-визитка или лендинг': 'Сайт-визитка или лендинг', 'Сайт услуг (5–7 страниц)': 'Сайт услуг', 'Интернет-магазин или каталог': 'Интернет-магазин', 'Корпоративный сайт': 'Корпоративный сайт' };
    preset(map[t] || 'Пока не знаю, нужен совет', 'Из калькулятора: ' + parts.join(', ') + '. Ориентир ' + sum.textContent + '.');
  });
  var ab = document.getElementById('audit-btn');
  if (ab) ab.addEventListener('click', function () { preset('Бесплатный разбор: почему нет заявок', 'Адрес сайта или Instagram: '); });
})();

// Цели Метрики: клики по контактам
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href]');
  if (!a || !window.ym) return;
  var h = a.getAttribute('href'), g = /wa\.me\//.test(h) ? 'whatsapp_click'
    : /t\.me\//.test(h) ? 'telegram_click'
    : /^tel:/.test(h) ? 'phone_click'
    : /^mailto:/.test(h) ? 'email_click' : '';
  if (g) ym(113697899, 'reachGoal', g);
}, true);
