import test from 'node:test';
import assert from 'node:assert/strict';
import { entropiHesapla } from '../src/desenler.js';

test('entropiHesapla: tek karakterin entropisi 0', () => {
  assert.equal(entropiHesapla('aaaaaaaa'), 0);
});

test('entropiHesapla: gerçek bir kelime düşük entropili çıkar', () => {
  assert.ok(entropiHesapla('merhaba') < 3);
});

test('entropiHesapla: rastgele görünen bir dize yüksek entropili çıkar', () => {
  assert.ok(entropiHesapla('xT9$kL2@pQ7!mZ4#') > 3.5);
});

test('entropiHesapla: boş dize için 0', () => {
  assert.equal(entropiHesapla(''), 0);
});
