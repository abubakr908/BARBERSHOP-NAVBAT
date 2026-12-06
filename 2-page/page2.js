const A = $('#app'), u0 = me();

const ST = { cancelled: 'bekor qilingan', late: 'kech bekor', rejected: 'rad etilgan' };
const when = t => new Date(t).toLocaleString('uz-UZ', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

function render() {
    const u = me(), bs = L('book', []), shops = L('shops', []), users = L('users', []), mine = shops.find(s => s.owner === u.phone);
    const days = Math.max(0, Math.ceil((u.until - Date.now()) / DAY));
    let h = `<div class="box"><h3>👤 ${esc(u.name)}</h3><p>📞 ${esc(u.phone)}</p><p>Tarif: <b>${PLANS[u.plan].n}</b> ${u.role === 'admin' ? '(doimiy, bepul)' : `· ${days} kun qoldi`} · limit: ${u.role === 'admin' ? '∞' : PLANS[u.plan].max} navbat</p>${u.noshow ? `<p class="gr">⚠️ Kelmagan navbatlar: ${u.noshow}/3. 3 ta bo'lsa akkaunt bloklanadi</p>` : ''}
 <input id="pn" value="${esc(u.name)}"><input id="pc" placeholder="Shahar" value="${esc(u.city || '')}"><button onclick="saveProf()">Saqlash</button> <button class="gh" onclick="logout()">🚪 Chiqish</button></div>`;

    if (u.role !== 'admin') h += `<div class="box"><h3>Tariflar</h3><div class="tbl"><table>${Object.entries(PLANS).filter(([k]) => k !== 'vip').map(([k, p]) => `<tr><td>${p.n}</td><td>${p.p.toLocaleString()} so'm</td><td>${p.max} navbat</td><td><button onclick="buy('${k}')">Tanlash</button></td></tr>`).join('')}</table></div><p class="gr">To'lov tizimi (Click/Payme) keyin ulanadi.</p></div>`;

    // Mijoz navbatlari
    h += `<div class="box"><h3>📅 Navbatlarim</h3><div class="tbl"><table>${bs.filter(b => b.user === u.phone).reverse().map(b => {
        const past = b.t < Date.now();
        const stt = b.status === 'active' ? (past ? (b.res === 'noshow' ? 'kelmagan' : 'o\'tgan') : b.ok ? '✅ tasdiqlangan' : '⏳ kutilmoqda') : (ST[b.status] || b.status);
        return `<tr><td>${esc(shops.find(s => s.id == b.shop)?.name || 'o\'chirilgan')}${b.svc ? `<div class="gr">${esc(b.svc.join(', '))}</div>` : ''}</td><td>${when(b.t)}</td><td><span class="st">${stt}</span></td><td>${b.status === 'active' && !past ? `<button class="red" onclick="cancel(${b.id})">Bekor</button>` : ''}</td></tr>`
    }).join('') || '<tr><td>Yo\'q</td></tr>'}</table></div><div class="msg" id="cm"></div></div>`;

    // Barbershop egasi bo'limi
    h += `<div class="box" id="shop"><h3>🏪 ${mine ? 'Barbershopim' : 'Barbershop kiritish'}</h3>
 <input id="sn" placeholder="Nomi" value="${esc(mine?.name || '')}"><input id="sa" placeholder="Manzil" value="${esc(mine?.addr || '')}"><input id="sp" placeholder="Telefon" value="${esc(mine?.phone || '')}"><input id="sh" placeholder="Ish vaqti (09:00-21:00)" value="${esc(mine?.hours || '')}">
 <input id="sb" placeholder="Tanaffus, masalan 13:00-14:00 (ixtiyoriy)" value="${esc(mine?.brk || '')}">
 <div class="gr">Dam olish kunlari:</div><div class="days">${[1, 2, 3, 4, 5, 6, 0].map(i => `<label class="ck"><input type="checkbox" class="off" value="${i}" ${(mine?.off || []).includes(i) ? 'checked' : ''}>${DN[i]}</label>`).join('')}</div>
 <button class="gh" style="color:#000;border-color:#999" onclick="gps()">📍 Joylashuvimni olish</button> <span id="gp" class="gr">${mine ? mine.lat.toFixed(4) + ', ' + mine.lng.toFixed(4) : ''}</span>
 <input type="file" id="si" accept="image/*"><button onclick="saveShop()">${mine ? 'Yangilash' : 'Ochish'}</button><div class="msg" id="sm"></div>
 ${mine ? `<h4>Xizmatlar va narxlar</h4><table>${mine.services.map((x, i) => `<tr><td>${esc(x.n)}</td><td>${x.d || 30} daq</td><td>${Number(x.p).toLocaleString()}</td><td><button class="red" onclick="delSv(${i})">✕</button></td></tr>`).join('')}</table><input id="xn" placeholder="Xizmat nomi"><input id="xp" type="number" placeholder="Narx"><input id="xd" type="number" placeholder="Davomiyligi (daqiqa), masalan 30"><button onclick="addSv()">＋ Qo'shish</button>
 <h4 style="margin-top:10px">📊 Statistika</h4><p>Jami navbat: ${bs.filter(b => b.shop == mine.id).length} · Obunachi: ${mine.followers.length} · Reyting: ${stars(mine.reviews)}</p>${statChart(mine, bs)}` : ''}</div>`;

    if (mine) {
        const ob = bs.filter(b => b.shop == mine.id && b.status === 'active' && !b.res && b.t > Date.now() - 7 * DAY).sort((a, b) => a.t - b.t);
        h += `<div class="box"><h3>📋 Kelgan navbatlar</h3><div class="tbl"><table><tr><th>Mijoz</th><th>Tel</th><th>Vaqt</th><th>Xizmat</th><th></th></tr>${ob.map(b => {
            const c = users.find(x => x.phone === b.user);
            return `<tr><td>${esc(c?.name || '?')}</td><td>${esc(b.user)}</td><td>${when(b.t)}</td><td>${esc((b.svc || []).join(', '))}${b.dur ? ' · ' + b.dur + ' daq' : ''}</td><td>${b.t < Date.now() ? `<button onclick="ownerAct(${b.id},'came')">Keldi</button> <button class="red" onclick="ownerAct(${b.id},'noshow')">Kelmadi</button>` : `${b.ok ? '<span class="st">✅</span>' : `<button onclick="ownerAct(${b.id},'ok')">Tasdiqlash</button>`} <button class="red" onclick="ownerAct(${b.id},'no')">Rad</button>`}</td></tr>`
        }).join('') || '<tr><td>Hozircha navbat yo\'q</td></tr>'}</table></div></div>`
    }

    if (u.role === 'admin') {
        h += `<div class="box" id="admin"><h3>🛠 Admin statistika</h3><p>Mijozlar: <b>${users.filter(x => x.role !== 'admin').length}</b> · Barbershoplar: <b>${shops.length}</b> · Navbatlar: <b>${bs.length}</b> · Faol: <b>${bs.filter(b => b.status === 'active').length}</b></p>
 <div class="tbl"><table><tr><th>Ism</th><th>Tel</th><th>Tarif</th><th></th></tr>${users.filter(x => x.role !== 'admin').map(x => `<tr><td>${esc(x.name)}</td><td>${esc(x.phone)}</td><td>${PLANS[x.plan].n}</td><td><button class="${x.blocked ? '' : 'red'}" onclick="blk(${esc(JSON.stringify(x.phone))})">${x.blocked ? 'Ochish' : 'Bloklash'}</button></td></tr>`).join('')}</table></div>
 <h4>Barbershoplar</h4><div class="tbl"><table>${shops.map(s => `<tr><td>${esc(s.name)}</td><td>${s.reviews.length} izoh</td><td><button class="red" onclick="delShop(${s.id})">O'chirish</button></td></tr>`).join('')}</table></div></div>`
    }
    A.innerHTML = h; try { const t = location.hash && document.querySelector(location.hash); if (t) t.scrollIntoView() } catch (e) { }
}

// Egasi uchun kelgusi 7 kunlik grafik, eng ko'p xizmat va taxminiy daromad
function statChart(m, bs) {
    const mb = bs.filter(b => b.shop == m.id && b.status === 'active'), d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const wk = [0, 1, 2, 3, 4, 5, 6].map(i => { const s = d0.getTime() + i * DAY; return { l: DN[new Date(s).getDay()], n: mb.filter(b => b.t >= s && b.t < s + DAY).length } });
    const mx = Math.max(1, ...wk.map(x => x.n)), cnt = {}; mb.forEach(b => (b.svc || []).forEach(n => cnt[n] = (cnt[n] || 0) + 1));
    const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0], rev = mb.filter(b => b.t < Date.now() && b.res !== 'noshow').reduce((s, b) => s + (b.price || 0), 0);
    return `<div class="bars">${wk.map(x => `<div class="bar"><i style="height:${Math.round(x.n / mx * 60) + 4}px"></i><b>${x.n}</b><span>${x.l}</span></div>`).join('')}</div><p class="gr">Kelgusi 7 kun navbatlari${top ? ' · Eng ko\'p: ' + esc(top[0]) : ''} · O'tgan navbatlardan taxminiy daromad: ${rev.toLocaleString()} so'm</p>`
}
function saveProf() { const u = me(); u.name = $('#pn').value.trim() || u.name; u.city = $('#pc').value.trim(); saveUser(u); location.reload() }
function buy(k) { const u = me(); u.plan = k; u.until = Date.now() + (k === 'y1' ? 365 : k === 'm3' ? 90 : 30) * DAY; saveUser(u); render() }

function cancel(id) {
    const bs = L('book', []), b = bs.find(x => x.id === id), u = me();
    if (b.t - Date.now() < CANCEL_H * HOUR) { u.blocked = true; saveUser(u); b.status = 'late'; S('book', bs); alert('Kech bekor qildingiz: akkaunt bloklandi'); logout(); return }
    b.status = 'cancelled'; S('book', bs); render()
}

// Egasi navbatni tasdiqlaydi yoki rad etadi (rad etilsa mijoz jazolanmaydi)
function ownerAct(id, act) {
    const bs = L('book', []), b = bs.find(x => x.id === id); if (!b) return;
    if (act === 'ok') b.ok = true; else if (act === 'no') b.status = 'rejected';
    else { // 'came' yoki 'noshow'
        b.res = act;
        if (act === 'noshow') { const us = L('users', []), c = us.find(x => x.phone === b.user); if (c) { c.noshow = (c.noshow || 0) + 1; if (c.noshow >= 3) c.blocked = true; S('users', us) } }
    }
    S('book', bs); render()
}

let pos2 = null;
function gps() {
    const g = $('#gp'); if (!navigator.geolocation) { g.textContent = 'Brauzer joylashuvni qo\'llamaydi'; return }
    g.textContent = 'Aniqlanmoqda...';
    navigator.geolocation.getCurrentPosition(
        p => { pos2 = [p.coords.latitude, p.coords.longitude]; g.textContent = pos2.map(x => x.toFixed(4)).join(', ') },
        e => { g.textContent = e.code === 1 ? 'Ruxsat berilmadi. Brauzer sozlamasidan joylashuvni yoqing' : 'Aniqlab bo\'lmadi, qayta urinib ko\'ring' },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 })
}

// Rasmni 600px gacha kichraytirib saqlaymiz (localStorage 5 MB limiti uchun).
// createObjectURL katta rasmni base64 ga aylantirmaydi, shuning uchun telefonda qotmaydi
function shrink(file, cb) {
    const url = URL.createObjectURL(file), i = new Image(); i.decoding = 'async';
    i.onload = () => {
        const k = Math.min(1, 600 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
        c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(url); cb(c.toDataURL('image/jpeg', .7))
    };
    i.onerror = () => { URL.revokeObjectURL(url); cb(null) };
    i.src = url
}

function saveShop() {
    const u = me(), sh = L('shops', []), m = sh.find(s => s.owner === u.phone), f = $('#si').files[0], go = img => {
        const o = m || { id: Date.now(), owner: u.phone, e: '💈', services: [], reviews: [], followers: [], lat: 41.0, lng: 71.67 };
        Object.assign(o, { name: $('#sn').value.trim(), addr: $('#sa').value.trim(), phone: $('#sp').value.trim(), hours: $('#sh').value.trim(), brk: $('#sb').value.trim(), off: [...document.querySelectorAll('.off:checked')].map(x => +x.value) }); if (pos2) { o.lat = pos2[0]; o.lng = pos2[1] } if (img) o.img = img;
        if (!o.name) { $('#sm').className = 'msg'; $('#sm').textContent = 'Nomini kiriting'; return }
        S('shops', m ? sh.map(s => s.id === o.id ? o : s) : [...sh, o]); render()
    };
    if (f) { $('#sm').className = 'msg ok'; $('#sm').textContent = 'Rasm tayyorlanmoqda...'; shrink(f, go) } else go()
}

function mut(fn) { const u = me(), sh = L('shops', []); const m = sh.find(s => s.owner === u.phone); fn(m); S('shops', sh); render() }
const addSv = () => mut(m => { if ($('#xn').value.trim()) m.services.push({ n: $('#xn').value.trim(), p: +$('#xp').value || 0, d: Math.max(15, +$('#xd').value || 30) }) }), delSv = i => mut(m => m.services.splice(i, 1));
function blk(p) { const us = L('users', []); const x = us.find(u => u.phone === p); x.blocked = !x.blocked; S('users', us); render() }
function delShop(id) { if (!confirm('Barbershop o\'chirilsinmi?')) return; S('shops', L('shops', []).filter(s => s.id !== id)); render() }

window.addEventListener('hashchange', () => { try { document.querySelector(location.hash)?.scrollIntoView() } catch (e) { } });

// Ishga tushirish eng oxirida: yuqoridagi hamma o'zgaruvchi va funksiyalar tayyor bo'lgandan keyin
if (!u0) { A.innerHTML = '<div class="box">Avval tizimga kiring. <button onclick="openAuth()">Kirish</button></div>' } else render();