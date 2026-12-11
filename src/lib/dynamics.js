// Second-order dynamics (t3ssel8r): f = frekans (hız), z = sönüm (ζ), r = ilk tepki.
//   z < 1  → salınır (yaylanır)      z = 1 → salınmadan oturur
//   r = 0  → yumuşak başlar          r > 1 → hedefi AŞAR (overshoot)     r < 0 → önce ters yöne "anticipation"
export class SecondOrder {
  constructor(f, z, r, x0) { this.set(f, z, r); this.reset(x0); }
  set(f, z, r) {
    const w = 2 * Math.PI * f;
    this.k1 = z / (Math.PI * f);
    this.k2 = 1 / (w * w);
    this.k3 = (r * z) / w;
  }
  reset(x) { this.xp = [...x]; this.y = [...x]; this.yd = x.map(() => 0); }
  update(T, x) {
    if (!T) return this.y;
    const k2 = Math.max(this.k2, (T * T) / 2 + (T * this.k1) / 2, T * this.k1); // kararlılık
    for (let i = 0; i < x.length; i++) {
      const xd = (x[i] - this.xp[i]) / T;
      this.xp[i] = x[i];
      this.y[i] += T * this.yd[i];
      this.yd[i] += (T * (x[i] + this.k3 * xd - this.y[i] - this.k1 * this.yd[i])) / k2;
    }
    return this.y;
  }
}
// [f, ζ, r] önayarları
export const PRESETS = {
  home:    [2.0, 0.60, 1.4],   // klasörler yerine yaylanarak döner
  burst:   [2.6, 0.45, 2.2],   // alt başlıklar fışkırır, belirgin overshoot
  retract: [2.2, 0.70, -0.8],  // alt başlıklar klasöre geri çekilir
  calm:    [3.0, 1.00, 0.0]    // prefers-reduced-motion: overshoot yok
};
