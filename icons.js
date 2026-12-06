// Minimalist ikonkalar + iPhone (SF) shrifti + KATTA HARFLAR. Emojilarni o'zi chiziqli ikonkaga almashtiradi.
// Ulash: index.html va page2.html <head> ichida, style.css dan keyin:  <script src="./icons.js"></script>
(function () {
  const P = {
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9L3.5 9.7l5.9-.8z"/>',
    dot: '<circle cx="12" cy="12" r="5" fill="currentColor"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
    home: '<path d="M3.5 11L12 4l8.5 7"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
    shop: '<path d="M4 9.5l1.4-5h13.2l1.4 5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5.5 12.5V20h13v-7.5"/><path d="M10 20v-4.5h4V20"/>',
    user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>',
    shield: '<path d="M12 3.5l7 2.5v5.5c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6z"/>',
    key: '<circle cx="8" cy="15" r="3.5"/><path d="M10.5 12.5L19 4M16 7l2.5 2.5M13.5 9.5l2 2"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
    pole: '<rect x="9" y="3.5" width="6" height="2.5" rx="1"/><rect x="9" y="18" width="6" height="2.5" rx="1"/><rect x="8" y="6" width="8" height="12"/><path d="M8 9.5l8-2.5M8 14l8-2.5M8 18l8-2.5"/>',
    scissors: '<circle cx="6" cy="6.5" r="2.5"/><circle cx="6" cy="17.5" r="2.5"/><path d="M8 8l11 9.5M8 16l11-9.5"/>',
    chat: '<path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-8L7 20v-3.5H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5z"/>',
    phone: '<path d="M5 4.5h4l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v4a1.5 1.5 0 0 1-1.5 1.5A15.5 15.5 0 0 1 3.5 6 1.5 1.5 0 0 1 5 4.5z"/>',
    map: '<path d="M9 5L3.5 7v12L9 17l6 2 5.5-2V5L15 7z"/><path d="M9 5v12M15 7v12"/>',
    check: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.3l2.4 2.4 4.6-4.9"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    alert: '<path d="M12 4.5l9 15.5H3z"/><path d="M12 10v4M12 17.2v.1"/>',
    out: '<path d="M10 4.5H5.5v15H10"/><path d="M14 8l4 4-4 4M18 12H9"/>',
    cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    list: '<rect x="5.5" y="5" width="13" height="15.5" rx="2"/><path d="M9 5V4h6v1M9 10h6M9 14h6"/>',
    bars: '<path d="M5 20V10M12 20V4M19 20v-7"/>'
  };
  const M = { '📍': 'pin', '⭐': 'star', '🟢': 'dot', '❤': 'heartf', '🤍': 'heart', '🏠': 'home', '🏪': 'shop', '👤': 'user', '🧔': 'user', '🛠': 'shield', '🔑': 'key', '🌙': 'moon', '☀': 'sun', '💈': 'pole', '✂': 'scissors', '💬': 'chat', '📞': 'phone', '🗺': 'map', '✅': 'check', '⏳': 'clock', '⚠': 'alert', '🚪': 'out', '📅': 'cal', '📋': 'list', '📊': 'bars' };
  const SRC = '(' + Object.keys(M).join('|') + ')\\uFE0F?', RE = new RegExp(SRC, 'g'), TEST = new RegExp(SRC);
  const svg = n => `<svg class="ico i-${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n === 'heartf' ? 'heart' : n]}</svg>`;
  const conv = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(RE, (m, k) => svg(M[k]));
  if (typeof document === 'undefined') { module.exports = { conv, TEST }; return }

  const SKIP = /^(SCRIPT|STYLE|TEXTAREA|TITLE|OPTION)$/;
  function node(n) {
    if (!n.parentNode || SKIP.test(n.parentNode.nodeName) || !TEST.test(n.nodeValue)) return;
    const t = document.createElement('template'); t.innerHTML = conv(n.nodeValue); n.replaceWith(t.content)
  }
  function fix(root) {
    if (root.nodeType === 3) return node(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), a = []; let x; while ((x = w.nextNode())) a.push(x); a.forEach(node);
    (root.querySelectorAll ? root.querySelectorAll('[placeholder]') : []).forEach(e => { e.placeholder = e.placeholder.replace(RE, '').trim() })
  }
  new MutationObserver(ms => ms.forEach(m => {
    if (m.type === 'characterData') node(m.target); else m.addedNodes.forEach(n => (n.nodeType === 3 || n.nodeType === 1) && fix(n))
  })).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  document.addEventListener('DOMContentLoaded', () => fix(document.body));

  // Shrift va katta harflar (selektorlar "html ..." bilan boshlanadi, shuning uchun style.css dan keyin/oldin turishidan qat'iy nazar ishlaydi)
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&display=swap'; document.head.appendChild(l);
  const s = document.createElement('style'); s.textContent = `
html body,html button,html input,html select,html textarea{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","Inter",system-ui,"Segoe UI",Roboto,sans-serif;text-transform:uppercase;letter-spacing:.03em}
html body{font-weight:500;-webkit-font-smoothing:antialiased}
html button,html .btn{font-weight:600}
html h3,html h4,html b,html strong{font-weight:700}
html ::placeholder{text-transform:uppercase}
html input[type=password],html input[type=date]{text-transform:none;letter-spacing:normal}
html nav .logo{font-family:inherit;font-weight:800;letter-spacing:.08em}
html .tabbar a{font-size:10px;letter-spacing:.05em}
html button.chip,html .slot,html .acts .btn{letter-spacing:.04em}
.ico{width:1em;height:1em;display:inline-block;vertical-align:-.14em;stroke-width:1.8px;margin-right:.4em;flex:none}
.ico *{vector-effect:non-scaling-stroke}
.tabbar i .ico,.fav .ico,.img .ico,nav .help .ico{margin:0}
html .tabbar a i{display:flex}
html .card .img{color:var(--acc)}
html .card .img .ico{width:.95em;height:.95em;stroke-width:1.3px}
.i-dot{color:var(--ok);width:.7em;height:.7em;vertical-align:0}
.i-heartf{color:var(--red);fill:currentColor}
.i-heart{color:var(--gr)}
.i-star{color:var(--amber)}
html nav .help{gap:6px}
html nav input{padding-left:42px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238a8f89' stroke-width='2' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='6.5'/%3E%3Cpath d='M20 20l-4.2-4.2'/%3E%3C/svg%3E")!important;background-repeat:no-repeat!important;background-position:15px 50%!important;background-size:18px!important}`;
  document.head.appendChild(s);
})();