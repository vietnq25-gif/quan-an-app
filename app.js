'use strict';

/* =====================================================================
   CẤU HÌNH – SỬA PHẦN NÀY CHO QUÁN CỦA BẠN
   ===================================================================== */
const CONFIG = {
  shopName: 'Bếp Nhà Mình',
  phone: '0934 774 656',
  address: '141 Điện Biên Phủ, Quận Bình Thạnh, TP.HCM',
  hours: '07:00 – 00:00 mỗi ngày',
  orderPrefix: 'BNM',            // tiền tố mã đơn (nội dung chuyển khoản)

  // Tài khoản nhận tiền. "id" là mã ngân hàng theo VietQR:
  // MB, VCB, TCB, ACB, BIDV, VPB, TPB, VIB, STB, CTG, AGR, OCB, MSB, SHB ... (hoặc mã BIN 6 số)
  bank: { id: 'VCB', account: '9934774656', name: 'NGUYEN QUOC VIET', label: 'VC Bank' },

  shipFee: 15000,                // phí giao hàng
  freeShipFrom: 150000,          // miễn phí giao từ mức này

  // (Tuỳ chọn) Dán link Google Apps Script Web App để mỗi đơn mới được ghi vào Google Sheets.
  webhook: ''
};

const PROMOS = {
  GIAM10:   { t: 'pct',  v: 10, max: 30000, d: 'Giảm 10% (tối đa 30.000đ)' },
  WELCOME:  { t: 'flat', v: 20000, min: 100000, d: 'Giảm 20.000đ cho đơn từ 100.000đ' },
  FREESHIP: { t: 'ship', d: 'Miễn phí giao hàng' }
};

/* =====================================================================
   DỮ LIỆU THỰC ĐƠN – thêm/sửa món ở đây
   (id, nhóm, tên, giá, emoji, màu 0-360, mô tả, sao, đã bán, nhãn)
   Muốn dùng ảnh thật: thêm thuộc tính img:'images/pho.jpg' rồi sửa hàm thumb()
   ===================================================================== */
const CATS = [
  { id: 'all',     n: 'Tất cả',      e: '🍽️' },
  { id: 'main',    n: 'Món chính',   e: '🍜' },
  { id: 'snack',   n: 'Ăn vặt',      e: '🍟' },
  { id: 'drink',   n: 'Đồ uống',     e: '🧋' },
  { id: 'dessert', n: 'Tráng miệng', e: '🍮' }
];

const D = (id, cat, name, price, emoji, h, desc, rate, sold, tag, plain) =>
  ({ id, cat, name, price, emoji, h, desc, rate, sold, tag, plain });

const DISHES = [
  D(1,  'main',   'Phở bò tái',            55000, '🍜', 25,  'Nước dùng hầm xương 12 tiếng, bò tái mềm, hành ngò thơm.', 4.9, 1280, 'Bán chạy'),
  D(2,  'main',   'Cơm tấm sườn bì chả',   52000, '🍚', 40,  'Sườn nướng mật ong, bì, chả trứng, mỡ hành, nước mắm chua ngọt.', 4.8, 960, 'Bán chạy'),
  D(3,  'main',   'Bún chả Hà Nội',        50000, '🍲', 15,  'Chả nướng than hoa, nước chấm đậm vị, bún tươi, rau sống.', 4.7, 540),
  D(4,  'main',   'Bún bò Huế',            52000, '🍜', 8,   'Vị cay nhẹ sả ớt, giò heo, bò bắp, chả cua.', 4.8, 610),
  D(5,  'main',   'Mì Quảng gà',           48000, '🍝', 45,  'Sợi mì vàng, gà ta xé, đậu phộng rang, bánh tráng giòn.', 4.6, 330, 'Mới'),
  D(6,  'main',   'Cơm gà xối mỡ',         48000, '🍗', 35,  'Da gà giòn rụm, cơm chiên vàng, dưa leo, nước tương.', 4.7, 480),
  D(7,  'main',   'Hủ tiếu Nam Vang',      50000, '🍲', 50,  'Tôm, thịt bằm, trứng cút, nước lèo ngọt thanh.', 4.6, 290),
  D(8,  'snack',  'Gỏi cuốn tôm thịt',     35000, '🌯', 120, '4 cuốn tươi mát, tôm thịt, bún, rau thơm, tương đậu phộng.', 4.8, 720, 'Bán chạy'),
  D(9,  'snack',  'Chả giò chiên giòn',    40000, '🥟', 30,  '6 cuốn chiên vàng giòn, ăn kèm rau sống và nước mắm.', 4.7, 510),
  D(10, 'snack',  'Bánh mì thịt nướng',    28000, '🥖', 38,  'Bánh mì giòn, thịt nướng sả, đồ chua, pate.', 4.8, 840),
  D(11, 'snack',  'Khoai tây chiên',       30000, '🍟', 48,  'Khoai giòn rụm, rắc muối, kèm sốt mayonnaise.', 4.5, 400),
  D(12, 'snack',  'Cánh gà nước mắm',      55000, '🍗', 28,  '6 cánh gà chiên, sốt nước mắm tỏi ớt caramel.', 4.9, 650, 'Bán chạy'),
  D(13, 'drink',  'Trà đào cam sả',        39000, '🍑', 18,  'Trà thơm, đào miếng, cam tươi, sả đập dập.', 4.9, 1500, 'Bán chạy'),
  D(14, 'drink',  'Trà sữa trân châu',     35000, '🧋', 28,  'Trà đậm vị, sữa béo, trân châu đen dẻo dai.', 4.7, 1100),
  D(15, 'drink',  'Cà phê sữa đá',         29000, '☕', 30,  'Cà phê phin truyền thống, sữa đặc, đá viên.', 4.8, 1320),
  D(16, 'drink',  'Bạc xỉu',               32000, '🥛', 42,  'Nhiều sữa, ít cà phê, béo ngọt dễ uống.', 4.7, 700),
  D(17, 'drink',  'Nước cam ép',           35000, '🍊', 36,  'Cam vắt tươi 100%, không đường, không hương liệu.', 4.6, 420),
  D(18, 'drink',  'Sinh tố bơ',            42000, '🥑', 95,  'Bơ sáp xay mịn, sữa đặc, đá xay.', 4.8, 530, 'Mới'),
  D(19, 'drink',  'Soda chanh bạc hà',     25000, '🍋', 62,  'Chanh tươi, bạc hà, soda mát lạnh sảng khoái.', 4.5, 380),
  D(20, 'drink',  'Trà đá',                 5000, '🧊', 190, 'Trà đá mát lạnh, món không thể thiếu bên bàn ăn.', 4.4, 2000, '', true),
  D(21, 'dessert','Chè khúc bạch',         32000, '🍮', 330, 'Khúc bạch mềm mịn, nhãn, hạnh nhân, vải thiều.', 4.8, 390),
  D(22, 'dessert','Bánh flan caramel',     20000, '🍮', 33,  'Flan mềm mịn, caramel đắng nhẹ, thơm trứng sữa.', 4.7, 610),
  D(23, 'dessert','Chè thái',              35000, '🍧', 20,  'Trái cây tươi, thạch, nước cốt dừa béo thơm.', 4.6, 340),
  D(24, 'dessert','Kem dừa',               30000, '🍨', 175, 'Kem dừa béo, dừa nạo, đậu phộng rang.', 4.7, 280)
];

// Tuỳ chọn theo nhóm món
const OPTS = {
  main: {
    sizes: [{ n: 'Thường', p: 0 }, { n: 'Đặc biệt', p: 12000 }],
    tops:  [{ n: 'Thêm trứng', p: 6000 }, { n: 'Thêm thịt', p: 15000 }, { n: 'Thêm chả', p: 10000 }],
    hint: 'Ví dụ: ít cay, không hành, nhiều rau...'
  },
  snack: {
    sizes: [{ n: '1 phần', p: 0 }, { n: 'Phần lớn', p: 15000 }],
    tops: [], hint: 'Ví dụ: thêm sốt, ít muối...'
  },
  drink: {
    sizes: [{ n: 'Size M', p: 0 }, { n: 'Size L', p: 6000 }],
    tops:  [{ n: 'Trân châu', p: 7000 }, { n: 'Thạch dừa', p: 7000 }, { n: 'Pudding', p: 8000 }],
    hint: 'Ví dụ: 50% đường, ít đá...'
  }
};
const MODE   = { delivery: '🛵 Giao tận nơi', pickup: '🏪 Tự đến lấy', dine: '🍽️ Ăn tại quán' };
const STATUS = {
  new:      { t: 'Chờ quán xác nhận',          c: 'info' },
  wait_pay: { t: 'Chờ chuyển khoản',           c: 'warn' },
  reported: { t: 'Đã báo chuyển khoản',        c: 'ok'   }
};

/* =====================================================================
   TIỆN ÍCH
   ===================================================================== */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = n => Number(n).toLocaleString('vi-VN') + 'đ';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase();
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* bỏ qua */ } };
const byId = id => DISHES.find(d => d.id === id);
const empty = (e, t, s) => `<div class="empty"><span>${e}</span><b>${t}</b><p>${s}</p></div>`;

const S = {
  cart: load('cart', []),
  favs: load('favs', []),
  orders: load('orders', []),
  promo: load('promo', ''),
  cat: 'all', q: '', sort: 'def', view: 'home'
};

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

function syncLock() {
  const lock = $('#modal').classList.contains('open') || $('#cartDrawer').classList.contains('open');
  document.body.classList.toggle('lock', lock);
}

/* =====================================================================
   TÍNH TIỀN
   ===================================================================== */
function calc(mode = 'delivery') {
  const sub = S.cart.reduce((a, l) => a + l.unit * l.qty, 0);
  const p = PROMOS[S.promo];
  let disc = 0, freeShip = false, hint = '';
  if (p) {
    if (p.t === 'pct') disc = Math.min(Math.round(sub * p.v / 100), p.max);
    if (p.t === 'flat') { if (sub >= p.min) disc = p.v; else hint = `Cần thêm ${fmt(p.min - sub)} để dùng mã ${S.promo}`; }
    if (p.t === 'ship') freeShip = true;
  }
  const ship = mode === 'delivery' && sub > 0 ? (freeShip || sub >= CONFIG.freeShipFrom ? 0 : CONFIG.shipFee) : 0;
  return { sub, disc, ship, hint, total: Math.max(0, sub - disc + ship) };
}

function sumHTML(c, mode) {
  return `
    <div class="sumrow"><span>Tạm tính</span><span>${fmt(c.sub)}</span></div>
    ${c.disc ? `<div class="sumrow"><span>Giảm giá (${S.promo})</span><span class="g">−${fmt(c.disc)}</span></div>` : ''}
    ${mode === 'delivery' ? `<div class="sumrow"><span>Phí giao hàng</span><span>${c.ship ? fmt(c.ship) : '<span class="g">Miễn phí</span>'}</span></div>` : ''}
    ${c.hint ? `<div class="sumrow"><small class="muted">${c.hint}</small></div>` : ''}
    <div class="sumrow total"><span>Tổng cộng</span><b>${fmt(c.total)}</b></div>`;
}

/* =====================================================================
   RENDER: THẺ MÓN, TRANG CHỦ, THỰC ĐƠN, YÊU THÍCH
   ===================================================================== */
function card(d) {
  return `<article class="card" data-act="item" data-id="${d.id}">
    <div class="thumb" style="--h:${d.h}"><span>${d.emoji}</span>
      ${d.tag ? `<em class="tag">${d.tag}</em>` : ''}
      <button class="fav ${S.favs.includes(d.id) ? 'on' : ''}" data-act="fav" data-id="${d.id}" aria-label="Yêu thích">♥</button>
    </div>
    <div class="info">
      <h3>${d.name}</h3><p>${d.desc}</p>
      <small>⭐ ${d.rate} · ${d.sold.toLocaleString('vi-VN')} đã bán</small>
      <div class="row"><b>${fmt(d.price)}</b><button class="add" data-act="quick" data-id="${d.id}" aria-label="Thêm ${d.name}">+</button></div>
    </div></article>`;
}

function renderHome() {
  $('#homeCats').innerHTML = CATS.filter(c => c.id !== 'all').map(c => {
    const n = DISHES.filter(d => d.cat === c.id).length;
    return `<button data-act="goCat" data-cat="${c.id}"><span>${c.e}</span><div>${c.n}<small>${n} món</small></div></button>`;
  }).join('');

  $('#homePromos').innerHTML = Object.entries(PROMOS).map(([k, p]) =>
    `<button class="promo ${S.promo === k ? 'on' : ''}" data-act="promo" data-code="${k}"><b>${k}</b><span>${p.d}</span></button>`).join('');

  $('#homeBest').innerHTML = [...DISHES].sort((a, b) => b.sold - a.sold).slice(0, 8).map(card).join('');

  $('#infoCard').innerHTML = `
    <div><span>📍</span><p>${esc(CONFIG.address)}<br><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONFIG.address)}">Xem bản đồ</a></p></div>
    <div><span>🕒</span><p>${esc(CONFIG.hours)}</p></div>
    <div><span>📞</span><p><a href="tel:${CONFIG.phone.replace(/\s/g, '')}">${esc(CONFIG.phone)}</a></p></div>`;
}

function renderTabs() {
  $('#menuTabs').innerHTML = CATS.map(c =>
    `<button class="${S.cat === c.id ? 'on' : ''}" data-act="tab" data-cat="${c.id}">${c.e} ${c.n}</button>`).join('');
}

function renderMenu() {
  renderTabs();
  let list = DISHES.filter(d => (S.cat === 'all' || d.cat === S.cat) && (!S.q || norm(d.name + ' ' + d.desc).includes(norm(S.q))));
  if (S.sort === 'asc') list.sort((a, b) => a.price - b.price);
  if (S.sort === 'desc') list.sort((a, b) => b.price - a.price);
  if (S.sort === 'hot') list.sort((a, b) => b.sold - a.sold);
  $('#menuGrid').innerHTML = list.length ? list.map(card).join('') : empty('🔎', 'Không tìm thấy món', 'Thử từ khoá khác nhé.');
}

function renderFav() {
  const list = DISHES.filter(d => S.favs.includes(d.id));
  $('#favGrid').innerHTML = list.length ? list.map(card).join('') : empty('♥', 'Chưa có món yêu thích', 'Chạm vào ♥ trên món để lưu lại.');
}

function toggleFav(id) {
  S.favs = S.favs.includes(id) ? S.favs.filter(x => x !== id) : [...S.favs, id];
  save('favs', S.favs);
  renderHome(); renderMenu(); renderFav();
}

/* =====================================================================
   ĐIỀU HƯỚNG
   ===================================================================== */
function setView(v) {
  S.view = v;
  $$('.view').forEach(el => el.classList.toggle('active', el.id === 'view-' + v));
  $$('[data-act=view]').forEach(b => b.classList.toggle('on', b.dataset.view === v));
  if (v === 'orders') renderOrders();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* =====================================================================
   MODAL
   ===================================================================== */
function openModal(html) {
  const m = $('#modal');
  m.innerHTML = `<div class="sheet"><button class="x" data-act="closeModal" aria-label="Đóng">✕</button>${html}</div>`;
  m.classList.add('open'); syncLock();
  return $('.sheet', m);
}
function closeModal() {
  const m = $('#modal');
  m.classList.remove('open'); m.innerHTML = ''; syncLock();
}

/* ---- Chi tiết món + tuỳ chọn ---- */
function openItem(id) {
  const d = byId(id), o = OPTS[d.cat] && !d.plain ? OPTS[d.cat] : null;
  const sizes = o?.sizes || [], tops = o?.tops || [];
  const sh = openModal(`
    <div class="m-hero" style="--h:${d.h}"><span>${d.emoji}</span></div>
    <div class="m-body">
      <h2>${d.name}</h2>
      <p class="muted">${d.desc}</p>
      <p class="muted" style="margin-top:4px">⭐ ${d.rate} · ${d.sold.toLocaleString('vi-VN')} đã bán · <b style="color:var(--p)">${fmt(d.price)}</b></p>
      ${sizes.length ? `<h4>Kích cỡ</h4><div class="opts">${sizes.map((s, i) =>
        `<label class="opt"><input type="radio" name="size" value="${i}" ${i ? '' : 'checked'}><span>${s.n}</span><em>${s.p ? '+' + fmt(s.p) : ''}</em></label>`).join('')}</div>` : ''}
      ${tops.length ? `<h4>Thêm (tuỳ chọn)</h4><div class="opts">${tops.map((s, i) =>
        `<label class="opt"><input type="checkbox" name="top" value="${i}"><span>${s.n}</span><em>+${fmt(s.p)}</em></label>`).join('')}</div>` : ''}
      <h4>Ghi chú cho quán</h4>
      <input id="mNote" class="input" maxlength="80" placeholder="${o?.hint || 'Ví dụ: ít cay, không hành...'}">
    </div>
    <div class="m-foot">
      <div class="qty"><button data-q="-1" aria-label="Giảm">−</button><b id="mQty">1</b><button data-q="1" aria-label="Tăng">+</button></div>
      <button class="btn" id="mAdd">Thêm vào giỏ · <span id="mPrice"></span></button>
    </div>`);

  let qty = 1;
  const pick = () => {
    const si = +($('input[name=size]:checked', sh)?.value || 0);
    const ts = $$('input[name=top]:checked', sh).map(i => +i.value);
    return { si, ts, unit: d.price + (sizes[si]?.p || 0) + ts.reduce((a, i) => a + tops[i].p, 0) };
  };
  const upd = () => { $('#mQty', sh).textContent = qty; $('#mPrice', sh).textContent = fmt(pick().unit * qty); };
  upd();
  sh.addEventListener('change', upd);
  sh.addEventListener('click', e => {
    const b = e.target.closest('[data-q]');
    if (b) { qty = Math.max(1, Math.min(20, qty + +b.dataset.q)); upd(); }
  });
  $('#mAdd', sh).onclick = () => {
    const { si, ts, unit } = pick();
    const note = $('#mNote', sh).value.trim();
    addLine({
      k: [d.id, si, ts.join(','), note].join('|'),
      id: d.id, name: d.name, emoji: d.emoji,
      size: sizes[si]?.n || '', tops: ts.map(i => tops[i].n), note, qty, unit
    });
    closeModal();
    toast(`Đã thêm ${qty}× ${d.name}`);
  };
}

function quickAdd(id) {
  const d = byId(id);
  if (OPTS[d.cat] && !d.plain) return openItem(id);
  addLine({ k: `${d.id}|0||`, id: d.id, name: d.name, emoji: d.emoji, size: '', tops: [], note: '', qty: 1, unit: d.price });
  toast(`Đã thêm ${d.name}`);
}

/* =====================================================================
   GIỎ HÀNG
   ===================================================================== */
function addLine(l) {
  const ex = S.cart.find(x => x.k === l.k);
  if (ex) ex.qty = Math.min(50, ex.qty + l.qty); else S.cart.push(l);
  save('cart', S.cart); renderCart();
}

function lineDesc(l) {
  return [l.size, ...(l.tops || []), l.note ? `“${l.note}”` : ''].filter(Boolean).map(esc).join(' · ');
}

function renderCart() {
  const n = S.cart.reduce((a, l) => a + l.qty, 0);
  const c = calc('pickup');
  const badge = $('#cartCount');
  badge.textContent = n; badge.hidden = !n;
  const bar = $('#cartBar');
  bar.hidden = !n;
  bar.innerHTML = `<span>🛒 ${n} món</span><span>${fmt(c.sub)} →</span>`;

  if (!S.cart.length) {
    $('#cartBody').innerHTML = empty('🛒', 'Giỏ hàng trống', 'Chọn vài món ngon nào!');
    $('#cartFoot').innerHTML = `<button class="btn block" data-act="goMenu">Xem thực đơn</button>`;
    return;
  }
  $('#cartBody').innerHTML = S.cart.map(l => `
    <div class="line">
      <div class="e">${l.emoji}</div>
      <div class="t"><b>${esc(l.name)}</b><small>${lineDesc(l) || '&nbsp;'}</small><span class="pr">${fmt(l.unit * l.qty)}</span></div>
      <div class="qty"><button data-act="qty" data-k="${esc(l.k)}" data-d="-1" aria-label="Giảm">−</button><b>${l.qty}</b><button data-act="qty" data-k="${esc(l.k)}" data-d="1" aria-label="Tăng">+</button></div>
    </div>`).join('') + `
    <div class="promo-box"><input id="promoIn" placeholder="Nhập mã giảm giá" autocomplete="off"><button class="btn sm" data-act="applyPromo">Áp dụng</button></div>
    ${S.promo ? `<div class="promo-on"><span>✓ Đang dùng mã <b>${S.promo}</b>: ${PROMOS[S.promo].d}</span><button class="link" data-act="removePromo">Bỏ</button></div>` : ''}`;
  $('#cartFoot').innerHTML = sumHTML(c, 'pickup') + `<button class="btn block" style="margin-top:12px" data-act="checkout">Thanh toán</button>`;
}

function changeQty(k, d) {
  const l = S.cart.find(x => x.k === k); if (!l) return;
  l.qty += d;
  if (l.qty <= 0) S.cart = S.cart.filter(x => x !== l);
  save('cart', S.cart); renderCart();
}

function openCart() { renderCart(); $('#cartDrawer').classList.add('open'); $('#overlay').classList.add('open'); syncLock(); }
function closeCart() { $('#cartDrawer').classList.remove('open'); $('#overlay').classList.remove('open'); syncLock(); }

function applyPromo(code) {
  code = (code || '').trim().toUpperCase();
  if (!PROMOS[code]) return toast('Mã giảm giá không hợp lệ');
  S.promo = code; save('promo', code);
  renderCart(); renderHome();
  toast(`Đã áp dụng mã ${code}`);
}
function removePromo() { S.promo = ''; save('promo', ''); renderCart(); renderHome(); }

/* =====================================================================
   THANH TOÁN
   ===================================================================== */
function openCheckout() {
  if (!S.cart.length) return toast('Giỏ hàng đang trống');
  closeCart();
  const prof = load('profile', {});
  const sh = openModal(`
    <div class="m-body">
      <h2>Thanh toán</h2>
      <h4>Hình thức nhận món</h4>
      <div class="seg">${Object.entries(MODE).map(([v, t], i) =>
        `<label><input type="radio" name="mode" value="${v}" ${i ? '' : 'checked'}><span>${t}</span></label>`).join('')}</div>
      <div class="grid2">
        <input class="input" id="cName" placeholder="Họ và tên" value="${esc(prof.name)}" autocomplete="name">
        <input class="input" id="cPhone" placeholder="Số điện thoại" inputmode="tel" value="${esc(prof.phone)}" autocomplete="tel">
      </div>
      <input class="input" id="cAddr" placeholder="Địa chỉ giao hàng" value="${esc(prof.addr)}" autocomplete="street-address">
      <input class="input" id="cTable" placeholder="Số bàn (ví dụ: 5)" maxlength="10" hidden>
      <input class="input" id="cNote" placeholder="Ghi chú cho quán (tuỳ chọn)" maxlength="120">
      <h4>Phương thức thanh toán</h4>
      <div class="seg">
        <label><input type="radio" name="pay" value="cod" checked><span>💵 Tiền mặt</span></label>
        <label><input type="radio" name="pay" value="bank"><span>📲 Chuyển khoản QR</span></label>
      </div>
      <div class="sum" id="cSum"></div>
    </div>
    <div class="m-foot"><button class="btn" id="cGo">Đặt món</button></div>`);

  const val = n => $(`input[name=${n}]:checked`, sh).value;
  const refresh = () => {
    const mode = val('mode');
    $('#cAddr', sh).hidden = mode !== 'delivery';
    $('#cTable', sh).hidden = mode !== 'dine';
    $('#cSum', sh).innerHTML = sumHTML(calc(mode), mode);
    const total = calc(mode).total;
    $('#cGo', sh).textContent = val('pay') === 'bank' ? `Đặt món & chuyển khoản · ${fmt(total)}` : `Đặt món · ${fmt(total)}`;
  };
  refresh();
  sh.addEventListener('change', refresh);

  $('#cGo', sh).onclick = () => {
    const mode = val('mode'), pay = val('pay');
    const name = $('#cName', sh).value.trim();
    const phone = $('#cPhone', sh).value.replace(/[\s.-]/g, '');
    const addr = $('#cAddr', sh).value.trim();
    const table = $('#cTable', sh).value.trim();
    const bad = (sel, msg) => { toast(msg); $(sel, sh).focus(); };
    if (name.length < 2) return bad('#cName', 'Vui lòng nhập họ tên');
    if (!/^(0|\+84)\d{9}$/.test(phone)) return bad('#cPhone', 'Số điện thoại chưa đúng (VD: 0901234567)');
    if (mode === 'delivery' && addr.length < 6) return bad('#cAddr', 'Vui lòng nhập địa chỉ giao hàng');
    if (mode === 'dine' && !table) return bad('#cTable', 'Vui lòng nhập số bàn');

    save('profile', { name, phone, addr });
    const c = calc(mode);
    const order = {
      id: CONFIG.orderPrefix + String(Date.now()).slice(-6),
      time: Date.now(), mode, pay, name, phone, addr, table,
      note: $('#cNote', sh).value.trim(),
      items: S.cart.map(l => ({ ...l })),
      sub: c.sub, disc: c.disc, ship: c.ship, promo: S.promo, total: c.total,
      st: pay === 'bank' ? 'wait_pay' : 'new'
    };
    S.orders.unshift(order); save('orders', S.orders);
    S.cart = []; save('cart', S.cart); S.promo = ''; save('promo', '');
    renderCart(); renderHome(); sendWebhook(order);
    if (pay === 'bank') showQR(order.id); else showSuccess(order.id);
  };
}

/* ---- Mã QR chuyển khoản (VietQR) ---- */
function qrUrl(o) {
  const b = CONFIG.bank;
  return `https://img.vietqr.io/image/${encodeURIComponent(b.id)}-${encodeURIComponent(b.account)}-compact2.png` +
    `?amount=${o.total}&addInfo=${encodeURIComponent(o.id)}&accountName=${encodeURIComponent(b.name)}`;
}

function showQR(id) {
  const o = S.orders.find(x => x.id === id); if (!o) return;
  const b = CONFIG.bank;
  const row = (k, v, copy) => `<div><span>${k}</span><b>${esc(v)}</b>${copy ? `<button data-act="copy" data-v="${esc(copy)}">Sao chép</button>` : ''}</div>`;
  const sh = openModal(`
    <div class="qr">
      <h2>Quét mã để thanh toán</h2>
      <p class="muted">Mở app ngân hàng → Quét QR</p>
      <img src="${qrUrl(o)}" alt="Mã QR chuyển khoản" id="qrImg">
      <div class="amount">${fmt(o.total)}</div>
    </div>
    <div class="bank">
      ${row('Ngân hàng', b.label || b.id)}
      ${row('Số tài khoản', b.account, b.account)}
      ${row('Chủ tài khoản', b.name)}
      ${row('Số tiền', fmt(o.total), String(o.total))}
      ${row('Nội dung CK', o.id, o.id)}
    </div>
    <div class="note">⚠️ Giữ nguyên <b>nội dung chuyển khoản</b> để quán đối soát đơn nhanh. Quán sẽ xác nhận khi tiền về tài khoản.</div>
    <div class="m-foot" style="flex-direction:column;align-items:stretch">
      <button class="btn" id="qrDone">✅ Tôi đã chuyển khoản</button>
      <button class="btn soft" data-act="closeModal">Thanh toán sau</button>
    </div>`);
  $('#qrImg', sh).onerror = function () { this.replaceWith(Object.assign(document.createElement('p'), { className: 'muted', textContent: 'Không tải được mã QR (kiểm tra mạng). Hãy chuyển khoản theo thông tin bên dưới.' })); };
  $('#qrDone', sh).onclick = () => {
    o.st = 'reported'; save('orders', S.orders); renderOrders();
    showSuccess(o.id);
  };
}

function showSuccess(id) {
  const o = S.orders.find(x => x.id === id);
  const bank = o.pay === 'bank';
  openModal(`<div class="ok-box">
      <div class="big">🎉</div><h2>Đặt món thành công!</h2>
      <p class="muted">Mã đơn: <b style="color:var(--p)">#${o.id}</b></p>
      <p style="margin-top:8px">${bank ? 'Quán sẽ kiểm tra khoản chuyển và xác nhận đơn cho bạn.' : 'Quán sẽ gọi xác nhận và chuẩn bị món cho bạn ngay.'}</p>
      <div class="btns">
        <button class="btn" data-act="toOrders">Xem đơn hàng</button>
        <button class="btn soft" data-act="toMenu">Tiếp tục đặt món</button>
      </div></div>`);
}

function sendWebhook(o) {
  if (!CONFIG.webhook) return;
  try {
    fetch(CONFIG.webhook, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(o) });
  } catch { /* bỏ qua */ }
}

/* =====================================================================
   ĐƠN HÀNG
   ===================================================================== */
function renderOrders() {
  const el = $('#ordersList');
  if (!S.orders.length) { el.innerHTML = empty('🧾', 'Chưa có đơn hàng', 'Các đơn bạn đặt sẽ hiện ở đây.'); return; }
  el.innerHTML = S.orders.map(o => {
    const st = STATUS[o.st] || STATUS.new;
    return `<article class="order">
      <div class="o-top"><b>#${o.id}</b><span class="st ${st.c}">${st.t}</span></div>
      <small class="muted">${new Date(o.time).toLocaleString('vi-VN')} · ${MODE[o.mode]} · ${o.pay === 'bank' ? 'Chuyển khoản' : 'Tiền mặt'}</small>
      <ul>${o.items.map(l => `<li><span>${l.qty}× ${esc(l.name)}<small>${lineDesc(l)}</small></span><span>${fmt(l.unit * l.qty)}</span></li>`).join('')}</ul>
      <div class="o-foot">
        <span>Tổng: <b>${fmt(o.total)}</b></span>
        <span style="display:flex;gap:8px">
          ${o.st === 'wait_pay' ? `<button class="btn sm" data-act="showQR" data-id="${o.id}">Xem QR</button>` : ''}
          <button class="btn sm ghost" data-act="reorder" data-id="${o.id}">Đặt lại</button>
        </span>
      </div></article>`;
  }).join('');
}

function reorder(id) {
  const o = S.orders.find(x => x.id === id); if (!o) return;
  o.items.forEach(l => addLine({ ...l }));
  toast('Đã thêm lại các món vào giỏ'); openCart();
}

/* =====================================================================
   SỰ KIỆN
   ===================================================================== */
async function copyText(v) {
  try { await navigator.clipboard.writeText(v); }
  catch {
    const t = Object.assign(document.createElement('textarea'), { value: v });
    document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch { /* bỏ qua */ } t.remove();
  }
  toast('Đã sao chép: ' + v);
}

document.addEventListener('click', e => {
  if (e.target.id === 'modal') return closeModal();
  const t = e.target.closest('[data-act]'); if (!t) return;
  const id = +t.dataset.id;
  switch (t.dataset.act) {
    case 'view': setView(t.dataset.view); break;
    case 'item': openItem(id); break;
    case 'quick': quickAdd(id); break;
    case 'fav': toggleFav(id); break;
    case 'tab': S.cat = t.dataset.cat; renderMenu(); break;
    case 'goCat': S.cat = t.dataset.cat; S.q = ''; $('#menuSearch').value = ''; renderMenu(); setView('menu'); break;
    case 'goMenu': closeCart(); setView('menu'); break;
    case 'cart': openCart(); break;
    case 'closeCart': closeCart(); break;
    case 'closeModal': closeModal(); break;
    case 'qty': changeQty(t.dataset.k, +t.dataset.d); break;
    case 'promo': applyPromo(t.dataset.code); break;
    case 'applyPromo': applyPromo($('#promoIn').value); break;
    case 'removePromo': removePromo(); break;
    case 'checkout': openCheckout(); break;
    case 'copy': copyText(t.dataset.v); break;
    case 'showQR': showQR(t.dataset.id); break;
    case 'reorder': reorder(t.dataset.id); break;
    case 'toOrders': closeModal(); setView('orders'); break;
    case 'toMenu': closeModal(); setView('menu'); break;
    case 'theme': setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); break;
  }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); closeCart(); }
  if (e.key === 'Enter' && e.target.id === 'promoIn') applyPromo(e.target.value);
});

$('#menuSearch').addEventListener('input', e => { S.q = e.target.value.trim(); renderMenu(); });
$('#menuSort').addEventListener('change', e => { S.sort = e.target.value; renderMenu(); });

function setTheme(t) {
  document.documentElement.dataset.theme = t;
  $('#themeBtn').textContent = t === 'dark' ? '☀️' : '🌙';
  save('theme', t);
}

/* =====================================================================
   KHỞI TẠO
   ===================================================================== */
(function init() {
  const saved = load('theme', null);
  setTheme(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $('#year').textContent = new Date().getFullYear();
  document.title = `${CONFIG.shopName} – Đặt món online`;
  renderHome(); renderMenu(); renderFav(); renderCart(); renderOrders();
  setView('home');
})();
