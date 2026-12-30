import { FilesetResolver, HandLandmarker } from './el/vision_bundle.mjs';
import { Sahne, DIZILER, notaAdi, frekans, uz, EN_KISA, EN_COK } from './tel.js';
import { Ses } from './ses.js';
const $ = i => document.getElementById(i), v = $('v'), c = $('c'), g = c.getContext('2d'), sahne = new Sahne(); let ses, tani, sonKare = -1, elT = 0, A = 4 / 3, B = 1, calindi = 0;
const RENK = ['#e8b04a', '#ef8354', '#e5606e', '#c77dba', '#8d8ae0', '#5fa8e6', '#4fc1c0', '#6cc58b', '#a5c85a', '#d9cc55', '#eaa07a', '#c9b8f0'];
for (const d in DIZILER) $('dizi').add(new Option(d)); $('dizi').onchange = e => { sahne.dizi = DIZILER[e.target.value]; e.target.blur(); }; $('sil').onclick = e => { sahne.temizle(); e.target.blur(); };

async function yukle() {
  const d = await FilesetResolver.forVisionTasks('./el'); const a = delegate => HandLandmarker.createFromOptions(d, { baseOptions: { modelAssetPath: './el/hand.task', delegate }, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: 0.5, minTrackingConfidence: 0.4, minHandPresenceConfidence: 0.4 });
  try { return await a('GPU'); } catch (e) { console.warn('GPU yok', e); return a('CPU'); }
}
// A x B: goruntunun birim cinsinden eni ve boyu
function olcu() {
  const o = v.videoWidth / v.videoHeight; if (!o) return; const b = Math.max(1, 1.1 / o), a = o * b;
  if (Math.abs(a - A) + Math.abs(b - B) > 1e-6) { sahne.olcekle(a / A, b / B); A = a; B = b; onc = []; }
}
let uyanik; const acikTut = async () => { try { uyanik = await navigator.wakeLock?.request('screen'); } catch { } };
document.addEventListener('visibilitychange', () => { if (document.hidden || !ses) return; ses.c.resume(); if (v.srcObject) { v.play().catch(() => { }); acikTut(); } });
$('basla').onclick = async () => {
  if (matchMedia('(pointer:coarse)').matches) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => { });
  const b = $('basla'); b.disabled = true; b.textContent = 'Hazırlanıyor, ilk açılış biraz sürer…'; $('hata').textContent = '';
  try {
    if (!navigator.mediaDevices) throw new Error('bu tarayıcı kamerayı açamıyor. Sayfayı Chrome ya da Safari ile aç.');
    ses ??= new Ses(); await ses.c.resume();
    const [akis, m] = await Promise.all([navigator.mediaDevices.getUserMedia({ audio: false, video: { width: { ideal: 640 }, height: { ideal: matchMedia('(pointer:coarse)').matches ? 360 : 480 }, frameRate: { ideal: 60 }, facingMode: 'user' } }), tani ?? yukle()]);
    tani = m; v.srcObject = akis; await v.play(); olcu(); acikTut(); elT = performance.now(); $('giris').hidden = true; $('alt').hidden = false; requestAnimationFrame(kare);
  } catch (e) {
    console.error(e); b.disabled = false; b.textContent = 'Yeniden dene';
    $('hata').textContent = e.name === 'NotAllowedError' ? 'Kamera izni kapalı. Adres çubuğundaki kamera simgesinden izin ver, sonra yeniden dene.' : e.name === 'NotFoundError' ? 'Kamera bulunamadı.' : e.name === 'NotReadableError' ? 'Kamerayı başka bir program kullanıyor. Onu kapatıp yeniden dene.' : 'Açılamadı: ' + e.message;
  }
};
// El noktalari yavasken yumusatilir, hizliyken gecikmesin diye oldugu gibi birakilir
let onc = []; function yumusat(eller) {
  onc = eller.map(h => { let en = null, m = 0.25; for (const o of onc) { const d = uz(o[9], h[9]); if (d < m) { m = d; en = o; } } return en ? h.map((p, i) => { const k = Math.min(1, 0.35 + uz(p, en[i]) * 22); return { x: en[i].x + k * (p.x - en[i].x), y: en[i].y + k * (p.y - en[i].y) }; }) : h; }); return onc;
}
function kare(t) {
  requestAnimationFrame(kare);
  if (v.currentTime !== sonKare && v.readyState >= 2) {
    sonKare = v.currentTime; olcu(); const r = tani.detectForVideo(v, t), eller = yumusat(r.landmarks.map(h => h.map(p => ({ x: (1 - p.x) * A, y: p.y * B })))); if (eller.length) elT = t;
    window.__el = eller.length;
    for (const o of sahne.guncelle(eller, t)) {
      const f = frekans(o.s.nota ?? 60), pan = Math.max(-.7, Math.min(.7, (o.s.a.x + o.s.b.x) / A - 1));
      if (o.tip === 'cal') { ses.cal(o.s.no, f, o.guc, o.yer, pan); calindi++; } else if (o.tip === 'nota') { if (ses.calan.has(o.s.no)) ses.bük(o.s.no, f); else ses.cal('on' + o.s.no, f, 0.16, 0.5, pan, 0.7); } else if (o.tip === 'birak') { const s = o.s; for (const [i, [u, q]] of [[.5, .67], [.25, .67], [.5, 1]].entries()) setTimeout(() => ses.hazirla(frekans(s.nota), q, u), 60 + i * 60); }
    }
  }
  ciz(t);
}
const KEMIK = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 10, 11, 12], [9, 13, 14, 15, 16], [13, 17, 18, 19, 20], [0, 17]];
function ciz(t) {
  const d = Math.min(devicePixelRatio, 1.5), W = innerWidth, H = innerHeight; if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
  g.setTransform(d, 0, 0, d, 0, 0); const b = Math.max(W / A, H / B), ox = (W - b * A) / 2, oy = (H - b * B) / 2, X = p => ox + p.x * b, Y = p => oy + p.y * b;
  g.save(); g.translate(W, 0); g.scale(-1, 1); g.drawImage(v, ox, oy, b * A, b * B); g.restore(); g.fillStyle = 'rgba(11,13,14,.55)'; g.fillRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round';
  for (const e of sahne.eller) {
    g.strokeStyle = 'rgba(239,233,220,.28)'; g.lineWidth = 2; for (const k of KEMIK) { g.beginPath(); k.forEach((i, j) => g[j ? 'lineTo' : 'moveTo'](X(e.n[i]), Y(e.n[i]))); g.stroke(); }
    if (e.cimdik && e.uc) { g.fillStyle = '#efe9dc'; g.beginPath(); g.arc(X(e.uc), Y(e.uc), 9, 0, 7); g.fill(); } else { g.fillStyle = 'rgba(239,233,220,.85)'; for (const i of [8, 12, 16, 20]) { g.beginPath(); g.arc(X(e.n[i]), Y(e.n[i]), 5, 0, 7); g.fill(); } }
  }
  for (const s of sahne.teller) {
    const x1 = X(s.a), y1 = Y(s.a), x2 = X(s.b), y2 = Y(s.b), L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L, gt = (t - s.calT) / 1000, G = gt < 4 ? s.guc * Math.min(34, L * .09) * Math.exp(-gt * 1.8) : 0, tut = sahne.tutulan(s), kisa = tut && uz(s.a, s.b) < EN_KISA;
    g.strokeStyle = kisa ? '#7a7f80' : RENK[((s.nota % 12) + 12) % 12]; g.lineWidth = Math.max(2, Math.min(7, uz(s.a, s.b) * 7)); g.beginPath(); g.moveTo(x1, y1);
    if (G > .3) for (let i = 1; i < 48; i++) { const u = i / 48; let y = 0; for (let m = 1; m < 6; m++) y += Math.sin(m * Math.PI * s.yer) / m * Math.sin(m * Math.PI * u) * Math.cos(gt * m * 75) * Math.exp(-gt * m * .6); g.lineTo(x1 + (x2 - x1) * u + nx * y * G, y1 + (y2 - y1) * u + ny * y * G); }
    g.lineTo(x2, y2); g.stroke(); g.fillStyle = g.strokeStyle; for (const [x, y] of [[x1, y1], [x2, y2]]) { g.beginPath(); g.arc(x, y, tut ? 8 : 6, 0, 7); g.fill(); }
    if (s.nota == null) continue; const yk = ny > 0 ? -1 : 1, mx = (x1 + x2) / 2 + nx * yk * 30, my = (y1 + y2) / 2 + ny * yk * 30, yazi = kisa ? 'bırakırsan silinir' : notaAdi(s.nota);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${tut && !kisa ? 44 : 24}px Bahnschrift,"Segoe UI",sans-serif`; g.lineWidth = 5; g.strokeStyle = 'rgba(11,13,14,.8)'; g.strokeText(yazi, mx, my); g.fillStyle = '#efe9dc'; g.fillText(yazi, mx, my);
    if (tut && !kisa) { g.font = '16px Bahnschrift,"Segoe UI",sans-serif'; const z = Math.round(frekans(s.nota)) + ' Hz'; g.strokeText(z, mx, my + 34); g.fillText(z, mx, my + 34); }
  }
  const cim = sahne.eller.filter(e => e.cimdik).length, n = sahne.teller.length;
  const y = t - elT > 2500 ? 'Ellerini göremiyorum. Biraz geri çekil, ışık önünden gelsin.' : sahne.eller.some(e => e.tut) ? 'Uzat: kalın ses. Kısalt: ince ses. Parmaklarını açınca tel orada kalır.' : !n ? (cim === 1 ? 'Şimdi öbür elinle de aynısını yap.' : 'İki elinde de başparmağınla işaret parmağını birleştir, ellerini ayır.') : n >= EN_COK ? 'En fazla 12 tel olur. Birini silmek için uçlarını birleştir.' : calindi < 6 ? 'Açık elinle telin içinden hızlıca geç, çalsın.' : calindi < 16 ? 'Yeni tel ger ya da bir telin ucundan tutup notasını değiştir.' : '';
  if ($('ipucu').textContent !== y) $('ipucu').textContent = y;
}
window.__sahne = sahne;
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
