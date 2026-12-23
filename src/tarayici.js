// Bir dosyanın metnini satır satır tarar. Hiçbir dosyaya yazmaz, ağa çıkmaz.

import { BILINEN_DESENLER, entropiHesapla } from './desenler.js';

const GENEL_ATAMA_DESENI = /\b(?:key|token|secret|password|pwd|api[_-]?key|apikey)\b\s*[:=]\s*['"]([A-Za-z0-9+/_\-.]{20,})['"]/gi;
const ENTROPI_ESIGI = 4.0;

/** Bir değeri rapor çıktısında tam göstermeden tanınabilir kılar: "AKIAABCD...6WXYZ". */
function gizle(deger) {
  if (deger.length <= 12) return '*'.repeat(deger.length);
  return `${deger.slice(0, 8)}...${deger.slice(-4)}`;
}

/**
 * @param {string} dosyaYolu rapor mesajında kullanılır, dosyaya erişmez
 * @param {string} icerik
 * @returns {{kural: string, seviye: 'kritik'|'uyari'|'bilgi', mesaj: string, dosya: string, satir: number}[]}
 */
export function dosyayiTara(dosyaYolu, icerik) {
  const bulgular = [];
  const satirlar = icerik.split('\n');

  satirlar.forEach((satir, i) => {
    const satirNo = i + 1;

    for (const { ad, desen, seviye, aciklama } of BILINEN_DESENLER) {
      const yerel = new RegExp(desen.source, desen.flags);
      for (const eslesme of satir.matchAll(yerel)) {
        const deger = eslesme[1] ?? eslesme[0];
        bulgular.push({
          kural: ad,
          seviye,
          mesaj: `${aciklama} (${gizle(deger)})`,
          dosya: dosyaYolu,
          satir: satirNo,
        });
      }
    }

    for (const eslesme of satir.matchAll(new RegExp(GENEL_ATAMA_DESENI.source, GENEL_ATAMA_DESENI.flags))) {
      const deger = eslesme[1];
      const entropi = entropiHesapla(deger);
      if (entropi >= ENTROPI_ESIGI) {
        bulgular.push({
          kural: 'yuksek-entropi-deger',
          seviye: 'bilgi',
          mesaj: `"key"/"token"/"secret"/"password" gibi bir ada atanmış, rastgele görünen bir değer (${gizle(deger)}, entropi ${entropi.toFixed(1)}). Bilinen bir sağlayıcı biçimine uymuyor ama gerçek bir anahtar olabilir.`,
          dosya: dosyaYolu,
          satir: satirNo,
        });
      }
    }
  });

  return bulgular;
}
