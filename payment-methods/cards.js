/* Карточки способов оплаты (кроме терминала, QR-кода и интернет-платежей — там компонент «ДОГОВОР», contract.html).
   Тексты, поля и меню — из прототипа Axure, «Виды карточек». Открывается в просмотре, ✎ — редактирование, ✓ — сохранить. */
const Cards = (() => {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Меню ---------- */
  const YES = [['требуется'], ['не требуется']];
  const GOODS = [['любых товаров'], ['товаров из списка']];
  const STOCK = [['реализация', 'Д62-01 К90-01', 'Отражает реализацию товаров, работ, услуг, готовой продукции'],
    ['реализация розницы', 'Д62-Р К90-01', 'Отражает реализацию товаров, работ, услуг, готовой продукции в розницу. Документ автоматически формируется после закрытия кассовой смены']];
  const MONEY = [['выручка розницы', 'Д57-03 К62-Р', 'Поступление через эквайринг от розничных продаж за период/смену'],
    ['оплата по документу', 'Д57-03 К62-01', 'Поступление оплаты через эквайринг по выставленному документу (счету, заказу, реализации)'],
    ['оплата от розничного покупателя', 'Д57-03 К62-Р', 'Поступление оплаты через эквайринг от розничного покупателя'],
    ['выручка розницы (авансы)', 'Д57-03 К62-Р02', 'Поступление предоплаты (авансов) через эквайринг от розничных продаж за период/смену']];
  const WRITEOFF = [['списание на производственные расходы', 'Д20-01 К10-01', 'Списание материально-производственных запасов на затраты'],
    ['списание на общепроизводственные расходы', 'Д25-01 К10-06', 'Списание материально-производственных запасов на затраты'],
    ['списание на общехозяйственные расходы', 'Д26-01 К10-01', 'Списание материально-производственных запасов на затраты'],
    ['списание на прочие непринимаемые расходы', 'Д91-02 К10-06', 'Затраты, непринимаемые для целей налогообложения прибыли'],
    ['списание на продажу', 'Д44-01 К41-01', 'Списание материально-производственных запасов на продажу'],
    ['списание на недостачи', 'Д94 К41-01', 'Списание выявленных недостач материально-производственных запасов']];
  const POINTS = ['Ресторан Мили', 'Столовая', 'Бар в атриуме', 'Бар "Седьмое небо"', 'Тензор-Холл', 'Мили', 'Компания Тензор', 'Аксиома', 'Инори', 'База отдыха'];

  /* ---------- Поля: [ключ, подпись, меню, пояснение] ---------- */
  const F = {
    check: ['check', 'Чек', [['фискальный'], ['нефискальный']]],
    manual: ['manual', 'Ручной ввод суммы к оплате', YES, 'Кассир не будет ошибаться при расчете наличными'],
    admin: ['admin', 'Подтверждение оплаты администратора', YES, 'Ввод пин-кода сотрудника для оплаты'],
    goods: ['goods', 'При оплате', GOODS, 'Ограничить оплату выбранными товарами'],
    stock: ['stock', 'Движение по складу', STOCK],
    money: ['money', 'Движение денег', MONEY],
  };
  const with_ = (f, hint) => [f[0], f[1], f[2], hint];
  const BASE = { check: 'фискальный', manual: 'требуется', admin: 'требуется', goods: 'любых товаров', stock: 'реализация розницы', money: 'выручка розницы' };
  const LEGAL = { 'Яндекс.Путешествия': 'ООО Яндекс', 'Яндекс.Еда': 'Яндекс.Еда, ООО', 'Delivery Club': 'Деливери Клаб, ООО', 'Chibbis': 'Чиббис, ООО', 'EdaSakhalin.ru': 'САХ.КОМ, ООО', 'Купер': 'Инстамарт Сервис, ООО' };
  /* Цветные логотипы банков */
  const LOGO = { 'ПСБ': 'psb.svg', 'Сбербанк': 'sber.svg', 'Райффайзен': 'raif.svg', 'ВТБ': 'vtb.png', 'Альфа-Банк': 'alfa.svg' };
  const logo = (name) => (LOGO[name] ? `<img class="cb__logo" src="../img/banks/${LOGO[name]}" alt="">` : '');
  const SERVICE = { 'Яндекс.Путешествия': 'yandex-travel.png', 'Яндекс.Еда': 'yandex-eda.png', 'Delivery Club': 'delivery.png', 'Chibbis': 'chibbis.png', 'EdaSakhalin.ru': 'edasakhalin.png', 'Купер': 'kuper.svg' };
  const service = (name) => (SERVICE[name] ? `<img class="cb__logo" src="../img/services/${SERVICE[name]}" alt="">` : '');
  const CLOSE = 'Документы по закрытию смены';

  /* sync: название и точки карточки — это строка списка; kid = [название, банк или точки, уровень, иконка] */
  const KINDS = {
    cash: { head: 'Наличные', ic: (k) => k[3], sync: 1, set: [F.check, F.manual, F.admin, F.goods], docs: [CLOSE, F.stock, F.money],
      init: (k) => ({ check: k[0] === 'Нефискальные' ? 'нефискальный' : 'фискальный' }) },
    nofisc: { head: 'Нефискальные операции', ic: () => 'eab6', sync: 1, set: [F.check, F.manual, F.admin, F.goods], docs: [CLOSE, F.stock, F.money], init: () => ({ check: 'нефискальный' }) },
    /* поля и меню — со страницы прототипа «Оплата под ЗП» */
    salary: { head: 'Оплата под зарплату', ic: () => 'ea4c', sync: 1, limit: 1, set: [
      ['check', 'Кассовый чек', [['фискальный'], ['фискальный для своих сотрудников'], ['нефискальный']]],
      ['ident', 'Идентификация людей', [['только по пропуску/биометрии'], ['выбором из списка или по пропуску/биометрии']]]], init: () => ({ ident: 'только по пропуску/биометрии', limit: '15 000' }) },
    book: { head: 'Агрегатор бронирования', ic: () => 'e75f', sync: 1, legal: 1, pick: 1, set: [F.goods],
      docs: ['Документы по итогам брони', ['stock', 'Оказание услуг', STOCK, 'Выставим реализацию на гостя'], with_(F.money, 'Отразим внесенную оплату через площадку агрегатора')],
      init: () => ({ money: 'оплата через посредника' }) },
    deliv: { head: 'Агрегатор доставки', ic: () => 'eb73', sync: 1, legal: 1, fee: 1, pick: 1, set: [F.goods],
      docs: ['Документы по итогам смены', with_(F.stock, 'Проданные товары отразим в сводной реализации'), with_(F.money, 'Отразим внесенные оплаты через площадку агрегатора за смену')],
      advise: 1, init: () => ({ money: 'сводная оплата (посредник)' }) },
    credit: { head: 'Банковский кредит', ic: () => 'ebad', bank: 1, set: [F.goods], docs: [CLOSE, F.stock] },
    cert: { head: 'Электронные сертификаты (491-ФЗ)', ic: () => 'e732', company: 'Мили', set: [F.admin, F.goods], docs: [CLOSE, F.stock, F.money],
      init: (k) => ({ title: 'Электронный сертификат', points: [k[0]] }) },
    acc: { head: 'Оплата на р/счет от юр. лица', ic: () => 'ea93', legal: 1, set: [F.goods], docs: ['Документы по итогам смены', with_(F.stock, 'Выставим реализацию на юр. лицо')],
      init: () => ({ title: 'Ромашка', legal: 'Ромашка, ООО', stock: 'реализация', points: ['Ресторан Мили'] }) },
    custom: { head: 'Безналичные', ic: () => 'e915', sync: 1, set: [F.admin, F.goods], docs: [CLOSE, F.stock, F.money] },
    free: { head: 'Без оплаты (списание)', ic: () => 'ea35', sync: 1, set: [with_(['admin', 'Подтверждение администратора', YES], 'Ввод пин-кода сотрудника для оплаты'), F.goods],
      docs: [CLOSE, ['money', 'Движение денег', WRITEOFF]], init: () => ({ money: 'списание не выбрано' }), all: 'Для всех точек продаж' },
  };

  const saved = new Map();
  let cur = null, d = null, edit = false, host, onSave, menuEl = null;

  function initial(id, kid) {
    const K = KINDS[id];
    return { ...BASE, title: kid[0], legal: LEGAL[kid[0]] || '', points: K.sync ? kid[1].split(', ') : kid[2] === 2 ? [kid[0]] : [], pick: true, note: '', num: '10201', date: '10.02.26',
      fee: '15', periods: id === 'deliv' && kid[0] === 'Яндекс.Еда' ? [['01.05.26', '30.09.26', '10'], ['01.12.25', '28.02.26', '20']] : [], ...(K.init && K.init(kid)) };
  }

  /* ---------- Разметка ---------- */
  const ic = (c, cls = '') => `<i class="ic ${cls}" aria-hidden="true">&#x${c};</i>`;
  const inp = (path, v, cls, label, ph = '') => edit
    ? `<input class="cf ${cls}" data-in="${path}" value="${esc(v)}" aria-label="${label}" placeholder="${ph}">` : `<span class="cf cf--view ${cls}">${esc(v)}</span>`;
  const field = ([key, label, , hint]) => `<div class="cl"><div class="cl__r"><span class="lbl">${label}</span>${edit
    ? `<button type="button" class="lnk" data-menu="${key}" aria-haspopup="menu">${esc(d[key])}</button>` : `<span>${esc(d[key])}</span>`}</div>${hint ? `<div class="cl__h">${hint}</div>` : ''}</div>`;
  const block = (html, cls = '') => `<section class="cb ${cls}">${html}</section>`;

  function html() {
    const K = KINDS[cur.id], out = [];
    const legal = K.legal ? `<div class="lbl cb__legal">Юридическое лицо</div>${inp('legal', d.legal, 'cf--wide', 'Юридическое лицо', 'Укажите компанию')}` : '';
    const title = K.bank
      ? `<div class="cb__title">${logo(cur.kid[1])}<b>${esc(cur.kid[1])}</b>${inp('note', d.note, 'cf--note', 'Примечание', 'Примечание')}</div>
         <div class="cl__r cb__num"><span class="lbl">Договор №</span>${inp('num', d.num, 'cf--num', 'Номер договора')}<span class="lbl">от</span>${inp('date', d.date, 'cf--date', 'Дата договора')}</div>`
      : `<div class="cb__title">${service(cur.kid[0])}${inp('title', d.title, 'cf--title', 'Название')}</div>`;
    const inTitle = !K.legal && !K.bank && !K.fee && !K.pick;   // в прототипе поля идут в одном блоке с названием
    out.push(block(title + legal + (inTitle ? K.set.map(field).join('') : '')
      + (K.limit ? `<div class="cl"><div class="cl__r"><span class="lbl">Лимит на сотрудника</span>${inp('limit', d.limit, 'cf--num', 'Лимит на сотрудника, рублей в месяц')}<span>₽ в месяц</span></div></div>` : '')));
    if (K.fee) out.push(block(`<div class="cl__r"><span class="lbl">Комиссия</span>${inp('fee', d.fee, 'cf--pc', 'Комиссия, %')}<span>%</span>${edit ? '<button type="button" class="lbl lbl--add" data-period>+ Период</button>' : ''}</div>
      ${d.periods.map((p, i) => `<div class="cl__r cb__per">${inp(`periods.${i}.0`, p[0], 'cf--date', 'Начало периода', 'ДД.ММ.ГГ')}<span>–</span>${inp(`periods.${i}.1`, p[1], 'cf--date', 'Конец периода', 'ДД.ММ.ГГ')}${inp(`periods.${i}.2`, p[2], 'cf--pc', 'Комиссия в периоде, %')}<span>%</span>${
        edit ? `<button type="button" class="del" data-delper="${i}" aria-label="Удалить период">×</button>` : ''}</div>`).join('')}`));
    if (!inTitle) out.push(block((K.pick ? `<div class="cl__r cb__pick"><span class="lbl">Выбирать на кассе</span>${edit
      ? `<span class="${d.pick ? 'lbl' : ''}">нет</span><button type="button" class="tgl${d.pick ? ' is-on' : ''}" role="switch" aria-checked="${d.pick}" aria-label="Выбирать на кассе" data-pick></button><span class="${d.pick ? '' : 'lbl'}">да</span>`
      : `<span>${d.pick ? 'да' : 'нет'}</span>`}</div>` : '') + K.set.map(field).join('')));
    const [docs, ...rows] = K.docs || [];
    if (docs) out.push(block(`<h3>${docs}</h3>${rows.map(field).join('')}${K.advise && d.stock === 'реализация' ? '<div class="cb__adv">Для корректной работы с агрегаторами рекомендуем выбрать «Реализация розницы»</div>' : ''}`));
    out.push(block(`<h3>Точка продаж${edit ? `<button type="button" class="add" data-menu="points" aria-label="Добавить точку продаж">${ic('eadd')}</button>` : ''}</h3>${
      d.points.map((p, i) => `<div class="cl__r cb__pt">${esc(p)}${edit ? `<button type="button" class="del" data-delpt="${i}" aria-label="Удалить ${esc(p)}">×</button>` : ''}</div>`).join('')
      || `<div class="lbl">${K.all || 'Договор действует для всех точек продаж компании'}</div>`}`));
    const company = K.company || (K.bank ? (cur.kid[2] === 2 ? 'Мили' : cur.kid[0]) : '');
    return `<header class="cp__head">${ic(K.ic(cur.kid))}<span>${K.head}</span>${company ? `<span>${esc(company)}</span>` : ''}${edit
        ? `<button type="button" class="cp__save" data-save aria-label="Сохранить">${ic('e75e')}</button>` : `<button type="button" class="cp__edit" data-edit aria-label="Редактировать">${ic('e660')}</button>`}</header>
      <div class="cp__body">${out.join('')}</div>
      <button type="button" class="cp__x" data-x aria-label="Закрыть">×</button>`;
  }
  function draw() {
    closeMenu();
    const top = host.querySelector('.cp__body')?.scrollTop || 0;
    host.innerHTML = html(); host.querySelector('.cp__body').scrollTop = top;
  }

  /* ---------- Меню внутри экрана ---------- */
  function closeMenu() { if (menuEl) { menuEl.remove(); menuEl = null; } }
  function optionsOf(key) {
    if (key === 'points') return POINTS.filter((p) => !d.points.includes(p)).map((p) => [p]);
    const K = KINDS[cur.id], list = [...K.set, ...(K.docs || []).slice(1)].find((f) => f[0] === key)[2];
    const own = initial(cur.id, cur.kid)[key];   // исходное значение, которого нет в общем меню, — первым
    return list.some(([t]) => t === own) || own === 'списание не выбрано' ? list : [[own], ...list];
  }
  function openMenu(btn) {
    const key = btn.dataset.menu, was = menuEl && menuEl.dataset.key === key;
    closeMenu(); if (was) return;
    const opts = optionsOf(key), s = host.getBoundingClientRect(), k = s.width / host.offsetWidth, r = btn.getBoundingClientRect(), rich = opts.some((o) => o[2]);
    menuEl = document.createElement('div');
    menuEl.className = 'cm' + (rich ? ' cm--rich' : ''); menuEl.dataset.key = key; menuEl.setAttribute('role', 'menu');
    menuEl.innerHTML = opts.map(([t, acc, desc]) => `<button type="button" role="menuitem" class="cm__i${d[key] === t ? ' is-on' : ''}" data-val="${esc(t)}"><span>${esc(rich ? t[0].toUpperCase() + t.slice(1) : t)}${acc ? `<small>${acc}</small>` : ''}</span>${desc ? `<em>${desc}</em>` : ''}</button>`).join('');
    host.append(menuEl);
    const x = (r.left - s.left) / k, y = (r.bottom - s.top) / k + 4, h = menuEl.offsetHeight, up = (r.top - s.top) / k - h - 4;
    menuEl.style.left = Math.max(8, Math.min(x - 24, host.offsetWidth - menuEl.offsetWidth - 8)) + 'px';
    menuEl.style.top = (y + h <= host.offsetHeight - 8 ? y : up >= 8 ? up : Math.max(8, host.offsetHeight - h - 8)) + 'px';
    menuEl.querySelector('button').focus({ preventScroll: true });
  }

  /* ---------- События ---------- */
  function close() { closeMenu(); host.hidden = true; host.innerHTML = ''; cur = d = null; edit = false; }
  function click(e) {
    const b = e.target.closest('button'), t = b ? b.dataset : {};
    if (menuEl && !(b && (menuEl.contains(b) || 'menu' in t))) closeMenu();
    if (!b) return;
    if ('x' in t) return close();
    if ('menu' in t) return openMenu(b);
    if ('edit' in t) { edit = true; return draw(); }
    if ('save' in t) {
      saved.set(cur.key, d); d = structuredClone(d); edit = false;
      onSave(cur.id, cur.i, KINDS[cur.id].sync ? d.title.trim() || cur.kid[0] : null, d.points.join(', ') || 'Все точки продаж');
      return draw();
    }
    if ('val' in t) { const key = menuEl.dataset.key; if (key === 'points') d.points.push(t.val); else d[key] = t.val; draw(); host.querySelector(`[data-menu="${key}"]`)?.focus({ preventScroll: true }); return; }
    if ('pick' in t) d.pick = !d.pick;
    else if ('period' in t) d.periods.push(['', '', '']);
    else if (t.delper) d.periods.splice(+t.delper, 1);
    else if (t.delpt) d.points.splice(+t.delpt, 1);
    else return;
    draw();
  }
  function input(e) {
    const p = e.target.dataset.in; if (!p) return;
    const path = p.split('.'), last = path.pop(); path.reduce((o, k) => o[k], d)[last] = e.target.value;
  }
  return {
    has: (id) => id in KINDS,
    mount(el, save) {
      host = el; onSave = save;
      host.addEventListener('click', click); host.addEventListener('input', input);
      addEventListener('keydown', (e) => { if (e.key === 'Escape' && !host.hidden) { if (menuEl) closeMenu(); else close(); } });
    },
    open(id, i, kid, scope, asEdit = false) {
      const key = `${scope}|${id}|${i}`;
      cur = { id, i, kid, key }; edit = asEdit;
      d = structuredClone(saved.get(key) || initial(id, kid)); host.hidden = false; draw();
      host.querySelector('[data-edit], [data-save]').focus({ preventScroll: true });
    },
    close,
    dump: () => [...saved],
    load(list) { saved.clear(); list.forEach(([k, v]) => saved.set(k, v)); },
  };
})();
