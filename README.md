# Kore DHC Okuma Dosyası (Svelte 5 + Threlte)
    pnpm install
    pnpm run dev      # geliştirme
    pnpm run build    # dist/ klasörüne statik çıktı

- Okuyucudaki metinleri ve görselleri `archieve/` içinde düzenle. Alt klasör adlarında alt çizgi kullanılır. Dosya eşlemeleri `src/lib/data.js` içindedir.
- Modelin PNG dokuları `src/assets/hero/` içinde. Üretim derlemesi bunları kayıpsız WebP olarak yayınlar.
- Hareket sayıları (f, ζ, r) `src/lib/dynamics.js` içindeki `PRESETS`.
