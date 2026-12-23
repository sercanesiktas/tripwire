import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const cli = join(kok, 'bin', 'tripwire.js');

function gecici() {
  return mkdtempSync(join(tmpdir(), 'tripwire-cli-'));
}

function calistir(args) {
  const r = spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });
  return { kod: r.status, cikti: r.stdout };
}

test('sızıntı içeren bir klasör: çıkış kodu 1, bulgu listelenir', () => {
  const proje = gecici();
  writeFileSync(join(proje, '.env'), 'AWS_KEY=AKIAIOSFODNN7EXAMPLE\n');
  const r = calistir([proje]);
  assert.equal(r.kod, 1);
  assert.match(r.cikti, /aws-access-key-id/);
  assert.match(r.cikti, /\.env:1/);
});

test('temiz bir klasör: çıkış kodu 0, "Bulgu yok"', () => {
  const proje = gecici();
  writeFileSync(join(proje, 'README.md'), '# Deneme projesi\nBurada gizli bir şey yok.');
  const r = calistir([proje]);
  assert.equal(r.kod, 0);
  assert.match(r.cikti, /Bulgu yok/);
});

test('--json geçerli bir dizi döner', () => {
  const proje = gecici();
  writeFileSync(join(proje, 'a.txt'), 'AKIAIOSFODNN7EXAMPLE');
  const r = calistir([proje, '--json']);
  const veri = JSON.parse(r.cikti);
  assert.ok(Array.isArray(veri));
  assert.equal(veri[0].kural, 'aws-access-key-id');
});

test('-h yardımı 0 ile çıkar', () => {
  const r = calistir(['-h']);
  assert.equal(r.kod, 0);
  assert.match(r.cikti, /Kullanım/);
});
