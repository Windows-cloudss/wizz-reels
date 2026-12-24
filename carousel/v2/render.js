// node carousel/v2/render.js -> carousel/v2/1.png, 2.png (1080x1350)
// Probni stil; pozadina i podaci su privremeni.
const path = require('path');
const fs = require('fs');
const {chromium} = require('playwright');

let s = 5;
const R = () => (s = (s * 16807) % 2147483647) / 2147483647;

// Ukrasni grafikon, nije prikaz stvarnog trejda.
function chart(w, h, n, up, dn) {
  let y = h * 0.35, o = '';
  const cw = w / n;
  for (let i = 0; i < n; i++) {
    const d = (R() - 0.5) * h * 0.22 + (h * 0.5 - y) * 0.12, a = y, b = y + d;
    y = b;
    const c = b < a ? up : dn;
    o += `<path d="M${(i + 0.5) * cw} ${Math.min(a, b) - R() * h * 0.06}V${Math.max(a, b) + R() * h * 0.06}" stroke="${c}" stroke-width="${cw * 0.12}"/>`;
    o += `<rect x="${(i + 0.2) * cw}" y="${Math.min(a, b)}" width="${cw * 0.6}" height="${Math.abs(d) + 2}" fill="${c}"/>`;
  }
  return o;
}

const lights = ['#ffb24a', '#ffd9a0', '#ff8a3a', '#fff0d0', '#7fa8d8'];
const bokeh = Array.from({length: 85}, () => {
  const x = R() * 1080, y = 560 + R() * 370, r = 5 + R() * 20, c = lights[Math.floor(R() * 5)];
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${0.12 + R() * 0.4}"/>`;
}).join('');

const monitor = (x, y, w, h, sk) => `<g transform="translate(${x} ${y}) skewY(${sk})">
<rect x="-12" y="-12" width="${w + 24}" height="${h + 24}" rx="8" fill="#050506"/>
<rect width="${w}" height="${h}" fill="#0c1424"/>${chart(w, h, 26, '#d9b25a', '#6d7a90')}
<rect x="${w / 2 - 25}" y="${h + 12}" width="50" height="90" fill="#050506"/></g>`;

const bg = `<svg class="bg" viewBox="0 0 1080 1350"><defs>
<filter id="b1"><feGaussianBlur stdDeviation="3.5"/></filter>
<filter id="b2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="b3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="60"/></filter>
<filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .35 0 0 0 -.1"/></filter>
<linearGradient id="d" x2="0" y2="1"><stop stop-color="#070605"/><stop offset=".42" stop-color="#070605" stop-opacity=".88"/><stop offset=".68" stop-color="#070605" stop-opacity=".12"/><stop offset="1" stop-color="#070605" stop-opacity=".72"/></linearGradient>
<linearGradient id="t" x2="0" y2="1"><stop stop-color="#4a2f17"/><stop offset="1" stop-color="#0c0806"/></linearGradient></defs>
<rect width="1080" height="1350" fill="#0d0b0d"/>
<ellipse cx="540" cy="900" rx="620" ry="170" fill="#8a4a16" opacity=".55" filter="url(#b3)"/>
<g filter="url(#b1)">${bokeh}</g>
<rect x="342" y="480" width="20" height="520" fill="#050505" filter="url(#b2)"/>
<rect x="732" y="480" width="20" height="520" fill="#050505" filter="url(#b2)"/>
<rect y="1165" width="1080" height="190" fill="url(#t)"/>
<g filter="url(#b1)">${monitor(70, 880, 440, 230, 3)}${monitor(570, 903, 440, 230, -3)}</g>
<ellipse cx="290" cy="1215" rx="260" ry="22" fill="#d9a550" opacity=".3" filter="url(#b2)"/>
<ellipse cx="790" cy="1215" rx="260" ry="22" fill="#d9a550" opacity=".3" filter="url(#b2)"/>
<rect width="1080" height="1350" fill="url(#d)"/>
<rect width="1080" height="1350" filter="url(#n)" opacity=".16"/></svg>`;

const DISC = '<footer>Edukativni sadržaj, nije finansijski savjet. Prošli rezultati ne garantuju buduće.</footer>';

const pic = f => !fs.existsSync(path.join(__dirname, 'slike', f + '.jpg')) ? '' : `<img src="data:image/jpeg;base64,${fs.readFileSync(path.join(__dirname, 'slike', f + '.jpg')).toString('base64')}">`;
const shot = (style, ...f) => `<div class="card s" style="${style}">${f.map(pic).join('')}</div>`;

const css = `*{box-sizing:border-box;margin:0}
body{width:1080px;font-family:Inter;color:#f6f5f2}
section{position:relative;background:#060505;width:1080px;height:1350px;overflow:hidden;padding:96px 84px}
.bg{position:absolute;inset:0}
section>div{position:relative}
h1{font:800 88px/1.08 'Inter Display',Inter;letter-spacing:-3px}
h2{font:800 66px/1.14 'Inter Display',Inter;letter-spacing:-2px}
em{font-style:normal;color:#ffc130}
.p{font-weight:600;font-size:37px;line-height:1.38;letter-spacing:-.6px;margin-top:26px}
footer{position:absolute;left:84px;bottom:44px;font-size:23px;font-weight:500;color:#f1ede6;text-shadow:0 0 10px #000,0 0 4px #000}
.row{margin-top:56px;background:#050506f2;border:1px solid #2b2824;border-left:7px solid #3fae5a;border-radius:16px;padding:26px 32px;display:flex;justify-content:space-between;font-size:36px;font-weight:600}
.row small{display:block;font-size:27px;font-weight:400;color:#a7a7ad;margin-top:10px}
.row>div:last-child{text-align:right}
.row s{text-decoration:none;color:#ff6a55}
.row b{color:#5b93ff}
section>.card{position:absolute;width:440px;background:#1f1d27;border-radius:24px;overflow:hidden;box-shadow:0 30px 70px #000c;font-size:28px}
.photo{position:absolute;filter:brightness(1.05) contrast(1.08)}
.photo.ispred{filter:brightness(.8) contrast(1.15) saturate(.8)}
.photo.unutra{filter:brightness(.5) contrast(1.1)}
.photo.fade{-webkit-mask-image:linear-gradient(transparent,#000 32%)}
section>.shade{position:absolute;inset:0;background:linear-gradient(#060505 0,#060505e0 24%,#06050566 48%,#06050500 62%,#06050530 82%,#060505cc)}
.s{background:#000!important}
.s img{display:block;width:100%}
.go{display:flex;align-items:flex-start;gap:20px;margin-top:34px;font:800 50px/1.2 'Inter Display',Inter;color:#ffc130}
.btn{display:inline-block;margin-top:36px;background:#ffc130;color:#121212;font:800 42px Inter;padding:22px 44px;border-radius:60px}
.card .cap{padding:20px 24px 24px;background:#1f1d27;font-size:27px;font-weight:500}
.p,.note{text-wrap:balance}
.note{font-weight:500;font-size:32px;line-height:1.4;color:#e4dfd5}
.a{left:66px;top:455px;transform:rotate(-3.5deg)}
.b{right:66px;top:535px;transform:rotate(3deg)}
.q{margin:18px;padding:10px 16px;border-left:5px solid #ffc130;background:#ffc1301c;border-radius:8px}
.q b{display:block;color:#ffc130;font-size:25px}
.q span{font-size:25px}
.ch{position:relative;background:#11131c;height:210px}
.ch svg{width:100%;height:100%;opacity:.45}
.ch i{position:absolute;inset:0;display:grid;place-items:center;font:700 28px Inter;color:#fff}
.card p{padding:18px 22px 4px;line-height:1.35}
.tm{text-align:right;padding:4px 26px 22px;color:#b8b5c4;font-size:25px}
.tm u{text-decoration:none;display:inline-block;border:5px solid #ffc130;border-radius:50%;padding:7px 18px}`;

// Pozadine po slajdu: [foto, sirina i top za 4:5, sirina i top za story]. Bez fotografije ostaje crtana pozadina.
const PHOTOS = [['noc', 1080, -240, 1080, 0], ['ispred', 1080, 320, 1316, 400], ['unutra', 1080, 0, 1440, 0], ['noc', 1080, 0, 1080, 270], ['ispred', 1080, 320, 1316, 480], ['unutra', 1080, 0, 1440, 0], ['noc', 1080, 0, 1080, 270], ['ispred', 1080, 200, 1316, 300]];
function photoBg(i, story) {
  const [n, w45, t45, wS, tS] = PHOTOS[i], f = path.join(__dirname, 'slike', `foto-${n}.jpg`);
  if (!fs.existsSync(f)) return bg;
  const w = story ? wS : w45, top = story ? tS : t45, fade = top > 0 ? 'fade' : '';
  return `<img class="photo ${n} ${fade}" style="width:${w}px;left:${(1080 - w) / 2}px;top:${top}px" src="data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}"><div class="shade"></div>`;
}

// Story 9:16: vrh i dno ostaju slobodni za Instagram interfejs.
const storyCss = `section{height:1920px;padding-top:280px;background:#0a0807}
.bg{inset:auto;left:0;top:400px;width:1080px;height:1350px;-webkit-mask-image:linear-gradient(transparent,#000 25%,#000 88%,transparent)}
section>.card{margin-top:205px;scale:1.1;transform-origin:top center}
section:has(.card~.card)>.card{margin-top:215px;scale:1}
footer{bottom:300px}`;

const html = story => `<meta charset="utf-8"><style>${css}${story ? storyCss : ''}</style>
<section>${photoBg(0, story)}<div><h1>Prodali smo zlato<br>na <em>3627.</em></h1>
<div class="p">Nije išlo pravo dole. Cijena se par puta vratila skoro do ulaza i trebalo je to izdržati. Zatvorili smo na 3600.</div>
<div class="row"><div>XAUUSD <s>sell 1.25</s><small>3627.76 → 3600, zatvoreno</small></div><div><b>+2 658.51 GBP</b><small>stanje prije zatvaranja</small></div></div></div>${DISC}</section>
<section>${photoBg(1, story)}<div><h2>Ovako to stigne<br>u <em>grupu.</em></h2><div class="note" style="margin-top:18px">Ulaz, stop loss i targeti, sve u jednoj poruci. Prije nego što klikneš, znaš gdje ulaziš i gdje izlaziš ako krene po zlu. Ovaj signal je iz partnerske grupe.</div></div>
${shot('left:60px;top:455px;width:452px;padding-top:18px;background:linear-gradient(90deg,#33263a,#3a2e2c)!important;transform:rotate(-2.5deg)', 'signal')}
${shot('right:56px;top:505px;width:425px;transform:rotate(2.5deg)', 'trejd').replace(/<\/div>$/, '<p class="cap">Ovako je izgledalo sutradan ujutro, prije nego što smo zatvorili.</p></div>')}${DISC}</section>
<section>${photoBg(2, story)}<div><h2>Član je isti trade<br>zatvorio na <em>3612.</em></h2><div class="p">Ušao je skoro na istoj cijeni kao mi, a izašao malo ranije. Nije mu bilo lako, to i sam kaže, ali je ostao u plusu.</div></div>
${shot('left:100px;top:490px;width:880px;transform:rotate(-1.5deg)', 'isti-trade')}${DISC}</section>
<section>${photoBg(3, story)}<div><h2>Isti član,<br><em>koji dan kasnije.</em></h2><div class="p">Radio je i kupovinu i prodaju. Kad je završio, napisao je „A sada pauza“ i to je to za taj dan.</div></div>
${shot('left:255px;top:425px;width:570px;transform:rotate(-1.5deg)', 'historija', 'historija-poruka')}${DISC}</section>
<section>${photoBg(4, story)}<div><h2>Ova poruka mi je<br><em>najdraža.</em></h2><div class="p">Čovjek je u plusu i zadovoljan, a odmah i ostale podsjeti da paze na rizik. Volio bih da nas je više takvih.</div></div>
${shot('left:100px;top:485px;width:880px;transform:rotate(1.5deg)', 'rizik')}${DISC}</section>
<section>${photoBg(5, story)}<div><h2>Ova dva su tad<br>još <em>bila otvorena.</em></h2><div class="note" style="margin-top:22px">Dva člana, svako sa svojim tradeom. Slikali su dok je još trajalo, pa ovo nije konačan iznos. Nekad ode po planu, a nekad i ne ode.</div></div>
${shot('left:80px;top:455px;width:415px;transform:rotate(-2.5deg)', 'otvorena2')}
${shot('right:80px;top:445px;width:390px;transform:rotate(2.5deg)', 'otvorena1', 'otvorena1-poruka')}${DISC}</section>
<section>${photoBg(6, story)}<div><h1>Zato nam grupa<br><em>toliko znači.</em></h1>
<div class="p">Trading zna biti usamljen. Sjediš pred grafikonom i nemaš koga pitati da li dobro vidiš.</div>
<div class="p">U grupi pošalješ šta radiš, vidiš kako drugi razmišljaju i neko te na vrijeme podsjeti na rizik.</div>
<div class="p">Bude i plusa i minusa, ali je lakše kad nisi sam u tome.</div></div>${DISC}</section>
<section>${photoBg(7, story)}<div><h1>Uđi i pogledaj<br><em>kako radimo.</em></h1>
<div class="p">Prvih 5 dana je besplatno i dobiješ sve što i mi u <span style="white-space:nowrap">VIP-u</span>. Ako ti se svidi, ostaneš. Ako ne, samo istekne i nikom ništa.</div>
${story ? '<div class="go">Uđi u grupu<svg width="120" height="120" viewBox="0 0 120 120" fill="none" stroke="#ffc130" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><path d="M8 22C58 14 88 42 86 104M60 80L86 106L110 78"/></svg></div>' : '<div class="btn">Link je u bio</div>'}</div>${DISC}</section>`;

(async () => {
  const b = await chromium.launch();
  for (const story of [false, true]) {
    const p = await b.newPage({viewport: {width: 1080, height: story ? 1920 : 1350}});
    await p.setContent(html(story));
    await p.evaluate(() => document.fonts.ready);
    let i = 0;
    for (const e of await p.$$('section')) await e.screenshot({path: path.join(__dirname, `${story ? 'story-' : ''}${++i}.png`)});
    await p.close();
  }
  await b.close();
})();
