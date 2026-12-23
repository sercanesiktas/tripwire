// Bilinen gizli anahtar/token biçimleri. Her kalıp gerçek bir sağlayıcının yayımladığı
// önek/uzunluk biçimine dayanır, tahmin değildir.

/**
 * @typedef {Object} Desen
 * @property {string} ad
 * @property {RegExp} desen  global bayraklı (g), birden fazla eşleşmeyi bulmak için
 * @property {'kritik'|'uyari'} seviye
 * @property {string} aciklama
 */

/** @type {Desen[]} */
export const BILINEN_DESENLER = [
  {
    ad: 'aws-access-key-id',
    desen: /\bAKIA[0-9A-Z]{16}\b/g,
    seviye: 'kritik',
    aciklama: 'AWS erişim anahtarı kimliği (AKIA...). Tek başına işe yaramaz ama eşlik eden gizli anahtarı bulmayı kolaylaştırır.',
  },
  {
    ad: 'aws-secret-access-key',
    desen: /\baws_secret_access_key\b\s*[:=]\s*['"]?([A-Za-z0-9/+=]{40})['"]?/gi,
    seviye: 'kritik',
    aciklama: 'AWS gizli erişim anahtarı. Bulunan hesaba tam erişim sağlayabilir.',
  },
  {
    ad: 'github-pat-classic',
    desen: /\bghp_[A-Za-z0-9]{36}\b/g,
    seviye: 'kritik',
    aciklama: 'GitHub kişisel erişim token\'ı (klasik biçim). Bulana, token\'ın kapsamına göre depolara yazma erişimi verebilir.',
  },
  {
    ad: 'github-pat-fine-grained',
    desen: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/g,
    seviye: 'kritik',
    aciklama: 'GitHub ince ayarlı (fine-grained) kişisel erişim token\'ı.',
  },
  {
    ad: 'github-oauth-token',
    desen: /\bgho_[A-Za-z0-9]{36}\b/g,
    seviye: 'kritik',
    aciklama: 'GitHub OAuth erişim token\'ı.',
  },
  {
    ad: 'slack-token',
    desen: /\bxox[baprs]-[A-Za-z0-9-]{10,72}\b/g,
    seviye: 'kritik',
    aciklama: 'Slack token\'ı. Çalışma alanına bağlı olarak mesaj okuma/yazma, dosya erişimi sağlayabilir.',
  },
  {
    ad: 'stripe-live-secret-key',
    desen: /\b(?:sk|rk)_live_[A-Za-z0-9]{20,}\b/g,
    seviye: 'kritik',
    aciklama: 'Stripe canlı ortam gizli anahtarı. Bulana ödeme işlemleri başlatma/iade etme yetkisi verir.',
  },
  {
    ad: 'google-api-key',
    desen: /\bAIza[0-9A-Za-z\-_]{35}\b/g,
    seviye: 'uyari',
    aciklama: 'Google API anahtarı. Genelde istemci tarafı kısıtlamalarla (domain/IP) sınırlanır ama kısıtlama yoksa kötüye kullanılabilir.',
  },
  {
    ad: 'private-key-block',
    desen: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/g,
    seviye: 'kritik',
    aciklama: 'Özel anahtar (private key) bloğu. SSH, TLS ya da imzalama için kullanılan bir anahtarın tamamı burada.',
  },
  {
    ad: 'slack-webhook-url',
    desen: /\bhttps:\/\/hooks\.slack\.com\/services\/T[A-Za-z0-9]+\/B[A-Za-z0-9]+\/[A-Za-z0-9]+\b/g,
    seviye: 'uyari',
    aciklama: 'Slack webhook URL\'si. Bulana ilgili kanala mesaj gönderme imkânı verir.',
  },
];

/** Shannon entropisi: karakter başına ortalama bit. Rastgele üretilmiş dizeler yüksek, kelime/cümleler düşük çıkar. */
export function entropiHesapla(dize) {
  if (dize.length === 0) return 0;
  const sayim = {};
  for (const harf of dize) sayim[harf] = (sayim[harf] ?? 0) + 1;

  let entropi = 0;
  for (const n of Object.values(sayim)) {
    const olasilik = n / dize.length;
    entropi -= olasilik * Math.log2(olasilik);
  }
  return entropi;
}
