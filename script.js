// ===== Umumiy kod (ikkala sahifa ishlatadi). Ma'lumot localStorage'da.
const PLANS = { m1: { n: '1 oylik', p: 60000, max: 5 }, m3: { n: '3 oylik', p: 150000, max: 8 }, y1: { n: '1 yillik', p: 360000, max: 12 }, premium: { n: 'Premium', p: 90000, max: 20 }, vip: { n: 'VIP', p: 0, max: 999 } };
const $ = s => document.querySelector(s), L = (k, d) => JSON.parse(localStorage.getItem(k) || JSON.stringify(d)), S = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const DAY = 864e5, HOUR = 36e5, MIN = 6e4, CANCEL_H = 3;
document.documentElement.dataset.theme = localStorage.getItem('theme') || '';
function toggleTheme() { const d = document.documentElement.dataset.theme === 'dark'; document.documentElement.dataset.theme = d ? '' : 'dark'; localStorage.setItem('theme', d ? '' : 'dark'); $('#tt i').textContent = d ? '🌙' : '☀️' }
const DN = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan']; // getDay() tartibida

// Telegram yordam tugmasi: o'z username'ingizni yozing (@ belgisiz), masalan 'azia_support'
const TG_USERNAME = 'marufov_020';
function helpTg() {
    if (TG_USERNAME === '@marufov_020') { alert('script.js faylining yuqorisida TG_USERNAME ga o\'z Telegram username\'ingizni yozing'); return }
    window.open('https://t.me/' + TG_USERNAME, '_blank', 'noopener')
}

// XSS himoyasi: foydalanuvchi matnini innerHTML ga qo'yishdan oldin shu funksiyadan o'tkazing
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Parolni heshlash (SHA-256). crypto.subtle bo'lmasa (http, localhost emas) oddiy holda qoladi
async function hash(p) {
    try {
        if (!window.crypto || !crypto.subtle) return p;
        const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('bs:' + p));
        return 'h:' + [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')
    } catch (e) { return p }
}

function init() {
    if (L('init', 0)) return; S('init', 1);
    S('users', [{ phone: 'admin', name: 'Admin', pass: 'admin123', role: 'admin', plan: 'vip', until: 9e15, blocked: false }]);
    const sh = (id, name, lat, lng, e) => ({ id, name, lat, lng, e, addr: 'Namangan', phone: '+998900000000', hours: '09:00-21:00', img: '', owner: '', services: [{ n: 'Soch olish', p: 50000 }, { n: 'Soqol', p: 30000 }], reviews: [], followers: [] });
    S('shops', [sh(1, 'Royal Barber', 41.0011, 71.6726, '💈'), sh(2, 'Blue Style', 41.0100, 71.6600, '✂️'), sh(3, 'Gentlemen', 40.9900, 71.6900, '🧔')]); S('book', [])
}
init();
const me = () => L('users', []).find(u => u.phone === localStorage.getItem('me'));
const saveUser = u => S('users', L('users', []).map(x => x.phone === u.phone ? u : x));

async function register(name, phone, pass) {
    const us = L('users', []); if (!name || !phone || pass.length < 4) return 'Barcha maydonni to\'ldiring (parol kamida 4 belgi)';
    if (us.some(u => u.phone === phone)) return 'Bu raqam band';
    us.push({ phone, name, pass: await hash(pass), role: 'client', plan: 'premium', until: Date.now() + 30 * DAY, blocked: false, city: '', joined: Date.now() }); S('users', us); localStorage.setItem('me', phone); return ''
}
async function login(phone, pass) {
    const us = L('users', []), u = us.find(x => x.phone === phone || x.phone === normPhone(phone)), hp = await hash(pass);
    if (!u || (u.pass !== hp && u.pass !== pass)) return 'Raqam yoki parol noto\'g\'ri';
    if (u.blocked) return 'Akkaunt bloklangan';
    if (u.pass === pass && hp !== pass) { u.pass = hp; S('users', us) } // eski ochiq parolni heshga o'tkazish
    localStorage.setItem('me', u.phone); return ''
}
function logout() { localStorage.removeItem('me'); location.href = PAGE1 }
const km = (a, b, c, d) => { const r = x => x * Math.PI / 180, h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)) };
const stars = r => r.length ? (r.reduce((s, x) => s + x.s, 0) / r.length).toFixed(1) + '★ (' + r.length + ')' : 'yangi';
const IS2 = location.pathname.includes('2-page'), PAGE1 = IS2 ? '../1 chi page/index.html' : 'index.html', PAGE2 = IS2 ? 'page2.html' : '../2-page/page2.html';

function renderNav() {
    const u = me(); document.body.insertAdjacentHTML('afterbegin', `<nav><span class="logo">💈 Navbat</span>
<input id="q" placeholder="🔍 Barbershop qidirish..." oninput="window.renderCat&&renderCat()" onfocus="window.askLoc&&askLoc()">
<a href="#" class="help" onclick="helpTg();return false" title="Telegram orqali yordam">💬<b> Yordam</b></a></nav>
<div class="tabbar">
<a href="${PAGE1}" data-t="home"><i>🏠</i><span>Katalog</span></a>
${u ? `<a href="${PAGE2}#shop" data-t="shop"><i>🏪</i><span>Barbershop</span></a><a href="${PAGE2}" data-t="prof"><i>👤</i><span>Profil</span></a>${u.role === 'admin' ? `<a href="${PAGE2}#admin" data-t="admin"><i>🛠</i><span>Admin</span></a>` : ''}` : `<a href="#" onclick="openAuth();return false"><i>🔑</i><span>Kirish</span></a>`}
<a href="#" id="tt" onclick="toggleTheme();return false"><i>${localStorage.getItem('theme') === 'dark' ? '☀️' : '🌙'}</i><span>Tema</span></a></div>
<div class="modal" id="auth"><div class="box"><h3>Kirish</h3>
<div id="a1"><input id="an" placeholder="Ismingiz (faqat ro'yxatdan o'tishda)"><input id="ap" type="tel" placeholder="Telefon: +998 90 123 45 67"><input id="aw" type="password" placeholder="Parol">
<button onclick="doAuth(1)">Kirish</button> <button onclick="startReg()">Ro'yxatdan o'tish (1 oy Premium bepul)</button>
<p style="margin-top:10px"><a href="#" class="gr" onclick="startReset();return false">Parolni unutdim?</a></p></div>
<div id="a2" style="display:none"><p class="gr">SMS kod <b id="aph"></b> raqamiga yuborildi</p><input id="ac" class="code" inputmode="numeric" maxlength="6" placeholder="------"><input id="anp" type="password" placeholder="Yangi parol" style="display:none">
<button onclick="confirmReg()">Tasdiqlash</button> <button class="gh" style="color:#000;border-color:#999" onclick="resendCode()">Qayta yuborish</button> <button class="gh" style="color:#000;border-color:#999" onclick="backReg()">Orqaga</button></div>
<div class="msg" id="am"></div><br><button class="gh" style="color:#000;border-color:#999" onclick="$('#auth').classList.remove('open')">Yopish</button></div></div>`);
    markTab(); $('#aw').addEventListener('keydown', e => { if (e.key === 'Enter') doAuth(1) });
    $('#ac').addEventListener('keydown', e => { if (e.key === 'Enter') confirmReg() })
}
// Pastki panelda hozirgi bo'limni belgilash
function markTab() {
    const h = location.hash, t = !IS2 ? 'home' : h === '#shop' ? 'shop' : h === '#admin' ? 'admin' : 'prof';
    document.querySelectorAll('.tabbar a[data-t]').forEach(a => a.classList.toggle('on', a.dataset.t === t))
}
window.addEventListener('hashchange', markTab);
function openAuth() { $('#auth').classList.add('open') }
// ===== SMS tasdiqlash bilan ro'yxatdan o'tish =====
// Sayt serverdan ochilsa (localhost:3000, tunnel yoki hosting) API shu manzilning o'zida; Live Server (5500) bo'lsa 3000 port
const API = (location.protocol === 'file:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1') ? 'http://localhost:3000/api' : 'https://barbershop-backend-nphw.onrender.com/api';
const normPhone = p => { const d = String(p).replace(/\D/g, ''); return d.length === 9 ? '998' + d : d };
async function api(path, body) {
    try {
        const r = await fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        const d = await r.json().catch(() => ({})); return r.ok ? d : { error: d.error || 'Xatolik' }
    } catch (e) { return { error: 'Server ishlamayapti. backend papkada "npm start" qiling' } }
}
async function doAuth() { // faqat kirish
    const m = await login($('#ap').value.trim(), $('#aw').value);
    if (m) $('#am').textContent = m; else location.reload()
}
let amode = 'reg'; // 'reg' = ro'yxatdan o'tish, 'reset' = parolni tiklash
async function startReg() {
    amode = 'reg'; $('#anp').style.display = 'none';
    const m = $('#am'); m.className = 'msg';
    const name = $('#an').value.trim(), phone = normPhone($('#ap').value), pass = $('#aw').value;
    if (!name || pass.length < 4) { m.textContent = 'Ism va parol (kamida 4 belgi) kiriting'; return }
    if (!/^998\d{9}$/.test(phone)) { m.textContent = 'Telefon raqam noto\'g\'ri (+998 XX XXX XX XX)'; return }
    if (L('users', []).some(u => u.phone === phone)) { m.textContent = 'Bu raqam band'; return }
    m.textContent = 'Kod yuborilmoqda...';
    const r = await api('/send-code', { phone }); if (r.error) { m.textContent = r.error; return }
    $('#a1').style.display = 'none'; $('#a2').style.display = 'block'; $('#aph').textContent = '+' + phone; $('#ac').value = ''; $('#ac').focus();
    m.className = 'msg ok'; m.textContent = r.devCode ? 'TEST rejim, kod: ' + r.devCode : 'Kod yuborildi'
}
async function confirmReg() {
    if (amode === 'reset') return confirmReset();
    const m = $('#am'); m.className = 'msg';
    const phone = normPhone($('#ap').value), code = $('#ac').value.trim();
    if (!/^\d{6}$/.test(code)) { m.textContent = '6 xonali kodni kiriting'; return }
    const r = await api('/api/verify-code', { phone, code }); if (r.error) { m.textContent = r.error; return }
    const e = await register($('#an').value.trim(), phone, $('#aw').value); // kod to'g'ri bo'lgandagina akkaunt yaratiladi
    if (e) { m.textContent = e; backReg() } else location.reload()
}
function backReg() { amode = 'reg'; $('#anp').style.display = 'none'; $('#anp').value = ''; $('#a2').style.display = 'none'; $('#a1').style.display = 'block'; $('#am').textContent = '' }
const resendCode = () => amode === 'reset' ? startReset() : startReg();

// ===== Parolni SMS orqali tiklash =====
async function startReset() {
    const m = $('#am'); m.className = 'msg'; const phone = normPhone($('#ap').value);
    if (!/^998\d{9}$/.test(phone)) { m.textContent = 'Avval telefon raqamingizni yozing'; return }
    if (!L('users', []).some(u => u.phone === phone)) { m.textContent = 'Bu raqam ro\'yxatdan o\'tmagan'; return }
    m.textContent = 'Kod yuborilmoqda...';
    const r = await api('/api/send-code', { phone }); if (r.error) { m.textContent = r.error; return }
    amode = 'reset'; $('#a1').style.display = 'none'; $('#a2').style.display = 'block'; $('#anp').style.display = 'block';
    $('#aph').textContent = '+' + phone; $('#ac').value = ''; $('#ac').focus();
    m.className = 'msg ok'; m.textContent = r.devCode ? 'TEST rejim, kod: ' + r.devCode : 'Kod yuborildi'
}
async function confirmReset() {
    const m = $('#am'); m.className = 'msg'; const phone = normPhone($('#ap').value), code = $('#ac').value.trim(), np = $('#anp').value;
    if (np.length < 4) { m.textContent = 'Yangi parol kamida 4 belgi bo\'lsin'; return }
    if (!/^\d{6}$/.test(code)) { m.textContent = '6 xonali kodni kiriting'; return }
    const r = await api('/api/verify-code', { phone, code }); if (r.error) { m.textContent = r.error; return }
    const us = L('users', []), u = us.find(x => x.phone === phone); if (!u) { m.textContent = 'Akkaunt topilmadi'; return }
    u.pass = await hash(np); S('users', us); backReg(); $('#aw').value = '';
    $('#am').className = 'msg ok'; $('#am').textContent = 'Parol yangilandi. Yangi parol bilan kiring'
}
window.addEventListener('DOMContentLoaded', renderNav);