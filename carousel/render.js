// node carousel/render.js  ->  carousel/out/1.png ... 7.png (1080x1350)
// Prazna polja u sadrzaj.json crtaju se kao isprekidani okviri. Slike idu u carousel/slike/.
const fs = require('fs'), path = require('path'), {chromium} = require('playwright');
const c = JSON.parse(fs.readFileSync(path.join(__dirname, 'sadrzaj.json'), 'utf8'));
const esc = s => s.replace(/[&<>"]/g, m => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[m]));
const t = (v, hint) => v ? esc(v) : `<span class="ph">${hint}</span>`;
const img = (f, hint) => f ? `<div class="shot"><img src="slike/${encodeURIComponent(f)}"></div>` : `<div class="shot empty"><b>SCREENSHOT</b><span>${hint}</span></div>`;
const face = (n, f, w, r) => `@font-face{font-family:${n};font-weight:${w};src:url(fonts/${f}) format('woff2');${r ? `unicode-range:${r}` : ''}}`;
const EXT = 'U+0100-02BA,U+1E00-1E9F,U+20A0-20C0';
const fonts = [500, 700, 900].map(w => face('Mont', `montserrat-latin-ext-${w}-normal.woff2`, w, EXT) + face('Mont', `montserrat-latin-${w}-normal.woff2`, w, 'U+0000-00FF,U+2000-206F,U+20AC,U+2122,U+2212')).join('') + [700, 900].map(w => face('Orb', `orbitron-latin-${w}-normal.woff2`, w)).join('');
// ukrasne svijeće: bez skale i brojki, nisu prikaz rezultata
let s = 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
const candles = (op, y0, amp) => { let y = y0, o = ''; for (let i = 0; i < 22; i++) { const d = (R() - 0.5) * amp, a = y, b = y + d; y = y0 + (b - y0) * 0.8; const col = b < a ? '#21c17a' : '#ef4b57', x = i * 50 + 15; o += `<path d="M${x + 11} ${Math.min(a, b) - 25 - R() * 30}V${Math.max(a, b) + 25 + R() * 30}" stroke="${col}" stroke-width="3"/><rect x="${x}" y="${Math.min(a, b)}" width="22" height="${Math.abs(d) + 6}" fill="${col}"/>`; } return `<svg class="bg" viewBox="0 0 1080 1350" style="opacity:${op}">${o}</svg>`; };
const DISC = 'Edukativni sadržaj, nije finansijski savjet.<br>Prošli rezultati ne garantuju buduće.';
const N = 7, slide = (i, body, bg = '') => `<section>${bg}<header><span class="logo">WIZZ</span><span class="n">${i}/${N}</span></header><main>${body}</main><footer><span>${DISC}</span>${i < N ? '<svg width="64" height="28" fill="none" stroke="#ffc94a" stroke-width="5"><path d="M0 14H58M46 3L59 14L46 25"/></svg>' : ''}</footer></section>`;
const html = `<meta charset="utf-8"><style>${fonts}
*{box-sizing:border-box;margin:0}body{width:1080px;font-family:Mont;color:#fff}
section{position:relative;width:1080px;height:1350px;padding:64px 72px 56px;display:flex;flex-direction:column;overflow:hidden;background:linear-gradient(#0b1220,#14132a 65%,#1c1030)}
.bg{position:absolute;inset:0}header,main,footer{position:relative}
header,footer{display:flex;justify-content:space-between;align-items:center}
.logo{font:900 38px Orb;color:#ffc94a}.n{font-weight:700;font-size:28px;color:#9fb4cc}
footer{font-weight:500;font-size:22px;color:#9fb4cc;gap:30px}
main{flex:1;min-height:0;display:flex;flex-direction:column;gap:34px;padding:44px 0 40px}
h1{font-weight:900;font-size:138px;line-height:1.02;letter-spacing:-3px}h2{font-weight:900;font-size:80px;line-height:1.06;letter-spacing:-1.5px}
em{font-style:normal;color:#ffc94a}p{font-weight:500;font-size:38px;line-height:1.4;color:#dfe7f2}
.shot{flex:1;min-height:0;min-width:0;border-radius:28px;background:#0d1320;display:flex;align-items:center;justify-content:center;overflow:hidden}
.shot img{width:100%;height:100%;object-fit:contain}
.empty{border:4px dashed #6f8aa8;flex-direction:column;gap:12px;color:#9fb4cc;font-size:30px;font-weight:500;text-align:center;padding:24px}.empty b{font-weight:900;font-size:36px;color:#fff}
.ph{color:#9fb4cc;border:3px dashed #6f8aa8;border-radius:12px;padding:2px 14px}
.stats{display:flex;justify-content:space-between;gap:30px}.stats b{display:block;font-weight:900;font-size:64px;color:#ffc94a;margin-bottom:10px}.stats span{font-size:30px;font-weight:700}
.two{flex:1;min-height:0;display:flex;gap:32px}.two>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:22px;font-size:32px;font-weight:700}
li{list-style:none;display:flex;gap:30px;align-items:center;font-size:42px;font-weight:700;line-height:1.3;padding:40px 0;border-top:2px solid #2a3550}ul{padding:0}li svg{flex:none}
.cta{align-self:center;background:#ffc94a;color:#121212;font-weight:900;font-size:56px;padding:34px 64px;border-radius:80px}
</style>` + [
slide(1, `<div style="margin-top:auto"></div><h1>REZULTATI.<br><em>MOJI.</em><br><em>I NAŠIH<br>ČLANOVA.</em></h1><p style="font-size:44px">Prevuci i pogledaj.</p>`, candles(0.3, 330, 150)),
slide(2, `<h2>PRVO <em>MOJI.</em></h2><p>Period: ${t(c.mojiPeriod, 'od – do')}</p>${img(c.mojiScreenshot, 'tvoj izvještaj s računa')}<div class="stats">${c.mojiBrojke.map(([v, l]) => `<div><b>${t(v, '00')}</b><span>${esc(l)}</span></div>`).join('')}</div>`),
slide(3, `<h2>GUBICI SU<br><em>DIO POSLA.</em></h2><p>Zato svaki trejd ima stop loss i unaprijed određen rizik.</p>${img(c.gubitakScreenshot, 'jedan tvoj gubitni trejd')}`),
slide(4, `<h2>SAD <em>ČLANOVI.</em></h2>${img(c.clan1.slika, 'poruka ili rezultat člana 1')}<p style="font-size:44px;font-weight:700;color:#fff">${c.clan1.izjava ? '„' + esc(c.clan1.izjava) + '“' : t('', 'izjava člana, doslovno')}</p><p>${t(c.clan1.ime, 'ime ili inicijali')}</p>`),
slide(5, `<h2>NIJE SAMO <em>JEDAN.</em></h2><div class="two">${[c.clan2, c.clan3].map((m, i) => `<div>${img(m.slika, `član ${i + 2}`)}<div>${t(m.ime, 'ime ili inicijali')}</div></div>`).join('')}</div>`),
slide(6, `<h2>ŠTA TE ČEKA<br>U <em>VIP GRUPI</em></h2><ul style="margin:auto 0">${c.vip.map((v, i) => `<li><svg width="48" height="48" fill="none" stroke="#21c17a" stroke-width="8"><path d="M5 25L19 39L43 9"/></svg><div>${t(v, `VIP pogodnost ${i + 1}`)}</div></li>`).join('')}</ul>`),
slide(7, `<div style="margin:auto 0;display:flex;flex-direction:column;gap:48px;text-align:center"><h1 style="font-size:124px">UĐI U<br><em>VIP GRUPU.</em></h1><p style="font-size:44px">Uči, prati analize i trejduj<br>s planom, uz ostale članove.</p><div class="cta">${esc(c.poziv)}</div></div>`, candles(0.3, 290, 130)),
].join('');
(async () => {
  const f = path.join(__dirname, '.tmp.html'); fs.writeFileSync(f, html);
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1080, height: 1350}});
  await p.goto('file://' + f); await p.evaluate(() => document.fonts.ready);
  const bad = await p.evaluate(() => [...document.querySelectorAll('main')].flatMap((m, i) => m.scrollHeight > m.clientHeight + 1 || m.scrollWidth > m.clientWidth + 1 ? [i + 1] : []).concat([...document.images].filter(i => !i.naturalWidth).map(i => i.src)));
  if (bad.length) console.error('PROVJERI (tekst ne staje / slika fali):', bad);
  fs.mkdirSync(path.join(__dirname, 'out'), {recursive: true});
  let i = 0; for (const e of await p.$$('section')) await e.screenshot({path: path.join(__dirname, 'out', `${++i}.png`)});
  await b.close(); fs.unlinkSync(f);
})();
