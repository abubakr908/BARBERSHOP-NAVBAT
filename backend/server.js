// npm install && npm start  -> http://localhost:3000
// Node.js 18+ kerak (fetch va FormData ichida bor)
const express = require('express'), cors = require('cors'), fs = require('fs'), crypto = require('crypto'), path = require('path');
const app = express(); app.use(cors(), express.json({ limit: '10kb' }));
app.set('trust proxy', 1); // tunnel/hosting ortida har bir foydalanuvchining haqiqiy IP'sini ko'rish uchun

// ===== Saytning o'zini shu serverdan berish (faqat ikkala sahifa papkasi; backend papkasi yopiq) =====
const FRONT = path.join(__dirname, '..');
app.get('/', (q, r) => r.redirect('/1%20chi%20page/index.html'));
app.use((q, r, next) => {
    if (q.method !== 'GET') return next();
    let p; try { p = path.posix.normalize(decodeURIComponent(q.path)) } catch (e) { return next() } // '..' shu yerda yo'qoladi
    if (!/^\/(1 chi page|2-page)\//.test(p)) return next();
    r.sendFile(p.slice(1), { root: FRONT, dotfiles: 'deny' }, err => { if (err) next() })
});

// ===== SMS tasdiqlash kodi =====
// Eskiz.uz kalitlari backend/.env faylida turadi (ESKIZ_EMAIL, ESKIZ_PASSWORD, SMS_FROM). Bo'lmasa TEST rejim.
try { fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/).forEach(l => { const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '') }) } catch (e) { }
const ESKIZ_EMAIL = process.env.ESKIZ_EMAIL, ESKIZ_PASSWORD = process.env.ESKIZ_PASSWORD, SMS_FROM = process.env.SMS_FROM || '4546';
const DEV = !ESKIZ_EMAIL || !ESKIZ_PASSWORD, PROD = process.env.NODE_ENV === 'production';
const CODE_TTL = 5 * 60 * 1000, RESEND_MS = 60 * 1000, MAX_TRIES = 5, MAX_PER_IP = 10;
const codes = new Map(), ipHits = new Map();
setInterval(() => { const n = Date.now(); for (const [k, v] of codes) if (v.exp < n) codes.delete(k); ipHits.clear() }, 36e5);

let token = null;
async function eskizLogin() {
    const f = new FormData(); f.append('email', ESKIZ_EMAIL); f.append('password', ESKIZ_PASSWORD);
    const r = await fetch('https://notify.eskiz.uz/api/auth/login', { method: 'POST', body: f });
    const d = await r.json().catch(() => ({})); token = d?.data?.token; if (!token) throw new Error('Eskiz login xato')
}
async function sendSms(phone, text) {
    if (!token) await eskizLogin();
    const go = () => { const f = new FormData(); f.append('mobile_phone', phone); f.append('message', text); f.append('from', SMS_FROM); return fetch('https://notify.eskiz.uz/api/message/sms/send', { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: f }) };
    let r = await go(); if (r.status === 401) { await eskizLogin(); r = await go() }
    if (!r.ok) throw new Error('Eskiz SMS xato: ' + r.status)
}

app.post('/api/send-code', async (q, r) => {
    const phone = String(q.body.phone || '').replace(/\D/g, '');
    if (!/^998\d{9}$/.test(phone)) return r.status(400).json({ error: 'Telefon raqam noto\'g\'ri' });
    if (DEV && PROD) return r.status(503).json({ error: 'SMS xizmati sozlanmagan' }); // hostingda kodni javobda oshkor qilmaymiz
    const hits = (ipHits.get(q.ip) || 0) + 1; ipHits.set(q.ip, hits); if (hits > MAX_PER_IP) return r.status(429).json({ error: 'Juda ko\'p urinish. Keyinroq qayta urinib ko\'ring' });
    const old = codes.get(phone); if (old && Date.now() - old.sent < RESEND_MS) return r.status(429).json({ error: 'Kodni 60 soniyadan keyin qayta so\'rang' });
    const code = String(crypto.randomInt(100000, 1000000));
    codes.set(phone, { code, exp: Date.now() + CODE_TTL, tries: 0, sent: Date.now() });
    if (DEV) { console.log(`[TEST] ${phone} uchun kod: ${code}`); return r.json({ ok: 1, devCode: code }) }
    try { await sendSms(phone, `Navbat: tasdiqlash kodi ${code}`); r.json({ ok: 1 }) }
    catch (e) { codes.delete(phone); console.error(e.message); r.status(500).json({ error: 'SMS yuborilmadi, keyinroq urinib ko\'ring' }) }
});

app.post('/api/verify-code', (q, r) => {
    const phone = String(q.body.phone || '').replace(/\D/g, ''), code = String(q.body.code || '').trim(), c = codes.get(phone);
    if (!c || c.exp < Date.now()) return r.status(400).json({ error: 'Kod eskirgan. Qayta yuboring' });
    if (++c.tries > MAX_TRIES) { codes.delete(phone); return r.status(429).json({ error: 'Ko\'p marta xato kiritdingiz. Yangi kod so\'rang' }) }
    if (c.code !== code) return r.status(400).json({ error: 'Kod noto\'g\'ri' });
    codes.delete(phone); r.json({ ok: 1 })
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('http://localhost:' + PORT + (DEV ? '  (SMS TEST rejim: kod shu oynada chiqadi)' : '  (Eskiz SMS yoqilgan)')));