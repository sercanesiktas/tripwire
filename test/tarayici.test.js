import test from 'node:test';
import assert from 'node:assert/strict';
import { dosyayiTara } from '../src/tarayici.js';

// Not: Buradaki değerler ya üreticilerin kendi belgelerinde yayımladığı örnek/sahte anahtarlar
// (AWS'nin "EXAMPLE" ile biten resmi örnek anahtar çifti gibi) ya da yalnızca biçime uysun diye
// elle üretilmiş, gerçek bir hesaba karşılık gelmeyen dizilerdir.

function kurallar(bulgular) {
  return bulgular.map((b) => b.kural);
}

test('AWS erişim anahtarı kimliğini yakalar (AWS\'nin kendi resmi örnek anahtarı)', () => {
  const b = dosyayiTara('a.txt', 'AKIAIOSFODNN7EXAMPLE');
  assert.ok(kurallar(b).includes('aws-access-key-id'));
});

test('AWS gizli erişim anahtarını, anahtar adıyla birlikte yakalar', () => {
  const b = dosyayiTara('a.txt', "aws_secret_access_key = 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY'");
  assert.ok(kurallar(b).includes('aws-secret-access-key'));
});

test('GitHub klasik PAT\'ı yakalar', () => {
  const sahte = `ghp_${'a1B2'.repeat(9)}`; // 36 karakter
  const b = dosyayiTara('a.txt', sahte);
  assert.ok(kurallar(b).includes('github-pat-classic'));
});

test('GitHub ince ayarlı PAT\'ı yakalar', () => {
  const sahte = `github_pat_${'a1B2'.repeat(6)}`;
  const b = dosyayiTara('a.txt', sahte);
  assert.ok(kurallar(b).includes('github-pat-fine-grained'));
});

test('Slack token\'ını yakalar', () => {
  // Gerçek bir Slack token'ının sayısal kimliklerden oluşan biçimini taklit etmeyen,
  // GitHub'ın push-protection taramasının da gerçek sandığı bir dize kullanmayan,
  // yalnızca "xoxb-" önekiyle kuralın biçimine uyan açıkça sahte bir değer.
  const b = dosyayiTara('a.txt', 'xoxb-BU-GERCEK-DEGIL-sadece-test-icin-uydurulmus-bir-dize');
  assert.ok(kurallar(b).includes('slack-token'));
});

test('Stripe canlı anahtarını yakalar', () => {
  const sahte = `sk_live_${'a1B2'.repeat(6)}`;
  const b = dosyayiTara('a.txt', sahte);
  assert.ok(kurallar(b).includes('stripe-live-secret-key'));
});

test('Google API anahtarını yakalar (uyarı düzeyinde)', () => {
  const sahte = `AIza${'a1B2'.repeat(9).slice(0, 35)}`;
  const b = dosyayiTara('a.txt', sahte);
  const bulgu = b.find((x) => x.kural === 'google-api-key');
  assert.ok(bulgu);
  assert.equal(bulgu.seviye, 'uyari');
});

test('özel anahtar bloğunu yakalar', () => {
  const b = dosyayiTara('id_rsa', '-----BEGIN RSA PRIVATE KEY-----\nMIIEow...\n-----END RSA PRIVATE KEY-----');
  assert.ok(kurallar(b).includes('private-key-block'));
});

test('Slack webhook URL\'sini yakalar', () => {
  const b = dosyayiTara('a.txt', 'https://hooks.slack.com/services/T0000000/B0000000/abcdefghijklmnopqrstuvwx');
  assert.ok(kurallar(b).includes('slack-webhook-url'));
});

test('bulgu doğru satır numarasıyla gelir', () => {
  const b = dosyayiTara('a.txt', 'birinci satır\nikinci satır\nAKIAIOSFODNN7EXAMPLE\ndördüncü');
  const bulgu = b.find((x) => x.kural === 'aws-access-key-id');
  assert.equal(bulgu.satir, 3);
  assert.equal(bulgu.dosya, 'a.txt');
});

test('bulguda tam değer değil, gizlenmiş hâli görünür', () => {
  const b = dosyayiTara('a.txt', 'AKIAIOSFODNN7EXAMPLE');
  assert.ok(!b[0].mesaj.includes('AKIAIOSFODNN7EXAMPLE'));
  assert.ok(b[0].mesaj.includes('...'));
});

test('yüksek entropili, bilinmeyen biçimli bir değer bilgi düzeyinde bulgu verir', () => {
  const b = dosyayiTara('a.txt', `api_key = "xT9kL2pQ7mZ4wR8vN3jH6sF1cB5dE0"`);
  const bulgu = b.find((x) => x.kural === 'yuksek-entropi-deger');
  assert.ok(bulgu);
  assert.equal(bulgu.seviye, 'bilgi');
});

test('düz bir cümle, hiçbir gizli anahtar kalıbına uymadığı için bulgu vermez', () => {
  const b = dosyayiTara('README.md', 'Bu proje Türkçe metinler için bir kütüphanedir. Kurulum: npm install.');
  assert.deepEqual(b, []);
});

test('kısa, düşük entropili bir "password" değeri bulgu vermez', () => {
  const b = dosyayiTara('a.txt', 'password = "123456"');
  assert.deepEqual(b, []);
});

test('birden fazla bulgu aynı dosyada ayrı ayrı listelenir', () => {
  const b = dosyayiTara('a.txt', 'AKIAIOSFODNN7EXAMPLE\nAKIAABCDEFGHIJKLMNOP');
  assert.equal(b.length, 2);
});
