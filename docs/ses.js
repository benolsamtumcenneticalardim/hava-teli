// Telli calgi sesi: Karplus-Strong. Tele vurulan gurultu, telin boyu kadar gecikip her turda yumusar.
export function telSesi(f, sr, yer, guc, sure = 3) {
  const N = Math.max(4, Math.round(sr / f - 0.5)), n = Math.floor(sr * sure), y = new Float32Array(n), g = new Float32Array(N);
  let a = 0, o = 0; const yum = 0.25 + 0.6 * guc; // sert vurus daha parlak
  for (let i = 0; i < N; i++) { a += yum * (Math.random() * 2 - 1 - a); g[i] = a; }
  const k = Math.max(1, Math.round(N * Math.min(0.5, Math.max(0.06, Math.min(yer, 1 - yer))))); // calinan yerin tinisi
  for (let i = 0; i < N; i++) { y[i] = g[i] - g[(i - k + N) % N]; o += y[i] / N; } for (let i = 0; i < N; i++) y[i] -= o;
  const kay = 10 ** (-3 / (f * Math.min(6, 700 / f + 1.2)));
  for (let i = N; i < n; i++) y[i] = kay * 0.5 * (y[i - N] + (i > N ? y[i - N - 1] : 0));
  let tepe = 1e-6; for (let i = 0; i < n; i++) tepe = Math.max(tepe, Math.abs(y[i])); const son = sr * 0.1;
  for (let i = 0; i < n; i++) y[i] *= Math.min(1, i / 40, (n - i) / son) / tepe;
  return { y, oran: f * (N + 0.5) / sr }; // tam sayi gecikmenin akort hatasini calma hizi duzeltir
}
export class Ses {
  constructor() {
    const c = this.c = new AudioContext({ latencyHint: 'interactive' }), s = c.createDynamicsCompressor(); s.threshold.value = -14; s.connect(c.destination);
    this.cikis = c.createGain(); this.cikis.gain.value = 0.7; this.cikis.connect(s);
    const n = c.sampleRate * 1.8, b = c.createBuffer(2, n, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.5; }
    const o = c.createConvolver(), og = c.createGain(); o.buffer = b; og.gain.value = 0.16; this.cikis.connect(o); o.connect(og); og.connect(s);
    this.calan = new Map(); this.hazir = new Map();
  }
  /** Ayni tel tekrar calinca ses yeniden hesaplanmaz: telefonda gecikmeyi azaltir. */
  hazirla(f, guc, yer, sure = 3) {
    const u = Math.round(Math.min(yer, 1 - yer) * 8) / 8, s = Math.round(guc * 3) / 3, a = [f.toFixed(2), u, s, sure].join(); let h = this.hazir.get(a);
    if (!h) { const c = this.c, { y, oran } = telSesi(f, c.sampleRate, u, s, sure), b = c.createBuffer(1, y.length, c.sampleRate); b.copyToChannel(y, 0); h = { b, oran }; this.hazir.set(a, h); if (this.hazir.size > 60) this.hazir.delete(this.hazir.keys().next().value); }
    return h;
  }
  cal(no, f, guc, yer, pan = 0, sure = 3) {
    const c = this.c, t = c.currentTime, eski = this.calan.get(no); if (eski) { eski.g.gain.setTargetAtTime(0, t, 0.012); eski.k.stop(t + 0.1); }
    const { b, oran } = this.hazirla(f, guc, yer, sure);
    const k = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(); k.buffer = b; k.playbackRate.value = oran; g.gain.value = guc; p.pan.value = pan;
    k.connect(g); g.connect(p); p.connect(this.cikis); k.start(); const v = { k, g, f, oran }; this.calan.set(no, v); k.onended = () => { if (this.calan.get(no) === v) this.calan.delete(no); };
  }
  /** Cinlarken telin boyu degisirse ses de kayar. */
  bük(no, f) { const v = this.calan.get(no); if (v) v.k.playbackRate.setTargetAtTime(v.oran * f / v.f, this.c.currentTime, 0.02); }
}
