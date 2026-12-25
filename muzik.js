// Müzik düğmesi ve müziği izleyen ışık. Eğriler isik.js'te, şarkıdan önceden ölçüldü.
const parca = document.querySelector('audio'), dugme = document.querySelector('#muzik');
const banner = document.querySelector('header'), resim = banner.firstElementChild;
const tuval = document.querySelector('canvas'), c = tuval.getContext('2d');
const az = matchMedia('(prefers-reduced-motion: reduce)');
let acik = 0, guc = 0, bas = 0, once = 0, son = 0, kare = 0, isik = [], dalga = [];
const toz = Array.from({ length: 50 }, () => ({ x: Math.random(), y: Math.random(), r: .4 + Math.random() * .8, h: .3 + Math.random() }));

dugme.onclick = () => {
  if (parca.paused) parca.play().catch(() => { dugme.textContent = 'Müzik açılamadı, yeniden dene'; });
  else parca.pause();
};
for (const olay of ['play', 'pause']) parca.addEventListener(olay, () => {
  once = parca.currentTime;
  dugme.textContent = parca.paused ? 'Müziği çal' : 'Müziği durdur';
  dugme.setAttribute('aria-pressed', !parca.paused);
  if (!kare && !az.matches) { son = performance.now(); kare = requestAnimationFrame(ciz); }
});

// Eğrinin t anındaki değeri, iki örnek arasında yumuşatılmış
const oku = (egri, t) => {
  const k = t * 20, i = Math.floor(k), d = j => parseInt(egri[Math.min(egri.length - 1, j)], 36) / 35;
  return d(i) + (d(i + 1) - d(i)) * (k - i);
};
const lamba = document.createElement('canvas'); lamba.width = lamba.height = 256; // tek ışık resmi, her yerde aynısı basılır
{
  const l = lamba.getContext('2d'), d = l.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [k, g] of [[0, 1], [.18, .36], [.5, .09], [1, 0]]) d.addColorStop(k, `rgba(255,255,255,${g})`);
  l.fillStyle = d; l.fillRect(0, 0, 256, 256);
}
const parla = (x, y, r, g) => { c.globalAlpha = Math.min(1, g) * acik; c.drawImage(lamba, x - r, y - r, 2 * r, 2 * r); c.globalAlpha = acik; };

function ciz(z) {
  const dt = Math.min(.05, (z - son) / 1000), t = parca.currentTime, cal = !parca.paused; son = z;
  acik += ((cal ? 1 : 0) - acik) * Math.min(1, dt * 3);
  guc += ((cal ? oku(GUC, t) : 0) - guc) * Math.min(1, dt * 14);
  bas += ((cal ? oku(BAS, t) : 0) - bas) * Math.min(1, dt * 16);
  if (cal && t > once && t - once < 1) {
    for (const [a, n, g] of NOTA) if (a > once && a <= t) isik.push({ n, g, y: 0 });
    for (const a of PATLAMA) if (a > once && a <= t) dalga.push({ y: 0 });
  }
  once = t;

  // Banner sessizde kararır, müzik büyüdükçe aydınlanır ve hafifçe yaklaşır
  resim.style.opacity = 1 - acik * .78 * (1 - Math.min(1, guc * 1.18) ** 1.7);
  resim.style.transform = `scale(${1 + acik * (.012 + .045 * guc)})`;

  const W = banner.clientWidth, H = banner.clientHeight;
  if (tuval.width !== W || tuval.height !== H) { tuval.width = W; tuval.height = H; }
  c.clearRect(0, 0, W, H); c.globalAlpha = acik;
  const o = Math.max(W / 1920, H / 760);
  const ufuk = x => H / 2 + (172 + 138 * ((x - W / 2) / o / 960) ** 2) * o;

  // Ufkun arkasındaki ışık davulla nefes alır
  c.save(); c.translate(W / 2, ufuk(W / 2)); c.scale(1, .42);
  parla(0, 0, Math.max(W * .5, H) * (.7 + .5 * bas), .12 * guc + .95 * (bas * guc) ** 1.5); c.restore();

  // Ezginin notaları ufukta yanar
  isik = isik.filter(i => (i.y += dt) < 1.6);
  for (const i of isik) {
    const x = W / 2 + (i.n - 82) / 26 * Math.min(W, H * 2.4) * .8;
    parla(x, ufuk(x), H * (.16 + .16 * i.g), i.g * Math.min(1, i.y * 14) * (1 - i.y / 1.6) ** 2);
  }

  // Büyük vuruşlarda ufuktan bir ışık dalgası yükselir
  dalga = dalga.filter(d => (d.y += dt) < 2.6);
  for (const d of dalga) {
    const q = d.y / 2.6, yuk = (1 - (1 - q) ** 2) * H * .95;
    for (const [en, g] of [70, 58, 47, 37, 28, 20, 13, 7, 3].map(en => [en, .035])) {
      c.beginPath(); for (let x = -20; x <= W + 20; x += 20) c.lineTo(x, ufuk(x) - yuk);
      c.lineWidth = en * (1 + 2 * q); c.strokeStyle = `rgba(255,255,255,${g * (1 - q) ** 1.6})`; c.stroke();
    }
  }

  // Toz: müzik hızlandıkça yükselir
  for (const k of toz) {
    k.y -= dt * k.h * (.012 + .10 * guc); if (k.y < 0) { k.y = 1; k.x = Math.random(); }
    const x = k.x * W, y = ufuk(x) - (1 - k.y) * H * .8;
    c.fillStyle = `rgba(255,255,255,${(.10 + .6 * guc) * Math.sin(Math.PI * k.y)})`;
    c.beginPath(); c.arc(x, y, k.r * (1 + .6 * bas), 0, 7); c.fill();
  }

  if (cal || acik > .01) kare = requestAnimationFrame(ciz);
  else { kare = 0; isik = []; dalga = []; c.clearRect(0, 0, W, H); resim.style.opacity = ''; resim.style.transform = ''; }
}

// Banner'da sağ tık ve basılı tutma menüsü açılmaz, bağlantılarda açılır.
banner.addEventListener('contextmenu', e => e.preventDefault());
