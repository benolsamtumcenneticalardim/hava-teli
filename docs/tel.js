// Havadaki teller: el noktalarindan tel kurma, tutma, calma. Ekrana ve sese bagli degil.
// Birim: yatay goruntude yukseklik = 1. Dik goruntude birim, genislik de 1.1 olacak sekilde kuculur.
export const DIZILER = { 'Do majör': [0, 2, 4, 5, 7, 9, 11], 'Beş ses': [0, 2, 4, 7, 9], 'Bütün notalar': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] };
const ADLAR = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
export const EN_KISA = 0.1, EN_COK = 12;
export const notaAdi = m => ADLAR[((m % 12) + 12) % 12];
export const frekans = m => 440 * 2 ** ((m - 69) / 12);
export const uz = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/** Gercek teldeki gibi: boy yariya inince ses bir oktav incelir. */
export const hamNota = L => 69 + 12 * Math.log2(121 / Math.max(L, EN_KISA) / 440);
export function notaya(L, dizi, eski) {
  const h = hamNota(L); let en = null, f = 99;
  for (let m = Math.floor(h) - 3; m <= h + 3; m++) if (dizi.includes(((m % 12) + 12) % 12) && Math.abs(m - h) < f) { f = Math.abs(m - h); en = m; }
  return eski != null && dizi.includes(((eski % 12) + 12) % 12) && Math.abs(eski - h) < f + 0.35 ? eski : en; // sinirda titremesin
}
/** p->q hareketi a-b telini kesiyor mu? Kesiyorsa teldeki yeri (0..1), yoksa -1. */
export function kesis(p, q, a, b) {
  const rx = q.x - p.x, ry = q.y - p.y, sx = b.x - a.x, sy = b.y - a.y, d = rx * sy - ry * sx; if (Math.abs(d) < 1e-9) return -1;
  const t = ((a.x - p.x) * sy - (a.y - p.y) * sx) / d, u = ((a.x - p.x) * ry - (a.y - p.y) * rx) / d;
  return t > 0 && t <= 1 && u >= 0 && u <= 1 ? u : -1;
}
function teleUzak(p, a, b) { const L = uz(a, b) || 1e-6, u = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / L / L)); return uz(p, { x: a.x + u * (b.x - a.x), y: a.y + u * (b.y - a.y) }); }

export class Sahne {
  teller = []; eller = []; dizi = DIZILER['Do majör']; no = 0;

  guncelle(gelen, t) {
    const olay = []; this.#esle(gelen, t, olay);
    for (const e of this.eller) if (e.t === t) this.#cimdik(e, t, olay);
    // iki el de bosta cimdikliyorsa aralarinda tel dogar
    const bos = this.eller.filter(e => e.cimdik && !e.tut && t - e.cimdikT >= 100);
    if (bos.length === 2 && this.teller.length < EN_COK) {
      const s = { no: ++this.no, a: { ...bos[0].uc }, b: { ...bos[1].uc }, nota: null, calT: -1e9, guc: 0, yer: 0.5 };
      this.teller.push(s); bos[0].tut = { s, uc: 'a' }; bos[1].tut = { s, uc: 'b' }; olay.push({ tip: 'kur', s });
    }
    for (const e of this.eller) if (e.tut && e.cimdik && e.t === t) this.#tasi(e);
    for (const s of this.teller) {
      const n = notaya(uz(s.a, s.b), this.dizi, s.nota);
      if (n !== s.nota) { s.nota = n; if (this.tutulan(s)) olay.push({ tip: 'nota', s }); }
    }
    for (const e of this.eller) if (e.t === t) this.#cal(e, t, olay);
    return olay;
  }
  /** Telefon dondugunde teller ekrandaki yerini korur. */
  olcekle(kx, ky) { for (const s of this.teller) for (const p of [s.a, s.b]) { p.x *= kx; p.y *= ky; } this.eller = []; }
  tutulan(s) { return this.eller.some(e => e.tut && e.tut.s === s); }
  temizle() { this.teller = []; for (const e of this.eller) e.tut = null; }

  #esle(gelen, t, olay) {
    const kalan = [...gelen], ort = h => h[9];
    const cift = []; for (const e of this.eller) for (const g of kalan) cift.push([uz(ort(e.n), ort(g)), e, g]);
    cift.sort((a, b) => a[0] - b[0]); const alinan = new Set();
    for (const [d, e, g] of cift) if (d < 0.6 && !alinan.has(e) && !alinan.has(g)) { alinan.add(e); alinan.add(g); e.onceki = e.n; e.oncekiT = e.t; e.n = g; e.t = t; }
    for (const g of kalan) if (!alinan.has(g)) this.eller.push({ n: g, t, onceki: null, oncekiT: 0, cimdik: false, cimdikT: 0, gecmis: [], tut: null, muaf: 0 });
    this.eller = this.eller.filter(e => { if (t - e.t < 300) return true; if (e.tut) this.#birak(e, t, olay, e.uc); return false; });
  }
  #cimdik(e, t, olay) {
    const n = e.n, boy = Math.max(uz(n[0], n[9]), uz(n[5], n[17]) * 1.5, 0.03), ara = uz(n[4], n[8]) / boy;
    e.uc = { x: (n[4].x + n[8].x) / 2, y: (n[4].y + n[8].y) / 2 };
    if (!e.cimdik && ara < 0.25) {
      e.cimdik = true; e.cimdikT = t; e.gecmis = []; let en = 0.1;
      const tutulu = (s, u) => this.eller.some(x => x.tut && x.tut.s === s && (x.tut.uc === u || x.tut.uc === 'orta'));
      for (const s of this.teller) for (const u of ['a', 'b']) { const d = uz(e.uc, s[u]); if (d < en && !tutulu(s, u)) { en = d; e.tut = { s, uc: u }; } }
      if (!e.tut) for (const s of this.teller) { const d = teleUzak(e.uc, s.a, s.b); if (d < Math.min(en, 0.045) && !this.tutulan(s)) { en = d; e.tut = { s, uc: 'orta', son: { ...e.uc } }; } }
    } else if (e.cimdik && ara > 0.42) {
      e.cimdik = false; e.muaf = t + 350; // parmaklar acilirken kendi telini calmasin
      if (e.tut) { const g = e.gecmis.filter(p => t - p.t >= 80).pop() || e.gecmis[0]; this.#birak(e, t, olay, g); } // acilmadan hemen onceki yer
    }
    if (e.cimdik) { e.gecmis.push({ ...e.uc, t }); if (e.gecmis.length > 30) e.gecmis.shift(); }
  }
  #tasi(e) {
    const { s, uc, son } = e.tut;
    if (uc !== 'orta') { s[uc] = { x: e.uc.x, y: e.uc.y }; return; }
    const dx = e.uc.x - son.x, dy = e.uc.y - son.y; e.tut.son = { ...e.uc };
    s.a = { x: s.a.x + dx, y: s.a.y + dy }; s.b = { x: s.b.x + dx, y: s.b.y + dy };
  }
  #birak(e, t, olay, yer) {
    const { s, uc } = e.tut; if (yer && uc !== 'orta') s[uc] = { x: yer.x, y: yer.y }; e.tut = null;
    if (!this.tutulan(s) && uz(s.a, s.b) < EN_KISA) { this.teller = this.teller.filter(x => x !== s); olay.push({ tip: 'kop', s }); }
    else olay.push({ tip: 'birak', s });
  }
  #cal(e, t, olay) {
    if (e.cimdik || t < e.muaf || !e.onceki || e.tut) return;
    const dt = (t - e.oncekiT) / 1000; if (dt <= 0 || dt > 0.3) return;
    for (const i of [8, 12, 16, 20]) {
      const p = e.onceki[i], q = e.n[i], hiz = uz(p, q) / dt; if (hiz < 0.35) continue; // duran parmagin titremesi calmasin
      for (const s of this.teller) {
        if (t - s.calT < 110) continue; const yer = kesis(p, q, s.a, s.b); if (yer < 0) continue;
        s.calT = t; s.yer = yer; s.guc = Math.min(1, 0.25 + hiz / 4); olay.push({ tip: 'cal', s, guc: s.guc, yer });
      }
    }
  }
}
