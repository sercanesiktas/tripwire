# tripwire

Bir proje klasöründe bilinen gizli anahtar biçimlerini (AWS, GitHub, Slack, Stripe, Google, özel anahtar blokları) ve "key"/"token"/"secret"/"password" gibi adlara atanmış yüksek entropili şüpheli değerleri arayan komut satırı aracı. **Yalnızca yerel dosyaları okur** — ağa çıkmaz, bir sunucuya bağlanmaz, hiçbir dosyayı değiştirmez. Çalışma zamanı bağımlılığı yoktur.

> Tam da `git add` ya da `git commit` öncesi bakmak istediğin yer: git deposuysa hem izlenen hem henüz eklenmemiş ama `.gitignore`'da olmayan dosyaları da tarar.

## Kurulum

```bash
git clone https://github.com/sercanesiktas/tripwire.git
cd tripwire
node bin/tripwire.js --help
```

Node.js 18 veya üzeri gerekir.

## Kullanım

```bash
node bin/tripwire.js              # mevcut klasörü tara
node bin/tripwire.js /yol/proje
node bin/tripwire.js . --json
```

Çıkış kodu `0` kritik bulgu yoksa, `1` en az bir kritik bulgu varsa — `git commit` öncesi bir kancaya (hook) ya da CI adımına eklenebilir.

### Kendi üzerinde deneme

Bu depoyu klonlayıp kendi kök klasöründe çalıştırırsan, test dosyalarındaki **kasıtlı olarak sahte** örnek anahtarları bulur (AWS'nin kendi belgelerinde yayımladığı `AKIAIOSFODNN7EXAMPLE` gibi) — gerçek kaynak kodunda hiçbir bulgu çıkmaz. Aracın gerçekten çalıştığını kendi testleri üzerinde görebilmenin bir yolu.

```
$ node bin/tripwire.js .
[✗ kritik] test/tarayici.test.js:72 aws-access-key-id: AWS erişim anahtarı kimliği (AKIA...). ... (AKIAIOSF...MPLE)
...
11 bulgu (9 kritik).
```

## Ne arar

| Kural | Seviye | Neyi yakalar |
|---|---|---|
| `aws-access-key-id` / `aws-secret-access-key` | kritik | AWS erişim anahtarı ve gizli anahtarı |
| `github-pat-classic` / `github-pat-fine-grained` / `github-oauth-token` | kritik | GitHub kişisel erişim token'ları |
| `slack-token` / `slack-webhook-url` | kritik / uyarı | Slack token'ı ve webhook adresi |
| `stripe-live-secret-key` | kritik | Stripe canlı ortam gizli anahtarı |
| `google-api-key` | uyarı | Google API anahtarı |
| `private-key-block` | kritik | `-----BEGIN ... PRIVATE KEY-----` blokları |
| `yuksek-entropi-deger` | bilgi | Bilinen bir biçime uymayan ama "key"/"token"/"secret"/"password" adına atanmış, rastgele görünen (yüksek entropili) bir değer |

Son kural dışındakiler gerçek sağlayıcı biçimlerine dayanır, tahmin değildir. Yüksek entropi kuralı bilgi düzeyinde tutulur çünkü yanlış alarm oranı doğal olarak daha yüksektir — rastgele görünen her dize bir anahtar değildir.

Varsayılan olarak atlanan: `node_modules/`, `vendor/`, `.git/`, `dist/`, `build/`, kilit dosyaları (`package-lock.json`, `composer.lock`, `yarn.lock`, `pnpm-lock.yaml`) ve yaygın ikili uzantılar.

## Kütüphane olarak kullanmak

```js
import { dosyayiTara } from 'tripwire/src/tarayici.js';
import { readFileSync } from 'node:fs';

const bulgular = dosyayiTara('.env', readFileSync('.env', 'utf8'));
```

`src/tarayici.js` ve `src/desenler.js` saf fonksiyonlardır, dosya sistemine dokunmaz. Gerçek dosya listesi ve içeriği yalnızca `src/topla.js` içinde okunur.

## Kapsam dışı

- Bulunan bir anahtarın hâlâ geçerli olup olmadığını kontrol etmez (sağlayıcıya hiçbir istek atmaz).
- Git **geçmişini** taramaz, yalnızca şu anki dosyaları. Bir sızıntı zaten commit'lenip sonra silindiyse, hâlâ geçmişte duruyor olabilir — bunun için `git log -p` ya da özel bir geçmiş tarayıcı gerekir.
- Şifrelenmiş ya da kodlanmış (encoded) gizli anahtarları (örn. base64 ile sarılmış bir JSON içindeki anahtar) yakalamayabilir.
- Raporda anahtarın tamamını göstermez, yalnızca ilk/son birkaç karakterini — tanımak için yeterli, tekrar sızdırmamak için kısıtlı.

## Test

```bash
npm test
```

Bilinen kalıplar, üreticilerin kendi belgelerinde yayımladığı örnek değerlerle (AWS'nin resmi `EXAMPLE` anahtarı gibi) ya da yalnızca biçime uyacak şekilde elle üretilmiş sahte dizilerle test edilir — hiçbiri gerçek bir hesaba karşılık gelmez. `src/topla.js` gerçek geçici dosyalarla ve gerçek bir git deposuyla test edilir.

## Lisans

MIT, bkz. [LICENSE](LICENSE).
